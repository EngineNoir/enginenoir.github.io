/*
 * app.js: starts "How AI learns". Builds the chapter menu and draws the page from the address
 * (hash routing, so it works on GitHub Pages without a server):
 *
 *   #/                 start page: what this course is, all chapters
 *   #/chapter/<id>     a chapter (js/ai/content/*.js); #/chapter/<id>/<element id> opens it at a part
 *   #/sources          every source, grouped by kind
 *   #/feedback         which chapters went well in the quizzes (feedback.js)
 *
 * A chapter is { id, title, minutes, intro, blocks: [...] }; all texts are { en, nl }.
 * Block types (one key says which):
 *   { h: text }                         a section heading (listed under "In this chapter")
 *   { p: text }                         a paragraph (see AI.rich for the markup and [@source])
 *   { list: [text, ...], ordered }      a list
 *   { note: text, kind }                a box; kind: key | careful | example | think | discuss
 *   { widget: name, title, options, tryThis: [text, ...] }   an interactive demo (js/ai/widgets/)
 *   { table: { caption, head: [...], rows: [[...], ...] } }
 *   { cards: [{ title, text }, ...] }   small cards side by side
 *   { timeline: [{ year, text }, ...] }
 *   { figure: name, caption }           a drawing from AI.figures (figures.js)
 *   { quiz: [{ q, options, answer, explain }, ...] }
 */
window.AI = window.AI || {};

