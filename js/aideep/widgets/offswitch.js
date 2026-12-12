/*
 * widgets/offswitch.js: the off-switch game (Hadfield-Menell et al. 2017).
 *
 * A robot can do an action whose value U for the human it does not know exactly: its belief is a
 * normal distribution N(μ, σ). It has three options:
 *   act now             expected value E[U] = μ
 *   switch itself off   value 0
 *   wait for the human  the human looks at U and lets the robot act if U looks positive. A human
 *                       who sees U with noise (spread τ) allows it with probability Φ(U / τ); the
 *                       value is E[U · Φ(U / τ)] (computed by numerical integration).
 * With a perfectly rational human (τ = 0) waiting is never worse than acting: the robot keeps the
 * good cases and lets the human stop the bad ones. That is why uncertainty about the goal gives an
 * incentive to stay correctable. A robot that is certain (σ → 0), or a human who is very noisy,
 * removes that incentive.
 *
 *   AI.widgets.offswitch() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  osLabel: { en: "The robot's belief about how good its action is for the human", nl: "Wat de robot gelooft over hoe goed zijn actie is voor de mens" },
  osMu: { en: "The robot's best guess μ of the action's value", nl: "De beste schatting μ van de robot voor de waarde van de actie" },
  osSigma: { en: "How unsure the robot is (σ)", nl: "Hoe onzeker de robot is (σ)" },
  osTau: { en: "How noisy the human's judgement is (τ)", nl: "Hoe ruisig het oordeel van de mens is (τ)" },
  osAct: { en: "Act now", nl: "Nu handelen" },
  osOff: { en: "Switch itself off", nl: "Zichzelf uitschakelen" },
  osWait: { en: "Wait: let the human decide", nl: "Wachten: de mens laten beslissen" },
  osChoice: { en: "The robot's best option: {o}.", nl: "De beste optie voor de robot: {o}." },
  osU: { en: "value U of the action for the human", nl: "waarde U van de actie voor de mens" },
  osBelief: { en: "belief", nl: "overtuiging" },
  osGap: { en: "Waiting is worth {d} more than the best other option.", nl: "Wachten is {d} meer waard dan de beste andere optie." },
  osGapNeg: { en: "Waiting is worth {d} less than acting: the robot has a reason to avoid the human's judgement.", nl: "Wachten is {d} minder waard dan handelen: de robot heeft een reden om het oordeel van de mens te ontwijken." },
});

AI.widgets.offswitch = function () {
  const s = { mu: 0.5, sigma: 1, tau: 0 };
  const normal = (x, m, sd) => Math.exp(-0.5 * ((x - m) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));

  function values() {
    const sd = Math.max(s.sigma, 1e-3);
    let wait = 0;
    const step = sd / 50;
    for (let u = s.mu - 8 * sd; u <= s.mu + 8 * sd; u += step) {
      const allow = s.tau === 0 ? (u > 0 ? 1 : u === 0 ? 0.5 : 0) : AI.normalCdf(u / s.tau);
      wait += u * allow * normal(u, s.mu, sd) * step;
    }
    return { act: s.mu, off: 0, wait };
  }

  const canvas = AI.canvas(560, 220, AI.t("osLabel"));
  const meters = AI.el("div", { class: "ad-meters" });
  const choice = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const gap = AI.el("p", { class: "ai-small ai-muted" });

  function draw() {
    const sd = Math.max(s.sigma, 0.05);
    const pts = [];
    for (let u = -5; u <= 5; u += 0.05) pts.push([u, normal(u, s.mu, sd)]);
    const peak = normal(s.mu, s.mu, sd);
    AI.chart(canvas, {
      x: { min: -5, max: 5, label: AI.t("osU") },
      y: { min: 0, max: Math.min(4, peak * 1.2) },
      bands: [{ upper: pts.filter((p) => p[0] <= 0), lower: pts.filter((p) => p[0] <= 0).map(([x]) => [x, 0]), color: "rgba(231,102,36,0.35)" }],
      series: [{ points: pts, color: AI.color.get("--ai-c1"), label: AI.t("osBelief") }],
      vlines: [{ x: 0, color: "rgba(232,230,225,0.4)" }, { x: s.mu, label: "μ" }],
    });
    const v = values();
    const opts = [["osAct", v.act], ["osOff", v.off], ["osWait", v.wait]];
    const best = opts.reduce((a, b) => (b[1] > a[1] + 1e-9 ? b : a));
    const scale = Math.max(0.5, ...opts.map((o) => Math.abs(o[1])));
    AI.fill(meters, opts.map(([k, val]) => AI.meter(AI.t(k), Math.max(0, val) / scale, AI.format(val, 3), k === best[0] ? "is-c1" : "is-c2")));
    choice.textContent = AI.t("osChoice", { o: AI.t(best[0]).toLowerCase() });
    const other = Math.max(v.act, v.off);
    gap.textContent = v.wait >= other ? AI.t("osGap", { d: AI.format(v.wait - other, 3) }) : AI.t("osGapNeg", { d: AI.format(other - v.wait, 3) });
  }

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node, meters, choice, gap),
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("osMu"), min: -2, max: 2, step: 0.1, value: s.mu, format: (v) => AI.format(v, 1), onInput: (v) => ((s.mu = v), draw()) }),
      AI.slider({ label: AI.t("osSigma"), min: 0, max: 3, step: 0.1, value: s.sigma, format: (v) => AI.format(v, 1), onInput: (v) => ((s.sigma = v), draw()) }),
      AI.slider({ label: AI.t("osTau"), min: 0, max: 3, step: 0.1, value: s.tau, format: (v) => AI.format(v, 1), onInput: (v) => ((s.tau = v), draw()) })
    )
  );
  draw();
  root.test = { state: s, values };
  return root;
};
