/*
 * widgets/superposition.js: the toy model of superposition (Elhage et al. 2022), trained live.
 *
 * Five features must pass through a hidden layer of only two neurons and be rebuilt afterwards:
 *   h = W·x   (5 → 2),   x' = ReLU(Wᵀ·h + b)   (2 → 5)
 * Each feature is zero with probability S (the sparsity) and otherwise a random number in [0, 1].
 * Feature i matters 0.75^i as much as feature 1 (importance). The loss is Σ importance·(x − x')².
 * Training is Adam on batches of 256 samples, all in this browser.
 *
 * With dense features (S near 0) the model stores the two most important features in its two
 * dimensions and ignores the rest. With sparse features it squeezes all five into the plane, at
 * angles (often a pentagon): more features than neurons, "in superposition". Because features
 * rarely appear together, the interference between them costs little, and ReLU filters it out.
 * This is one reason single neurons in real models are hard to interpret (polysemanticity).
 *
 *   AI.widgets.superposition() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  spLabel: { en: "The five feature directions in the two-dimensional hidden layer", nl: "De vijf featurerichtingen in de tweedimensionale verborgen laag" },
  spSparsity: { en: "Sparsity S: chance that a feature is 0", nl: "Sparsity S: kans dat een feature 0 is" },
  spTrain: { en: "Train", nl: "Train" },
  spPause: { en: "Pause", nl: "Pauze" },
  spNew: { en: "New random start", nl: "Nieuwe willekeurige start" },
  spSteps: { en: "Training steps", nl: "Trainingsstappen" },
  spLoss: { en: "Loss", nl: "Loss" },
  spFeature: { en: "feature {i}", nl: "feature {i}" },
  spNorms: { en: "How strongly each feature is stored (length of its arrow)", nl: "Hoe sterk elke feature is opgeslagen (lengte van de pijl)" },
  spIn: { en: "Features stored (length > 0.5): {n} of 5 in 2 dimensions.", nl: "Opgeslagen features (lengte > 0,5): {n} van 5 in 2 dimensies." },
});

AI.widgets.superposition = function () {
  const F = 5;
  const M = 2;
  const IMP = Array.from({ length: F }, (_, i) => Math.pow(0.75, i));
  const s = { S: 0.9, steps: 0, loss: null, running: false };
  let rnd;
  let W;
  let b;
  let adam;

  function init() {
    rnd = AI.rng(Math.floor(Math.random() * 1e9));
    W = Array.from({ length: M }, () => Array.from({ length: F }, () => rnd.normal() * 0.3));
    b = Array(F).fill(0);
    adam = { t: 0, mW: W.map((r) => r.map(() => 0)), vW: W.map((r) => r.map(() => 0)), mb: b.map(() => 0), vb: b.map(() => 0) };
    s.steps = 0;
    s.loss = null;
  }

  function step() {
    const B = 256;
    const gW = W.map((r) => r.map(() => 0));
    const gb = Array(F).fill(0);
    let loss = 0;
    for (let n = 0; n < B; n++) {
      const x = Array.from({ length: F }, () => (rnd() < s.S ? 0 : rnd()));
      const h = W.map((row) => row.reduce((a, w, k) => a + w * x[k], 0));
      const dz = Array(F);
      for (let i = 0; i < F; i++) {
        const z = W[0][i] * h[0] + W[1][i] * h[1] + b[i];
        const y = Math.max(0, z);
        const err = y - x[i];
        loss += IMP[i] * err * err;
        dz[i] = z > 0 ? 2 * IMP[i] * err : 0;
      }
      const dh = [0, 0];
      for (let i = 0; i < F; i++) {
        gb[i] += dz[i];
        for (let j = 0; j < M; j++) {
          gW[j][i] += dz[i] * h[j];
          dh[j] += W[j][i] * dz[i];
        }
      }
      for (let j = 0; j < M; j++) for (let k = 0; k < F; k++) gW[j][k] += dh[j] * x[k];
    }
    // Adam
    const lr = 0.01;
    adam.t += 1;
    const c1 = 1 - Math.pow(0.9, adam.t);
    const c2 = 1 - Math.pow(0.999, adam.t);
    const upd = (val, g, m, v, set) => {
      const mm = 0.9 * m + 0.1 * g;
      const vv = 0.999 * v + 0.001 * g * g;
      set(val - (lr * (mm / c1)) / (Math.sqrt(vv / c2) + 1e-8), mm, vv);
    };
    for (let j = 0; j < M; j++)
      for (let k = 0; k < F; k++)
        upd(W[j][k], gW[j][k] / B, adam.mW[j][k], adam.vW[j][k], (v, m, vv) => ((W[j][k] = v), (adam.mW[j][k] = m), (adam.vW[j][k] = vv)));
    for (let i = 0; i < F; i++) upd(b[i], gb[i] / B, adam.mb[i], adam.vb[i], (v, m, vv) => ((b[i] = v), (adam.mb[i] = m), (adam.vb[i] = vv)));
    s.steps += 1;
    s.loss = loss / B;
  }

  const canvas = AI.canvas(320, 320, AI.t("spLabel"));
  const meters = AI.el("div", { class: "ad-meters" });
  const stats = AI.el("div", { class: "ai-stats" });
  const verdict = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const colors = ["--ai-k1", "--ai-k2", "--ai-k3", "--ai-k4", "--ai-k5"];

  function draw() {
    const { ctx, w, h } = canvas;
    ctx.fillStyle = AI.color.get("--ai-plot-bg");
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const R = w / 2 - 30;
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.beginPath();
    ctx.arc(cx, cy, R / 1.5, 0, Math.PI * 2);
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();
    ctx.font = "600 11px system-ui, sans-serif";
    for (let i = F - 1; i >= 0; i--) {
      const x = cx + (W[0][i] * R) / 1.5;
      const y = cy - (W[1][i] * R) / 1.5;
      ctx.strokeStyle = AI.color.get(colors[i]);
      ctx.fillStyle = AI.color.get(colors[i]);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillText(String(i + 1), x + (x >= cx ? 6 : -12), y + (y >= cy ? 12 : -4));
    }
    ctx.lineWidth = 1;
    const norms = Array.from({ length: F }, (_, i) => Math.hypot(W[0][i], W[1][i]));
    AI.fill(meters, norms.map((n, i) => AI.meter(AI.t("spFeature", { i: i + 1 }), n / 1.5, AI.format(n, 2), "is-k" + (i + 1))));
    AI.fill(
      stats,
      AI.el("span", null, AI.t("spSteps"), " ", AI.el("strong", { text: String(s.steps) })),
      AI.el("span", null, AI.t("spLoss"), " ", AI.el("strong", { text: s.loss == null ? "–" : AI.format(s.loss, 4) }))
    );
    verdict.textContent = s.steps ? AI.t("spIn", { n: norms.filter((n) => n > 0.5).length }) : "";
  }

  let loop = null;
  const trainBtn = AI.button(AI.t("spTrain"), () => {
    if (loop) {
      loop.stop();
      loop = null;
      trainBtn.textContent = AI.t("spTrain");
      return;
    }
    trainBtn.textContent = AI.t("spPause");
    const until = s.steps + 6000;
    loop = AI.loop(canvas.node, () => {
      for (let k = 0; k < 20; k++) step();
      draw();
      if (s.steps >= until) {
        loop.stop();
        loop = null;
        trainBtn.textContent = AI.t("spTrain");
      }
    });
  });

  init();
  const root = AI.el(
    "div",
    { class: "ad-layout ad-two" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node, stats, verdict),
    AI.el(
      "div",
      { class: "ai-controls" },
      AI.slider({ label: AI.t("spSparsity"), min: 0, max: 0.99, step: 0.01, value: s.S, format: (v) => AI.percent(v), onInput: (v) => (s.S = v) }),
      AI.el("div", { class: "ai-actions" }, trainBtn, AI.button(AI.t("spNew"), () => (init(), draw()), "btn-outline")),
      AI.el("p", { class: "ad-subtitle", text: AI.t("spNorms") }),
      meters
    )
  );
  draw();
  root.test = { state: s, step, init, W: () => W, draw };
  return root;
};
