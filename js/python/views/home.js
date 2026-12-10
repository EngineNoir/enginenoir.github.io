/*
 * home.js: the start page: how to learn here, where you left off, and every lesson.
 */
window.PY = window.PY || {};
PY.views = PY.views || {};

PY.views.home = function (view) {
  const last = PY.store.lastVisited();
  const lastLesson = last && PY.lesson(last);
  const due = PY.reviewQueue().length;

  const steps = ["predict", "run", "investigate", "modify", "make"].map((step, i) =>
    PY.el("li", { class: "py-step" }, PY.el("span", { class: "py-step-n", text: String(i + 1) }), PY.el("strong", { text: PY.t("primm_" + step) }), PY.el("span", null, PY.rich(PY.t("primm_" + step + "_text"))))
  );

  const levels = ["basics", "intermediate", "advanced"].map((level) => {
    const lessons = PY.lessons.filter((l) => l.level === level);
    return PY.el(
      "section",
      { class: "py-level" },
      PY.el("h2", { class: "section-title" }, PY.el("span", { class: "section-index", text: { basics: "01", intermediate: "02", advanced: "03" }[level] }), " ", PY.levelName(level)),
      PY.el(
        "div",
        { class: "py-lesson-grid" },
        lessons.map((lesson) => {
          const m = PY.store.mastery(lesson);
          const bar = PY.el("span", { class: "py-meter-fill" });
          bar.style.setProperty("--value", m.score);
          return PY.el(
            "a",
            { class: "card py-lesson-card level-" + m.level, href: `#/lesson/${lesson.id}` },
            PY.el("h3", null, PY.rich(lesson.title)),
            lesson.summary ? PY.el("p", null, PY.rich(lesson.summary)) : null,
            PY.el("span", { class: "py-meter", attrs: { role: "img", "aria-label": PY.t("masteryLabel", { pct: Math.round(m.score * 100) }) } }, bar),
            PY.el("span", { class: "py-mastery-text", text: PY.t("mastery_" + m.level) })
          );
        })
      )
    );
  });

  PY.fill(view,
    PY.el(
      "section",
      { class: "py-home-intro" },
      PY.el("p", { class: "label", text: PY.t("homeLabel") }),
      PY.el("h1", { text: PY.t("homeTitle") }),
      PY.el("p", { class: "py-lead" }, PY.rich(PY.t("homeIntro"))),
      PY.el(
        "div",
        { class: "py-actions" },
        lastLesson
          ? PY.el("a", { class: "btn", href: `#/lesson/${lastLesson.id}` }, PY.t("continueWith") + " ", PY.rich(lastLesson.title))
          : PY.el("a", { class: "btn", href: `#/lesson/${PY.lessons[0].id}`, text: PY.t("startFirst") }),
        due ? PY.el("a", { class: "btn btn-outline", href: "#/review", text: PY.t("reviewDue", { n: due }) }) : null,
        PY.el("a", { class: "btn btn-outline", href: "#/notebooks", text: PY.t("navNotebooks") }),
        PY.el("a", { class: "btn btn-outline", href: "#/error-helper", text: PY.t("navErrorHelp") })
      )
    ),
    // A wiped school browser starts empty: remind students to load their progress file first.
    PY.store.isEmpty()
      ? PY.el(
          "aside",
          { class: "py-note is-tip py-welcome-back" },
          PY.el("p", { class: "py-note-title", text: PY.t("pfWelcomeTitle") }),
          PY.el("p", null, PY.rich(PY.t("pfWelcomeText"))),
          PY.el("div", { class: "py-actions" }, PY.el("button", { class: "btn", type: "button", text: PY.t("pfLoad"), on: { click: () => PY.progressFile.pick() } }))
        )
      : null,
    PY.el(
      "section",
      { class: "py-how" },
      PY.el("h2", { class: "section-title", text: PY.t("howTitle") }),
      PY.el("p", null, PY.rich(PY.t("howIntro"))),
      PY.el("ol", { class: "py-steps" }, steps),
      PY.el("p", { class: "py-muted" }, PY.rich(PY.t("howTools")))
    ),
    levels,
    PY.el(
      "section",
      { class: "py-level" },
      PY.el("h2", { class: "section-title" }, PY.el("span", { class: "section-index", text: "04" }), " ", PY.t("navProjects")),
      PY.el("p", null, PY.rich(PY.t("projectsIntro"))),
      PY.el("a", { class: "btn", href: "#/projects", text: PY.t("toProjects") })
    )
  );
  document.title = PY.t("siteTitle");
};
