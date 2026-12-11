/*
 * app.js: starts "Learn Python": builds the lesson menu, puts the "Save progress" box in it and
 * picks the view from the address (hash routing, so it works on GitHub Pages without a server):
 *
 *   #/                  home
 *   #/lesson/<id>       a lesson; #/lesson/<id>/<section id> opens it at a section
 *   #/notebooks         guide: cells in VS Code, Colab and Jupyter
 *   #/error-helper      explain an error message pasted from a notebook
 *   #/projects          project ideas, #/project/<id> one project
 *   #/review            spaced review of quiz questions
 *   #/progress          mastery, misconceptions, save/load progress
 *
 * The site runs no Python: students run code in their own Jupyter notebooks. Outputs and
 * tracer steps shown here were recorded beforehand (tools/python-record.js).
 */
window.PY = window.PY || {};

(function () {
  const view = document.getElementById("py-view");
  const nav = document.getElementById("py-nav");
  const saveSlot = document.getElementById("py-save");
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
        PY.el("li", null, link("#/error-helper", PY.t("navErrorHelp"))),
        PY.el("li", null, link("#/projects", PY.t("navProjects"))),
        PY.el("li", null, link("#/review", [PY.t("navReview"), due ? PY.el("span", { class: "py-count", text: String(due) }) : null])),
        PY.el("li", null, link("#/progress", PY.t("navProgress")))
      ),
      groups
    );
  }

  /* ------------------------------------------------------------ save progress */
  saveSlot.append(PY.widgets.saveBox());

  /* ------------------------------------------------------------ routing */
  let lastRoute = null;
  PY.route = function (force) {
    const hash = location.hash || "#/";
    if (hash === lastRoute && !force) return;
    lastRoute = hash;
    const [, page, id, part] = hash.match(/^#\/([\w-]*)\/?([\w-]*)\/?([\w-]*)/) || [];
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
      case "error-helper":
        PY.views.errorHelp(view);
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
    // #/lesson/<id>/<section id>: a link from the feedback to one section of a lesson
    const target = page === "lesson" && part && document.getElementById(part);
    if (target) {
      target.scrollIntoView({ block: "start" });
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      view.focus({ preventScroll: true });
    }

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
})();
