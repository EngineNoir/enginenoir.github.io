/*
 * hex.js — a small hex editor for the file-repair layer.
 *
 * Shows a file as offset | 16 bytes in hex | the same bytes as text.
 * Click a byte (or use the arrow keys) and type two hex characters (0–9, A–F) to change it;
 * the cursor then moves to the next byte. "Open as image" tries to show the bytes as a picture.
 * Pupils can also open a file of their own to look inside it.
 *
 * Options: src (file to load), fileName (name for the download).
 */
(function () {
  const PER_ROW = 16;
  const FIRST_ROWS = 12;        // rows shown at first; "show more" adds MORE_ROWS
  const MORE_ROWS = 32;

  const hex2 = (n) => n.toString(16).toUpperCase().padStart(2, "0");
  const printable = (n) => (n >= 32 && n < 127 ? String.fromCharCode(n) : "·");

  ER.registerTool("hex", {
    render(container, level) {
      const L = ER.L;
      const tool = level.tool;
      let bytes = null;          // Uint8Array of the current file
      let original = null;
      let name = tool.fileName;
      let rows = FIRST_ROWS;
      let cursor = 0;
      let half = "";             // first hex character typed for the selected byte
      let imageUrl = null;

      container.innerHTML = `
        <div class="er-tool-box er-hex-box">
          <p class="er-tool-title">${L({ en: "Hex editor", nl: "Hex-editor" })} · <span data-hex="name"></span></p>
          <div class="er-tool-actions">
            <label class="er-hex-edit">${L({ en: "Selected byte", nl: "Geselecteerde byte" })} <code data-hex="pos">0x0000</code>
              <input type="text" data-hex="input" maxlength="2" size="3" autocomplete="off" spellcheck="false" autocapitalize="characters"
                aria-label="${L({ en: "Type two hex characters for the selected byte", nl: "Typ twee hex-tekens voor de geselecteerde byte" })}" placeholder="??" />
            </label>
            <button type="button" class="btn-small" data-hex="image">🖼 ${L({ en: "Open as image", nl: "Open als plaatje" })}</button>
            <button type="button" class="btn-small btn-ghost" data-hex="download">⬇ ${L({ en: "Download", nl: "Download" })}</button>
            <button type="button" class="btn-small btn-ghost" data-hex="undo">↺ ${L({ en: "Original", nl: "Origineel" })}</button>
            <label class="btn-small btn-ghost er-hex-own">📂 ${L({ en: "Open your own file", nl: "Open je eigen bestand" })}
              <input type="file" data-hex="file" />
            </label>
          </div>
          <div class="er-hex" data-hex="grid" tabindex="0" role="grid" aria-label="${L({ en: "Bytes of the file", nl: "Bytes van het bestand" })}"></div>
          <button type="button" class="btn-small btn-ghost" data-hex="more">${L({ en: "Show more bytes", nl: "Toon meer bytes" })}</button>
          <div class="er-hex-preview" data-hex="preview" aria-live="polite"></div>
        </div>`;

      const $ = (n) => container.querySelector(`[data-hex="${n}"]`);
      const grid = $("grid");
      const input = $("input");

      const draw = () => {
        $("name").textContent = `${name} (${bytes.length} bytes)`;
        const shown = Math.min(bytes.length, rows * PER_ROW);
        let html = `<div class="er-hex-row er-hex-head" aria-hidden="true"><span class="er-hex-off">offset</span><span class="er-hex-bytes">${[...Array(PER_ROW).keys()].map((i) => `<span>${hex2(i)}</span>`).join("")}</span><span class="er-hex-text">text</span></div>`;
        for (let start = 0; start < shown; start += PER_ROW) {
          let hexPart = "", textPart = "";
          for (let i = start; i < Math.min(start + PER_ROW, shown); i++) {
            const sel = i === cursor ? " is-selected" : "";
            const changed = original && bytes[i] !== original[i] ? " is-changed" : "";
            hexPart += `<span class="er-byte${sel}${changed}" data-i="${i}">${hex2(bytes[i])}</span>`;
            textPart += `<span class="${sel.trim()}">${ER.escapeHtml(printable(bytes[i]))}</span>`;
          }
          html += `<div class="er-hex-row"><span class="er-hex-off">${start.toString(16).toUpperCase().padStart(6, "0")}</span><span class="er-hex-bytes">${hexPart}</span><span class="er-hex-text">${textPart}</span></div>`;
        }
        grid.innerHTML = html;
        $("more").hidden = shown >= bytes.length;
        $("pos").textContent = `0x${cursor.toString(16).toUpperCase().padStart(4, "0")} = ${hex2(bytes[cursor])}`;
      };

      const select = (i) => {
        cursor = Math.max(0, Math.min(bytes.length - 1, i));
        half = "";
        if (cursor >= rows * PER_ROW) rows = Math.ceil((cursor + 1) / PER_ROW);
        draw();
      };

      const typeHex = (ch) => {
        if (!/^[0-9a-f]$/i.test(ch)) return;
        half += ch.toUpperCase();
        if (half.length === 2) {
          bytes[cursor] = parseInt(half, 16);
          select(cursor + 1);
        }
      };

      grid.addEventListener("click", (e) => {
        const cell = e.target.closest("[data-i]");
        if (!cell) return;
        select(Number(cell.dataset.i));
        input.value = "";
        input.focus();
      });

      grid.addEventListener("keydown", (e) => {
        const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -PER_ROW, ArrowDown: PER_ROW };
        if (moves[e.key]) {
          e.preventDefault();
          select(cursor + moves[e.key]);
        } else if (e.key.length === 1) {
          typeHex(e.key);
        }
      });

      /* The input box: works on phones and tablets too (it opens the keyboard). */
      input.addEventListener("input", () => {
        const clean = input.value.replace(/[^0-9a-f]/gi, "").toUpperCase();
        if (clean.length >= 2) {
          bytes[cursor] = parseInt(clean.slice(0, 2), 16);
          input.value = "";
          select(cursor + 1);
        } else {
          input.value = clean;
        }
      });
      input.addEventListener("keydown", (e) => {
        const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -PER_ROW, ArrowDown: PER_ROW };
        if (moves[e.key]) {
          e.preventDefault();
          select(cursor + moves[e.key]);
        }
      });

      $("more").addEventListener("click", () => {
        rows += MORE_ROWS;
        draw();
      });

      $("undo").addEventListener("click", () => {
        bytes = original.slice();
        select(0);
        $("preview").innerHTML = "";
      });

      $("image").addEventListener("click", () => {
        if (imageUrl) URL.revokeObjectURL(imageUrl);
        imageUrl = URL.createObjectURL(new Blob([bytes]));
        const preview = $("preview");
        preview.innerHTML = `<p class="dim">${L({ en: "Opening…", nl: "Openen…" })}</p>`;
        const img = new Image();
        img.alt = L({ en: "The repaired file", nl: "Het gerepareerde bestand" });
        img.onload = () => {
          preview.innerHTML = `<p class="er-ok">✔ ${L({ en: "It's an image again!", nl: "Het is weer een plaatje!" })}</p>`;
          preview.append(img);
        };
        img.onerror = () => {
          preview.innerHTML = `<p class="er-bad">✖ ${L({ en: "The computer still can't open this as an image. Check the first bytes!", nl: "De computer kan dit nog steeds niet als plaatje openen. Controleer de eerste bytes!" })}</p>`;
        };
        img.src = imageUrl;
      });

      $("download").addEventListener("click", () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([bytes]));
        a.download = name;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      });

      $("file").addEventListener("change", async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        name = file.name;
        bytes = new Uint8Array(await file.arrayBuffer());
        original = bytes.slice();
        rows = FIRST_ROWS;
        $("preview").innerHTML = "";
        select(0);
      });

      grid.innerHTML = `<p class="dim">${L({ en: "Loading the file…", nl: "Bestand laden…" })}</p>`;
      fetch(tool.src)
        .then((r) => {
          if (!r.ok) throw new Error(r.status);
          return r.arrayBuffer();
        })
        .then((buf) => {
          bytes = new Uint8Array(buf);
          original = bytes.slice();
          select(0);
        })
        .catch(() => {
          grid.innerHTML = `<p class="er-bad">${L({ en: "The file could not be loaded. Open the page through a web server (not as a file).", nl: "Het bestand kon niet geladen worden. Open de pagina via een webserver (niet als bestand)." })}</p>`;
        });
    },
  });
})();
