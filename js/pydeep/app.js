/*
 * app.js: starts "Python in depth": the menu (with the progress bar) and the page for the address.
 * Hash routing, so it works on GitHub Pages without a server:
 *
 *   #/                        home
 *   #/lesson/<id>             a lesson; #/lesson/<id>/<section id> opens it at a section
 *                             (every lesson has a section "practice")
 *   #/review                  mixed practice
 *   #/projects                project ideas
 *   #/feedback                feedback and review, saving and loading the progress file
 */
window.DP = window.DP || {};

(function () {
  const view = document.getElementById("dp-view");
  const nav = document.getElementById("dp-nav");
  const barSlot = document.getElementById("dp-bar");
  const toggle = document.querySelector(".py-menu-toggle");
  const DOT = { new: "level-0", practise: "level-1", almost: "level-2", strong: "level-3" };
  const STATUS_TEXT = { new: "not started", practise: "needs practice", almost: "almost", strong: "going well" };

  function buildNav() {
    const route = location.hash || "#/";
    const status = DP.lessonStatus();
    const link = (href, content) => DP.el("a", { href, class: "py-nav-link", "aria-current": route === href || (href !== "#/" && route.startsWith(href + "/")) ? "page" : null }, content);
    DP.fill(nav,
      DP.el("ul", { class: "py-nav-main" },
        DP.el("li", null, link("#/", "Home")),
        DP.el("li", null, link("#/review", "Mixed practice")),
        DP.el("li", null, link("#/projects", "Projects")),
        DP.el("li", null, link("#/feedback", "Feedback and review"))),
      DP.parts.map((part) => DP.el("div", { class: "py-nav-group" },
        DP.el("p", { class: "py-nav-title", text: part.title }),
        DP.el("ol", null, DP.lessons.filter((l) => l.part === part.id).map((l) => DP.el("li", null,
          link(`#/lesson/${l.id}`, [
            DP.el("span", { class: "py-dot " + DOT[status[l.id].status], "aria-hidden": "true" }),
            DP.el("span", null, `${DP.lessonNumber(l)}. `, DP.rich(l.title)),
            DP.el("span", { class: "visually-hidden", text: ` (${STATUS_TEXT[status[l.id].status]})` }),
          ])))))));
  }

  let lastRoute = null;
  function route(force) {
    const hash = location.hash || "#/";
    if (hash === lastRoute && !force) return;
    lastRoute = hash;
    const [, page, id, part] = hash.match(/^#\/([\w-]*)\/?([\w-]*)\/?([\w-]*)/) || [];
    switch (page || "") {
      case "": DP.views.home(view); break;
      case "lesson": DP.views.lesson(view, id); break;
      case "review": DP.views.review(view); break;
      case "projects": DP.views.projects(view); break;
      case "feedback": DP.views.feedback(view); break;
      default: DP.views.notFound(view);
    }
    buildNav();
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
  barSlot.append(Progress.bar(DP.progress, { feedbackHref: "#/feedback", onLoad: () => route(true) }));

  let navTimer = null;
  DP.progress.onChange(() => {
    clearTimeout(navTimer);
    navTimer = setTimeout(buildNav, 300);
  });

  window.addEventListener("hashchange", () => route());
  route();
})();
