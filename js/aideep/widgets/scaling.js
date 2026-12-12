/*
 * widgets/scaling.js: compute-optimal language models (the "Chinchilla" scaling law).
 *
 * Hoffmann et al. (2022) fitted the loss of a language model with N parameters trained on D tokens:
 *   L(N, D) = E + A / N^α + B / D^β      E = 1.69, A = 406.4, B = 410.7, α = 0.34, β = 0.28
 * Training costs about C ≈ 6·N·D floating-point operations (FLOP). For a fixed budget C, a bigger
 * model sees fewer tokens: the loss against N is a valley, and its bottom is the compute-optimal size.
 * The left chart is that valley for the chosen budget (an "IsoFLOP" curve); the right chart is the
 * best reachable loss for every budget, with three real models placed on their own (N, D).
 * Loss here is in nats per token on the paper's data; only differences matter.
 *
 *   AI.widgets.scaling() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  scLabel: { en: "Loss against model size for a fixed compute budget", nl: "Loss tegen modelgrootte bij een vast computebudget" },
  scLabel2: { en: "The lowest loss reachable for each compute budget, with three real models", nl: "De laagste bereikbare loss voor elk computebudget, met drie echte modellen" },
  scC: { en: "Compute budget C (FLOP)", nl: "Computebudget C (FLOP)" },
  scN: { en: "parameters N", nl: "parameters N" },
  scLoss: { en: "predicted loss", nl: "voorspelde loss" },
  scCompute: { en: "training compute C (FLOP)", nl: "trainingscompute C (FLOP)" },
  scBest: { en: "best size", nl: "beste grootte" },
  scFrontier: { en: "compute-optimal", nl: "compute-optimaal" },
  scOpt: { en: "Best for this budget: {n} parameters trained on {d} tokens ({r} tokens per parameter), loss {l}.", nl: "Het best voor dit budget: {n} parameters getraind op {d} tokens ({r} tokens per parameter), loss {l}." },
  scTry: { en: "Point at the left chart to try another size for the same budget.", nl: "Wijs in de linkergrafiek een andere grootte aan voor hetzelfde budget." },
  scHere: { en: "{n} parameters on {d} tokens: loss {l} (best possible {best}).", nl: "{n} parameters op {d} tokens: loss {l} (best mogelijk {best})." },
});

AI.widgets.scaling = function () {
  const E = 1.69;
  const A = 406.4;
  const B = 410.7;
  const ALPHA = 0.34;
  const BETA = 0.28;
  const loss = (n, d) => E + A / Math.pow(n, ALPHA) + B / Math.pow(d, BETA);
  const MODELS = [
    { name: "GPT-3", n: 175e9, d: 300e9, dx: -8, dy: -8 },
    { name: "Gopher", n: 280e9, d: 300e9, dx: 8, dy: -10 },
    { name: "Chinchilla", n: 70e9, d: 1.4e12, dx: 8, dy: 14 },
  ];
  const s = { logC: 23.5, hover: null };

  function optimum(c) {
    let best = null;
    for (let e = 6; e <= 14; e += 0.005) {
      const n = Math.pow(10, e);
      const l = loss(n, c / (6 * n));
      if (!best || l < best.l) best = { n, d: c / (6 * n), l };
    }
    return best;
  }

  const left = AI.canvas(420, 280, AI.t("scLabel"));
  const right = AI.canvas(420, 280, AI.t("scLabel2"));
  const info = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const hoverInfo = AI.el("p", { class: "ai-small ai-muted", text: AI.t("scTry") });
  let leftMap = null;

  function draw() {
    const c = Math.pow(10, s.logC);
    const opt = optimum(c);
    const curve = [];
    for (let e = 7; e <= 13; e += 0.05) {
      const n = Math.pow(10, e);
      const d = c / (6 * n);
      if (d >= 1e6) curve.push([n, loss(n, d)]);
    }
    const ys = curve.map((p) => p[1]);
    const points = [{ x: opt.n, y: opt.l, color: AI.color.get("--accent"), label: AI.t("scBest") }];
    if (s.hover) {
      const d = c / (6 * s.hover);
      if (d >= 1e6) points.push({ x: s.hover, y: loss(s.hover, d), color: AI.color.get("--ai-c0") });
    }
    leftMap = AI.chart(left, {
      x: { min: 1e7, max: 1e13, log: true, label: AI.t("scN") },
      y: { min: Math.max(1.6, opt.l - 0.15), max: Math.min(Math.max(...ys), opt.l + 1.2), label: AI.t("scLoss") },
      series: [{ points: curve, color: AI.color.get("--ai-c1") }],
      points,
    });
    const frontier = [];
    for (let e = 18; e <= 27; e += 0.1) frontier.push([Math.pow(10, e), optimum(Math.pow(10, e)).l]);
    AI.chart(right, {
      x: { min: 1e18, max: 1e27, log: true, label: AI.t("scCompute"), ticks: [1e18, 1e20, 1e22, 1e24, 1e26] },
      y: { min: 1.7, max: 3.6, label: AI.t("scLoss") },
      series: [{ points: frontier, color: AI.color.get("--ai-c1"), label: AI.t("scFrontier"), labelAt: 20, labelDy: -10 }],
      vlines: [{ x: c, color: "rgba(227,193,73,0.6)" }],
      points: MODELS.map((m) => ({ x: 6 * m.n * m.d, y: loss(m.n, m.d), color: m.name === "Chinchilla" ? AI.color.get("--ai-c2") : AI.color.get("--ai-c0"), label: m.name, dx: m.dx, dy: m.dy })),
    });
    info.textContent = AI.t("scOpt", { n: AI.fmtBig(opt.n), d: AI.fmtBig(opt.d), r: Math.round(opt.d / opt.n), l: AI.format(opt.l, 3) });
    if (s.hover) {
      const d = c / (6 * s.hover);
      hoverInfo.textContent = AI.t("scHere", { n: AI.fmtBig(s.hover), d: AI.fmtBig(d), l: AI.format(loss(s.hover, d), 3), best: AI.format(opt.l, 3) });
    }
  }

  left.node.addEventListener("pointermove", (event) => {
    if (!leftMap) return;
    const rect = left.node.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * left.w;
    s.hover = AI.clamp(leftMap.inv(px), 1e7, 1e13);
    draw();
  });

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ad-charts" }, left.node, right.node),
    info,
    hoverInfo,
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("scC"), min: 19, max: 26, step: 0.1, value: s.logC, format: (v) => AI.fmtBig(Math.pow(10, v)), onInput: (v) => ((s.logC = v), (s.hover = null), (hoverInfo.textContent = AI.t("scTry")), draw()) })
    )
  );
  draw();
  root.test = { loss, optimum, state: s };
  return root;
};
