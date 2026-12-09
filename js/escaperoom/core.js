/*
 * core.js — shared helpers for the escape room (English + Dutch).
 *
 * Everything lives on one global object, window.ER:
 *   ER.lang          "en" or "nl", read from <html lang="...">
 *   ER.L(obj)        pick the right language from { en, nl }
 *   ER.t(key)        a fixed interface text from ER.TEXT
 *   ER.normalize(s)  how answers are compared (case, spaces and accents don't matter)
 *   ER.sha256(text)  SHA-256 as a hex string (uses the browser's crypto)
 *   ER.check(level, answer)  → { key, fragment } when the answer is right, otherwise null
 *   ER.store         progress in localStorage
 *   ER.tools         the interactive tools (tools/*.js add themselves here)
 *
 * Answers are never stored in plain text. For every accepted answer levels.js holds:
 *   v = SHA-256(key)              key = first 32 hex characters of SHA-256(salt|levelId|answer)
 *   f = the level's code letter, XOR-ed with SHA-256("fragment|" + key)
 * So the letter can only be read by someone who knows the answer.
 * Generate new values with:  node tools/hash-escape.js <levelId> <letter> "<answer>" ...
 */
window.ER = window.ER || {};

ER.lang = document.documentElement.lang === "nl" ? "nl" : "en";

ER.L = function (obj) {
  if (obj == null) return "";
  if (typeof obj === "string") return obj;
  return obj[ER.lang] ?? obj.en ?? "";
};

/* Lower case, no accents, no spaces or quotes: "1033 WB" = "1033wb", "San Francisco" = "sanfrancisco". */
ER.normalize = function (text) {
  return String(text)
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[\s"'`´‘’“”]/g, "");
};

ER.bytesToHex = (bytes) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
ER.hexToBytes = (hex) => Uint8Array.from(hex.match(/../g) || [], (h) => parseInt(h, 16));

ER.sha256 = async function (text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return ER.bytesToHex(new Uint8Array(digest));
};

/* The key of an answer: also what is saved as progress (it can't be turned back into the answer). */
ER.keyFor = async function (levelId, answer) {
  return (await ER.sha256(`${ER.SALT}|${levelId}|${ER.normalize(answer)}`)).slice(0, 32);
};

/* The level's code letter, unlocked with a key. */
ER.unlockFragment = async function (key, encryptedHex) {
  if (!encryptedHex) return "";
  const mask = ER.hexToBytes(await ER.sha256(`fragment|${key}`));
  const bytes = ER.hexToBytes(encryptedHex).map((b, i) => b ^ mask[i]);
  return new TextDecoder().decode(bytes);
};

/* Is this a known key for the level? Used to check answers and to load saved progress. */
ER.checkKey = async function (level, key) {
  const verifier = await ER.sha256(key);
  const match = level.answers.find((a) => a.v === verifier);
  return match ? { key, fragment: await ER.unlockFragment(key, match.f) } : null;
};

ER.check = async function (level, answer) {
  if (!ER.normalize(answer)) return null;
  return ER.checkKey(level, await ER.keyFor(level.id, answer));
};

ER.escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ---------- progress, saved in this browser only ---------- */
ER.store = {
  name: "enginenoir-escape-room-v1",
  load() {
    try {
      const data = JSON.parse(localStorage.getItem(this.name)) || {};
      return { keys: data.keys || {}, hints: data.hints || {}, started: data.started || null, finished: data.finished || null };
    } catch {
      return { keys: {}, hints: {}, started: null, finished: null };
    }
  },
  save(state) {
    try {
      localStorage.setItem(this.name, JSON.stringify(state));
    } catch {
      /* private mode: progress simply isn't kept */
    }
  },
  clear() {
    try {
      localStorage.removeItem(this.name);
    } catch {}
  },
};

ER.tools = {};

/* A tool registers itself:  ER.registerTool("caesar", { render(container, level) { ... }, stop() {...} }) */
ER.registerTool = function (name, tool) {
  ER.tools[name] = tool;
};

/* Fixed interface texts. Level texts live in levels.js. */
ER.TEXT = {
  layer: { en: "Layer", nl: "Laag" },
  locked: { en: "locked", nl: "op slot" },
  solved: { en: "cracked", nl: "gekraakt" },
  current: { en: "now", nl: "nu" },
  story: { en: "Incoming message", nl: "Binnenkomend bericht" },
  learn: { en: "What you need to know", nl: "Wat je moet weten" },
  task: { en: "Your task", nl: "Jouw opdracht" },
  answer: { en: "Answer", nl: "Antwoord" },
  submit: { en: "Submit", nl: "Invoeren" },
  checking: { en: "checking…", nl: "controleren…" },
  wrong: { en: "Access denied. That's not it, try again.", nl: "Toegang geweigerd. Dat is het niet, probeer opnieuw." },
  empty: { en: "Type an answer first.", nl: "Typ eerst een antwoord." },
  hints: { en: "Hints", nl: "Hints" },
  hintButton: { en: "Show hint", nl: "Toon hint" },
  hintUsed: { en: "hints used", nl: "hints gebruikt" },
  noMoreHints: { en: "No more hints for this layer.", nl: "Geen hints meer voor deze laag." },
  debrief: { en: "Layer cracked!", nl: "Laag gekraakt!" },
  youGot: { en: "Code letter unlocked:", nl: "Codeletter ontgrendeld:" },
  next: { en: "Next layer", nl: "Volgende laag" },
  code: { en: "Escape code", nl: "Ontsnappingscode" },
  time: { en: "Time", nl: "Tijd" },
  reset: { en: "Reset my progress", nl: "Mijn voortgang wissen" },
  resetConfirm: {
    en: "Start the whole escape room again? All cracked layers on this computer are forgotten.",
    nl: "De hele escaperoom opnieuw beginnen? Alle gekraakte lagen op deze computer worden vergeten.",
  },
  levels: { en: "Layers", nl: "Lagen" },
  open: { en: "open", nl: "open" },
  copy: { en: "Copy", nl: "Kopieer" },
  copied: { en: "Copied!", nl: "Gekopieerd!" },
  download: { en: "Download the file", nl: "Download het bestand" },
};

ER.t = (key) => ER.L(ER.TEXT[key]) || key;
