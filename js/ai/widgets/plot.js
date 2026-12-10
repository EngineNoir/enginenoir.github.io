/*
 * widgets/plot.js: drawing helpers for 2D classification plots (used by the neuron, the
 * network trainer and the bias lab). The input space runs from -1 to 1 on both axes.
 *
 *   AI.plot.field(ctx, size, value(x, y) → -1..1, cells)   the background: what the model predicts
 *   AI.plot.points(ctx, size, points, { hollow, shape })   the data points
 *   AI.plot.toCanvas(size, [x, y]) / AI.plot.fromCanvas(size, px, py)
 *
 * Colours: class 0 = orange (--ai-c0), class 1 = blue (--ai-c1); grey in between = unsure.
 */
window.AI = window.AI || {};

(function () {
  const toCanvas = (size, p) => [((p[0] + 1) / 2) * size, ((1 - p[1]) / 2) * size];
  const fromCanvas = (size, px, py) => [(px / size) * 2 - 1, 1 - (py / size) * 2];

  function field(ctx, size, value, cells) {
    const n = cells || 50;
    const c0 = AI.color.get("--ai-c0");
    const c1 = AI.color.get("--ai-c1");
    const mid = AI.color.get("--ai-mid");
    const bg = AI.color.get("--ai-plot-bg");
    const step = size / n;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const [x, y] = fromCanvas(size, (i + 0.5) * step, (j + 0.5) * step);
        const v = AI.clamp(value(x, y), -1, 1);
        // Dim the colours a little so the points on top stay easy to see.
        const rgb = AI.color.diverging(v, c0, mid, c1);
        const dim = AI.color.rgb(bg);
        const k = 0.5 + 0.25 * Math.abs(v);
        ctx.fillStyle = `rgb(${rgb.map((c, t) => Math.round(dim[t] + (c - dim[t]) * k)).join(",")})`;
        ctx.fillRect(Math.floor(i * step), Math.floor(j * step), Math.ceil(step) + 1, Math.ceil(step) + 1);
      }
    }
  }

  function points(ctx, size, list, options) {
    const o = options || {};
    const c0 = AI.color.get("--ai-c0");
    const c1 = AI.color.get("--ai-c1");
    const ring = AI.color.get("--ai-plot-bg");
    const r = o.radius || 4;
    for (const p of list) {
      const [px, py] = toCanvas(size, p.x);
      const color = p.y ? c1 : c0;
      ctx.beginPath();
      if (o.shape === "triangle" || p.shape === "triangle") {
        ctx.moveTo(px, py - r - 1);
        ctx.lineTo(px + r + 1, py + r);
        ctx.lineTo(px - r - 1, py + r);
        ctx.closePath();
      } else ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      if (o.hollow) {
        ctx.strokeStyle = ring;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        ctx.fillStyle = color;
        ctx.strokeStyle = ring;
        ctx.fill();
        ctx.stroke();
      }
    }
  }

  function axes(ctx, size) {
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(size / 2 + 0.5, 0);
    ctx.lineTo(size / 2 + 0.5, size);
    ctx.moveTo(0, size / 2 + 0.5);
    ctx.lineTo(size, size / 2 + 0.5);
    ctx.stroke();
  }

  /* A simple line chart (loss curves): series = [{ values, color, label }] */
  function lines(ctx, w, h, series, options) {
    const o = options || {};
    ctx.clearRect(0, 0, w, h);
    const pad = { l: 34, r: 60, t: 10, b: 20 };
    const all = series.flatMap((s) => s.values).filter(Number.isFinite);
    const max = Math.max(o.min || 0.1, ...all);
    const n = Math.max(2, ...series.map((s) => s.values.length));
    const X = (i) => pad.l + (i / (n - 1)) * (w - pad.l - pad.r);
    const Y = (v) => pad.t + (1 - v / max) * (h - pad.t - pad.b);
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillStyle = AI.color.get("--text-dim");
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 1;
    for (const f of [0, 0.5, 1]) {
      const y = Math.round(Y(max * f)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
      ctx.fillText(AI.format(max * f, 2), 2, y + 4);
    }
    if (o.xLabel) ctx.fillText(o.xLabel, pad.l, h - 4);
    for (const s of series) {
      if (s.values.length < 1) continue;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      s.values.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))));
      ctx.stroke();
      const lastI = s.values.length - 1;
      const lx = X(lastI);
      const ly = Y(s.values[lastI]);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(lx, ly, 4, 0, Math.PI * 2);
      ctx.fill();
      // Name the line at its end (text in the text colour, not the line colour).
      ctx.fillStyle = AI.color.get("--text");
      ctx.fillText(s.label, lx + 8, ly + 4 + (s.offset || 0));
    }
  }

  AI.plot = { field, points, axes, lines, toCanvas, fromCanvas };
})();
