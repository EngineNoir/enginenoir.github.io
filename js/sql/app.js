/*
 * js/sql/app.js: draws the SQL murder mysteries from the address (hash routing):
 *
 *   #/                 start: how it works, importing the data, what a relational database is
 *   #/guide            the SQL guide; #/guide/<section> jumps to a section
 *   #/case1, #/case2   a case: story, downloads, steps with answer checks and hints;
 *                      #/case1/step-3 jumps to a step
 *   #/feedback         what went well and what to read again (feedback.js)
 *
 * Pages are in js/sql/content/ (SQ.PAGES.home, SQ.PAGES.guide, SQ.CASES.case1 …).
 * All texts are { en, nl }. Block types (one key says which):
 *   { h: text, id }                 a section heading (id: anchor for #/guide/<id>)
 *   { h3: text }                    a smaller heading
 *   { p: text }                     a paragraph (markup: see SQ.rich in core.js)
 *   { list: [text, ...], ordered }  a list
 *   { note: text | [text], kind }   a box; kind: key | careful | tip
 *   { sql: "query", result: { head, rows, note }, caption }   an example query and its result
 *   { table: { head: [...], rows: [[...]] } }                  a plain table
 *   { downloads: caseId, about: { tableName: text } }           the CSV files of a case
 *   { relations: [["table.column", "table.column"], ...] }     foreign keys of a case
 *   { steps: caseId }               the steps of a case (from SQ.CASES[caseId].steps)
 */
