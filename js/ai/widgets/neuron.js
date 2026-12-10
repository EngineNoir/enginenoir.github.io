/*
 * widgets/neuron.js: one artificial neuron (a perceptron [Rosenblatt 1958]).
 * Students set the two weights and the bias by hand and see which points it puts in which
 * class, or let it learn by itself. On XOR it cannot succeed: one neuron can only draw one
 * straight line [Minsky & Papert 1969].
 *
 *   AI.widgets.neuron({ dataset: "blobs" | "xor" }) → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.widgets.neuron = function (options) {
  const SIZE = 280;
  const state = { w1: 1, w2: -0.4, b: 0, act: "sigmoid", kind: (options && options.dataset) || "blobs", picked: null };
  let points = AI.data.make(state.kind, { n: 60, seed: 5, noise: 0.1 });
  const z = (x, y) => state.w1 * x + state.w2 * y + state.b;
  const output = (v) => AI.nn.ACTIVATIONS[state.act].f(v);

  const plot = AI.canvas(SIZE, SIZE, AI.t("neuronPlotLabel"));
  const actPlot = AI.canvas(220, 120, AI.t("activationPlotLabel"));
  const formula = AI.el("p", { class: "ai-formula", attrs: { "aria-live": "polite" } });
  const score = AI.el("p", { class: "ai-stat" });
  const learnNote = AI.el("p", { class: "ai-muted", attrs: { "aria-live": "polite" } });

  const fmt = (v) => AI.format(v, 2);
  const sliders = {
    w1: AI.slider({ label: AI.t("weight1"), min: -4, max: 4, step: 0.05, value: state.w1, format: fmt, onInput: (v) => ((state.w1 = v), draw()) }),
    w2: AI.slider({ label: AI.t("weight2"), min: -4, max: 4, step: 0.05, value: state.w2, format: fmt, onInput: (v) => ((state.w2 = v), draw()) }),
    b: AI.slider({ label: AI.t("bias"), min: -3, max: 3, step: 0.05, value: state.b, format: fmt, onInput: (v) => ((state.b = v), draw()) }),
  };
  const actSelect = AI.select({
    label: AI.t("activation"),
    value: state.act,
    options: ["step", "sigmoid", "tanh", "relu"].map((a) => [a, AI.t("act_" + a)]),
    onChange: (v) => ((state.act = v), draw()),
  });
  const dataSelect = AI.select({
    label: AI.t("dataset"),
    value: state.kind,
    options: [["blobs", AI.t("data_blobs")], ["xor", AI.t("data_xor")]],
    onChange: (v) => {
      state.kind = v;
      points = AI.data.make(v, { n: 60, seed: 5, noise: 0.1 });
      state.picked = null;
      learnNote.textContent = "";
      draw();
    },
  });

  /* Gradient descent on this one neuron (with a sigmoid), animated. */
  let learning = null;
  function learn() {
    if (learning) return;
    let steps = 0;
    learning = AI.loop(plot.node, () => {
      for (let k = 0; k < 5; k++) {
        let g1 = 0;
        let g2 = 0;
        let gb = 0;
        for (const p of points) {
          const o = 1 / (1 + Math.exp(-z(p.x[0], p.x[1])));
          const d = o - p.y;
          g1 += d * p.x[0];
          g2 += d * p.x[1];
          gb += d;
        }
        const n = points.length;
        state.w1 = AI.clamp(state.w1 - 1.5 * (g1 / n), -4, 4);
        state.w2 = AI.clamp(state.w2 - 1.5 * (g2 / n), -4, 4);
        state.b = AI.clamp(state.b - 1.5 * (gb / n), -3, 3);
      }
      sliders.w1.set(state.w1);
      sliders.w2.set(state.w2);
      sliders.b.set(state.b);
      draw();
      if (++steps > 90) {
        learning.stop();
        learning = null;
        const acc = accuracy();
        learnNote.textContent = acc < 0.9 ? AI.t("neuronStuck", { pct: Math.round(acc * 100) }) : AI.t("neuronLearned", { pct: Math.round(acc * 100) });
      }
    });
  }

  function accuracy() {
    let right = 0;
    for (const p of points) if ((z(p.x[0], p.x[1]) > 0 ? 1 : 0) === p.y) right += 1;
    return right / points.length;
  }

  plot.node.addEventListener("click", (event) => {
    const r = plot.node.getBoundingClientRect();
    const [x, y] = AI.plot.fromCanvas(SIZE, ((event.clientX - r.left) / r.width) * SIZE, ((event.clientY - r.top) / r.height) * SIZE);
    // Pick the nearest data point.
    let best = null;
    let dist = Infinity;
    for (const p of points) {
      const d = (p.x[0] - x) ** 2 + (p.x[1] - y) ** 2;
      if (d < dist) [best, dist] = [p, d];
    }
    state.picked = best;
    draw();
  });

  function drawActivation() {
    const { ctx, w, h } = actPlot;
    ctx.clearRect(0, 0, w, h);
    const X = (v) => ((v + 4) / 8) * w;
    const lo = state.act === "tanh" ? -1 : 0;
    const hi = state.act === "relu" ? 4 : 1;
    const Y = (v) => h - 8 - ((v - lo) / (hi - lo)) * (h - 16);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(X(0) + 0.5, 0);
    ctx.lineTo(X(0) + 0.5, h);
    ctx.moveTo(0, Math.round(Y(0)) + 0.5);
    ctx.lineTo(w, Math.round(Y(0)) + 0.5);
    ctx.stroke();
    ctx.strokeStyle = AI.color.get("--ai-line");
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const v = -4 + (i / 160) * 8;
      const o = output(v);
      if (state.act === "step" && i && output(v - 0.05) !== o) ctx.moveTo(X(v), Y(o));
      i ? ctx.lineTo(X(v), Y(o)) : ctx.moveTo(X(v), Y(o));
    }
    ctx.stroke();
    if (state.picked) {
      const v = AI.clamp(z(state.picked.x[0], state.picked.x[1]), -4, 4);
      ctx.fillStyle = AI.color.get("--accent");
      ctx.beginPath();
      ctx.arc(X(v), Y(output(v)), 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = AI.color.get("--text-dim");
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillText(AI.t("weightedSum"), w - 92, h - 2);
  }

  function draw() {
    const { ctx } = plot;
    AI.plot.field(ctx, SIZE, (x, y) => Math.tanh(z(x, y) * 1.5), 56);
    AI.plot.axes(ctx, SIZE);
    AI.plot.points(ctx, SIZE, points);
    if (state.picked) {
      const [px, py] = AI.plot.toCanvas(SIZE, state.picked.x);
      ctx.strokeStyle = AI.color.get("--accent");
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.stroke();
      const [x, y] = state.picked.x;
      const sum = z(x, y);
      AI.fill(
        formula,
        AI.el("code", {
          text: `${fmt(state.w1)} × ${fmt(x)} + ${fmt(state.w2)} × ${fmt(y)} + ${fmt(state.b)} = ${fmt(sum)}  →  ${AI.t("act_" + state.act)}(${fmt(sum)}) = ${fmt(output(sum))}`,
        }),
        " ",
        AI.el("span", { text: AI.t("neuronSays", { cls: sum > 0 ? AI.t("classBlue") : AI.t("classOrange"), real: state.picked.y ? AI.t("classBlue") : AI.t("classOrange") }) })
      );
    } else formula.textContent = AI.t("neuronClickPoint");
    score.textContent = AI.t("accuracyIs", { pct: Math.round(accuracy() * 100) });
    drawActivation();
  }

  draw();
  return AI.el(
    "div",
    { class: "ai-split" },
    AI.el("div", { class: "ai-plot-wrap" }, plot.node, score),
    AI.el(
      "div",
      { class: "ai-controls" },
      dataSelect,
      sliders.w1,
      sliders.w2,
      sliders.b,
      actSelect,
      actPlot.node,
      AI.el("div", { class: "ai-actions" }, AI.button(AI.t("letItLearn"), learn)),
      learnNote
    ),
    formula
  );
};
