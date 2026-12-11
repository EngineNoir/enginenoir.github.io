/*
 * widgets/practice.js: exercises you answer on the page.
 *
 *   NB.exerciseItem(exercise, n, onResult)   one exercise: prompt, answer box, check, hint, steps
 *   NB.widgets.exercises({ types, options, count, level })   a small block of exercises in a topic
 *   NB.practicePage(view, params)            the practice generator (#/practice?…)
 *
 * The practice page keeps its settings in the address, e.g. #/practice?t=convert,add&l=2&n=10&s=4821
 * so a set can be shared as a link. The same settings always give the same exercises.
 */
window.NB = window.NB || {};
NB.widgets = NB.widgets || {};

(function () {
  const N = NB.num;

  // A colour exercise shows its colour (set with style.background: the page's CSP forbids style="…").
  function swatch(colour) {
    const node = NB.el("span", { class: "nb-swatch nb-swatch-big", attrs: { "aria-hidden": "true" } });
    node.style.background = colour;
    return node;
  }

  NB.exerciseItem = function (ex, n, onResult) {
    const input = NB.el("input", { type: "text", class: "nb-mono nb-answer", attrs: { "aria-label": NB.t("answer") + " " + n, spellcheck: "false", autocomplete: "off", autocapitalize: "off" } });
    const feedback = NB.el("p", { class: "nb-feedback", attrs: { "aria-live": "polite" } });
    const item = NB.el("li", { class: "nb-exercise" });
    let solved = false; // the score counts each exercise once, when it is first answered correctly
    // progress (feedback.js): the same exercise counts once, however often it is drawn or checked
    const key = ex.type + "|" + NB.L(ex.prompt);
    const helped = () => NB.progress && NB.progress.helped(ex.type, { item: key });

    function check() {
      const text = input.value.trim();
      if (!text) return (feedback.className = "nb-feedback"), (feedback.textContent = NB.t("empty"));
      const ok = Boolean(ex.check(text));
      item.classList.toggle("is-right", ok);
      item.classList.toggle("is-wrong", !ok);
      feedback.className = "nb-feedback " + (ok ? "nb-good" : "nb-bad");
      if (ok) feedback.textContent = NB.t("correct");
      else if (ex.answerBase && N.parse(text, ex.answerBase) == null) feedback.textContent = NB.t("wrongInvalid", { base: ex.answerBase });
      else feedback.textContent = NB.t("wrong");
      if (NB.progress) NB.progress.attempt(ex.type, ok, { item: key });
      if (ok && !solved && onResult) onResult(true);
      if (ok) solved = true;
    }
    input.addEventListener("keydown", (e) => e.key === "Enter" && check());

    const solution = NB.el("details", { class: "nb-details nb-solution" }, NB.el("summary", { text: NB.t("showSolution") }));
    solution.addEventListener("toggle", () => {
      if (solution.open && !solved) helped();
      if (!solution.open || solution.dataset.ready) return;
      solution.dataset.ready = "1";
      const s = ex.solution();
      // Worked steps end with the answer themselves; a short explanation gets the answer on top.
      if (s instanceof Node) solution.append(NB.el("p", { class: "nb-step-answer" }, NB.t("theAnswer", { answer: "" }), NB.el("code", { text: String(ex.answer).replace(/^-/, "−") })), s);
      else solution.append(NB.steps(s));
    });

    const hint = NB.el("details", { class: "nb-details nb-hint" }, NB.el("summary", { text: NB.t("hint") }), NB.el("p", null, NB.rich(ex.hint || "")));
    hint.addEventListener("toggle", () => hint.open && !solved && helped());

    return NB.append(item, [
      NB.el("p", { class: "nb-prompt" }, NB.rich(ex.prompt)),
      ex.colour ? swatch(ex.colour) : null,
      NB.el("div", { class: "nb-answer-row" }, input, NB.button(NB.t("check"), check, "btn-small")),
      feedback,
      hint,
      solution,
      NB.el("p", { class: "nb-print-line", attrs: { "aria-hidden": "true" } }),
    ]);
  };

  function scoreBoard(total) {
    const node = NB.el("p", { class: "nb-score", attrs: { "aria-live": "polite" } });
    let right = 0;
    const show = () => (node.textContent = NB.t("score", { right, total }));
    show();
    node.add = (ok) => ok && (right++, show());
    return node;
  }

  /* An inline block of exercises inside a topic, with a button for new ones. */
  NB.widgets.exercises = function (options) {
    const o = Object.assign({ types: ["convert"], count: 3, level: 1, options: {} }, options);
    const box = NB.el("div", { class: "nb-stack" });
    let seed = Math.floor(Math.random() * 1e6);
    function draw() {
      const list = NB.exercises.set({ types: o.types, level: o.level, count: o.count, seed, options: o.options });
      const score = scoreBoard(list.length);
      NB.fill(
        box,
        NB.el("ol", { class: "nb-exercises" }, list.map((ex, i) => NB.exerciseItem(ex, i + 1, (ok) => score.add(ok)))),
        NB.el("div", { class: "nb-actions" }, score, NB.button(NB.t("newExercises"), () => ((seed = Math.floor(Math.random() * 1e6)), draw()), "btn-outline btn-small"))
      );
    }
    draw();
    return box;
  };

  /* ------------------------------------------------------------ the practice page */
  const GROUPS = ["conversions", "arithmetic", "signed", "bits", "colours", "text"];
  const BASE_CHOICES = () => [
    ["common", NB.t("baseCommon")],
    ["any", NB.t("baseAny")],
    ["rare", NB.t("baseRare")],
    ...Array.from({ length: 35 }, (_, i) => [String(i + 2), String(i + 2)]),
  ];

  function readParams(query) {
    const q = new URLSearchParams(query || "");
    const types = (q.get("t") || "convert").split(",").filter((t) => NB.exercises.TYPES[t]);
    const clampInt = (v, lo, hi, d) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Math.min(hi, Math.max(lo, Math.round(Number(v)))) : d);
    const base = (v, d) => (["common", "any", "rare"].includes(v) ? v : v && clampInt(v, 2, 36, 0) ? String(clampInt(v, 2, 36, 10)) : d);
    return {
      types: types.length ? types : ["convert"],
      level: clampInt(q.get("l"), 1, 3, 1),
      count: clampInt(q.get("n"), 1, 40, 10),
      seed: clampInt(q.get("s"), 1, 999999, 0) || Math.floor(Math.random() * 999999) + 1,
      from: base(q.get("f"), "common"),
      to: base(q.get("to"), "common"),
      base: base(q.get("b"), "common"),
    };
  }

  const writeParams = (p) => "#/practice?" + new URLSearchParams({ t: p.types.join(","), l: p.level, n: p.count, s: p.seed, f: p.from, to: p.to, b: p.base }).toString().replace(/%2C/g, ",");

  NB.practicePage = function (view, query) {
    const p = readParams(query);
    const T = NB.exercises.TYPES;
    const chosen = new Set(p.types);
    const error = NB.el("p", { class: "nb-bad", attrs: { "aria-live": "polite" } });

    const groups = GROUPS.map((g) =>
      NB.el(
        "fieldset",
        { class: "nb-fieldset" },
        NB.el("legend", { text: NB.t("group_" + g) }),
        Object.keys(T)
          .filter((t) => T[t].group === g)
          .map((t) => NB.toggle({ label: NB.t("type_" + t), checked: chosen.has(t), onChange: (on) => (on ? chosen.add(t) : chosen.delete(t)) }))
      )
    );
    const level = NB.select({ label: NB.t("level"), value: p.level, options: [1, 2, 3].map((l) => [l, NB.t("level" + l)]), onChange: (v) => (p.level = Number(v)) });
    const count = NB.select({ label: NB.t("count"), value: p.count, options: [5, 10, 15, 20, 30, 40].map((c) => [c, String(c)]), onChange: (v) => (p.count = Number(v)) });
    const from = NB.select({ label: NB.t("fromBase"), value: p.from, options: BASE_CHOICES(), onChange: (v) => (p.from = v) });
    const to = NB.select({ label: NB.t("toBase"), value: p.to, options: BASE_CHOICES(), onChange: (v) => (p.to = v) });
    const arith = NB.select({ label: NB.t("arithBase"), value: p.base, options: [["common", NB.t("baseMix")], ...BASE_CHOICES().slice(3)], onChange: (v) => (p.base = v) });
    const seed = NB.input({ label: NB.t("seed"), value: String(p.seed), width: "8rem" });
    seed.input.inputMode = "numeric";

    function go(newSeed) {
      if (!chosen.size) return (error.textContent = NB.t("pickOne"));
      const s = newSeed ? Math.floor(Math.random() * 999999) + 1 : Number(String(seed.input.value).replace(/\D/g, "")) || 1;
      location.hash = writeParams(Object.assign({}, p, { types: Object.keys(T).filter((t) => chosen.has(t)), seed: s }));
    }

    const options = { convert: { from: p.from, to: p.to }, add: { base: p.base }, sub: { base: p.base }, mul: { base: p.base } };
    const list = NB.exercises.set({ types: p.types, level: p.level, count: p.count, seed: p.seed, options });
    const score = scoreBoard(list.length);
    const keyBox = NB.el("details", { class: "nb-details nb-key" }, NB.el("summary", { text: NB.t("showKey") }), NB.el("h2", { class: "nb-h2", text: NB.t("answerKey") }), NB.el("ol", { class: "nb-key-list" }, list.map((ex) => NB.el("li", null, NB.el("code", { text: String(ex.answer).replace(/^-/, "−") })))));

    NB.fill(
      view,
      NB.el("header", { class: "nb-head" }, NB.el("h1", { text: NB.t("navPractice") }), NB.el("p", { class: "nb-lead", text: NB.t("practiceIntro") })),
      NB.el(
        "section",
        { class: "nb-widget nb-settings", attrs: { "aria-label": NB.t("settings") } },
        NB.el("h2", { class: "nb-widget-title", text: NB.t("pickTypes") }),
        NB.el("div", { class: "nb-groups-grid" }, groups),
        NB.el("div", { class: "nb-controls" }, level, count, from, to, arith),
        NB.el("div", { class: "nb-controls nb-seed-row" }, seed, NB.button(NB.t("make"), () => go(false)), NB.button(NB.t("makeNew"), () => go(true), "btn-outline")),
        NB.el("p", { class: "nb-muted nb-small", text: NB.t("seedHelp") }),
        error
      ),
      NB.el(
        "section",
        { class: "nb-worksheet" },
        NB.el("div", { class: "nb-sheet-head" }, NB.el("h2", { class: "nb-h2", text: NB.t("worksheetTitle", { seed: p.seed }) }), NB.button(NB.t("print"), () => window.print(), "btn-outline btn-small")),
        NB.el("ol", { class: "nb-exercises" }, list.map((ex, i) => NB.exerciseItem(ex, i + 1, (ok) => score.add(ok)))),
        score,
        keyBox
      )
    );
  };
})();