(function () {
  const view = document.getElementById("ai-view");
  const nav = document.getElementById("ai-nav");
  const toggle = document.querySelector(".ai-menu-toggle");

  /* ------------------------------------------------------------ menu */
  function buildNav(route) {
    const link = (href, content) => AI.el("a", { href, class: "ai-nav-link", attrs: { "aria-current": route === href ? "page" : null } }, content);
    AI.fill(
      nav,
      AI.el("ul", { class: "ai-nav-main" }, AI.el("li", null, link("#/", AI.t("courseTitle")))),
      AI.el("p", { class: "ai-nav-title", text: AI.t("chapters") }),
      AI.el(
        "ol",
        { class: "ai-nav-chapters" },
        AI.chapters.map((c, i) => AI.el("li", null, link(`#/chapter/${c.id}`, [AI.el("span", { class: "ai-nav-num", text: String(i + 1) }), AI.L(c.title)])))
      ),
      AI.el("ul", { class: "ai-nav-main ai-nav-end" }, AI.el("li", null, link("#/sources", AI.t("navSources"))), AI.el("li", null, link("#/feedback", AI.t("navFeedback")))),
      Progress.bar(AI.progress, { feedbackHref: "#/feedback", onLoad: redraw })
    );
  }

  /* ------------------------------------------------------------ blocks */
  const slug = (text) => "sec-" + String(AI.L(text)).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const NOTE_TITLES = { key: "keyIdea", careful: "careful", example: "example", think: "think", discuss: "discuss" };

  function block(b) {
    if (b.h) return AI.el("h2", { class: "ai-h2", attrs: { id: slug(b.h), tabindex: "-1" } }, AI.rich(b.h));
    if (b.h3) return AI.el("h3", { class: "ai-h3" }, AI.rich(b.h3));
    if (b.p) return AI.el("p", null, AI.rich(b.p));
    if (b.list) return AI.el(b.ordered ? "ol" : "ul", { class: "ai-list" }, b.list.map((x) => AI.el("li", null, AI.rich(x))));
    if (b.note) {
      const kind = b.kind || "key";
      return AI.el(
        "aside",
        { class: "ai-note is-" + kind },
        AI.el("p", { class: "ai-note-title", text: b.title ? AI.L(b.title) : AI.t(NOTE_TITLES[kind]) }),
        (Array.isArray(b.note) ? b.note : [b.note]).map((x) => AI.el("p", null, AI.rich(x)))
      );
    }
    if (b.widget) {
      const make = AI.widgets[b.widget];
      if (!make) return AI.el("p", { class: "ai-muted", text: "Missing widget: " + b.widget });
      return AI.panel({ title: b.title, body: make(b.options || {}), tryThis: b.tryThis, cls: "is-" + b.widget });
    }
    if (b.table) {
      const t = b.table;
      return AI.el(
        "div",
        { class: "ai-scroll" },
        AI.el(
          "table",
          { class: "ai-table" },
          t.caption ? AI.el("caption", null, AI.rich(t.caption)) : null,
          AI.el("thead", null, AI.el("tr", null, t.head.map((h) => AI.el("th", { scope: "col" }, AI.rich(h))))),
          AI.el("tbody", null, t.rows.map((row) => AI.el("tr", null, row.map((cell, i) => AI.el(i ? "td" : "th", { attrs: i ? null : { scope: "row" } }, AI.rich(cell))))))
        )
      );
    }
    if (b.cards) return AI.el("div", { class: "ai-cards" }, b.cards.map((c) => AI.el("article", { class: "ai-card" }, AI.el("h3", null, AI.rich(c.title)), AI.el("p", null, AI.rich(c.text)))));
    if (b.timeline) return AI.el("ol", { class: "ai-timeline" }, b.timeline.map((t) => AI.el("li", null, AI.el("span", { class: "ai-year", text: String(t.year) }), AI.el("span", null, AI.rich(t.text)))));
    if (b.figure) {
      const make = AI.figures && AI.figures[b.figure];
      return AI.el("figure", { class: "ai-figure" }, make ? make() : null, b.caption ? AI.el("figcaption", null, AI.rich(b.caption)) : null);
    }
    if (b.quiz) {
      // answers go to AI.progress (feedback.js); "quiz" is a link target for #/chapter/<id>/quiz
      return AI.el("section", { class: "ai-widget is-quiz", attrs: { id: "quiz", tabindex: "-1" } },
        AI.el("h3", { class: "ai-widget-title", text: AI.t("quizTitle") }),
        AI.widgets.quiz({ questions: b.quiz, skill: currentChapter, key: currentChapter }));
    }
    return null;
  }

  function sourceList(ids, title) {
    if (!ids.length) return null;
    return AI.el("section", { class: "ai-sources", attrs: { "aria-labelledby": "ai-sources-title" } }, AI.el("h2", { class: "ai-h2", attrs: { id: "ai-sources-title" }, text: title }), AI.el("ol", { class: "ai-source-list" }, ids.map((id, i) => AI.sourceItem(id, i + 1))));
  }

  let currentChapter = null; // the chapter being drawn (for the quiz's progress)

  /* ------------------------------------------------------------ views */
  function chapterView(id) {
    const index = AI.chapters.findIndex((c) => c.id === id);
    if (index < 0) return notFound();
    const c = AI.chapters[index];
    document.title = `${AI.L(c.title)} · ${AI.t("courseTitle")} · EngineNoir`;
    AI.cite.begin();
    currentChapter = c.id;
    const intro = c.intro ? AI.el("p", { class: "ai-lead" }, AI.rich(c.intro)) : null;
    const body = c.blocks.map(block);
    const headings = c.blocks.filter((b) => b.h);
    const prev = AI.chapters[index - 1];
    const next = AI.chapters[index + 1];
    AI.fill(
      view,
      AI.el(
        "header",
        { class: "ai-chapter-head" },
        AI.el("p", { class: "ai-kicker" }, AI.t("chapterN", { n: index + 1 }), c.minutes ? AI.el("span", { class: "ai-muted", text: " · " + AI.t("minutes", { n: c.minutes }) }) : null),
        AI.el("h1", null, AI.L(c.title)),
        intro
      ),
      headings.length > 2
        ? AI.el("nav", { class: "ai-toc", attrs: { "aria-label": AI.t("inThisChapter") } }, AI.el("p", { class: "ai-toc-title", text: AI.t("inThisChapter") }), AI.el("ol", null, headings.map((b) => AI.el("li", null, AI.el("a", { href: "#" + slug(b.h), text: AI.L(b.h).replace(/\*/g, "") })))))
        : null,
      AI.el("div", { class: "ai-body" }, body),
      sourceList(AI.cite.used(), AI.t("chapterSources")),
      AI.el(
        "nav",
        { class: "ai-pager", attrs: { "aria-label": AI.t("chapters") } },
        prev ? AI.el("a", { class: "btn btn-outline", href: `#/chapter/${prev.id}` }, "← ", AI.L(prev.title)) : AI.el("span"),
        next ? AI.el("a", { class: "btn", href: `#/chapter/${next.id}` }, AI.L(next.title), " →") : null
      )
    );
  }

  function homeView() {
    document.title = `${AI.t("courseTitle")} · EngineNoir`;
    AI.cite.begin();
    currentChapter = null;
    const h = AI.home;
    AI.fill(
      view,
      AI.el("header", { class: "ai-chapter-head" }, AI.el("p", { class: "ai-kicker", text: AI.L(h.kicker) }), AI.el("h1", { text: AI.t("courseTitle") }), AI.el("p", { class: "ai-lead" }, AI.rich(h.intro))),
      AI.el(
        "ol",
        { class: "ai-chapter-cards" },
        AI.chapters.map((c, i) =>
          AI.el(
            "li",
            null,
            AI.el(
              "a",
              { class: "ai-chapter-card", href: `#/chapter/${c.id}` },
              AI.el("span", { class: "ai-chapter-num", text: String(i + 1).padStart(2, "0") }),
              AI.el("span", { class: "ai-chapter-name", text: AI.L(c.title) }),
              AI.el("span", { class: "ai-chapter-sum", text: AI.L(c.summary || "") })
            )
          )
        )
      ),
      AI.el("div", { class: "ai-body" }, h.blocks.map(block)),
      sourceList(AI.cite.used(), AI.t("chapterSources"))
    );
  }

  /* Which chapters cite a source: search the chapter texts (and texts of widgets they use). */
  function citations() {
    const where = {};
    const home = { id: null, title: AI.t("courseTitle"), blocks: AI.home.blocks, intro: AI.home.intro };
    [home, ...AI.chapters].forEach((c) => {
      let text = JSON.stringify(c);
      c.blocks.forEach((b) => b.widget && AI.widgets[b.widget] && AI.widgets[b.widget].text && (text += JSON.stringify(AI.widgets[b.widget].text)));
      for (const m of text.matchAll(/\[(@[^\]]+)\]/g)) {
        for (const id of m[1].split(";").map((x) => x.trim().replace(/^@/, ""))) {
          where[id] = where[id] || [];
          if (!where[id].includes(c)) where[id].push(c);
        }
      }
    });
    return where;
  }

  function sourcesView() {
    document.title = `${AI.t("allSourcesTitle")} · ${AI.t("courseTitle")} · EngineNoir`;
    const where = citations();
    const kinds = ["paper", "book", "report", "law", "article", "video", "web"];
    const ids = Object.keys(AI.SOURCES).sort((a, b) => AI.SOURCES[a].authors.localeCompare(AI.SOURCES[b].authors) || AI.SOURCES[a].year - AI.SOURCES[b].year);
    AI.fill(
      view,
      AI.el("header", { class: "ai-chapter-head" }, AI.el("h1", { text: AI.t("allSourcesTitle") }), AI.el("p", { class: "ai-lead", text: AI.t("allSourcesIntro") })),
      kinds.map((kind) => {
        const list = ids.filter((id) => AI.SOURCES[id].kind === kind);
        if (!list.length) return null;
        return AI.el(
          "section",
          { class: "ai-sources" },
          AI.el("h2", { class: "ai-h2", text: AI.t("kindsTitle_" + kind) }),
          AI.el(
            "ul",
            { class: "ai-source-list is-plain" },
            list.map((id) => {
              const item = AI.sourceItem(id);
              const chapters = where[id] || [];
              if (chapters.length) item.append(AI.el("span", { class: "ai-source-used" }, " " + AI.t("citedIn") + " ", chapters.map((c, i) => [i ? ", " : "", AI.el("a", { href: c.id ? `#/chapter/${c.id}` : "#/", text: AI.L(c.title) })])));
              return item;
            })
          )
        );
      })
    );
  }

  function notFound() {
    AI.fill(view, AI.el("h1", { text: AI.t("notFound") }), AI.el("p", null, AI.el("a", { href: "#/", text: AI.t("backHome") })));
  }

  /* ------------------------------------------------------------ routing */
  let lastRoute = null;
  function route() {
    const hash = location.hash || "#/";
    if (!hash.startsWith("#/")) return; // a jump inside the page (#src-…, #sec-…) is handled below
    if (hash === lastRoute) return;
    lastRoute = hash;
    const [, page, id, part] = hash.match(/^#\/([\w-]*)\/?([\w-]*)\/?([\w-]*)/) || [];
    if (!page) homeView();
    else if (page === "chapter") chapterView(id);
    else if (page === "sources") sourcesView();
    else if (page === "feedback") AI.feedbackPage(view, redraw);
    else notFound();
    buildNav(page === "chapter" ? `#/chapter/${id}` : hash);
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    // #/chapter/<id>/<element id>: a link from the feedback page to a section or the quiz
    const target = page === "chapter" && part && document.getElementById(part);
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

  /* after a progress file was loaded: draw the feedback page again */
  function redraw() {
    if ((location.hash || "").startsWith("#/feedback")) {
      lastRoute = null;
      route();
    }
  }

  /* Links to a place on the page (sources, headings) scroll there without changing the route. */
  document.addEventListener("click", (event) => {
    const a = event.target.closest && event.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute("href");
    if (href.startsWith("#/")) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    target.classList.remove("is-flash");
    void target.offsetWidth;
    target.classList.add("is-flash");
  });

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  window.addEventListener("hashchange", route);
  route();
})();
