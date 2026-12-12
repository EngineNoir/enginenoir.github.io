/*
 * review.js: spaced repetition. Quiz questions come back after 1, 3, 7 and 16 days when you
 * answer them right, and the next day when you get them wrong (store.js keeps the boxes).
 * Retrieval practice spread over time is one of the best-supported ways to remember things.
 *
 *   PY.reviewQueue() → [{ lesson, q }] questions that are due today
 *   PY.views.review(view)
 */
window.PY = window.PY || {};
PY.views = PY.views || {};

PY.allQuestions = function () {
  const list = [];
  for (const { lesson, block } of PY.allBlocks("quiz")) for (const q of block.questions) list.push({ lesson, q });
  return list;
};

PY.reviewQueue = function () {
  return PY.allQuestions().filter(({ q }) => PY.store.isDue(q.id));
};

PY.views.review = function (view) {
  const due = PY.reviewQueue();
  const visited = PY.allQuestions().filter(({ lesson }) => PY.store.visited(lesson.id));
  const weak = PY.store.misconceptions().slice(0, 5);

  function session(items, title) {
    Cite.begin();
    let right = 0;
    let answered = 0;
    const list = PY.el("div", { class: "py-review-list" });
    const score = PY.el("p", { class: "py-review-score", attrs: { "aria-live": "polite" } });
    items.forEach(({ lesson, q }, i) => {
      list.append(
        PY.el(
          "div",
          { class: "py-block py-quiz-item" },
          PY.el("p", { class: "py-quiz-number" }, PY.t("questionOf", { i: i + 1, n: items.length }), " · ", PY.el("a", { href: `#/lesson/${lesson.id}` }, PY.rich(lesson.title))),
          PY.widgets.question(q, {
            onAnswered: (ok) => {
              answered += 1;
              if (ok) right += 1;
              score.textContent = PY.t("reviewScore", { right, answered, n: items.length });
            },
          })
        )
      );
    });
    PY.fill(view,
      PY.el("h1", { text: title }),
      PY.el("p", null, PY.rich(PY.t("reviewSessionIntro"))),
      score,
      list,
      Cite.list(),
      PY.el("div", { class: "py-actions" }, PY.el("a", { class: "btn btn-outline", href: "#/review", text: PY.t("backToReview"), on: { click: () => PY.route(true) } }))
    );
    view.focus();
  }

  const start = (items, title) => PY.el("button", { class: "btn", type: "button", text: title, disabled: !items.length, on: { click: () => session(items, title) } });

  PY.fill(view,
    PY.el("p", { class: "label", text: PY.t("navReview") }),
    PY.el("h1", { text: PY.t("reviewTitle") }),
    PY.el("p", { class: "py-lead" }, PY.rich(PY.t("reviewIntro"))),
    PY.el(
      "div",
      { class: "py-review-options" },
      PY.el(
        "div",
        { class: "card" },
        PY.el("h2", { text: PY.t("reviewDueTitle") }),
        PY.el("p", null, due.length ? PY.t("reviewDueCount", { n: due.length }) : PY.t("reviewNothingDue")),
        start(due.slice(0, 12), PY.t("reviewStartDue"))
      ),
      PY.el(
        "div",
        { class: "card" },
        PY.el("h2", { text: PY.t("reviewMixedTitle") }),
        PY.el("p", null, visited.length ? PY.t("reviewMixedText") : PY.t("reviewMixedEmpty")),
        start(PY.shuffle(visited).slice(0, 8), PY.t("reviewStartMixed"))
      )
    ),
    weak.length
      ? PY.el(
          "section",
          { class: "py-weak" },
          PY.el("h2", { text: PY.t("weakTitle") }),
          PY.el("p", null, PY.t("weakIntro")),
          PY.el("ul", { class: "py-weak-list" }, weak.map((m) => PY.misconceptionItem(m)))
        )
      : null
  );
};

/* One misconception with its explanation and a link to the lesson about it. */
PY.misconceptionItem = function (m) {
  const info = PY.MISCONCEPTIONS[m.tag];
  if (!info) return null;
  const lesson = PY.lesson(info.lesson);
  return PY.el(
    "li",
    { class: "py-weak-item" },
    PY.el("p", { class: "py-weak-title" }, PY.el("strong", { text: PY.L(info.title) }), PY.el("span", { class: "py-muted", text: " · " + PY.t("seenTimes", { n: m.count - m.cleared }) })),
    PY.el("p", null, PY.rich(info.text)),
    lesson ? PY.el("a", { href: `#/lesson/${lesson.id}` }, PY.t("practiseIn") + " ", PY.rich(lesson.title)) : null
  );
};
