/*
 * js/automata/grammar.js: grammars in the notation of this course, without eval and with limits.
 *
 *   number   := [0-9]                 a rule: name := right-hand side   (also ::=  =  ->  →)
 *   postcode := number{4} letter letter
 *   sign     := "+" | "-"             | choice, space = one after the other, ( ) grouping
 *   integer  := sign? number+         ? optional  * zero or more  + one or more  {n} {n,m} {n,}
 *   empty    := ε                     ε (or "") is the empty string
 *   # a comment runs to the end of the line; <name> is the same as name (BNF style)
 *
 * The first rule is the start symbol. The pieces:
 *
 *   AU.Grammar.parse(source, { name })   → grammar { rules, order, start } or throws AU.GrammarError
 *        name: if the source does not start with a rule (only a right-hand side), it becomes `name := source`
 *   g.accepts(input, startName?)         → { ok, pos, expected, end } (an Earley recognizer)
 *   g.generate(rng, startName?, opts)    → a random string of the language (or null)
 *   g.samples(n, rng, startName?)        → up to n different strings of the language
 *   AU.Grammar.mutate(str, alphabet, rng) → a small change of str (for "almost right" strings)
 *   AU.Grammar.compare(reference, candidate, opts) → { ok } or { ok: false, kind, example }
 *   AU.Grammar.describeTerminal(t)       → `"a"` or `[0-9]` for an expected character
 *
 * Errors carry a key (see "gErr…" in js/automata/text.js) and values; nothing is ever executed.
 */
