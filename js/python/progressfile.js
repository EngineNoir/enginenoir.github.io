/*
 * progressfile.js: save progress to a .txt file and load it again.
 *
 * School computers often wipe the browser after every session, so progress saved in the
 * browser is lost. Students download a small text file at the end ("Save progress") and load
 * it at the start of the next session ("Load progress"). They can also hand the files in:
 * the teacher dashboard (python/teacher.html) reads a whole folder of them.
 *
 * The file is readable text with the student's name and a short summary, plus one line with
 * the progress code (format in progressdata.js). The file name holds the name and the date:
 *   python-progress-Anna-de-Vries-2026-12-10.txt
 *
 *   PY.progressFile.save()              download the file (asks for the name first)
 *   PY.progressFile.code() → Promise<string>
 *   PY.progressFile.load(text) → Promise<{ ok, message }>   text of a progress file or just the code
 *   PY.progressFile.pick() → Promise    choose a file and load it
 *   PY.widgets.saveBox() → element      the box in the menu: name, status, Save, Load
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

(function () {
  const pad = (n) => String(n).padStart(2, "0");
  const clock = (time) => new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  /* Listeners for "the name is missing": the save box shows a message and focuses its field. */
  const needName = new Set();

  PY.progressFile = {
    code() {
      return PY.progressData.encode({ name: PY.store.name(), saved: Date.now(), data: PY.store.snapshot() });
    },

    async save() {
      const name = PY.store.name();
      if (!name) {
        needName.forEach((fn) => fn());
        return false;
      }
      const now = new Date();
      const text = [
        PY.t("pfFileTitle"),
        PY.t("pfFileName", { name }),
        PY.t("pfFileSaved", { date: `${PY.progressData.dateStamp(now)} ${pad(now.getHours())}:${pad(now.getMinutes())}` }),
        PY.t("pfFileSummary", PY.store.summary()),
        "",
        PY.t("pfFileHowTo"),
        PY.t("pfFileDontEdit"),
        "",
        await this.code(),
        "",
      ].join("\r\n");
      PY.download(PY.progressData.fileName(name, now), text, "text/plain");
      PY.store.markSaved();
      return true;
    },

    async load(text) {
      const result = await PY.progressData.decode(text);
      if (result.error) return { ok: false, message: PY.t(result.error) };
      // Only "saved" if the page had nothing of its own: otherwise the merged progress is newer than the file.
      const wasEmpty = PY.store.isEmpty();
      PY.store.merge(result.payload.data);
      if (result.payload.name && !PY.store.name()) PY.store.setName(result.payload.name);
      if (wasEmpty) PY.store.markSaved();
      return { ok: true, message: PY.t("pfLoaded", PY.store.summary()) };
    },

    /* Let the student choose a progress file, load it and redraw the page. */
    pick() {
      return new Promise((resolve) => {
        const input = PY.el("input", { type: "file", attrs: { accept: ".txt,text/plain" } });
        input.addEventListener("change", async () => {
          const file = input.files[0];
          if (!file) return resolve(null);
          const result = file.size > 2e6 ? { ok: false, message: PY.t("pfNoCode") } : await PY.progressFile.load(await file.text());
          PY.progressFile.announce(result);
          resolve(result);
        });
        input.click();
      });
    },

    /* Show the result of loading at the top of the page, and redraw the page with the progress. */
    announce(result) {
      if (result.ok && PY.route) PY.route(true);
      const view = document.getElementById("py-view");
      const box = PY.el("p", { class: "py-flash " + (result.ok ? "py-good" : "py-bad"), attrs: { role: "status" }, text: result.message });
      if (view) {
        view.prepend(box);
        setTimeout(() => box.remove(), 8000);
      }
    },
  };

  /* The box in the menu: the student's name, whether the progress is saved, and Save / Load. */
  PY.widgets.saveBox = function () {
    const nameField = PY.el("input", {
      class: "py-save-name",
      type: "text",
      attrs: { id: "py-save-name", maxlength: "60", autocomplete: "name", spellcheck: "false", placeholder: PY.t("pfNamePlaceholder") },
    });
    nameField.value = PY.store.name();
    const nameHelp = PY.el("p", { class: "py-save-name-help py-bad", text: PY.t("pfNameNeeded"), attrs: { id: "py-save-name-help", role: "alert" } });
    nameHelp.hidden = true;
    nameField.addEventListener("input", () => {
      PY.store.setName(nameField.value);
      nameHelp.hidden = true;
      nameField.removeAttribute("aria-invalid");
    });
    needName.add(() => {
      nameHelp.hidden = false;
      nameField.setAttribute("aria-invalid", "true");
      nameField.setAttribute("aria-describedby", "py-save-name-help");
      nameField.focus();
    });

    const status = PY.el("p", { class: "py-save-status", attrs: { "aria-live": "polite" } });
    const saveButton = PY.el("button", { class: "btn py-save-btn", type: "button", text: PY.t("pfSave"), on: { click: () => PY.progressFile.save() } });
    const loadButton = PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("pfLoad"), on: { click: () => PY.progressFile.pick() } });
    const box = PY.el(
      "div",
      { class: "py-save-box" },
      PY.el("p", { class: "py-panel-title", text: PY.t("pfTitle") }),
      PY.el("label", { class: "py-save-label", attrs: { for: "py-save-name" }, text: PY.t("pfNameLabel") }),
      nameField,
      nameHelp,
      status,
      PY.el("div", { class: "py-save-actions" }, saveButton, loadButton)
    );

    function update() {
      const savedAt = PY.store.savedAt();
      let text;
      let state;
      if (PY.store.dirty()) {
        state = "dirty";
        text = savedAt ? PY.t("pfUnsavedSince", { time: clock(savedAt) }) : PY.t("pfUnsaved");
      } else if (savedAt) {
        state = "saved";
        text = PY.t("pfSavedAt", { time: clock(savedAt) });
      } else {
        state = "empty";
        text = PY.t("pfNothingYet");
      }
      status.textContent = text;
      box.dataset.state = state;
      // A loaded file can bring the name along.
      if (!nameField.value && PY.store.name() && document.activeElement !== nameField) nameField.value = PY.store.name();
    }
    update();
    PY.store.onChange(update);
    return box;
  };

  /* Closing or reloading the tab with unsaved progress: let the browser ask "Leave the page?". */
  window.addEventListener("beforeunload", (event) => {
    if (PY.store.dirty()) {
      event.preventDefault();
      event.returnValue = "";
    }
  });
})();
