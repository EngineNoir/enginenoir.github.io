/*
 * js/sql/check.js: checking answers and remembering progress.
 *
 * The site never contains the answers. js/sql/answers.js only holds, per checkpoint,
 *     PBKDF2-SHA256(normalised answer, salt "<salt>|<case>|<step>", iterations)
 * An answer typed by a student is normalised (lower case, accents and everything except
 * letters and digits removed, so "AB-123-C", "ab123c" and "Ab 123 C" are the same), hashed the
 * same way and compared. The slow hash (many iterations) makes guessing by trying every
 * name from the data take a long time.
 *
 *   SQ.normalise(text)               → the form that is hashed
 *   SQ.checkAnswer(caseId, step, text) → Promise<boolean>   (step counts from 1)
 *   SQ.progress.get(caseId)          → { solved: [steps], skipped: [steps], hints: {step: n} }
 *   SQ.progress.update(caseId, fn)   change and save (localStorage, this browser only)
 *   SQ.progress.reset(caseId)
 */
window.SQ = window.SQ || {};

SQ.normalise = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

SQ.canCheck = () => Boolean(window.crypto && crypto.subtle && window.TextEncoder);

SQ.checkAnswer = async function (caseId, step, text) {
  const A = SQ.ANSWERS;
  const expected = A.cases[caseId] && A.cases[caseId][step - 1];
  const value = SQ.normalise(text);
  if (!expected || !value) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(value), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(`${A.salt}|${caseId}|${step}`), iterations: A.iterations },
    key,
    256,
  );
  const hex = [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return hex === expected;
};

SQ.progress = (function () {
  const KEY = "sq-progress-v1";
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem(KEY) || "{}") || {};
  } catch (e) {
    data = {};
  }
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (e) {
      /* private mode: keep it for this visit */
    }
  };
  const get = (id) => {
    const p = data[id] || {};
    return { solved: p.solved || [], skipped: p.skipped || [], hints: p.hints || {} };
  };
  return {
    get,
    update(id, fn) {
      const p = get(id);
      fn(p);
      data[id] = p;
      save();
    },
    reset(id) {
      delete data[id];
      save();
    },
  };
})();