(function () {
  const { el, fill, rich, t, L } = SQ;
  const view = document.getElementById("sq-view");
  const nav = document.getElementById("sq-nav");
  const CASE_IDS = Object.keys(SQ.CASES);

  /* ---------- menu ---------- */
  function buildNav(route) {
    const item = (href, label, extra) =>
      el("li", null, el("a", { href, attrs: { "aria-current": route === href.slice(2).split("/")[0] ? "page" : null } }, label, extra));
    fill(nav, el("ul", null,
      item("#/", t("navHome")),
      item("#/guide", t("navGuide")),
      CASE_IDS.map((id, i) => {
        const c = SQ.CASES[id];
        const p = SQ.progress.get(id);
        const done = p.solved.length;
        return item("#/" + id, t("navCase", { n: i + 1 }), el("span", { class: "sq-nav-count", text: ` ${done}/${c.steps.length}` }));
      }),
      item("#/feedback", t("navFeedback")),
    ));
  }

  /* ---------- blocks ---------- */
  function block(b, ctx) {
    if (b.h) return el("h2", { class: "sq-h2", attrs: { id: "sec-" + (b.id || SQ.slug(b.h)), tabindex: "-1" } }, rich(b.h));
    if (b.h3) return el("h3", { class: "sq-h3" }, rich(b.h3));
    if (b.p) return el("p", null, rich(b.p));
    if (b.list) return el(b.ordered ? "ol" : "ul", { class: "sq-list" }, L(b.list).map((x) => el("li", null, rich(x))));
    if (b.note) {
      const kind = b.kind || "key";
      return el("aside", { class: "sq-note is-" + kind },
        el("p", { class: "sq-note-title", text: b.title ? L(b.title) : t(kind) }),
        [].concat(b.note).map((x) => el("p", null, rich(x))));
    }
    if (b.sql) {
      return el("figure", { class: "sq-example" },
        b.caption ? el("figcaption", null, rich(b.caption)) : null,
        SQ.sql(L(b.sql)),
        b.result ? SQ.result({ head: L(b.result.head), rows: L(b.result.rows), note: b.result.note }) : null);
    }
    if (b.table) {
      return el("div", { class: "sq-result-wrap" }, el("table", { class: "sq-table" },
        el("thead", null, el("tr", null, L(b.table.head).map((h) => el("th", null, rich(h))))),
        el("tbody", null, L(b.table.rows).map((r) => el("tr", null, r.map((c) => el("td", null, rich(c))))))));
    }
    if (b.downloads) return downloads(b.downloads, b.about || {});
    if (b.relations) return relations(b.relations);
    if (b.steps) return steps(b.steps, ctx);
    return null;
  }

  function kb(bytes) {
    return bytes > 1e6 ? (bytes / 1e6).toFixed(1) + " MB" : Math.max(1, Math.round(bytes / 1e3)) + " kB";
  }

  function downloads(caseId, about) {
    const files = SQ.DATA[caseId][SQ.lang];
    return el("div", { class: "sq-downloads" }, files.map((f) => el("article", { class: "sq-file" },
      el("div", { class: "sq-file-head" },
        el("h3", null, el("code", { text: f.table })),
        el("a", { class: "btn btn-small", href: `data/${SQ.lang}/${caseId}/${f.file}`, attrs: { download: f.file } }, `${t("download")} ${f.file}`),
      ),
      el("p", { class: "sq-file-meta", text: `${f.rows.toLocaleString(SQ.lang)} ${t("rows")} · ${kb(f.bytes)}` }),
      about[f.table] ? el("p", null, rich(about[f.table])) : null,
      el("p", { class: "sq-file-cols" }, el("span", { text: t("columns") + ": " }), f.columns.map((c, i) => [i ? ", " : "", el("code", { text: c })])),
    )));
  }

  function relations(list) {
    return el("div", { class: "sq-result-wrap" }, el("table", { class: "sq-table sq-relations" },
      el("thead", null, el("tr", null, el("th", { text: t("column") }), el("th", null), el("th", { text: t("refersTo") }))),
      el("tbody", null, L(list).map(([a, b]) => el("tr", null, el("td", null, el("code", { text: a })), el("td", { text: "→", attrs: { "aria-hidden": "true" } }), el("td", null, el("code", { text: b })))))));
  }

  /* ---------- steps with answer checks ---------- */
  function steps(caseId, ctx) {
    const box = el("div", { class: "sq-steps" });
    const c = SQ.CASES[caseId];
    const draw = (focusStep) => {
      const p = SQ.progress.get(caseId);
      const done = (n) => p.solved.includes(n) || p.skipped.includes(n);
      fill(box, c.steps.map((s, i) => step(caseId, s, i + 1, p, i === 0 || done(i), draw)));
      if (c.steps.every((s, i) => p.solved.includes(i + 1)) && c.epilogue) {
        box.append(el("section", { class: "sq-epilogue" }, el("h2", { text: t("epilogue") }), [].concat(c.epilogue).map((x) => el("p", null, rich(x)))));
      }
      buildNav(ctx.route);
      if (focusStep) box.querySelector(`#step-${focusStep} input, #step-${focusStep} h3`)?.focus();
    };
    draw();
    return box;
  }

  function step(caseId, s, n, p, open, redraw) {
    const solved = p.solved.includes(n);
    const skipped = !solved && p.skipped.includes(n);
    const card = el("section", { class: "sq-step" + (solved ? " is-solved" : skipped ? " is-skipped" : open ? "" : " is-locked"), attrs: { id: "step-" + n, "aria-labelledby": `step-${n}-title` } });
    card.append(el("header", { class: "sq-step-head" },
      el("p", { class: "sq-step-num", text: t("step", { n }) }),
      el("h3", { attrs: { id: `step-${n}-title`, tabindex: "-1" } }, rich(s.title)),
      solved || skipped ? el("span", { class: "sq-badge", text: solved ? "✓ " + t("solved") : t("skipped") }) : null,
      s.sql ? el("p", { class: "sq-chips" }, el("span", { text: t("sqlNeeded") + ": " }), s.sql.map((x) => el("a", { class: "sq-chip", href: "#/guide/" + x[0], text: x[1] }))) : null,
    ));
    if (!open) {
      card.append(el("p", { class: "sq-locked", text: t("locked", { n: n - 1 }) }));
      return card;
    }
    SQ.append(card, [].concat(s.text).map((x) => el("p", null, rich(x))));
    card.append(el("p", { class: "sq-task" }, rich(s.task)));

    // answer form
    const input = el("input", { type: "text", id: `answer-${n}`, autocomplete: "off", spellcheck: false, attrs: { "aria-describedby": `feedback-${n}` } });
    const feedback = el("p", { class: "sq-feedback", id: `feedback-${n}`, attrs: { role: "status" } });
    const button = el("button", { type: "submit", class: "btn btn-small", text: t("check") });
    const form = el("form", { class: "sq-answer", attrs: { novalidate: true } },
      el("label", { attrs: { for: `answer-${n}` }, text: (s.format ? L(s.format) : t("yourAnswer")) }),
      el("div", { class: "sq-answer-row" }, input, button),
      feedback);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!SQ.canCheck()) return (feedback.textContent = t("noCrypto"));
      if (!SQ.normalise(input.value)) return (feedback.textContent = t("empty"));
      button.disabled = true;
      feedback.className = "sq-feedback";
      feedback.textContent = t("checking");
      let ok = false;
      try {
        ok = await SQ.checkAnswer(caseId, n, input.value);
      } catch (err) {
        feedback.textContent = t("noCrypto");
        button.disabled = false;
        return;
      }
      button.disabled = false;
      SQ.note(caseId, n, ok);
      if (!ok) {
        feedback.className = "sq-feedback is-wrong";
        feedback.textContent = t("wrong");
        return;
      }
      SQ.progress.update(caseId, (q) => {
        if (!q.solved.includes(n)) q.solved.push(n);
        q.skipped = q.skipped.filter((x) => x !== n);
      });
      const total = SQ.CASES[caseId].steps.length;
      redraw(n < total ? n + 1 : null);
      const fb = document.getElementById(`feedback-${n}`);
      if (fb) {
        fb.className = "sq-feedback is-right";
        fb.textContent = n < total ? t("correct") : t("correctLast");
      }
    });
    if (!solved) card.append(form);

    // hints
    const shown = solved ? s.hints.length : p.hints[n] || 0;
    if (!solved) {
      const hints = el("div", { class: "sq-hints" });
      s.hints.slice(0, shown).forEach((h, i) => hints.append(el("div", { class: "sq-hint" },
        el("p", { class: "sq-hint-title", text: t("hint", { n: i + 1 }) }),
        [].concat(L(h)).filter(Boolean).map((x) => (x.startsWith("SQL:") ? SQ.sql(x.slice(4).trim()) : el("p", null, rich(x)))))));
      const actions = el("div", { class: "sq-hint-actions" });
      if (shown < s.hints.length) {
        actions.append(el("button", { type: "button", class: "btn btn-small btn-outline", text: t("showHint", { n: shown + 1 }), on: { click: () => {
          SQ.noteHelp(caseId, n);
          SQ.progress.update(caseId, (q) => (q.hints[n] = shown + 1));
          redraw();
          document.querySelector(`#step-${n} .sq-hint:last-of-type`)?.scrollIntoView({ block: "nearest" });
        } } }));
      } else if (!skipped && n < SQ.CASES[caseId].steps.length) {
        actions.append(el("button", { type: "button", class: "btn btn-small btn-outline", text: t("skip"), on: { click: () => {
          SQ.noteHelp(caseId, n);
          SQ.progress.update(caseId, (q) => q.skipped.includes(n) || q.skipped.push(n));
          redraw(n + 1);
        } } }));
      }
      hints.append(actions);
      card.append(hints);
    }
    if (solved || skipped) {
      if (skipped) card.append(el("p", { class: "sq-skipnote", text: t("skipNote") }));
      if (s.after) card.append(el("div", { class: "sq-after" }, [].concat(s.after).map((x) => el("p", null, rich(x)))));
    }
    return card;
  }

  /* ---------- pages ---------- */
  function page(route, section) {
    const ctx = { route };
    let content;
    if (route === "") content = SQ.PAGES.home;
    else if (route === "guide") content = SQ.PAGES.guide;
    else if (SQ.CASES[route]) content = SQ.CASES[route];
    if (!content) {
      fill(view, el("p", { text: t("notFound") }));
      return;
    }
    Cite.begin(); // number the sources of this page from 1
    const head = el("header", { class: "sq-page-head" },
      content.label ? el("p", { class: "label", text: L(content.label) }) : null,
      el("h1", { attrs: { tabindex: "-1" } }, rich(content.title)),
      content.lead ? el("p", { class: "sq-lead" }, rich(content.lead)) : null);
    const toc = content.toc
      ? el("nav", { class: "sq-toc", attrs: { "aria-label": t("inThisGuide") } },
          el("p", { class: "sq-toc-title", text: t("inThisGuide") }),
          el("ol", null, content.blocks.filter((b) => b.h).map((b) => el("li", null, el("a", { href: "#/guide/" + (b.id || SQ.slug(b.h)) }, rich(b.h))))))
      : null;
    const body = el("div", { class: "sq-body" }, content.blocks.map((b) => block(b, ctx)));
    const foot = SQ.CASES[route]
      ? el("p", { class: "sq-reset" }, el("button", { type: "button", class: "btn btn-small btn-outline", text: t("resetCase"), on: { click: () => {
          if (confirm(t("resetConfirm"))) {
            SQ.progress.reset(route);
            render();
          }
        } } }))
      : null;
    fill(view, head, toc, body, foot, Cite.list());
    document.title = `${String(L(content.title)).replace(/[*`]/g, "")} · ${document.body.dataset.site}`;
    if (section) {
      const target = document.getElementById("sec-" + section) || (/^step-\d+$/.test(section) && document.getElementById(section));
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
    const quit = () => (stop = true);
    ["wheel", "touchstart", "keydown", "mousedown"].forEach((ev) => window.addEventListener(ev, quit, { once: true, passive: true }));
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
    const route = parts[0] || "";
    buildNav(route);
    if (route === "feedback") SQ.feedbackPage(view, render);
    else page(route, parts[1]);
    // the language switch keeps you on the same page
    document.querySelectorAll("a[data-keep-hash]").forEach((x) => (x.href = x.getAttribute("href").split("#")[0] + location.hash));
  }

  // saving and loading progress, under the menu
  nav.after(Progress.bar(SQ.record, { feedbackHref: "#/feedback", onLoad: render, row: true }));
  window.addEventListener("hashchange", render);
  render();
})();
