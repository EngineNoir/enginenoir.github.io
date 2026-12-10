/*
 * widgets/ngram.js: a word-chain language model (an n-gram model, as in [Shannon 1948]).
 * It counts which word follows which in a small text and then writes by picking a next word
 * with those counts. Large language models do the same job, predicting the next token, but with
 * a neural network instead of a table of counts, and with a much longer context.
 *
 * Also: "fill the gap", predicting a missing word from the words on both sides (the training
 * task of BERT [Devlin et al. 2018]), here simply with the counts.
 *
 *   AI.widgets.ngram() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  ngCorpus: {
    en: "the cat sat on the mat . the dog sat on the floor . the cat chased the mouse . the dog chased the cat . a robot sat on the chair . the robot read a book . the student read a book about robots . the teacher read a story to the class . the class laughed at the story . the mouse ran under the table . the cat ran after the mouse . the student wrote a story about a cat . a cat is an animal . a dog is an animal . a robot is a machine . the machine learned to read . the robot learned to write a story . the teacher said the story was good . the student said the robot was funny . the dog ate the food on the table . the cat ate the food on the floor . the class went to the park . the dog ran in the park . the robot went to school . the student went to school on monday . on monday the teacher was tired . the cat was tired after the park . the mouse was happy under the table . a story about a robot is funny . the book was about a dog and a cat .",
    nl: "de kat zat op de mat . de hond zat op de vloer . de kat joeg op de muis . de hond joeg op de kat . een robot zat op de stoel . de robot las een boek . de leerling las een boek over robots . de docent las een verhaal voor aan de klas . de klas lachte om het verhaal . de muis rende onder de tafel . de kat rende achter de muis aan . de leerling schreef een verhaal over een kat . een kat is een dier . een hond is een dier . een robot is een machine . de machine leerde lezen . de robot leerde een verhaal schrijven . de docent zei dat het verhaal goed was . de leerling zei dat de robot grappig was . de hond at het eten op de tafel . de kat at het eten op de vloer . de klas ging naar het park . de hond rende in het park . de robot ging naar school . de leerling ging op maandag naar school . op maandag was de docent moe . de kat was moe na het park . de muis was blij onder de tafel . een verhaal over een robot is grappig . het boek ging over een hond en een kat .",
  },
  ngContext: { en: "Words of context", nl: "Woorden context" },
  ngContextHelp: { en: "0: only how common each word is · 1: the previous word · 2: the previous two words", nl: "0: alleen hoe vaak elk woord voorkomt · 1: het vorige woord · 2: de vorige twee woorden" },
  ngStart: { en: "Start with", nl: "Begin met" },
  ngNext: { en: "Next word", nl: "Volgend woord" },
  ngWrite: { en: "Write 15 words", nl: "Schrijf 15 woorden" },
  ngRestart: { en: "Start over", nl: "Opnieuw" },
  ngCandidates: { en: "Possible next words after “{context}”", nl: "Mogelijke volgende woorden na “{context}”" },
  ngNoContext: { en: "Possible next words (no context)", nl: "Mogelijke volgende woorden (geen context)" },
  ngBackoff: { en: "Never seen this context: falling back to a shorter one.", nl: "Deze context nooit gezien: terugvallen op een kortere." },
  ngCopy: { en: "With 2 words of context the model mostly copies whole sentences from its small training text: it has seen too little to do anything else. That is memorising, not understanding.", nl: "Met 2 woorden context kopieert het model vooral hele zinnen uit zijn kleine trainingstekst: het heeft te weinig gezien om iets anders te doen. Dat is uit het hoofd leren, niet begrijpen." },
  ngGapTitle: { en: "Fill the gap", nl: "Vul het gat" },
  ngGapSentence: { en: "Sentence (use ___ for the gap)", nl: "Zin (gebruik ___ voor het gat)" },
  ngGapDefault: { en: "the dog ___ on the floor", nl: "de hond ___ op de vloer" },
  ngGapBest: { en: "Best guesses for the gap:", nl: "Beste gokken voor het gat:" },
  ngGapNone: { en: "Put ___ somewhere in the sentence.", nl: "Zet ___ ergens in de zin." },
  ngShowText: { en: "Show the training text", nl: "Toon de trainingstekst" },
});

AI.widgets.ngram = function () {
  const corpus = AI.t("ngCorpus").split(/\s+/);
  const starts = AI.lang === "nl" ? ["de", "een", "het", "op"] : ["the", "a", "on"];
  const state = { n: 1, T: 1, k: 10, words: [starts[0]] };
  const rnd = AI.rng(Date.now() % 100000);

  /* counts[context][next] for contexts of 0, 1 and 2 words */
  const counts = [{}, {}, {}];
  for (let i = 0; i < corpus.length; i++) {
    for (let n = 0; n <= 2; n++) {
      if (i - n < 0) continue;
      const ctx = corpus.slice(i - n, i).join(" ");
      counts[n][ctx] = counts[n][ctx] || {};
      counts[n][ctx][corpus[i]] = (counts[n][ctx][corpus[i]] || 0) + 1;
    }
  }

  function candidates(words) {
    for (let n = state.n; n >= 0; n--) {
      const ctx = words.slice(words.length - n).join(" ");
      const table = n <= words.length ? counts[n][ctx] : null;
      if (!table) continue;
      const list = Object.entries(table).sort((a, b) => b[1] - a[1]);
      // Scores = log counts; temperature and top-k as in the sampling demo.
      const kept = list.slice(0, state.k);
      const probs = AI.softmax(kept.map(([, c]) => Math.log(c)), state.T);
      return { context: ctx, n, backoff: n < state.n, list: kept.map(([w, c], i) => ({ word: w, count: c, p: probs[i] })) };
    }
    return null;
  }

  function next() {
    const c = candidates(state.words);
    let r = rnd();
    let pick = c.list[c.list.length - 1].word;
    for (const item of c.list) if ((r -= item.p) <= 0) {
      pick = item.word;
      break;
    }
    state.words.push(pick);
    draw();
  }

  const text = AI.el("p", { class: "ai-sample-text", attrs: { "aria-live": "polite" } });
  const table = AI.el("div", { class: "ai-candidates" });
  const note = AI.el("p", { class: "ai-muted ai-small" });

  function draw() {
    AI.fill(text, state.words.join(" ").replace(/ \./g, "."));
    const c = candidates(state.words);
    AI.fill(
      table,
      AI.el("p", { class: "ai-small", text: c.n ? AI.t("ngCandidates", { context: c.context }) : AI.t("ngNoContext") }),
      c.backoff ? AI.el("p", { class: "ai-muted ai-small", text: AI.t("ngBackoff") }) : null,
      AI.el(
        "ul",
        { class: "ai-chance-list" },
        c.list.slice(0, 8).map((item) => {
          const bar = AI.el("span", { class: "ai-bar" });
          bar.style.width = (item.p * 100).toFixed(1) + "%";
          return AI.el("li", null, AI.el("span", { class: "ai-chance-word", text: item.word }), AI.el("span", { class: "ai-bar-track" }, bar), AI.el("span", { class: "ai-bar-value", text: AI.percent(item.p) }));
        })
      )
    );
    note.textContent = state.n === 2 ? AI.t("ngCopy") : "";
  }

  /* ---------------- fill the gap: score(w) = P(w | left word) × P(right word | w) */
  const gapInput = AI.el("input", { class: "ai-input", type: "text", value: AI.t("ngGapDefault"), attrs: { spellcheck: "false", id: AI.id("gap") } });
  const gapOut = AI.el("div", { class: "ai-candidates", attrs: { "aria-live": "polite" } });
  function fillGap() {
    const words = gapInput.value.toLowerCase().split(/\s+/).filter(Boolean);
    const at = words.indexOf("___");
    if (at < 0) return AI.fill(gapOut, AI.el("p", { class: "ai-muted", text: AI.t("ngGapNone") }));
    const left = words[at - 1];
    const right = words[at + 1];
    const vocab = Object.keys(counts[0][""]);
    const total = corpus.length;
    const scored = vocab
      .filter((w) => w !== ".")
      .map((w) => {
        const afterLeft = left && counts[1][left] ? ((counts[1][left][w] || 0) + 0.01) / (Object.values(counts[1][left]).reduce((a, b) => a + b, 0) + 0.01 * vocab.length) : counts[0][""][w] / total;
        const before = right && counts[1][w] ? ((counts[1][w][right] || 0) + 0.01) / (Object.values(counts[1][w]).reduce((a, b) => a + b, 0) + 0.01 * vocab.length) : 1;
        return { word: w, score: afterLeft * before };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    const sum = scored.reduce((s, x) => s + x.score, 0);
    AI.fill(
      gapOut,
      AI.el("p", { class: "ai-small", text: AI.t("ngGapBest") }),
      AI.el(
        "ul",
        { class: "ai-chance-list" },
        scored.map((x) => {
          const bar = AI.el("span", { class: "ai-bar" });
          bar.style.width = ((x.score / sum) * 100).toFixed(1) + "%";
          return AI.el("li", null, AI.el("span", { class: "ai-chance-word", text: x.word }), AI.el("span", { class: "ai-bar-track" }, bar), AI.el("span", { class: "ai-bar-value", text: AI.percent(x.score / sum) }));
        })
      )
    );
  }
  gapInput.addEventListener("input", fillGap);
  fillGap();

  const restart = (word) => {
    state.words = [word || state.words[0]];
    draw();
  };
  const startSelect = AI.select({ label: AI.t("ngStart"), value: starts[0], options: starts.map((w) => [w, w]), onChange: restart });
  draw();
  return AI.el(
    "div",
    { class: "ai-stack" },
    AI.el(
      "div",
      { class: "ai-split" },
      AI.el(
        "div",
        { class: "ai-controls" },
        AI.slider({ label: AI.t("ngContext"), min: 0, max: 2, value: state.n, onInput: (v) => ((state.n = v), draw()) }),
        AI.el("p", { class: "ai-muted ai-small", text: AI.t("ngContextHelp") }),
        AI.slider({ label: AI.t("smTemperature"), min: 0.1, max: 3, step: 0.05, value: state.T, format: (v) => AI.format(v, 2), onInput: (v) => ((state.T = v), draw()) }),
        AI.slider({ label: AI.t("smTopK"), min: 1, max: 10, value: state.k, format: (v) => (v >= 10 ? AI.t("smAll") : String(v)), onInput: (v) => ((state.k = v >= 10 ? 999 : v), draw()) }),
        startSelect,
        AI.el(
          "div",
          { class: "ai-actions" },
          AI.button(AI.t("ngNext"), next),
          AI.button(AI.t("ngWrite"), () => {
            for (let i = 0; i < 15; i++) next();
          }, "btn-outline"),
          AI.button(AI.t("ngRestart"), () => restart(startSelect.select.value), "btn-outline")
        )
      ),
      AI.el("div", { class: "ai-plot-wrap" }, text, table, note)
    ),
    AI.el(
      "div",
      { class: "ai-gap" },
      AI.el("h4", { text: AI.t("ngGapTitle") }),
      AI.el("div", { class: "ai-control" }, AI.el("label", { attrs: { for: gapInput.id }, text: AI.t("ngGapSentence") }), gapInput),
      gapOut
    ),
    AI.el("details", { class: "ai-details" }, AI.el("summary", { text: AI.t("ngShowText") }), AI.el("p", { class: "ai-small", text: AI.t("ngCorpus").replace(/ \./g, ".") }))
  );
};
