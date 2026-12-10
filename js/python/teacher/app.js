/*
 * teacher/app.js: starts the teacher dashboard (python/teacher.html, teacher_nl.html).
 *
 * The page has three parts, filled here:
 *   #tc-load   choose a folder or files, or drop them; what was read; what couldn't be read
 *   #tc-tabs   Class overview (anonymous) | Students
 *   #tc-view   the chosen tab: #/ (overview), #/students, #/student/<id>
 *
 * Everything is kept in memory: reloading the page forgets all files.
 */
window.PY = window.PY || {};

(function () {
  const loadBox = document.getElementById("tc-load");
  const tabs = document.getElementById("tc-tabs");
  const view = document.getElementById("tc-view");
  if (!loadBox || !view) return;
  document.title = PY.t("tTitle");

  /* ------------------------------------------------------------------ loading files */

  const status = PY.el("p", { class: "tc-status", attrs: { "aria-live": "polite" } });
  const problems = PY.el("div");
  const clearButton = PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("tClear"), on: { click: () => PY.teacher.clear() } });

  async function read(files) {
    files = [...files];
    status.textContent = PY.t("tReading", { n: files.length });
    await PY.teacher.addFiles(files);
  }

  function picker(text, props) {
    const input = PY.el("input", Object.assign({ type: "file", class: "tc-file-input", multiple: true }, props));
    input.addEventListener("change", () => {
      read(input.files);
      input.value = "";
    });
    const button = PY.el("button", { class: "btn", type: "button", text, on: { click: () => input.click() } });
    return [input, button];
  }
  const [folderInput, folderButton] = picker(PY.t("tChooseFolder"), { attrs: { webkitdirectory: "" } });
  const [filesInput, filesButton] = picker(PY.t("tChooseFiles"), { attrs: { accept: ".txt,text/plain" } });
  filesButton.className = "btn btn-outline";

  const drop = PY.el(
    "div",
    { class: "tc-drop" },
    PY.el("div", { class: "py-actions" }, folderButton, filesButton, folderInput, filesInput, PY.el("span", { class: "py-muted", text: PY.t("tDrop") })),
    status,
    problems,
    PY.el("p", { class: "py-muted tc-small", text: PY.t("tPrivacy") })
  );
  drop.addEventListener("dragover", (event) => {
    event.preventDefault();
    drop.classList.add("is-over");
  });
  drop.addEventListener("dragleave", () => drop.classList.remove("is-over"));
  drop.addEventListener("drop", async (event) => {
    event.preventDefault();
    drop.classList.remove("is-over");
    read(await PY.teacher.filesFromDrop(event.dataTransfer));
  });
  // A file dropped next to the box shouldn't open in the tab (and lose everything).
  window.addEventListener("dragover", (event) => event.preventDefault());
  window.addEventListener("drop", (event) => event.preventDefault());

  PY.fill(loadBox, PY.el("p", { class: "py-lead" }, PY.rich(PY.t("tIntro"))), drop);

  function updateStatus() {
    const t = PY.teacher;
    if (!t.students.length && !t.problems.length) {
      PY.fill(status, PY.t("tNothingYet"));
    } else {
      PY.fill(status, PY.el("strong", { text: PY.t("tLoaded", { students: t.students.length, files: t.fileCount }) }), " ", PY.t("tAddMore"), " ", clearButton);
    }
    PY.fill(
      problems,
      t.problems.length
        ? PY.el(
            "details",
            { class: "tc-problems" },
            PY.el("summary", { class: "py-bad", text: PY.t("tProblems", { n: t.problems.length }) }),
            PY.el("ul", null, t.problems.map((p) => PY.el("li", null, PY.el("code", { text: p.file }), " · ", p.message)))
          )
        : null
    );
  }

  /* ------------------------------------------------------------------ tabs and pages */

  const tabLinks = [
    { href: "#/", text: PY.t("tTabOverview"), match: (r) => r === "" },
    { href: "#/students", text: PY.t("tTabStudents"), match: (r) => r.startsWith("student") },
  ].map((tab) => Object.assign(tab, { node: PY.el("a", { class: "tc-tab", href: tab.href, text: tab.text }) }));
  PY.fill(tabs, tabLinks.map((t) => t.node));

  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/");
    const page = parts[0] || "";
    for (const tab of tabLinks) {
      if (tab.match(page)) tab.node.setAttribute("aria-current", "page");
      else tab.node.removeAttribute("aria-current");
    }
    if (page === "students") PY.teacherViews.students(view);
    else if (page === "student") PY.teacherViews.student(view, Number(parts[1]));
    else PY.teacherViews.overview(view);
  }

  PY.teacher.onChange(() => {
    updateStatus();
    route();
  });
  window.addEventListener("hashchange", () => {
    route();
    if (location.hash.startsWith("#/student/")) view.scrollIntoView({ block: "start" });
  });
  updateStatus();
  route();
})();
