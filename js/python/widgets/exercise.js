/*
 * exercise.js: a coding exercise that is checked automatically.
 *
 *   PY.widgets.exercise(block, { key }) → element
 *   block = {
 *     t: "exercise", id, kind: "write" | "fix" | "modify", title, task,
 *     starter,            code in the editor at the start (for "fix": the broken program)
 *     tests: [...],       see below; every test has a "label" that students see
 *     hints: [...],       given one at a time
 *     solution,           a model solution, shown after success (or on request after trying)
 *     files,              practice files in the program's folder
 *   }
 *
 * Tests (run by py_sandbox.py):
 *   { type: "io", stdin: [...], expect: "exact output" }              compares what print() wrote
 *   { type: "io", stdin: [...], contains: ["..."], ignore_case }      output must contain these
 *   { type: "call", call: "add(2, 3)", expect: "5" }                  calls a function, compares the value
 *   { type: "expr", expr: "total == 15", show: "total" }              checks a variable after running
 *   { type: "static", require: ["for", "def:add"], forbid: ["call:sum"] }   checks what the code uses
 *   { type: "source", must: ["regex"], must_not: ["regex"] }          checks the text of the code (^ and $ per line)
 *     names for static: for while if def class listcomp with try fstring return break
 *                       def:name class:Name call:name call:.method import:module
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

(function () {
  function constructName(code) {
    const [kind, name] = code.split(":");
    const known = {
      for: PY.t("c_for"),
      while: PY.t("c_while"),
      if: PY.t("c_if"),
      def: PY.t("c_def"),
      class: PY.t("c_class"),
      listcomp: PY.t("c_listcomp"),
      with: PY.t("c_with"),
      try: PY.t("c_try"),
      fstring: PY.t("c_fstring"),
      return: PY.t("c_return"),
      break: PY.t("c_break"),
    };
    if (!name) return known[kind] || kind;
    if (kind === "def") return PY.t("c_defname", { name });
    if (kind === "class") return PY.t("c_classname", { name });
    if (kind === "call") return "`" + name + "(...)`";
    if (kind === "import") return "`import " + name + "`";
    return code;
  }

  function outputDiff(expected, got) {
    const want = String(expected).split("\n");
    const pre = PY.el("pre", { class: "py-console-out" });
    String(got)
      .split("\n")
      .forEach((line, i) => pre.append(PY.el("span", { class: line === want[i] ? "" : "py-diff-bad", text: line + "\n" })));
    if (!got) pre.append(PY.el("span", { class: "py-muted", text: PY.t("nothing") }));
    return pre;
  }

  function testDetails(test, result, code) {
    const parts = [];
    if (result.error) {
      if (result.error.type === "EOFError") parts.push(PY.el("p", null, PY.rich(PY.t("testNeedsMoreInput"))));
      else if (result.error.type === "OutputLimit") parts.push(PY.el("p", null, PY.t("outputLimit")));
      else if (result.error.type === "StepLimit") parts.push(PY.el("p", null, PY.t("stepLimit")));
      else {
        const help = PY.explainError(result.error, code);
        parts.push(
          PY.el("p", null, PY.el("span", { class: "py-error-type", text: result.error.type }), " ", result.error.line ? PY.t("onLine", { n: result.error.line }) + ": " : "", PY.rich(help.title)),
          PY.el("p", { class: "py-muted" }, PY.rich(help.text))
        );
        if (help.tag) PY.store.noteMisconception(help.tag);
      }
      return parts;
    }
    if (test.type === "io") {
      if (test.stdin && test.stdin.length) parts.push(PY.el("p", { class: "py-muted" }, PY.rich(PY.t("withInput", { lines: test.stdin.map((l) => "`" + l + "`").join(", ") }))));
      if ("expect" in test) {
        parts.push(
          PY.el(
            "div",
            { class: "py-compare" },
            PY.el("div", null, PY.el("p", { class: "py-panel-title", text: PY.t("expectedOutput") }), PY.el("pre", { class: "py-console-out", text: result.expected || " " })),
            PY.el("div", null, PY.el("p", { class: "py-panel-title", text: PY.t("yourOutput") }), outputDiff(result.expected, result.got))
          )
        );
      } else {
        parts.push(PY.el("p", null, PY.rich(PY.t("missingInOutput", { what: (result.missing || []).map((m) => "`" + m + "`").join(", ") }))));
        parts.push(PY.el("pre", { class: "py-console-out", text: result.got || " " }));
      }
    } else if (test.type === "call") {
      if (result.missing_name) parts.push(PY.el("p", null, PY.rich(PY.t("missingFunction", { name: result.missing_name }))));
      else parts.push(PY.el("p", null, PY.rich(PY.t("callResult", { call: test.call, expected: result.expected, got: result.got }))));
      if (result.hint === "print-not-return") {
        parts.push(PY.el("p", { class: "py-hint" }, PY.rich(PY.t("hintPrintReturn", { printed: result.printed }))));
        PY.store.noteMisconception("print-not-return");
      } else if (result.hint === "wrong-type") {
        parts.push(PY.el("p", { class: "py-hint" }, PY.rich(PY.t("hintWrongType"))));
      }
    } else if (test.type === "static") {
      if (result.missing && result.missing.length) parts.push(PY.el("p", null, PY.rich(PY.t("staticMissing", { what: result.missing.map(constructName).join(", ") }))));
      if (result.forbidden && result.forbidden.length) parts.push(PY.el("p", null, PY.rich(PY.t("staticForbidden", { what: result.forbidden.map(constructName).join(", ") }))));
    } else if (test.type === "expr" && result.got) {
      parts.push(PY.el("p", null, PY.rich(PY.t("exprGot", { got: result.got }))));
    }
    if (test.why) parts.push(PY.el("p", { class: "py-hint" }, PY.rich(test.why)));
    return parts;
  }

  PY.widgets.exercise = function (block, context = {}) {
    const key = context.key;
    const starter = String(PY.L(block.starter || ""));
    const tests = PY.loc(block.tests || []);
    const hints = PY.loc(block.hints || []);
    const files = block.files ? PY.loc(block.files) : null;
    let state = PY.store.activity(key);
    let hintsShown = 0;
    let fails = 0;

    const editor = PY.editor({
      code: PY.store.draft(key) ?? starter,
      label: PY.L(block.title) || PY.t("exercise"),
      onRun: runIt,
      onChange: (code) => PY.store.setDraft(key, code === starter ? null : code),
    });
    const con = PY.widgets.console();
    const results = PY.el("div", { class: "py-results", attrs: { "aria-live": "polite" } });
    const hintBox = PY.el("div", { class: "py-hints" });
    const solutionBox = PY.el("div", { class: "py-solution" });

    const checkButton = PY.el("button", { class: "btn", type: "button", text: PY.t("checkCode"), on: { click: check } });
    const runButton = PY.el("button", { class: "btn btn-outline py-run", type: "button", text: PY.t("run"), on: { click: runIt } });
    const hintButton = PY.el("button", { class: "btn btn-outline", type: "button", on: { click: nextHint }, hidden: !hints.length });
    const solutionButton = PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("showSolution"), hidden: true, on: { click: () => showSolution(false) } });
    const resetButton = PY.el("button", {
      class: "btn btn-outline",
      type: "button",
      text: PY.t("startOver"),
      on: {
        click: () => {
          if (editor.value !== starter && !confirm(PY.t("confirmReset"))) return;
          editor.value = starter;
          editor.clearMarks();
          PY.store.setDraft(key, null);
          con.clear();
          PY.clear(results);
        },
      },
    });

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
      if (hintsShown >= hints.length && block.solution) solutionButton.hidden = false;
    }

    function showSolution(earned) {
      if (!earned && !confirm(PY.t("confirmSolution"))) return;
      solutionButton.hidden = true;
      if (!earned) PY.store.setActivity(key, { help: true });
      PY.fill(solutionBox,
        PY.el("p", { class: "py-panel-title", text: earned ? PY.t("compareSolution") : PY.t("modelSolution") }),
        PY.code(block.solution),
        earned ? PY.el("p", { class: "py-muted", text: PY.t("compareHelp") }) : PY.el("p", { class: "py-muted", text: PY.t("solutionHelp") })
      );
    }

    function runIt() {
      PY.clear(results);
      runButton.disabled = true;
      PY.runInteractive({ code: editor.value, editor, con, files }).finally(() => (runButton.disabled = false));
    }

    async function check() {
      con.clear();
      editor.clearMarks();
      checkButton.disabled = true;
      PY.fill(results, PY.el("p", { class: "py-muted", text: PY.t("checking") }));
      const code = editor.value;
      const result = await PY.runner.run(code, { mode: "test", tests, files: files || {}, seed: 3 }, { timeout: 15000 });
      checkButton.disabled = false;
      PY.clear(results);
      const attempts = (PY.store.activity(key).attempts || 0) + 1;

      if (result.status === "error") {
        con.error(result.error, code, editor);
        PY.store.setActivity(key, { attempts });
        fails += 1;
        afterFail();
        return;
      }
      if (result.status !== "ok" || !result.tests) {
        con.result(result);
        PY.store.setActivity(key, { attempts });
        return;
      }
      const list = PY.el("ul", { class: "py-test-list" });
      let passed = 0;
      result.tests.forEach((r, i) => {
        const test = tests[i];
        if (r.ok) passed += 1;
        const item = PY.el(
          "li",
          { class: r.ok ? "is-pass" : "is-fail" },
          PY.el("span", { class: "py-test-icon", text: r.ok ? "✓" : "✗", attrs: { "aria-hidden": "true" } }),
          PY.el("span", { class: "visually-hidden", text: r.ok ? PY.t("passed") : PY.t("failed") }),
          PY.el("span", { class: "py-test-label" }, PY.rich(test.label || ""))
        );
        if (!r.ok) item.append(PY.el("div", { class: "py-test-detail" }, testDetails(test, r, code)));
        list.append(item);
      });
      const all = passed === result.tests.length;
      results.append(PY.el("p", { class: all ? "py-good" : "py-bad", text: all ? PY.t("allPassed") : PY.t("somePassed", { p: passed, n: result.tests.length }) }), list);

      if (all) {
        const firstTime = !PY.store.activity(key).done;
        PY.store.setActivity(key, { done: true, attempts, hints: Math.max(hintsShown, state.hints || 0) });
        if (block.tags) block.tags.forEach((tag) => PY.store.clearMisconception(tag));
        if (block.solution && firstTime) showSolution(true);
        else if (block.solution) solutionButton.hidden = false;
        node.classList.add("is-done");
      } else {
        PY.store.setActivity(key, { attempts });
        fails += 1;
        afterFail();
      }
    }

    function afterFail() {
      if (fails >= 2 && hintsShown < hints.length && !hintBox.childElementCount) {
        results.append(PY.el("p", { class: "py-muted", text: PY.t("tryHint") }));
      }
      if (fails >= 3 && block.solution) solutionButton.hidden = false;
    }

    const badge = { fix: PY.t("fixBug"), modify: PY.t("modify"), write: PY.t("exercise") }[block.kind || "write"];
    const node = PY.el(
      "div",
      { class: "py-block py-exercise" + (state.done ? " is-done" : "") },
      PY.el(
        "div",
        { class: "py-block-head" },
        PY.el("p", { class: "py-block-title" }, PY.el("span", { class: "py-badge is-" + (block.kind || "write"), text: badge }), " ", PY.rich(block.title || "")),
        state.done ? PY.el("span", { class: "py-done-mark", text: PY.t("solved") }) : null
      ),
      block.task ? PY.el("div", { class: "py-task" }, [].concat(PY.L(block.task)).map((p) => PY.el("p", null, PY.rich(p)))) : null,
      files
        ? PY.el("p", { class: "py-muted" }, PY.rich(PY.t("exerciseFiles", { files: Object.keys(files).map((f) => "`" + f + "`").join(", ") })))
        : null,
      editor.node,
      PY.el("div", { class: "py-actions" }, checkButton, runButton, hintButton, solutionButton, resetButton),
      hintBox,
      con.node,
      results,
      solutionBox
    );
    return node;
  };
})();
