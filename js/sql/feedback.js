/*
 * js/sql/feedback.js: the feedback page of the SQL murder mysteries (#/feedback).
 *
 * The skills are the sections of the SQL guide that the steps of the cases need (step.sql). A
 * step that is checked counts as an attempt for each of its SQL sections; a hint or skipping the
 * step counts as help. app.js reports them with SQ.note(caseId, step, ok) and SQ.noteHelp(caseId, step).
 */
window.SQ = window.SQ || {};

(function () {
  const R = SQ.record;
  Object.assign(SQ.TEXT, {
    navFeedback: { en: "Feedback", nl: "Feedback" },
    fbCaseTitle: { en: "Case {n}: {title}", nl: "Zaak {n}: {title}" },
    fbStep: { en: "Case {n}, step {step}: {title}", nl: "Zaak {n}, stap {step}: {title}" },
    fbHints: { en: "{n} hint(s)", nl: "{n} hint(s)" },
    fbSkipped: { en: "skipped", nl: "overgeslagen" },
    fbSolved: { en: "steps solved", nl: "stappen opgelost" },
    fbFirst: { en: "solved without a hint or a wrong answer", nl: "opgelost zonder hint of fout antwoord" },
    fbHintsUsed: { en: "hints used", nl: "hints gebruikt" },
    fbIntro: {
      en: "Which parts of SQL went well in the cases, and which to read again. A step counts as \"right the first time\" when your first answer was right without hints.",
      nl: "Welke onderdelen van SQL goed gingen in de zaken, en welke je nog eens kunt lezen. Een stap telt als \"in één keer goed\" als je eerste antwoord goed was, zonder hints.",
    },
  });

  // each SQL section once per step
  const sectionsOf = (step) => [...new Set((step.sql || []).map((x) => x[0]))];
  const item = (caseId, n, sec) => `${caseId}:${n}:${sec}`;

  SQ.note = function (caseId, n, ok) {
    const step = SQ.CASES[caseId].steps[n - 1];
    for (const sec of sectionsOf(step)) R.attempt(sec, ok, { item: item(caseId, n, sec), keep: true });
  };
  SQ.noteHelp = function (caseId, n) {
    const step = SQ.CASES[caseId].steps[n - 1];
    for (const sec of sectionsOf(step)) R.helped(sec, { item: item(caseId, n, sec), keep: true });
  };

  function skills() {
    const ids = Object.keys(SQ.CASES);
    const used = new Set();
    ids.forEach((id) => SQ.CASES[id].steps.forEach((s) => sectionsOf(s).forEach((x) => used.add(x))));
    return SQ.PAGES.guide.blocks.filter((b) => b.h && used.has(b.id)).map((b) => {
      // practise in the first step that needs this section and is not solved yet (else the first one)
      let first = null;
      let open = null;
      ids.forEach((id, ci) => SQ.CASES[id].steps.forEach((s, i) => {
        if (!sectionsOf(s).includes(b.id)) return;
        const at = { id, ci, n: i + 1, s };
        first = first || at;
        if (!open && !SQ.progress.get(id).solved.includes(i + 1)) open = at;
      }));
      const at = open || first;
      return {
        id: b.id,
        title: b.h,
        read: [{ label: SQ.L(b.h), href: "#/guide/" + b.id }],
        practise: { label: SQ.t("fbStep", { n: at.ci + 1, step: at.n, title: SQ.L(at.s.title) }), href: `#/${at.id}/step-${at.n}` },
        min: 2,
      };
    });
  }

  function cases() {
    return Object.keys(SQ.CASES).map((id, ci) => {
      const c = SQ.CASES[id];
      const p = SQ.progress.get(id);
      return {
        title: SQ.t("fbCaseTitle", { n: ci + 1, title: SQ.L(c.title) }) + ` (${SQ.t("progress", { done: p.solved.length, total: c.steps.length })})`,
        body: Progress.checklist(c.steps.map((s, i) => {
          const n = i + 1;
          const notes = [];
          if (!p.solved.includes(n) && p.skipped.includes(n)) notes.push(SQ.t("fbSkipped"));
          if (p.hints[n]) notes.push(SQ.t("fbHints", { n: p.hints[n] }));
          return {
            label: `${SQ.t("step", { n })}: ${SQ.L(s.title)}`,
            href: `#/${id}/step-${n}`,
            state: p.solved.includes(n) ? "done" : p.skipped.includes(n) ? "half" : "",
            note: notes.join(", "),
          };
        })),
      };
    });
  }

  function sums() {
    let solved = 0;
    let total = 0;
    let clean = 0;
    let hints = 0;
    for (const id of Object.keys(SQ.CASES)) {
      const c = SQ.CASES[id];
      const p = SQ.progress.get(id);
      total += c.steps.length;
      solved += p.solved.length;
      hints += Object.values(p.hints).reduce((a, b) => a + b, 0);
      // right the first time: every SQL section of the step was right at the first check
      clean += p.solved.filter((n) => sectionsOf(c.steps[n - 1]).every((sec) => (R.item(item(id, n, sec)) || {}).first)).length;
    }
    return [[`${solved} / ${total}`, SQ.t("fbSolved")], [clean, SQ.t("fbFirst")], [hints, SQ.t("fbHintsUsed")]];
  }

  SQ.feedbackPage = function (view, redraw) {
    document.title = `${Progress.t("pageTitle")} · ${document.body.dataset.site}`;
    SQ.fill(view, Progress.reviewPage(R, { skills: skills(), sums: sums(), sections: cases(), intro: SQ.t("fbIntro"), onLoad: redraw }));
    window.scrollTo(0, 0);
  };
})();
