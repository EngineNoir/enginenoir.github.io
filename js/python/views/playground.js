/*
 * playground.js: a free Python editor with practice files, like an empty Jupyter notebook.
 * The code and the files are kept on this device. Files the program writes stay in the
 * file list, so the next run can read them again (like files next to a notebook).
 */
window.PY = window.PY || {};
PY.views = PY.views || {};

PY.views.playground = function (view) {
  const DRAFT = "playground";
  const FILES = "playground-files";
  const defaultFiles = () => ({ "test.txt": PY.t("sampleFileText") });

  let files;
  try {
    files = JSON.parse(PY.store.draft(FILES) || "null") || defaultFiles();
  } catch (e) {
    files = defaultFiles();
  }
  const saveFiles = () => PY.store.setDraft(FILES, JSON.stringify(files));

  const editor = PY.editor({
    code: PY.store.draft(DRAFT) ?? PY.L(PY.samples[0].code),
    label: PY.t("navPlayground"),
    onRun: run,
    onChange: (code) => PY.store.setDraft(DRAFT, code),
  });
  const con = PY.widgets.console();
  const tracerSlot = PY.el("div");
  const fileList = PY.el("div", { class: "py-file-list" });

  function renderFiles() {
    PY.clear(fileList);
    for (const name of Object.keys(files)) {
      const area = PY.el("textarea", {
        class: "py-file-text",
        rows: 4,
        spellcheck: false,
        value: files[name],
        attrs: { "aria-label": PY.t("fileContents", { name }) },
        on: {
          input: () => {
            files[name] = area.value;
            saveFiles();
          },
        },
      });
      fileList.append(
        PY.el(
          "div",
          { class: "py-file" },
          PY.el(
            "div",
            { class: "py-file-head" },
            PY.el("p", { class: "py-file-name", text: name }),
            PY.el("button", {
              class: "py-parsons-tool",
              type: "button",
              text: "✕",
              attrs: { "aria-label": PY.t("deleteFile", { name }) },
              on: {
                click: () => {
                  delete files[name];
                  saveFiles();
                  renderFiles();
                },
              },
            })
          ),
          area
        )
      );
    }
    if (!Object.keys(files).length) fileList.append(PY.el("p", { class: "py-muted", text: PY.t("noFiles") }));
  }

  const newName = PY.el("input", { type: "text", class: "py-console-input", attrs: { "aria-label": PY.t("newFileName"), placeholder: "data.txt" } });
  const addForm = PY.el("form", { class: "py-console-ask" }, newName, PY.el("button", { class: "btn btn-outline", type: "submit", text: PY.t("addFile") }));
  addForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = newName.value.trim().replace(/[\\/]/g, "");
    if (!name || name in files || Object.keys(files).length >= 10) return;
    files[name] = "";
    newName.value = "";
    saveFiles();
    renderFiles();
  });

  function run() {
    PY.clear(tracerSlot);
    runButton.disabled = true;
    PY.runInteractive({
      code: editor.value,
      editor,
      con,
      files,
      onDone: (result) => {
        if (result.files && typeof result.files === "object") {
          files = {};
          for (const [name, text] of Object.entries(result.files)) files[String(name)] = String(text);
          saveFiles();
          renderFiles();
        }
        if (result.status === "ok" && !con.node.querySelector(".py-console-out span, img")) con.status("info", PY.t("noOutput"));
      },
    }).finally(() => (runButton.disabled = false));
  }

  const runButton = PY.el("button", { class: "btn py-run", type: "button", text: PY.t("run"), on: { click: run } });
  const select = PY.el(
    "select",
    { class: "py-select", attrs: { "aria-label": PY.t("loadExample") } },
    PY.el("option", { value: "", text: PY.t("loadExample") }),
    PY.samples.map((s, i) => PY.el("option", { value: String(i), text: PY.L(s.title) }))
  );
  select.addEventListener("change", () => {
    const sample = PY.samples[Number(select.value)];
    select.value = "";
    if (!sample) return;
    if (editor.value.trim() && editor.value !== PY.L(sample.code) && !confirm(PY.t("confirmReplace"))) return;
    editor.value = PY.L(sample.code);
    PY.store.setDraft(DRAFT, editor.value);
    if (sample.files) {
      Object.assign(files, PY.loc(sample.files));
      saveFiles();
      renderFiles();
    }
    con.clear();
    editor.clearMarks();
  });

  renderFiles();
  PY.fill(view,
    PY.el("p", { class: "label", text: PY.t("navPlayground") }),
    PY.el("h1", { text: PY.t("playgroundTitle") }),
    PY.el("p", { class: "py-lead" }, PY.rich(PY.t("playgroundIntro"))),
    PY.el(
      "div",
      { class: "py-playground" },
      PY.el(
        "div",
        { class: "py-playground-main" },
        PY.el(
          "div",
          { class: "py-actions" },
          runButton,
          PY.el("button", {
            class: "btn btn-outline",
            type: "button",
            text: PY.t("stepThrough"),
            on: {
              click: () => {
                con.clear();
                editor.clearMarks();
                PY.fill(tracerSlot, PY.widgets.tracer({ code: editor.value, editor, files, stdin: [] }));
              },
            },
          }),
          select,
          PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("downloadPy"), on: { click: () => PY.download("program.py", editor.value, "text/x-python") } }),
          PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("downloadNotebook"), on: { click: () => PY.exportCode(editor.value, "playground.ipynb") } })
        ),
        editor.node,
        con.node,
        tracerSlot
      ),
      PY.el("aside", { class: "py-playground-files" }, PY.el("p", { class: "py-panel-title", text: PY.t("files") }), PY.el("p", { class: "py-muted" }, PY.rich(PY.t("filesHelp"))), fileList, addForm)
    )
  );
  document.title = `${PY.t("navPlayground")} · ${PY.t("siteTitle")}`;
};
