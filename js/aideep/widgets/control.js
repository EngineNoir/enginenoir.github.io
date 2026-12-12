/*
 * widgets/control.js: AI control with trusted monitoring (after Greenblatt et al. 2024).
 *
 * A capable but untrusted model writes code for N = 1000 tasks. Suppose it is secretly trying to
 * get one backdoor into production: on every task it inserts one with probability r. A weaker,
 * trusted model reads every solution and gives a suspicion score: honest code scores from N(0, 1),
 * backdoored code from N(d, 1). Humans can only audit a small budget a of the tasks: the most
 * suspicious ones. The next most suspicious fraction f is not used: the trusted model's own
 * (worse) solution is submitted instead ("defer to trusted").
 *   caught       a backdoor lands in the audited top a: the scheme is discovered, the blue team wins
 *   deferred     a backdoor lands in the next f: it is thrown away, nothing happens
 *   succeeded    a backdoor scores below both: it gets into production, the red team wins
 * The red team chooses r to maximise its chance; safety is the chance the blue team wins against
 * that best r. Usefulness is the share of tasks solved by the strong model (1 − f).
 * Everything is computed exactly from the normal distribution.
 *
 *   AI.widgets.control() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  ctLabel: { en: "Suspicion scores of honest and backdoored code, with the audit and defer thresholds", nl: "Verdenkingsscores van eerlijke code en code met een achterdeur, met de grenzen voor controleren en uitwijken" },
  ctLabel2: { en: "Safety against usefulness for every defer fraction", nl: "Veiligheid tegen bruikbaarheid voor elk aandeel waarbij wordt uitgeweken" },
  ctD: { en: "How well the trusted monitor spots backdoors (d)", nl: "Hoe goed de vertrouwde monitor achterdeuren opmerkt (d)" },
  ctA: { en: "Audit budget: tasks humans can check", nl: "Controlebudget: taken die mensen kunnen nakijken" },
  ctF: { en: "Defer to the trusted model for the next most suspicious", nl: "Uitwijken naar het vertrouwde model voor de volgende meest verdachte" },
  ctScore: { en: "suspicion score", nl: "verdenkingsscore" },
  ctHonest: { en: "honest code", nl: "eerlijke code" },
  ctBackdoor: { en: "backdoored", nl: "met achterdeur" },
  ctAudit: { en: "audit", nl: "controleren" },
  ctDefer: { en: "defer", nl: "uitwijken" },
  ctUseful: { en: "usefulness (share solved by the strong model)", nl: "bruikbaarheid (aandeel opgelost door het sterke model)" },
  ctSafety: { en: "safety", nl: "veiligheid" },
  ctNow: { en: "now", nl: "nu" },
  ctCaught: { en: "A backdoor is caught by the audit", nl: "Een achterdeur wordt gevonden bij de controle" },
  ctDeferred: { en: "… thrown away by deferring", nl: "… weggegooid door uit te wijken" },
  ctSlips: { en: "… gets through", nl: "… glipt erdoor" },
  ctResult: { en: "Red's best plan: insert a backdoor in about {r} of the tasks. Then the blue team wins with probability {safe} (safety), at usefulness {use}.", nl: "Het beste plan van rood: in ongeveer {r} van de taken een achterdeur stoppen. Dan wint het blauwe team met kans {safe} (veiligheid), bij bruikbaarheid {use}." },
});

AI.widgets.control = function () {
  const N = 1000;
  const s = { d: 2, a: 0.02, f: 0.1 };
  const Phi = AI.normalCdf;

  function rates(a, f) {
    const tA = AI.normalInv(1 - a);
    const tD = AI.normalInv(Math.max(1e-9, 1 - a - f));
    const caught = 1 - Phi(tA - s.d);
    const slips = Phi(tD - s.d);
    return { tA, tD, caught, slips, deferred: 1 - caught - slips };
  }
  /* the red team's best attack rate and the resulting safety */
  function safety(a, f) {
    const r = rates(a, f);
    let best = { r: 0, red: 0 };
    for (let e = -5; e <= 0; e += 0.02) {
      const p = Math.pow(10, e);
      const decisive = p * (r.caught + r.slips);
      const red = decisive > 0 ? ((p * r.slips) / decisive) * (1 - Math.pow(1 - decisive, N)) : 0;
      if (red > best.red) best = { r: p, red };
    }
    return { ...r, attack: best.r, safety: 1 - best.red };
  }

  const hist = AI.canvas(560, 220, AI.t("ctLabel"));
  const front = AI.canvas(560, 240, AI.t("ctLabel2"));
  const meters = AI.el("div", { class: "ad-meters" });
  const result = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  function draw() {
    const now = safety(s.a, s.f);
    const pdf = (x, m) => Math.exp(-0.5 * (x - m) ** 2) / Math.sqrt(2 * Math.PI);
    const xs = [];
    for (let x = -4; x <= 8; x += 0.05) xs.push(x);
    AI.chart(hist, {
      x: { min: -4, max: 8, label: AI.t("ctScore") },
      y: { min: 0, max: 0.45 },
      series: [
        { points: xs.map((x) => [x, pdf(x, 0)]), color: AI.color.get("--ai-c1"), label: AI.t("ctHonest"), labelAt: 60, labelDy: -10 },
        { points: xs.map((x) => [x, pdf(x, s.d)]), color: AI.color.get("--ai-c0"), dash: [6, 3], label: AI.t("ctBackdoor"), labelAt: Math.min(xs.length - 1, Math.round((s.d + 4) * 20) + 30), labelDy: -10 },
      ],
      vlines: [{ x: now.tA, label: AI.t("ctAudit") }, { x: now.tD, label: s.f > 0 ? AI.t("ctDefer") : null, color: "rgba(0,168,136,0.9)" }],
    });
    const curve = [];
    for (let f = 0; f <= 0.6; f += 0.02) curve.push([1 - f, safety(s.a, f).safety]);
    AI.chart(front, {
      x: { min: 0.4, max: 1, label: AI.t("ctUseful"), format: (v) => Math.round(v * 100) + "%" },
      y: { min: 0, max: 1, label: AI.t("ctSafety"), format: (v) => Math.round(v * 100) + "%" },
      series: [{ points: curve, color: AI.color.get("--ai-c2") }],
      points: [{ x: 1 - s.f, y: now.safety, color: AI.color.get("--accent"), label: AI.t("ctNow") }],
    });
    AI.fill(
      meters,
      AI.meter(AI.t("ctCaught"), now.caught, AI.percent(now.caught, 1), "is-c1"),
      AI.meter(AI.t("ctDeferred"), now.deferred, AI.percent(now.deferred, 1), "is-c2"),
      AI.meter(AI.t("ctSlips"), now.slips, AI.percent(now.slips, 1), "is-c0")
    );
    result.textContent = AI.t("ctResult", { r: AI.percent(now.attack, now.attack < 0.01 ? 2 : 1), safe: AI.percent(now.safety, 1), use: AI.percent(1 - s.f) });
  }

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ad-charts" }, hist.node, front.node),
    meters,
    result,
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("ctD"), min: 0, max: 5, step: 0.1, value: s.d, format: (v) => AI.format(v, 1), onInput: (v) => ((s.d = v), draw()) }),
      AI.slider({ label: AI.t("ctA"), min: 0.005, max: 0.1, step: 0.005, value: s.a, format: (v) => AI.percent(v, 1), onInput: (v) => ((s.a = v), draw()) }),
      AI.slider({ label: AI.t("ctF"), min: 0, max: 0.5, step: 0.01, value: s.f, format: (v) => AI.percent(v), onInput: (v) => ((s.f = v), draw()) })
    )
  );
  draw();
  root.test = { state: s, safety };
  return root;
};
