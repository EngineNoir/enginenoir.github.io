/*
 * widgets/goodhart.js: optimising a proxy too hard ("reward model over-optimisation").
 *
 * A model writes N answers and we keep the one the reward model likes best (best-of-N). The more
 * answers, the harder we optimise. Every answer has a helpfulness h and a length ℓ (as in the
 * reward-model demo). The reward model gives  proxy = h + b·ℓ + σ·noise : it slightly likes length
 * (b) and makes random errors (σ). What we really want is
 *   true quality = h − max(0, ℓ − 1)²
 * up to a point, longer is fine; padding beyond that makes an answer worse.
 *
 * The chart puts the KL divergence of best-of-N from the original model on the x-axis:
 * KL = ln N − (N − 1)/N (Stiennon et al. 2020), the usual measure of "how far we moved". The proxy
 * keeps rising; the true quality rises, peaks and falls: Goodhart's law, with the shape Gao et al.
 * (2022) measured for real reward models. 300 simulated questions per point.
 *
 *   AI.widgets.goodhart() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  ghLabel: { en: "Proxy reward and true quality of the chosen answer, against how hard we optimise", nl: "Proxybeloning en echte kwaliteit van het gekozen antwoord, tegen hoe hard we optimaliseren" },
  ghBias: { en: "Reward model likes length (b)", nl: "Beloningsmodel houdt van lengte (b)" },
  ghNoise: { en: "Reward model errors (σ)", nl: "Fouten van het beloningsmodel (σ)" },
  ghKL: { en: "KL from the original model (nats); N = 1 … 4096", nl: "KL ten opzichte van het oorspronkelijke model (nats); N = 1 … 4096" },
  ghScore: { en: "average score", nl: "gemiddelde score" },
  ghProxy: { en: "proxy reward", nl: "proxybeloning" },
  ghTrue: { en: "true quality", nl: "echte kwaliteit" },
  ghPeak: { en: "Best true quality at N = {n} (KL {kl}). Beyond that, more optimisation makes answers worse while the proxy keeps rising.", nl: "Beste echte kwaliteit bij N = {n} (KL {kl}). Daarna maakt meer optimaliseren de antwoorden slechter, terwijl de proxy blijft stijgen." },
  ghNoPeak: { en: "No peak in this range: with an unbiased, accurate reward model, optimising harder keeps helping.", nl: "Geen piek in dit bereik: met een onbevooroordeeld, nauwkeurig beloningsmodel blijft harder optimaliseren helpen." },
});

AI.widgets.goodhart = function () {
  const s = { b: 0.5, sigma: 0.3 };
  const NS = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096];
  const klOf = (n) => Math.log(n) - (n - 1) / n;
  const canvas = AI.canvas(560, 300, AI.t("ghLabel"));
  const note = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  function simulate() {
    const rnd = AI.rng(4);
    const proxy = [];
    const truth = [];
    const TRIALS = 300;
    for (const n of NS) {
      let ps = 0;
      let ts = 0;
      for (let t = 0; t < TRIALS; t++) {
        let best = -Infinity;
        let bestTrue = 0;
        for (let i = 0; i < n; i++) {
          const h = rnd.normal();
          const l = 0.3 * h + 0.954 * rnd.normal();
          const p = h + s.b * l + s.sigma * rnd.normal();
          if (p > best) {
            best = p;
            bestTrue = h - Math.max(0, l - 1) ** 2;
          }
        }
        ps += best;
        ts += bestTrue;
      }
      proxy.push([klOf(n), ps / TRIALS]);
      truth.push([klOf(n), ts / TRIALS]);
    }
    return { proxy, truth };
  }

  function draw() {
    const r = simulate();
    let peak = 0;
    r.truth.forEach((p, i) => p[1] > r.truth[peak][1] && (peak = i));
    const all = [...r.proxy, ...r.truth].map((p) => p[1]);
    AI.chart(canvas, {
      x: { min: 0, max: klOf(4096), label: AI.t("ghKL") },
      y: { min: Math.floor(Math.min(...all)), max: Math.ceil(Math.max(...all)), label: AI.t("ghScore") },
      series: [
        { points: r.proxy, color: AI.color.get("--ai-c0"), dots: true, label: AI.t("ghProxy") },
        { points: r.truth, color: AI.color.get("--ai-c1"), dots: true, label: AI.t("ghTrue"), labelDy: 16 },
      ],
      vlines: peak < NS.length - 1 ? [{ x: r.truth[peak][0] }] : [],
    });
    note.textContent = peak < NS.length - 1 ? AI.t("ghPeak", { n: NS[peak], kl: AI.format(r.truth[peak][0], 1) }) : AI.t("ghNoPeak");
  }

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node, note),
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("ghBias"), min: 0, max: 1.5, step: 0.1, value: s.b, format: (v) => AI.format(v, 1), onInput: (v) => ((s.b = v), draw()) }),
      AI.slider({ label: AI.t("ghNoise"), min: 0, max: 1.5, step: 0.1, value: s.sigma, format: (v) => AI.format(v, 1), onInput: (v) => ((s.sigma = v), draw()) })
    )
  );
  draw();
  root.test = { state: s, simulate };
  return root;
};
