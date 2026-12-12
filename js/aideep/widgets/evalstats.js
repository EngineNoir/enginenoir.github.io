/*
 * widgets/evalstats.js: two statistics every evaluation needs.
 *
 * 1. pass@k against pass^k. If an agent solves a task with probability p per attempt:
 *      pass@k = 1 − (1 − p)^k   at least one of k attempts works (fine if you can check the result)
 *      pass^k = p^k             all k attempts work (what reliability means for a user who runs the
 *                               agent every day; used by τ-bench, Yao et al. 2024)
 * 2. Noise in benchmark scores. With n tasks, an accuracy has a 95 % confidence interval (Wilson
 *    score interval). Two models whose intervals overlap a lot may not differ at all; the test
 *    below is a two-proportion z-test (unpaired; a paired test on the same tasks is sharper).
 *
 *   AI.widgets.evalstats() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  esLabel: "pass@k and pass^k against the number of attempts k",
  esP: "Chance that one attempt succeeds (p)",
  esK: "attempts k",
  esChance: "chance",
  esAt: "pass@k: at least one works",
  esAll: "pass^k: all work",
  esAt8: "With 8 attempts: pass@8 = {a}, pass^8 = {b}.",
  esN: "Tasks in the benchmark (n)",
  esA: "Model A scores",
  esB: "Model B scores",
  esCI: "{m}: {acc}, 95% interval {lo} to {hi}",
  esSig: "The difference ({d} points) is larger than chance would easily explain (p = {p}).",
  esNotSig: "The difference ({d} points) could easily be noise (p = {p}): with {n} tasks you cannot tell these models apart.",
});

AI.widgets.evalstats = function () {
  const s = { p: 0.7, n: 100, a: 0.62, b: 0.55 };
  const canvas = AI.canvas(560, 240, AI.t("esLabel"));
  const at8 = AI.el("p", { class: "ai-small ai-muted" });
  const intervals = AI.el("div", { class: "ad-intervals" });
  const verdict = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  const wilson = (phat, n) => {
    const z = 1.96;
    const d = 1 + (z * z) / n;
    const c = (phat + (z * z) / (2 * n)) / d;
    const m = (z * Math.sqrt((phat * (1 - phat)) / n + (z * z) / (4 * n * n))) / d;
    return [Math.max(0, c - m), Math.min(1, c + m)];
  };

  function draw() {
    const ks = Array.from({ length: 20 }, (_, i) => i + 1);
    AI.chart(canvas, {
      x: { min: 1, max: 20, label: AI.t("esK"), ticks: [1, 5, 10, 15, 20] },
      y: { min: 0, max: 1, label: AI.t("esChance"), format: (v) => Math.round(v * 100) + "%" },
      series: [
        { points: ks.map((k) => [k, 1 - Math.pow(1 - s.p, k)]), color: AI.color.get("--ai-c1"), dots: true, label: AI.t("esAt"), labelDy: 16 },
        { points: ks.map((k) => [k, Math.pow(s.p, k)]), color: AI.color.get("--ai-c0"), dots: true, label: AI.t("esAll") },
      ],
    });
    at8.textContent = AI.t("esAt8", { a: AI.percent(1 - Math.pow(1 - s.p, 8), 1), b: AI.percent(Math.pow(s.p, 8), 1) });
    const row = (name, acc, cls) => {
      const [lo, hi] = wilson(acc, s.n);
      const track = AI.el("span", { class: "ad-ci-track", attrs: { "aria-hidden": "true" } });
      const band = AI.el("span", { class: "ad-ci-band " + cls });
      band.style.left = `${lo * 100}%`;
      band.style.width = `${(hi - lo) * 100}%`;
      const dot = AI.el("span", { class: "ad-ci-dot" });
      dot.style.left = `${acc * 100}%`;
      track.append(band, dot);
      return AI.el("div", { class: "ad-ci" }, AI.el("span", { text: AI.t("esCI", { m: name, acc: AI.percent(acc), lo: AI.percent(lo), hi: AI.percent(hi) }) }), track);
    };
    AI.fill(intervals, row("A", s.a, "is-c1"), row("B", s.b, "is-c0"));
    const pool = (s.a + s.b) / 2;
    const se = Math.sqrt((2 * pool * (1 - pool)) / s.n);
    const z = se > 0 ? Math.abs(s.a - s.b) / se : 0;
    const p = 2 * (1 - AI.normalCdf(z));
    const d = Math.round(Math.abs(s.a - s.b) * 100);
    verdict.textContent = p < 0.05 ? AI.t("esSig", { d, p: AI.format(p, 3) }) : AI.t("esNotSig", { d, p: AI.format(p, 2), n: s.n });
    verdict.className = "ai-stat " + (p < 0.05 ? "ad-good" : "ad-bad");
  }

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node, at8),
    AI.el("div", { class: "ai-controls ad-controls" }, AI.slider({ label: AI.t("esP"), min: 0.05, max: 0.99, step: 0.01, value: s.p, format: (v) => AI.percent(v), onInput: (v) => ((s.p = v), draw()) })),
    intervals,
    verdict,
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("esN"), min: 1, max: 3.5, step: 0.05, value: 2, format: (v) => String(Math.round(Math.pow(10, v))), onInput: (v) => ((s.n = Math.round(Math.pow(10, v))), draw()) }),
      AI.slider({ label: AI.t("esA"), min: 0.05, max: 0.95, step: 0.01, value: s.a, format: (v) => AI.percent(v), onInput: (v) => ((s.a = v), draw()) }),
      AI.slider({ label: AI.t("esB"), min: 0.05, max: 0.95, step: 0.01, value: s.b, format: (v) => AI.percent(v), onInput: (v) => ((s.b = v), draw()) })
    )
  );
  draw();
  root.test = { state: s, wilson };
  return root;
};
