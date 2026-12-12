/*
 * js/automata/app.js: draws "Automata, grammars and Turing machines" from the address (hash routing):
 *
 *   #/                       start page: what the course is about, the chapters
 *   #/c/<chapter>            a chapter; #/c/<chapter>/<section> jumps to a section
 *   #/practice[/<kind>]      the question generator (kind: mixed, valid, write, dfa, convert)
 *   #/lab                    the grammar lab: try any grammar on any string
 *   #/feedback               what went well and what to practise (feedback.js)
 *
 * Chapters are in js/automata/content/ (AU.CHAPTERS, in order; AU.PAGES.home, .practice, .lab).
 * All texts are { en, nl }. Block types (one key says which):
 *   { h: text, id }                  a section heading (id: anchor for #/c/<chapter>/<id>)
 *   { h3: text }                     a smaller heading
 *   { p: text }                      a paragraph (markup: see AU.rich in core.js)
 *   { list: [text, ...], ordered }   a list
 *   { note: text | [text], kind, title }   a box; kind: key | careful | tip | deeper
 *   { grammar: "rules" }             a grammar in a code block (text or { en, nl })
 *   { lines: [text, ...], caption }  lines in a code block (a derivation, a trace)
 *   { table: { head, rows } }        a table (cells may use markup)
 *   { automaton: m, caption }        a picture of an automaton (m: see js/automata/automaton.js)
 *   { widget: name, ... }            an interactive widget from AU.WIDGETS (the other keys are options)
 */
