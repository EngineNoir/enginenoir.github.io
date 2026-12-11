/*
 * progressdata.js: working with progress data, without a page or a browser store.
 * Used by the student pages (store.js, progressfile.js) and by the teacher dashboard,
 * which reads many students' progress files at once.
 *
 * Progress data is a plain object:
 *   { activities: { "lesson/block": { done, help, verdict, attempts, at, ... } },
 *     questions:  { qid: { box, right, wrong, last, confidence, due, at } },
 *     misconceptions: { tag: { count, cleared, at } },
 *     projects: { id: { step: true } }, visited: { lessonId: time }, drafts: { key: code } }
 *
 *   PY.progressData.empty()                → new empty progress
 *   PY.progressData.view(data)             → read-only questions about it: activity, question,
 *                                            visited, project, misconceptions, mastery(lesson), summary()
 *   PY.progressData.merge(into, incoming)  add incoming to into; the newest version of each item wins
 *   PY.progressData.encode(payload) → Promise<code>       payload = { name, saved, data }
 *   PY.progressData.decode(text)    → Promise<{ payload } | { error }>   error is a text key
 *   PY.progressData.fileName(name, date)   "python-progress-<name>-<YYYY-MM-DD>.txt"
 *   PY.progressData.nameFromFileName(file) the name back from such a file name (or "")
 *
 * The progress code: PYP1Z-<JSON, compressed, base64url>-<checksum>  (PYP1J-…: not compressed).
 * Since all courses share one file, students save ENP2… codes (js/shared/progress.js); decode
 * reads the Learn Python part of those too (when the page has loaded js/shared/progress.js).
 * The checksum (FNV-1a, 8 hex digits) catches a code that was cut off or changed by accident.
 * It is not a lock: students can always make their own code. Progress is for learning, not a grade.
 */
window.PY = window.PY || {};

