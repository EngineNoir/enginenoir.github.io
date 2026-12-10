/*
 * console.js: where a program's output appears, like the area under a Jupyter cell.
 * The output was recorded with real Python by tools/python-record.js (see recorded.js);
 * nothing is run in the browser.
 *
 *   const con = PY.widgets.console()
 *   con.node
 *   con.clear()
 *   con.write(kind, text)     kind: out | err | prompt | echo | value
 *   con.status(kind, text)    a short line under the output: ok | error | info
 *   con.error(error, code, editor)   the friendly error box (and marks the line in the editor)
 *   con.recording(rec, code, editor) shows a whole recording: output, error, files
 *
 * Everything is added as text (textContent), never as HTML.
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

PY.widgets.console = function () {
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

    /* A recording from recorded.js (or a message when there is none). */
    recording(rec, code, editor) {
      con.clear();
      con.show();
      if (!rec) {
        con.status("error", PY.t("noRecording"));
        return;
      }
      con.writeSegments(rec.out || []);
      if (rec.error) con.error(rec.error, code, editor);
      else if (rec.status === "limit") con.status("error", PY.t("outputLimit"));
      else if (!(rec.out || []).length) con.status("info", PY.t("noOutput"));
      if (rec.files) {
        for (const [name, text] of Object.entries(rec.files)) {
          extra.append(PY.el("p", { class: "py-panel-title", text: PY.t("fileAfterRun", { name }) }), PY.el("pre", { class: "py-console-out py-file-after", text: text || " " }));
        }
      }
    },
  };
  return con;
};
