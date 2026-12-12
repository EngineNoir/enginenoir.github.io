/*
 * app.js: starts "Operating systems". Builds the menu and draws the page from the address
 * (hash routing, so it works on GitHub Pages without a server):
 *
 *   #/                       start page: all topics
 *   #/topic/<id>             a topic (js/os/content/*.js); #/topic/<id>/<element id> opens it at a part
 *   #/desktop/<system>       the desktop simulator, full width (linux, windows or macos)
 *   #/compare/<left>/<right> two simulated computers side by side
 *   #/feedback               what went well and what to practise (feedback.js)
 *
 * A topic is { id, title, minutes, summary, intro, blocks: [...] }; all texts are { en, nl }.
 * Block types (one key says which):
 *   { h: text }                         a section heading (listed under "In this topic")
 *   { h3: text }                        a smaller heading
 *   { p: text }                         a paragraph (see OS.rich for the markup)
 *   { list: [text, ...], ordered }      a list
 *   { note: text, kind, title }         a box; kind: key | careful | example | think | tip
 *                                       (kind and title may also be inside the text object)
 *   { table: { caption, head: [...], rows: [[...], ...] } }
 *   { widget: name, title, options, tryThis: [text, ...] }   an interactive widget (js/os/widgets/)
 *   { desktop: system, title, missions, tryThis }            a simulated computer (js/os/sim/)
 *   { quiz: [question, ...], title }    multiple choice (widgets/quiz.js)
 *   { commands: [task, ...], title }    "type the command for each system" (widgets/quiz.js)
 */
window.OS = window.OS || {};

