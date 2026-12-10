/*
 * exercise.js: a coding exercise that students do in their own Jupyter notebook.
 * The website runs no code. It gives them what they need around the notebook:
 *   - the task, the practice files and the starting code (copy, or download as a notebook)
 *   - "When is it right?": every check, written out, and test cells (assert) for the notebook
 *   - "Check your output": paste what the notebook printed and compare it with the right output
 *   - hints one at a time, and the model solution (only after a warning)
 *   - "How did it go?": the student's own verdict, used for the progress overview
 * For a "fix" exercise it can also show what happens when the broken code runs (recorded with
 * real Python by tools/python-record.js).
 *
 *   PY.widgets.exercise(block, { key }) → element
 *   block = {
 *     t: "exercise", id, kind: "write" | "fix" | "modify", title, task,
 *     starter,            the code to start from (for "fix": the broken program)
 *     tests: [...],       the checks, see below; every test has a "label" that students see
 *     hints: [...],       given one at a time
 *     solution,           the model solution
 *     files,              practice files next to the notebook
 *     tags,               misconceptions this exercise practises (cleared when solved)
 *   }
 *
 * Tests (tools/python-record.js checks that the model solution passes all of them):
 *   { type: "io", stdin: [...], expect: "exact output" }              what print() writes
 *   { type: "io", stdin: [...], contains: ["..."], ignore_case }      output must contain these
 *   { type: "call", call: "add(2, 3)", expect: "5" }                  calls a function, compares the value
 *   { type: "expr", expr: "total == 15", show: "total" }              checks a variable after running
 *   { type: "static", require: ["for", "def:add"], forbid: ["call:sum"] }   what the code uses
 *   { type: "source", must: ["regex"], must_not: ["regex"] }          the text of the code (^ and $ per line)
 *     names for static: for while if def class listcomp with try fstring return break
 *                       def:name class:Name call:name call:.method import:module
 * On the page, io tests can be checked by pasting output; call and expr tests become asserts.
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

(function () {
  const quoteLines = (lines) => lines.map((l) => "`" + l + "`").join(", ");

  /* One line of "When is it right?", with the details students need to check it themselves. */
  function checkItem(test) {
    const details = [];
    if (test.type === "io") {
      if (test.stdin && test.stdin.length) details.push(PY.el("p", { class: "py-muted" }, PY.rich(PY.t("withInput", { lines: quoteLines(test.stdin) }))));
      if ("expect" in test) details.push(PY.el("p", { class: "py-muted", text: PY.t("outputExactly") }), PY.el("pre", { class: "py-console-out", text: test.expect || " " }));
      else details.push(PY.el("p", { class: "py-muted" }, PY.rich(PY.t("outputContains", { what: quoteLines(test.contains || []) }))));
    } else if (test.type === "call") {
      details.push(PY.el("p", { class: "py-muted" }, PY.rich(PY.t("callShouldGive", { call: test.call, expect: test.expect }))));
    } else if (test.type === "expr") {
      details.push(PY.el("p", { class: "py-muted" }, PY.rich(PY.t("exprShouldBeTrue", { expr: test.expr }))));
    }
    return PY.el("li", null, PY.el("span", { class: "py-check-label" }, PY.rich(test.label || "")), details);
  }

  /*
   * Compare pasted notebook output with the expected output. The notebook also shows the
   * input() questions and the typed answers, so lines that aren't in the expected output may
   * be skipped, as long as the expected lines all appear in the right order.
   */
  function compareOutput(test, pasted) {
    const got = PY.normalizeOutput(pasted);
    if ("expect" in test) {
      const want = PY.normalizeOutput(test.expect);
      if (got === want) return { ok: true };
      const wantLines = want.split("\n");
      const gotLines = got.split("\n").map((l) => l.trim());
      let at = 0;
      for (const line of gotLines) if (at < wantLines.length && line === wantLines[at].trim()) at += 1;
      if (at === wantLines.length) return { ok: true, skipped: true };
      return { ok: false, firstMissing: at, wantLines };
    }
    const haystack = test.ignore_case ? got.toLowerCase() : got;
    const missing = (test.contains || []).filter((part) => !haystack.includes(test.ignore_case ? part.toLowerCase() : part));
    return { ok: !missing.length, missing };
  }

  PY.widgets.exercise = function (block, context = {}) {
    const key = context.key;
    const starter = String(PY.L(block.starter || ""));
    const tests = PY.loc(block.tests || []);
    const hints = PY.loc(block.hints || []);
    const files = block.files ? PY.loc(block.files) : null;
    const outputTests = tests.filter((t) => t.type === "io");
    const testCode = PY.testCode(block.tests);
    let hintsShown = 0;

    const hintBox = PY.el("div", { class: "py-hints" });
    const solutionBox = PY.el("div", { class: "py-solution" });
    const hintButton = PY.el("button", { class: "btn btn-outline", type: "button", on: { click: nextHint }, hidden: !hints.length });
    const solutionButton = PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("showSolution"), hidden: !block.solution, on: { click: showSolution } });

    function updateHintButton() {
      hintButton.textContent = hintsShown < hints.length ? PY.t("hintButton", { n: hints.length - hintsShown }) : PY.t("noMoreHints");
      hintButton.disabled = hintsShown >= hints.length;
    }
    updateHintButton();

    function nextHint() {
      if (hintsShown >= hints.length) return;
      hintBox.append(PY.el("p", { class: "py-hint" }, PY.el("strong", { text: PY.t("hintN", { n: hintsShown + 1 }) + " " }), PY.rich(hints[hintsShown])));
      hintsShown += 1;
      updateHintButton();
      const state = PY.store.activity(key);
      PY.store.setActivity(key, { hints: Math.max(hintsShown, state.hints || 0) });
    }

    function showSolution() {
      if (!PY.store.activity(key).done && !confirm(PY.t("confirmSolution"))) return;
      solutionButton.hidden = true;
      PY.store.setActivity(key, { sawSolution: true });
      PY.fill(solutionBox, PY.el("p", { class: "py-panel-title", text: PY.t("modelSolution") }), PY.code(block.solution), PY.el("p", { class: "py-muted", text: PY.t("solutionHelp") }));
    }

    /* ---------------------------------------------------- starting code */
    let starterPart = null;
    if (starter.trim()) {
      const view = PY.editor({ code: starter, readOnly: true, label: PY.t("starterCode") });
      const con = PY.widgets.console();
      const firstInput = (outputTests.find((t) => t.stdin && t.stdin.length) || {}).stdin || [];
      const recording = block.kind === "fix" ? PY.recorded(starter, firstInput, files || {}) : null;
      starterPart = PY.el(
        "div",
        { class: "py-starter" },
        PY.el("p", { class: "py-panel-title", text: block.kind === "fix" ? PY.t("brokenCode") : PY.t("starterCode") }),
        view.node,
        PY.el(
          "div",
          { class: "py-actions" },
          PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("copyCode"), on: { click: (event) => PY.copyText(starter, event.currentTarget) } }),
          recording
            ? PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("whatHappens"), on: { click: () => con.recording(recording, starter, view) } })
            : null
        ),
        con.node
      );
    }

    /* ---------------------------------------------------- files */
    const filesPart = files
      ? PY.el(
          "details",
          { class: "py-files-note" },
          PY.el("summary", { text: PY.t("exerciseFilesNotebook", { files: Object.keys(files).join(", ") }) }),
          Object.entries(files).map(([name, text]) =>
            PY.el(
              "div",
              null,
              PY.el("p", { class: "py-file-name" }, name, " ", PY.el("button", { class: "btn btn-outline py-small", type: "button", text: PY.t("downloadFile"), on: { click: () => PY.download(name, text, "text/plain") } })),
              PY.el("pre", { class: "py-file-text", text })
            )
          )
        )
      : null;

    /* ---------------------------------------------------- output check */
    let outputPart = null;
    if (outputTests.length) {
      let which = 0;
      const field = PY.el("textarea", { class: "py-predict-field", rows: 5, spellcheck: false, attrs: { "aria-label": PY.t("pasteOutput"), placeholder: PY.t("pastePlaceholder") } });
      const inputNote = PY.el("p", { class: "py-muted" });
      const result = PY.el("div", { attrs: { "aria-live": "polite" } });
      const passed = new Set(PY.store.activity(key).outputsOk || []);
      const describe = () => {
        const t = outputTests[which];
        PY.fill(inputNote, PY.rich(t.stdin && t.stdin.length ? PY.t("runWithInput", { lines: quoteLines(t.stdin) }) : PY.t("runNoInput")));
      };
      const picker =
        outputTests.length > 1
          ? PY.el(
              "div",
              { class: "py-runs", attrs: { role: "radiogroup", "aria-label": PY.t("whichCheck") } },
              outputTests.map((t, i) =>
                PY.el("button", {
                  class: "py-chip",
                  type: "button",
                  text: PY.L(t.label) || String(i + 1),
                  attrs: { role: "radio", "aria-checked": String(i === 0) },
                  on: {
                    click: (event) => {
                      which = i;
                      event.currentTarget.parentNode.querySelectorAll(".py-chip").forEach((c) => c.setAttribute("aria-checked", String(c === event.currentTarget)));
                      describe();
                      PY.clear(result);
                    },
                  },
                })
              )
            )
          : null;
      describe();
      const compareButton = PY.el("button", {
        class: "btn",
        type: "button",
        text: PY.t("compareOutput"),
        on: {
          click: () => {
            const test = outputTests[which];
            const r = compareOutput(test, field.value);
            PY.clear(result);
            if (r.ok) {
              passed.add(which);
              PY.store.setActivity(key, { outputsOk: [...passed] });
              result.append(PY.el("p", { class: "py-good", text: r.skipped ? PY.t("outputOkSkipped") : PY.t("outputOk") }));
              if (passed.size === outputTests.length) result.append(PY.el("p", { class: "py-muted", text: PY.t("allOutputsOk") }));
              return;
            }
            if ("expect" in test) {
              const pre = PY.el("pre", { class: "py-console-out" });
              r.wantLines.forEach((line, i) => pre.append(PY.el("span", { class: i === r.firstMissing ? "py-diff-bad" : "", text: line + "\n" })));
              result.append(
                PY.el("p", { class: "py-bad" }, PY.rich(PY.t("outputDiffers", { n: r.firstMissing + 1 }))),
                PY.el(
                  "div",
                  { class: "py-compare" },
                  PY.el("div", null, PY.el("p", { class: "py-panel-title", text: PY.t("expectedOutput") }), pre),
                  PY.el("div", null, PY.el("p", { class: "py-panel-title", text: PY.t("yourOutput") }), PY.el("pre", { class: "py-console-out", text: field.value || " " }))
                ),
                PY.el("p", { class: "py-hint" }, PY.rich(PY.t("outputDiffersTip")))
              );
            } else {
              result.append(PY.el("p", { class: "py-bad" }, PY.rich(PY.t("missingInOutput", { what: quoteLines(r.missing) }))));
            }
          },
        },
      });
      outputPart = PY.el("div", { class: "py-output-check" }, PY.el("p", { class: "py-panel-title", text: PY.t("checkYourOutput") }), picker, inputNote, field, PY.el("div", { class: "py-actions" }, compareButton), result);
    }

    /* ---------------------------------------------------- how did it go? */
    const verdicts = [
      { id: "self", text: PY.t("verdictSelf") },
      { id: "help", text: PY.t("verdictHelp") },
      { id: "notyet", text: PY.t("verdictNotYet") },
    ];
    const verdictNote = PY.el("p", { class: "py-muted", attrs: { "aria-live": "polite" } });
    const verdictButtons = verdicts.map((v) =>
      PY.el("button", {
        class: "py-chip",
        type: "button",
        text: v.text,
        attrs: { "aria-pressed": "false" },
        dataset: { verdict: v.id },
        on: { click: () => setVerdict(v.id) },
      })
    );
    function showVerdict() {
      const state = PY.store.activity(key);
      const current = state.done ? (state.help ? "help" : "self") : state.verdict === "notyet" ? "notyet" : null;
      verdictButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.verdict === current)));
      node.classList.toggle("is-done", Boolean(state.done));
      doneMark.hidden = !state.done;
    }
    function setVerdict(id) {
      const state = PY.store.activity(key);
      const usedHelp = id === "help" || Boolean(state.sawSolution);
      if (id === "notyet") {
        PY.store.setActivity(key, { done: false, help: false, verdict: "notyet", attempts: (state.attempts || 0) + 1 });
        verdictNote.textContent = PY.t("verdictNotYetNote");
      } else {
        PY.store.setActivity(key, { done: true, help: usedHelp, verdict: id, attempts: (state.attempts || 0) + 1 });
        if (block.tags) block.tags.forEach((tag) => PY.store.clearMisconception(tag));
        verdictNote.textContent = usedHelp ? PY.t("verdictHelpNote") : PY.t("verdictSelfNote");
        if (block.solution && !solutionBox.childElementCount) {
          solutionButton.hidden = true;
          PY.fill(solutionBox, PY.el("p", { class: "py-panel-title", text: PY.t("compareSolution") }), PY.code(block.solution), PY.el("p", { class: "py-muted", text: PY.t("compareHelp") }));
        }
      }
      showVerdict();
    }

    const badge = { fix: PY.t("fixBug"), modify: PY.t("modify"), write: PY.t("exercise") }[block.kind || "write"];
    const doneMark = PY.el("span", { class: "py-done-mark", text: PY.t("solved"), hidden: true });
    const node = PY.el(
      "div",
      { class: "py-block py-exercise" },
      PY.el(
        "div",
        { class: "py-block-head" },
        PY.el("p", { class: "py-block-title" }, PY.el("span", { class: "py-badge is-" + (block.kind || "write"), text: badge }), " ", PY.rich(block.title || "")),
        doneMark
      ),
      block.task ? PY.el("div", { class: "py-task" }, [].concat(PY.L(block.task)).map((p) => PY.el("p", null, PY.rich(p)))) : null,
      PY.el("p", { class: "py-muted py-in-notebook" }, PY.rich(PY.t("doInNotebook"))),
      filesPart,
      starterPart,
      tests.length
        ? PY.el("div", { class: "py-checks" }, PY.el("p", { class: "py-panel-title", text: PY.t("whenRight") }), PY.el("ul", { class: "py-check-list" }, tests.map(checkItem)))
        : null,
      PY.el(
        "div",
        { class: "py-actions" },
        testCode ? PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("copyTests"), on: { click: (event) => PY.copyText(testCode, event.currentTarget) } }) : null,
        PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("downloadExercise"), on: { click: () => PY.exportExercise(block, `${key.replace("/", "-")}.ipynb`) } })
      ),
      outputPart,
      PY.el("div", { class: "py-actions" }, hintButton, solutionButton),
      hintBox,
      solutionBox,
      PY.el("div", { class: "py-verdict" }, PY.el("p", { class: "py-panel-title", text: PY.t("howDidItGo") }), PY.el("div", { class: "py-runs" }, verdictButtons), verdictNote)
    );
    showVerdict();
    return node;
  };
})();
