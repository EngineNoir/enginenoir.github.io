/*
 * widgets/quiz.js: a few multiple-choice questions to check understanding.
 *
 *   AI.widgets.quiz({ questions: [{ q, options: [..], answer: index, explain }], skill, key })   (texts are { en, nl })
 *
 * Answers are reported to AI.progress (js/ai/feedback.js: in memory, saved to a file by the student)
 * as skill <skill> (the chapter id), item <key>:<question number>. Only the first answer counts.
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  qzRight: { en: "Right!", nl: "Goed!" },
  qzWrong: { en: "Not quite.", nl: "Niet helemaal." },
  qzScore: { en: "{right} of {total} right the first time.", nl: "{right} van de {total} in één keer goed." },
  qzQuestion: { en: "Question {n}", nl: "Vraag {n}" },
});

AI.widgets.quiz = function ({ questions, skill, key }) {
  const first = new Map();
  const score = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const update = () => {
    if (first.size) score.textContent = AI.t("qzScore", { right: [...first.values()].filter(Boolean).length, total: questions.length });
  };
  const items = questions.map((question, n) => {
    const feedback = AI.el("div", { class: "ai-quiz-feedback", attrs: { "aria-live": "polite" } });
    const buttons = AI.L(question.options).map((option, i) =>
      AI.el("button", {
        type: "button",
        class: "ai-quiz-option",
        on: {
          click: () => {
            const right = i === question.answer;
            if (!first.has(n)) first.set(n, right);
            if (skill && AI.progress) AI.progress.attempt(skill, right, { item: `${key}:q${n}`, keep: true });
            buttons.forEach((b, j) => {
              b.classList.toggle("is-right", right && j === i);
              b.classList.toggle("is-wrong", !right && j === i);
              b.setAttribute("aria-pressed", String(j === i));
            });
            AI.fill(feedback, AI.el("strong", { text: right ? AI.t("qzRight") : AI.t("qzWrong") }), " ", right || question.hintWrong == null ? AI.rich(question.explain) : AI.rich(question.hintWrong));
            feedback.className = "ai-quiz-feedback " + (right ? "is-right" : "is-wrong");
            update();
          },
        },
      }, AI.rich(option))
    );
    return AI.el(
      "li",
      { class: "ai-quiz-item" },
      AI.el("p", { class: "ai-quiz-q" }, AI.el("span", { class: "visually-hidden", text: AI.t("qzQuestion", { n: n + 1 }) + ": " }), AI.rich(question.q)),
      AI.el("div", { class: "ai-quiz-options" }, buttons),
      feedback
    );
  });
  return AI.el("div", { class: "ai-quiz" }, AI.el("ol", null, items), score);
};
