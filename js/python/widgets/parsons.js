/*
 * parsons.js: Parsons puzzles. The lines of a working program are shuffled; students put them
 * in the right order and give them the right indentation. They practise the structure of a
 * program without having to type it, which suits beginners well.
 *
 *   PY.widgets.parsons(block, { key }) → element
 *   block = { t: "parsons", id, title, task, code, distractors: [...], also: [code, ...] }
 *     code         the solution (indented with 4 spaces per level); every line becomes a block
 *     distractors  lines that look right but don't belong in the program
 *     also         other correct solutions (for lines whose order doesn't matter)
 *
 * Moving lines: click a block to add it to your program, or drag it. In your program each line
 * has buttons to move it up/down, indent/unindent and take it out again.
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

PY.widgets.parsons = function (block, context = {}) {
  const key = context.key;
  const parse = (code) =>
    String(PY.L(code))
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => ({ text: line.trim(), indent: Math.floor(line.match(/^ */)[0].length / 4) }));
  const solution = parse(block.code);
  const alternatives = [solution].concat((block.also || []).map(parse));
  const distractors = PY.loc(block.distractors || []).map((text) => ({ text: text.trim(), indent: 0, distractor: true }));
  const pieces = PY.shuffle(solution.map((l) => ({ text: l.text, indent: 0 })).concat(distractors)).map((p, i) => ({ ...p, id: i }));

  let pool = pieces.slice();
  let program = [];
  let dragged = null;

  const poolList = PY.el("ul", { class: "py-parsons-list py-parsons-pool", attrs: { "aria-label": PY.t("parsonsPool") } });
  const programList = PY.el("ul", { class: "py-parsons-list py-parsons-program", attrs: { "aria-label": PY.t("parsonsProgram") } });
  const feedback = PY.el("div", { class: "py-parsons-feedback", attrs: { "aria-live": "polite" } });
  const con = PY.widgets.console();

  for (const [list, target] of [
    [poolList, "pool"],
    [programList, "program"],
  ]) {
    list.addEventListener("dragover", (event) => event.preventDefault());
    list.addEventListener("drop", (event) => {
      event.preventDefault();
      if (dragged == null) return;
      const piece = pieces[dragged];
      const items = [...list.querySelectorAll("li")];
      const after = items.findIndex((li) => event.clientY < li.getBoundingClientRect().top + li.offsetHeight / 2);
      pool = pool.filter((p) => p !== piece);
      program = program.filter((p) => p !== piece);
      const into = target === "pool" ? pool : program;
      into.splice(after === -1 ? into.length : after, 0, piece);
      if (target === "program") {
        // Dropping further to the right indents the line.
        const left = list.getBoundingClientRect().left;
        piece.indent = Math.max(0, Math.min(4, Math.floor((event.clientX - left - 20) / 40)));
      } else piece.indent = 0;
      dragged = null;
      render();
    });
  }

  function lineNode(piece, where, index) {
    const code = PY.el("code", { class: "py-parsons-code" });
    code.append(PY.highlight(piece.text));
    const li = PY.el("li", { class: "py-parsons-line", draggable: true, dataset: { id: piece.id } });
    li.style.setProperty("--indent", where === "program" ? piece.indent : 0);
    li.addEventListener("dragstart", () => (dragged = piece.id));
    if (where === "pool") {
      li.append(
        PY.el("button", {
          class: "py-parsons-add",
          type: "button",
          attrs: { "aria-label": PY.t("parsonsAdd", { line: piece.text }) },
          on: { click: () => move(piece, "program") },
        }, code)
      );
    } else {
      const tool = (text, label, fn, disabled) =>
        PY.el("button", { class: "py-parsons-tool", type: "button", text, disabled, attrs: { "aria-label": label + ": " + piece.text }, on: { click: fn } });
      li.append(
        code,
        PY.el(
          "span",
          { class: "py-parsons-tools" },
          tool("←", PY.t("unindent"), () => indent(piece, -1), piece.indent === 0),
          tool("→", PY.t("indent"), () => indent(piece, 1), piece.indent >= 4),
          tool("↑", PY.t("moveUp"), () => shift(index, -1), index === 0),
          tool("↓", PY.t("moveDown"), () => shift(index, 1), index === program.length - 1),
          tool("✕", PY.t("takeOut"), () => move(piece, "pool"))
        )
      );
    }
    return li;
  }

  function render() {
    PY.fill(poolList, ...pool.map((p, i) => lineNode(p, "pool", i)));
    PY.fill(programList, ...program.map((p, i) => lineNode(p, "program", i)));
    if (!program.length) programList.append(PY.el("li", { class: "py-parsons-empty", text: PY.t("parsonsEmpty") }));
    if (!pool.length) poolList.append(PY.el("li", { class: "py-parsons-empty", text: PY.t("parsonsPoolEmpty") }));
  }

  function move(piece, to) {
    pool = pool.filter((p) => p !== piece);
    program = program.filter((p) => p !== piece);
    if (to === "program") {
      // Guess a sensible indentation: one level deeper after a line ending in ":", else the same.
      const last = program[program.length - 1];
      piece.indent = last ? last.indent + (last.text.endsWith(":") ? 1 : 0) : 0;
      program.push(piece);
    } else {
      piece.indent = 0;
      pool.push(piece);
    }
    PY.clear(feedback);
    render();
  }

  function indent(piece, delta) {
    piece.indent = Math.max(0, Math.min(4, piece.indent + delta));
    render();
  }

  function shift(index, delta) {
    const target = index + delta;
    [program[index], program[target]] = [program[target], program[index]];
    render();
    programList.children[target].querySelector(delta < 0 ? ".py-parsons-tool:nth-child(3)" : ".py-parsons-tool:nth-child(4)")?.focus();
  }

  const asCode = () => program.map((p) => "    ".repeat(p.indent) + p.text).join("\n");

  function check() {
    PY.clear(feedback);
    con.clear();
    [...programList.children].forEach((li) => li.classList.remove("is-wrong", "is-indent"));
    const attempts = (PY.store.activity(key).attempts || 0) + 1;

    const usedDistractor = program.findIndex((p) => p.distractor);
    const missing = solution.length - program.filter((p) => !p.distractor).length;
    const right = alternatives.some((alt) => alt.length === program.length && alt.every((l, i) => l.text === program[i].text && l.indent === program[i].indent));

    if (right) {
      feedback.append(PY.el("p", { class: "py-good", text: attempts === 1 ? PY.t("parsonsRightFirst") : PY.t("parsonsRight") }));
      PY.store.setActivity(key, { done: true, attempts, help: attempts > 3 });
      return;
    }
    PY.store.setActivity(key, { attempts });
    if (usedDistractor !== -1) {
      programList.children[usedDistractor].classList.add("is-wrong");
      feedback.append(PY.el("p", { class: "py-bad", text: PY.t("parsonsDistractor", { n: usedDistractor + 1 }) }));
      return;
    }
    if (missing > 0) {
      feedback.append(PY.el("p", { class: "py-bad", text: PY.t("parsonsMissing", { n: missing }) }));
      return;
    }
    // Closest solution: report the first line in the wrong place, or the first wrong indentation.
    const best = alternatives[0];
    const order = program.findIndex((p, i) => alternatives.every((alt) => alt[i] && alt[i].text !== p.text));
    if (order !== -1) {
      programList.children[order].classList.add("is-wrong");
      feedback.append(PY.el("p", { class: "py-bad", text: PY.t("parsonsOrder", { n: order + 1 }) }));
      return;
    }
    const wrongIndent = program.findIndex((p, i) => best[i] && p.indent !== best[i].indent);
    if (wrongIndent !== -1) {
      programList.children[wrongIndent].classList.add("is-indent");
      feedback.append(PY.el("p", { class: "py-bad", text: PY.t("parsonsIndent", { n: wrongIndent + 1 }) }));
      PY.store.noteMisconception("indentation");
    }
  }

  async function runIt() {
    con.clear();
    await PY.runInteractive({ code: asCode(), con, files: block.files ? PY.loc(block.files) : null });
  }

  render();
  return PY.el(
    "div",
    { class: "py-block py-parsons" },
    PY.el("div", { class: "py-block-head" }, PY.el("p", { class: "py-block-title" }, PY.el("span", { class: "py-badge", text: PY.t("puzzle") }), " ", PY.rich(block.title || PY.t("parsonsTitle")))),
    block.task ? PY.el("p", null, PY.rich(block.task)) : null,
    PY.el("p", { class: "py-muted", text: PY.t("parsonsHelp") }),
    PY.el(
      "div",
      { class: "py-parsons-grid" },
      PY.el("div", null, PY.el("p", { class: "py-panel-title", text: PY.t("parsonsPool") }), poolList),
      PY.el("div", null, PY.el("p", { class: "py-panel-title", text: PY.t("parsonsProgram") }), programList)
    ),
    PY.el(
      "div",
      { class: "py-actions" },
      PY.el("button", { class: "btn", type: "button", text: PY.t("check"), on: { click: check } }),
      PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("runMyOrder"), on: { click: runIt } })
    ),
    feedback,
    con.node
  );
};
