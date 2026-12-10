/*
 * tracer.js: step through a program line by line and watch the variables change
 * (like tracing a program on paper, or Python Tutor).
 *
 *   PY.widgets.tracer({ code, editor, files, stdin }) → element
 *
 * The program is run once in "trace" mode; py_sandbox.py records every step (the line that is
 * about to run, all variables of every active function, the output so far). This widget only
 * plays those steps back. In the editor the line about to run is marked, and the line that
 * just ran is marked more faintly. When the program asks for input, the tracer asks for it
 * and records again.
 *
 * "Guess the next line" mode: before each step the student types which line runs next.
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

PY.widgets.tracer = function ({ code, editor, files, stdin }) {
  const node = PY.el("div", { class: "py-tracer", tabindex: "-1", attrs: { "aria-label": PY.t("tracer") } });
  const input = (stdin || []).slice();
  let steps = [];
  let segments = [];
  let index = 0;
  let guessing = false;

  node.append(PY.el("p", { class: "py-muted", text: PY.t("tracerLoading") }));
  record();

  async function record() {
    const result = await PY.runner.run(code, { mode: "trace", stdin: input, interactive: true, files: files || {}, seed: 7 }, { timeout: 15000 });
    PY.clear(node);
    if (result.status === "need_input") {
      const field = PY.el("input", { type: "text", class: "py-console-input", attrs: { "aria-label": PY.t("inputLabel") } });
      const form = PY.el(
        "form",
        { class: "py-console-ask" },
        PY.el("span", { class: "py-console-ask-label", text: PY.t("tracerNeedsInput", { n: input.length + 1 }) }),
        field,
        PY.el("button", { class: "btn", type: "submit", text: PY.t("inputSend") })
      );
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        input.push(field.value);
        PY.fill(node, PY.el("p", { class: "py-muted", text: PY.t("tracerLoading") }));
        record();
      });
      node.append(form);
      field.focus();
      return;
    }
    if (result.status === "error" && !(result.steps && result.steps.length)) {
      const con = PY.widgets.console();
      node.append(con.node);
      con.error(result.error, code, editor);
      return;
    }
    if (!result.steps || !result.steps.length) {
      const con = PY.widgets.console();
      node.append(con.node);
      con.result(result);
      if (result.status === "ok") con.status("info", PY.t("tracerEmpty"));
      return;
    }
    steps = result.steps;
    segments = result.segments || [];
    build(result);
  }

  function build(result) {
    const counter = PY.el("span", { class: "py-tracer-count" });
    const slider = PY.el("input", {
      type: "range",
      min: 0,
      max: steps.length - 1,
      value: 0,
      class: "py-tracer-slider",
      attrs: { "aria-label": PY.t("tracerStep") },
      on: { input: () => go(Number(slider.value)) },
    });
    const button = (text, label, fn) => PY.el("button", { class: "btn btn-outline py-tracer-btn", type: "button", text, attrs: { "aria-label": label }, on: { click: fn } });
    const first = button("⏮", PY.t("first"), () => go(0));
    const back = button("◀", PY.t("back"), () => go(index - 1));
    const next = button("▶", PY.t("next"), () => (guessing ? askGuess() : go(index + 1)));
    const last = button("⏭", PY.t("last"), () => go(steps.length - 1));
    const guessToggle = PY.el("input", { type: "checkbox", on: { change: () => (guessing = guessToggle.checked) } });
    const note = PY.el("p", { class: "py-tracer-note", attrs: { "aria-live": "polite" } });
    const guessBox = PY.el("div", { class: "py-tracer-guess" });
    const frames = PY.el("div", { class: "py-tracer-frames" });
    const output = PY.el("pre", { class: "py-console-out py-tracer-out" });

    node.append(
      PY.el("div", { class: "py-tracer-bar" }, first, back, next, last, slider, counter),
      PY.el("label", { class: "py-tracer-guess-toggle" }, guessToggle, " ", PY.t("guessMode")),
      guessBox,
      note,
      PY.el(
        "div",
        { class: "py-tracer-panels" },
        PY.el("div", null, PY.el("p", { class: "py-panel-title", text: PY.t("variables") }), frames),
        PY.el("div", null, PY.el("p", { class: "py-panel-title", text: PY.t("output") }), output)
      )
    );
    if (result.status === "limit") node.append(PY.el("p", { class: "py-console-status is-error", text: PY.t("stepLimit") }));
    if (result.status === "error") node.append(PY.el("p", { class: "py-console-status is-error", text: PY.t("tracerEndsInError") }));

    node.addEventListener("keydown", (event) => {
      if (event.target.tagName === "INPUT" && event.target.type === "text") return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        guessing ? askGuess() : go(index + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(index - 1);
      }
    });

    function askGuess() {
      if (index >= steps.length - 1) return;
      PY.clear(guessBox);
      const field = PY.el("input", { type: "number", min: 1, class: "py-guess-field", attrs: { "aria-label": PY.t("guessLabel") } });
      const form = PY.el("form", { class: "py-console-ask" }, PY.el("span", { text: PY.t("guessLabel") }), field, PY.el("button", { class: "btn", type: "submit", text: PY.t("check") }));
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const expected = steps[index + 1].line;
        const right = Number(field.value) === expected;
        PY.fill(guessBox, PY.el("p", { class: right ? "py-good" : "py-bad", text: right ? PY.t("guessRight", { n: expected }) : PY.t("guessWrong", { n: expected }) }));
        if (!right) PY.store.noteMisconception("trace-order");
        go(index + 1);
      });
      guessBox.append(form);
      field.focus();
    }

    function go(target) {
      index = Math.max(0, Math.min(steps.length - 1, target));
      const step = steps[index];
      const previous = index > 0 ? steps[index - 1] : null;
      slider.value = index;
      counter.textContent = PY.t("stepOf", { i: index + 1, n: steps.length });
      back.disabled = first.disabled = index === 0;
      next.disabled = last.disabled = index === steps.length - 1;

      editor.mark(step.line, "current");
      editor.mark(previous && previous.line !== step.line ? previous.line : null, "previous");

      // What happens at this step
      const frame = step.stack[step.stack.length - 1];
      let text;
      if (step.event === "return" && frame.name === "<module>") text = PY.t("traceEnd");
      else if (step.event === "return") text = PY.t("traceReturn", { f: frame.name, v: step.value });
      else if (step.event === "exception") text = PY.t("traceException", { e: step.error, n: step.line });
      else text = PY.t("traceLine", { n: step.line });
      note.textContent = text;

      // Variables of every active function (outermost first)
      const before = new Map();
      if (previous) for (const f of previous.stack) for (const [name, value] of f.vars) before.set(f.name + "/" + name, value);
      PY.clear(frames);
      for (const f of step.stack) {
        const rows = f.vars.map(([name, value, type]) => {
          const old = before.get(f.name + "/" + name);
          const changed = previous && old !== value;
          return PY.el(
            "tr",
            { class: changed ? "is-changed" : "" },
            PY.el("th", { scope: "row", text: name }),
            PY.el("td", { class: "py-var-value", text: value }),
            PY.el("td", { class: "py-var-type", text: type })
          );
        });
        frames.append(
          PY.el(
            "div",
            { class: "py-frame" },
            PY.el("p", { class: "py-frame-name", text: f.name === "<module>" ? PY.t("globalFrame") : PY.t("functionFrame", { f: f.name }) }),
            rows.length
              ? PY.el("table", { class: "py-vars" }, PY.el("tbody", null, rows))
              : PY.el("p", { class: "py-muted", text: PY.t("noVariables") })
          )
        );
      }

      // Output so far
      PY.clear(output);
      let left = step.out;
      for (const [kind, text] of segments) {
        if (left <= 0) break;
        output.append(PY.el("span", { class: "py-out-" + kind, text: text.slice(0, left) }));
        left -= text.length;
      }
      if (!output.textContent) output.append(PY.el("span", { class: "py-muted", text: PY.t("noOutputYet") }));
    }

    go(0);
    node.focus({ preventScroll: true });
  }

  return node;
};
