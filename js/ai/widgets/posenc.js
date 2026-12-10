/*
 * widgets/posenc.js: positional encoding [Vaswani et al. 2017, §3.5]. Attention by itself does not
 * know the order of the words ("dog bites man" = "man bites dog"). So every position gets its
 * own pattern of numbers that is added to the word vector:
 *   PE(pos, 2i)   = sin(pos / 10000^(2i/d))
 *   PE(pos, 2i+1) = cos(pos / 10000^(2i/d))
 * Left columns change fast, right columns slowly, a bit like the hands of a clock.
 * (Many newer models use other methods, such as rotary embeddings, for the same job.)
 *
 *   AI.widgets.posenc() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  peLabel: { en: "Heatmap of the positional encoding: positions down, dimensions across", nl: "Heatmap van de positionele codering: posities omlaag, dimensies opzij" },
  peSimLabel: { en: "How similar each position is to the chosen position", nl: "Hoe sterk elke positie lijkt op de gekozen positie" },
  pePosition: { en: "Position", nl: "Positie" },
  peDims: { en: "dimension →", nl: "dimensie →" },
  pePos: { en: "position ↓", nl: "positie ↓" },
  peSim: { en: "Similarity (dot product) of position {pos} with every other position: nearby positions look alike.", nl: "Gelijkenis (inproduct) van positie {pos} met elke andere positie: posities dichtbij lijken op elkaar." },
  peHover: { en: "Position {pos}, dimension {dim}: {value}", nl: "Positie {pos}, dimensie {dim}: {value}" },
});

AI.widgets.posenc = function () {
  const D = 64;
  const P = 50;
  const CELL = 8;
  const pe = (pos, k) => {
    const i = Math.floor(k / 2);
    const angle = pos / Math.pow(10000, (2 * i) / D);
    return k % 2 ? Math.cos(angle) : Math.sin(angle);
  };
  const state = { pos: 10 };
  const map = AI.canvas(D * CELL, P * CELL, AI.t("peLabel"));
  const sim = AI.canvas(D * CELL, 110, AI.t("peSimLabel"));
  const info = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  function drawMap() {
    const { ctx } = map;
    const c0 = AI.color.get("--ai-c0");
    const c1 = AI.color.get("--ai-c1");
    const mid = "#202225";
    for (let p = 0; p < P; p++) {
      for (let k = 0; k < D; k++) {
        ctx.fillStyle = `rgb(${AI.color.diverging(pe(p, k), c0, mid, c1).join(",")})`;
        ctx.fillRect(k * CELL, p * CELL, CELL, CELL);
      }
    }
    ctx.strokeStyle = AI.color.get("--accent");
    ctx.lineWidth = 2;
    ctx.strokeRect(1, state.pos * CELL + 1, D * CELL - 2, CELL - 2);
  }
  function drawSim() {
    const { ctx, w, h } = sim;
    ctx.clearRect(0, 0, w, h);
    const values = Array.from({ length: P }, (_, p) => {
      let s = 0;
      for (let k = 0; k < D; k++) s += pe(p, k) * pe(state.pos, k);
      return s / (D / 2);
    });
    const bw = w / P;
    ctx.fillStyle = AI.color.get("--ai-c1");
    values.forEach((v, p) => {
      const bh = Math.max(1, v * (h - 20));
      ctx.globalAlpha = p === state.pos ? 1 : 0.75;
      ctx.fillRect(p * bw + 1, h - 14 - bh, bw - 2, bh);
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = AI.color.get("--text-dim");
    ctx.font = "11px system-ui, sans-serif";
    for (let p = 0; p < P; p += 10) ctx.fillText(String(p), p * bw + 1, h - 2);
    info.textContent = AI.t("peSim", { pos: state.pos });
  }

  map.node.addEventListener("pointermove", (event) => {
    const r = map.node.getBoundingClientRect();
    const k = Math.floor(((event.clientX - r.left) / r.width) * D);
    const p = Math.floor(((event.clientY - r.top) / r.height) * P);
    if (k < 0 || p < 0 || k >= D || p >= P) return;
    map.node.title = AI.t("peHover", { pos: p, dim: k, value: AI.format(pe(p, k), 2) });
  });
  map.node.addEventListener("click", (event) => {
    const r = map.node.getBoundingClientRect();
    const p = Math.floor(((event.clientY - r.top) / r.height) * P);
    if (p >= 0 && p < P) slider.set(p), (state.pos = p), drawMap(), drawSim();
  });

  const slider = AI.slider({ label: AI.t("pePosition"), min: 0, max: P - 1, value: state.pos, onInput: (v) => ((state.pos = v), drawMap(), drawSim()) });
  drawMap();
  drawSim();
  return AI.el(
    "div",
    { class: "ai-stack" },
    AI.el("p", { class: "ai-formula" }, AI.el("code", { text: "PE(pos, 2i) = sin(pos / 10000^(2i/d))    PE(pos, 2i+1) = cos(pos / 10000^(2i/d))" })),
    slider,
    AI.el("div", { class: "ai-axis-labels" }, AI.el("span", { text: AI.t("pePos") }), AI.el("span", { text: AI.t("peDims") })),
    AI.el("div", { class: "ai-scroll" }, map.node),
    info,
    AI.el("div", { class: "ai-scroll" }, sim.node)
  );
};
