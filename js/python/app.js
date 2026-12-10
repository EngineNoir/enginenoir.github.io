/*
 * app.js: starts "Learn Python": builds the lesson menu, shows the Python status and picks
 * the view from the address (hash routing, so it works on GitHub Pages without a server):
 *
 *   #/                  home
 *   #/lesson/<id>       a lesson
 *   #/notebooks         guide: cells in VS Code, Colab and Jupyter
 *   #/playground        free editor
 *   #/projects          project ideas, #/project/<id> one project
 *   #/review            spaced review of quiz questions
 *   #/progress          mastery, misconceptions, save/load progress
 *
 * Code is never taken from the address: a link can't make anyone run a program.
 */
window.PY = window.PY || {};

(function () {
  const view = document.getElementById("py-view");
  const nav = document.getElementById("py-nav");
  const engine = document.getElementById("py-engine");
  const toggle = document.querySelector(".py-menu-toggle");

  PY.views.notFound = function (target) {
    PY.fill(target, PY.el("h1", { text: PY.t("notFound") }), PY.el("p", null, PY.el("a", { href: "#/", text: PY.t("navHome") })));
  };

  /* ------------------------------------------------------------ menu */
  function buildNav() {
    const route = location.hash || "#/";
    const link = (href, content, extra) =>
      PY.el("a", { href, class: "py-nav-link" + (extra ? " " + extra : ""), attrs: { "aria-current": route === href ? "page" : null } }, content);

    const groups = ["basics", "intermediate", "advanced"].map((level) =>
      PY.el(
        "div",
        { class: "py-nav-group" },
        PY.el("p", { class: "py-nav-title", text: PY.levelName(level) }),
        PY.el(
          "ol",
          null,
          PY.lessons
            .filter((l) => l.level === level)
            .map((lesson) => {
              const m = PY.store.mastery(lesson);
              return PY.el(
                "li",
                null,
                link(`#/lesson/${lesson.id}`, [
                  PY.el("span", { class: "py-dot level-" + m.level, attrs: { "aria-hidden": "true" } }),
                  PY.rich(lesson.title),
                  PY.el("span", { class: "visually-hidden", text: " (" + PY.t("mastery_" + m.level) + ")" }),
                ])
              );
            })
        )
      )
    );
    const due = PY.reviewQueue().length;
    PY.fill(nav,
      PY.el(
        "ul",
        { class: "py-nav-main" },
        PY.el("li", null, link("#/", PY.t("navHome"))),
        PY.el("li", null, link("#/notebooks", PY.t("navNotebooks"))),
        PY.el("li", null, link("#/playground", PY.t("navPlayground"))),
        PY.el("li", null, link("#/projects", PY.t("navProjects"))),
        PY.el("li", null, link("#/review", [PY.t("navReview"), due ? PY.el("span", { class: "py-count", text: String(due) }) : null])),
        PY.el("li", null, link("#/progress", PY.t("navProgress")))
      ),
      groups
    );
  }

  /* ------------------------------------------------------------ Python status */
  const stopButton = PY.el("button", { class: "btn btn-outline py-stop", type: "button", text: PY.t("stop"), hidden: true, on: { click: () => PY.runner.stop() } });
  const engineText = PY.el("span");
  engine.append(PY.el("span", { class: "py-engine-dot", attrs: { "aria-hidden": "true" } }), engineText, stopButton);
  PY.runner.onStatus((state, detail) => {
    engine.dataset.state = state;
    const key = state === "loading" ? "engine_loading_" + (detail || "download") : "engine_" + state;
    engineText.textContent = PY.t(key);
    stopButton.hidden = state !== "busy";
  });

  /* ------------------------------------------------------------ routing */
  let lastRoute = null;
  PY.route = function (force) {
    const hash = location.hash || "#/";
    if (hash === lastRoute && !force) return;
    lastRoute = hash;
    const [, page, id] = hash.match(/^#\/([\w-]*)\/?([\w-]*)/) || [];
    switch (page || "") {
      case "":
        PY.views.home(view);
        break;
      case "lesson":
        PY.views.lesson(view, id);
        break;
      case "notebooks":
        PY.views.guide(view, PY.guides.notebooks, PY.t("guideLabel"));
        break;
      case "playground":
        PY.views.playground(view);
        break;
      case "projects":
        PY.views.projects(view);
        break;
      case "project":
        PY.views.project(view, id);
        break;
      case "review":
        PY.views.review(view);
        break;
      case "progress":
        PY.views.progress(view);
        break;
      default:
        PY.views.notFound(view);
    }
    buildNav();
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    window.scrollTo(0, 0);
    view.focus({ preventScroll: true });

    // The language switch keeps you on the same page.
    document.querySelectorAll("a[data-keep-hash]").forEach((a) => {
      a.href = a.getAttribute("href").split("#")[0] + hash;
    });
  };

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  let navTimer = null;
  PY.store.onChange(() => {
    clearTimeout(navTimer);
    navTimer = setTimeout(buildNav, 300);
  });

  window.addEventListener("hashchange", () => PY.route());
  PY.route();
  // Start downloading Python in the background, so the first Run is quick.
  setTimeout(() => PY.runner.preload(), 600);
})();
