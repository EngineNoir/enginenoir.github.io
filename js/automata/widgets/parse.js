/*
 * js/automata/widgets/parse.js: parsing widgets.
 *
 *   AU.WIDGETS.expr({ input })        lexer + recursive descent parser for sums: tokens, parse tree,
 *                                     syntax tree (AST) and the value
 *   AU.WIDGETS.ambiguity()            one sum, two parse trees with an ambiguous grammar
 *   AU.WIDGETS.tester({ grammar, inputs, lab })   try a grammar on strings (the grammar lab when lab)
 *   AU.WIDGETS.growth()               how fast n, n log n, n², 2ⁿ and n! grow
 *
 * The expression parser is written by hand (no eval): it is the example of chapter 4.
 */
(function () {
  const { el, fill, t, L, rich } = AU;
  const W = (AU.WIDGETS = AU.WIDGETS || {});
  const field = (id, label, input) => el("div", { class: "au-field" }, el("label", { attrs: { for: id }, text: label }), input);

  /* ---------- lexer and recursive descent parser ---------- */
  const EXPR_GRAMMAR = 'expr   := term (("+" | "-") term)*\nterm   := factor (("*" | "/") factor)*\nfactor := number | "(" expr ")"\nnumber := [0-9]+';

  function lex(src) {
    const tokens = [];
    let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (c === " ") {
        i++;
        continue;
      }
      if (/[0-9]/.test(c)) {
        let j = i;
        while (j < src.length && /[0-9]/.test(src[j])) j++;
        tokens.push({ type: "number", text: src.slice(i, j), pos: i });
        i = j;
        continue;
      }
      if ("+-*/()".includes(c)) {
        tokens.push({ type: c, text: c, pos: i });
        i++;
        continue;
      }
      throw { pos: i, key: "exBadChar", vars: { c } };
    }
    tokens.push({ type: "end", text: "", pos: src.length });
    return tokens;
  }

  function parse(tokens) {
    let p = 0;
    const peek = () => tokens[p];
    const expect = (type, key) => {
      if (peek().type !== type) throw { pos: peek().pos, key, vars: { got: peek().text || t("exEnd") } };
      return tokens[p++];
    };
    // each function returns [parse tree, syntax tree]
    function expr() {
      let [cst, ast] = term();
      const kids = [cst];
      while (peek().type === "+" || peek().type === "-") {
        const op = tokens[p++];
        const [c2, a2] = term();
        kids.push({ label: op.text, leaf: true }, c2);
        ast = { label: op.text, op: true, children: [ast, a2] };
      }
      return [{ label: "expr", children: kids }, ast];
    }
    function term() {
      let [cst, ast] = factor();
      const kids = [cst];
      while (peek().type === "*" || peek().type === "/") {
        const op = tokens[p++];
        const [c2, a2] = factor();
        kids.push({ label: op.text, leaf: true }, c2);
        ast = { label: op.text, op: true, children: [ast, a2] };
      }
      return [{ label: "term", children: kids }, ast];
    }
    function factor() {
      if (peek().type === "number") {
        const n = tokens[p++];
        return [{ label: "factor", children: [{ label: "number", children: [{ label: n.text, leaf: true }] }] }, { label: n.text, leaf: true, value: +n.text }];
      }
      if (peek().type === "(") {
        p++;
        const [c, a] = expr();
        expect(")", "exClose");
        return [{ label: "factor", children: [{ label: "(", leaf: true }, c, { label: ")", leaf: true }] }, a];
      }
      throw { pos: peek().pos, key: "exFactor", vars: { got: peek().text || t("exEnd") } };
    }
    const result = expr();
    if (peek().type !== "end") throw { pos: peek().pos, key: "exExtra", vars: { got: peek().text } };
    return result;
  }

  function evaluate(n) {
    if (!n.op) return n.value;
    const a = evaluate(n.children[0]);
    const b = evaluate(n.children[1]);
    if (n.label === "/" && b === 0) throw { key: "exZero" };
    return n.label === "+" ? a + b : n.label === "-" ? a - b : n.label === "*" ? a * b : a / b;
  }
  const show = (x) => (Number.isInteger(x) ? String(x) : String(+x.toFixed(4)));

  W.expr = function (opts) {
    const box = el("div", { class: "au-widget au-expr" });
    const id = AU.uid("ex");
    const input = el("input", { type: "text", id, value: opts.input || "2+3*4", autocomplete: "off", spellcheck: false, maxLength: 32 });
    const tabs = el("div", { class: "au-seg", attrs: { role: "group", "aria-label": t("exView") } });
    const out = el("div", { class: "au-expr-out" });
    let view = "cst";
    const viewBtn = (v) => el("button", { type: "button", class: "au-seg-btn", text: t(v === "cst" ? "exParseTree" : "exAst"), attrs: { "aria-pressed": String(view === v) }, on: { click: () => {
      view = v;
      tabs.querySelectorAll("button").forEach((b, k) => b.setAttribute("aria-pressed", String((k === 0) === (v === "cst"))));
      draw();
    } } });
    AU.append(tabs, [viewBtn("cst"), viewBtn("ast")]);
    function draw() {
      let tokens;
      let trees;
      try {
        tokens = lex(input.value);
        trees = parse(tokens);
      } catch (e) {
        const pos = e.pos == null ? 0 : e.pos;
        return fill(out,
          el("p", { class: "au-caret-line" }, el("code", { text: input.value.slice(0, pos) }), el("code", { class: "is-bad", text: input.value.slice(pos, pos + 1) || " " }), el("code", { class: "is-dim", text: input.value.slice(pos + 1) })),
          el("p", { class: "au-status is-no" }, rich(t(e.key, Object.assign({ pos: pos + 1 }, e.vars)))));
      }
      let value;
      try {
        value = show(evaluate(trees[1]));
      } catch (e) {
        value = t("exZero");
      }
      fill(out,
        el("p", { class: "au-small", text: t("exTokens") }),
        el("p", { class: "au-tokens" }, tokens.slice(0, -1).map((tk) => el("span", { class: "au-token" }, el("span", { class: "au-token-type", text: tk.type === "number" ? "number" : t("exOp") }), el("code", { text: tk.text })))),
        el("div", { class: "au-tree-wrap" }, AU.drawTree(trees[view === "cst" ? 0 : 1], { label: t(view === "cst" ? "exParseTree" : "exAst") })),
        el("p", { class: "au-status is-yes" }, rich(t("exValue", { value }))));
    }
    input.addEventListener("input", draw);
    AU.append(box, [
      el("p", { class: "au-small", text: t("exGrammar") }),
      AU.grammarCode(EXPR_GRAMMAR),
      el("div", { class: "au-controls" }, field(id, t("exInput"), input), tabs),
      out,
    ]);
    draw();
    return box;
  };

  W.ambiguity = function () {
    const leaf = (x) => ({ label: x, leaf: true });
    const E = (...children) => ({ label: "E", children });
    const n = (x) => E(leaf(x));
    const one = E(n("2"), leaf("+"), E(n("3"), leaf("*"), n("4")));
    const two = E(E(n("2"), leaf("+"), n("3")), leaf("*"), n("4"));
    return el("div", { class: "au-widget au-ambiguity" },
      AU.grammarCode('E := E "+" E | E "*" E | number'),
      el("div", { class: "au-two" },
        el("figure", null, el("div", { class: "au-tree-wrap" }, AU.drawTree(one, { label: t("amOne") })), el("figcaption", null, rich(t("amOne")))),
        el("figure", null, el("div", { class: "au-tree-wrap" }, AU.drawTree(two, { label: t("amTwo") })), el("figcaption", null, rich(t("amTwo"))))));
  };

  /* ---------- try a grammar ---------- */
  function explain(r, input) {
    if (r.ok) return t("teYes");
    const list = r.expected.map((x) => (typeof x === "string" ? x : AU.Grammar.describeTerminal(x)));
    const exp = list.length ? list.join(t("or")) : null;
    if (r.end) return exp ? t("teShort", { exp }) : t("teNo");
    if (!exp) return t("teLong", { pos: r.pos });
    return t("teBad", { pos: r.pos + 1, c: AU.showString(r.char), exp });
  }
  AU.explainReject = explain;

  W.tester = function (opts) {
    opts = opts || {};
    const box = el("div", { class: "au-widget au-tester" + (opts.lab ? " is-lab" : "") });
    const id = AU.uid("te");
    const bank = AU.BANK.grammars.map((g) => AU.Q.localize(g, AU.lang));
    const presets = opts.lab ? bank : null;
    const pick = presets ? el("select", { id: id + "-p" }, el("option", { value: "", text: t("teChoose") }), presets.map((g, k) => el("option", { value: String(k), text: g.target }))) : null;
    const area = el("textarea", { id: id + "-g", rows: opts.lab ? 7 : 3, spellcheck: false, value: L(opts.grammar) || bank[0].full });
    const start = el("select", { id: id + "-s" });
    const input = el("input", { type: "text", id: id + "-in", autocomplete: "off", spellcheck: false, maxLength: AU.Grammar.LIMITS.input, value: (opts.inputs && opts.inputs[0]) || "" });
    const gStatus = el("p", { class: "au-status", attrs: { role: "status" } });
    const result = el("div", { class: "au-tester-result", attrs: { "aria-live": "polite" } });
    const examples = el("div", { class: "au-examples" });
    let grammar = null;

    function readGrammar() {
      try {
        grammar = AU.Grammar.parse(area.value);
        const keep = start.value;
        fill(start, grammar.order.map((n) => el("option", { value: n, text: n })));
        if (grammar.rules[keep]) start.value = keep;
        fill(gStatus);
        gStatus.className = "au-status";
      } catch (e) {
        grammar = null;
        fill(start);
        setStatus(gStatus, AU.errorText(e), "is-no");
      }
      fill(examples);
      check();
    }
    function setStatus(node, text, cls) {
      node.className = "au-status" + (cls ? " " + cls : "");
      fill(node, rich(text));
    }
    function check() {
      fill(result);
      if (!grammar) return;
      const s = input.value;
      let r;
      try {
        r = grammar.accepts(s, start.value);
      } catch (e) {
        return AU.append(result, el("p", { class: "au-status is-no" }, rich(AU.errorText(e))));
      }
      const chars = Array.from(s);
      const pos = r.ok ? chars.length : r.end ? chars.length : r.pos;
      AU.append(result, [
        el("p", { class: "au-caret-line", attrs: { "aria-hidden": "true" } },
          el("code", { class: r.ok ? "is-good" : null, text: AU.showString(chars.slice(0, pos).join("")) || (chars.length ? "" : "ε") }),
          !r.ok && !r.end ? el("code", { class: "is-bad", text: AU.showString(chars[pos]) }) : null,
          !r.ok && !r.end ? el("code", { class: "is-dim", text: AU.showString(chars.slice(pos + 1).join("")) }) : null,
          !r.ok && r.end ? el("code", { class: "is-bad", text: "…" }) : null),
        el("p", { class: "au-status " + (r.ok ? "is-yes" : "is-no") }, rich(explain(r, s))),
      ]);
    }
    function generate() {
      if (!grammar) return;
      let list;
      try {
        list = grammar.samples(8, Math.random, start.value);
      } catch (e) {
        return fill(examples, el("p", { class: "au-status is-no" }, rich(AU.errorText(e))));
      }
      fill(examples,
        el("p", { class: "au-small", text: t("teExamples") }),
        el("div", { class: "au-chips" }, list.sort((a, b) => a.length - b.length).map((s) => el("button", { type: "button", class: "au-chip", text: AU.showString(s), on: { click: () => {
          input.value = s;
          check();
        } } }))));
    }
    area.addEventListener("input", readGrammar);
    start.addEventListener("change", () => (fill(examples), check()));
    input.addEventListener("input", check);
    pick && pick.addEventListener("change", () => {
      if (pick.value === "") return;
      const g = presets[+pick.value];
      area.value = g.full;
      input.value = g.pos[0] || "";
      readGrammar();
    });
    AU.append(box, [
      pick ? el("div", { class: "au-controls" }, field(id + "-p", t("example"), pick)) : null,
      field(id + "-g", t("teGrammar"), area),
      gStatus,
      el("div", { class: "au-controls" }, field(id + "-s", t("teStart"), start), field(id + "-in", t("teInput"), input)),
      opts.inputs ? el("div", { class: "au-chips" }, el("span", { class: "au-small", text: t("teTry") + " " }), opts.inputs.map((s) => el("button", { type: "button", class: "au-chip", text: AU.showString(s), on: { click: () => {
        input.value = s;
        check();
      } } }))) : null,
      result,
      el("div", { class: "au-controls" }, el("button", { type: "button", class: "btn btn-small btn-outline", text: t("teGenerate"), on: { click: generate } })),
      examples,
    ]);
    readGrammar();
    return box;
  };

  /* ---------- growth of running times ---------- */
  W.growth = function () {
    const box = el("div", { class: "au-widget au-growth" });
    const id = AU.uid("gr");
    const range = el("input", { type: "range", id, min: "1", max: "100", value: "20" });
    const label = el("output", { attrs: { for: id } });
    const out = el("div", { class: "au-table-wrap" });
    const LOG2 = Math.log10(2);
    const logFact = (n) => {
      let s = 0;
      for (let k = 2; k <= n; k++) s += Math.log10(k);
      return s;
    };
    const rows = [
      ["O(1)", () => 0, "grConst"],
      ["O(log n)", (n) => Math.log10(Math.max(1, Math.log2(n))), "grLog"],
      ["O(n)", (n) => Math.log10(n), "grLin"],
      ["O(n log n)", (n) => Math.log10(Math.max(1, n * Math.log2(n))), "grNlogn"],
      ["O(n²)", (n) => 2 * Math.log10(n), "grSquare"],
      ["O(n³)", (n) => 3 * Math.log10(n), "grCube"],
      ["O(2ⁿ)", (n) => n * LOG2, "grExp"],
      ["O(n!)", logFact, "grFact"],
    ];
    const big = (lg) => {
      if (lg < 6) return Math.round(10 ** lg).toLocaleString(AU.lang);
      const e = Math.floor(lg);
      return `${(10 ** (lg - e)).toFixed(1).replace(".", AU.lang === "nl" ? "," : ".")} × 10^${e}`;
    };
    // time at a billion (10^9) simple steps per second
    const YEAR = Math.log10(86400 * 365.25);
    const time = (lg) => {
      const sec = lg - 9;
      if (sec < -6) return t("grInstant");
      if (sec < 0) return t("grMs", { n: big(sec + 3) });
      if (sec < Math.log10(3600)) return t("grS", { n: big(sec) });
      if (sec < YEAR) return t("grH", { n: big(sec - Math.log10(3600)) });
      const years = sec - YEAR;
      return t(years > 10.14 ? "grUniverse" : "grY", { n: big(years) }); // the universe: about 1.4 × 10^10 years
    };
    function draw() {
      const n = +range.value;
      label.textContent = "n = " + n;
      fill(out, el("table", { class: "au-table au-growth-table" },
        el("thead", null, el("tr", null, el("th", { text: t("grClass") }), el("th", { text: t("grExample") }), el("th", { text: t("grSteps") }), el("th", { text: t("grTime") }))),
        el("tbody", null, rows.map(([name, f, key]) => {
          const lg = f(n);
          return el("tr", { class: lg > 15 ? "is-slow" : null }, el("td", null, el("code", { text: name })), el("td", { text: t(key) }), el("td", { class: "au-num", text: big(lg) }), el("td", { text: time(lg) }));
        }))));
    }
    range.addEventListener("input", draw);
    AU.append(box, [el("div", { class: "au-controls au-range" }, el("label", { attrs: { for: id }, text: t("grN") }), range, label), out, el("p", { class: "au-small", text: t("grNote") })]);
    draw();
    return box;
  };
})();
