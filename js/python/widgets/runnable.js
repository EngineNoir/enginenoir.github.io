/*
 * runnable.js: a code example with its recorded output and a step-by-step tracer.
 * Nothing runs in the browser: the output and the steps were recorded with real Python by
 * tools/python-record.js. Students run and change the code in their own Jupyter notebook.
 *
 *   PY.widgets.runnable(block, { key }) → element
 *   block = { t: "code", title, code, files: { "test.txt": "..." }, runs: [[...], ...], trace: false, tryThis: [text, ...] }
 *     code     may be { en, nl }
 *     runs     for programs with input(): the lines typed in, one list per recorded run
 *     trace    false hides the "Step through" button (default: shown)
 *     tryThis  small "change the code" tasks for the notebook (PRIMM: modify)
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

PY.widgets.runnable = function (block) {
  const code = String(PY.L(block.code));
  const files = block.files ? PY.loc(block.files) : {};
  const runs = block.runs ? PY.loc(block.runs) : [[]];
  let run = 0;

  const editor = PY.editor({ code, readOnly: true, label: PY.L(block.title) || PY.t("example") });
  const con = PY.widgets.console();
  const tracerSlot = PY.el("div", { class: "py-tracer-slot" });
  const recording = () => PY.recorded(code, runs[run], files);

  const outputButton = PY.el("button", { class: "btn py-run", type: "button", text: PY.t("showOutput"), on: { click: showOutput } });
  const traceButton =
    block.trace === false ? null : PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("stepThrough"), on: { click: trace } });
  const copyButton = PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("copyCode"), on: { click: () => PY.copyText(code, copyButton) } });

  function showOutput() {
    PY.clear(tracerSlot);
    editor.clearMarks();
    con.recording(recording(), code, editor);
  }

  function trace() {
    con.clear();
    editor.clearMarks();
    const rec = recording();
    PY.fill(tracerSlot, PY.widgets.tracer({ code, editor, recording: rec && rec.trace }));
  }

  /* Programs with input(): pick which recorded run to see. */
  const runPicker =
    runs.length > 1 || runs[0].length
      ? PY.el(
          "div",
          { class: "py-runs", attrs: { role: "radiogroup", "aria-label": PY.t("recordedRuns") } },
          PY.el("span", { class: "py-runs-label", text: PY.t("recordedRuns") }),
          runs.map((lines, i) => {
            const chip = PY.el("button", {
              class: "py-chip",
              type: "button",
              text: lines.join(", "),
              attrs: { role: "radio", "aria-checked": String(i === 0), title: PY.t("inputLines", { lines: lines.join(", ") }) },
              on: {
                click: () => {
                  run = i;
                  chip.parentNode.querySelectorAll(".py-chip").forEach((c) => c.setAttribute("aria-checked", String(c === chip)));
                  if (tracerSlot.firstChild) trace();
                  else showOutput();
                },
              },
            });
            return chip;
          })
        )
      : null;

  const head = PY.el(
    "div",
    { class: "py-block-head" },
    block.title ? PY.el("p", { class: "py-block-title" }, PY.rich(block.title)) : null,
    PY.el("div", { class: "py-actions" }, outputButton, traceButton, copyButton)
  );

  const filesNote = Object.keys(files).length
    ? PY.el(
        "details",
        { class: "py-files-note" },
        PY.el("summary", { text: PY.t("filesInFolder", { files: Object.keys(files).join(", ") }) }),
        Object.entries(files).map(([name, text]) =>
          PY.el("div", null, PY.el("p", { class: "py-file-name", text: name }), PY.el("pre", { class: "py-file-text", text }))
        )
      )
    : null;

  const tryThis = block.tryThis
    ? PY.el(
        "div",
        { class: "py-try" },
        PY.el("p", { class: "py-try-title", text: PY.t("tryThis") }),
        PY.el("ul", null, PY.loc(block.tryThis).map((item) => PY.el("li", null, PY.rich(item))))
      )
    : null;

  return PY.el("div", { class: "py-block py-runnable" }, head, filesNote, editor.node, runPicker, con.node, tracerSlot, tryThis);
};
