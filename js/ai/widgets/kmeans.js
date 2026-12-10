/*
 * widgets/kmeans.js: unsupervised learning. The points have no labels; k-means looks for k groups
 * by itself [Lloyd 1982]: (1) every point joins the nearest centre, (2) every centre moves to the
 * middle of its points. Repeat until nothing changes.
 *
 *   AI.widgets.kmeans() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  kmPlotLabel: { en: "Points without labels and the group centres k-means finds", nl: "Punten zonder labels en de groepsmiddens die k-means vindt" },
  kmK: { en: "Number of groups k", nl: "Aantal groepen k" },
  kmStep: { en: "One step", nl: "Eén stap" },
  kmRun: { en: "Run to the end", nl: "Doorlopen tot het eind" },
  kmNew: { en: "New points", nl: "Nieuwe punten" },
  kmRestart: { en: "New start centres", nl: "Nieuwe startmiddens" },
  kmAssign: { en: "Next: every point joins its nearest centre.", nl: "Volgende: elk punt kiest het dichtstbijzijnde midden." },
  kmMove: { en: "Next: every centre moves to the middle of its points.", nl: "Volgende: elk midden schuift naar het midden van zijn punten." },
  kmDone: { en: "Done after {n} steps: nothing changes any more. Average distance to the centre: {d}.", nl: "Klaar na {n} stappen: er verandert niets meer. Gemiddelde afstand tot het midden: {d}." },
  kmHint: { en: "The colours are made up by the algorithm: it does not know what the groups mean.", nl: "De kleuren bedenkt het algoritme zelf: het weet niet wat de groepen betekenen." },
});

AI.widgets.kmeans = function () {
  const SIZE = 300;
  const COLORS = ["--ai-k1", "--ai-k2", "--ai-k3", "--ai-k4", "--ai-k5"];
  const state = { k: 3, seed: 3, phase: "assign", steps: 0, done: false };
  let points;
  let centres;
  const canvas = AI.canvas(SIZE, SIZE, AI.t("kmPlotLabel"));
  const status = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  function makePoints() {
    const rnd = AI.rng(state.seed);
    const groups = Array.from({ length: 2 + rnd.int(3) }, () => [rnd() * 1.4 - 0.7, rnd() * 1.4 - 0.7]);
    points = Array.from({ length: 150 }, () => {
      const g = rnd.pick(groups);
      return { x: [AI.clamp(g[0] + rnd.normal() * 0.16, -1, 1), AI.clamp(g[1] + rnd.normal() * 0.16, -1, 1)], group: -1 };
    });
  }
  function makeCentres() {
    const rnd = AI.rng(state.seed * 31 + state.k + state.steps);
    centres = Array.from({ length: state.k }, () => rnd.pick(points).x.slice());
    points.forEach((p) => (p.group = -1));
    state.phase = "assign";
    state.steps = 0;
    state.done = false;
  }

  function step() {
    if (state.done) return;
    if (state.phase === "assign") {
      let changed = false;
      for (const p of points) {
        let best = 0;
        let dist = Infinity;
        centres.forEach((c, i) => {
          const d = (p.x[0] - c[0]) ** 2 + (p.x[1] - c[1]) ** 2;
          if (d < dist) [best, dist] = [i, d];
        });
        if (p.group !== best) changed = true;
        p.group = best;
      }
      if (!changed && state.steps > 0) state.done = true;
      state.phase = "move";
    } else {
      centres = centres.map((c, i) => {
        const mine = points.filter((p) => p.group === i);
        if (!mine.length) return c;
        return [mine.reduce((s, p) => s + p.x[0], 0) / mine.length, mine.reduce((s, p) => s + p.x[1], 0) / mine.length];
      });
      state.phase = "assign";
    }
    state.steps += 1;
    draw();
  }

  /* Shapes per group: circle, square, triangle, diamond, hexagon. */
  function marker(ctx, x, y, group, r) {
    ctx.beginPath();
    const corners = [0, 4, 3, 4, 6][group] || 0;
    if (!corners) return ctx.arc(x, y, r, 0, Math.PI * 2);
    const turn = group === 1 ? Math.PI / 4 : -Math.PI / 2;
    const size = group === 1 ? r * 1.25 : r * 1.2;
    for (let k = 0; k < corners; k++) {
      const a = turn + (k / corners) * Math.PI * 2;
      k ? ctx.lineTo(x + size * Math.cos(a), y + size * Math.sin(a)) : ctx.moveTo(x + size * Math.cos(a), y + size * Math.sin(a));
    }
    ctx.closePath();
  }

  function draw() {
    const { ctx } = canvas;
    ctx.fillStyle = AI.color.get("--ai-plot-bg");
    ctx.fillRect(0, 0, SIZE, SIZE);
    AI.plot.axes(ctx, SIZE);
    for (const p of points) {
      const [px, py] = AI.plot.toCanvas(SIZE, p.x);
      if (p.group >= 0) {
        const [cx, cy] = AI.plot.toCanvas(SIZE, centres[p.group]);
        ctx.strokeStyle = "rgba(255,255,255,0.06)";
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(cx, cy);
        ctx.stroke();
      }
      // Colour and shape both show the group (more than 3 colours are hard to tell apart).
      ctx.fillStyle = p.group >= 0 ? AI.color.get(COLORS[p.group]) : AI.color.get("--ai-mid");
      marker(ctx, px, py, p.group, 3.5);
      ctx.fill();
    }
    centres.forEach((c, i) => {
      const [cx, cy] = AI.plot.toCanvas(SIZE, c);
      ctx.fillStyle = AI.color.get(COLORS[i]);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      marker(ctx, cx, cy, i, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0c0d0e";
      ctx.font = "600 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(i + 1), cx, cy + 1);
      ctx.textAlign = "start";
      ctx.textBaseline = "alphabetic";
    });
    if (state.done) {
      const d = points.reduce((s, p) => s + Math.hypot(p.x[0] - centres[p.group][0], p.x[1] - centres[p.group][1]), 0) / points.length;
      status.textContent = AI.t("kmDone", { n: state.steps, d: AI.format(d, 3) });
    } else status.textContent = state.phase === "assign" ? AI.t("kmAssign") : AI.t("kmMove");
  }

  makePoints();
  makeCentres();
  draw();
  return AI.el(
    "div",
    { class: "ai-split" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node, status),
    AI.el(
      "div",
      { class: "ai-controls" },
      AI.slider({ label: AI.t("kmK"), min: 1, max: 5, value: state.k, onInput: (v) => ((state.k = v), makeCentres(), draw()) }),
      AI.el(
        "div",
        { class: "ai-actions" },
        AI.button(AI.t("kmStep"), step),
        AI.button(AI.t("kmRun"), () => {
          for (let i = 0; i < 100 && !state.done; i++) step();
        }, "btn-outline")
      ),
      AI.el("div", { class: "ai-actions" }, AI.button(AI.t("kmRestart"), () => (makeCentres(), draw()), "btn-outline"), AI.button(AI.t("kmNew"), () => ((state.seed += 1), makePoints(), makeCentres(), draw()), "btn-outline")),
      AI.el("p", { class: "ai-muted ai-small", text: AI.t("kmHint") })
    )
  );
};
