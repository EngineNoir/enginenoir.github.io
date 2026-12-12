/*
 * shared/cite.js: numbered source citations for the courses, as in "How AI learns".
 *
 * A course defines its sources once (js/<course>/sources.js):
 *   Cite.add({ id: { authors, year, title, venue, url, kind, note? } , ... })
 *     kind: book · paper · standard · docs · report · law · article · web · video
 *     note: an optional remark, a string or { en, nl }
 * and wraps its text function, so that "[@id]" or "[@id1; @id2]" in any lesson text becomes a
 * numbered link to the source:
 *   NB.rich = Cite.wrap(NB.rich, NB.L);
 * A view calls Cite.begin() before it draws a lesson, and puts Cite.list() under it: the numbered
 * list of the sources cited on that page. The list stays live: a source first cited later (in a quiz
 * explanation that appears after an answer, say) is added to it with the next number.
 *
 * A page written in HTML can write "[@id]" in its text instead, and call Cite.scan(element) once,
 * then append Cite.list() where the sources should go.
 *
 * Clicking a citation scrolls to the source in the list without changing location.hash, so the
 * hash routers of the courses never see it. On a view without a list (a practice page that reuses
 * quiz explanations, say) it opens the source in a new tab instead. Everything is built with DOM calls (no innerHTML), so
 * it works under the strict Content-Security-Policy of the pages.
 */
window.Cite = (function () {
  const TEXT = {
    en: {
      sources: "Sources",
      source: "Source {n}",
      book: "book", paper: "paper", standard: "standard", docs: "documentation", report: "report",
      law: "law", article: "article", web: "web page", video: "video",
    },
    nl: {
      sources: "Bronnen",
      source: "Bron {n}",
      book: "boek", paper: "artikel", standard: "standaard", docs: "documentatie", report: "rapport",
      law: "wet", article: "artikel", web: "webpagina", video: "video",
    },
  };
  const lang = () => ((document.documentElement.lang || "en").slice(0, 2) === "nl" ? "nl" : "en");
  const t = (key, n) => (TEXT[lang()][key] || key).replace("{n}", n);
  const local = (v) => (v && typeof v === "object" ? v[lang()] || v.en : v);

  const sources = {};
  let used = [];
  let live = null; // { section, ol } of the list on the current page

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  /* "Knuth (1997)", "Kernighan & Ritchie (1988)", "Python Software Foundation (2025)" */
  function shortRef(s) {
    const parts = s.authors.split(/,|&| and /).map((x) => x.trim()).filter(Boolean);
    const first = parts[0];
    const many = /et al\./.test(s.authors) || parts.length > 2;
    return `${first}${many ? " et al." : parts.length === 2 && /&/.test(s.authors) ? " & " + parts[1] : ""} (${s.year})`;
  }

  function item(id, n) {
    const s = sources[id];
    const li = el("li", "ct-source");
    li.id = "ct-src-" + id;
    li.value = n;
    li.append(el("span", "ct-kind", t(s.kind)), " ", `${s.authors} (${s.year}). `);
    const a = el("a", null, local(s.title));
    a.href = s.url;
    a.target = "_blank";
    a.rel = "noopener";
    li.append(a, s.venue ? `. ${local(s.venue)}.` : ".");
    if (s.note) li.append(el("span", "ct-note", " " + local(s.note)));
    return li;
  }

  function number(id) {
    let i = used.indexOf(id);
    if (i === -1) {
      used.push(id);
      i = used.length - 1;
      if (live && sources[id]) {
        live.ol.append(item(id, i + 1));
        live.section.hidden = false;
      }
    }
    return i + 1;
  }

  /* <sup>[1, 2]</sup> for "id1; @id2" */
  function ref(list) {
    const ids = list.split(";").map((x) => x.trim().replace(/^@/, "")).filter(Boolean);
    const sup = el("sup", "ct-cite");
    ids.forEach((id, i) => {
      if (!sources[id]) console.warn("Unknown source: " + id);
      const n = number(id);
      if (i) sup.append(", ");
      const a = el("a", null, String(n));
      a.href = "#ct-src-" + id;
      a.dataset.ctSrc = id;
      a.setAttribute("aria-label", t("source", n));
      if (sources[id]) a.title = `${shortRef(sources[id])}: ${local(sources[id].title)}`;
      sup.append(a);
    });
    return sup;
  }

  const CITE = /\[@([\w; @.-]+)\]/g;

  /* Turn a text function into one that also understands [@id]. The text between citations goes
     through the original function, so all other markup keeps working. */
  function wrap(rich, L) {
    return function (text) {
      const source = String(L ? L(text) : local(text));
      if (!source.includes("[@")) return rich(source);
      const fragment = document.createDocumentFragment();
      let last = 0;
      for (const m of source.matchAll(CITE)) {
        let before = source.slice(last, m.index);
        // "word [@x]": the space belongs to the citation, which sits right after the word
        before = before.replace(/\s+$/, "");
        if (before) fragment.append(rich(before));
        fragment.append(ref(m[1]));
        last = m.index + m[0].length;
      }
      if (last < source.length) fragment.append(rich(source.slice(last)));
      return fragment;
    };
  }

  /* For pages written in HTML: turn every "[@id]" in the text under root into a citation. */
  function scan(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const hits = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.includes("[@")) hits.push(walker.currentNode);
    for (const node of hits) {
      const text = node.nodeValue;
      const fragment = document.createDocumentFragment();
      let last = 0;
      for (const m of text.matchAll(CITE)) {
        const before = text.slice(last, m.index).replace(/\s+$/, "");
        if (before) fragment.append(before);
        fragment.append(ref(m[1]));
        last = m.index + m[0].length;
      }
      if (last < text.length) fragment.append(text.slice(last));
      node.replaceWith(fragment);
    }
  }

  /* The list of sources cited on this page, numbered in order of first citation. */
  function list(cls) {
    const section = el("section", "ct-sources" + (cls ? " " + cls : ""));
    const h = el("h2", "ct-sources-title", t("sources"));
    const ol = el("ol", "ct-source-list");
    used.forEach((id, i) => sources[id] && ol.append(item(id, i + 1)));
    section.append(h, ol);
    section.hidden = !ol.children.length;
    live = { section, ol };
    return section;
  }

  function begin() {
    used = [];
    live = null;
  }

  /* A citation link scrolls to its source and flashes it; the URL does not change. */
  document.addEventListener(
    "click",
    (event) => {
      const a = event.target.closest && event.target.closest("a[data-ct-src]");
      if (!a) return;
      const target = document.getElementById("ct-src-" + a.dataset.ctSrc);
      event.preventDefault();
      event.stopPropagation();
      // a view without a source list (practice, feedback): open the source itself, and never let
      // "#ct-src-…" reach the hash router of the course
      if (!target) {
        const source = sources[a.dataset.ctSrc];
        if (source) window.open(source.url, "_blank", "noopener");
        return;
      }
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" });
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      target.classList.remove("is-flash");
      void target.offsetWidth;
      target.classList.add("is-flash");
    },
    true
  );

  return {
    add: (more) => Object.assign(sources, more),
    sources,
    wrap,
    scan,
    ref,
    list,
    begin,
    used: () => used.slice(),
  };
})();
