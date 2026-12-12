/*
 * widgets/bestofn.js: spending more compute at answer time ("test-time compute").
 *
 * A model answers a question N times. Every answer is right with probability p. Wrong answers are
 * spread over K different wrong answers (the first ones more often: some mistakes are common).
 * Three ways to pick one final answer:
 *   majority vote     the answer that came up most often (self-consistency, Wang et al. 2022)
 *   best-of-N         the answer a verifier scores highest; the verifier gives a right answer a score
 *                     from N(d, 1) and a wrong one from N(0, 1), so d is how well it tells them apart
 *   pass@N            "at least one of the N is right": what a perfect checker would get (upper bound)
 * Majority vote and best-of-N are simulated (2,000 questions per point); pass@N is 1 − (1 − p)ᴺ.
 *
 *   AI.widgets.bestofn() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  bnLabel: { en: "Accuracy against the number of answers sampled, for three ways of choosing", nl: "Nauwkeurigheid tegen het aantal gesamplede antwoorden, voor drie manieren van kiezen" },
  bnP: { en: "One answer is right", nl: "Eén antwoord is goed" },
  bnK: { en: "Different wrong answers", nl: "Verschillende foute antwoorden" },
  bnD: { en: "How well the verifier separates right from wrong (d)", nl: "Hoe goed de verifier goed van fout scheidt (d)" },
  bnN: { en: "answers sampled per question (N)", nl: "gesamplede antwoorden per vraag (N)" },
  bnAcc: { en: "final answer right", nl: "eindantwoord goed" },
  bnPass: { en: "pass@N (perfect checker)", nl: "pass@N (perfecte controleur)" },
  bnVote: { en: "majority vote", nl: "meerderheid van stemmen" },
  bnBest: { en: "best-of-N with verifier", nl: "best-of-N met verifier" },
  bnOne: { en: "one answer", nl: "één antwoord" },
  bnAt: { en: "With N = 64: majority vote {vote}, best-of-N {best}, a perfect checker {pass}.", nl: "Met N = 64: meerderheid van stemmen {vote}, best-of-N {best}, een perfecte controleur {pass}." },
});

AI.widgets.bestofn = function () {
  const s = { p: 0.3, k: 6, d: 1.5 };
  const NS = [1, 2, 4, 8, 16, 32, 64, 128, 256];
  const canvas = AI.canvas(560, 300, AI.t("bnLabel"));
  const note = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  function simulate() {
    const rnd = AI.rng(7);
    // weights of the wrong answers: 1, 1/2, 1/3, … (common mistakes first)
    const w = Array.from({ length: s.k }, (_, i) => 1 / (i + 1));
    const total = w.reduce((a, b) => a + b, 0);
    const cum = [];
    w.reduce((a, b, i) => (cum[i] = a + b / total), 0);
    const draw = () => {
      if (rnd() < s.p) return 0; // answer 0 is the right one
      const u = rnd();
      return 1 + cum.findIndex((c) => u <= c + 1e-12);
    };
    const vote = [];
    const best = [];
    const TRIALS = 2000;
    for (const n of NS) {
      let v = 0;
      let b = 0;
      for (let t = 0; t < TRIALS; t++) {
        const counts = new Map();
        let top = -Infinity;
        let topAnswer = -1;
        for (let i = 0; i < n; i++) {
          const a = draw();
          counts.set(a, (counts.get(a) || 0) + 1);
          const score = (a === 0 ? s.d : 0) + rnd.normal();
          if (score > top) {
            top = score;
            topAnswer = a;
          }
        }
        // majority vote; a tie is broken at random
        let max = 0;
        let winners = [];
        for (const [a, c] of counts) {
          if (c > max) {
            max = c;
            winners = [a];
          } else if (c === max) winners.push(a);
        }
        if (winners[rnd.int(winners.length)] === 0) v += 1;
        if (topAnswer === 0) b += 1;
      }
      vote.push([n, v / TRIALS]);
      best.push([n, b / TRIALS]);
    }
    const pass = NS.map((n) => [n, 1 - Math.pow(1 - s.p, n)]);
    return { vote, best, pass };
  }

  function draw() {
    const r = simulate();
    AI.chart(canvas, {
      x: { min: 1, max: 256, log: true, label: AI.t("bnN"), ticks: NS, format: String },
      y: { min: 0, max: 1, label: AI.t("bnAcc"), format: (v) => Math.round(v * 100) + "%" },
      series: [
        { points: r.pass, color: AI.color.get("--text-dim"), dash: [3, 4], label: AI.t("bnPass"), labelAt: 3, labelDy: -10 },
        { points: r.vote, color: AI.color.get("--ai-c0"), dots: true, label: AI.t("bnVote") },
        { points: r.best, color: AI.color.get("--ai-c1"), dots: true, label: AI.t("bnBest"), labelDy: 14 },
      ],
      hlines: [{ y: s.p, label: AI.t("bnOne"), color: "rgba(232,230,225,0.35)" }],
    });
    const at = (list) => AI.percent(list.find((p) => p[0] === 64)[1]);
    note.textContent = AI.t("bnAt", { vote: at(r.vote), best: at(r.best), pass: at(r.pass) });
  }

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node, note),
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("bnP"), min: 0.05, max: 0.9, step: 0.05, value: s.p, format: (v) => AI.percent(v), onInput: (v) => ((s.p = v), draw()) }),
      AI.slider({ label: AI.t("bnK"), min: 1, max: 20, value: s.k, onInput: (v) => ((s.k = v), draw()) }),
      AI.slider({ label: AI.t("bnD"), min: 0, max: 4, step: 0.25, value: s.d, format: (v) => AI.format(v, 2), onInput: (v) => ((s.d = v), draw()) })
    )
  );
  draw();
  root.test = { state: s, simulate };
  return root;
};
