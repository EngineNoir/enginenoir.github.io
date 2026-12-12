/*
 * app.js: starts "Number systems". Builds the menu and draws the page from the address
 * (hash routing, so it works on GitHub Pages without a server):
 *
 *   #/                 start page: all topics
 *   #/topic/<id>       a topic (js/numbers/content/*.js); #/topic/<id>/<section id> opens it at a section
 *   #/practice?…       the practice generator (widgets/practice.js)
 *   #/tools            converter and calculators
 *   #/feedback         what went well and what to practise (feedback.js)
 *
 * A topic is { id, title, minutes, summary, intro, blocks: [...] }; all texts are { en, nl }.
 * Block types (one key says which):
 *   { h: text }                         a section heading (listed under "In this topic")
 *   { h3: text }                        a smaller heading
 *   { p: text }                         a paragraph (see NB.rich for the markup)
 *   { formula: text }                   a calculation on a line of its own (2^10 for powers)
 *   { list: [text, ...], ordered }      a list
 *   { note: text, kind, title }         a box; kind: key | careful | example | think
 *   { widget: name, title, options, tryThis: [text, ...] }   an interactive widget (js/numbers/widgets/)
 *   { steps: fn, title }                a worked example: fn() returns data for NB.steps
 *   { table: { caption, head: [...], rows: [[...], ...] } }
 *   { exercises: { types, options, count, level }, title }   exercises to answer on the page
 */
window.NB = window.NB || {};

