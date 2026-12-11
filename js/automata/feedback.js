/*
 * js/automata/feedback.js: progress and the feedback page of the automata course (#/feedback).
 *
 * AU.progress is the record of this course (js/shared/progress.js): kept in this browser's
 * localStorage and in the student's progress file. widgets/practice.js reports every answer:
 *   AU.progress.attempt(kind, ok, { item })   kind: valid | write | dfa | convert
 *   AU.progress.helped(kind, { item })        "show an answer" in a write question
 */
(function () {
  const { t, L } = AU;
  AU.progress = Progress.create({
    course: "automata",
    title: { en: "Automata, grammars and Turing machines", nl: "Automaten, grammatica's en Turingmachines" },
    migrate: () => (Progress.storage.takeOld("au-score-v1"), null), // the old total score has no detail to keep
  });

  Object.assign(AU.TEXT, {
    navFeedback: { en: "Feedback", nl: "Feedback" },
  });

  // where each kind of question is explained: [chapter id, section id]
  const READ = {
    valid: [["languages", "rules"], ["languages", "derivation"]],
    write: [["languages", "rules"], ["languages", "recursion"]],
    dfa: [["automata", "graph"], ["automata", "run"]],
    convert: [["conversion", "g2a"], ["conversion", "a2g"]],
  };

  function link([chapter, id]) {
    const c = AU.CHAPTERS.find((x) => x.id === chapter);
    const b = c && c.blocks.find((x) => x.h && x.id === id);
    return { label: c && b ? `${L(c.title)}: ${L(b.h)}` : chapter, href: `#/c/${chapter}/${id}` };
  }

  AU.skills = () => Object.keys(READ).map((kind) => ({
    id: kind,
    title: t("pr_" + kind),
    read: READ[kind].map(link),
    practise: { href: "#/practice/" + kind },
  }));

  AU.feedbackPage = function (redraw) {
    return { title: Progress.t("pageTitle"), nodes: [Progress.reviewPage(AU.progress, { skills: AU.skills(), onLoad: redraw })] };
  };
})();
