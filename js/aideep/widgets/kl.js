/*
 * widgets/kl.js: forward and reverse KL divergence, fitting one bell curve to two bumps.
 *
 * The target p has two bumps (a mixture of two normal distributions). We fit a single normal
 * distribution q in two ways:
 *   forward KL(p ‖ q) = Σ p · log(p / q)   punishes q for being small where p is large, so q
 *                                          covers everything ("mass-covering"): the q that matches
 *                                          the mean and spread of p. Maximum-likelihood training
 *                                          (pre-training on text) minimises this one.
 *   reverse KL(q ‖ p) = Σ q · log(q / p)   punishes q for putting mass where p is small, so q
 *                                          picks one bump ("mode-seeking"). The KL penalty in RLHF
 *                                          and variational inference use this direction.
 * The forward fit is exact; the reverse fit is found by a grid search. Integrals are sums over a
 * fine grid.
 *
 *   AI.widgets.kl() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  klLabel: { en: "The target with two bumps and the two single-bump fits", nl: "Het doel met twee bulten en de twee fits met één bult" },
  klSep: { en: "Distance between the bumps", nl: "Afstand tussen de bulten" },
  klWeight: { en: "Weight of the right bump", nl: "Gewicht van de rechterbult" },
  klX: { en: "x", nl: "x" },
  klDensity: { en: "probability density", nl: "kansdichtheid" },
  klP: { en: "target p", nl: "doel p" },
  klF: { en: "min KL(p‖q): covers both", nl: "min KL(p‖q): dekt beide" },
  klR: { en: "min KL(q‖p): picks one", nl: "min KL(q‖p): kiest er één" },
  klValues: { en: "Forward fit: KL(p‖q) = {f1}, KL(q‖p) = {f2}. Reverse fit: KL(p‖q) = {r1}, KL(q‖p) = {r2}.", nl: "Voorwaartse fit: KL(p‖q) = {f1}, KL(q‖p) = {f2}. Omgekeerde fit: KL(p‖q) = {r1}, KL(q‖p) = {r2}." },
});

AI.widgets.kl = function () {
  const s = { m: 3, w: 0.5 };
  const XS = [];
  for (let x = -10; x <= 10; x += 0.05) XS.push(x);
  const DX = 0.05;
  const normal = (x, mu, sd) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
  const target = (x) => (1 - s.w) * normal(x, -s.m, 1) + s.w * normal(x, s.m, 1);
  const kl = (a, b) => {
    let sum = 0;
    for (const x of XS) {
      const pa = a(x);
      if (pa > 1e-12) sum += pa * Math.log(pa / Math.max(b(x), 1e-300)) * DX;
    }
    return sum;
  };

  function fits() {
    // forward: moment matching
    const mean = s.w * s.m - (1 - s.w) * s.m;
    const second = 1 + s.m * s.m; // E[x²] of each bump around 0 is 1 + m²
    const fwd = { mu: mean, sd: Math.sqrt(second - mean * mean) };
    // reverse: grid search over the mean and spread
    let best = null;
    for (let mu = -7; mu <= 7; mu += 0.1) {
      for (let sd = 0.4; sd <= 6; sd += 0.1) {
        const q = (x) => normal(x, mu, sd);
        const v = kl(q, target);
        if (!best || v < best.v) best = { mu, sd, v };
      }
    }
    return { fwd, rev: { mu: best.mu, sd: best.sd } };
  }

  const canvas = AI.canvas(560, 280, AI.t("klLabel"));
  const values = AI.el("p", { class: "ai-small ai-muted", attrs: { "aria-live": "polite" } });

  function draw() {
    const f = fits();
    const qf = (x) => normal(x, f.fwd.mu, f.fwd.sd);
    const qr = (x) => normal(x, f.rev.mu, f.rev.sd);
    const curve = (fn) => XS.filter((_, i) => i % 2 === 0).map((x) => [x, fn(x)]);
    const peak = Math.max(...XS.map(target), ...XS.map(qr), ...XS.map(qf));
    AI.chart(canvas, {
      x: { min: -8, max: 8, label: AI.t("klX") },
      y: { min: 0, max: peak * 1.15, label: AI.t("klDensity") },
      series: [
        { points: curve(target), color: AI.color.get("--text"), width: 3, label: AI.t("klP"), labelAt: 100 - Math.round(s.m * 10), labelDy: -10 },
        { points: curve(qf), color: AI.color.get("--ai-c1"), dash: [6, 4], label: AI.t("klF"), labelAt: 140, labelDy: 14 },
        { points: curve(qr), color: AI.color.get("--ai-c0"), label: AI.t("klR"), labelAt: Math.round((f.rev.mu + 10) * 10), labelDy: -24 },
      ],
    });
    values.textContent = AI.t("klValues", { f1: AI.format(kl(target, qf), 2), f2: AI.format(kl(qf, target), 2), r1: AI.format(kl(target, qr), 2), r2: AI.format(kl(qr, target), 2) });
  }

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node, values),
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("klSep"), min: 0, max: 5, step: 0.25, value: s.m, format: (v) => AI.format(2 * v, 1), onInput: (v) => ((s.m = v), draw()) }),
      AI.slider({ label: AI.t("klWeight"), min: 0.1, max: 0.9, step: 0.05, value: s.w, format: (v) => AI.percent(v), onInput: (v) => ((s.w = v), draw()) })
    )
  );
  draw();
  root.test = { fits, kl, state: s };
  return root;
};
