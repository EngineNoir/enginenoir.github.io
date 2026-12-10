/*
 * widgets/sampling.js: how a language model picks the next token. The model gives every possible
 * next token a score (a logit). Softmax turns the scores into chances; temperature, top-k and
 * top-p change those chances before one token is drawn at random.
 *   temperature: divide the scores by T. T < 1: sharper (safer, more repetitive); T > 1: flatter.
 *   top-k [Fan et al. 2018]: keep only the k most likely tokens.
 *   top-p / nucleus [Holtzman et al. 2019]: keep the smallest group of tokens that together has
 *   at least chance p.
 * The scores here are made up for the example (they are not from a real model).
 *
 *   AI.widgets.sampling() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  smPrompt: { en: "Text so far", nl: "Tekst tot nu toe" },
  smTemperature: { en: "Temperature", nl: "Temperatuur" },
  smTopK: { en: "Top-k", nl: "Top-k" },
  smTopP: { en: "Top-p", nl: "Top-p" },
  smAll: { en: "all", nl: "alle" },
  smOff: { en: "off", nl: "uit" },
  smDraw1: { en: "Pick 1 word", nl: "Kies 1 woord" },
  smDraw100: { en: "Pick 100 times", nl: "Kies 100 keer" },
  smClear: { en: "Clear counts", nl: "Tellingen wissen" },
  smChance: { en: "chance", nl: "kans" },
  smScore: { en: "score", nl: "score" },
  smPicked: { en: "picked", nl: "gekozen" },
  smCut: { en: "cut off", nl: "afgekapt" },
  smTableLabel: { en: "Next word, its score, its chance after temperature, top-k and top-p, and how often it was picked", nl: "Volgende woord, de score, de kans na temperatuur, top-k en top-p, en hoe vaak het gekozen is" },
  smResult: { en: "Picked: {word}", nl: "Gekozen: {word}" },
  smMadeUp: { en: "Scores made up for this example.", nl: "Scores verzonnen voor dit voorbeeld." },
  smEntropy: { en: "{n} words left; the most likely has {pct}.", nl: "{n} woorden over; de waarschijnlijkste heeft {pct}." },
});

AI.widgets.sampling = function () {
  const PROMPTS = {
    en: [
      { text: "The cat sat on the", words: [["mat", 3.1], ["floor", 2.7], ["sofa", 2.4], ["chair", 2.1], ["bed", 1.6], ["roof", 1.3], ["table", 1.1], ["keyboard", 0.6], ["moon", -0.8], ["banana", -2.0]] },
      { text: "The capital of France is", words: [["Paris", 6.0], ["a", 2.2], ["the", 1.9], ["located", 1.2], ["Lyon", 0.4], ["not", 0.2], ["beautiful", 0.1], ["Marseille", -0.3], ["London", -1.0], ["purple", -3.0]] },
      { text: "Once upon a time there was a", words: [["little", 3.0], ["king", 2.6], ["girl", 2.6], ["young", 2.3], ["boy", 2.2], ["dragon", 1.9], ["princess", 1.9], ["robot", 0.9], ["spreadsheet", -1.0], ["refrigerator", -1.2]] },
    ],
    nl: [
      { text: "De kat zat op de", words: [["mat", 3.1], ["vloer", 2.7], ["bank", 2.4], ["stoel", 2.1], ["vensterbank", 1.6], ["trap", 1.3], ["tafel", 1.1], ["toetsenbord", 0.6], ["maan", -0.8], ["banaan", -2.0]] },
      { text: "De hoofdstad van Frankrijk is", words: [["Parijs", 6.0], ["een", 2.2], ["de", 1.9], ["gelegen", 1.2], ["Lyon", 0.4], ["niet", 0.2], ["prachtig", 0.1], ["Marseille", -0.3], ["Londen", -1.0], ["paars", -3.0]] },
      { text: "Er was eens een", words: [["koning", 3.0], ["klein", 2.6], ["meisje", 2.6], ["jongen", 2.3], ["prinses", 2.2], ["draak", 1.9], ["oude", 1.9], ["robot", 0.9], ["spreadsheet", -1.0], ["koelkast", -1.2]] },
    ],
  }[AI.lang];
  const state = { prompt: 0, T: 1, k: 10, p: 1, counts: {}, last: null };
  const rnd = AI.rng(Date.now() % 100000);

  /* The chances after temperature, top-k and top-p (0 for tokens that are cut off). */
  function chances() {
    const words = PROMPTS[state.prompt].words;
    const probs = AI.softmax(words.map((w) => w[1]), state.T);
    const order = probs.map((p, i) => i).sort((a, b) => probs[b] - probs[a]);
    const keep = new Set();
    let total = 0;
    for (const i of order) {
      if (keep.size >= state.k) break;
      if (total >= state.p && keep.size > 0) break;
      keep.add(i);
      total += probs[i];
    }
    const sum = [...keep].reduce((s, i) => s + probs[i], 0);
    return probs.map((p, i) => (keep.has(i) ? p / sum : 0));
  }

  function pick(times) {
    const probs = chances();
    const words = PROMPTS[state.prompt].words;
    for (let t = 0; t < times; t++) {
      let r = rnd();
      let i = 0;
      while (i < probs.length - 1 && (r -= probs[i]) > 0) i++;
      while (!probs[i]) i--; // floating point safety
      state.counts[i] = (state.counts[i] || 0) + 1;
      state.last = words[i][0];
    }
    draw();
  }

  const table = AI.el("table", { class: "ai-bars" });
  const output = AI.el("p", { class: "ai-sample-text", attrs: { "aria-live": "polite" } });
  const summary = AI.el("p", { class: "ai-stat" });

  function draw() {
    const words = PROMPTS[state.prompt].words;
    const probs = chances();
    const total = Object.values(state.counts).reduce((a, b) => a + b, 0);
    AI.fill(
      table,
      AI.el("caption", { class: "visually-hidden", text: AI.t("smTableLabel") }),
      AI.el("thead", null, AI.el("tr", null, AI.el("th", { scope: "col", text: "" }), AI.el("th", { scope: "col", class: "num", text: AI.t("smScore") }), AI.el("th", { scope: "col", text: AI.t("smChance") }), AI.el("th", { scope: "col", class: "num", text: AI.t("smPicked") }))),
      AI.el(
        "tbody",
        null,
        words.map(([word, score], i) => {
          const bar = AI.el("span", { class: "ai-bar" });
          bar.style.width = (probs[i] * 100).toFixed(1) + "%";
          const cut = probs[i] === 0;
          return AI.el(
            "tr",
            { class: cut ? "is-cut" : null },
            AI.el("th", { scope: "row", text: word }),
            AI.el("td", { class: "num", text: AI.format(score, 1) }),
            AI.el("td", { class: "ai-bar-cell" }, AI.el("span", { class: "ai-bar-track" }, bar), AI.el("span", { class: "ai-bar-value", text: cut ? AI.t("smCut") : AI.percent(probs[i], probs[i] < 0.01 ? 1 : 0) })),
            AI.el("td", { class: "num", text: total ? String(state.counts[i] || 0) : "–" })
          );
        })
      )
    );
    const left = probs.filter(Boolean).length;
    summary.textContent = AI.t("smEntropy", { n: left, pct: AI.percent(Math.max(...probs)) });
    AI.fill(output, AI.el("span", { class: "ai-muted", text: PROMPTS[state.prompt].text + " " }), state.last ? AI.el("strong", { text: state.last }) : "…");
  }

  const reset = () => {
    state.counts = {};
    state.last = null;
  };
  const kSlider = AI.slider({ label: AI.t("smTopK"), min: 1, max: 10, value: state.k, format: (v) => (v >= 10 ? AI.t("smAll") : String(v)), onInput: (v) => ((state.k = v), reset(), draw()) });
  const pSlider = AI.slider({ label: AI.t("smTopP"), min: 0.1, max: 1, step: 0.05, value: state.p, format: (v) => (v >= 1 ? AI.t("smOff") : AI.format(v, 2)), onInput: (v) => ((state.p = v), reset(), draw()) });
  const root = AI.el(
    "div",
    { class: "ai-split" },
    AI.el(
      "div",
      { class: "ai-controls" },
      AI.select({ label: AI.t("smPrompt"), value: 0, options: PROMPTS.map((p, i) => [i, p.text + " …"]), onChange: (v) => ((state.prompt = Number(v)), reset(), draw()) }),
      AI.slider({ label: AI.t("smTemperature"), min: 0.1, max: 3, step: 0.05, value: state.T, format: (v) => AI.format(v, 2), onInput: (v) => ((state.T = v), reset(), draw()) }),
      kSlider,
      pSlider,
      AI.el("div", { class: "ai-actions" }, AI.button(AI.t("smDraw1"), () => pick(1)), AI.button(AI.t("smDraw100"), () => pick(100), "btn-outline"), AI.button(AI.t("smClear"), () => (reset(), draw()), "btn-outline")),
      output
    ),
    AI.el("div", { class: "ai-plot-wrap" }, AI.el("div", { class: "ai-scroll" }, table), summary, AI.el("p", { class: "ai-muted ai-small", text: AI.t("smMadeUp") }))
  );
  draw();
  root.test = { chances, state };
  return root;
};
