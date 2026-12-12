/*
 * widgets/bayesicl.js: in-context learning seen as Bayesian inference (Xie et al. 2021).
 *
 * The idea: during pre-training a model sees text produced by many hidden "concepts". When a prompt
 * contains a few examples, the best next-token prediction is to work out which concept produced
 * them, and answer as that concept would. Nothing in the model changes; only the evidence in the
 * context does.
 *
 * Here the concepts are six rules on numbers. The student adds examples "x → y" to the prompt;
 * the page computes the posterior P(rule | examples) ∝ P(rule) · Π P(example | rule), where an
 * example is right with probability 1 − ε and otherwise any number from 1 to 100 (noise). Then it
 * predicts the answer for a new question by averaging the rules' answers, weighted by the posterior.
 * Real language models are not literally doing this sum, but their behaviour often looks like it.
 *
 *   AI.widgets.bayesicl() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  biRule: { en: "Examples come from the rule", nl: "Voorbeelden komen van de regel" },
  biX: { en: "Input of the next example", nl: "Invoer van het volgende voorbeeld" },
  biAdd: { en: "Add an example", nl: "Voorbeeld toevoegen" },
  biAddWrong: { en: "Add a wrong example", nl: "Fout voorbeeld toevoegen" },
  biClear: { en: "Empty the prompt", nl: "Prompt leegmaken" },
  biPrior: { en: "What pre-training saw", nl: "Wat de pre-training zag" },
  bi_uniform: { en: "every rule equally often", nl: "elke regel even vaak" },
  bi_skewed: { en: "mostly \"double\" (a strong prior)", nl: "vooral \"verdubbel\" (een sterke prior)" },
  biNoise: { en: "Chance that an example is wrong (ε)", nl: "Kans dat een voorbeeld fout is (ε)" },
  biPrompt: { en: "The prompt", nl: "De prompt" },
  biEmpty: { en: "(no examples yet: the model can only use its prior)", nl: "(nog geen voorbeelden: het model kan alleen zijn prior gebruiken)" },
  biPosterior: { en: "Which rule produced these examples? (posterior)", nl: "Welke regel maakte deze voorbeelden? (posterior)" },
  biPredict: { en: "Prediction for {q} → ?", nl: "Voorspelling voor {q} → ?" },
  biNone: { en: "No rule fits these examples.", nl: "Geen enkele regel past bij deze voorbeelden." },
});

AI.widgets.bayesicl = function () {
  const RULES = [
    { name: "double", f: (x) => 2 * x },
    { name: "square", f: (x) => x * x },
    { name: "add 2", f: (x) => x + 2 },
    { name: "add 3", f: (x) => x + 3 },
    { name: "times 3", f: (x) => 3 * x },
    { name: "add 10", f: (x) => x + 10 },
  ];
  const s = { rule: 1, x: 2, prior: "uniform", eps: 0.02, examples: [], query: 5 };
  const rnd = AI.rng(9);

  const prior = () => (s.prior === "uniform" ? RULES.map(() => 1 / RULES.length) : RULES.map((r) => (r.name === "double" ? 0.75 : 0.05)));
  function posterior() {
    const p = prior().map((pr, i) => {
      let like = pr;
      for (const [x, y] of s.examples) like *= (1 - s.eps) * (RULES[i].f(x) === y ? 1 : 0) + s.eps / 100;
      return like;
    });
    const z = p.reduce((a, b) => a + b, 0);
    return p.map((v) => v / z);
  }

  const prompt = AI.el("p", { class: "ad-prompt" });
  const bars = AI.el("div", { class: "ad-meters" });
  const pred = AI.el("div", { class: "ad-meters" });
  const predTitle = AI.el("p", { class: "ad-subtitle" });

  function draw() {
    AI.fill(prompt, s.examples.length ? s.examples.map(([x, y]) => AI.el("code", { text: `${x} → ${y}` })) : AI.el("span", { class: "ai-muted", text: AI.t("biEmpty") }));
    const post = posterior();
    AI.fill(bars, RULES.map((r, i) => AI.meter(r.name, post[i], AI.percent(post[i], 1), "is-c1")));
    const answers = new Map();
    RULES.forEach((r, i) => answers.set(r.f(s.query), (answers.get(r.f(s.query)) || 0) + post[i]));
    predTitle.textContent = AI.t("biPredict", { q: s.query });
    AI.fill(pred, [...answers].sort((a, b) => b[1] - a[1]).map(([y, p]) => AI.meter(String(y), p, AI.percent(p, 1), "is-c2")));
  }

  const add = (wrong) => {
    const y = RULES[s.rule].f(s.x);
    let shown = y;
    if (wrong) while (shown === y) shown = 1 + rnd.int(100);
    s.examples.push([s.x, shown]);
    draw();
  };

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.select({ label: AI.t("biRule"), value: s.rule, options: RULES.map((r, i) => [i, r.name]), onChange: (v) => (s.rule = Number(v)) }),
      AI.select({ label: AI.t("biX"), value: s.x, options: [1, 2, 3, 4, 6, 7, 8, 9].map((x) => [x, String(x)]), onChange: (v) => (s.x = Number(v)) }),
      AI.select({ label: AI.t("biPrior"), value: s.prior, options: ["uniform", "skewed"].map((k) => [k, AI.t("bi_" + k)]), onChange: (v) => ((s.prior = v), draw()) }),
      AI.slider({ label: AI.t("biNoise"), min: 0, max: 0.3, step: 0.01, value: s.eps, format: (v) => AI.percent(v), onInput: (v) => ((s.eps = v), draw()) })
    ),
    AI.el("div", { class: "ai-actions" }, AI.button(AI.t("biAdd"), () => add(false)), AI.button(AI.t("biAddWrong"), () => add(true), "btn-outline"), AI.button(AI.t("biClear"), () => ((s.examples = []), draw()), "btn-outline")),
    AI.el("div", null, AI.el("p", { class: "ad-subtitle", text: AI.t("biPrompt") }), prompt),
    AI.el("div", { class: "ad-two-cols" }, AI.el("div", null, AI.el("p", { class: "ad-subtitle", text: AI.t("biPosterior") }), bars), AI.el("div", null, predTitle, pred))
  );
  draw();
  root.test = { state: s, posterior, add, draw };
  return root;
};
