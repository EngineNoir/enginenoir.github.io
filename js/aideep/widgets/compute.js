/*
 * widgets/compute.js: how much compute a training run takes, and where legal thresholds sit.
 *
 * Training a transformer with N parameters on D tokens takes about C ≈ 6·N·D floating-point
 * operations (2 for the forward pass and 4 for the backward pass, per parameter per token;
 * Kaplan et al. 2020). The EU AI Act presumes that a general-purpose model trained with more than
 * 10²⁵ FLOP has "high-impact capabilities" (systemic risk, Article 51), with extra obligations.
 * A 2023 US executive order used 10²⁶ FLOP for reporting; it was revoked in January 2025.
 * GPU time assumes accelerators doing 10¹⁵ FLOP per second at 40 % utilisation, and a price of
 * $2 per GPU-hour: rough, round numbers for the order of magnitude only.
 *
 *   AI.widgets.compute() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  cmN: { en: "Parameters N", nl: "Parameters N" },
  cmD: { en: "Training tokens D", nl: "Trainingstokens D" },
  cmOptimal: { en: "Set D to 20 tokens per parameter (compute-optimal, chapter 5)", nl: "Zet D op 20 tokens per parameter (compute-optimaal, hoofdstuk 5)" },
  cmC: { en: "Training compute C ≈ 6·N·D = {c} FLOP", nl: "Trainingscompute C ≈ 6·N·D = {c} FLOP" },
  cmGpu: { en: "About {h} GPU-hours (≈ {y} GPU-years), roughly ${cost} of compute.", nl: "Ongeveer {h} GPU-uur (≈ {y} GPU-jaar), grofweg ${cost} aan compute." },
  cmEU: { en: "EU AI Act: presumed systemic risk above 10²⁵ FLOP", nl: "EU AI Act: vermoed systeemrisico boven 10²⁵ FLOP" },
  cmUS: { en: "US reporting threshold 10²⁶ FLOP (2023 executive order, revoked in 2025)", nl: "Amerikaanse meldingsgrens 10²⁶ FLOP (presidentieel decreet uit 2023, ingetrokken in 2025)" },
  cmAbove: { en: "above", nl: "erboven" },
  cmBelow: { en: "below ({x}× under)", nl: "eronder ({x}× lager)" },
  cmScale: { en: "Where this run sits on a log scale from 10¹⁸ to 10²⁸ FLOP: the wide blue mark is this run, the thin marks are the thresholds 10²⁵ and 10²⁶.", nl: "Waar deze run zit op een logaritmische schaal van 10¹⁸ tot 10²⁸ FLOP: de brede blauwe markering is deze run, de dunne markeringen zijn de grenzen 10²⁵ en 10²⁶." },
});

AI.widgets.compute = function () {
  const s = { logN: 10.5, logD: 12 };
  const scale = AI.el("div", { class: "ad-logscale", attrs: { "aria-hidden": "true" } });
  const out = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const gpu = AI.el("p", { class: "ai-small ai-muted" });
  const lines = AI.el("ul", { class: "ad-checks" });

  function draw() {
    const n = Math.pow(10, s.logN);
    const d = Math.pow(10, s.logD);
    const c = 6 * n * d;
    out.textContent = AI.t("cmC", { c: AI.fmtBig(c) });
    const hours = c / (0.4 * 1e15) / 3600;
    gpu.textContent = AI.t("cmGpu", { h: AI.fmtBig(hours), y: AI.fmtBig(hours / 8766), cost: AI.fmtBig(hours * 2) });
    const pos = (v) => `${((Math.log10(v) - 18) / 10) * 100}%`;
    const mark = (v, cls) => {
      const m = AI.el("span", { class: "ad-logmark " + cls });
      m.style.left = pos(Math.min(Math.max(v, 1e18), 1e28));
      return m;
    };
    AI.fill(scale, mark(1e25, "is-eu"), mark(1e26, "is-us"), mark(c, "is-run"));
    const times = (x) => (x < 10 ? AI.format(x, 1) : AI.fmtBig(Math.round(x)));
    const rel = (t) => (c >= t ? AI.t("cmAbove") : AI.t("cmBelow", { x: times(t / c) }));
    AI.fill(lines, AI.el("li", { class: c >= 1e25 ? "is-bad" : "is-good" }, AI.el("span", { text: AI.t("cmEU") }), AI.el("strong", { text: rel(1e25) })), AI.el("li", { class: c >= 1e26 ? "is-bad" : "is-good" }, AI.el("span", { text: AI.t("cmUS") }), AI.el("strong", { text: rel(1e26) })));
  }

  const nSlider = AI.slider({ label: AI.t("cmN"), min: 8, max: 12.5, step: 0.05, value: s.logN, format: (v) => AI.fmtBig(Math.pow(10, v)), onInput: (v) => ((s.logN = v), draw()) });
  const dSlider = AI.slider({ label: AI.t("cmD"), min: 9, max: 14, step: 0.05, value: s.logD, format: (v) => AI.fmtBig(Math.pow(10, v)), onInput: (v) => ((s.logD = v), draw()) });
  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ai-controls ad-controls" }, nSlider, dSlider, AI.el("div", { class: "ai-actions" }, AI.button(AI.t("cmOptimal"), () => ((s.logD = Math.min(14, s.logN + Math.log10(20))), dSlider.set(s.logD), draw()), "btn-outline"))),
    out,
    gpu,
    AI.el("div", null, AI.el("p", { class: "ai-small ai-muted", text: AI.t("cmScale") }), scale),
    lines
  );
  draw();
  root.test = { state: s };
  return root;
};
