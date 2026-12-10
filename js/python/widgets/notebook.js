/*
 * notebook.js: a tiny practice notebook, to show how cells in Jupyter behave.
 *
 *   PY.widgets.notebook(block) → element
 *   block = { cells: [code, ...], title (optional), text (optional) }
 *
 * Like Jupyter, every cell has an execution count [n] and the cells share one "kernel":
 * a variable made in one cell exists in the next cell you run, in the order *you* run them,
 * not the order on the page. The last line of a cell shows its value. "Restart" forgets
 * everything, "Run all" runs the cells from top to bottom.
 *
 * How the shared kernel is faked: the sandbox starts fresh for every run, so running a cell
 * replays the cells that already ran successfully (output hidden), then runs the cell itself.
 * A cell that ends in an error is not replayed, which is close enough to Jupyter for practice.
 * input() is not supported here: the replay would ask for it again.
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

(function () {
  /* Hide the output of the replayed cells; restore printing before the new cell. */
  const MUTE = "import sys as _nb_sys, io as _nb_io\n_nb_saved = _nb_sys.stdout\n_nb_sys.stdout = _nb_io.StringIO()\n";
  const UNMUTE = "\n_nb_sys.stdout = _nb_saved\n";

  PY.widgets.notebook = function (block) {
    const history = []; // code of the cells that ran successfully, in the order they ran
    let count = 0;
    let busy = false;

    const status = PY.el("p", { class: "py-nb-kernel", attrs: { "aria-live": "polite" } });
    const setKernelText = () => (status.textContent = PY.t("nbKernel", { n: history.length }));
    setKernelText();

    const cells = PY.loc(block.cells || []).map((source, i) => {
      const prompt = PY.el("span", { class: "py-nb-count", text: "[ ]:" });
      const con = PY.widgets.console();
      const cell = { prompt, con };
      const editor = PY.editor({ code: source, label: PY.t("nbCell", { n: i + 1 }), onRun: () => runCell(cell) });
      cell.editor = editor;
      const runButton = PY.el("button", {
        class: "py-nb-run",
        type: "button",
        text: "▶",
        attrs: { "aria-label": PY.t("nbRunCell", { n: i + 1 }), title: PY.t("nbRunCell", { n: i + 1 }) },
        on: { click: () => runCell(cell) },
      });
      cell.node = PY.el("div", { class: "py-nb-cell" }, PY.el("div", { class: "py-nb-side" }, runButton, prompt), PY.el("div", { class: "py-nb-main" }, editor.node, con.node));
      return cell;
    });

    async function runCell(cell) {
      if (busy) return;
      busy = true;
      const source = cell.editor.value;
      cell.con.clear();
      cell.editor.clearMarks();
      cell.prompt.textContent = "[*]:";

      const prefix = history.length ? MUTE + history.join("\n") + UNMUTE : "";
      const offset = prefix ? prefix.split("\n").length - 1 : 0;
      const result = await PY.runner.run(
        prefix + source,
        { mode: "run", stdin: [], interactive: false, files: {}, seed: 11 },
        { onOutput: (kind, text) => cell.con.write(kind, text), onImage: (data) => cell.con.image(data) }
      );

      count += 1;
      cell.prompt.textContent = `[${count}]:`;
      if (result.status === "ok") {
        history.push(source);
      } else if (result.status === "error" && result.error) {
        const error = { ...result.error };
        // Line numbers count from the start of the replayed code; make them fit this cell.
        if (error.line != null) error.line = error.line > offset ? error.line - offset : null;
        error.traceback = "";
        cell.con.error(error, source, cell.editor);
      } else {
        cell.con.result(result);
      }
      setKernelText();
      busy = false;
    }

    async function runAll() {
      for (const cell of cells) {
        await runCell(cell);
      }
    }

    function restart() {
      history.length = 0;
      count = 0;
      for (const cell of cells) {
        cell.prompt.textContent = "[ ]:";
        cell.con.clear();
        cell.editor.clearMarks();
      }
      setKernelText();
    }

    return PY.el(
      "div",
      { class: "py-block py-nb" },
      block.title ? PY.el("p", { class: "py-block-title" }, PY.rich(block.title)) : null,
      block.text ? PY.el("p", null, PY.rich(block.text)) : null,
      PY.el(
        "div",
        { class: "py-nb-toolbar" },
        PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("nbRunAll"), on: { click: runAll } }),
        PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("nbRestart"), on: { click: restart } }),
        status
      ),
      cells.map((c) => c.node)
    );
  };
})();
