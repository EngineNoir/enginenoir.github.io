/*
 * js/automata/turing.js: a Turing machine and the example programs of chapter 5.
 *
 * A program: { start, accept?, blank: "_", rules: { state: { symbol: [write, move, next] } } }
 *   move: "L" (left), "R" (right) or "N" (stay). No rule for (state, symbol): the machine stops.
 *   It stops "accepting" in the state `accept` (or in "halt" when the program has no accept state).
 *
 *   const tm = new AU.Turing(program, "1011");
 *   tm.step()      → false when it has stopped
 *   tm.run(limit)  → steps done (stops at the limit: a machine may run forever!)
 *   tm.state, tm.head, tm.steps, tm.halted, tm.accepted(), tm.cells() → { from, to, get(i) }
 */
(function (root) {
  const AU = (root.AU = root.AU || {});

  class Turing {
    constructor(program, input) {
      this.p = program;
      this.blank = program.blank || "_";
      this.tape = new Map();
      Array.from(input || "").forEach((c, i) => this.tape.set(i, c));
      this.head = 0;
      this.state = program.start;
      this.steps = 0;
      this.halted = false;
      this.last = null; // [state, symbol] of the last rule used
    }
    read() {
      return this.tape.has(this.head) ? this.tape.get(this.head) : this.blank;
    }
    rule() {
      const row = this.p.rules[this.state];
      return row ? row[this.read()] : undefined;
    }
    step() {
      if (this.halted) return false;
      const r = this.rule();
      if (!r) {
        this.halted = true;
        return false;
      }
      const [write, move, next] = r;
      this.last = [this.state, this.read()];
      if (write === this.blank) this.tape.delete(this.head);
      else this.tape.set(this.head, write);
      this.head += move === "L" ? -1 : move === "R" ? 1 : 0;
      this.state = next;
      this.steps++;
      if (!this.p.rules[next]) this.halted = true; // a state without rules: stopped
      return !this.halted;
    }
    run(limit) {
      const start = this.steps;
      while (!this.halted && this.steps - start < limit) this.step();
      return this.steps - start;
    }
    accepted() {
      return this.halted && this.state === (this.p.accept || "halt");
    }
    cells() {
      const keys = [...this.tape.keys(), this.head];
      return { from: Math.min(...keys), to: Math.max(...keys), get: (i) => (this.tape.has(i) ? this.tape.get(i) : this.blank) };
    }
    output() {
      const c = this.cells();
      let s = "";
      for (let i = c.from; i <= c.to; i++) s += c.get(i);
      return s.replace(/^_+|_+$/g, "");
    }
  }

  /* the example programs (names and explanations are in the course text) */
  Turing.PROGRAMS = {
    increment: {
      start: "right",
      accept: "halt",
      input: "1011",
      inputs: /^[01]{1,12}$/,
      rules: {
        right: { 0: ["0", "R", "right"], 1: ["1", "R", "right"], _: ["_", "L", "carry"] },
        carry: { 1: ["0", "L", "carry"], 0: ["1", "N", "halt"], _: ["1", "N", "halt"] },
      },
    },
    anbn: {
      start: "q0",
      accept: "yes",
      input: "aaabbb",
      inputs: /^[ab]{0,12}$/,
      rules: {
        q0: { a: ["X", "R", "q1"], Y: ["Y", "R", "q3"], _: ["_", "N", "yes"] },
        q1: { a: ["a", "R", "q1"], Y: ["Y", "R", "q1"], b: ["Y", "L", "q2"] },
        q2: { a: ["a", "L", "q2"], Y: ["Y", "L", "q2"], X: ["X", "R", "q0"] },
        q3: { Y: ["Y", "R", "q3"], _: ["_", "N", "yes"] },
      },
    },
    add: {
      start: "q0",
      accept: "halt",
      input: "111+11",
      inputs: /^1*\+1*$/,
      rules: {
        q0: { 1: ["1", "R", "q0"], "+": ["1", "R", "q1"] },
        q1: { 1: ["1", "R", "q1"], _: ["_", "L", "q2"] },
        q2: { 1: ["_", "N", "halt"] },
      },
    },
    beaver: {
      start: "A",
      accept: "H",
      input: "",
      inputs: /^$/,
      rules: {
        A: { _: ["1", "R", "B"], 1: ["1", "R", "H"] },
        B: { _: ["_", "R", "C"], 1: ["1", "R", "B"] },
        C: { _: ["1", "L", "C"], 1: ["1", "L", "A"] },
      },
    },
    forever: {
      start: "A",
      accept: "halt",
      input: "",
      inputs: /^[01]{0,8}$/,
      rules: {
        A: { _: ["1", "R", "B"], 0: ["1", "R", "B"], 1: ["1", "R", "B"] },
        B: { _: ["_", "L", "A"], 0: ["0", "L", "A"], 1: ["1", "L", "A"] },
      },
    },
  };

  AU.Turing = Turing;
  if (typeof module !== "undefined") module.exports = AU;
})(typeof window !== "undefined" ? window : globalThis);