(function (root) {
  const AU = (root.AU = root.AU || {});

  // source: characters of grammar · symbols: size after expanding repeats · depth: nested brackets
  // input: characters of a tested string · steps: Earley items per check · ms: time for one comparison
  const LIMITS = { source: 4000, rules: 60, repeat: 30, input: 120, steps: 400000, length: 40, symbols: 20000, depth: 60, ms: 2500 };

  class GrammarError extends Error {
    constructor(key, vars) {
      super(key);
      this.key = key;
      this.vars = vars || {};
    }
  }
  AU.GrammarError = GrammarError;

  /* ---------- tokens ---------- */
  const DEFS = ["::=", ":=", "->", "→", "="];

  function readEscape(src, i) {
    const c = src[i];
    const map = { n: "\n", t: "\t", s: " " };
    return map[c] || c;
  }

  function tokenize(src) {
    const toks = [];
    let i = 0;
    let line = 1;
    const push = (type, value, extra) => toks.push(Object.assign({ type, value, line }, extra));
    while (i < src.length) {
      const c = src[i];
      if (c === "\n") {
        line++;
        i++;
        continue;
      }
      if (/\s/.test(c)) {
        i++;
        continue;
      }
      if (c === "#") {
        while (i < src.length && src[i] !== "\n") i++;
        continue;
      }
      const def = DEFS.find((d) => src.startsWith(d, i));
      if (def) {
        push("def", def);
        i += def.length;
        continue;
      }
      if ("|()?*+;".includes(c)) {
        push(c, c);
        i++;
        continue;
      }
      if (c === "{") {
        const m = /^\{\s*(\d+)\s*(?:(,)\s*(\d*)\s*)?\}/.exec(src.slice(i));
        if (!m) throw new GrammarError("gErrBrace", { line });
        const min = +m[1];
        const max = m[2] ? (m[3] === "" ? Infinity : +m[3]) : min;
        if (max < min) throw new GrammarError("gErrBrace", { line });
        if (min > LIMITS.repeat || (max !== Infinity && max > LIMITS.repeat)) throw new GrammarError("gErrRepeat", { line, max: LIMITS.repeat });
        push("rep", m[0], { min, max });
        i += m[0].length;
        continue;
      }
      if (c === '"' || c === "'") {
        let j = i + 1;
        let text = "";
        while (j < src.length && src[j] !== c) {
          if (src[j] === "\n") throw new GrammarError("gErrString", { line });
          if (src[j] === "\\" && j + 1 < src.length) {
            text += readEscape(src, j + 1);
            j += 2;
          } else text += src[j++];
        }
        if (j >= src.length) throw new GrammarError("gErrString", { line });
        push(text === "" ? "eps" : "lit", text);
        i = j + 1;
        continue;
      }
      if (c === "[") {
        let j = i + 1;
        const neg = src[j] === "^";
        if (neg) j++;
        const chars = [];
        while (j < src.length && src[j] !== "]") {
          if (src[j] === "\n") throw new GrammarError("gErrClass", { line });
          if (src[j] === "\\" && j + 1 < src.length) {
            chars.push({ c: readEscape(src, j + 1), esc: true });
            j += 2;
          } else chars.push({ c: src[j++], esc: false });
        }
        if (j >= src.length || chars.length === 0) throw new GrammarError("gErrClass", { line });
        const ranges = [];
        for (let k = 0; k < chars.length; k++) {
          if (k + 2 < chars.length && chars[k + 1].c === "-" && !chars[k + 1].esc) {
            const lo = chars[k].c.codePointAt(0);
            const hi = chars[k + 2].c.codePointAt(0);
            if (hi < lo) throw new GrammarError("gErrClass", { line });
            ranges.push([lo, hi]);
            k += 2;
          } else ranges.push([chars[k].c.codePointAt(0), chars[k].c.codePointAt(0)]);
        }
        push("cls", src.slice(i, j + 1), { ranges, neg });
        i = j + 1;
        continue;
      }
      if (c === "ε") {
        push("eps", c);
        i++;
        continue;
      }
      const m = /^(?:<([A-Za-z_][A-Za-z0-9_-]*)>|([A-Za-z_][A-Za-z0-9_]*))/.exec(src.slice(i, i + 80));
      if (m) {
        push("name", m[1] || m[2]);
        i += m[0].length;
        continue;
      }
      throw new GrammarError("gErrChar", { line, char: c });
    }
    toks.push({ type: "end", line });
    return toks;
  }

  /* ---------- syntax tree of a grammar ---------- */
  function parseSource(src, opts) {
    src = String(src == null ? "" : src);
    if (src.length > LIMITS.source) throw new GrammarError("gErrLong", { max: LIMITS.source });
    let toks = tokenize(src);
    if (toks.length === 1) throw new GrammarError("gErrEmpty");
    // only a right-hand side (perhaps followed by helper rules): it is the rule of the asked name
    if (!(toks[0].type === "name" && toks[1].type === "def")) {
      if (!opts.name) throw new GrammarError(toks.some((t) => t.type === "def") ? "gErrRuleStart" : "gErrNoRule", { line: toks[0].line, token: toks[0].value || "" });
      toks = [{ type: "name", value: opts.name, line: 1 }, { type: "def", value: ":=", line: 1 }].concat(toks);
    }
    let p = 0;
    const peek = (k = 0) => toks[p + k];
    const ruleStart = () => peek().type === "name" && peek(1).type === "def";

    function alt() {
      const options = [seq()];
      while (peek().type === "|") {
        p++;
        options.push(seq());
      }
      return options.length === 1 ? options[0] : { type: "alt", options };
    }
    function seq() {
      const items = [];
      for (;;) {
        const t = peek();
        if (t.type === "|" || t.type === ")" || t.type === ";" || t.type === "end" || ruleStart()) break;
        items.push(postfix());
      }
      if (items.length === 0) return { type: "eps" };
      return items.length === 1 ? items[0] : { type: "seq", items };
    }
    function postfix() {
      let node = atom();
      for (;;) {
        const t = peek();
        if (t.type === "?") node = { type: "rep", item: node, min: 0, max: 1 };
        else if (t.type === "*") node = { type: "rep", item: node, min: 0, max: Infinity };
        else if (t.type === "+") node = { type: "rep", item: node, min: 1, max: Infinity };
        else if (t.type === "rep") node = { type: "rep", item: node, min: t.min, max: t.max };
        else break;
        p++;
      }
      return node;
    }
    let depth = 0;
    function atom() {
      const t = peek();
      if (t.type === "name") {
        p++;
        return { type: "ref", name: t.value, line: t.line };
      }
      if (t.type === "lit") {
        p++;
        return { type: "lit", text: t.value };
      }
      if (t.type === "cls") {
        p++;
        return { type: "cls", ranges: t.ranges, neg: t.neg, text: t.value };
      }
      if (t.type === "eps") {
        p++;
        return { type: "eps" };
      }
      if (t.type === "(") {
        p++;
        if (++depth > LIMITS.depth) throw new GrammarError("gErrHard");
        const inner = alt();
        depth--;
        if (peek().type !== ")") throw new GrammarError("gErrParen", { line: peek().line });
        p++;
        return inner;
      }
      if (t.type === "def") throw new GrammarError("gErrDef", { line: t.line });
      if (t.type === "end") throw new GrammarError("gErrEnd", { line: t.line });
      throw new GrammarError("gErrUnexpected", { line: t.line, token: t.value });
    }

    const rules = Object.create(null);
    const order = [];
    while (peek().type !== "end") {
      if (peek().type === ";") {
        p++;
        continue;
      }
      if (!ruleStart()) throw new GrammarError("gErrRuleStart", { line: peek().line, token: peek().value || "" });
      const name = peek().value;
      p += 2;
      const body = alt();
      if (rules[name]) rules[name] = { type: "alt", options: [].concat(rules[name].type === "alt" ? rules[name].options : [rules[name]], body) };
      else {
        rules[name] = body;
        order.push(name);
      }
      if (order.length > LIMITS.rules) throw new GrammarError("gErrRules", { max: LIMITS.rules });
    }
    return { rules, order };
  }

  /* ---------- checks: every name defined, every rule can end ---------- */
  function walk(node, fn) {
    fn(node);
    if (node.type === "seq") node.items.forEach((x) => walk(x, fn));
    else if (node.type === "alt") node.options.forEach((x) => walk(x, fn));
    else if (node.type === "rep") walk(node.item, fn);
  }

  function heights(rules, order) {
    const H = Object.create(null);
    order.forEach((n) => (H[n] = Infinity));
    const h = (node) => {
      switch (node.type) {
        case "lit": case "cls": case "eps": return 0;
        case "ref": return H[node.name];
        case "seq": return node.items.reduce((m, x) => Math.max(m, h(x)), 0);
        case "alt": return node.options.reduce((m, x) => Math.min(m, h(x)), Infinity);
        case "rep": return node.min === 0 ? 0 : h(node.item);
      }
      return Infinity;
    };
    for (let changed = true; changed; ) {
      changed = false;
      for (const n of order) {
        const v = 1 + h(rules[n]);
        if (v < H[n]) {
          H[n] = v;
          changed = true;
        }
      }
    }
    return { H, h };
  }

  /* ---------- the grammar object ---------- */
  class Grammar {
    constructor(rules, order, opts) {
      this.rules = rules;
      this.order = order;
      this.start = order[0];
      for (const n of order) walk(rules[n], (x) => {
        if (x.type === "ref" && !rules[x.name]) throw new GrammarError("gErrUndefined", { name: x.name, line: x.line });
      });
      const { H, h } = heights(rules, order);
      this.height = H;
      this.nodeHeight = h;
      if (!opts || opts.checkEnds !== false) {
        const stuck = order.find((n) => H[n] === Infinity);
        if (stuck) throw new GrammarError("gErrNeverEnds", { name: stuck });
      }
      this.bnf = null;
    }

    static parse(source, opts) {
      opts = opts || {};
      const { rules, order } = parseSource(source, opts);
      if (opts.extra) {
        // rules that are given (e.g. letter := [a-zA-Z]) and not defined by the student
        const extra = parseSource(opts.extra, {});
        for (const n of extra.order) if (!rules[n]) {
          rules[n] = extra.rules[n];
          order.push(n);
        }
      }
      if (opts.name && !rules[opts.name]) throw new GrammarError("gErrMissing", { name: opts.name });
      if (opts.name && order[0] !== opts.name) {
        order.splice(order.indexOf(opts.name), 1);
        order.unshift(opts.name);
      }
      return new Grammar(rules, order, opts);
    }

    /* to plain rules over single characters (BNF), for the Earley recognizer */
    compile() {
      if (this.bnf) return this.bnf;
      const prods = [];
      const byLhs = Object.create(null);
      let helper = 0;
      let size = 0;
      const add = (lhs, rhs) => {
        size += rhs.length + 1;
        if (size > LIMITS.symbols) throw new GrammarError("gErrHard");
        prods.push({ lhs, rhs });
        (byLhs[lhs] = byLhs[lhs] || []).push(prods.length - 1);
      };
      const term = (ranges, neg) => ({ t: true, ranges, neg });
      const syms = (node) => {
        switch (node.type) {
          case "lit": return Array.from(node.text).map((c) => term([[c.codePointAt(0), c.codePointAt(0)]], false));
          case "cls": return [term(node.ranges, node.neg)];
          case "eps": return [];
          case "ref": return [{ nt: node.name }];
          case "seq": return node.items.flatMap(syms);
          case "alt": {
            const n = " alt" + ++helper;
            node.options.forEach((o) => add(n, syms(o)));
            return [{ nt: n }];
          }
          case "rep": {
            const item = syms(node.item);
            if (item.length * Math.max(node.min, 1) > LIMITS.symbols) throw new GrammarError("gErrHard");
            const out = [];
            for (let k = 0; k < node.min; k++) out.push(...item);
            if (node.max === Infinity) {
              const n = " rep" + ++helper;
              add(n, []);
              add(n, item.concat({ nt: n }));
              out.push({ nt: n });
            } else if (node.max > node.min) {
              let opt = null;
              for (let k = node.min; k < node.max; k++) {
                const n = " opt" + ++helper;
                add(n, []);
                add(n, opt ? item.concat({ nt: opt }) : item);
                opt = n;
              }
              out.push({ nt: opt });
            }
            return out;
          }
        }
        return [];
      };
      for (const n of this.order) {
        const body = this.rules[n];
        if (body.type === "alt") body.options.forEach((o) => add(n, syms(o)));
        else add(n, syms(body));
      }
      // which names can be empty
      const nullable = new Set();
      for (let changed = true; changed; ) {
        changed = false;
        for (const pr of prods) {
          if (!nullable.has(pr.lhs) && pr.rhs.every((s) => s.nt && nullable.has(s.nt))) {
            nullable.add(pr.lhs);
            changed = true;
          }
        }
      }
      this.bnf = { prods, byLhs, nullable };
      return this.bnf;
    }

    /* Earley: does the grammar produce exactly this input? */
    accepts(input, startName) {
      const start = startName || this.start;
      const chars = Array.from(String(input));
      if (chars.length > LIMITS.input) throw new GrammarError("gErrInput", { max: LIMITS.input });
      const { prods, byLhs, nullable } = this.compile();
      const n = chars.length;
      const ROOT = prods.length; // the extra production " start" → start
      const P = (i) => (i === ROOT ? { lhs: " start", rhs: [{ nt: start }] } : prods[i]);
      const sets = [];
      const seen = [];
      const waiting = [];
      const open = (i) => {
        if (!sets[i]) {
          sets[i] = [];
          seen[i] = new Set();
          waiting[i] = new Map();
        }
      };
      const D = prods.reduce((m, pr) => Math.max(m, pr.rhs.length), 1) + 1;
      const add = (i, p, d, o) => {
        open(i);
        const key = (p * D + d) * (n + 1) + o;
        if (seen[i].has(key)) return;
        seen[i].add(key);
        const item = [p, d, o];
        sets[i].push(item);
        const s = P(p).rhs[d];
        if (s && s.nt) {
          if (!waiting[i].has(s.nt)) waiting[i].set(s.nt, []);
          waiting[i].get(s.nt).push(item);
        }
      };
      const match = (s, ch) => {
        const cp = ch.codePointAt(0);
        const inside = s.ranges.some(([lo, hi]) => cp >= lo && cp <= hi);
        return s.neg ? !inside : inside;
      };
      add(0, ROOT, 0, 0);
      let steps = 0;
      for (let i = 0; i <= n; i++) {
        open(i);
        const set = sets[i];
        for (let j = 0; j < set.length; j++) {
          if (++steps > LIMITS.steps) throw new GrammarError("gErrHard");
          const [p, d, o] = set[j];
          const pr = P(p);
          if (d < pr.rhs.length) {
            const s = pr.rhs[d];
            if (s.nt) {
              (byLhs[s.nt] || []).forEach((q) => add(i, q, 0, i));
              if (nullable.has(s.nt)) add(i, p, d + 1, o);
            } else if (i < n && match(s, chars[i])) add(i + 1, p, d + 1, o);
          } else {
            const list = waiting[o].get(pr.lhs);
            if (list) for (let k = 0; k < list.length; k++) add(i, list[k][0], list[k][1] + 1, list[k][2]);
          }
        }
        if (i < n && !(sets[i + 1] && sets[i + 1].length)) {
          return { ok: false, pos: i, char: chars[i], expected: expectedAt(set, P), end: false };
        }
      }
      const ok = sets[n].some(([p, d, o]) => p === ROOT && d === 1 && o === 0);
      return ok ? { ok: true } : { ok: false, pos: n, expected: expectedAt(sets[n], P), end: true };
    }

    /* a random string from the language; null if it got too long */
    generate(rng, startName, opts) {
      rng = rng || Math.random;
      opts = opts || {};
      const maxDepth = opts.maxDepth || 7;
      const repMax = opts.repMax == null ? 3 : opts.repMax;
      const maxLen = opts.maxLength || LIMITS.length;
      const out = [];
      let budget = 4000;
      const self = this;
      function gen(node, depth) {
        if (--budget < 0 || out.length > maxLen) throw new Error("long");
        switch (node.type) {
          case "lit": out.push(node.text); return;
          case "eps": return;
          case "cls": out.push(pickChar(node, rng)); return;
          case "ref": gen(self.rules[node.name], depth + 1); return;
          case "seq": node.items.forEach((x) => gen(x, depth)); return;
          case "alt": {
            let options = node.options;
            if (depth >= maxDepth) {
              const best = Math.min(...options.map(self.nodeHeight));
              options = options.filter((o) => self.nodeHeight(o) === best);
            }
            gen(options[Math.floor(rng() * options.length)], depth);
            return;
          }
          case "rep": {
            const top = node.max === Infinity ? node.min + repMax : Math.min(node.max, node.min + repMax);
            const count = depth >= maxDepth ? node.min : node.min + Math.floor(rng() * (top - node.min + 1));
            for (let k = 0; k < count; k++) gen(node.item, depth + 1);
            return;
          }
        }
      }
      try {
        gen({ type: "ref", name: startName || this.start }, 0);
      } catch (e) {
        if (e instanceof GrammarError) throw e;
        return null;
      }
      const s = out.join("");
      return Array.from(s).length > maxLen ? null : s;
    }

    samples(count, rng, startName, opts) {
      const found = new Set();
      for (let tries = 0; tries < count * 8 && found.size < count; tries++) {
        const depthOpts = Object.assign({ maxDepth: 2 + (tries % 7) }, opts);
        const s = this.generate(rng, startName, depthOpts);
        if (s != null) found.add(s);
      }
      return [...found];
    }

    /* all characters the grammar mentions (a few from each class) */
    alphabet(rng) {
      const set = new Set();
      for (const n of this.order) walk(this.rules[n], (x) => {
        if (x.type === "lit") Array.from(x.text).forEach((c) => set.add(c));
        if (x.type === "cls" && !x.neg) for (const [lo, hi] of x.ranges) {
          set.add(String.fromCodePoint(lo));
          set.add(String.fromCodePoint(hi));
          for (let k = 0; k < 2; k++) set.add(String.fromCodePoint(lo + Math.floor((rng || Math.random)() * (hi - lo + 1))));
        }
      });
      return [...set];
    }
  }

  function pickChar(node, rng) {
    if (node.neg) {
      const pool = [];
      for (let cp = 33; cp < 127; cp++) if (!node.ranges.some(([lo, hi]) => cp >= lo && cp <= hi)) pool.push(cp);
      return String.fromCodePoint(pool[Math.floor(rng() * pool.length)] || 63);
    }
    const sizes = node.ranges.map(([lo, hi]) => hi - lo + 1);
    let r = Math.floor(rng() * sizes.reduce((a, b) => a + b, 0));
    for (let k = 0; k < sizes.length; k++) {
      if (r < sizes[k]) return String.fromCodePoint(node.ranges[k][0] + r);
      r -= sizes[k];
    }
    return String.fromCodePoint(node.ranges[0][0]);
  }

  function expectedAt(set, P) {
    const out = [];
    const keys = new Set();
    for (const [p, d] of set) {
      const s = P(p).rhs[d];
      if (s && !s.nt) {
        const key = (s.neg ? "^" : "") + s.ranges.map((r) => r.join("-")).join(",");
        if (!keys.has(key)) {
          keys.add(key);
          out.push(s);
        }
      }
    }
    return out;
  }

  function showCp(cp) {
    const c = String.fromCodePoint(cp);
    if (c === " ") return "␣";
    return c === "]" || c === "\\" || c === "-" || c === "^" ? "\\" + c : c;
  }

  Grammar.describeTerminal = function (t) {
    if (!t.neg && t.ranges.length === 1 && t.ranges[0][0] === t.ranges[0][1]) {
      const c = String.fromCodePoint(t.ranges[0][0]);
      return c === " " ? '" "' : `"${c}"`;
    }
    return "[" + (t.neg ? "^" : "") + t.ranges.map(([lo, hi]) => (lo === hi ? showCp(lo) : showCp(lo) + "-" + showCp(hi))).join("") + "]";
  };

  /* ---------- near misses ---------- */
  Grammar.mutate = function (s, alphabet, rng) {
    rng = rng || Math.random;
    const a = Array.from(s);
    const any = () => alphabet[Math.floor(rng() * alphabet.length)];
    const i = Math.floor(rng() * Math.max(1, a.length));
    switch (Math.floor(rng() * 7)) {
      case 0: if (a.length) a.splice(i, 1); break; // leave one out
      case 1: a.splice(Math.floor(rng() * (a.length + 1)), 0, any()); break; // one extra
      case 2: if (a.length) a[i] = any(); else a.push(any()); break; // one different
      case 3: if (a.length > 1) { const k = Math.min(i, a.length - 2); [a[k], a[k + 1]] = [a[k + 1], a[k]]; } break; // swap
      case 4: if (a.length) a.splice(i, 0, a[i]); break; // double
      case 5: a.length = Math.max(0, a.length - 1 - Math.floor(rng() * 2)); break; // too short
      default: a.push(a.length ? a[Math.floor(rng() * a.length)] : any()); // too long
    }
    return a.join("");
  };

  /*
   * Is `candidate` the same language as `reference`? Tested with samples (not a proof):
   *   - strings of the reference (and opts.positives) must be accepted by the candidate
   *   - near misses rejected by the reference (and opts.negatives) must be rejected
   *   - strings the candidate makes must be accepted by the reference
   * Answers the shortest example that shows a difference.
   */
  Grammar.compare = function (reference, candidate, opts) {
    opts = opts || {};
    const rng = opts.rng || Math.random;
    const began = Date.now();
    const inTime = () => {
      if (Date.now() - began > LIMITS.ms) throw new GrammarError("gErrHard");
      return true;
    };
    const refStart = opts.refStart || reference.start;
    const candStart = opts.candStart || candidate.start;
    const shortest = (list) => list.sort((a, b) => Array.from(a).length - Array.from(b).length || (a < b ? -1 : 1))[0];
    const refPos = new Set((opts.positives || []).concat(reference.samples(opts.count || 60, rng, refStart)));
    const missed = [...refPos].filter((s) => inTime() && !candidate.accepts(s, candStart).ok);
    if (missed.length) return { ok: false, kind: "rejectsValid", example: shortest(missed) };

    const alphabet = Array.from(new Set(reference.alphabet(rng).concat(candidate.alphabet(rng), opts.extraChars || [])));
    const negs = new Set(opts.negatives || []);
    const base = [...refPos];
    for (let k = 0; k < (opts.mutations || 240) && base.length; k++) {
      let s = base[k % base.length];
      const times = 1 + (k % 3 === 2 ? 1 : 0);
      for (let r = 0; r < times; r++) s = Grammar.mutate(s, alphabet, rng);
      if (Array.from(s).length <= LIMITS.input && !refPos.has(s) && !reference.accepts(s, refStart).ok) negs.add(s);
    }
    const wrong = [...negs].filter((s) => inTime() && candidate.accepts(s, candStart).ok);
    if (wrong.length) return { ok: false, kind: "acceptsInvalid", example: shortest(wrong) };

    const candPos = candidate.samples(opts.count || 60, rng, candStart);
    const extra = candPos.filter((s) => inTime() && !reference.accepts(s, refStart).ok);
    if (extra.length) return { ok: false, kind: "acceptsInvalid", example: shortest(extra) };
    return { ok: true, tested: refPos.size + negs.size + candPos.length };
  };

  /* rename names (not text inside quotes or [classes]): rename('n := digit+', { digit: 'cijfer' }) */
  Grammar.rename = function (src, map) {
    return String(src).replace(/(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\[(?:[^\]\\]|\\.)*\])|([A-Za-z_][A-Za-z0-9_]*)/g,
      (m, com, str, cls, name) => (name && Object.prototype.hasOwnProperty.call(map, name) ? map[name] : m));
  };

  Grammar.LIMITS = LIMITS;
  AU.Grammar = Grammar;
  if (typeof module !== "undefined") module.exports = AU;
})(typeof window !== "undefined" ? window : globalThis);
