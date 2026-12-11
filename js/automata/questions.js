/*
 * js/automata/questions.js: the question generator (no drawing here, so it can be tested in Node).
 *
 *   AU.Q.localize(item, lang)        a bank grammar with names in the language (target, given, ref, full)
 *   AU.Q.valid(rng, opts)            "Which strings does this grammar accept?" (tick all that apply)
 *   AU.Q.write(rng, opts)            "Write a grammar for …": q.check(answer) → { ok, kind, … }
 *   AU.Q.dfa(rng)                    "Which strings does this automaton accept?"
 *   AU.Q.convert(rng)                "Which grammar belongs to this automaton?" or the other way round
 *   opts.level: 0 (all), 1, 2 or 3
 */
(function (root) {
  const AU = (root.AU = root.AU || {});
  const G = () => AU.Grammar;
  const MAX_SHOWN = 16;
  const len = (s) => Array.from(s).length;

  function localize(item, lang) {
    const map = lang === "nl" ? Object.assign({}, AU.BANK.names.nl, item.rename && item.rename.nl) : {};
    const r = (src) => G().rename(src, map);
    const target = r(item.target);
    const given = r(item.given || "");
    const ref = r(item.ref);
    return { id: item.id, level: item.level, target, given, ref, full: ref + (given ? "\n" + given : ""), desc: item.desc, pos: item.pos || [], neg: item.neg || [] };
  }

  function pool(rng, level) {
    const list = AU.BANK.grammars.filter((g) => !level || g.level === level);
    // about one in four "level 1" questions is a made-up code format
    if ((!level || level === 1) && rng() < (level === 1 ? 0.4 : 0.15)) return AU.BANK.codes(rng);
    return AU.pick(list, rng);
  }

  /* why a string is not accepted, for the feedback (the UI turns this into words) */
  function why(grammar, s) {
    const r = grammar.accepts(s);
    if (r.ok) return null;
    return { pos: r.pos, char: r.char, end: r.end, expected: r.expected.map(G().describeTerminal) };
  }

  function valid(rng, opts) {
    rng = rng || Math.random;
    opts = opts || {};
    const item = localize(pool(rng, opts.level), opts.lang || AU.lang);
    const g = G().parse(item.full);
    const fits = (s) => len(s) <= MAX_SHOWN;
    const positives = AU.shuffle([...new Set(item.pos.concat(g.samples(40, rng)))].filter(fits), rng);
    // prefer different lengths, so the answers are not all alike
    const byLength = [];
    const lengths = new Set();
    for (const s of positives) if (!lengths.has(len(s))) (lengths.add(len(s)), byLength.push(s));
    const posPick = byLength.concat(positives.filter((s) => !byLength.includes(s)));
    const alphabet = g.alphabet(rng);
    const nearMisses = new Set();
    for (let k = 0; k < 200 && nearMisses.size < 12; k++) {
      const s = G().mutate(AU.pick(positives, rng), alphabet, rng);
      if (s && fits(s) && !g.accepts(s).ok) nearMisses.add(s);
    }
    const negatives = AU.shuffle([...nearMisses], rng).concat(AU.shuffle(item.neg.filter((s) => s && fits(s)), rng));
    const total = 6;
    const nPos = Math.min(AU.int(2, 4, rng), posPick.length);
    const chosen = new Set(posPick.slice(0, nPos));
    for (const s of negatives) if (chosen.size < total) chosen.add(s);
    const options = AU.shuffle([...chosen], rng).map((s) => ({ s, ok: g.accepts(s).ok, why: why(g, s) }));
    return { kind: "valid", item, grammar: item.full, start: g.start, options };
  }

  function write(rng, opts) {
    rng = rng || Math.random;
    opts = opts || {};
    const item = localize(pool(rng, opts.level), opts.lang || AU.lang);
    const reference = G().parse(item.ref, { extra: item.given, name: item.target });
    return {
      kind: "write",
      item,
      answer: item.ref,
      /* throws AU.GrammarError for a grammar that cannot be read */
      check(source) {
        const candidate = G().parse(source, { extra: item.given, name: item.target });
        return G().compare(reference, candidate, { positives: item.pos, negatives: item.neg, rng, refStart: item.target, candStart: item.target });
      },
    };
  }

  function words(sigma, maxLen, rng) {
    const n = AU.int(1, maxLen, rng);
    let s = "";
    for (let i = 0; i < n; i++) s += AU.pick(sigma, rng);
    return s;
  }

  function dfa(rng) {
    rng = rng || Math.random;
    const v = AU.BANK.variant(AU.pick(AU.BANK.machines, rng), rng);
    const sigma = AU.FA.alphabet(v.m);
    const yes = new Set();
    const no = new Set();
    for (let k = 0; k < 600 && (yes.size < 6 || no.size < 6); k++) {
      const s = words(sigma, 7, rng);
      (AU.FA.run(v.m, s).ok ? yes : no).add(s);
    }
    const nYes = Math.min(AU.int(2, 4, rng), yes.size);
    const options = AU.shuffle(AU.shuffle([...yes], rng).slice(0, nYes).concat(AU.shuffle([...no], rng).slice(0, 6 - nYes)), rng)
      .map((s) => ({ s, ok: AU.FA.run(v.m, s).ok, trace: AU.FA.run(v.m, s).trace }));
    return { kind: "dfa", machine: v.m, desc: v.desc, options };
  }

  /* change one small thing in an automaton */
  function tweak(m, rng) {
    const c = { states: m.states.slice(), start: m.start, finals: m.finals.slice(), edges: m.edges.map((e) => Object.assign({}, e)) };
    const sigma = AU.FA.alphabet(m);
    const e = AU.pick(c.edges, rng);
    switch (e ? AU.int(0, 3, rng) : 2) {
      case 0: e.to = AU.pick(c.states.filter((s) => s !== e.to), rng) || e.to; break;
      case 1: e.sym = AU.pick(sigma.filter((x) => x !== e.sym), rng) || e.sym; break;
      case 2: {
        const s = AU.pick(c.states, rng);
        if (c.finals.includes(s)) {
          if (c.finals.length > 1) c.finals = c.finals.filter((x) => x !== s);
        } else c.finals.push(s);
        break;
      }
      default: if (c.edges.length > 2) c.edges.splice(c.edges.indexOf(e), 1);
    }
    return c;
  }

  function convert(rng) {
    rng = rng || Math.random;
    let m;
    if (rng() < 0.5) m = AU.FA.fromGrammar(G().parse(AU.pick(AU.BANK.convert, rng).grammar));
    else m = AU.FA.trim(AU.BANK.variant(AU.pick(AU.BANK.machines, rng), rng).m);
    const text = AU.FA.toGrammar(m);
    const options = [{ m, grammar: text, ok: true }];
    for (let k = 0; k < 400 && options.length < 4; k++) {
      const d = tweak(AU.pick(options, rng).m, rng);
      const t = AU.FA.toGrammar(d);
      if (!d.states.length || options.some((o) => o.grammar === t)) continue;
      if (AU.FA.sameLanguage(m, d, 6)) continue;
      options.push({ m: AU.FA.trim(d), grammar: t, ok: false });
    }
    return { kind: "convert", direction: rng() < 0.5 ? "toGrammar" : "toAutomaton", machine: m, grammar: text, options: AU.shuffle(options, rng) };
  }

  AU.Q = { localize, valid, write, dfa, convert, why };
  if (typeof module !== "undefined") module.exports = AU;
})(typeof window !== "undefined" ? window : globalThis);
