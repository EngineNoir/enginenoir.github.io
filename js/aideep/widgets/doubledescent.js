/*
 * widgets/doubledescent.js: double descent with random features (Belkin et al. 2019).
 *
 * 12 noisy training points of a curve. The model is y = Σ wⱼ·relu(aⱼ·x + bⱼ) with p random
 * features (aⱼ, bⱼ fixed at random, only the weights w are fitted): a two-layer network where only
 * the last layer learns. For each p we fit w by least squares; when there are more features than
 * points (p > 12) there are many exact fits, and we take the one with the smallest weights (the
 * "minimum-norm" fit, which is also what gradient descent from zero finds). With ridge (λ > 0) we
 * minimise squared error + λ·|w|².
 *
 * The test error (on 200 fresh points, averaged over 20 random draws of the features) first falls,
 * then shoots up around p = 12 (exactly enough to fit every point, including the noise), and then
 * falls again: the classical U-curve and the modern "bigger is better" regime in one picture.
 *
 *   AI.widgets.doubledescent() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  ddLabel: { en: "Test error against the number of features", nl: "Testfout tegen het aantal features" },
  ddFitLabel: { en: "The training points, the true curve and the fitted model", nl: "De trainingspunten, de echte kromme en het gefitte model" },
  ddNoise: { en: "Noise in the training data", nl: "Ruis in de trainingsdata" },
  ddRidge: { en: "Ridge regularisation λ", nl: "Ridge-regularisatie λ" },
  ddP: { en: "Features in the model shown (p)", nl: "Features in het getoonde model (p)" },
  ddFeatures: { en: "features p (log scale)", nl: "features p (logaritmische schaal)" },
  ddErr: { en: "test error", nl: "testfout" },
  ddPoints: { en: "training points: 12", nl: "trainingspunten: 12" },
  ddTrue: { en: "true curve", nl: "echte kromme" },
  ddModel: { en: "model", nl: "model" },
  ddInfo: { en: "With p = {p}: training error {train}, test error {test}.", nl: "Met p = {p}: trainingsfout {train}, testfout {test}." },
});

AI.widgets.doubledescent = function () {
  const N = 12;
  const PS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 18, 20, 24, 30, 40, 60, 100, 200, 400];
  const s = { noise: 0.2, ridge: 0, p: 12 };
  const truth = (x) => Math.sin(Math.PI * x) + 0.3 * x;

  function data(seed) {
    const rnd = AI.rng(seed);
    const xs = Array.from({ length: N }, () => rnd() * 2 - 1);
    return { xs, ys: xs.map((x) => truth(x) + s.noise * rnd.normal()) };
  }
  const TEST = Array.from({ length: 200 }, (_, i) => -1 + (2 * i + 1) / 200);

  function features(seed, p) {
    const rnd = AI.rng(1000 + seed);
    return Array.from({ length: p }, () => [rnd.normal() * 2, rnd() * 4 - 2]);
  }
  const phi = (f, x) => f.map(([a, b]) => Math.max(0, a * x + b));

  /* solve M·z = v (Gaussian elimination with partial pivoting) */
  function solve(M, v) {
    const n = v.length;
    const a = M.map((row, i) => [...row, v[i]]);
    for (let c = 0; c < n; c++) {
      let piv = c;
      for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[piv][c])) piv = r;
      [a[c], a[piv]] = [a[piv], a[c]];
      const d = a[c][c] || 1e-12;
      for (let r = c + 1; r < n; r++) {
        const f = a[r][c] / d;
        if (f) for (let k = c; k <= n; k++) a[r][k] -= f * a[c][k];
      }
    }
    const z = Array(n).fill(0);
    for (let r = n - 1; r >= 0; r--) {
      let sum = a[r][n];
      for (let k = r + 1; k < n; k++) sum -= a[r][k] * z[k];
      z[r] = sum / (a[r][r] || 1e-12);
    }
    return z;
  }

  /* least squares with ridge λ (λ → 0 gives the minimum-norm fit) */
  function fit(feat, d) {
    const X = d.xs.map((x) => phi(feat, x));
    const p = feat.length;
    const lam = Math.max(s.ridge, 1e-9);
    if (p <= N) {
      const M = Array.from({ length: p }, (_, i) => Array.from({ length: p }, (_, j) => X.reduce((a, row) => a + row[i] * row[j], 0) + (i === j ? lam : 0)));
      const v = Array.from({ length: p }, (_, i) => X.reduce((a, row, k) => a + row[i] * d.ys[k], 0));
      return solve(M, v);
    }
    const K = X.map((ri, i) => X.map((rj, j) => ri.reduce((a, v, k) => a + v * rj[k], 0) + (i === j ? lam : 0)));
    const alpha = solve(K, d.ys);
    return Array.from({ length: p }, (_, j) => X.reduce((a, row, i) => a + row[j] * alpha[i], 0));
  }
  const predict = (feat, w, x) => phi(feat, x).reduce((a, v, j) => a + v * w[j], 0);
  const mse = (feat, w, xs, ys) => xs.reduce((a, x, i) => a + (predict(feat, w, x) - ys[i]) ** 2, 0) / xs.length;

  const curve = AI.canvas(560, 260, AI.t("ddLabel"));
  const fitView = AI.canvas(560, 220, AI.t("ddFitLabel"));
  const info = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  function draw() {
    const SEEDS = 20;
    const testYs = TEST.map(truth);
    const errs = PS.map((p) => {
      let sum = 0;
      for (let seed = 0; seed < SEEDS; seed++) {
        const d = data(seed);
        const f = features(seed, p);
        sum += mse(f, fit(f, d), TEST, testYs);
      }
      return [p, Math.max(1e-3, sum / SEEDS)];
    });
    const maxErr = Math.min(1e3, Math.max(...errs.map((e) => e[1])));
    AI.chart(curve, {
      x: { min: 1, max: 400, log: true, label: AI.t("ddFeatures"), ticks: [1, 3, 12, 40, 100, 400], format: String },
      y: { min: 1e-3, max: Math.pow(10, Math.ceil(Math.log10(maxErr))), log: true, label: AI.t("ddErr") },
      series: [{ points: errs, color: AI.color.get("--ai-c1"), dots: true }],
      vlines: [{ x: N, label: AI.t("ddPoints") }, { x: s.p, color: "rgba(231,102,36,0.7)" }],
    });
    // one fitted model (the first random draw)
    const d = data(0);
    const f = features(0, s.p);
    const w = fit(f, d);
    const xs = [];
    for (let x = -1; x <= 1.0001; x += 0.01) xs.push(x);
    AI.chart(fitView, {
      x: { min: -1, max: 1, label: "x" },
      y: { min: -2.5, max: 2.5 },
      series: [
        { points: xs.map((x) => [x, truth(x)]), color: AI.color.get("--text-dim"), dash: [4, 4], label: AI.t("ddTrue"), labelAt: 20 },
        { points: xs.map((x) => [x, AI.clamp(predict(f, w, x), -9, 9)]), color: AI.color.get("--ai-c0"), label: AI.t("ddModel") },
      ],
      points: d.xs.map((x, i) => ({ x, y: d.ys[i], color: AI.color.get("--ai-c1"), r: 4 })),
    });
    info.textContent = AI.t("ddInfo", { p: s.p, train: AI.format(mse(f, w, d.xs, d.ys), 3), test: AI.format(mse(f, w, TEST, TEST.map(truth)), 3) });
  }

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ad-charts" }, curve.node, fitView.node),
    info,
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("ddP"), min: 0, max: PS.length - 1, value: PS.indexOf(s.p), format: (i) => String(PS[i]), onInput: (i) => ((s.p = PS[i]), draw()) }),
      AI.slider({ label: AI.t("ddNoise"), min: 0, max: 0.5, step: 0.05, value: s.noise, format: (v) => AI.format(v, 2), onInput: (v) => ((s.noise = v), draw()) }),
      AI.slider({ label: AI.t("ddRidge"), min: -6, max: 0, step: 0.5, value: -6, format: (v) => (v <= -6 ? "0" : AI.fmtBig(Math.pow(10, v))), onInput: (v) => ((s.ridge = v <= -6 ? 0 : Math.pow(10, v)), draw()) })
    )
  );
  draw();
  root.test = { state: s, fit, features, data, draw };
  return root;
};
