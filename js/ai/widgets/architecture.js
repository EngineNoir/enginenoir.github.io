/*
 * widgets/architecture.js: the transformer architecture as a clickable diagram.
 *   "original": the encoder–decoder of "Attention is all you need" (its Figure 1) [Vaswani et al. 2017]
 *   "decoder":  decoder-only, as in GPT-style chat models [Radford et al. 2018]
 * Read from bottom to top, like the figure in the paper. Click a block for an explanation.
 * All explanations are built straight away, so their source numbers are part of the chapter.
 *
 *   AI.widgets.architecture() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  arOriginal: { en: "Original: encoder + decoder (translation)", nl: "Origineel: encoder + decoder (vertalen)" },
  arDecoder: { en: "Decoder-only (GPT-style chat models)", nl: "Alleen decoder (GPT-achtige chatmodellen)" },
  arVersion: { en: "Version", nl: "Versie" },
  arEncoder: { en: "Encoder", nl: "Encoder" },
  arDecoderCol: { en: "Decoder", nl: "Decoder" },
  arClick: { en: "Click a block to see what it does.", nl: "Klik op een blok om te zien wat het doet." },
  arReadUp: { en: "Read from bottom to top.", nl: "Lees van onder naar boven." },
  arDiagramLabel: { en: "Transformer diagram", nl: "Transformerdiagram" },
});

AI.widgets.architecture = function () {
  const PARTS = AI.widgets.architecture.text;
  const details = {};
  for (const [id, part] of Object.entries(PARTS)) {
    details[id] = AI.el("div", { class: "ai-arch-detail", hidden: true }, AI.el("h4", { text: AI.L(part.title) }), AI.el("p", null, AI.rich(part.text)));
  }
  const hint = AI.el("p", { class: "ai-muted", text: AI.t("arClick") });
  const state = { version: "original", picked: null };
  const diagram = AI.el("div", { class: "ai-arch", attrs: { role: "group", "aria-label": AI.t("arDiagramLabel") } });

  const block = (id, cls) =>
    AI.el("button", {
      type: "button",
      class: "ai-arch-block " + (cls || ""),
      text: AI.L(PARTS[id].title),
      attrs: { "aria-pressed": String(state.picked === id) },
      on: { click: () => pick(id) },
    });

  /* A column: the parts are listed from bottom to top, the page shows them top-down. */
  function column(title, inner, below, top) {
    return AI.el(
      "div",
      { class: "ai-arch-col" },
      AI.el("p", { class: "ai-arch-col-title", text: title }),
      top || null,
      AI.el("div", { class: "ai-arch-stack" }, AI.el("button", { type: "button", class: "ai-arch-n", text: "× N", attrs: { "aria-label": AI.L(PARTS.stack.title), "aria-pressed": String(state.picked === "stack") }, on: { click: () => pick("stack") } }), inner.slice().reverse()),
      below.slice().reverse()
    );
  }

  function draw() {
    const encoder = [block("self", "is-attn"), block("norm", "is-norm"), block("ffn", "is-ffn"), block("norm", "is-norm")];
    const decoder = state.version === "original"
      ? [block("masked", "is-attn"), block("norm", "is-norm"), block("cross", "is-attn is-cross"), block("norm", "is-norm"), block("ffn", "is-ffn"), block("norm", "is-norm")]
      : [block("masked", "is-attn"), block("norm", "is-norm"), block("ffn", "is-ffn"), block("norm", "is-norm")];
    const below = () => [block("inputs", "is-io"), block("embed", "is-embed"), block("pos", "is-pos")];
    AI.fill(
      diagram,
      state.version === "original" ? column(AI.t("arEncoder"), encoder, below()) : null,
      column(AI.t("arDecoderCol"), decoder, below(), block("linear", "is-out"))
    );
    diagram.classList.toggle("is-two", state.version === "original");
  }
  function pick(id) {
    state.picked = id;
    Object.entries(details).forEach(([key, node]) => (node.hidden = key !== id));
    hint.hidden = true;
    draw();
  }

  draw();
  return AI.el(
    "div",
    { class: "ai-split ai-arch-wrap" },
    AI.el(
      "div",
      null,
      AI.select({ label: AI.t("arVersion"), value: state.version, options: [["original", AI.t("arOriginal")], ["decoder", AI.t("arDecoder")]], onChange: (v) => ((state.version = v), draw()) }),
      AI.el("p", { class: "ai-muted ai-small", text: AI.t("arReadUp") }),
      diagram
    ),
    AI.el("div", { class: "ai-arch-info", attrs: { "aria-live": "polite" } }, hint, Object.values(details))
  );
};