(function () {
  const view = document.getElementById("os-view");
  const nav = document.getElementById("os-nav");
  const toggle = document.querySelector(".os-menu-toggle");

  /* ------------------------------------------------------------ menu */
  function buildNav(route) {
    const link = (href, content) => OS.el("a", { href, class: "os-nav-link", attrs: { "aria-current": route === href ? "page" : null } }, content);
    OS.fill(
      nav,
      OS.el("ul", { class: "os-nav-main" }, OS.el("li", null, link("#/", OS.t("courseTitle")))),
      OS.el("p", { class: "os-nav-title", text: OS.t("topics") }),
      OS.el("ol", { class: "os-nav-topics" }, OS.topics.map((c, i) => OS.el("li", null, link(`#/topic/${c.id}`, [OS.el("span", { class: "os-nav-num", text: String(i + 1) }), OS.L(c.title)])))),
      OS.el(
        "ul",
        { class: "os-nav-main os-nav-end" },
        OS.el("li", null, link("#/desktop", OS.t("navDesktop"))),
        OS.el("li", null, link("#/compare", OS.t("navCompare"))),
        OS.el("li", null, link("#/feedback", OS.t("navFeedback")))
      ),
      Progress.bar(OS.progress, { feedbackHref: "#/feedback", onLoad: redraw })
    );
  }

  /* ------------------------------------------------------------ blocks */
  const slug = (OS.slug = (text) => "sec-" + String(OS.L(text)).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));
  const NOTE_TITLES = { key: "keyIdea", careful: "careful", example: "example", think: "think", tip: "tip" };

  function block(b, topicId, index) {
    if (b.h) return OS.el("h2", { class: "os-h2", attrs: { id: slug(b.h), tabindex: "-1" } }, OS.rich(b.h));
    if (b.h3) return OS.el("h3", { class: "os-h3" }, OS.rich(b.h3));
    if (b.p) return OS.el("p", null, OS.rich(b.p));
    if (b.list) return OS.el(b.ordered ? "ol" : "ul", { class: "os-list" }, b.list.map((x) => OS.el("li", null, OS.rich(x))));
    if (b.note) {
      // kind and title may sit next to the text or inside it: { note: { kind, title, en, nl } }
      const kind = b.kind || b.note.kind || "key";
      const title = b.title || b.note.title;
      return OS.el(
        "aside",
        { class: "os-note is-" + kind },
        OS.el("p", { class: "os-note-title", text: title ? OS.L(title) : OS.t(NOTE_TITLES[kind]) }),
        (Array.isArray(b.note) ? b.note : [b.note]).map((x) => OS.el("p", null, OS.rich(x)))
      );
    }
    if (b.table) return table(b.table);
    if (b.widget) {
      const make = OS.widgets[b.widget];
      if (!make) return OS.el("p", { class: "os-muted", text: "Missing widget: " + b.widget });
      return OS.panel({ title: b.title, body: make(b.options || {}), tryThis: b.tryThis, cls: "is-" + b.widget });
    }
    if (b.desktop) {
      return OS.panel({
        title: b.title,
        body: OS.sim.workspace({ key: `${topicId}-${index}`, system: b.desktop, choose: b.choose !== false, missions: b.missions }),
        tryThis: b.tryThis,
        cls: "is-desktop",
      });
    }
    // quizzes and command tables report to OS.progress (feedback.js); their id is a link target
    if (b.quiz) return OS.panel({ id: `quiz-${index}`, title: b.title || OS.t("quizTitle"), body: OS.widgets.quiz({ questions: b.quiz, skill: topicId, key: `${topicId}:${index}` }), cls: "is-quiz", badge: OS.t("quizBadge") });
    if (b.commands) return OS.panel({ id: `commands-${index}`, title: b.title, body: OS.widgets.commands({ tasks: b.commands, skill: topicId, key: `${topicId}:${index}` }), cls: "is-commands", badge: OS.t("cmdBadge") });
    return null;
  }

  function table(t) {
    return OS.el(
      "div",
      { class: "os-scroll" },
      OS.el(
        "table",
        { class: "os-table" },
        t.caption ? OS.el("caption", null, OS.rich(t.caption)) : null,
        OS.el("thead", null, OS.el("tr", null, t.head.map((h) => OS.el("th", { scope: "col" }, OS.rich(h))))),
        OS.el("tbody", null, t.rows.map((row) => OS.el("tr", null, row.map((cell, i) => OS.el(i ? "td" : "th", { attrs: i ? null : { scope: "row" } }, OS.rich(cell))))))
      )
    );
  }

  /* ------------------------------------------------------------ views */
  function topicView(id) {
    const index = OS.topics.findIndex((c) => c.id === id);
    if (index < 0) return notFound();
    const c = OS.topics[index];
    document.title = `${OS.L(c.title)} · ${OS.t("courseTitle")} · EngineNoir`;
    Cite.begin(); // number the sources of this topic from 1
    const headings = c.blocks.filter((b) => b.h);
    const prev = OS.topics[index - 1];
    const next = OS.topics[index + 1];
    OS.fill(
      view,
      OS.el(
        "header",
        { class: "os-head" },
        OS.el("p", { class: "os-kicker" }, OS.t("topicN", { n: index + 1 }), c.minutes ? OS.el("span", { class: "os-muted", text: " · " + OS.t("minutes", { n: c.minutes }) }) : null),
        OS.el("h1", null, OS.L(c.title)),
        c.intro ? OS.el("p", { class: "os-lead" }, OS.rich(c.intro)) : null
      ),
      headings.length > 2
        ? OS.el("nav", { class: "os-toc", attrs: { "aria-label": OS.t("inThisTopic") } }, OS.el("p", { class: "os-toc-title", text: OS.t("inThisTopic") }), OS.el("ol", null, headings.map((b) => OS.el("li", null, OS.el("a", { href: "#" + slug(b.h), text: OS.L(b.h).replace(/[*`]/g, "") })))))
        : null,
      OS.el("div", { class: "os-body" }, c.blocks.map((b, i) => block(b, c.id, i))),
      Cite.list(),
      OS.el(
        "nav",
        { class: "os-pager", attrs: { "aria-label": OS.t("topics") } },
        prev ? OS.el("a", { class: "btn btn-outline", href: `#/topic/${prev.id}` }, "← ", OS.L(prev.title)) : OS.el("span"),
        next ? OS.el("a", { class: "btn", href: `#/topic/${next.id}` }, OS.L(next.title), " →") : OS.el("a", { class: "btn", href: "#/compare" }, OS.t("navCompare"), " →")
      )
    );
  }

  function homeView() {
    document.title = `${OS.t("courseTitle")} · EngineNoir`;
    const h = OS.home;
    OS.fill(
      view,
      OS.el("header", { class: "os-head" }, OS.el("p", { class: "os-kicker", text: OS.L(h.kicker) }), OS.el("h1", { text: OS.t("courseTitle") }), OS.el("p", { class: "os-lead" }, OS.rich(h.intro))),
      OS.el(
        "ol",
        { class: "os-topic-cards" },
        OS.topics.map((c, i) =>
          OS.el(
            "li",
            null,
            OS.el(
              "a",
              { class: "os-topic-card", href: `#/topic/${c.id}` },
              OS.el("span", { class: "os-topic-num", text: String(i + 1).padStart(2, "0") }),
              OS.el("span", { class: "os-topic-name", text: OS.L(c.title) }),
              OS.el("span", { class: "os-topic-sum", text: OS.L(c.summary || "") })
            )
          )
        )
      ),
      OS.el("div", { class: "os-body" }, h.blocks.map((b, i) => block(b, "home", i)))
    );
  }

  function desktopView(system) {
    if (!OS.SYSTEMS.includes(system)) system = "linux";
    document.title = `${OS.t("desktopTitle")} · ${OS.t("courseTitle")} · EngineNoir`;
    OS.fill(
      view,
      OS.el("header", { class: "os-head" }, OS.el("h1", { text: OS.t("desktopTitle") }), OS.el("p", { class: "os-lead", text: OS.t("desktopIntro") })),
      OS.sim.workspace({ key: "page", system, choose: true, missions: true, wide: true, onSystem: (s) => (history.replaceState(null, "", "#/desktop/" + s), OS.routeChanged()) })
    );
  }

  function compareView(left, right) {
    if (!OS.SYSTEMS.includes(left)) left = "linux";
    if (!OS.SYSTEMS.includes(right)) right = left === "windows" ? "macos" : "windows";
    document.title = `${OS.t("compareTitle")} · ${OS.t("courseTitle")} · EngineNoir`;
    OS.fill(
      view,
      OS.el("header", { class: "os-head" }, OS.el("h1", { text: OS.t("compareTitle") }), OS.el("p", { class: "os-lead", text: OS.t("compareIntro") })),
      OS.sim.compare({ left, right, onChange: (l, r) => (history.replaceState(null, "", `#/compare/${l}/${r}`), OS.routeChanged()) })
    );
  }

  function notFound() {
    document.title = `${OS.t("notFound")} · ${OS.t("courseTitle")} · EngineNoir`;
    OS.fill(view, OS.el("h1", { text: OS.t("notFound") }), OS.el("p", null, OS.el("a", { href: "#/", text: OS.t("backHome") })));
  }

  /* ------------------------------------------------------------ routing */
  let lastRoute = null;
  function route() {
    const hash = location.hash || "#/";
    if (!hash.startsWith("#/")) return; // a jump inside the page (#sec-…) is handled below
    if (hash === lastRoute) return;
    lastRoute = hash;
    const parts = hash.slice(2).split("?")[0].split("/");
    const page = parts[0];
    const wide = page === "desktop" || page === "compare";
    document.querySelector(".os-app").classList.toggle("is-wide", wide);
    OS.sim.cleanup(); // simulated screens of the previous page stop listening
    OS.leave(); // timers of widgets stop
    if (!page) homeView();
    else if (page === "topic") topicView(parts[1]);
    else if (page === "desktop") desktopView(parts[1]);
    else if (page === "compare") compareView(parts[1], parts[2]);
    else if (page === "feedback") OS.feedbackPage(view, redraw);
    else notFound();
    buildNav("#/" + (page === "topic" ? `topic/${parts[1]}` : page));
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    // #/topic/<id>/<element id>: a link from the feedback page to a section, quiz or command table
    const target = page === "topic" && parts[2] && document.getElementById(parts[2]);
    if (target) {
      target.scrollIntoView({ block: "start" });
      target.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      view.focus({ preventScroll: true });
    }
    // The language switch keeps you on the same page.
    document.querySelectorAll("a[data-keep-hash]").forEach((a) => (a.href = a.getAttribute("href").split("#")[0] + location.hash));
  }

  /* after a progress file was loaded: redraw the feedback page (and a topic, to show missions) */
  function redraw() {
    if ((location.hash || "").startsWith("#/feedback")) {
      lastRoute = null;
      route();
    }
  }

  /* The desktop and compare views change the address themselves (replaceState) when you
     choose another system; keep the language link in step with that. */
  OS.routeChanged = () => {
    lastRoute = location.hash;
    document.querySelectorAll("a[data-keep-hash]").forEach((a) => (a.href = a.getAttribute("href").split("#")[0] + location.hash));
  };

  /* Links to a heading on the page scroll there without changing the route. */
  document.addEventListener("click", (event) => {
    const a = event.target.closest && event.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute("href");
    if (href.startsWith("#/")) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: OS.reducedMotion() ? "auto" : "smooth", block: "start" });
    target.focus({ preventScroll: true });
  });

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  window.addEventListener("hashchange", route);
  route();
})();
