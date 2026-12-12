/*
 * chart.js: drawing helpers for the demos of "AI in depth".
 *
 *   AI.chart(c, spec)     a line chart on a canvas from AI.canvas (c = { ctx, w, h })
 *     spec = {
 *       x: { min, max, log?, label?, ticks?: [values], format?: (v) => text },
 *       y: { min, max, log?, label?, ticks?, format? },
 *       series: [{ points: [[x, y], ...], color, label?, dash?: [4, 4], width?, dots? }],
 *       bands:  [{ upper: [[x, y]], lower: [[x, y]], color }]      a shaded area between two lines
 *       vlines: [{ x, label?, color? }]                             a dashed vertical line
 *       hlines: [{ y, label?, color? }]
 *       points: [{ x, y, color, label?, r?, dx?, dy? }]             single marked points (dx < 0: label to the left)
 *     }
 *     returns { X(v), Y(v), inv(px) } to map values to pixels (for pointer handling)
 *   AI.meter(label, fraction, text, cls)   a labelled horizontal bar made of HTML (0..1)
 *   AI.gauss(rnd)          a standard normal sample from a seeded generator (AI.rng)
 *   AI.normalCdf(z)        the standard normal cumulative distribution
 *   AI.fmtBig(v)           1.2e+23 → "1.2 × 10²³"
 *
 * Lines are coloured with the --ai-* variables of css/ai/ai.css; every line also has a label at
 * its end (or a dash pattern) so the colour is never the only cue.
 */
window.AI = window.AI || {};

