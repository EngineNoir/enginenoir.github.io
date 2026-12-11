/*
 * progress.js: feedback (what goes well, what to practise, what next: feedback.js), what you have
 * mastered, which misconceptions keep coming back, how well your confidence matches your
 * answers, and saving/loading progress as a file.
 */
window.PY = window.PY || {};
PY.views = PY.views || {};

PY.views.progress = function (view) {
  const rows = PY.lessons.map((lesson) => {
    const m = PY.store.mastery(lesson);
    const bar = PY.el("span", { class: "py-meter-fill" });
    bar.style.setProperty("--value", m.score);
    return PY.el(
      "tr",
      { class: "level-" + m.level },
      PY.el("th", { scope: "row" }, PY.el("a", { href: `#/lesson/${lesson.id}` }, PY.rich(lesson.title))),
      PY.el("td", { text: PY.levelName(lesson.level) }),
      PY.el("td", null, PY.el("span", { class: "py-meter", attrs: { role: "img", "aria-label": PY.t("masteryLabel", { pct: Math.round(m.score * 100) }) } }, bar)),
      PY.el("td", { text: `${m.done} / ${m.total}` }),
      PY.el("td", { text: PY.t("mastery_" + m.level) })
    );
  });

  // Calibration: how often were you right when you were sure, unsure or guessing?
  const calibration = { sure: [0, 0], unsure: [0, 0], guess: [0, 0] };
  let answered = 0;
  let correct = 0;
  for (const { q } of PY.allQuestions()) {
    const state = PY.store.question(q.id);
    if (!state) continue;
    answered += 1;
    if (state.last === "right") correct += 1;
    if (state.confidence && calibration[state.confidence]) {
      calibration[state.confidence][1] += 1;
      if (state.last === "right") calibration[state.confidence][0] += 1;
    }
  }
  const calibrationRows = ["sure", "unsure", "guess"].map((level) => {
    const [right, total] = calibration[level];
    return PY.el("tr", null, PY.el("th", { scope: "row", text: PY.t("conf_" + level) }), PY.el("td", { text: total ? `${Math.round((right / total) * 100)}% (${right} / ${total})` : "–" }));
  });
  const [sureRight, sureTotal] = calibration.sure;
  let calibrationNote = PY.t("calibrationNone");
  if (sureTotal >= 3) calibrationNote = sureRight / sureTotal >= 0.8 ? PY.t("calibrationGood") : PY.t("calibrationOver");

  const exercises = PY.lessons.flatMap((l) => l.blocks.filter((b) => b.t === "exercise").map((b) => PY.store.activity(`${l.id}/${b.id}`)));
  const solved = exercises.filter((a) => a.done).length;
  const weak = PY.store.misconceptions();

  /* Load by pasting the code (when a file can't be opened, e.g. it was e-mailed as text). */
  const pasteField = PY.el("textarea", { class: "py-predict-field", rows: 3, spellcheck: false, attrs: { "aria-label": PY.t("pfPasteLabel"), placeholder: "PYP1Z-…" } });
  const pasteResult = PY.el("p", { attrs: { "aria-live": "polite" } });
  const loadPasted = async () => {
    const result = await PY.progressFile.load(pasteField.value);
    if (result.ok) PY.progressFile.announce(result);
    else {
      pasteResult.className = "py-bad";
      pasteResult.textContent = result.message;
    }
  };
  const showCode = async (event) => {
    const code = await PY.progressFile.code();
    event.currentTarget.replaceWith(PY.el("pre", { class: "py-code py-progress-code", text: code }));
  };

  PY.fill(view,
    PY.el("p", { class: "label", text: PY.t("navProgress") }),
    PY.el("h1", { text: PY.t("progressTitle") }),
    PY.el(
      "dl",
      { class: "spec py-stats" },
      PY.el("div", null, PY.el("dt", { text: PY.t("statExercises") }), PY.el("dd", { text: `${solved} / ${exercises.length}` })),
      PY.el("div", null, PY.el("dt", { text: PY.t("statQuestions") }), PY.el("dd", { text: answered ? `${correct} / ${answered}` : "–" })),
      PY.el("div", null, PY.el("dt", { text: PY.t("statDue") }), PY.el("dd", null, PY.el("a", { href: "#/review", text: String(PY.reviewQueue().length) })))
    ),
    PY.feedbackView(),
    PY.el("h2", { text: PY.t("perLesson") }),
    PY.el(
      "div",
      { class: "py-table-wrap" },
      PY.el(
        "table",
        { class: "py-table py-progress-table" },
        PY.el("thead", null, PY.el("tr", null, [PY.t("lesson"), PY.t("levelCol"), PY.t("masteryCol"), PY.t("doneCol"), PY.t("statusCol")].map((h) => PY.el("th", { scope: "col", text: h })))),
        PY.el("tbody", null, rows)
      )
    ),
    PY.el("h2", { text: PY.t("weakTitle") }),
    weak.length ? PY.el("ul", { class: "py-weak-list" }, weak.map((m) => PY.misconceptionItem(m))) : PY.el("p", { class: "py-muted", text: PY.t("weakNone") }),
    PY.el("h2", { text: PY.t("calibrationTitle") }),
    PY.el("p", null, PY.rich(PY.t("calibrationIntro"))),
    PY.el("div", { class: "py-table-wrap" }, PY.el("table", { class: "py-table py-small-table" }, PY.el("tbody", null, calibrationRows))),
    PY.el("p", null, PY.rich(calibrationNote)),
    PY.el("h2", { text: PY.t("saveTitle") }),
    PY.el("p", null, PY.rich(PY.t("saveIntro"))),
    PY.el(
      "div",
      { class: "py-actions" },
      PY.el("button", { class: "btn", type: "button", text: PY.t("pfSave"), on: { click: () => PY.progressFile.save() } }),
      PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("pfLoad"), on: { click: () => PY.progressFile.pick() } })
    ),
    PY.el(
      "details",
      { class: "py-details" },
      PY.el("summary", { text: PY.t("pfPasteTitle") }),
      PY.el("p", { class: "py-muted", text: PY.t("pfPasteIntro") }),
      pasteField,
      PY.el("div", { class: "py-actions" }, PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("pfPasteLoad"), on: { click: loadPasted } }), PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("pfShowCode"), on: { click: showCode } })),
      pasteResult
    ),
    PY.el("h2", { text: PY.t("resetTitle") }),
    PY.el(
      "div",
      { class: "py-actions" },
      PY.el(
        "button",
        {
          class: "btn btn-outline",
          type: "button",
          text: PY.t("resetProgress"),
          on: {
            click: () => {
              if (confirm(PY.t("confirmResetAll"))) {
                PY.store.reset();
                PY.route(true);
              }
            },
          },
        }
      )
    )
  );
};