/* The explanation of every block (also read by the sources page to find the citations). */
AI.widgets.architecture.text = {
  inputs: {
    title: { en: "Inputs (tokens)", nl: "Invoer (tokens)" },
    text: { en: "The text, cut into tokens (see the tokenizer earlier in this chapter). In translation the encoder gets the sentence to translate; the decoder gets the translation so far.", nl: "De tekst, in tokens geknipt (zie de tokenizer eerder in dit hoofdstuk). Bij vertalen krijgt de encoder de zin die vertaald moet worden; de decoder krijgt de vertaling tot nu toe." },
  },
  embed: {
    title: { en: "Embedding", nl: "Embedding" },
    text: { en: "Every token is looked up in a big learned table and becomes a vector: a list of numbers (512 in the original paper). Words that are used in similar ways end up with similar vectors [@mikolov2013].", nl: "Elk token wordt opgezocht in een grote geleerde tabel en wordt een vector: een lijst getallen (512 in het oorspronkelijke artikel). Woorden die op een vergelijkbare manier gebruikt worden, krijgen vergelijkbare vectoren [@mikolov2013]." },
  },
  pos: {
    title: { en: "Positional encoding", nl: "Positionele codering" },
    text: { en: "Attention alone does not see word order, so a pattern for each position is added to the vectors [@vaswani2017]. See the heatmap demo below.", nl: "Attention alleen ziet de volgorde van de woorden niet, dus wordt er per positie een patroon bij de vectoren opgeteld [@vaswani2017]. Zie de heatmap-demo hieronder." },
  },
  self: {
    title: { en: "Multi-head self-attention", nl: "Multi-head self-attention" },
    text: { en: "Every token looks at every other token and takes in what is useful. This happens in several *heads* side by side (8 in the original), each with its own learned queries, keys and values, so each head can look for something different [@vaswani2017; @clark2019]. Try the attention calculator below.", nl: "Elk token kijkt naar elk ander token en neemt op wat nuttig is. Dat gebeurt in meerdere *heads* naast elkaar (8 in het origineel), elk met eigen geleerde queries, keys en values, zodat elke head naar iets anders kan zoeken [@vaswani2017; @clark2019]. Probeer de attention-rekenmachine hieronder." },
  },
  masked: {
    title: { en: "Masked multi-head self-attention", nl: "Gemaskeerde multi-head self-attention" },
    text: { en: "The same, but a token may only look at tokens *before* it (the mask hides the future). That is what makes it possible to train on \"predict the next token\" for every position at once [@vaswani2017; @radford2018].", nl: "Hetzelfde, maar een token mag alleen naar tokens *vóór* zich kijken (het masker verbergt de toekomst). Daardoor kun je in één keer voor elke positie trainen op \"voorspel het volgende token\" [@vaswani2017; @radford2018]." },
  },
  cross: {
    title: { en: "Encoder–decoder attention", nl: "Encoder-decoder-attention" },
    text: { en: "Here the decoder asks the questions (queries) and the encoder's output gives the keys and values: while writing the translation, the decoder looks back at the original sentence. Attention for translation was introduced before transformers by [@bahdanau2014].", nl: "Hier stelt de decoder de vragen (queries) en geeft de uitvoer van de encoder de keys en values: tijdens het schrijven van de vertaling kijkt de decoder terug naar de oorspronkelijke zin. Attention voor vertalen werd al vóór transformers bedacht door [@bahdanau2014]." },
  },
  norm: {
    title: { en: "Add & Norm", nl: "Add & Norm" },
    text: { en: "*Add*: the input of the block is added to its output (a residual connection [@he2015]), so information and gradients can skip past a block; that makes deep stacks trainable. *Norm*: layer normalisation keeps the numbers in a steady range [@ba2016].", nl: "*Add*: de invoer van het blok wordt bij de uitvoer opgeteld (een residuele verbinding [@he2015]), zodat informatie en gradiënten een blok kunnen overslaan; zo zijn diepe stapels te trainen. *Norm*: laagnormalisatie houdt de getallen in een stabiel bereik [@ba2016]." },
  },
  ffn: {
    title: { en: "Feed forward", nl: "Feed forward" },
    text: { en: "A small neural network (two layers, like the ones you trained in chapter 3) applied to every token separately. Most of the model's weights are here [@vaswani2017].", nl: "Een klein neuraal netwerk (twee lagen, zoals die je in hoofdstuk 3 trainde) dat op elk token apart wordt toegepast. Hier zitten de meeste gewichten van het model [@vaswani2017]." },
  },
  stack: {
    title: { en: "× N: the same block, stacked", nl: "× N: hetzelfde blok, gestapeld" },
    text: { en: "The block is repeated N times, each copy with its own weights: N = 6 in the original paper [@vaswani2017]; GPT-3 has 96 layers [@brown2020].", nl: "Het blok wordt N keer herhaald, elke kopie met eigen gewichten: N = 6 in het oorspronkelijke artikel [@vaswani2017]; GPT-3 heeft 96 lagen [@brown2020]." },
  },
  linear: {
    title: { en: "Linear + softmax", nl: "Linear + softmax" },
    text: { en: "The last vector is turned into one score for every token in the vocabulary, and softmax turns the scores into chances. Then one token is picked (see temperature and top-k), added to the text, and everything runs again for the next token.", nl: "De laatste vector wordt omgezet in één score voor elk token in de woordenschat, en softmax maakt van de scores kansen. Dan wordt één token gekozen (zie temperatuur en top-k), aan de tekst toegevoegd, en alles draait opnieuw voor het volgende token." },
  },
};
