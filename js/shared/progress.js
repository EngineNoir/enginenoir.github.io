/*
 * js/shared/progress.js: what a student has done in a course, kept ONLY in the page's memory,
 * and saved to / loaded from a text file that the student keeps. Nothing is written to the
 * browser (no localStorage, no cookies): closing the page forgets everything that was not saved.
 *
 * Used by every course with exercises (numbers, os, ai, sql, automata, dutch). Python has its own
 * progress file (js/python/progressdata.js) because its teacher dashboard reads those files.
 *
 *   const P = Progress.create({ course: "numbers", title: { en, nl }, summary?, mergeExtra? })
 *     summary(P) → text: one line about what was done (default: exercises answered, right first time)
 *     mergeExtra(into, incoming): merge P.extra of a loaded file (default: keep what is on the page)
 *
 *   P.attempt(skill, ok, { item, keep })  an answer. skill: what it practises (e.g. "convert");
 *                                  item: which exercise (several attempts on one item count as one
 *                                  item; only the first attempt decides "right the first time");
 *                                  keep: remember the item itself in the file (fixed questions)
 *   P.helped(skill, { item })      a hint or the solution was opened (counted once per item, and
 *                                  only for items that are answered: help ≤ items)
 *   P.item(key)                    → { skill, tries, solved, first, help, at } of a kept item, or null
 *   P.mark(key, value) / P.marked(key)   a free mark (a mission done, a step skipped …)
 *   P.visit(page)                  a page was opened
 *   P.extra                        an object a course may fill with its own data (saved in the file)
 *   P.onChange(fn)                 called after every change (and after loading a file)
 *   P.save() / P.pick() / P.load(text) / P.reset() / P.dirty() / P.name() / P.setName(name)
 *
 * The file: a few readable lines, then one line with the progress code
 *   ENP1<Z|J>-<course>-<data, base64url>-<SHA-256 of the rest, 64 hex digits>
 * Z: the data are compressed (deflate), J: plain JSON. The hash makes the page refuse a file that
 * was changed or cut off. It is not a lock (the page itself contains everything needed to make a
 * code): progress is for learning, not for a grade.
 */
