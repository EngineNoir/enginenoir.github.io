/*
 * js/automata/automaton.js: finite automata (DFA and NFA) and the conversions to and from
 * right-linear grammars. Pure functions, also usable in Node.
 *
 * An automaton is a plain object:
 *   { states: ["S", "A", ...], start: "S", finals: ["A"], edges: [{ from, sym, to }, ...] }
 *   (several edges with the same from/sym make it an NFA; a missing edge means "stuck")
 *
 *   AU.FA.run(m, input)          → { ok, trace: [Set of states after 0, 1, 2 … characters], stuckAt }
 *   AU.FA.isDeterministic(m)
 *   AU.FA.alphabet(m)            → the characters on the edges, sorted
 *   AU.FA.trim(m)                → the same automaton without "dead" states (no way to accept)
 *   AU.FA.toGrammar(m)           → right-linear grammar text: A := "a" B | ε …
 *   AU.FA.fromGrammar(g)         → automaton from a right-linear AU.Grammar, or throws AU.GrammarError
 *   AU.FA.sameLanguage(m1, m2, n) → true if both accept the same strings up to length n
 */
(function (root) {
  const AU = (root.AU = root.AU || {});
  const FA = {};

  FA.alphabet = (m) => [...new Set(m.edges.map((e) => e.sym))].sort();

  FA.next = (m, states, ch) => {
    const out = new Set();
    for (const e of m.edges) if (e.sym === ch && states.has(e.from)) out.add(e.to);
    return out;
  };

  FA.run = function (m, input) {
    let cur = new Set([m.start]);
    const trace = [cur];
    const chars = Array.from(input);
    for (let i = 0; i < chars.length; i++) {
      cur = FA.next(m, cur, chars[i]);
      trace.push(cur);
      if (cur.size === 0) return { ok: false, trace, stuckAt: i };
    }
    return { ok: [...cur].some((s) => m.finals.includes(s)), trace, stuckAt: -1 };
  };

  FA.isDeterministic = (m) => {
    const seen = new Set();
    for (const e of m.edges) {
      const k = e.from + "\u0000" + e.sym;
      if (seen.has(k)) return false;
      seen.add(k);
    }
    return true;
  };

  FA.trim = function (m) {
    const alive = new Set(m.finals);
    for (let changed = true; changed; ) {
      changed = false;
      for (const e of m.edges) if (alive.has(e.to) && !alive.has(e.from)) {
        alive.add(e.from);
        changed = true;
      }
    }
    if (!alive.has(m.start)) alive.add(m.start); // keep the start state, even if it accepts nothing
    return {
      states: m.states.filter((s) => alive.has(s)),
      start: m.start,
      finals: m.finals.filter((s) => alive.has(s)),
      edges: m.edges.filter((e) => alive.has(e.from) && alive.has(e.to)),
    };
  };

  const quote = (c) => (c === '"' ? "'\"'" : `"${c}"`);

  /* every state a rule; an edge A -a-> B is the alternative "a" B; a final state also gets ε */
  FA.toGrammar = function (m) {
    const t = FA.trim(m);
    const order = [t.start].concat(t.states.filter((s) => s !== t.start));
    const width = Math.max(...order.map((s) => s.length));
    return order
      .map((s) => {
        const alts = t.edges.filter((e) => e.from === s).map((e) => `${quote(e.sym)} ${e.to}`);
        if (t.finals.includes(s)) alts.push("ε");
        return alts.length ? `${s.padEnd(width)} := ${alts.join(" | ")}` : null;
      })
      .filter(Boolean)
      .join("\n");
  };

  /*
   * A right-linear grammar: every alternative is  "a" B  (go to B reading a),  "a"  (read a and
   * stop: an edge to an extra final state) or  ε  (this state may stop: it is a final state).
   */
  FA.fromGrammar = function (g) {
    const edges = [];
    const finals = new Set();
    let extra = null;
    const finalName = () => {
      if (!extra) {
        extra = "F";
        for (let k = 1; g.rules[extra]; k++) extra = "F" + k;
      }
      return extra;
    };
    const single = (node) => node.type === "lit" && Array.from(node.text).length === 1;
    const show = (node) => (node.type === "lit" ? `"${node.text}"` : node.type === "ref" ? node.name : node.type === "eps" ? "ε" : node.type === "cls" ? node.text : "…");
    for (const name of g.order) {
      const body = g.rules[name];
      const options = body.type === "alt" ? body.options : [body];
      for (const o of options) {
        const items = o.type === "seq" ? o.items : [o];
        if (items.length === 1 && items[0].type === "eps") finals.add(name);
        else if (items.length === 1 && single(items[0])) edges.push({ from: name, sym: items[0].text, to: finalName() });
        else if (items.length === 2 && single(items[0]) && items[1].type === "ref") edges.push({ from: name, sym: items[0].text, to: items[1].name });
        else throw new AU.GrammarError("gErrNotLinear", { name, option: items.map(show).join(" ") });
      }
    }
    if (extra) finals.add(extra);
    const states = g.order.slice();
    if (extra) states.push(extra);
    return { states, start: g.start, finals: [...finals], edges };
  };

  FA.sameLanguage = function (a, b, n) {
    const sigma = [...new Set(FA.alphabet(a).concat(FA.alphabet(b)))];
    let layer = [""];
    for (let len = 0; len <= n; len++) {
      for (const s of layer) if (FA.run(a, s).ok !== FA.run(b, s).ok) return false;
      if (len < n) layer = layer.flatMap((s) => sigma.map((c) => s + c));
    }
    return true;
  };

  /* all strings up to length n that the automaton accepts (for examples) */
  FA.accepted = function (m, n, limit) {
    const sigma = FA.alphabet(m);
    const out = [];
    let layer = [""];
    for (let len = 0; len <= n && out.length < (limit || 50); len++) {
      for (const s of layer) if (FA.run(m, s).ok) out.push(s);
      layer = layer.flatMap((s) => sigma.map((c) => s + c));
    }
    return out.slice(0, limit || 50);
  };

  AU.FA = FA;
  if (typeof module !== "undefined") module.exports = AU;
})(typeof window !== "undefined" ? window : globalThis);
