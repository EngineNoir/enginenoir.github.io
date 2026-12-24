/*
 * js/shared/progress.js: what a student has done in the courses.
 *
 * Kept in this browser's localStorage while the student uses the site, under ONE key for all
 * courses ("enginenoir-progress-v1"). Nothing is ever sent to the website: there is no server.
 * School computers often wipe the browser, so students also save ONE progress file with all
 * courses in it ("Save progress", in any course) and load it next time ("Load progress").
 *
 * Used by numbers, os, ai, aideep, sql, automata, dutch, pydeep, rust, electronics and godot through Progress.create; Learn Python
 * keeps its own data (js/python/store.js) in the same storage and the same file, through Progress.storage.
 *
 *   const P = Progress.create({ course: "numbers", title: { en, nl }, summary?, mergeExtra?, migrate? })
 *     summary(P) → text      one line about what was done (default: exercises answered, right first time)
 *     mergeExtra(into, inc)  merge P.extra of a loaded file (default: keep what is on the page)
 *     migrate() → extra|null progress in an older storage key of this course (read once, then removed)
 *
 *   P.attempt(skill, ok, { item, keep })  an answer. skill: what it practises (e.g. "convert");
 *                                  item: which exercise (several attempts on one item count as one
 *                                  item; only the first attempt decides "right the first time");
 *                                  keep: remember the item itself (fixed questions)
 *   P.helped(skill, { item })      a hint or the solution was opened (counted once per item, and
 *                                  only for items that are answered: help ≤ items)
 *   P.item(key)                    → { skill, tries, solved, first, help, at } of a kept item, or null
 *   P.mark(key, value) / P.marked(key)   a free mark (a mission done, a step skipped …)
 *   P.visit(page)                  a page was opened
 *   P.extra                        an object a course may fill with its own data (call P.touch() after)
 *   P.onChange(fn)                 called after every change (and after loading a file)
 *   P.save() / P.pick() / P.load(text) / P.reset() / P.dirty() / P.name() / P.setName(name)
 *
 *   Progress.storage               the shared store: slot(course), setSlot(course, slot), meta …
 *   Progress.saveFile() / Progress.loadFile(text, here) / Progress.fileCode()   the file of all courses
 *
 * The file: a few readable lines (one per course), then one line with the progress code
 *   ENP2<Z|J>-all-<data, base64url>-<SHA-256 of the rest, 64 hex digits>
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
    fileTitle: { en: "EngineNoir progress file", nl: "EngineNoir-voortgangsbestand" },
    fileName: { en: "Name: {name}", nl: "Naam: {name}" },
    fileSaved: { en: "Saved: {date}", nl: "Opgeslagen: {date}" },
    fileSummary: { en: "{items} exercises answered, {first} right the first time.", nl: "{items} opgaven beantwoord, {first} in één keer goed." },
    fileHowTo: { en: "One file for all courses. Load it next time with \"Load progress\" in any course.", nl: "Eén bestand voor alle cursussen. Laad het de volgende keer met \"Voortgang laden\" in een van de cursussen." },
    fileDontEdit: { en: "Do not change the code below: the page checks it and refuses a changed file.", nl: "Verander de code hieronder niet: de pagina controleert hem en weigert een veranderd bestand." },
    noCode: { en: "This is not a progress file: no progress code found.", nl: "Dit is geen voortgangsbestand: er staat geen voortgangscode in." },
    damaged: { en: "This progress file was changed or is incomplete (the check does not match). Use the file exactly as it was saved.", nl: "Dit voortgangsbestand is veranderd of niet compleet (de controle klopt niet). Gebruik het bestand precies zoals het is opgeslagen." },
    oldBrowser: { en: "This browser cannot read compressed progress files. Try a recent Chrome, Edge, Firefox or Safari.", nl: "Deze browser kan gecomprimeerde voortgangsbestanden niet lezen. Probeer een recente Chrome, Edge, Firefox of Safari." },
    loaded: { en: "Progress loaded: {list}.", nl: "Voortgang geladen: {list}." },
    loadedNone: { en: "Progress file loaded, but it holds no progress yet.", nl: "Voortgangsbestand geladen, maar er staat nog geen voortgang in." },
    tooBig: { en: "This file is too large to be a progress file.", nl: "Dit bestand is te groot voor een voortgangsbestand." },
    barTitle: { en: "Progress", nl: "Voortgang" },
    save: { en: "Save progress", nl: "Voortgang opslaan" },
    load: { en: "Load progress", nl: "Voortgang laden" },
    feedback: { en: "Feedback", nl: "Feedback" },
    nothing: { en: "Nothing to save yet.", nl: "Nog niets om op te slaan." },
    unsaved: { en: "Kept in this browser, not yet in your progress file.", nl: "Bewaard in deze browser, nog niet in je voortgangsbestand." },
    savedAt: { en: "Saved to your progress file at {time}.", nl: "Om {time} in je voortgangsbestand opgeslagen." },
    nameLabel: { en: "Your name (put in the file)", nl: "Je naam (komt in het bestand)" },
    reset: { en: "Start this course again", nl: "Begin opnieuw aan deze cursus" },
    resetConfirm: { en: "Forget your progress in this course in this browser? (Other courses and your saved files are not changed.)", nl: "Je voortgang in deze cursus in deze browser vergeten? (Andere cursussen en je opgeslagen bestanden veranderen niet.)" },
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
  const CODE = /ENP2([ZJ])-([a-z0-9]+)-([A-Za-z0-9_-]+)-([0-9a-f]{64})/;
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
    return `ENP2${kind}-${course}-${body}-${signature(kind, course, body)}`;
  }

  /* → { payload } or { error } */
  async function decode(text) {
    const m = CODE.exec(String(text).replace(/\s+/g, ""));
    if (!m) return { error: "noCode" };
    const [, kind, course, body, sum] = m;
    if (signature(kind, course, body) !== sum) return { error: "damaged" };
    try {
      let bytes = fromBase64url(body);
      if (kind === "Z") {
        if (!canZip) return { error: "oldBrowser" };
        bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
      }
      const payload = JSON.parse(new TextDecoder().decode(bytes));
      if (!isObject(payload) || !isObject(payload.courses)) return { error: "damaged" };
      return { payload };
    } catch (e) {
      return { error: "damaged" };
    }
  }

  /* ---------- the shared store in localStorage ----------
   * { name, savedAt, dirty, courses: { <course>: { title, line, data, at } }, pending: { <course>: [data] } }
   * line: one line about the course (for the file); pending: data of a loaded file for a course
   * whose page was not open, merged when that course is opened next. Every write reads the store
   * again first and changes only its own part, so two open courses don't undo each other's work.
   * If the browser blocks localStorage, the store lives in the page's memory for this visit.
   */
  const KEY = "enginenoir-progress-v1";
  let memory = null;
  function readStore() {
    let st = memory;
    if (!st) {
      try {
        st = JSON.parse(root.localStorage.getItem(KEY) || "null");
      } catch (e) {
        st = null;
      }
    }
    st = isObject(st) ? st : {};
    if (!isObject(st.courses)) st.courses = {};
    if (!isObject(st.pending)) st.pending = {};
    return st;
  }
  function writeStore(st) {
    try {
      root.localStorage.setItem(KEY, JSON.stringify(st));
      memory = null;
    } catch (e) {
      memory = st; // storage blocked or full: keep it for this visit
    }
  }
  const storage = {
    read: readStore,
    update(fn) {
      const st = readStore();
      fn(st);
      writeStore(st);
      return st;
    },
    slot: (course) => readStore().courses[course] || null,
    setSlot(course, slot) {
      storage.update((st) => {
        st.courses[course] = Object.assign({}, slot, { at: Date.now() });
        st.dirty = true;
      });
    },
    removeSlot: (course) => storage.update((st) => delete st.courses[course]),
    takePending(course) {
      let list = [];
      storage.update((st) => {
        list = Array.isArray(st.pending[course]) ? st.pending[course] : [];
        delete st.pending[course];
      });
      return list;
    },
    name: () => (typeof readStore().name === "string" ? readStore().name : ""),
    setName: (n) => storage.update((st) => (st.name = String(n || "").trim().slice(0, 60))),
    dirty: () => Boolean(readStore().dirty),
    savedAt: () => Number(readStore().savedAt) || 0,
    markSaved: () => storage.update((st) => ((st.dirty = false), (st.savedAt = Date.now()))),
    /* read an older key once (a course's storage before this file existed) and remove it */
    takeOld(key) {
      try {
        const v = root.localStorage.getItem(key);
        if (v != null) root.localStorage.removeItem(key);
        return v;
      } catch (e) {
        return null;
      }
    },
  };

  /* ---------- the file with all courses ---------- */
  const here = {}; // course → record open on this page: { absorb(data), flush() }
  const listeners = new Set(); // anything that shows the saved state (bars, boxes)
  const notify = () => listeners.forEach((fn) => fn());

  async function fileCode() {
    Object.values(here).forEach((h) => h.flush());
    const st = readStore();
    const courses = {};
    for (const [c, slot] of Object.entries(st.courses)) if (slot && isObject(slot.data)) courses[c] = { title: slot.title, data: slot.data };
    return encode("all", { v: 2, name: st.name || "", saved: Date.now(), courses });
  }

  async function saveFile() {
    const code = await fileCode();
    const st = readStore();
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const name = st.name || "";
    const lines = Object.values(st.courses).filter((x) => x && x.title).map((x) => `- ${L(x.title)}: ${L(x.line || "")}`);
    const text = [
      t("fileTitle"),
      name ? t("fileName", { name }) : null,
      t("fileSaved", { date: `${stamp} ${pad(now.getHours())}:${pad(now.getMinutes())}` }),
      "",
      ...lines,
      "",
      t("fileHowTo"),
      t("fileDontEdit"),
      "",
      code,
      "",
    ].filter((x) => x !== null).join("\r\n");
    download(`enginenoir-progress-${safeName(name) ? safeName(name) + "-" : ""}${stamp}.txt`, text);
    storage.markSaved();
    notify();
  }

  const safeName = (name) => String(name || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

  /*
   * Load a file of all courses. A course open on this page takes its part at once; for the other
   * courses the part is stored, or kept as "pending" when the browser already has progress for that
   * course (merged when it is opened). extraHandlers: { course: fn(data) } for data kept by a page
   * itself (Learn Python). → { ok, message, courses }
   */
  async function loadFile(text, extraHandlers) {
    const r = await decode(text);
    if (r.error) return { ok: false, message: t(r.error) };
    const before = readStore();
    const wasEmpty = !Object.keys(before.courses).length;
    const titles = [];
    const handlers = Object.assign({}, extraHandlers);
    for (const [c, h] of Object.entries(here)) handlers[c] = (data) => h.absorb(data);
    for (const [c, part] of Object.entries(r.payload.courses)) {
      if (!/^[a-z0-9]{1,20}$/.test(c) || !isObject(part) || !isObject(part.data)) continue;
      if (part.title) titles.push(L(part.title));
      if (handlers[c]) handlers[c](part.data);
      else {
        storage.update((st) => {
          if (!st.courses[c]) st.courses[c] = { title: part.title, line: "", data: part.data, at: Date.now() };
          else (st.pending[c] = Array.isArray(st.pending[c]) ? st.pending[c] : []).push(part.data);
        });
      }
    }
    storage.update((st) => {
      if (!st.name && typeof r.payload.name === "string") st.name = r.payload.name.trim().slice(0, 60);
      // only "saved" when the browser had nothing of its own: otherwise the merged progress is newer
      if (wasEmpty) {
        st.dirty = false;
        st.savedAt = Date.now();
      } else st.dirty = true;
    });
    notify();
    return { ok: true, message: titles.length ? t("loaded", { list: titles.join(", ") }) : t("loadedNone"), courses: Object.keys(r.payload.courses) };
  }

  /* let the student choose a file; resolves to the result of loadFile (or null) */
  function pickFile(extraHandlers) {
    return new Promise((resolve) => {
      const input = doc.createElement("input");
      input.type = "file";
      input.accept = ".txt,text/plain";
      input.addEventListener("change", async () => {
        const file = input.files[0];
        if (!file) return resolve(null);
        resolve(file.size > 2e6 ? { ok: false, message: t("tooBig") } : await loadFile(await file.text(), extraHandlers));
      });
      input.click();
    });
  }

  /* ---------- the record of one course ---------- */
  const empty = () => ({ skills: {}, items: {}, marks: {}, visits: {}, extra: {} });

  /*
   * Merging: for every item and mark the newest version wins. A skill's counts cover all its
   * history, so the larger history wins (loading last lesson's file and going on gives a file
   * that contains both).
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
    const seen = new Map(); // item → { first answered, helped } for items that are not kept
    let auto = 0;
    let data = empty();

    function absorb(incoming) {
      const inc = Object.assign(empty(), isObject(incoming) ? incoming : {});
      merge(data, inc);
      if (opts.mergeExtra) opts.mergeExtra(data.extra, isObject(inc.extra) ? inc.extra : {});
      else if (isObject(inc.extra)) for (const [k, v] of Object.entries(inc.extra)) if (!(k in data.extra)) data.extra[k] = v;
    }

    // what this browser kept, then files loaded while the course was closed, then older storage
    const slot = storage.slot(course);
    if (slot && isObject(slot.data)) absorb(slot.data);
    const pending = storage.takePending(course);
    pending.forEach(absorb);
    if (!slot && opts.migrate) {
      const extra = opts.migrate();
      if (isObject(extra)) Object.assign(data.extra, extra);
    }

    let timer = null;
    function flush() {
      clearTimeout(timer);
      timer = null;
      if (P.isEmpty() && !storage.slot(course)) return;
      let line;
      try {
        line = P.summary();
      } catch (e) {
        // a course's own summary may need parts of the course that aren't loaded yet: never lose progress for it
        line = t("fileSummary", P.totals());
      }
      storage.setSlot(course, { title: opts.title, line, data });
    }
    const changed = () => {
      clearTimeout(timer);
      timer = setTimeout(flush, 150);
      storage.update((st) => (st.dirty = true));
      notify();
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
          clearTimeout(timer);
          timer = setTimeout(flush, 150);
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
      /* one line about what was done (in the file); a course may give its own */
      summary: () => (opts.summary ? L(opts.summary(P)) : t("fileSummary", P.totals())),
      isEmpty() {
        return !Object.keys(data.skills).length && !Object.keys(data.marks).length && !Object.keys(data.extra).length;
      },
      /* progress in this browser that is not in a saved file yet (any course) */
      dirty: () => storage.dirty() && Object.keys(storage.read().courses).length > 0,
      savedAt: storage.savedAt,
      name: storage.name,
      setName: storage.setName,
      /* fn is called after every change, and after a file was saved or loaded */
      onChange(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
      },

      code: fileCode,
      save: saveFile,
      load: (text) => loadFile(text),
      pick: () => pickFile(),

      reset() {
        clearTimeout(timer);
        timer = null;
        data = empty();
        seen.clear();
        storage.removeSlot(course);
        notify();
      },
    };

    here[course] = {
      absorb(incoming) {
        absorb(incoming);
        flush();
      },
      flush,
    };
    // progress taken from older storage or from pending files: write it to this course's part now
    // (after the course has finished starting: wait for all deferred scripts of the page)
    if (pending.length || (!slot && !P.isEmpty())) {
      if (doc && doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", () => (timer = setTimeout(flush, 0)), { once: true });
      else timer = setTimeout(flush, 0);
    }
    // write what is still waiting when the page is closed or hidden
    if (root.addEventListener) root.addEventListener("pagehide", () => timer && flush());
    if (doc) doc.addEventListener("visibilitychange", () => doc.visibilityState === "hidden" && timer && flush());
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

  /* a page that keeps a course's data itself (Learn Python): { absorb(data), flush() } */
  const register = (course, handler) => (here[course] = handler);

  root.Progress = { create, register, storage, saveFile, loadFile, pickFile, fileCode, onChange: (fn) => (listeners.add(fn), () => listeners.delete(fn)), encode, decode, sha256, merge, empty, t, L, lang, TEXT, RECENT };
  if (typeof module !== "undefined") module.exports = root.Progress;
})(typeof window !== "undefined" ? window : globalThis);
