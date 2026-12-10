/*
 * export.js: download a lesson (or the playground) as a Jupyter notebook (.ipynb), to keep
 * practising in VS Code / Jupyter. Explanations become Markdown cells, examples become code
 * cells, exercises get the student's own code plus simple tests where possible.
 *
 *   PY.exportLesson(lesson)
 *   PY.exportCode(code, fileName)
 */
window.PY = window.PY || {};

(function () {
  const markdown = (text) => ({ cell_type: "markdown", metadata: {}, source: lines(text) });
  const codeCell = (text) => ({ cell_type: "code", metadata: {}, execution_count: null, outputs: [], source: lines(text) });
  const lines = (text) => {
    const parts = String(text).split("\n");
    return parts.map((line, i) => (i < parts.length - 1 ? line + "\n" : line));
  };

  function notebook(cells) {
    return JSON.stringify(
      {
        cells,
        metadata: {
          kernelspec: { display_name: "Python 3", language: "python", name: "python3" },
          language_info: { name: "python" },
        },
        nbformat: 4,
        nbformat_minor: 5,
      },
      null,
      1
    );
  }

  function fileCells(files) {
    // Recreate the practice files next to the notebook, so the examples work there too.
    return Object.entries(PY.loc(files)).map(([name, text]) => codeCell(`# ${PY.t("nbMakeFile", { name })}\nwith open(${JSON.stringify(name)}, "w") as f:\n    f.write(${JSON.stringify(text)})`));
  }

  PY.exportLesson = function (lesson) {
    const cells = [markdown(`# ${PY.L(lesson.title)}\n\n${PY.L(lesson.intro || "")}`)];
    const madeFiles = new Set();
    for (const b of lesson.blocks) {
      const key = `${lesson.id}/${b.id}`;
      if (b.files) {
        const fresh = Object.keys(PY.loc(b.files)).some((name) => !madeFiles.has(name));
        if (fresh) {
          Object.keys(PY.loc(b.files)).forEach((name) => madeFiles.add(name));
          cells.push(...fileCells(b.files));
        }
      }
      switch (b.t) {
        case "h":
          cells.push(markdown(`## ${PY.L(b.text)}`));
          break;
        case "h3":
          cells.push(markdown(`### ${PY.L(b.text)}`));
          break;
        case "p":
          cells.push(markdown(PY.L(b.text)));
          break;
        case "list":
        case "olist":
          cells.push(markdown(PY.loc(b.items).map((item, i) => (b.t === "list" ? "- " : `${i + 1}. `) + item).join("\n")));
          break;
        case "note":
          cells.push(markdown([].concat(PY.L(b.text)).map((p) => "> " + p).join("\n>\n")));
          break;
        case "table": {
          const head = PY.loc(b.head || []);
          const rows = PY.loc(b.rows);
          const width = head.length || rows[0].length;
          cells.push(markdown([`| ${head.join(" | ")} |`, `|${" --- |".repeat(width)}`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n")));
          break;
        }
        case "static":
          cells.push(markdown("```" + (b.lang || "python") + "\n" + PY.L(b.code) + "\n```"));
          break;
        case "code":
          if (b.title) cells.push(markdown(`**${PY.L(b.title)}**`));
          cells.push(codeCell(PY.L(b.code)));
          if (b.tryThis) cells.push(markdown(`*${PY.t("tryThis")}*\n` + PY.loc(b.tryThis).map((t) => "- " + t).join("\n")));
          break;
        case "predict":
          cells.push(markdown(`**${PY.t("predict")}:** ${PY.t("nbPredict")}`));
          cells.push(codeCell(PY.L(b.code)));
          break;
        case "parsons":
          cells.push(markdown(`**${PY.t("puzzle")}:** ${PY.L(b.task || "")}\n\n${PY.t("nbParsons")}`));
          cells.push(codeCell(PY.shuffle(String(PY.L(b.code)).split("\n").map((l) => l.trim()).filter(Boolean)).join("\n")));
          break;
        case "exercise": {
          const task = [].concat(PY.L(b.task || "")).join("\n\n");
          cells.push(markdown(`### ${PY.L(b.title || PY.t("exercise"))}\n\n${task}`));
          cells.push(codeCell(PY.store.draft(key) ?? PY.L(b.starter || "")));
          const asserts = PY.loc(b.tests || [])
            .filter((t) => t.type === "call")
            .map((t) => `assert ${t.call} == ${t.expect}, ${JSON.stringify(PY.t("nbAssert", { call: t.call, expect: t.expect }))}`);
          if (asserts.length) cells.push(codeCell(`# ${PY.t("nbTests")}\n` + asserts.join("\n") + `\nprint(${JSON.stringify(PY.t("allPassed"))})`));
          break;
        }
        case "quiz":
          cells.push(
            markdown(
              `**${PY.t("quiz")}**\n\n` +
                b.questions
                  .map((q, i) => `${i + 1}. ${PY.L(q.q)}` + (q.code ? "\n\n```python\n" + PY.L(q.code) + "\n```" : "") + "\n" + q.options.map((o, j) => `   - ${String.fromCharCode(65 + j)}: ${o.code != null ? "`" + PY.L(o.code) + "`" : PY.L(o.text)}`).join("\n"))
                  .join("\n\n")
            )
          );
          break;
      }
    }
    PY.download(`${lesson.id}.ipynb`, notebook(cells), "application/x-ipynb+json");
  };

  PY.exportCode = function (code, fileName) {
    PY.download(fileName || "program.ipynb", notebook([codeCell(code)]), "application/x-ipynb+json");
  };
})();
