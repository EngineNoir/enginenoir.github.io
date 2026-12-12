/*
 * widgets/probe.js: a linear probe on (made-up) activations, and steering along its direction.
 *
 * Every dot is the activation of a model on one statement, flattened to two numbers: across, a
 * direction that tracks whether the statement is true (with noise); up, a direction that tracks
 * the topic (geography high, arithmetic low). Real activations have thousands of dimensions; the
 * idea is the same (Alain & Bengio 2016; Marks & Tegmark 2023).
 *
 * A probe is a logistic regression trained to read "true or false" from the activations. If the
 * training statements are confounded (most true ones are about geography), the probe partly
 * learns "geography" instead of "true", and does worse on balanced test statements: a probe finds
 * what correlates with the label, not necessarily what the model uses.
 * Steering adds α times the probe's direction to one activation: if the model's later layers read
 * that direction, its behaviour changes (activation steering, Turner et al. 2023).
 *
 *   AI.widgets.probe() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  prLabel: { en: "Activations of statements: blue = true, orange = false; the probe's boundary and direction", nl: "Activaties van beweringen: blauw = waar, oranje = onwaar; de grens en de richting van de probe" },
  prConfound: { en: "Training data confounded (most true statements are about geography)", nl: "Trainingsdata met een verstorende factor (de meeste ware beweringen gaan over aardrijkskunde)" },
  prTrain: { en: "Train the probe", nl: "Train de probe" },
  prTrainAcc: { en: "Accuracy on training statements", nl: "Nauwkeurigheid op trainingsbeweringen" },
  prTestAcc: { en: "Accuracy on balanced test statements", nl: "Nauwkeurigheid op gebalanceerde testbeweringen" },
  prAngle: { en: "Angle between the probe and the real truth direction: {a}°", nl: "Hoek tussen de probe en de echte richting van waarheid: {a}°" },
  prPick: { en: "Click a dot to select a statement.", nl: "Klik op een punt om een bewering te kiezen." },
  prSteer: { en: "Steer the selected activation along the probe direction (α)", nl: "Stuur de gekozen activatie langs de richting van de probe (α)" },
  prSays: { en: "\"{s}\" is {t}. The probe reads it as true with probability {p}.", nl: "\"{s}\" is {t}. De probe leest het als waar met kans {p}." },
  prTrue: { en: "true", nl: "waar" },
  prFalse: { en: "false", nl: "onwaar" },
  prTruth: { en: "truth →", nl: "waarheid →" },
  prTopic: { en: "topic: geography ↑", nl: "onderwerp: aardrijkskunde ↑" },
});

AI.widgets.probe = function () {
  const GEO = [
    [{ en: "Paris is in France", nl: "Parijs ligt in Frankrijk" }, 1], [{ en: "Lima is in Peru", nl: "Lima ligt in Peru" }, 1], [{ en: "The Nile is in Africa", nl: "De Nijl ligt in Afrika" }, 1], [{ en: "Oslo is in Norway", nl: "Oslo ligt in Noorwegen" }, 1], [{ en: "Rome is in Spain", nl: "Rome ligt in Spanje" }, 0], [{ en: "Cairo is in Chile", nl: "Caïro ligt in Chili" }, 0], [{ en: "Tokyo is in Kenya", nl: "Tokio ligt in Kenia" }, 0], [{ en: "Bern is in Canada", nl: "Bern ligt in Canada" }, 0],
  ];
  const MATH = [
    ["2 + 2 = 4", 1], ["7 × 6 = 42", 1], ["9 − 3 = 6", 1], ["10 / 2 = 5", 1], ["3 + 5 = 9", 0], ["6 × 7 = 48", 0], ["8 − 1 = 6", 0], ["12 / 4 = 2", 0],
  ];
  const s = { confound: true, w: null, sel: null, alpha: 0 };
  const sigmoid = (z) => 1 / (1 + Math.exp(-z));

  function dataset(seed, confound) {
    const rnd = AI.rng(seed);
    const out = [];
    const make = (text, label, geo) => ({ text, label, x: [(label ? 1 : -1) * 0.8 + rnd.normal() * 0.6, (geo ? 1 : -1) * 1.1 + rnd.normal() * 0.3] });
    for (let i = 0; i < 60; i++) {
      const label = i % 2;
      const geo = confound ? (rnd() < 0.85 ? label === 1 : label === 0) : rnd() < 0.5;
      const pool = (geo ? GEO : MATH).filter((st) => st[1] === label);
      const st = pool[rnd.int(pool.length)];
      out.push(make(st[0], label, geo));
    }
    return out;
  }
  const test = dataset(99, false);
  let train = dataset(5, s.confound);

  function fit() {
    let w = [0, 0, 0];
    for (let it = 0; it < 800; it++) {
      const g = [0, 0, 0];
      for (const d of train) {
        const e = d.label - sigmoid(w[0] * d.x[0] + w[1] * d.x[1] + w[2]);
        g[0] += e * d.x[0];
        g[1] += e * d.x[1];
        g[2] += e;
      }
      w = w.map((v, k) => v + (0.5 * g[k]) / train.length - 0.002 * (k < 2 ? v : 0));
    }
    s.w = w;
  }
  const prob = (x) => (s.w ? sigmoid(s.w[0] * x[0] + s.w[1] * x[1] + s.w[2]) : 0.5);
  const acc = (data) => data.filter((d) => (prob(d.x) > 0.5) === Boolean(d.label)).length / data.length;
  const steered = (d) => {
    if (!s.w || d !== s.sel) return d.x;
    const n = Math.hypot(s.w[0], s.w[1]) || 1;
    return [d.x[0] + (s.alpha * s.w[0]) / n, d.x[1] + (s.alpha * s.w[1]) / n];
  };

  const canvas = AI.canvas(420, 420, AI.t("prLabel"));
  const meters = AI.el("div", { class: "ad-meters" });
  const angle = AI.el("p", { class: "ai-small ai-muted" });
  const says = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" }, text: AI.t("prPick") });
  const S = 2.6;
  const toPx = (x) => [((x[0] + S) / (2 * S)) * canvas.w, ((S - x[1]) / (2 * S)) * canvas.h];

  function draw() {
    const { ctx, w, h } = canvas;
    if (s.w) AI.plot.field(ctx, w, (px, py) => prob([px * S, py * S]) * 2 - 1, 42);
    else {
      ctx.fillStyle = AI.color.get("--ai-plot-bg");
      ctx.fillRect(0, 0, w, h);
    }
    ctx.fillStyle = AI.color.get("--text-dim");
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillText(AI.t("prTruth"), w - 52, h / 2 - 6);
    ctx.fillText(AI.t("prTopic"), w / 2 + 6, 14);
    const c0 = AI.color.get("--ai-c0");
    const c1 = AI.color.get("--ai-c1");
    for (const d of train) {
      const [px, py] = toPx(steered(d));
      ctx.fillStyle = d.label ? c1 : c0;
      ctx.strokeStyle = AI.color.get("--ai-plot-bg");
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, d === s.sel ? 8 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (d === s.sel) {
        ctx.strokeStyle = AI.color.get("--accent");
        ctx.beginPath();
        ctx.arc(px, py, 12, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    if (s.w) {
      const n = Math.hypot(s.w[0], s.w[1]);
      const [ox, oy] = toPx([0, 0]);
      const [ex, ey] = toPx([(1.8 * s.w[0]) / n, (1.8 * s.w[1]) / n]);
      ctx.strokeStyle = AI.color.get("--accent");
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.lineWidth = 1;
      AI.fill(meters, AI.meter(AI.t("prTrainAcc"), acc(train), AI.percent(acc(train)), "is-c1"), AI.meter(AI.t("prTestAcc"), acc(test), AI.percent(acc(test)), "is-c2"));
      angle.textContent = AI.t("prAngle", { a: Math.round((Math.abs(Math.atan2(s.w[1], s.w[0])) * 180) / Math.PI) });
    } else AI.fill(meters);
    if (s.sel) says.textContent = AI.t("prSays", { s: AI.L(s.sel.text), t: AI.t(s.sel.label ? "prTrue" : "prFalse"), p: AI.percent(prob(steered(s.sel))) });
  }

  canvas.node.addEventListener("click", (event) => {
    const rect = canvas.node.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * canvas.w;
    const py = ((event.clientY - rect.top) / rect.height) * canvas.h;
    let best = null;
    let bd = 400;
    for (const d of train) {
      const [x, y] = toPx(steered(d));
      const dist = (x - px) ** 2 + (y - py) ** 2;
      if (dist < bd) ((bd = dist), (best = d));
    }
    if (best) {
      s.sel = best;
      s.alpha = 0;
      steer.set(0);
      draw();
    }
  });

  const steer = AI.slider({ label: AI.t("prSteer"), min: -3, max: 3, step: 0.1, value: 0, format: (v) => AI.format(v, 1), onInput: (v) => ((s.alpha = v), draw()) });
  const root = AI.el(
    "div",
    { class: "ad-layout ad-two" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node, says),
    AI.el(
      "div",
      { class: "ai-controls" },
      AI.toggle({ label: AI.t("prConfound"), checked: s.confound, onChange: (v) => ((s.confound = v), (train = dataset(5, v)), (s.sel = null), s.w && fit(), draw()) }),
      AI.el("div", { class: "ai-actions" }, AI.button(AI.t("prTrain"), () => (fit(), draw()))),
      meters,
      angle,
      steer
    )
  );
  draw();
  root.test = { state: s, fit, acc: () => [acc(train), acc(test)] };
  return root;
};
