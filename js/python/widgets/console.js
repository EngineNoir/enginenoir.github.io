/*
 * console.js: where a program's output appears, like the area under a Jupyter cell.
 *
 *   const con = PY.widgets.console({ onInput(line) })
 *   con.node
 *   con.clear()
 *   con.write(kind, text)     kind: out | err | prompt | echo
 *   con.image(base64png)      a matplotlib figure
 *   con.askInput()            show an input field after the output (for input())
 *   con.status(kind, text)    a short line under the output: ok | error | info
 *   con.error(error, code, editor)   the friendly error box (and marks the line in the editor)
 *
 * Everything is added as text (textContent), never as HTML.
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

PY.widgets.console = function (options = {}) {
  const output = PY.el("pre", { class: "py-console-out", attrs: { "aria-live": "polite" } });
  const extra = PY.el("div", { class: "py-console-extra" });
  const node = PY.el("div", { class: "py-console", hidden: true }, output, extra);
  let last = null;

  const con = {
    node,

    clear() {
      PY.clear(output);
      PY.clear(extra);
      last = null;
      node.hidden = true;
    },

    show() {
      node.hidden = false;
    },

    write(kind, text) {
      node.hidden = false;
      if (last && last.dataset.kind === kind) last.textContent += text;
      else {
        last = PY.el("span", { class: "py-out-" + kind, text, dataset: { kind } });
        output.append(last);
      }
    },

    writeSegments(segments) {
      for (const [kind, text] of segments) con.write(kind, text);
    },

    image(data) {
      node.hidden = false;
      extra.append(PY.el("img", { class: "py-figure", src: "data:image/png;base64," + data, alt: PY.t("figureAlt") }));
    },

    askInput() {
      node.hidden = false;
      const field = PY.el("input", {
        class: "py-console-input",
        type: "text",
        attrs: { "aria-label": PY.t("inputLabel"), autocomplete: "off", spellcheck: "false" },
      });
      const form = PY.el(
        "form",
        { class: "py-console-ask" },
        PY.el("span", { class: "py-console-ask-label", text: PY.t("inputWaiting") }),
        field,
        PY.el("button", { class: "btn", type: "submit", text: PY.t("inputSend") })
      );
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        form.remove();
        if (options.onInput) options.onInput(field.value);
      });
      output.after(form);
      field.focus({ preventScroll: false });
      return form;
    },

    status(kind, text) {
      node.hidden = false;
      extra.append(PY.el("p", { class: "py-console-status is-" + kind, text }));
    },

    /* The friendly error box. Returns the explanation (with its misconception tag). */
    error(error, code, editor) {
      node.hidden = false;
      const help = PY.explainError(error, code);
      const box = PY.el(
        "div",
        { class: "py-error", attrs: { role: "alert" } },
        PY.el(
          "p",
          { class: "py-error-title" },
          PY.el("span", { class: "py-error-type", text: error.type }),
          " ",
          help.title && help.title !== error.type ? PY.rich(help.title) : null,
          error.line ? PY.el("span", { class: "py-error-line", text: " · " + PY.t("onLine", { n: error.line }) }) : null
        ),
        PY.el("p", null, PY.rich(help.text)),
        help.suggestion ? PY.el("p", { class: "py-error-tip" }, PY.rich(PY.t("pythonSuggests", { s: "`" + help.suggestion + "`" }))) : null,
        help.tip ? PY.el("p", { class: "py-error-tip" }, PY.rich(help.tip)) : null,
        error.traceback
          ? PY.el(
              "details",
              { class: "py-error-raw" },
              PY.el("summary", { text: PY.t("rawError") }),
              PY.el("pre", { text: error.traceback })
            )
          : null
      );
      extra.append(box);
      if (editor && error.line) editor.mark(error.line, "error");
      if (help.tag) PY.store.noteMisconception(help.tag);
      return help;
    },

    /* Messages for results that aren't errors from Python itself. */
    result(result) {
      if (result.status === "timeout") con.status("error", PY.t("timeout"));
      else if (result.status === "stopped") con.status("info", PY.t("stopped"));
      else if (result.status === "unavailable") con.status("error", PY.t("unavailable"));
      else if (result.status === "limit") con.status("error", PY.t(result.limit === "steps" ? "stepLimit" : "outputLimit"));
      if (result.status === "timeout") PY.store.noteMisconception("endless-loop");
    },
  };
  return con;
};

/* The shared "Run" logic: runs code with interactive input (re-running with one more line each time). */
PY.runInteractive = async function ({ code, editor, con, files, onDone, seed }) {
  const stdin = [];
  const runSeed = seed ?? Math.floor(Math.random() * 1e9);
  if (editor) editor.clearMarks();

  async function attempt() {
    con.clear();
    con.show();
    const result = await PY.runner.run(
      code,
      { mode: "run", stdin, interactive: true, files: files || {}, seed: runSeed },
      { onOutput: (kind, text) => con.write(kind, text), onImage: (data) => con.image(data) }
    );
    if (result.status === "need_input") {
      con.askInput().addEventListener("submit", (event) => {
        const field = event.target.querySelector("input");
        stdin.push(field.value);
        attempt();
      });
      return;
    }
    if (result.status === "error") con.error(result.error, code, editor);
    else con.result(result);
    if (onDone) onDone(result, stdin.slice());
  }
  return attempt();
};
