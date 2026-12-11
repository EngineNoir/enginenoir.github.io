/*
 * js/sql/check.js: checking answers and keeping progress.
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
 *   SQ.progress.update(caseId, fn)   change it (kept by SQ.record below)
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

/* Progress of the cases. It is kept in SQ.record (js/shared/progress.js): in this browser's
   localStorage, and in the student's progress file. */
SQ.record = Progress.create({
  course: "sql",
  title: { en: "SQL murder mysteries", nl: "SQL-moordmysteries" },
  summary: () => {
    const ids = Object.keys(SQ.CASES);
    const parts = ids.map((id, i) => SQ.t("navCase", { n: i + 1 }) + ": " + SQ.t("progress", { done: SQ.progress.get(id).solved.length, total: SQ.CASES[id].steps.length }));
    return parts.join(", ") + ".";
  },
  // progress of the cases from before the shared progress store (read once, then removed)
  migrate() {
    try {
      const old = JSON.parse(Progress.storage.takeOld("sq-progress-v1") || "null");
      return old && typeof old === "object" ? { cases: old } : null;
    } catch (e) {
      return null;
    }
  },
  // a loaded file adds to what was done on the page: steps solved in either count as solved
  mergeExtra(into, inc) {
    const cases = (into.cases = into.cases || {});
    for (const [id, q] of Object.entries((inc && inc.cases) || {})) {
      if (!q || typeof q !== "object") continue;
      const p = (cases[id] = cases[id] || { solved: [], skipped: [], hints: {} });
      const nums = (a) => (Array.isArray(a) ? a.filter((n) => Number.isInteger(n) && n > 0 && n < 100) : []);
      for (const n of nums(q.solved)) if (!p.solved.includes(n)) p.solved.push(n);
      for (const n of nums(q.skipped)) if (!p.skipped.includes(n) && !p.solved.includes(n)) p.skipped.push(n);
      for (const [n, v] of Object.entries(q.hints || {})) if (Number.isInteger(v) && v > 0) p.hints[n] = Math.max(p.hints[n] || 0, Math.min(v, 20));
    }
  },
});

SQ.progress = (function () {
  const R = SQ.record;
  const cases = () => (R.extra.cases = R.extra.cases || {});
  const get = (id) => {
    const p = cases()[id] || {};
    return { solved: p.solved || [], skipped: p.skipped || [], hints: p.hints || {} };
  };
  return {
    get,
    update(id, fn) {
      const p = get(id);
      fn(p);
      cases()[id] = p;
      R.touch();
    },
    reset(id) {
      delete cases()[id];
      R.touch();
    },
  };
})();
