/*
 * runnable.js: a code example students can run, change and step through.
 *
 *   PY.widgets.runnable(block, { key }) → element
 *   block = { t: "code", title, code, files: { "test.txt": "..." }, trace: false, tryThis: [text, ...] }
 *     code     may be { en, nl }
 *     trace    false hides the "Step through" button (default: shown)
 *     tryThis  small "change the code" tasks shown under the example (PRIMM: modify)
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

PY.widgets.runnable = function (block, context = {}) {
  const original = String(PY.L(block.code));
  const files = block.files ? PY.loc(block.files) : null;
  const editor = PY.editor({ code: original, onRun: run, label: PY.L(block.title) || PY.t("example") });
  const con = PY.widgets.console();
  const tracerSlot = PY.el("div", { class: "py-tracer-slot" });
  let lastInput = [];

  const runButton = PY.el("button", { class: "btn py-run", type: "button", text: PY.t("run"), on: { click: run } });
  const traceButton =
    block.trace === false
      ? null
      : PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("stepThrough"), on: { click: trace } });
  const resetButton = PY.el("button", {
    class: "btn btn-outline py-reset",
    type: "button",
    text: PY.t("reset"),
    hidden: true,
    on: {
      click: () => {
        editor.value = original;
        editor.clearMarks();
        resetButton.hidden = true;
        con.clear();
        PY.clear(tracerSlot);
      },
    },
  });

  editor.node.addEventListener("input", () => {
    resetButton.hidden = editor.value === original;
  });

  function run() {
    PY.clear(tracerSlot);
    runButton.disabled = true;
    PY.runInteractive({
      code: editor.value,
      editor,
      con,
      files,
      onDone: (result, stdin) => {
        lastInput = stdin;
        runButton.disabled = false;
        if (result.status === "ok" && !con.node.querySelector(".py-console-out span")) con.status("info", PY.t("noOutput"));
      },
    }).finally(() => {
      runButton.disabled = false;
    });
  }

  function trace() {
    con.clear();
    editor.clearMarks();
    PY.fill(tracerSlot, PY.widgets.tracer({ code: editor.value, editor, files, stdin: lastInput.slice() }));
  }

  const head = PY.el(
    "div",
    { class: "py-block-head" },
    block.title ? PY.el("p", { class: "py-block-title" }, PY.rich(block.title)) : null,
    PY.el("div", { class: "py-actions" }, runButton, traceButton, resetButton)
  );

  const filesNote = files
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
        PY.el("ul", null, block.tryThis.map((item) => PY.el("li", null, PY.rich(item))))
      )
    : null;

  return PY.el("div", { class: "py-block py-runnable" }, head, filesNote, editor.node, con.node, tracerSlot, tryThis);
};
