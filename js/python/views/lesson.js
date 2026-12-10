/*
 * lesson.js: draws one lesson from its blocks (see content/lessons-basics.js for the format).
 *
 *   PY.views.lesson(view, lessonId)
 *
 * Block types:
 *   p, h (section heading), h3, list, olist, note (kind: tip | warn | jupyter | deeper), table,
 *   static (code that isn't run), code (runnable example), predict, quiz, parsons, exercise,
 *   notebook (practice cells, widgets/notebook.js), videos (links to videos and docs),
 *   tabs (a block list per tab, e.g. one per program)
 *
 *   PY.views.guide(view, doc, label)   a page from blocks without progress (content/notebooks.js)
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
    notebook: (b) => PY.widgets.notebook(b),
    videos: (b) => renderVideos(b),
    tabs: (b, lesson, i) => renderTabs(b, lesson, i),
  };

  /* Draw a list of blocks into a container (also used inside tabs). */
  function renderBlocks(blocks, doc, into) {
    blocks.forEach((block, i) => {
      const render = RENDER[block.t];
      if (!render) return;
      try {
        into.append(render(block, doc, i));
      } catch (error) {
        console.error("Block", doc.id, i, error);
      }
    });
    return into;
  }

  /* videos: { items: [{ title, by, url, length, kind: "video" | "search" | "docs", lang }] }
     Links only (no embedded players), so the page's security policy can stay strict. */
  function renderVideos(b) {
    const icon = { video: "▶", search: "⌕", docs: "▤" };
    return PY.el(
      "ul",
      { class: "py-videos" },
      PY.loc(b.items).map((item) => {
        if (!/^https:\/\//.test(item.url)) return null;
        const kind = item.kind || "video";
        return PY.el(
          "li",
          null,
          PY.el(
            "a",
            { class: "py-video", href: item.url, target: "_blank", rel: "noopener noreferrer" },
            PY.el("span", { class: "py-video-icon is-" + kind, text: icon[kind] || "▶", attrs: { "aria-hidden": "true" } }),
            PY.el(
              "span",
              { class: "py-video-text" },
              PY.el("strong", null, PY.rich(item.title)),
              PY.el("span", { class: "py-muted", text: [PY.t("link_" + kind), item.by, item.length, item.lang].filter(Boolean).join(" · ") })
            )
          )
        );
      })
    );
  }

  /* tabs: { id, tabs: [{ id, label, blocks: [...] }] }  The chosen tab is remembered. */
  function renderTabs(b, doc, index) {
    const key = "tabs-" + doc.id + "-" + (b.id || index);
    const tabs = b.tabs;
    const list = PY.el("div", { class: "py-tablist", attrs: { role: "tablist" } });
    const panels = [];
    const buttons = tabs.map((tab, i) => {
      const tabId = `${key}-${tab.id}`;
      const panel = renderBlocks(tab.blocks, doc, PY.el("div", { class: "py-tabpanel", id: tabId + "-panel", attrs: { role: "tabpanel", "aria-labelledby": tabId, tabindex: "0" } }));
      panels.push(panel);
      return PY.el("button", {
        class: "py-tab",
        type: "button",
        id: tabId,
        attrs: { role: "tab", "aria-controls": tabId + "-panel" },
        on: { click: () => select(i, true) },
      }, PY.rich(tab.label));
    });
    function select(i, focus) {
      buttons.forEach((button, j) => {
        button.setAttribute("aria-selected", String(i === j));
        button.tabIndex = i === j ? 0 : -1;
        panels[j].hidden = i !== j;
      });
      if (focus) buttons[i].focus();
      PY.store.setDraft(key, tabs[i].id);
    }
    list.addEventListener("keydown", (event) => {
      const now = buttons.indexOf(document.activeElement);
      if (now < 0) return;
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (event.key === "Home" || event.key === "End" || step) {
        event.preventDefault();
        const target = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1 : (now + step + buttons.length) % buttons.length;
        select(target, true);
      }
    });
    PY.append(list, buttons);
    const saved = tabs.findIndex((t) => t.id === PY.store.draft(key));
    select(saved >= 0 ? saved : 0, false);
    return PY.el("div", { class: "py-tabs" }, list, panels);
  }

  /* The heading of a lesson or guide: label, title, intro, goals and "on this page". */
  function renderHead(doc, label) {
    const sections = doc.blocks
      .map((b, i) => ({ b, i }))
      .filter(({ b }) => b.t === "h")
      .map(({ b, i }) => PY.el("li", null, PY.el("a", { href: location.hash.split("?")[0], dataset: { target: `${doc.id}-${b.id || i}` } }, PY.rich(b.text))));

    const toc = PY.el("nav", { class: "py-toc", attrs: { "aria-label": PY.t("onThisPage") } }, PY.el("p", { class: "py-panel-title", text: PY.t("onThisPage") }), PY.el("ol", null, sections));
    toc.addEventListener("click", (event) => {
      const link = event.target.closest("a[data-target]");
      if (!link) return;
      event.preventDefault();
      const target = document.getElementById(link.dataset.target);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    return PY.el(
      "header",
      { class: "py-lesson-head" },
      PY.el("p", { class: "label", text: label }),
      PY.el("h1", null, PY.rich(doc.title)),
      doc.intro ? PY.el("p", { class: "py-lead" }, PY.rich(doc.intro)) : null,
      doc.goals
        ? PY.el(
            "div",
            { class: "py-goals" },
            PY.el("p", { class: "py-panel-title", text: doc.goalsTitle ? PY.L(doc.goalsTitle) : PY.t("goals") }),
            PY.el("ul", null, PY.loc(doc.goals).map((g) => PY.el("li", null, PY.rich(g))))
          )
        : null,
      sections.length ? toc : null
    );
  }

  /* A guide: a page made of the same blocks as a lesson, without mastery or pager. */
  PY.views.guide = function (view, doc, label) {
    const body = renderBlocks(doc.blocks, doc, PY.el("div", { class: "py-lesson-body" }));
    PY.fill(view, PY.el("article", { class: "py-lesson" }, renderHead(doc, label), body));
    document.title = `${PY.rich(doc.title).textContent} · ${PY.t("siteTitle")}`;
  };

  PY.levelName = (level) => PY.t("level_" + level);

  PY.views.lesson = function (view, lessonId) {
    const lesson = PY.lesson(lessonId);
    if (!lesson) return PY.views.notFound(view);
    PY.store.visit(lesson.id);
    const index = PY.lessons.indexOf(lesson);
    const previous = PY.lessons[index - 1];
    const next = PY.lessons[index + 1];

    const header = renderHead(lesson, `${PY.levelName(lesson.level)} · ${PY.t("lessonN", { n: index + 1 })}`);
    const body = renderBlocks(lesson.blocks, lesson, PY.el("div", { class: "py-lesson-body" }));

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
