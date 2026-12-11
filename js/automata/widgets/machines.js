/*
 * js/automata/widgets/machines.js: the machine widgets of the chapters.
 *
 *   AU.WIDGETS.fa({ machines, input })   run an automaton step by step (DFA or NFA)
 *        machines: [{ label, m }] or [{ label, grammar }] (a right-linear grammar)
 *   AU.WIDGETS.convert()                  grammar → automaton and automaton → grammar
 *   AU.WIDGETS.stack({ input })           a pushdown automaton checking brackets with a stack
 *   AU.WIDGETS.turing({ program })        a Turing machine: tape, head, rule table
 *
 * Every widget returns one element. Texts come from js/automata/text.js (AU.t).
 */
(function () {
  const { el, fill, t, L, rich } = AU;
  const W = (AU.WIDGETS = AU.WIDGETS || {});

  const button = (text, onClick, extra) => el("button", { type: "button", class: "btn btn-small" + (extra ? " " + extra : ""), text, on: { click: onClick } });
  const field = (id, label, input) => el("div", { class: "au-field" }, el("label", { attrs: { for: id }, text: label }), input);
  const setText = (node, text, cls) => {
    node.className = "au-status" + (cls ? " " + cls : "");
    fill(node, rich(text));
  };
  const toMachine = (x) => x.m || AU.FA.fromGrammar(AU.Grammar.parse(x.grammar));
  const plainText = (s) => s.replace(/`([^`]*)`/g, "‘$1’");
  const showSet = (set) => (set.size ? "{" + [...set].join(", ") + "}" : "∅");

  /* ---------- run a finite automaton ---------- */
  W.fa = function (opts) {
    const list = opts.machines.map((x) => ({ label: L(x.label), m: toMachine(x), input: x.input }));
    const box = el("div", { class: "au-widget au-fa" });
    const id = AU.uid("fa");
    const select = list.length > 1 ? el("select", { id: id + "-m" }, list.map((x, i) => el("option", { value: String(i), text: x.label }))) : null;
    const input = el("input", { type: "text", id: id + "-in", value: list[0].input || opts.input || "", autocomplete: "off", spellcheck: false, maxLength: 30 });
    const picture = el("div", { class: "au-graph-wrap" });
    const tape = el("p", { class: "au-tape-line", attrs: { "aria-hidden": "true" } });
    const status = el("p", { class: "au-status", attrs: { role: "status" } });
    let cur;
    let pic;
    let i;
    let chars;
    let trace;

    function load() {
      cur = list[select ? +select.value : 0];
      pic = AU.drawAutomaton(cur.m);
      fill(picture, pic.svg);
      reset();
    }
    function reset() {
      chars = Array.from(input.value);
      i = 0;
      trace = [new Set([cur.m.start])];
      draw(null);
    }
    function draw(edges) {
      const now = trace[trace.length - 1];
      pic.highlight(now, edges);
      fill(tape, chars.map((c, k) => el("span", { class: "au-cell" + (k < i ? " is-done" : k === i ? " is-next" : ""), text: c })),
        chars.length ? null : el("span", { class: "au-cell is-empty", text: "ε" }));
      const det = AU.FA.isDeterministic(cur.m);
      const where = det ? t("faIn", { state: [...now][0] || "–" }) : t("faInSet", { states: showSet(now) });
      if (now.size === 0) return setText(status, t("faStuck", { char: chars[i - 1], pos: i }), "is-no");
      if (i < chars.length) return setText(status, where + " " + t("faNext", { char: chars[i] }));
      const ok = [...now].some((s) => cur.m.finals.includes(s));
      setText(status, where + " " + (ok ? t("faAccept") : t("faReject")), ok ? "is-yes" : "is-no");
    }
    function step() {
      const now = trace[trace.length - 1];
      if (i >= chars.length || now.size === 0) return false;
      const c = chars[i];
      const next = AU.FA.next(cur.m, now, c);
      const used = cur.m.edges.filter((e) => e.sym === c && now.has(e.from));
      trace.push(next);
      i++;
      draw(used);
      return true;
    }
    input.addEventListener("input", reset);
    select && select.addEventListener("change", () => {
      if (list[+select.value].input != null) input.value = list[+select.value].input;
      load();
    });
    AU.append(box, [
      el("div", { class: "au-controls" },
        select ? field(id + "-m", t("machine"), select) : null,
        field(id + "-in", t("input"), input)),
      picture,
      el("div", { class: "au-controls" },
        button(t("step"), step),
        button(t("runAll"), () => { while (step()); }, "btn-outline"),
        button(t("reset"), reset, "btn-outline")),
      tape,
      status,
    ]);
    load();
    return box;
  };

  /* ---------- grammar ⇄ automaton ---------- */
  W.convert = function () {
    const box = el("div", { class: "au-widget au-convert" });
    const id = AU.uid("cv");

    // grammar → automaton
    const presets = AU.BANK.convert;
    const pick = el("select", { id: id + "-p" }, presets.map((p, k) => el("option", { value: String(k), text: plainText(L(p.desc)) })));
    const area = el("textarea", { id: id + "-g", rows: 4, spellcheck: false, value: presets[0].grammar });
    const out = el("div", { class: "au-convert-out" });
    function toAutomaton() {
      let g;
      let m;
      try {
        g = AU.Grammar.parse(area.value, { checkEnds: false });
        m = AU.FA.fromGrammar(g);
      } catch (e) {
        return fill(out, el("p", { class: "au-status is-no" }, rich(errorText(e))));
      }
      // every alternative of the grammar and what it becomes in the automaton
      const extra = m.states.find((s) => !g.rules[s]);
      const rows = [];
      for (const name of g.order) {
        const body = g.rules[name];
        for (const o of body.type === "alt" ? body.options : [body]) {
          const items = o.type === "seq" ? o.items : [o];
          if (items[0].type === "eps") rows.push([`${name} := ε`, t("cvFinal", { state: name })]);
          else if (items.length === 1) rows.push([`${name} := "${items[0].text}"`, `${name} –${items[0].text}→ ${extra}  ` + t("cvExtra", { state: extra })]);
          else rows.push([`${name} := "${items[0].text}" ${items[1].name}`, `${name} –${items[0].text}→ ${items[1].name}`]);
        }
      }
      fill(out,
        AU.drawAutomaton(m).svg,
        el("div", { class: "au-table-wrap" }, el("table", { class: "au-table au-cv-table" },
          el("thead", null, el("tr", null, el("th", { text: t("cvAlt") }), el("th", { text: t("cvBecomes") }))),
          el("tbody", null, rows.map(([a, b]) => el("tr", null, el("td", null, el("code", { text: a })), el("td", { text: b })))))),
        AU.FA.isDeterministic(m) ? null : el("p", { class: "au-small" }, rich(t("cvNfa"))));
    }
    pick.addEventListener("change", () => {
      area.value = presets[+pick.value].grammar;
      toAutomaton();
    });
    area.addEventListener("input", toAutomaton);

    // automaton → grammar
    const machines = AU.BANK.machines;
    const plain = (x) => AU.BANK.variant(x, () => 0.99).desc;
    const pick2 = el("select", { id: id + "-m" }, machines.map((x, k) => el("option", { value: String(k), text: plainText(L(plain(x))) })));
    const out2 = el("div", { class: "au-convert-out" });
    function toGrammar() {
      const v = AU.BANK.variant(machines[+pick2.value], () => 0.99);
      const dead = v.m.states.filter((s) => !AU.FA.trim(v.m).states.includes(s));
      fill(out2,
        AU.drawAutomaton(v.m).svg,
        AU.grammarCode(AU.FA.toGrammar(v.m)),
        dead.length ? el("p", { class: "au-small" }, rich(t("cvDead", { states: dead.join(", ") }))) : null);
    }
    pick2.addEventListener("change", toGrammar);

    AU.append(box, [
      el("h4", { class: "au-widget-title", text: t("cvToAutomaton") }),
      field(id + "-p", t("example"), pick),
      field(id + "-g", t("cvGrammar"), area),
      out,
      el("h4", { class: "au-widget-title", text: t("cvToGrammar") }),
      field(id + "-m", t("machine"), pick2),
      out2,
    ]);
    toAutomaton();
    toGrammar();
    return box;
  };

  /* ---------- a stack for brackets (pushdown automaton) ---------- */
  W.stack = function (opts) {
    const box = el("div", { class: "au-widget au-stack" });
    const id = AU.uid("st");
    const input = el("input", { type: "text", id, value: opts.input || "([]())", autocomplete: "off", spellcheck: false, maxLength: 24 });
    const tape = el("p", { class: "au-tape-line", attrs: { "aria-hidden": "true" } });
    const stackEl = el("ol", { class: "au-stack-list", attrs: { "aria-label": t("stack") } });
    const status = el("p", { class: "au-status", attrs: { role: "status" } });
    const pairs = { ")": "(", "]": "[" };
    let chars;
    let i;
    let stack;
    let done;
    function reset() {
      chars = Array.from(input.value).filter((c) => "()[]".includes(c));
      i = 0;
      stack = [];
      done = false;
      draw(t("stStart"));
    }
    function draw(msg, cls) {
      fill(tape, chars.map((c, k) => el("span", { class: "au-cell" + (k < i ? " is-done" : k === i ? " is-next" : ""), text: c })),
        chars.length ? null : el("span", { class: "au-cell is-empty", text: "ε" }));
      fill(stackEl, stack.length ? stack.slice().reverse().map((c, k) => el("li", { class: k === 0 ? "is-top" : null, text: c })) : el("li", { class: "is-empty", text: t("stEmpty") }));
      setText(status, msg, cls);
    }
    function step() {
      if (done) return false;
      if (i >= chars.length) {
        done = true;
        draw(stack.length ? t("stLeft", { n: stack.length }) : t("stOk"), stack.length ? "is-no" : "is-yes");
        return false;
      }
      const c = chars[i++];
      if (c === "(" || c === "[") {
        stack.push(c);
        draw(t("stPush", { c }));
      } else if (stack[stack.length - 1] === pairs[c]) {
        stack.pop();
        draw(t("stPop", { c, o: pairs[c] }));
      } else {
        done = true;
        draw(stack.length ? t("stWrong", { c, top: stack[stack.length - 1] }) : t("stNothing", { c }), "is-no");
      }
      return !done;
    }
    input.addEventListener("input", reset);
    AU.append(box, [
      el("div", { class: "au-controls" }, field(id, t("stInput"), input)),
      el("div", { class: "au-stack-row" }, el("div", null, el("p", { class: "au-small", text: t("input") }), tape), el("div", null, el("p", { class: "au-small", text: t("stack") }), stackEl)),
      el("div", { class: "au-controls" },
        button(t("step"), step),
        button(t("runAll"), () => { while (step()); }, "btn-outline"),
        button(t("reset"), reset, "btn-outline")),
      status,
    ]);
    reset();
    return box;
  };

  /* ---------- Turing machine ---------- */
  W.turing = function (opts) {
    const P = AU.Turing.PROGRAMS;
    const names = Object.keys(P);
    const box = el("div", { class: "au-widget au-turing" });
    const id = AU.uid("tm");
    const select = el("select", { id: id + "-p" }, names.map((n) => el("option", { value: n, text: t("tm_" + n) })));
    select.value = opts.program && P[opts.program] ? opts.program : names[0];
    const input = el("input", { type: "text", id: id + "-in", autocomplete: "off", spellcheck: false, maxLength: 16 });
    const about = el("p", { class: "au-small" });
    const tapeEl = el("div", { class: "au-tm-tape", attrs: { "aria-hidden": "true" } });
    const info = el("p", { class: "au-status", attrs: { role: "status" } });
    const table = el("div", { class: "au-table-wrap" });
    const runBtn = button(t("play"), () => (timer ? stop() : play()));
    let tm;
    let timer = null;
    const LIMIT = 5000;

    function load(keepInput) {
      const p = P[select.value];
      if (!keepInput) input.value = p.input;
      input.disabled = select.value === "beaver";
      fill(about, rich(t("tmAbout_" + select.value)));
      reset();
    }
    function reset() {
      stop();
      const p = P[select.value];
      const ok = p.inputs.test(input.value);
      input.classList.toggle("is-bad", !ok);
      tm = new AU.Turing(p, ok ? input.value : "");
      draw(ok ? null : t("tmBadInput"));
    }
    function draw(msg) {
      const c = tm.cells();
      const from = Math.min(c.from, tm.head) - 3;
      const to = Math.max(c.to, tm.head) + 3;
      const cells = [];
      for (let k = from; k <= to; k++) cells.push(el("span", { class: "au-tm-cell" + (k === tm.head ? " is-head" : "") + (c.get(k) === "_" ? " is-blank" : ""), text: c.get(k) === "_" ? "" : c.get(k) }));
      fill(tapeEl, cells);
      tapeEl.querySelector(".is-head")?.scrollIntoView?.({ block: "nearest", inline: "center" });
      // rule table, the rule that will be used now is marked
      const rows = [];
      for (const [state, row] of Object.entries(tm.p.rules)) {
        for (const [sym, [w, mv, next]] of Object.entries(row)) {
          const now = !tm.halted && state === tm.state && sym === tm.read();
          rows.push(el("tr", { class: now ? "is-now" : null },
            [state, sym, w, mv, next].map((x, k) => el("td", null, el("code", { text: k === 3 ? t("move" + x) : x })))));
        }
      }
      fill(table, el("table", { class: "au-table au-tm-table" },
        el("thead", null, el("tr", null, ["tmState", "tmRead", "tmWrite", "tmMove", "tmNext"].map((k) => el("th", { text: t(k) })))),
        el("tbody", null, rows)));
      let text = msg || t("tmNow", { state: tm.state, sym: tm.read() === "_" ? "␣" : tm.read(), steps: tm.steps });
      let cls = "";
      if (!msg && tm.halted) {
        const ones = [...tm.tape.values()].filter((x) => x === "1").length;
        text = t(tm.accepted() ? "tmAccepted" : "tmRejected", { state: tm.state, steps: tm.steps, out: tm.output() || "ε", ones });
        cls = tm.accepted() ? "is-yes" : "is-no";
      } else if (!msg && tm.steps >= LIMIT) {
        text = t("tmLimit", { steps: tm.steps });
        cls = "is-no";
      }
      setText(info, text, cls);
    }
    function step() {
      if (tm.halted || tm.steps >= LIMIT) return stop();
      tm.step();
      draw();
    }
    function play() {
      if (tm.halted) reset();
      runBtn.textContent = t("pause");
      timer = setInterval(step, 160);
    }
    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
      runBtn.textContent = t("play");
    }
    select.addEventListener("change", () => load(false));
    input.addEventListener("input", reset);
    AU.append(box, [
      el("div", { class: "au-controls" }, field(id + "-p", t("program"), select), field(id + "-in", t("input"), input)),
      about,
      tapeEl,
      el("div", { class: "au-controls" },
        button(t("step"), () => (stop(), step())),
        runBtn,
        button(t("toEnd"), () => {
          stop();
          tm.run(LIMIT - tm.steps);
          draw();
        }, "btn-outline"),
        button(t("reset"), reset, "btn-outline")),
      info,
      table,
    ]);
    load(false);
    return box;
  };

  /* error of a grammar in words */
  function errorText(e) {
    if (!(e instanceof AU.GrammarError)) return t("gErrHard");
    return t(e.key, Object.assign({ max: AU.Grammar.LIMITS.repeat }, e.vars));
  }
  AU.errorText = errorText;
})();
