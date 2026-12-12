/*
 * app.js: starts an in-depth course: the menu (with the progress bar) and the page for the address.
 * Hash routing, so it works on GitHub Pages without a server:
 *
 *   #/                        home
 *   #/lesson/<id>             a lesson; #/lesson/<id>/<section id> opens it at a section
 *                             (every lesson has a section "practice")
 *   #/review                  mixed practice
 *   #/projects                project ideas
 *   #/feedback                feedback and review, saving and loading the progress file
 */
window.Course = window.Course || {};

(function () {
  const view = document.getElementById("course-view");
  const nav = document.getElementById("course-nav");
  const barSlot = document.getElementById("course-bar");
  const toggle = document.querySelector(".py-menu-toggle");
  const DOT = { new: "level-0", practise: "level-1", almost: "level-2", strong: "level-3" };
  const T = Course.T;
  const STATUS_TEXT = { new: T("not started", "nog niet begonnen"), practise: T("needs practice", "nog oefenen"), almost: T("almost", "bijna"), strong: T("going well", "gaat goed") };

  function buildNav() {
    const route = location.hash || "#/";
    const status = Course.lessonStatus();
    const link = (href, content) => Course.el("a", { href, class: "py-nav-link", "aria-current": route === href || (href !== "#/" && route.startsWith(href + "/")) ? "page" : null }, content);
    Course.fill(nav,
      Course.el("ul", { class: "py-nav-main" },
        Course.el("li", null, link("#/", T("Home", "Start"))),
        Course.el("li", null, link("#/review", T("Mixed practice", "Gemengd oefenen"))),
        Course.el("li", null, link("#/projects", T("Projects", "Projecten"))),
        Course.el("li", null, link("#/feedback", T("Feedback and review", "Feedback en herhaling")))),
      Course.parts.map((part) => Course.el("div", { class: "py-nav-group" },
        Course.el("p", { class: "py-nav-title", text: part.title }),
        Course.el("ol", null, Course.lessons.filter((l) => l.part === part.id).map((l) => Course.el("li", null,
          link(`#/lesson/${l.id}`, [
            Course.el("span", { class: "py-dot " + DOT[status[l.id].status], "aria-hidden": "true" }),
            Course.el("span", null, `${Course.lessonNumber(l)}. `, Course.rich(l.title)),
            Course.el("span", { class: "visually-hidden", text: ` (${STATUS_TEXT[status[l.id].status]})` }),
          ])))))));
  }

  let lastRoute = null;
  function route(force) {
    const hash = location.hash || "#/";
    if (hash === lastRoute && !force) return;
    lastRoute = hash;
    const [, page, id, part] = hash.match(/^#\/([\w-]*)\/?([\w-]*)\/?([\w-]*)/) || [];
    switch (page || "") {
      case "": Course.views.home(view); break;
      case "lesson": Course.views.lesson(view, id); break;
      case "review": Course.views.review(view); break;
      case "projects": Course.views.projects(view); break;
      case "feedback": Course.views.feedback(view); break;
      default: Course.views.notFound(view);
    }
    buildNav();
    // the link to the other language opens the same page there
    document.querySelectorAll("a[data-keep-hash]").forEach((a) => (a.href = a.getAttribute("href").split("#")[0] + hash));
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    const target = page === "lesson" && part && document.getElementById("s-" + part);
    if (target) {
      target.scrollIntoView({ block: "start" });
      target.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      view.focus({ preventScroll: true });
    }
  }

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  // after loading a progress file: draw the page again (answers, verdicts and the menu change)
  barSlot.append(Progress.bar(Course.progress, { feedbackHref: "#/feedback", onLoad: () => route(true) }));

  let navTimer = null;
  Course.progress.onChange(() => {
    clearTimeout(navTimer);
    navTimer = setTimeout(buildNav, 300);
  });

  window.addEventListener("hashchange", () => route());
  route();
})();