(function () {
  const PREFIX = "PYP1";
  const CODE = /PYP1([ZJ])-([A-Za-z0-9_-]+)-([0-9a-f]{8})/;
  const canZip = typeof CompressionStream === "function" && typeof DecompressionStream === "function";
  const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

  function empty() {
    return { activities: {}, questions: {}, misconceptions: {}, drafts: {}, projects: {}, visited: {} };
  }

  /* ------------------------------------------------------------------ reading */

  function view(data) {
    const d = Object.assign(empty(), data);
    const api = {
      activity: (key) => d.activities[key] || { done: false, attempts: 0 },
      question: (qid) => d.questions[qid] || null,
      visited: (lessonId) => d.visited[lessonId] || 0,
      project: (id) => d.projects[id] || {},

      /* Misconceptions that still need attention, worst first: [{ tag, count, cleared, at }] */
      misconceptions() {
        return Object.entries(d.misconceptions)
          .map(([tag, m]) => ({ tag, count: m.count || 0, cleared: m.cleared || 0, at: m.at || 0 }))
          .filter((m) => m.count > m.cleared)
          .sort((a, b) => b.count - b.cleared - (a.count - a.cleared) || b.at - a.at);
      },

      /* How well a lesson is mastered, from its exercises, puzzles, predictions and quiz answers. */
      mastery(lesson) {
        let total = 0;
        let earned = 0;
        let done = 0;
        let parts = 0;
        for (const block of lesson.blocks) {
          if (block.t === "exercise" || block.t === "parsons" || block.t === "predict") {
            const weight = block.t === "exercise" ? 3 : block.t === "parsons" ? 2 : 1;
            const a = api.activity(`${lesson.id}/${block.id}`);
            total += weight;
            parts += 1;
            if (a.done) {
              done += 1;
              earned += a.help ? weight * 0.6 : weight;
            }
          } else if (block.t === "quiz") {
            for (const q of block.questions) {
              const state = api.question(q.id);
              total += 1;
              parts += 1;
              if (state && state.last === "right") {
                done += 1;
                earned += state.confidence === "guess" ? 0.5 : 1;
              }
            }
          }
        }
        const score = total ? earned / total : 0;
        const level = score >= 0.8 ? 3 : score >= 0.4 ? 2 : score > 0 || api.visited(lesson.id) ? 1 : 0;
        return { score, level, done, total: parts };
      },

      /* Counts over all lessons (for the progress file and the dashboard). */
      summary() {
        const s = { started: 0, lessons: PY.lessons.length, exercises: 0, solved: 0, solvedSelf: 0, solvedHelp: 0, notYet: 0, questions: 0, answered: 0, right: 0, misconceptions: api.misconceptions().length };
        for (const lesson of PY.lessons) {
          if (api.visited(lesson.id)) s.started += 1;
          for (const b of lesson.blocks) {
            if (b.t === "exercise") {
              const a = api.activity(`${lesson.id}/${b.id}`);
              s.exercises += 1;
              if (a.done) {
                s.solved += 1;
                if (a.help) s.solvedHelp += 1;
                else s.solvedSelf += 1;
              } else if (a.verdict === "notyet") s.notYet += 1;
            } else if (b.t === "quiz") {
              for (const q of b.questions) {
                const state = api.question(q.id);
                s.questions += 1;
                if (state) {
                  s.answered += 1;
                  if (state.last === "right") s.right += 1;
                }
              }
            }
          }
        }
        return s;
      },
    };
    return api;
  }

  /* ------------------------------------------------------------------ merging */

  function merge(into, incoming) {
    if (!isObject(incoming)) return into;
    const newer = (a, b) => (!a ? b : !b ? a : (b.at || 0) > (a.at || 0) ? b : a);
    for (const part of ["activities", "questions", "misconceptions"]) {
      into[part] = into[part] || {};
      for (const [k, v] of Object.entries(incoming[part] || {})) if (isObject(v)) into[part][k] = newer(into[part][k], v);
    }
    into.visited = into.visited || {};
    for (const [k, v] of Object.entries(incoming.visited || {})) if (typeof v === "number") into.visited[k] = Math.max(into.visited[k] || 0, v);
    into.projects = into.projects || {};
    for (const [k, v] of Object.entries(incoming.projects || {})) if (isObject(v)) into.projects[k] = Object.assign({}, into.projects[k], v);
    into.drafts = into.drafts || {};
    for (const [k, v] of Object.entries(incoming.drafts || {})) if (typeof v === "string" && !(k in into.drafts)) into.drafts[k] = v;
    return into;
  }

  /* ------------------------------------------------------------------ the progress code */

  function checksum(text) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, "0");
  }

  function toBase64url(bytes) {
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64url(text) {
    const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  async function pipe(bytes, stream) {
    const response = new Response(new Blob([bytes]).stream().pipeThrough(stream));
    return new Uint8Array(await response.arrayBuffer());
  }

  async function encode(payload) {
    const json = new TextEncoder().encode(JSON.stringify({ v: 1, name: payload.name || "", saved: payload.saved || Date.now(), data: payload.data }));
    const kind = canZip ? "Z" : "J";
    const bytes = canZip ? await pipe(json, new CompressionStream("deflate-raw")) : json;
    const body = toBase64url(bytes);
    return `${PREFIX}${kind}-${body}-${checksum(kind + body)}`;
  }

  async function decode(text) {
    const m = CODE.exec(String(text).replace(/\s+/g, ""));
    if (!m) return decodeShared(text);
    const [, kind, body, sum] = m;
    if (checksum(kind + body) !== sum) return { error: "pfDamaged" };
    try {
      let bytes = fromBase64url(body);
      if (kind === "Z") {
        if (!canZip) return { error: "pfOldBrowser" };
        bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
      }
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (!isObject(parsed) || !isObject(parsed.data) || !isObject(parsed.data.activities)) return { error: "pfDamaged" };
      return {
        payload: {
          name: typeof parsed.name === "string" ? parsed.name.trim().slice(0, 60) : "",
          saved: typeof parsed.saved === "number" ? parsed.saved : 0,
          data: Object.assign(empty(), parsed.data),
        },
      };
    } catch (e) {
      return { error: "pfDamaged" };
    }
  }

  /* The file of all courses (js/shared/progress.js, code ENP2…): its Learn Python part. */
  async function decodeShared(text) {
    const P = typeof window !== "undefined" ? window.Progress : null;
    if (!P || !/ENP2[ZJ]-/.test(String(text).replace(/\s+/g, ""))) return { error: "pfNoCode" };
    const r = await P.decode(text);
    if (r.error) return { error: r.error === "oldBrowser" ? "pfOldBrowser" : r.error === "noCode" ? "pfNoCode" : "pfDamaged" };
    const part = r.payload.courses.python;
    if (!isObject(part) || !isObject(part.data) || !isObject(part.data.activities)) return { error: "pfNoPython" };
    return {
      payload: {
        name: typeof r.payload.name === "string" ? r.payload.name.trim().slice(0, 60) : "",
        saved: typeof r.payload.saved === "number" ? r.payload.saved : 0,
        data: Object.assign(empty(), part.data),
      },
    };
  }

  /* ------------------------------------------------------------------ file names */

  const pad = (n) => String(n).padStart(2, "0");
  const dateStamp = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  /* "Anna de Vries" → "Anna-de-Vries" (letters with accents lose them; nothing that breaks a file name). */
  function safeName(name) {
    return String(name || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Za-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);
  }

  function fileName(name, date) {
    const safe = safeName(name);
    return `python-progress-${safe ? safe + "-" : ""}${dateStamp(date || new Date())}.txt`;
  }

  function nameFromFileName(file) {
    const m = /(?:python|enginenoir)-progress-(.+?)-\d{4}-\d{2}-\d{2}/i.exec(String(file));
    return m ? m[1].replace(/-/g, " ").trim() : "";
  }

  PY.progressData = { empty, view, merge, encode, decode, fileName, nameFromFileName, safeName, dateStamp };
})();