(function () {
  const view = document.getElementById("nb-view");
  const nav = document.getElementById("nb-nav");
  const toggle = document.querySelector(".nb-menu-toggle");

  /* ------------------------------------------------------------ menu */
  function buildNav(route) {
    const link = (href, content) => NB.el("a", { href, class: "nb-nav-link", attrs: { "aria-current": route === href ? "page" : null } }, content);
    NB.fill(
      nav,
      NB.el("ul", { class: "nb-nav-main" }, NB.el("li", null, link("#/", NB.t("courseTitle")))),
      NB.el("p", { class: "nb-nav-title", text: NB.t("topics") }),
      NB.el("ol", { class: "nb-nav-topics" }, NB.topics.map((c, i) => NB.el("li", null, link(`#/topic/${c.id}`, [NB.el("span", { class: "nb-nav-num", text: String(i + 1) }), NB.L(c.title)])))),
      NB.el("ul", { class: "nb-nav-main nb-nav-end" }, NB.el("li", null, link("#/practice", NB.t("navPractice"))), NB.el("li", null, link("#/tools", NB.t("navTools"))), NB.el("li", null, link("#/feedback", NB.t("navFeedback")))),
      Progress.bar(NB.progress, { feedbackHref: "#/feedback", onLoad: redraw })
    );
  }

  /* ------------------------------------------------------------ blocks */
  const slug = (text) => "sec-" + String(NB.L(text)).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  NB.slug = slug;
  const NOTE_TITLES = { key: "keyIdea", careful: "careful", example: "example", think: "think" };

  function block(b) {
    if (b.h) return NB.el("h2", { class: "nb-h2", attrs: { id: slug(b.h), tabindex: "-1" } }, NB.rich(b.h));
    if (b.h3) return NB.el("h3", { class: "nb-h3" }, NB.rich(b.h3));
    if (b.p) return NB.el("p", null, NB.rich(b.p));
    if (b.formula) return NB.el("p", { class: "nb-formula" }, NB.rich(b.formula));
    if (b.list) return NB.el(b.ordered ? "ol" : "ul", { class: "nb-list" }, b.list.map((x) => NB.el("li", null, NB.rich(x))));
    if (b.note) {
      const kind = b.kind || "key";
      return NB.el(
        "aside",
        { class: "nb-note is-" + kind },
        NB.el("p", { class: "nb-note-title", text: b.title ? NB.L(b.title) : NB.t(NOTE_TITLES[kind]) }),
        (Array.isArray(b.note) ? b.note : [b.note]).map((x) => NB.el("p", null, NB.rich(x)))
      );
    }
    if (b.widget) {
      const make = NB.widgets[b.widget];
      if (!make) return NB.el("p", { class: "nb-muted", text: "Missing widget: " + b.widget });
      return NB.panel({ title: b.title, body: make(b.options || {}), tryThis: b.tryThis, cls: "is-" + b.widget });
    }
    if (b.steps) {
      return NB.el(
        "section",
        { class: "nb-example" },
        NB.el("h3", { class: "nb-example-title" }, NB.el("span", { class: "nb-badge is-example", text: NB.t("exampleSteps") }), " ", b.title ? NB.rich(b.title) : null),
        NB.steps(b.steps())
      );
    }
    if (b.table) {
      const t = b.table;
      return NB.el(
        "div",
        { class: "nb-scroll" },
        NB.el(
          "table",
          { class: "nb-table" },
          t.caption ? NB.el("caption", null, NB.rich(t.caption)) : null,
          NB.el("thead", null, NB.el("tr", null, t.head.map((h) => NB.el("th", { scope: "col" }, NB.rich(h))))),
          NB.el("tbody", null, t.rows.map((row) => NB.el("tr", null, row.map((cell, i) => NB.el(i ? "td" : "th", { attrs: i ? null : { scope: "row" } }, NB.rich(cell))))))
        )
      );
    }
    if (b.exercises) {
      return NB.el(
        "section",
        { class: "nb-widget is-practice" },
        NB.el("h3", { class: "nb-widget-title" }, NB.el("span", { class: "nb-badge is-practice", text: NB.t("practiceTitle") }), " ", b.title ? NB.rich(b.title) : null),
        NB.widgets.exercises(b.exercises)
      );
    }
    return null;
  }

  /* ------------------------------------------------------------ views */
  function topicView(id) {
    const index = NB.topics.findIndex((c) => c.id === id);
    if (index < 0) return notFound();
    const c = NB.topics[index];
    document.title = `${NB.L(c.title)} · ${NB.t("courseTitle")} · EngineNoir`;
    Cite.begin(); // number the sources of this topic from 1
    const headings = c.blocks.filter((b) => b.h);
    const prev = NB.topics[index - 1];
    const next = NB.topics[index + 1];
    NB.fill(
      view,
      NB.el(
        "header",
        { class: "nb-head" },
        NB.el("p", { class: "nb-kicker" }, NB.t("topicN", { n: index + 1 }), c.minutes ? NB.el("span", { class: "nb-muted", text: " · " + NB.t("minutes", { n: c.minutes }) }) : null),
        NB.el("h1", null, NB.L(c.title)),
        c.intro ? NB.el("p", { class: "nb-lead" }, NB.rich(c.intro)) : null
      ),
      headings.length > 2
        ? NB.el("nav", { class: "nb-toc", attrs: { "aria-label": NB.t("inThisTopic") } }, NB.el("p", { class: "nb-toc-title", text: NB.t("inThisTopic") }), NB.el("ol", null, headings.map((b) => NB.el("li", null, NB.el("a", { href: "#" + slug(b.h), text: NB.L(b.h).replace(/[*`]/g, "") })))))
        : null,
      NB.el("div", { class: "nb-body" }, c.blocks.map(block)),
      Cite.list(),
      NB.el(
        "nav",
        { class: "nb-pager", attrs: { "aria-label": NB.t("topics") } },
        prev ? NB.el("a", { class: "btn btn-outline", href: `#/topic/${prev.id}` }, "← ", NB.L(prev.title)) : NB.el("span"),
        next ? NB.el("a", { class: "btn", href: `#/topic/${next.id}` }, NB.L(next.title), " →") : NB.el("a", { class: "btn", href: "#/practice" }, NB.t("navPractice"), " →")
      )
    );
  }

  function homeView() {
    document.title = `${NB.t("courseTitle")} · EngineNoir`;
    const h = NB.home;
    NB.fill(
      view,
      NB.el("header", { class: "nb-head" }, NB.el("p", { class: "nb-kicker", text: NB.L(h.kicker) }), NB.el("h1", { text: NB.t("courseTitle") }), NB.el("p", { class: "nb-lead" }, NB.rich(h.intro))),
      NB.el(
        "ol",
        { class: "nb-topic-cards" },
        NB.topics.map((c, i) =>
          NB.el(
            "li",
            null,
            NB.el(
              "a",
              { class: "nb-topic-card", href: `#/topic/${c.id}` },
              NB.el("span", { class: "nb-topic-num", text: String(i + 1).padStart(2, "0") }),
              NB.el("span", { class: "nb-topic-name", text: NB.L(c.title) }),
              NB.el("span", { class: "nb-topic-sum", text: NB.L(c.summary || "") })
            )
          )
        )
      ),
      NB.el("div", { class: "nb-body" }, h.blocks.map(block))
    );
  }

  function toolsView() {
    document.title = `${NB.t("toolsTitle")} · ${NB.t("courseTitle")} · EngineNoir`;
    const W = NB.widgets;
    NB.fill(
      view,
      NB.el("header", { class: "nb-head" }, NB.el("h1", { text: NB.t("toolsTitle") }), NB.el("p", { class: "nb-lead", text: NB.t("toolsIntro") })),
      NB.el(
        "div",
        { class: "nb-body" },
        NB.panel({ title: NB.t("toolConvert"), body: W.converter({ value: "2024", from: 10, to: 16 }) }),
        NB.panel({ title: NB.t("toolArith"), body: W.arithmetic({ a: "1011", b: "110", base: 2, op: "+" }) }),
        NB.panel({ title: NB.t("toolTwos"), body: W.twos({ value: -42, bits: 8 }) }),
        NB.panel({ title: NB.t("toolColour"), body: W.colour({ rgb: [255, 136, 0] }) }),
        NB.panel({ title: NB.t("toolText"), body: W.encoder({ text: "Hé €😀" }) })
      )
    );
  }

  function notFound() {
    document.title = `${NB.t("notFound")} · ${NB.t("courseTitle")} · EngineNoir`;
    NB.fill(view, NB.el("h1", { text: NB.t("notFound") }), NB.el("p", null, NB.el("a", { href: "#/", text: NB.t("backHome") })));
  }

  /* ------------------------------------------------------------ routing */
  let lastRoute = null;
  function route() {
    const hash = location.hash || "#/";
    if (!hash.startsWith("#/")) return; // a jump inside the page (#sec-…) is handled below
    if (hash === lastRoute) return;
    lastRoute = hash;
    const [path, query] = hash.slice(2).split("?");
    const [page, id, section] = path.split("/");
    if (!page) homeView();
    else if (page === "topic") topicView(id);
    else if (page === "practice") {
      document.title = `${NB.t("navPractice")} · ${NB.t("courseTitle")} · EngineNoir`;
      NB.practicePage(view, query);
    } else if (page === "tools") toolsView();
    else if (page === "feedback") NB.feedbackPage(view);
    else notFound();
    buildNav("#/" + (page === "practice" ? "practice" : page === "topic" ? `topic/${id}` : path));
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    // #/topic/<id>/<section>: a link from the feedback page to one section of a topic
    const target = page === "topic" && section && document.getElementById(section);
    if (target) {
      target.scrollIntoView({ block: "start" });
      target.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      view.focus({ preventScroll: true });
    }
    // The language switch keeps you on the same page.
    document.querySelectorAll("a[data-keep-hash]").forEach((a) => (a.href = a.getAttribute("href").split("#")[0] + hash));
  }

  /* after a progress file was loaded: draw the feedback page again (other pages show no progress) */
  function redraw() {
    if ((location.hash || "").startsWith("#/feedback")) {
      lastRoute = null;
      route();
    }
  }

  /* Links to a heading on the page scroll there without changing the route. */
  document.addEventListener("click", (event) => {
    const a = event.target.closest && event.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute("href");
    if (href.startsWith("#/")) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    target.focus({ preventScroll: true });
  });

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  window.addEventListener("hashchange", route);
  route();
})();