(function () {
  const { el, fill, rich, t, L } = AU;
  const view = document.getElementById("au-view");
  const nav = document.getElementById("au-nav");
  const chapters = AU.CHAPTERS;

  function buildNav(route) {
    const item = (href, label, current) => el("li", null, el("a", { href, text: label, attrs: { "aria-current": current ? "page" : null } }));
    fill(nav, el("ul", null,
      item("#/", t("navHome"), route === "" || route === "c"),
      item("#/practice", t("navPractice"), route === "practice"),
      item("#/lab", t("navLab"), route === "lab"),
      item("#/feedback", t("navFeedback"), route === "feedback")));
  }

  function block(b) {
    if (b.h) return el("h2", { class: "au-h2", attrs: { id: "sec-" + (b.id || AU.slug(b.h)), tabindex: "-1" } }, rich(b.h));
    if (b.h3) return el("h3", { class: "au-h3" }, rich(b.h3));
    if (b.p) return el("p", null, rich(b.p));
    if (b.list) return el(b.ordered ? "ol" : "ul", { class: "au-list" }, L(b.list).map((x) => el("li", null, rich(x))));
    if (b.note) {
      const kind = b.kind || "key";
      return el("aside", { class: "au-note is-" + kind },
        el("p", { class: "au-note-title", text: b.title ? L(b.title) : t(kind) }),
        [].concat(L(b.note)).map((x) => el("p", null, rich(x))));
    }
    if (b.grammar) return el("figure", { class: "au-figure" }, AU.grammarCode(L(b.grammar)), b.caption ? el("figcaption", null, rich(b.caption)) : null);
    if (b.lines) {
      return el("figure", { class: "au-figure" },
        el("pre", { class: "au-code au-lines", attrs: { tabindex: "0" } }, el("code", { text: L(b.lines).map(L).join("\n") })),
        b.caption ? el("figcaption", null, rich(b.caption)) : null);
    }
    if (b.table) {
      return el("div", { class: "au-table-wrap" }, el("table", { class: "au-table" },
        el("thead", null, el("tr", null, L(b.table.head).map((h) => el("th", null, rich(h))))),
        el("tbody", null, L(b.table.rows).map((r) => el("tr", null, r.map((c) => el("td", null, rich(c))))))));
    }
    if (b.automaton) {
      return el("figure", { class: "au-figure" }, el("div", { class: "au-graph-wrap" }, AU.drawAutomaton(b.automaton).svg), b.caption ? el("figcaption", null, rich(b.caption)) : null);
    }
    if (b.widget) {
      const make = AU.WIDGETS[b.widget];
      if (!make) return null;
      return el("div", { class: "au-try" }, el("p", { class: "au-try-title", text: b.title ? L(b.title) : t("try") }), make(b));
    }
    return null;
  }

  function head(content, label) {
    return el("header", { class: "au-page-head" },
      label ? el("p", { class: "label", text: label }) : null,
      el("h1", { attrs: { tabindex: "-1" } }, rich(content.title)),
      content.lead ? el("p", { class: "au-lead" }, rich(content.lead)) : null);
  }

  function chapterList() {
    return el("ol", { class: "au-chapters" }, chapters.map((c, i) => el("li", null,
      el("a", { href: "#/c/" + c.id },
        el("span", { class: "au-chapter-num", text: String(i + 1).padStart(2, "0") }),
        el("span", { class: "au-chapter-title" }, rich(c.title)),
        el("span", { class: "au-chapter-sum" }, rich(c.summary))))));
  }

  function page(parts) {
    const route = parts[0] || "";
    Cite.begin(); // number the sources of this page from 1
    let nodes;
    let title;
    let section = null;
    if (route === "") {
      const home = AU.PAGES.home;
      title = home.title;
      nodes = [head(home), el("div", { class: "au-body" }, home.blocks.slice(0, home.split).map(block)),
        el("h2", { class: "au-h2", text: t("chapters") }), chapterList(),
        el("div", { class: "au-body" }, home.blocks.slice(home.split).map(block))];
    } else if (route === "c" && chapters.some((c) => c.id === parts[1])) {
      const i = chapters.findIndex((c) => c.id === parts[1]);
      const c = chapters[i];
      title = c.title;
      section = parts[2];
      const toc = el("nav", { class: "au-toc", attrs: { "aria-label": t("inThisChapter") } },
        el("p", { class: "au-toc-title", text: t("inThisChapter") }),
        el("ol", null, c.blocks.filter((b) => b.h).map((b) => el("li", null, el("a", { href: `#/c/${c.id}/${b.id || AU.slug(b.h)}` }, rich(b.h))))));
      const pager = el("nav", { class: "au-pager", attrs: { "aria-label": t("chapters") } },
        i > 0 ? el("a", { class: "btn btn-outline btn-small", href: "#/c/" + chapters[i - 1].id }, "← " + t("prev") + ": ", rich(chapters[i - 1].title)) : el("span"),
        i < chapters.length - 1 ? el("a", { class: "btn btn-small", href: "#/c/" + chapters[i + 1].id }, t("next") + ": ", rich(chapters[i + 1].title), " →") : el("a", { class: "btn btn-small", href: "#/practice" }, t("navPractice") + " →"));
      nodes = [head(c, t("chapter", { n: i + 1 })), toc, el("div", { class: "au-body" }, c.blocks.map(block)), Cite.list(), pager];
    } else if (route === "practice") {
      const p = AU.PAGES.practice;
      title = p.title;
      nodes = [head(p), el("div", { class: "au-body" }, p.blocks.map(block)), AU.WIDGETS.practice({ kind: parts[1] })];
    } else if (route === "feedback") {
      const f = AU.feedbackPage(render);
      title = f.title;
      nodes = f.nodes;
    } else if (route === "lab") {
      const p = AU.PAGES.lab;
      title = p.title;
      nodes = [head(p), el("div", { class: "au-body" }, p.blocks.map(block)), AU.WIDGETS.tester({ lab: true })];
    } else {
      title = t("notFound");
      nodes = [el("p", { text: t("notFound") })];
    }
    fill(view, nodes);
    document.title = `${String(L(title)).replace(/[*`]/g, "")} · ${document.body.dataset.site}`;
    if (section) {
      const target = document.getElementById("sec-" + section);
      if (target) {
        target.scrollIntoView();
        target.focus({ preventScroll: true });
        keepInView(target);
        return;
      }
    }
    window.scrollTo(0, 0);
  }

  /* Web fonts arrive a little later and change the height of the text above the target.
     Keep the target in view while they load, unless the reader starts scrolling. */
  function keepInView(target) {
    if (!document.fonts) return;
    let stop = false;
    ["wheel", "touchstart", "keydown", "mousedown"].forEach((ev) => window.addEventListener(ev, () => (stop = true), { once: true, passive: true }));
    const again = () => !stop && target.isConnected && target.scrollIntoView();
    document.fonts.addEventListener("loadingdone", again);
    document.fonts.ready.then(again);
    setTimeout(() => {
      stop = true;
      document.fonts.removeEventListener("loadingdone", again);
    }, 4000);
  }

  function render() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    buildNav(parts[0] || "");
    AU.keepHash();
    page(parts);
  }

  // saving and loading progress, under the menu
  nav.after(Progress.bar(AU.progress, { feedbackHref: "#/feedback", row: true, onLoad: () => location.hash.startsWith("#/feedback") && render() }));
  window.addEventListener("hashchange", render);
  render();
})();
