/*
 * widgets/attention.js: scaled dot-product attention, step by step [Vaswani et al. 2017, §3.2]:
 *   Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V
 * Every word asks a question (its query q), every word has a label (its key k). The better the
 * label fits the question (a bigger dot product q·k), the more attention. The word then takes in
 * a mix of the other words' values v, weighted by that attention.
 *
 * The vectors here are made by hand (4 numbers, with names) so you can follow the sums. In a real
 * model they are learned, have hundreds of numbers, and nobody chose what the numbers mean.
 * Example sentence from [Uszkoreit 2017].
 *
 *   AI.widgets.attention() → element (calculator + heads, as one widget)
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  atEnding: { en: "Last word", nl: "Laatste woord" },
  atWord: { en: "Word that asks (query)", nl: "Woord dat vraagt (query)" },
  atHead: { en: "Attention head", nl: "Attention-head" },
  atHeadMeaning: { en: "Head 1: who is “it”? (meaning)", nl: "Head 1: wie is “it”? (betekenis)" },
  atHeadPrevious: { en: "Head 2: look at the previous word", nl: "Head 2: kijk naar het vorige woord" },
  atHeadBroad: { en: "Head 3: look at everything a little", nl: "Head 3: kijk overal een beetje naar" },
  atMask: { en: "Causal mask: a word may not look ahead (as in GPT-style models)", nl: "Causaal masker: een woord mag niet vooruitkijken (zoals in GPT-achtige modellen)" },
  atFeatures: { en: "The 4 numbers mean (made up for this example): animal, place, small word, action", nl: "De 4 getallen betekenen (verzonnen voor dit voorbeeld): dier, plek, klein woord, actie" },
  atQuery: { en: "query q of “{word}”", nl: "query q van “{word}”" },
  atKey: { en: "key k", nl: "key k" },
  atDot: { en: "q·k", nl: "q·k" },
  atScaled: { en: "÷ √4", nl: "÷ √4" },
  atWeight: { en: "attention (softmax)", nl: "attention (softmax)" },
  atMasked: { en: "masked", nl: "gemaskeerd" },
  atResult: { en: "New vector for “{word}” = Σ attention × value: {vector}", nl: "Nieuwe vector voor “{word}” = Σ attention × value: {vector}" },
  atMatrixLabel: { en: "Attention from every word (rows) to every word (columns)", nl: "Attention van elk woord (rijen) naar elk woord (kolommen)" },
  atMatrixHelp: { en: "Each row adds up to 100%. Click a row to calculate it above.", nl: "Elke rij telt op tot 100%. Klik op een rij om hem hierboven uit te rekenen." },
  atCellLabel: { en: "{from} → {to}: {pct}", nl: "{from} → {to}: {pct}" },
  atMadeUp: { en: "Illustration with hand-made vectors, not a trained model.", nl: "Illustratie met zelfgemaakte vectoren, geen getraind model." },
  atMaskNote: { en: "With the mask, “it” cannot see “{end}” yet. Its question is still open: animal and street score the same. The model sorts this out later, at the word “{end}”, which may look back.", nl: "Met het masker kan “it” “{end}” nog niet zien. Zijn vraag is nog open: animal en street scoren gelijk. Het model lost dit later op, bij het woord “{end}”, dat wel terug mag kijken." },
});

AI.widgets.attention = function () {
  const BASE = ["The", "animal", "didn't", "cross", "the", "street", "because", "it", "was", "too"];
  const state = { end: "tired", query: 7, head: "meaning", mask: false };
  const words = () => [...BASE, state.end];
  const IT = 7;

  // key vectors: [animal, place, small word, action]
  const KEYS = {
    The: [0, 0, 1, 0], animal: [3, 0, 0, 0], "didn't": [0, 0, 0.5, 1], cross: [0, 0, 0, 2], the: [0, 0, 1, 0], street: [0, 3, 0, 0],
    because: [0, 0, 1, 0.5], it: [0, 0, 1, 0], was: [0, 0, 0.5, 0.5], too: [0, 0, 1, 0], tired: [1, 0, 0, 0.5], wide: [0, 1, 0, 0.5],
  };
  function query(i) {
    const w = words()[i];
    if (i === IT) {
      if (state.mask) return [1.6, 1.6, 0, 0]; // cannot see the last word: undecided
      return state.end === "tired" ? [3.2, 0.4, 0, 0] : [0.4, 3.2, 0, 0];
    }
    if (w === "tired") return [2, 0, 0, 0];
    if (w === "wide") return [0, 2, 0, 0];
    if (w === "cross") return [1, 1, 0, 0];
    if (w === "street" || w === "animal") return [0, 0, 0, 1];
    return [0, 0, 0, 0];
  }
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

  /* scores[i][j] before softmax, for the chosen head */
  function scores(i) {
    const list = words();
    return list.map((w, j) => {
      if (state.mask && j > i) return -Infinity;
      if (state.head === "meaning") return dot(query(i), KEYS[w]) / 2;
      if (state.head === "previous") return j === i - 1 ? 4 : j === i ? 1 : 0;
      return 0.2 * Math.sin(i * 1.7 + j * 0.9); // broad: almost the same everywhere
    });
  }
  const weights = (i) => {
    const s = scores(i);
    const max = Math.max(...s.filter(Number.isFinite));
    const e = s.map((v) => (Number.isFinite(v) ? Math.exp(v - max) : 0));
    const sum = e.reduce((a, b) => a + b, 0);
    return e.map((v) => v / sum);
  };

  const calc = AI.el("div", { class: "ai-attn-calc" });
  const matrix = AI.el("table", { class: "ai-attn-matrix" });
  const maskNote = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const fmt = (v) => AI.format(v, 1);
  const vec = (v) => "[" + v.map(fmt).join(", ") + "]";

  function drawCalc() {
    const list = words();
    const i = state.query;
    const a = weights(i);
    const s = scores(i);
    const q = query(i);
    const rows = list.map((w, j) => {
      const bar = AI.el("span", { class: "ai-bar" });
      bar.style.width = (a[j] * 100).toFixed(1) + "%";
      const masked = !Number.isFinite(s[j]);
      return AI.el(
        "tr",
        { class: masked ? "is-cut" : null },
        AI.el("th", { scope: "row", text: w }),
        state.head === "meaning" ? AI.el("td", null, AI.el("code", { text: vec(KEYS[w]) })) : null,
        state.head === "meaning" ? AI.el("td", { class: "num", text: masked ? "–" : fmt(dot(q, KEYS[w])) }) : null,
        AI.el("td", { class: "num", text: masked ? AI.t("atMasked") : fmt(s[j]) }),
        AI.el("td", { class: "ai-bar-cell" }, AI.el("span", { class: "ai-bar-track" }, bar), AI.el("span", { class: "ai-bar-value", text: AI.percent(a[j]) }))
      );
    });
    const out = [0, 0, 0, 0];
    list.forEach((w, j) => KEYS[w].forEach((v, k) => (out[k] += a[j] * v)));
    AI.fill(
      calc,
      state.head === "meaning" ? AI.el("p", { class: "ai-formula" }, AI.el("code", { text: `${AI.t("atQuery", { word: list[i] })} = ${vec(q)}` })) : null,
      AI.el("div", { class: "ai-scroll" }, AI.el(
        "table",
        { class: "ai-bars ai-attn-table" },
        AI.el(
          "thead",
          null,
          AI.el(
            "tr",
            null,
            AI.el("th", { scope: "col", text: "" }),
            state.head === "meaning" ? AI.el("th", { scope: "col", text: AI.t("atKey") }) : null,
            state.head === "meaning" ? AI.el("th", { scope: "col", class: "num", text: AI.t("atDot") }) : null,
            AI.el("th", { scope: "col", class: "num", text: state.head === "meaning" ? AI.t("atScaled") : AI.t("smScore") }),
            AI.el("th", { scope: "col", text: AI.t("atWeight") })
          )
        ),
        AI.el("tbody", null, rows)
      )),
      state.head === "meaning" ? AI.el("p", { class: "ai-formula" }, AI.el("code", { text: AI.t("atResult", { word: list[i], vector: vec(out) }) })) : null
    );
  }

  function drawMatrix() {
    const list = words();
    const blue = AI.color.get("--ai-c1");
    const bg = AI.color.get("--ai-plot-bg");
    AI.fill(
      matrix,
      AI.el("caption", { class: "visually-hidden", text: AI.t("atMatrixLabel") }),
      AI.el("thead", null, AI.el("tr", null, AI.el("td"), list.map((w) => AI.el("th", { scope: "col" }, AI.el("span", { text: w }))))),
      AI.el(
        "tbody",
        null,
        list.map((from, i) => {
          const a = weights(i);
          const row = AI.el(
            "tr",
            { class: i === state.query ? "is-selected" : null, on: { click: () => select(i) } },
            AI.el("th", { scope: "row" }, AI.el("button", { type: "button", class: "ai-link-button", text: from, attrs: { "aria-pressed": String(i === state.query) }, on: { click: () => select(i) } })),
            list.map((to, j) => {
              const cell = AI.el("td", { attrs: { "aria-label": AI.t("atCellLabel", { from, to, pct: AI.percent(a[j]) }), title: AI.t("atCellLabel", { from, to, pct: AI.percent(a[j]) }) } });
              const rgb = AI.color.mix(bg, blue, Math.pow(a[j], 0.7));
              cell.style.background = `rgb(${rgb.join(",")})`;
              if (a[j] >= 0.3) cell.textContent = Math.round(a[j] * 100);
              return cell;
            })
          );
          return row;
        })
      )
    );
  }

  function select(i) {
    state.query = i;
    querySelect.select.value = String(i);
    draw();
  }
  function draw() {
    drawCalc();
    drawMatrix();
    maskNote.textContent = state.mask && state.head === "meaning" && state.query === IT ? AI.t("atMaskNote", { end: state.end }) : "";
  }

  const querySelect = AI.select({ label: AI.t("atWord"), value: state.query, options: words().map((w, i) => [i, `${i + 1}. ${w}`]), onChange: (v) => select(Number(v)) });
  function refreshQueryOptions() {
    const options = querySelect.select.options;
    options[options.length - 1].textContent = `${words().length}. ${state.end}`;
  }
  draw();
  return AI.el(
    "div",
    { class: "ai-stack" },
    AI.el(
      "div",
      { class: "ai-controls ai-controls-row" },
      AI.select({ label: AI.t("atEnding"), value: state.end, options: [["tired", "tired"], ["wide", "wide"]], onChange: (v) => ((state.end = v), refreshQueryOptions(), draw()) }),
      querySelect,
      AI.select({
        label: AI.t("atHead"),
        value: state.head,
        options: [["meaning", AI.t("atHeadMeaning")], ["previous", AI.t("atHeadPrevious")], ["broad", AI.t("atHeadBroad")]],
        onChange: (v) => ((state.head = v), draw()),
      }),
      AI.toggle({ label: AI.t("atMask"), checked: false, onChange: (v) => ((state.mask = v), draw()) })
    ),
    AI.el("p", { class: "ai-muted ai-small", text: AI.t("atFeatures") }),
    calc,
    maskNote,
    AI.el("div", { class: "ai-scroll" }, matrix),
    AI.el("p", { class: "ai-muted ai-small", text: AI.t("atMatrixHelp") + " " + AI.t("atMadeUp") })
  );
};