(function () {
  const PAD = { l: 52, r: 16, t: 14, b: 38 };

  function scale(axis, from, to) {
    const lo = axis.log ? Math.log10(axis.min) : axis.min;
    const hi = axis.log ? Math.log10(axis.max) : axis.max;
    const f = (v) => {
      const t = ((axis.log ? Math.log10(Math.max(v, 1e-300)) : v) - lo) / (hi - lo || 1);
      return from + t * (to - from);
    };
    f.inv = (px) => {
      const v = lo + ((px - from) / (to - from)) * (hi - lo);
      return axis.log ? Math.pow(10, v) : v;
    };
    return f;
  }

  function niceTicks(axis) {
    if (axis.ticks) return axis.ticks;
    if (axis.log) {
      const out = [];
      for (let e = Math.ceil(Math.log10(axis.min)); e <= Math.floor(Math.log10(axis.max)); e++) out.push(Math.pow(10, e));
      return out;
    }
    const span = axis.max - axis.min;
    const raw = span / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) || raw;
    const out = [];
    for (let v = Math.ceil(axis.min / step) * step; v <= axis.max + 1e-9; v += step) out.push(Math.abs(v) < 1e-12 ? 0 : v);
    return out;
  }

  const defaultFormat = (axis) => (v) => {
    if (axis.log) return v >= 1e4 || v < 1e-2 ? "10" + sup(Math.round(Math.log10(v))) : String(v);
    if (Math.abs(v) >= 1000) return String(Math.round(v));
    return String(Math.round(v * 100) / 100);
  };

  const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
  const sup = (n) => String(n).split("").map((ch) => SUP[ch] || ch).join("");

  AI.fmtBig = function (v) {
    if (!Number.isFinite(v)) return "–";
    if (v === 0) return "0";
    const e = Math.floor(Math.log10(Math.abs(v)));
    if (e >= -2 && e < 5) return String(Math.round(v * 100) / 100);
    const m = v / Math.pow(10, e);
    return `${Math.round(m * 10) / 10} × 10${sup(e)}`;
  };

  AI.chart = function (c, spec) {
    const { ctx, w, h } = c;
    const X = scale(spec.x, PAD.l, w - PAD.r);
    const Y = scale(spec.y, h - PAD.b, PAD.t);
    const text = AI.color.get("--text");
    const dim = AI.color.get("--text-dim");
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = AI.color.get("--ai-plot-bg");
    ctx.fillRect(0, 0, w, h);
    ctx.font = "11px system-ui, sans-serif";
    ctx.lineWidth = 1;

    // grid and tick labels
    const fx = spec.x.format || defaultFormat(spec.x);
    const fy = spec.y.format || defaultFormat(spec.y);
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.fillStyle = dim;
    ctx.textAlign = "center";
    for (const v of niceTicks(spec.x)) {
      const px = Math.round(X(v)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(px, PAD.t);
      ctx.lineTo(px, h - PAD.b);
      ctx.stroke();
      ctx.fillText(fx(v), px, h - PAD.b + 14);
    }
    ctx.textAlign = "right";
    for (const v of niceTicks(spec.y)) {
      const py = Math.round(Y(v)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(PAD.l, py);
      ctx.lineTo(w - PAD.r, py);
      ctx.stroke();
      ctx.fillText(fy(v), PAD.l - 6, py + 4);
    }
    ctx.textAlign = "center";
    if (spec.x.label) ctx.fillText(spec.x.label, (PAD.l + w - PAD.r) / 2, h - 6);
    if (spec.y.label) {
      ctx.save();
      ctx.translate(12, (PAD.t + h - PAD.b) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText(spec.y.label, 0, 0);
      ctx.restore();
    }
    ctx.textAlign = "start";

    // clip the data to the plot area
    ctx.save();
    ctx.beginPath();
    ctx.rect(PAD.l, PAD.t, w - PAD.l - PAD.r, h - PAD.t - PAD.b);
    ctx.clip();
    for (const band of spec.bands || []) {
      ctx.fillStyle = band.color;
      ctx.beginPath();
      band.upper.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
      band.lower.slice().reverse().forEach(([x, y]) => ctx.lineTo(X(x), Y(y)));
      ctx.closePath();
      ctx.fill();
    }
    for (const s of spec.series || []) {
      if (!s.points.length) continue;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.width || 2;
      ctx.setLineDash(s.dash || []);
      ctx.lineJoin = "round";
      ctx.beginPath();
      s.points.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
      ctx.stroke();
      ctx.setLineDash([]);
      if (s.dots) {
        ctx.fillStyle = s.color;
        for (const [x, y] of s.points) {
          ctx.beginPath();
          ctx.arc(X(x), Y(y), 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    for (const v of spec.vlines || []) {
      ctx.strokeStyle = v.color || AI.color.get("--accent");
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(Math.round(X(v.x)) + 0.5, PAD.t);
      ctx.lineTo(Math.round(X(v.x)) + 0.5, h - PAD.b);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const v of spec.hlines || []) {
      ctx.strokeStyle = v.color || AI.color.get("--accent");
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(PAD.l, Math.round(Y(v.y)) + 0.5);
      ctx.lineTo(w - PAD.r, Math.round(Y(v.y)) + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    for (const p of spec.points || []) {
      ctx.fillStyle = p.color || text;
      ctx.strokeStyle = AI.color.get("--ai-plot-bg");
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(X(p.x), Y(p.y), p.r || 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // labels after clipping, so they may sit at the edge
    ctx.fillStyle = text;
    for (const v of spec.vlines || []) if (v.label) placeLabel(ctx, v.label, X(v.x) + 4, PAD.t + 12, w);
    for (const v of spec.hlines || []) if (v.label) placeLabel(ctx, v.label, PAD.l + 4, Y(v.y) - 4, w);
    for (const p of spec.points || []) if (p.label) placeLabel(ctx, p.label, X(p.x) + (p.dx == null ? 8 : p.dx), Y(p.y) + (p.dy == null ? -8 : p.dy), w, p.dx < 0);
    for (const s of spec.series || []) {
      if (!s.label || !s.points.length) continue;
      const [x, y] = s.points[s.labelAt == null ? s.points.length - 1 : s.labelAt];
      placeLabel(ctx, s.label, X(x) - 4, Y(y) + (s.labelDy || -6), w, true);
    }
    return { X, Y, inv: X.inv, invY: Y.inv, pad: PAD };
  };

  /* a label that stays inside the canvas; right = end at px instead of starting there */
  function placeLabel(ctx, label, px, py, w, right) {
    const width = ctx.measureText(label).width;
    let x = right ? px - width : px;
    x = Math.max(2, Math.min(w - width - 2, x));
    const y = Math.max(11, py);
    ctx.save();
    ctx.fillStyle = "rgba(23,24,27,0.8)";
    ctx.fillRect(x - 2, y - 10, width + 4, 13);
    ctx.restore();
    ctx.fillText(label, x, y);
  }

  AI.meter = function (label, fraction, valueText, cls) {
    const bar = AI.el("span", { class: "ad-meter-bar " + (cls || "") });
    bar.style.width = `${Math.round(AI.clamp(fraction, 0, 1) * 1000) / 10}%`;
    return AI.el(
      "div",
      { class: "ad-meter" },
      AI.el("span", { class: "ad-meter-label" }, label),
      AI.el("span", { class: "ad-meter-track", attrs: { "aria-hidden": "true" } }, bar),
      AI.el("strong", { class: "ad-meter-value", text: valueText })
    );
  };

  AI.gauss = (rnd) => rnd.normal();

  /* Abramowitz & Stegun 7.1.26: accurate to about 1e-7, plenty for the demos */
  AI.normalCdf = function (z) {
    const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
    const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(z * z) / 2);
    return z >= 0 ? 0.5 * (1 + y) : 0.5 * (1 - y);
  };
  /* the z with normalCdf(z) = p (bisection; fast enough for sliders) */
  AI.normalInv = function (p) {
    let lo = -9;
    let hi = 9;
    for (let i = 0; i < 60; i++) {
      const mid = (lo + hi) / 2;
      if (AI.normalCdf(mid) < p) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  };
})();
