/*
 * predict.js: "Predict, then run" (PRIMM). Students first write down what they think the
 * program prints, then run it and compare. Thinking first makes the result stick, and a
 * wrong prediction shows exactly which idea needs fixing.
 *
 *   PY.widgets.predict(block, { key }) → element
 *   block = { t: "predict", id, code, stdin: [...], options: [...], explain, tag }
 *     options  optional: multiple choice instead of a free text answer (each option is the full output)
 *     explain  shown after running: why the output is what it is
 *     tag      misconception noted when the prediction is wrong
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

PY.widgets.predict = function (block, context = {}) {
  const code = String(PY.L(block.code));
  const key = context.key;
  const options = block.options ? PY.loc(block.options) : null;
  const state = PY.store.activity(key);

  let answerField;
  let choice = null;
  if (options) {
    answerField = PY.el(
      "div",
      { class: "py-options", attrs: { role: "radiogroup", "aria-label": PY.t("yourPrediction") } },
      options.map((option, i) => {
        const radio = PY.el("input", { type: "radio", name: key + "-predict", value: String(i), on: { change: () => ((choice = i), (check.disabled = false)) } });
        return PY.el("label", { class: "py-option" }, radio, PY.el("pre", { class: "py-option-code", text: option }));
      })
    );
  } else {
    answerField = PY.el("textarea", {
      class: "py-predict-field",
      rows: 3,
      spellcheck: false,
      attrs: { "aria-label": PY.t("yourPrediction"), placeholder: PY.t("predictPlaceholder") },
      on: { input: () => (check.disabled = !answerField.value.trim()) },
    });
  }

  const feedback = PY.el("div", { class: "py-predict-feedback", attrs: { "aria-live": "polite" } });
  const check = PY.el("button", { class: "btn py-run", type: "button", text: PY.t("runToCheck"), disabled: true, on: { click: runIt } });

  async function runIt() {
    check.disabled = true;
    PY.fill(feedback, PY.el("p", { class: "py-muted", text: PY.t("running") }));
    let output = "";
    const result = await PY.runner.run(code, { mode: "run", stdin: PY.loc(block.stdin || []), interactive: false, seed: 1 }, { onOutput: (kind, text) => (output += text) });
    PY.clear(feedback);
    check.disabled = false;
    if (result.status !== "ok") {
      const con = PY.widgets.console();
      feedback.append(con.node);
      if (result.status === "error") {
        con.writeSegments([["out", output]]);
        con.error(result.error, code);
      } else con.result(result);
      return;
    }
    const actual = PY.normalizeOutput(output);
    const predicted = options ? PY.normalizeOutput(options[choice]) : PY.normalizeOutput(answerField.value);
    const right = actual === predicted || (!options && actual.replace(/\s+/g, " ") === predicted.replace(/\s+/g, " "));

    PY.append(feedback, [
      PY.el("p", { class: right ? "py-good" : "py-bad", text: right ? PY.t("predictRight") : PY.t("predictWrong") }),
      PY.el(
        "div",
        { class: "py-compare" },
        PY.el("div", null, PY.el("p", { class: "py-panel-title", text: PY.t("youPredicted") }), diffView(predicted, actual)),
        PY.el("div", null, PY.el("p", { class: "py-panel-title", text: PY.t("pythonPrinted") }), PY.el("pre", { class: "py-console-out", text: actual || " " }))
      ),
      block.explain ? PY.el("div", { class: "py-explain" }, PY.el("p", { class: "py-panel-title", text: PY.t("why") }), PY.el("p", null, PY.rich(block.explain))) : null,
      right ? null : PY.el("p", { class: "py-hint" }, PY.rich(PY.t("predictReflect"))),
    ]);
    if (!right && block.tag) PY.store.noteMisconception(block.tag);
    if (right && block.tag) PY.store.clearMisconception(block.tag);
    PY.store.setActivity(key, { done: true, attempts: (PY.store.activity(key).attempts || 0) + 1, right });
  }

  /* The prediction, with lines that differ from the real output marked. */
  function diffView(predicted, actual) {
    const real = actual.split("\n");
    const pre = PY.el("pre", { class: "py-console-out" });
    predicted.split("\n").forEach((line, i) => {
      pre.append(PY.el("span", { class: line === real[i] ? "" : "py-diff-bad", text: line + "\n" }));
    });
    return pre;
  }

  return PY.el(
    "div",
    { class: "py-block py-predict" + (state.done ? " is-done" : "") },
    PY.el("div", { class: "py-block-head" }, PY.el("p", { class: "py-block-title" }, PY.el("span", { class: "py-badge", text: PY.t("predict") }), " ", PY.rich(block.title || PY.t("predictTitle")))),
    PY.code(code),
    block.stdin && block.stdin.length ? PY.el("p", { class: "py-muted" }, PY.rich(PY.t("predictInput", { lines: PY.loc(block.stdin).map((l) => "`" + l + "`").join(", ") }))) : null,
    answerField,
    PY.el("div", { class: "py-actions" }, check),
    feedback
  );
};
