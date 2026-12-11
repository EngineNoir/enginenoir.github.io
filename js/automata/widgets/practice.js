/*
 * js/automata/widgets/practice.js: the practice page (#/practice). Draws the questions that
 * js/automata/questions.js makes up:
 *
 *   valid    which strings does this grammar accept? (tick all)
 *   write    write a grammar for a format (checked by testing many strings)
 *   dfa      which strings does this automaton accept? (tick all)
 *   convert  which grammar belongs to this automaton, or which automaton to this grammar?
 *
 * The score (right the first time / questions) is kept in localStorage under "au-score-v1".
 */
(function () {
  const { el, fill, t, L, rich } = AU;
  const W = (AU.WIDGETS = AU.WIDGETS || {});
  const KINDS = ["mixed", "valid", "write", "dfa", "convert"];
  const KEY = "au-score-v1";

  const score = {
    get() {
      try {
        const s = JSON.parse(localStorage.getItem(KEY));
        if (s && Number.isInteger(s.right) && Number.isInteger(s.total)) return s;
      } catch (e) { /* no storage */ }
      return { right: 0, total: 0 };
    },
    add(ok) {
      const s = score.get();
      s.total++;
      if (ok) s.right++;
      try {
        localStorage.setItem(KEY, JSON.stringify(s));
      } catch (e) { /* no storage */ }
    },
    reset() {
      try {
        localStorage.removeItem(KEY);
      } catch (e) { /* no storage */ }
    },
  };

  W.practice = function (opts) {
    let kind = KINDS.includes(opts.kind) ? opts.kind : "mixed";
    let level = 0;
    const box = el("div", { class: "au-practice" });
    const kindBar = el("div", { class: "au-seg", attrs: { role: "group", "aria-label": t("prKind") } });
    const levelSel = el("select", { id: "au-level" }, [0, 1, 2, 3].map((n) => el("option", { value: String(n), text: t("level" + n) })));
    const scoreEl = el("p", { class: "au-score", attrs: { "aria-live": "polite" } });
    const card = el("section", { class: "au-q", attrs: { "aria-live": "off" } });

    KINDS.forEach((k) => kindBar.append(el("button", { type: "button", class: "au-seg-btn", text: t("pr_" + k), attrs: { "aria-pressed": String(k === kind) }, on: { click: () => {
      kind = k;
      kindBar.querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-pressed", String(KINDS[i] === k)));
      history.replaceState(null, "", "#/practice/" + k);
      AU.keepHash();
      next();
    } } })));
    levelSel.addEventListener("change", () => {
      level = +levelSel.value;
      next();
    });

    function showScore() {
      const s = score.get();
      fill(scoreEl, t("prScore", { right: s.right, total: s.total }), " ",
        s.total ? el("button", { type: "button", class: "au-link-btn", text: t("prResetScore"), on: { click: () => {
          score.reset();
          showScore();
        } } }) : null);
    }

    function next() {
      const k = kind === "mixed" ? AU.pick(["valid", "valid", "write", "write", "dfa", "convert"]) : kind;
      let q;
      for (let tries = 0; !q && tries < 5; tries++) {
        try {
          q = AU.Q[k](Math.random, { level, lang: AU.lang });
        } catch (e) {
          q = null;
        }
      }
      fill(card);
      if (!q) return AU.append(card, el("p", { text: t("prError") }));
      const view = { valid: drawValid, write: drawWrite, dfa: drawDfa, convert: drawConvert }[k](q);
      AU.append(card, [view, el("div", { class: "au-controls au-q-next" }, el("button", { type: "button", class: "btn btn-small btn-outline", text: t("prNext"), on: { click: () => {
        next();
        card.querySelector("h2")?.focus();
      } } }))]);
    }

    /* tick-all questions (valid, dfa) */
    function tickAll(q, title, intro, explainOption, after) {
      const name = AU.uid("q");
      const items = q.options.map((o, k) => {
        const id = `${name}-${k}`;
        const cb = el("input", { type: "checkbox", id });
        const fb = el("span", { class: "au-opt-fb" });
        const row = el("li", { class: "au-opt" }, cb, el("label", { attrs: { for: id } }, el("code", { text: AU.showString(o.s) })), fb);
        return { o, cb, fb, row };
      });
      const result = el("p", { class: "au-status", attrs: { role: "status" } });
      const extra = el("div");
      const check = el("button", { type: "button", class: "btn btn-small", text: t("check"), on: { click: () => {
        let right = 0;
        for (const it of items) {
          const good = it.cb.checked === it.o.ok;
          if (good) right++;
          it.cb.disabled = true;
          it.row.classList.add(good ? "is-right" : "is-wrong");
          fill(it.fb, el("span", { class: "au-mark", text: good ? "✓" : "✗" }), " ", rich(explainOption(it.o)));
        }
        const all = right === items.length;
        score.add(all);
        showScore();
        result.className = "au-status " + (all ? "is-yes" : "is-no");
        fill(result, rich(all ? t("prAllRight") : t("prSomeWrong", { right, total: items.length })));
        if (after) fill(extra, after());
        check.disabled = true;
      } } });
      return el("div", null,
        el("h2", { class: "au-q-title", attrs: { tabindex: "-1" } }, rich(title)),
        intro,
        el("p", { class: "au-small", text: t("prTickAll") }),
        el("ul", { class: "au-opts" }, items.map((x) => x.row)),
        el("div", { class: "au-controls" }, check),
        result,
        extra);
    }

    function drawValid(q) {
      return tickAll(q, t("qValidTitle", { start: q.start }), AU.grammarCode(q.grammar),
        (o) => (o.ok ? t("qAccepted") : AU.explainReject(Object.assign({ ok: false }, o.why), o.s)));
    }

    function drawDfa(q) {
      const trace = (o) => {
        const states = o.trace.map((set) => [...set][0]);
        const chars = Array.from(o.s);
        let path = states[0];
        for (let i = 0; i < chars.length && states[i + 1]; i++) path += ` –${chars[i]}→ ${states[i + 1]}`;
        if (o.trace[o.trace.length - 1].size === 0) return path + " " + t("qStuck", { c: chars[o.trace.length - 2] });
        const end = states[states.length - 1];
        return path + " " + (o.ok ? t("qEndFinal", { s: end }) : t("qEndNot", { s: end }));
      };
      return tickAll(q, t("qDfaTitle"), el("div", { class: "au-graph-wrap" }, AU.drawAutomaton(q.machine).svg), trace,
        () => el("p", { class: "au-small" }, rich(t("qDfaLang", { desc: L(q.desc) }))));
    }

    function drawWrite(q) {
      const it = q.item;
      const id = AU.uid("w");
      const area = el("textarea", { id, rows: 3, spellcheck: false, value: it.target + " := ", attrs: { "aria-describedby": id + "-fb" } });
      const fb = el("p", { class: "au-status", id: id + "-fb", attrs: { role: "status" } });
      const answer = el("div");
      let first = true;
      const check = el("button", { type: "button", class: "btn btn-small", text: t("check"), on: { click: () => {
        let r;
        try {
          r = q.check(area.value);
        } catch (e) {
          fb.className = "au-status is-no";
          return fill(fb, rich(AU.errorText(e)));
        }
        if (first) {
          score.add(r.ok);
          showScore();
          first = false;
        }
        fb.className = "au-status " + (r.ok ? "is-yes" : "is-no");
        if (r.ok) fill(fb, rich(t("qWriteOk", { n: r.tested })));
        else fill(fb, rich(t(r.kind === "rejectsValid" ? "qWriteMissing" : "qWriteExtra", { s: AU.showString(r.example), name: it.target })));
      } } });
      const show = el("button", { type: "button", class: "btn btn-small btn-outline", text: t("qShowAnswer"), on: { click: () => {
        if (first) {
          score.add(false);
          showScore();
          first = false;
        }
        fill(answer, el("p", { class: "au-small", text: t("qOneAnswer") }), AU.grammarCode(q.answer));
        show.disabled = true;
      } } });
      return el("div", null,
        el("h2", { class: "au-q-title", attrs: { tabindex: "-1" } }, rich(t("qWriteTitle", { name: it.target }))),
        el("p", null, rich(L(it.desc))),
        it.given ? el("div", null, el("p", { class: "au-small", text: t("qGiven") }), AU.grammarCode(it.given)) : null,
        el("div", { class: "au-field" }, el("label", { attrs: { for: id }, text: t("qYourGrammar") }), area),
        el("p", { class: "au-small" }, rich(t("qWriteHelp"))),
        el("div", { class: "au-controls" }, check, show),
        fb,
        answer);
    }

    function drawConvert(q) {
      const name = AU.uid("c");
      const toGrammar = q.direction === "toGrammar";
      const result = el("p", { class: "au-status", attrs: { role: "status" } });
      const rows = q.options.map((o, k) => {
        const id = `${name}-${k}`;
        const radio = el("input", { type: "radio", name, id, value: String(k) });
        const body = toGrammar ? AU.grammarCode(o.grammar) : el("div", { class: "au-graph-wrap" }, AU.drawAutomaton(o.m).svg);
        return { o, radio, row: el("li", { class: "au-opt au-opt-block" }, radio, el("label", { attrs: { for: id } }, el("span", { class: "au-opt-letter", text: "ABCD"[k] }), body)) };
      });
      const check = el("button", { type: "button", class: "btn btn-small", text: t("check"), on: { click: () => {
        const chosen = rows.find((r) => r.radio.checked);
        if (!chosen) {
          result.className = "au-status is-no";
          return fill(result, t("qPickOne"));
        }
        const ok = chosen.o.ok;
        score.add(ok);
        showScore();
        rows.forEach((r) => {
          r.radio.disabled = true;
          if (r.o.ok) r.row.classList.add("is-right");
          else if (r === chosen) r.row.classList.add("is-wrong");
        });
        const right = "ABCD"[rows.findIndex((r) => r.o.ok)];
        result.className = "au-status " + (ok ? "is-yes" : "is-no");
        fill(result, rich(ok ? t("qConvOk") : t("qConvNo", { right })));
        check.disabled = true;
      } } });
      return el("div", null,
        el("h2", { class: "au-q-title", attrs: { tabindex: "-1" } }, rich(t(toGrammar ? "qToGrammar" : "qToAutomaton"))),
        toGrammar ? el("div", { class: "au-graph-wrap" }, AU.drawAutomaton(q.machine).svg) : AU.grammarCode(q.grammar),
        el("ol", { class: "au-opts au-opts-block" }, rows.map((r) => r.row)),
        el("div", { class: "au-controls" }, check),
        result,
        el("p", { class: "au-small" }, rich(t("qConvHelp"))));
    }

    AU.append(box, [
      el("div", { class: "au-practice-bar" }, kindBar,
        el("div", { class: "au-field au-field-inline" }, el("label", { attrs: { for: "au-level" }, text: t("level") }), levelSel)),
      scoreEl,
      card,
    ]);
    showScore();
    next();
    return box;
  };
})();
