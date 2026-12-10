/*
 * errorhelp.js: "Error helper". Students paste the red error message from their Jupyter
 * notebook (and, if they like, the code of the cell) and get the same plain-language
 * explanation the lessons use, plus the lesson to revisit. Nothing is run or sent anywhere:
 * the text is only read on this page.
 *
 *   PY.views.errorHelp(view)
 *   PY.parseTraceback(text) → { type, message, line, codeLine } or null
 */
window.PY = window.PY || {};
PY.views = PY.views || {};

(function () {
  const ERROR_LINE = /^\s*([A-Za-z_][\w.]*(?:Error|Exception|Warning|Exit|Interrupt|Iteration))\s*(?::\s?(.*))?$/;

  /*
   * Read a Python / Jupyter traceback: the last "SomethingError: message" line gives the type
   * and message; "line 3" (or Jupyter's arrow "----> 3 code") gives the line, and the code on it.
   */
  PY.parseTraceback = function (text) {
    const lines = String(text || "")
      .replace(/\x1b\[[0-9;]*m/g, "") // colour codes, when copied from a terminal
      .replace(/\r\n/g, "\n")
      .split("\n");
    let found = null;
    for (let i = lines.length - 1; i >= 0; i--) {
      const m = ERROR_LINE.exec(lines[i]);
      if (m) {
        found = { type: m[1].split(".").pop(), message: (m[2] || "").trim(), index: i };
        break;
      }
    }
    if (!found) return null;
    let line = null;
    let codeLine = null;
    for (let i = 0; i < found.index; i++) {
      const arrow = /^\s*-+>\s*(\d+)\s?(.*)$/.exec(lines[i]);
      const at = /line (\d+)/.exec(lines[i]);
      if (arrow) {
        line = Number(arrow[1]);
        codeLine = arrow[2];
      } else if (at) {
        line = Number(at[1]);
        // A SyntaxError shows the code on the next line (and a ^ under the problem).
        const next = lines[i + 1];
        codeLine = next && !/^\s*\^+\s*$/.test(next) && !ERROR_LINE.test(next) ? next.trim() : null;
      }
    }
    return { type: found.type, message: found.message, line, codeLine };
  };

  /* Examples students can click to see how the helper works. */
  const EXAMPLES = [
    {
      label: "NameError",
      text: `---------------------------------------------------------------------------
NameError                                 Traceback (most recent call last)
Cell In[2], line 3
      1 score = 10
----> 3 print(scroe)

NameError: name 'scroe' is not defined`,
    },
    {
      label: "TypeError",
      text: `---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
Cell In[4], line 2
      1 age = input("Age: ")
----> 2 print(age + 1)

TypeError: can only concatenate str (not "int") to str`,
    },
    {
      label: "SyntaxError",
      text: `  Cell In[1], line 1
    if x == 3
             ^
SyntaxError: expected ':'`,
    },
    {
      label: "IndentationError",
      text: `  Cell In[3], line 2
    print("Hello")
    ^
IndentationError: expected an indented block after 'for' statement on line 1`,
    },
  ];

  PY.views.errorHelp = function (view) {
    const errorField = PY.el("textarea", {
      class: "py-predict-field py-error-field",
      rows: 8,
      spellcheck: false,
      attrs: { "aria-label": PY.t("ehErrorLabel"), placeholder: PY.t("ehErrorPlaceholder") },
    });
    const codeField = PY.el("textarea", {
      class: "py-predict-field",
      rows: 5,
      spellcheck: false,
      attrs: { "aria-label": PY.t("ehCodeLabel"), placeholder: PY.t("ehCodePlaceholder") },
    });
    const result = PY.el("div", { class: "py-eh-result", attrs: { "aria-live": "polite" } });

    function explain() {
      PY.clear(result);
      const parsed = PY.parseTraceback(errorField.value);
      if (!parsed) {
        result.append(PY.el("p", { class: "py-bad" }, PY.rich(PY.t("ehNotFound"))));
        return;
      }
      // Code for the explanation rules: the pasted cell, or else the line the traceback shows.
      let code = codeField.value.replace(/\r\n/g, "\n");
      if (!code.trim() && parsed.codeLine && parsed.line) code = "\n".repeat(parsed.line - 1) + parsed.codeLine;
      const con = PY.widgets.console();
      result.append(con.node);
      const help = con.error({ type: parsed.type, message: parsed.message, line: parsed.line }, code);
      const info = help && help.tag ? PY.MISCONCEPTIONS[help.tag] : null;
      if (info) {
        result.append(PY.el("ul", { class: "py-weak-list" }, PY.misconceptionItem({ tag: help.tag, count: 1, cleared: 0 })));
      }
      result.append(PY.el("p", { class: "py-hint" }, PY.rich(PY.t("ehReadTip"))));
    }

    PY.fill(view,
      PY.el("p", { class: "label", text: PY.t("navErrorHelp") }),
      PY.el("h1", { text: PY.t("ehTitle") }),
      PY.el("p", { class: "py-lead" }, PY.rich(PY.t("ehIntro"))),
      PY.el(
        "div",
        { class: "py-block" },
        PY.el("label", { class: "py-panel-title", text: PY.t("ehErrorLabel") }),
        errorField,
        PY.el("details", { class: "py-details" }, PY.el("summary", { text: PY.t("ehCodeLabel") }), codeField),
        PY.el(
          "div",
          { class: "py-actions" },
          PY.el("button", { class: "btn", type: "button", text: PY.t("ehExplain"), on: { click: explain } }),
          PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("ehClear"), on: { click: () => ((errorField.value = ""), (codeField.value = ""), PY.clear(result), errorField.focus()) } })
        ),
        result
      ),
      PY.el(
        "div",
        { class: "py-block" },
        PY.el("p", { class: "py-panel-title", text: PY.t("ehExamples") }),
        PY.el(
          "div",
          { class: "py-runs" },
          EXAMPLES.map((example) =>
            PY.el("button", {
              class: "py-chip",
              type: "button",
              text: example.label,
              on: {
                click: () => {
                  errorField.value = example.text;
                  codeField.value = "";
                  explain();
                },
              },
            })
          )
        )
      ),
      PY.el("p", { class: "py-muted" }, PY.rich(PY.t("ehPrivacy")))
    );
    document.title = `${PY.t("ehTitle")} · ${PY.t("siteTitle")}`;
  };
})();