(function (root) {
  const doc = root.document;
  const lang = doc && doc.documentElement.lang === "nl" ? "nl" : "en";
  const L = (v) => (v && typeof v === "object" && "en" in v ? v[lang] : v == null ? "" : String(v));
  const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
  const RECENT = 12; // first-try results remembered per skill (for "how is it going lately")

  /* ---------- texts ---------- */
  const TEXT = {
    fileTitle: { en: "EngineNoir progress file: {course}", nl: "EngineNoir-voortgangsbestand: {course}" },
    fileName: { en: "Name: {name}", nl: "Naam: {name}" },
    fileSaved: { en: "Saved: {date}", nl: "Opgeslagen: {date}" },
    fileSummary: { en: "Answered: {items} exercises, {first} right the first time.", nl: "Beantwoord: {items} opgaven, {first} in één keer goed." },
    fileHowTo: { en: "Load this file next time with \"Load progress\" on the course page.", nl: "Laad dit bestand de volgende keer met \"Voortgang laden\" op de cursuspagina." },
    fileDontEdit: { en: "Do not change the code below: the page checks it and refuses a changed file.", nl: "Verander de code hieronder niet: de pagina controleert hem en weigert een veranderd bestand." },
    noCode: { en: "This is not a progress file: no progress code found.", nl: "Dit is geen voortgangsbestand: er staat geen voortgangscode in." },
    damaged: { en: "This progress file was changed or is incomplete (the check does not match). Use the file exactly as it was saved.", nl: "Dit voortgangsbestand is veranderd of niet compleet (de controle klopt niet). Gebruik het bestand precies zoals het is opgeslagen." },
    otherCourse: { en: "This progress file belongs to another course ({course}).", nl: "Dit voortgangsbestand hoort bij een andere cursus ({course})." },
    oldBrowser: { en: "This browser cannot read compressed progress files. Try a recent Chrome, Edge, Firefox or Safari.", nl: "Deze browser kan gecomprimeerde voortgangsbestanden niet lezen. Probeer een recente Chrome, Edge, Firefox of Safari." },
    loaded: { en: "Progress loaded. {summary}", nl: "Voortgang geladen. {summary}" },
    tooBig: { en: "This file is too large to be a progress file.", nl: "Dit bestand is te groot voor een voortgangsbestand." },
    barTitle: { en: "Progress", nl: "Voortgang" },
    save: { en: "Save progress", nl: "Voortgang opslaan" },
    load: { en: "Load progress", nl: "Voortgang laden" },
    feedback: { en: "Feedback", nl: "Feedback" },
    nothing: { en: "Nothing to save yet.", nl: "Nog niets om op te slaan." },
    unsaved: { en: "Not saved: save before you close the page.", nl: "Niet opgeslagen: sla op voordat je de pagina sluit." },
    savedAt: { en: "Saved at {time}.", nl: "Opgeslagen om {time}." },
    nameLabel: { en: "Your name (put in the file)", nl: "Je naam (komt in het bestand)" },
    reset: { en: "Start fresh", nl: "Opnieuw beginnen" },
    resetConfirm: { en: "Forget all progress on this page? (Your saved files are not changed.)", nl: "Alle voortgang op deze pagina vergeten? (Je opgeslagen bestanden veranderen niet.)" },
  };
  const t = (key, vars) => L(TEXT[key]).replace(/\{(\w+)\}/g, (m, k) => (vars && k in vars ? String(vars[k]) : m));

  /* ---------- SHA-256 (plain JavaScript, so it also works without a secure context) ---------- */
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  function sha256(text) {
    const bytes = new TextEncoder().encode(text);
    const bitLen = bytes.length * 8;
    const total = (((bytes.length + 9 + 63) >> 6) << 6);
    const buf = new Uint8Array(total);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(total - 8, Math.floor(bitLen / 0x100000000));
    dv.setUint32(total - 4, bitLen >>> 0);
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const W = new Uint32Array(64);
    const rot = (x, n) => (x >>> n) | (x << (32 - n));
    for (let off = 0; off < total; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = dv.getUint32(off + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rot(W[i - 15], 7) ^ rot(W[i - 15], 18) ^ (W[i - 15] >>> 3);
        const s1 = rot(W[i - 2], 17) ^ rot(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + W[i]) >>> 0;
        const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    return Array.from(H, (x) => x.toString(16).padStart(8, "0")).join("");
  }

  /* ---------- the progress code ---------- */
  const canZip = typeof CompressionStream === "function" && typeof DecompressionStream === "function";
  const CODE = /ENP1([ZJ])-([a-z0-9]+)-([A-Za-z0-9_-]+)-([0-9a-f]{64})/;
  const SALT = "EngineNoir progress v1";
  const signature = (kind, course, body) => sha256(`${SALT}|${kind}|${course}|${body}`);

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
    return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  }

  async function encode(course, payload) {
    const json = new TextEncoder().encode(JSON.stringify(payload));
    const kind = canZip ? "Z" : "J";
    const body = toBase64url(canZip ? await pipe(json, new CompressionStream("deflate-raw")) : json);
    return `ENP1${kind}-${course}-${body}-${signature(kind, course, body)}`;
  }

  /* → { payload } or { error, course } */
  async function decode(course, text) {
    const m = CODE.exec(String(text).replace(/\s+/g, ""));
    if (!m) return { error: "noCode" };
    const [, kind, fileCourse, body, sum] = m;
    if (signature(kind, fileCourse, body) !== sum) return { error: "damaged" };
    if (fileCourse !== course) return { error: "otherCourse", course: fileCourse };
    try {
      let bytes = fromBase64url(body);
      if (kind === "Z") {
        if (!canZip) return { error: "oldBrowser" };
        bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
      }
      const payload = JSON.parse(new TextDecoder().decode(bytes));
      if (!isObject(payload) || !isObject(payload.data)) return { error: "damaged" };
      return { payload };
    } catch (e) {
      return { error: "damaged" };
    }
  }

  /* ---------- the record ---------- */
  const empty = () => ({ skills: {}, items: {}, marks: {}, visits: {}, extra: {} });

  /*
   * Merging a file into the page: for every item and mark the newest version wins. A skill's counts
   * cover all its history, so the larger history wins (loading last lesson's file and going on
   * gives a file that contains both).
   */
  function merge(into, inc) {
    if (!isObject(inc)) return into;
    for (const [k, v] of Object.entries(inc.skills || {})) {
      if (isObject(v) && (!into.skills[k] || (v.tries || 0) > (into.skills[k].tries || 0))) into.skills[k] = sanitizeSkill(v);
    }
    for (const [k, v] of Object.entries(inc.items || {})) {
      if (isObject(v) && (!into.items[k] || (v.at || 0) > (into.items[k].at || 0))) into.items[k] = v;
    }
    for (const [k, v] of Object.entries(inc.marks || {})) if (!(k in into.marks)) into.marks[k] = v;
    for (const [k, v] of Object.entries(inc.visits || {})) if (typeof v === "number") into.visits[k] = Math.max(into.visits[k] || 0, v);
    return into;
  }
  function sanitizeSkill(v) {
    const n = (x) => (Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);
    return { tries: n(v.tries), right: n(v.right), wrong: n(v.wrong), items: n(v.items), first: n(v.first), help: n(v.help), recent: String(v.recent || "").replace(/[^01]/g, "").slice(-RECENT), at: n(v.at) };
  }

  function create(opts) {
    const course = opts.course;
    let data = empty();
    let dirty = false;
    let savedAt = 0;
    let name = "";
    const seen = new Map(); // item → { first answered, helped } for items that are not kept
    const listeners = new Set();
    const changed = () => {
      dirty = true;
      listeners.forEach((fn) => fn());
    };
    const skill = (id) => (data.skills[id] = data.skills[id] || sanitizeSkill({}));
    const stateOf = (key, keep, skillId) => {
      if (keep) {
        if (!data.items[key]) data.items[key] = { skill: skillId, tries: 0, solved: false, first: null, help: 0, at: 0 };
        return data.items[key];
      }
      if (!seen.has(key)) seen.set(key, { tries: 0, solved: false, first: null, help: 0 });
      return seen.get(key);
    };
    let auto = 0;

    const P = {
      course,
      title: opts.title,
      get data() {
        return data;
      },
      get extra() {
        return data.extra;
      },

      attempt(skillId, ok, o) {
        o = o || {};
        const key = o.item || `auto-${++auto}`;
        const s = skill(skillId);
        const it = stateOf(key, o.keep, skillId);
        s.tries++;
        ok ? s.right++ : s.wrong++;
        if (it.first === null) {
          it.first = !!ok && !it.help;
          s.items++;
          if (it.first) s.first++;
          if (it.help) s.help++; // help before the first answer: counted now that the item is answered
          s.recent = (s.recent + (it.first ? "1" : "0")).slice(-RECENT);
        }
        it.tries++;
        if (ok) it.solved = true;
        it.at = s.at = Date.now();
        changed();
      },

      helped(skillId, o) {
        o = o || {};
        const it = stateOf(o.item || `auto-${++auto}`, o.keep, skillId);
        if (it.help) return;
        it.help = 1;
        it.at = Date.now();
        // skill.help counts answered items that needed help; an item not answered yet is counted
        // when it is (see attempt), so looking at answers without trying adds nothing
        if (it.first !== null) skill(skillId).help++;
        else skill(skillId);
        changed();
      },

      item: (key) => data.items[key] || null,
      skill: (id) => data.skills[id] || null,
      mark(key, value) {
        data.marks[key] = value === undefined ? Date.now() : value;
        changed();
      },
      unmark(key) {
        delete data.marks[key];
        changed();
      },
      marked: (key) => data.marks[key],
      visit(page) {
        if (!data.visits[page]) {
          data.visits[page] = Date.now();
          listeners.forEach((fn) => fn());
        }
      },
      visited: (page) => data.visits[page] || 0,
      /* a course changed P.extra: */
      touch: changed,

      totals() {
        let items = 0;
        let first = 0;
        let help = 0;
        for (const s of Object.values(data.skills)) {
          items += s.items;
          first += s.first;
          help += s.help;
        }
        return { items, first, help };
      },
      /* one line about what was done (in the file and after loading); a course may give its own */
      summary: () => (opts.summary ? L(opts.summary(P)) : t("fileSummary", P.totals())),
      isEmpty() {
        return !Object.keys(data.skills).length && !Object.keys(data.marks).length && !Object.keys(data.extra).length;
      },
      dirty: () => dirty && !P.isEmpty(),
      savedAt: () => savedAt,
      name: () => name,
      setName(n) {
        name = String(n || "").trim().slice(0, 60);
      },
      onChange(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },

      async code() {
        return encode(course, { v: 1, course, name, saved: Date.now(), data });
      },

      async save() {
        const now = new Date();
        const pad = (n) => String(n).padStart(2, "0");
        const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
        const text = [
          t("fileTitle", { course: L(opts.title) }),
          name ? t("fileName", { name }) : null,
          t("fileSaved", { date: `${stamp} ${pad(now.getHours())}:${pad(now.getMinutes())}` }),
          P.summary(),
          "",
          t("fileHowTo"),
          t("fileDontEdit"),
          "",
          await P.code(),
          "",
        ].filter((x) => x !== null).join("\r\n");
        const safe = name.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
        download(`${course}-progress-${safe ? safe + "-" : ""}${stamp}.txt`, text);
        dirty = false;
        savedAt = Date.now();
        listeners.forEach((fn) => fn());
      },

      async load(text) {
        const r = await decode(course, text);
        if (r.error) return { ok: false, message: t(r.error, { course: r.course }) };
        const wasEmpty = P.isEmpty();
        const incoming = Object.assign(empty(), r.payload.data);
        merge(data, incoming);
        if (opts.mergeExtra) opts.mergeExtra(data.extra, isObject(incoming.extra) ? incoming.extra : {});
        else if (isObject(incoming.extra)) for (const [k, v] of Object.entries(incoming.extra)) if (!(k in data.extra)) data.extra[k] = v;
        if (!name && typeof r.payload.name === "string") name = r.payload.name.trim().slice(0, 60);
        dirty = !wasEmpty;
        if (wasEmpty) savedAt = Date.now();
        listeners.forEach((fn) => fn());
        return { ok: true, message: t("loaded", { summary: P.summary() }) };
      },

      /* let the student choose a file; resolves to the result of load (or null) */
      pick() {
        return new Promise((resolve) => {
          const input = doc.createElement("input");
          input.type = "file";
          input.accept = ".txt,text/plain";
          input.addEventListener("change", async () => {
            const file = input.files[0];
            if (!file) return resolve(null);
            resolve(file.size > 2e6 ? { ok: false, message: t("tooBig") } : await P.load(await file.text()));
          });
          input.click();
        });
      },

      reset() {
        data = empty();
        seen.clear();
        dirty = false;
        listeners.forEach((fn) => fn());
      },
    };

    // closing or reloading with unsaved progress: the browser asks "Leave the page?"
    if (root.addEventListener) {
      root.addEventListener("beforeunload", (e) => {
        if (P.dirty()) {
          e.preventDefault();
          e.returnValue = "";
        }
      });
    }
    return P;
  }

  function download(fileName, text) {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = doc.createElement("a");
    a.href = url;
    a.download = fileName;
    doc.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  root.Progress = { create, encode, decode, sha256, merge, empty, t, L, lang, TEXT, RECENT };
  if (typeof module !== "undefined") module.exports = root.Progress;
})(typeof window !== "undefined" ? window : globalThis);
