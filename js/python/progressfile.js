/*
 * progressfile.js: save progress to a .txt file and load it again.
 *
 * School computers often wipe the browser after every session, so progress saved in the
 * browser is lost. Students download a small text file at the end ("Save progress") and load
 * it at the start of the next session ("Load progress").
 *
 * The file is readable text with a short summary, plus one line with the progress code:
 *
 *   PYP1Z-<progress, compressed, base64url>-<checksum>     (PYP1J-…: not compressed)
 *
 * The checksum (FNV-1a, 8 hex digits) catches a code that was cut off or mistyped. It is not
 * a lock: the progress is the students' own record for self-study, not a grade.
 *
 *   PY.progressFile.save()              download the file (and mark the progress as saved)
 *   PY.progressFile.code() → Promise<string>
 *   PY.progressFile.load(text) → Promise<{ ok, message }>   text of a progress file or just the code
 *   PY.progressFile.pick() → Promise    choose a file and load it
 *   PY.widgets.saveBox() → element      the box in the menu: status, Save, Load
 */
window.PY = window.PY || {};
PY.widgets = PY.widgets || {};

(function () {
  const PREFIX = "PYP1";
  const CODE = /PYP1([ZJ])-([A-Za-z0-9_-]+)-([0-9a-f]{8})/;
  const canZip = typeof CompressionStream === "function" && typeof DecompressionStream === "function";

  function checksum(text) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(16).padStart(8, "0");
  }

  function toBase64url(bytes) {
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64url(text) {
    const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  async function pipe(bytes, stream) {
    const response = new Response(new Blob([bytes]).stream().pipeThrough(stream));
    return new Uint8Array(await response.arrayBuffer());
  }

  async function encode(data) {
    const json = new TextEncoder().encode(JSON.stringify({ v: 1, data }));
    const kind = canZip ? "Z" : "J";
    const bytes = canZip ? await pipe(json, new CompressionStream("deflate-raw")) : json;
    const body = toBase64url(bytes);
    return `${PREFIX}${kind}-${body}-${checksum(kind + body)}`;
  }

  async function decode(text) {
    const m = CODE.exec(String(text).replace(/\s+/g, ""));
    if (!m) return { error: "pfNoCode" };
    const [, kind, body, sum] = m;
    if (checksum(kind + body) !== sum) return { error: "pfDamaged" };
    let bytes;
    try {
      bytes = fromBase64url(body);
      if (kind === "Z") {
        if (!canZip) return { error: "pfOldBrowser" };
        bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
      }
      const parsed = JSON.parse(new TextDecoder().decode(bytes));
      if (!parsed || typeof parsed.data !== "object" || typeof parsed.data.activities !== "object") return { error: "pfDamaged" };
      return { data: parsed.data };
    } catch (e) {
      return { error: "pfDamaged" };
    }
  }

  /* Numbers for the summary at the top of the file and in the menu. */
  function summary() {
    let exercises = 0;
    let solved = 0;
    let started = 0;
    for (const lesson of PY.lessons) {
      if (PY.store.visited(lesson.id)) started += 1;
      for (const b of lesson.blocks) {
        if (b.t !== "exercise") continue;
        exercises += 1;
        if (PY.store.activity(`${lesson.id}/${b.id}`).done) solved += 1;
      }
    }
    const right = PY.allQuestions().filter(({ q }) => (PY.store.question(q.id) || {}).last === "right").length;
    return { started, lessons: PY.lessons.length, solved, exercises, right, questions: PY.allQuestions().length };
  }

  const pad = (n) => String(n).padStart(2, "0");
  const stamp = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  PY.progressFile = {
    code() {
      return encode(PY.store.snapshot());
    },

    async save() {
      const now = new Date();
      const s = summary();
      const text = [
        PY.t("pfFileTitle"),
        PY.t("pfFileSaved", { date: `${stamp(now)} ${pad(now.getHours())}:${pad(now.getMinutes())}` }),
        PY.t("pfFileSummary", s),
        "",
        PY.t("pfFileHowTo"),
        PY.t("pfFileDontEdit"),
        "",
        await this.code(),
        "",
      ].join("\r\n");
      PY.download(`python-progress-${stamp(now)}.txt`, text, "text/plain");
      PY.store.markSaved();
    },

    async load(text) {
      const result = await decode(text);
      if (result.error) return { ok: false, message: PY.t(result.error) };
      // Only "saved" if the page had nothing of its own: otherwise the merged progress is newer than the file.
      const wasEmpty = PY.store.isEmpty();
      PY.store.merge(result.data);
      if (wasEmpty) PY.store.markSaved();
      const s = summary();
      return { ok: true, message: PY.t("pfLoaded", s) };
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

    summary,
  };

  /* The box in the menu: whether the progress is saved, and the Save / Load buttons. */
  PY.widgets.saveBox = function () {
    const status = PY.el("p", { class: "py-save-status", attrs: { "aria-live": "polite" } });
    const saveButton = PY.el("button", { class: "btn py-save-btn", type: "button", text: PY.t("pfSave"), on: { click: () => PY.progressFile.save() } });
    const loadButton = PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("pfLoad"), on: { click: () => PY.progressFile.pick() } });
    const box = PY.el("div", { class: "py-save-box" }, PY.el("p", { class: "py-panel-title", text: PY.t("pfTitle") }), status, PY.el("div", { class: "py-save-actions" }, saveButton, loadButton));

    function update() {
      const savedAt = PY.store.savedAt();
      let text;
      let state;
      if (PY.store.dirty()) {
        state = "dirty";
        text = savedAt ? PY.t("pfUnsavedSince", { time: new Date(savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }) : PY.t("pfUnsaved");
      } else if (savedAt) {
        state = "saved";
        text = PY.t("pfSavedAt", { time: new Date(savedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) });
      } else {
        state = "empty";
        text = PY.t("pfNothingYet");
      }
      status.textContent = text;
      box.dataset.state = state;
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
