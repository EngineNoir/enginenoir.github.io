/*
 * projects.js: project ideas that combine what the lessons teach. Every project has
 * milestones (small, testable steps), a rubric to assess yourself, and ideas to go further.
 *
 *   PY.views.projects(view)          the list
 *   PY.views.project(view, id)       one project
 * The projects themselves are in content/projects.js.
 */
window.PY = window.PY || {};
PY.views = PY.views || {};

PY.views.projects = function (view) {
  PY.fill(view,
    PY.el("p", { class: "label", text: PY.t("navProjects") }),
    PY.el("h1", { text: PY.t("projectsTitle") }),
    PY.el("p", { class: "py-lead" }, PY.rich(PY.t("projectsIntro"))),
    PY.el("p", null, PY.rich(PY.t("projectsHow"))),
    PY.el(
      "div",
      { class: "py-lesson-grid" },
      PY.projects.map((p) => {
        const state = PY.store.project(p.id);
        const done = p.milestones.filter((m, i) => state[i]).length;
        return PY.el(
          "a",
          { class: "card py-lesson-card", href: `#/project/${p.id}` },
          PY.el("p", { class: "label", text: PY.t("difficulty_" + p.difficulty) }),
          PY.el("h3", null, PY.rich(p.title)),
          PY.el("p", null, PY.rich(p.summary)),
          PY.el("span", { class: "py-mastery-text", text: PY.t("milestonesDone", { done, n: p.milestones.length }) })
        );
      })
    )
  );
  document.title = `${PY.t("navProjects")} · ${PY.t("siteTitle")}`;
};

PY.views.project = function (view, id) {
  const p = PY.projects.find((x) => x.id === id);
  if (!p) return PY.views.notFound(view);
  const state = PY.store.project(p.id);

  const milestones = p.milestones.map((m, i) => {
    const box = PY.el("input", { type: "checkbox", checked: Boolean(state[i]), on: { change: () => PY.store.setProject(p.id, i, box.checked) } });
    return PY.el(
      "li",
      { class: "py-milestone" },
      PY.el("label", { class: "py-milestone-head" }, box, PY.el("strong", null, PY.rich(m.title))),
      PY.el("p", null, PY.rich(m.text)),
      m.check ? PY.el("p", { class: "py-muted" }, PY.el("strong", { text: PY.t("doneWhen") + " " }), PY.rich(m.check)) : null,
      m.hint ? PY.el("details", { class: "py-details" }, PY.el("summary", { text: PY.t("hint") }), PY.el("p", null, PY.rich(m.hint))) : null
    );
  });

  const rubric = p.rubric
    ? PY.el(
        "div",
        { class: "py-table-wrap" },
        PY.el(
          "table",
          { class: "py-table" },
          PY.el("thead", null, PY.el("tr", null, [PY.t("criterion"), PY.t("rubric_1"), PY.t("rubric_2"), PY.t("rubric_3")].map((h) => PY.el("th", { scope: "col", text: h })))),
          PY.el("tbody", null, p.rubric.map((row) => PY.el("tr", null, PY.el("th", { scope: "row" }, PY.rich(row[0])), row.slice(1).map((cell) => PY.el("td", null, PY.rich(cell))))))
        )
      )
    : null;

  PY.fill(view,
    PY.el("p", { class: "label" }, PY.el("a", { href: "#/projects", text: PY.t("navProjects") }), " · ", PY.t("difficulty_" + p.difficulty)),
    PY.el("h1", null, PY.rich(p.title)),
    PY.el("p", { class: "py-lead" }, PY.rich(p.summary)),
    p.story ? PY.el("p", null, PY.rich(p.story)) : null,
    PY.el(
      "div",
      { class: "py-goals" },
      PY.el("p", { class: "py-panel-title", text: PY.t("usesLessons") }),
      PY.el(
        "p",
        { class: "py-chips" },
        p.lessons.map((lessonId) => {
          const lesson = PY.lesson(lessonId);
          return lesson ? PY.el("a", { class: "py-chip", href: `#/lesson/${lesson.id}` }, PY.rich(lesson.title)) : null;
        })
      )
    ),
    PY.el("h2", { text: PY.t("milestones") }),
    PY.el("p", { class: "py-muted", text: PY.t("milestonesHelp") }),
    PY.el("ol", { class: "py-milestones" }, milestones),
    p.starter
      ? PY.el(
          "div",
          { class: "py-starter" },
          PY.el("p", { class: "py-panel-title", text: PY.t("starterCode") }),
          PY.code(p.starter),
          PY.el(
            "div",
            { class: "py-actions" },
            PY.el("button", { class: "btn", type: "button", text: PY.t("downloadStarter"), on: { click: () => PY.exportCode(PY.L(p.starter), `${p.id}.ipynb`) } }),
            PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("copyCode"), on: { click: (event) => PY.copyText(PY.L(p.starter), event.currentTarget) } })
          )
        )
      : null,
    rubric ? PY.el("h2", { text: PY.t("rubric") }) : null,
    rubric,
    p.extensions ? PY.el("h2", { text: PY.t("extensions") }) : null,
    p.extensions ? PY.el("ul", { class: "py-list" }, PY.loc(p.extensions).map((e) => PY.el("li", null, PY.rich(e)))) : null
  );
  document.title = `${PY.rich(p.title).textContent} · ${PY.t("siteTitle")}`;
};
