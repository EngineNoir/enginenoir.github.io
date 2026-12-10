/*
 * quiz.js: multiple-choice questions with feedback per wrong answer.
 *
 *   PY.widgets.quiz(block) → element        all questions of a quiz block
 *   PY.widgets.question(q, { onAnswered }) → element   one question (also used by Review)
 *
 *   q = { id, q, code, options: [{ text, code, correct, why, tag }], explain, tag }
 *     q        the question (may use `code`)
 *     code     optional code shown with the question
 *     options  each wrong option has a "why": the explanation for exactly that mistake,
 *              and optionally the misconception tag it reveals
 *     explain  shown after a right answer
 *     tag      the misconception this question checks (cleared when answered right)
 *
 * Before checking, students say how sure they are (sure / unsure / guess). A right guess still
 * comes back soon in Review; a confident wrong answer is flagged as a misconception to work on.
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

PY.widgets.question = function (q, options = {}) {
  const lettered = (i) => String.fromCharCode(65 + i);
  const name = "q-" + q.id;
  let picked = null;
  let confidence = null;
  let attempts = 0;
  let firstRecorded = false;

  const check = PY.el("button", { class: "btn", type: "button", text: PY.t("check"), disabled: true, on: { click: submit } });
  const feedback = PY.el("div", { class: "py-quiz-feedback", attrs: { "aria-live": "polite" } });

  const choices = PY.el(
    "div",
    { class: "py-options", attrs: { role: "radiogroup", "aria-label": PY.t("answers") } },
    q.options.map((option, i) => {
      const radio = PY.el("input", {
        type: "radio",
        name,
        value: String(i),
        on: {
          change: () => {
            picked = i;
            update();
          },
        },
      });
      return PY.el(
        "label",
        { class: "py-option" },
        radio,
        PY.el("span", { class: "py-option-letter", text: lettered(i) }),
        option.code != null ? PY.el("pre", { class: "py-option-code", text: PY.L(option.code) }) : PY.el("span", null, PY.rich(option.text))
      );
    })
  );

  const sureButtons = ["sure", "unsure", "guess"].map((level) =>
    PY.el("button", {
      class: "py-chip",
      type: "button",
      text: PY.t("conf_" + level),
      attrs: { "aria-pressed": "false" },
      on: {
        click: (event) => {
          confidence = level;
          sureButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === event.currentTarget)));
          update();
        },
      },
    })
  );

  function update() {
    check.disabled = picked == null || confidence == null;
  }

  function submit() {
    const option = q.options[picked];
    const right = Boolean(option.correct);
    attempts += 1;
    if (!firstRecorded) {
      firstRecorded = true;
      PY.store.answer(q.id, right, confidence);
      if (options.onAnswered) options.onAnswered(right, confidence);
    }
    if (!right && option.tag) PY.store.noteMisconception(option.tag);
    if (right && q.tag && attempts === 1) PY.store.clearMisconception(q.tag);

    PY.clear(feedback);
    if (right) {
      let note = attempts === 1 ? PY.t("quizRight") : PY.t("quizRightLater");
      if (attempts === 1 && confidence === "guess") note += " " + PY.t("quizLuckyGuess");
      feedback.append(PY.el("p", { class: "py-good", text: note }));
      if (option.why) feedback.append(PY.el("p", null, PY.rich(option.why)));
      if (q.explain) feedback.append(PY.el("p", null, PY.rich(q.explain)));
      choices.querySelectorAll("input").forEach((input) => (input.disabled = true));
      check.disabled = true;
      check.hidden = true;
    } else {
      feedback.append(PY.el("p", { class: "py-bad", text: attempts === 1 && confidence === "sure" ? PY.t("quizWrongSure") : PY.t("quizWrong") }));
      if (option.why) feedback.append(PY.el("p", null, PY.rich(option.why)));
      if (option.tag && PY.MISCONCEPTIONS[option.tag]) {
        const m = PY.MISCONCEPTIONS[option.tag];
        feedback.append(PY.el("p", { class: "py-hint" }, PY.el("strong", { text: PY.L(m.title) + ". " }), PY.rich(m.text)));
      }
      const label = choices.children[picked];
      label.classList.add("is-wrong");
      label.querySelector("input").disabled = true;
      picked = null;
      update();
      if (attempts >= 2) {
        const reveal = PY.el("button", {
          class: "btn btn-outline",
          type: "button",
          text: PY.t("showAnswer"),
          on: {
            click: () => {
              const index = q.options.findIndex((o) => o.correct);
              choices.children[index].classList.add("is-right");
              reveal.remove();
              if (q.explain) feedback.append(PY.el("p", null, PY.rich(q.explain)));
            },
          },
        });
        feedback.append(reveal);
      }
    }
  }

  return PY.el(
    "div",
    { class: "py-question" },
    PY.el("p", { class: "py-question-text" }, PY.rich(q.q)),
    q.code != null ? PY.code(q.code) : null,
    choices,
    PY.el("div", { class: "py-confidence" }, PY.el("span", { class: "py-muted", text: PY.t("howSure") }), sureButtons),
    PY.el("div", { class: "py-actions" }, check),
    feedback
  );
};

PY.widgets.quiz = function (block) {
  return PY.el(
    "div",
    { class: "py-block py-quiz" },
    PY.el("div", { class: "py-block-head" }, PY.el("p", { class: "py-block-title" }, PY.el("span", { class: "py-badge", text: PY.t("quiz") }), " ", PY.rich(block.title || PY.t("checkYourself")))),
    block.questions.map((q, i) =>
      PY.el("div", { class: "py-quiz-item" }, PY.el("p", { class: "py-quiz-number", text: PY.t("questionOf", { i: i + 1, n: block.questions.length }) }), PY.widgets.question(q))
    )
  );
};
