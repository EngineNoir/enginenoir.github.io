/*
 * widgets/bpe.js: how a language model cuts text into tokens with byte-pair encoding (BPE)
 * [Sennrich et al. 2016]. Start with single letters; repeatedly glue together the pair that
 * occurs most often. Common words become one token; rare words stay in pieces.
 * (Real tokenizers work on bytes and learn tens of thousands of merges from huge amounts of text.)
 *
 *   AI.widgets.bpe() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  bpeText: { en: "Training text", nl: "Trainingstekst" },
  bpeDefault: {
    en: "low lower lowest newer newest wider widest slow slower slowest the cat sat on the mat the cat ate the rat",
    nl: "laag lager laagst nieuw nieuwer nieuwst wijd wijder wijdst traag trager traagst de kat zat op de mat de kat at de rat",
  },
  bpeMerges: { en: "Number of merges", nl: "Aantal samenvoegingen" },
  bpeTry: { en: "Cut this into tokens", nl: "Knip dit in tokens" },
  bpeTryDefault: { en: "the lowest slower newcomer", nl: "de laagste trager nieuwkomer" },
  bpeCount: { en: "{chars} letters → {tokens} tokens", nl: "{chars} letters → {tokens} tokens" },
  bpeLearned: { en: "Learned merges, in order:", nl: "Geleerde samenvoegingen, op volgorde:" },
  bpeNone: { en: "No merges yet: every letter is a token.", nl: "Nog geen samenvoegingen: elke letter is een token." },
  bpeEnd: { en: "▁ marks the start of a word.", nl: "▁ markeert het begin van een woord." },
});

AI.widgets.bpe = function () {
  const state = { text: AI.t("bpeDefault"), merges: 10, input: AI.t("bpeTryDefault") };
  const words = (text) => text.toLowerCase().split(/\s+/).filter(Boolean).map((w) => ["▁", ...w]);

  /* Learn up to `max` merges from the text. */
  function learn(text, max) {
    let corpus = words(text);
    const merges = [];
    for (let m = 0; m < max; m++) {
      const counts = new Map();
      for (const w of corpus) for (let i = 0; i < w.length - 1; i++) {
        const pair = w[i] + "\u0000" + w[i + 1];
        counts.set(pair, (counts.get(pair) || 0) + 1);
      }
      let best = null;
      let bestCount = 1;
      for (const [pair, count] of counts) if (count > bestCount) [best, bestCount] = [pair, count];
      if (!best) break;
      const [a, b] = best.split("\u0000");
      merges.push({ a, b, count: bestCount });
      corpus = corpus.map((w) => apply(w, a, b));
    }
    return merges;
  }
  function apply(w, a, b) {
    const out = [];
    for (let i = 0; i < w.length; i++) {
      if (i < w.length - 1 && w[i] === a && w[i + 1] === b) {
        out.push(a + b);
        i += 1;
      } else out.push(w[i]);
    }
    return out;
  }
  function tokenize(text, merges) {
    return words(text).map((w) => merges.reduce((t, m) => apply(t, m.a, m.b), w));
  }

  const result = AI.el("div", { class: "ai-tokens", attrs: { "aria-live": "polite" } });
  const count = AI.el("p", { class: "ai-stat" });
  const list = AI.el("ol", { class: "ai-merges" });

  function draw() {
    const merges = learn(state.text, state.merges);
    const tokens = tokenize(state.input, merges);
    let n = 0;
    AI.fill(
      result,
      tokens.map((word) =>
        AI.el(
          "span",
          { class: "ai-token-word" },
          word.map((t) => AI.el("span", { class: "ai-token t" + (n++ % 4), text: t }))
        )
      )
    );
    const chars = state.input.replace(/\s+/g, "").length;
    count.textContent = AI.t("bpeCount", { chars, tokens: n });
    AI.fill(list, merges.length ? merges.map((m) => AI.el("li", null, AI.el("code", { text: m.a }), " + ", AI.el("code", { text: m.b }), " → ", AI.el("code", { text: m.a + m.b }), AI.el("span", { class: "ai-muted", text: ` (${m.count}×)` }))) : AI.el("li", { text: AI.t("bpeNone") }));
  }

  const textArea = AI.el("textarea", { class: "ai-textarea", rows: 3, value: state.text, attrs: { spellcheck: "false", id: AI.id("bpe") } });
  textArea.addEventListener("input", () => ((state.text = textArea.value), draw()));
  const tryInput = AI.el("input", { class: "ai-input", type: "text", value: state.input, attrs: { spellcheck: "false", id: AI.id("bpe") } });
  tryInput.addEventListener("input", () => ((state.input = tryInput.value), draw()));
  draw();
  return AI.el(
    "div",
    { class: "ai-split" },
    AI.el(
      "div",
      { class: "ai-controls" },
      AI.el("div", { class: "ai-control" }, AI.el("label", { attrs: { for: textArea.id }, text: AI.t("bpeText") }), textArea),
      AI.slider({ label: AI.t("bpeMerges"), min: 0, max: 40, value: state.merges, onInput: (v) => ((state.merges = v), draw()) }),
      AI.el("div", { class: "ai-control" }, AI.el("label", { attrs: { for: tryInput.id }, text: AI.t("bpeTry") }), tryInput),
      result,
      count,
      AI.el("p", { class: "ai-muted ai-small", text: AI.t("bpeEnd") })
    ),
    AI.el("div", { class: "ai-controls" }, AI.el("p", { class: "ai-small", text: AI.t("bpeLearned") }), list)
  );
};
