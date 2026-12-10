/*
 * editor.js: a small code editor. A transparent <textarea> lies on top of a highlighted
 * copy of the same text, so students type in a normal text field (works with every
 * keyboard, screen reader and phone) but see colours.
 *
 *   const ed = PY.editor({ code, readOnly, label, onChange(code), onRun() })
 *   ed.node                  the element to put on the page
 *   ed.value / ed.value = "…"
 *   ed.mark(line, kind)      highlight a line: kind "error" | "current" | "previous" (line null = remove)
 *   ed.focus()
 *
 * Keys: Tab / Shift+Tab indent / unindent, Enter keeps the indentation (and adds one level
 * after a ":"), Ctrl+Enter calls onRun (if given), Ctrl+/ comments lines out, Esc then Tab leaves the editor.
 */
window.PY = window.PY || {};

(function () {
  const INDENT = "    ";
  let counter = 0;

  PY.editor = function (options = {}) {
    const id = "py-ed-" + ++counter;
    const gutter = PY.el("div", { class: "py-editor-gutter", attrs: { "aria-hidden": "true" } });
    const highlight = PY.el("pre", { class: "py-editor-hl", attrs: { "aria-hidden": "true" } });
    const marks = PY.el("div", { class: "py-editor-marks", attrs: { "aria-hidden": "true" } });
    const help = PY.el("span", { class: "visually-hidden", id: id + "-help", text: PY.t("editorHelp") });
    const area = PY.el("textarea", {
      class: "py-editor-input",
      spellcheck: false,
      readOnly: Boolean(options.readOnly),
      attrs: {
        autocapitalize: "off",
        autocomplete: "off",
        autocorrect: "off",
        wrap: "off",
        "aria-label": options.label || PY.t("editorLabel"),
        "aria-describedby": id + "-help",
      },
    });
    const body = PY.el("div", { class: "py-editor-body" }, marks, highlight, area);
    const node = PY.el("div", { class: "py-editor" + (options.readOnly ? " is-readonly" : "") }, gutter, body, help);

    let escaped = false;
    const markers = new Map();

    function render() {
      const code = area.value;
      PY.fill(highlight, PY.highlight(code + "\n"));
      const count = code.split("\n").length;
      gutter.textContent = Array.from({ length: count }, (_, i) => i + 1).join("\n");
      node.style.setProperty("--lines", count);
      area.style.width = Math.max(body.clientWidth, highlight.scrollWidth) + "px";
    }

    function emit() {
      render();
      if (options.onChange) options.onChange(area.value);
    }

    /* Replace the selected lines' text using fn(lines) → { lines, startDelta, endDelta } */
    function selectedLines() {
      const value = area.value;
      const start = value.lastIndexOf("\n", area.selectionStart - 1) + 1;
      let end = value.indexOf("\n", area.selectionEnd - (area.selectionEnd > area.selectionStart && value[area.selectionEnd - 1] === "\n" ? 1 : 0));
      if (end === -1) end = value.length;
      return { start, end, lines: value.slice(start, end).split("\n") };
    }

    function replaceRange(start, end, text, selStart, selEnd) {
      area.setSelectionRange(start, end);
      // execCommand keeps the browser's undo history working; fall back to setRangeText.
      if (!document.execCommand || !document.execCommand("insertText", false, text)) {
        area.setRangeText(text, start, end, "end");
      }
      if (selStart != null) area.setSelectionRange(selStart, selEnd ?? selStart);
      emit();
    }

    area.addEventListener("keydown", (event) => {
      if (area.readOnly) return;
      if (event.key === "Escape") {
        escaped = true;
        return;
      }
      if (event.key === "Tab" && !escaped) {
        event.preventDefault();
        const { start, end, lines } = selectedLines();
        const multi = area.selectionStart !== area.selectionEnd && lines.length > 1;
        if (event.shiftKey || multi) {
          const changed = lines.map((line) => (event.shiftKey ? line.replace(/^ {1,4}/, "") : INDENT + line));
          const text = changed.join("\n");
          replaceRange(start, end, text, start, start + text.length);
        } else {
          const column = area.selectionStart - start;
          const spaces = INDENT.slice(column % 4);
          replaceRange(area.selectionStart, area.selectionEnd, spaces);
        }
        return;
      }
      escaped = false;
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey || event.shiftKey)) {
        if (options.onRun) {
          event.preventDefault();
          options.onRun();
        }
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        const before = area.value.slice(0, area.selectionStart);
        const line = before.slice(before.lastIndexOf("\n") + 1);
        let indent = line.match(/^ */)[0];
        if (/:\s*(#.*)?$/.test(line)) indent += INDENT;
        if (/^\s*(return|break|continue|pass)\b/.test(line)) indent = indent.slice(4);
        replaceRange(area.selectionStart, area.selectionEnd, "\n" + indent);
        return;
      }
      if (event.key === "Backspace" && area.selectionStart === area.selectionEnd) {
        const before = area.value.slice(0, area.selectionStart);
        const line = before.slice(before.lastIndexOf("\n") + 1);
        if (line.length && /^ +$/.test(line)) {
          event.preventDefault();
          const remove = line.length % 4 || 4;
          replaceRange(area.selectionStart - remove, area.selectionStart, "");
        }
        return;
      }
      if (event.key === "/" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        const { start, end, lines } = selectedLines();
        const allCommented = lines.every((l) => /^\s*#/.test(l) || !l.trim());
        const changed = lines.map((l) => (allCommented ? l.replace(/^(\s*)# ?/, "$1") : l.trim() ? l.replace(/^(\s*)/, "$1# ") : l));
        const text = changed.join("\n");
        replaceRange(start, end, text, start, start + text.length);
      }
    });

    area.addEventListener("input", emit);
    area.addEventListener("scroll", () => {
      area.scrollTop = 0;
    });

    const editor = {
      node,
      get value() {
        return area.value;
      },
      set value(code) {
        area.value = String(code);
        render();
      },
      focus() {
        area.focus();
      },
      mark(line, kind) {
        if (markers.has(kind)) {
          markers.get(kind).remove();
          markers.delete(kind);
        }
        if (line == null) return;
        const marker = PY.el("div", { class: "py-editor-mark is-" + kind });
        marker.style.setProperty("--line", line - 1);
        markers.set(kind, marker);
        marks.append(marker);
      },
      clearMarks() {
        for (const marker of markers.values()) marker.remove();
        markers.clear();
      },
      set readOnly(value) {
        area.readOnly = Boolean(value);
        node.classList.toggle("is-readonly", Boolean(value));
      },
    };

    editor.value = options.code || "";
    // Width depends on layout: render again once the editor is on the page.
    requestAnimationFrame(render);
    if (typeof ResizeObserver === "function") new ResizeObserver(() => render()).observe(body);
    return editor;
  };
})();
