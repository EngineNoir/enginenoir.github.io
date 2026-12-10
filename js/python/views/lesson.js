/*
 * lesson.js: draws one lesson from its blocks (see content/lessons-basics.js for the format).
 *
 *   PY.views.lesson(view, lessonId)
 *
 * Block types:
 *   p, h (section heading), h3, list, olist, note (kind: tip | warn | jupyter | deeper), table,
 *   static (code that isn't run), code (runnable example), predict, quiz, parsons, exercise
 */
window.PY = window.PY || {};
PY.views = PY.views || {};

(function () {
  const RENDER = {
    p: (b) => PY.el("p", null, PY.rich(b.text)),
    h: (b, lesson, i) => PY.el("h2", { class: "py-section", id: `${lesson.id}-${b.id || i}` }, PY.rich(b.text)),
    h3: (b) => PY.el("h3", null, PY.rich(b.text)),
    list: (b) => PY.el("ul", { class: "py-list" }, PY.loc(b.items).map((item) => PY.el("li", null, PY.rich(item)))),
    olist: (b) => PY.el("ol", { class: "py-list" }, PY.loc(b.items).map((item) => PY.el("li", null, PY.rich(item)))),
    note: (b) =>
      PY.el(
        "aside",
        { class: "py-note is-" + (b.kind || "tip") },
        PY.el("p", { class: "py-note-title", text: b.title ? PY.L(b.title) : PY.t("note_" + (b.kind || "tip")) }),
        [].concat(PY.L(b.text)).map((p) => PY.el("p", null, PY.rich(p)))
      ),
    table: (b) => {
      const table = PY.el("table", { class: "py-table" });
      if (b.head) table.append(PY.el("thead", null, PY.el("tr", null, PY.loc(b.head).map((h) => PY.el("th", { scope: "col" }, PY.rich(h))))));
      table.append(PY.el("tbody", null, PY.loc(b.rows).map((row) => PY.el("tr", null, row.map((cell) => PY.el("td", null, PY.rich(String(cell))))))));
      return PY.el("div", { class: "py-table-wrap" }, table);
    },
    static: (b) =>
      PY.el(
        "div",
        { class: "py-block py-static" },
        b.title ? PY.el("p", { class: "py-block-title" }, PY.rich(b.title)) : null,
        b.lang === "python" || !b.lang ? PY.code(b.code) : PY.el("pre", { class: "py-code", text: PY.L(b.code) })
      ),
    code: (b, lesson) => PY.widgets.runnable(b, { key: `${lesson.id}/${b.id}` }),
    predict: (b, lesson) => PY.widgets.predict(b, { key: `${lesson.id}/${b.id}` }),
    quiz: (b) => PY.widgets.quiz(b),
    parsons: (b, lesson) => PY.widgets.parsons(b, { key: `${lesson.id}/${b.id}` }),
    exercise: (b, lesson) => PY.widgets.exercise(b, { key: `${lesson.id}/${b.id}` }),
  };

  PY.levelName = (level) => PY.t("level_" + level);

  PY.views.lesson = function (view, lessonId) {
    const lesson = PY.lesson(lessonId);
    if (!lesson) return PY.views.notFound(view);
    PY.store.visit(lesson.id);
    const index = PY.lessons.indexOf(lesson);
    const previous = PY.lessons[index - 1];
    const next = PY.lessons[index + 1];

    const sections = lesson.blocks
      .map((b, i) => ({ b, i }))
      .filter(({ b }) => b.t === "h")
      .map(({ b, i }) => PY.el("li", null, PY.el("a", { href: `#/lesson/${lesson.id}`, dataset: { target: `${lesson.id}-${b.id || i}` } }, PY.rich(b.text))));

    const toc = PY.el("nav", { class: "py-toc", attrs: { "aria-label": PY.t("onThisPage") } }, PY.el("p", { class: "py-panel-title", text: PY.t("onThisPage") }), PY.el("ol", null, sections));
    toc.addEventListener("click", (event) => {
      const link = event.target.closest("a[data-target]");
      if (!link) return;
      event.preventDefault();
      const target = document.getElementById(link.dataset.target);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    const header = PY.el(
      "header",
      { class: "py-lesson-head" },
      PY.el("p", { class: "label", text: `${PY.levelName(lesson.level)} · ${PY.t("lessonN", { n: index + 1 })}` }),
      PY.el("h1", null, PY.rich(lesson.title)),
      lesson.intro ? PY.el("p", { class: "py-lead" }, PY.rich(lesson.intro)) : null,
      lesson.goals
        ? PY.el(
            "div",
            { class: "py-goals" },
            PY.el("p", { class: "py-panel-title", text: PY.t("goals") }),
            PY.el("ul", null, PY.loc(lesson.goals).map((g) => PY.el("li", null, PY.rich(g))))
          )
        : null,
      sections.length ? toc : null
    );

    const body = PY.el("div", { class: "py-lesson-body" });
    lesson.blocks.forEach((block, i) => {
      const render = RENDER[block.t];
      if (!render) return;
      try {
        body.append(render(block, lesson, i));
      } catch (error) {
        console.error("Block", lesson.id, i, error);
      }
    });

    const mastery = PY.store.mastery(lesson);
    const footer = PY.el(
      "footer",
      { class: "py-lesson-foot" },
      PY.el(
        "div",
        { class: "py-lesson-summary" },
        PY.el("p", { class: "py-panel-title", text: PY.t("yourProgress") }),
        PY.el("p", null, PY.t("lessonProgress", { done: mastery.done, total: mastery.total, pct: Math.round(mastery.score * 100) })),
        PY.el(
          "div",
          { class: "py-actions" },
          PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("downloadNotebook"), on: { click: () => PY.exportLesson(lesson) } }),
          PY.el("a", { class: "btn btn-outline", href: "#/review", text: PY.t("reviewLink") })
        )
      ),
      PY.el(
        "nav",
        { class: "py-pager", attrs: { "aria-label": PY.t("lessonNav") } },
        previous ? PY.el("a", { class: "btn btn-outline", href: `#/lesson/${previous.id}` }, "← ", PY.rich(previous.title)) : PY.el("span"),
        next ? PY.el("a", { class: "btn", href: `#/lesson/${next.id}` }, PY.rich(next.title), " →") : PY.el("a", { class: "btn", href: "#/projects", text: PY.t("toProjects") + " →" })
      )
    );

    PY.fill(view, PY.el("article", { class: "py-lesson" }, header, body, footer));
    document.title = `${PY.rich(lesson.title).textContent} · ${PY.t("siteTitle")}`;
  };
})();
