/*
 * widgets/biaslab.js: how an under-represented group gets worse results. Two groups (A: circles,
 * B: triangles) live in different parts of the input space and follow a somewhat different rule.
 * The same small network is trained on a mix of both. Change how much of the training data comes
 * from group B and compare the error rate per group. Overall accuracy can look fine while one
 * group gets many more mistakes (compare [Buolamwini & Gebru 2018]; [Suresh & Guttag 2021]).
 *
 *   AI.widgets.biaslab() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  blPlotLabel: { en: "Training points of group A (circles) and group B (triangles) with the model's prediction", nl: "Trainingspunten van groep A (cirkels) en groep B (driehoeken) met de voorspelling van het model" },
  blShare: { en: "Share of group B in the training data", nl: "Aandeel van groep B in de trainingsdata" },
  blTraining: { en: "Training… {pct}", nl: "Trainen… {pct}" },
  blTrained: { en: "Trained on {a} points of group A and {b} of group B.", nl: "Getraind op {a} punten van groep A en {b} van groep B." },
  blGroupA: { en: "Group A (circles)", nl: "Groep A (cirkels)" },
  blGroupB: { en: "Group B (triangles)", nl: "Groep B (driehoeken)" },
  blOverall: { en: "Overall (same mix as the training data)", nl: "Totaal (zelfde mix als de trainingsdata)" },
  blErrors: { en: "Error rate on new test points", nl: "Foutpercentage op nieuwe testpunten" },
  blTableLabel: { en: "Error rate per group", nl: "Foutpercentage per groep" },
  blGap: { en: "Group B gets {times}× as many mistakes as group A.", nl: "Groep B krijgt {times}× zoveel fouten als groep A." },
  blEqual: { en: "The error rates are about the same.", nl: "De foutpercentages zijn ongeveer gelijk." },
  blGroup: { en: "Group", nl: "Groep" },
  blRate: { en: "Errors", nl: "Fouten" },
});

AI.widgets.biaslab = function () {
  const SIZE = 280;
  const TOTAL = 300;
  const EPOCHS = 300;
  const state = { share: 0.05, net: null, progress: 0 };

  /* Group A lives on the left and B on the right; their rules for class 1 differ. */
  function sample(group, n, seed) {
    const rnd = AI.rng(seed);
    return Array.from({ length: n }, () => {
      const x = group === "A" ? -1 + rnd() * 1.25 : -0.25 + rnd() * 1.25;
      const y = rnd() * 2 - 1;
      const label = group === "A" ? (y > 0.35 * x + 0.1 ? 1 : 0) : (x > 0.5 ? 1 : 0);
      return { x: [x, y], y: label, group, shape: group === "B" ? "triangle" : null };
    });
  }
  const testA = sample("A", 300, 101);
  const testB = sample("B", 300, 202);
  let train = [];

  function retrain() {
    const nB = Math.max(1, Math.round(TOTAL * state.share));
    train = sample("A", TOTAL - nB, 1).concat(sample("B", nB, 2));
    state.net = AI.nn.create({ sizes: [2, 8, 8, 1], activation: "tanh", seed: 4 });
    state.progress = 0;
  }

  const canvas = AI.canvas(SIZE, SIZE, AI.t("blPlotLabel"));
  const status = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const bars = AI.el("table", { class: "ai-bars ai-group-bars" });
  const verdict = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  function errorRate(points) {
    return 1 - state.net.accuracy(points);
  }

  function draw() {
    const net = state.net;
    AI.plot.field(canvas.ctx, SIZE, (x, y) => net.forward([x, y]).output * 2 - 1, 40);
    AI.plot.points(canvas.ctx, SIZE, train, { radius: 3.5 });
    const done = state.progress >= EPOCHS;
    const nB = train.filter((p) => p.group === "B").length;
    status.textContent = done ? AI.t("blTrained", { a: train.length - nB, b: nB }) : AI.t("blTraining", { pct: AI.percent(state.progress / EPOCHS) });
    const eA = errorRate(testA);
    const eB = errorRate(testB);
    const overall = eA * (1 - state.share) + eB * state.share;
    const row = (label, value, cls) => {
      const bar = AI.el("span", { class: "ai-bar " + cls });
      bar.style.width = Math.min(100, value * 200).toFixed(1) + "%"; // scale: 50% error fills the bar
      return AI.el("tr", null, AI.el("th", { scope: "row", text: label }), AI.el("td", { class: "ai-bar-cell" }, AI.el("span", { class: "ai-bar-track" }, bar), AI.el("span", { class: "ai-bar-value", text: AI.percent(value) })));
    };
    AI.fill(
      bars,
      AI.el("caption", { text: AI.t("blErrors") }),
      AI.el("thead", { class: "visually-hidden" }, AI.el("tr", null, AI.el("th", { scope: "col", text: AI.t("blGroup") }), AI.el("th", { scope: "col", text: AI.t("blRate") }))),
      AI.el("tbody", null, row(AI.t("blGroupA"), eA, "is-a"), row(AI.t("blGroupB"), eB, "is-b"), row(AI.t("blOverall"), overall, "is-all"))
    );
    if (done) verdict.textContent = eB > eA * 1.5 && eB - eA > 0.04 ? AI.t("blGap", { times: AI.format(eB / Math.max(eA, 0.005), 1) }) : AI.t("blEqual");
    else verdict.textContent = "";
  }

  retrain();
  const root = AI.el(
    "div",
    { class: "ai-split" },
    AI.el(
      "div",
      { class: "ai-plot-wrap" },
      canvas.node,
      AI.el("p", { class: "ai-legend-line" }, AI.el("span", { class: "ai-key is-c1" }), AI.t("classBlue"), AI.el("span", { class: "ai-key is-c0" }), AI.t("classOrange"), AI.el("span", { class: "ai-key is-triangle" }), AI.t("blGroupB"))
    ),
    AI.el(
      "div",
      { class: "ai-controls" },
      AI.slider({ label: AI.t("blShare"), min: 0.02, max: 0.5, step: 0.01, value: state.share, format: (v) => AI.percent(v), onInput: (v) => ((state.share = v), retrain()) }),
      status,
      bars,
      verdict
    )
  );
  AI.loop(root, () => {
    if (state.progress >= EPOCHS) return;
    for (let i = 0; i < 20 && state.progress < EPOCHS; i++) {
      state.net.train(train, { rate: 0.1, batch: 10 });
      state.progress += 1;
    }
    draw();
  });
  draw();
  root.test = { state, errors: () => [errorRate(testA), errorRate(testB)], done: () => state.progress >= EPOCHS };
  return root;
};
