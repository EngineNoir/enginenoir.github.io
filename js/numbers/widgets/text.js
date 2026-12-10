/*
 * widgets/text.js: characters as numbers.
 *
 *   NB.widgets.asciiTable()      the 128 ASCII codes; click a character for its code in dec/hex/bin
 *   NB.widgets.encoder({ text }) any text → code points → UTF-8 bytes (and UTF-16), with the steps
 *   NB.widgets.mojibake({ text }) UTF-8 bytes read back with the wrong encoding (Windows-1252)
 */
window.NB = window.NB || {};
NB.widgets = NB.widgets || {};

NB.addText({
  asciiLabel: { en: "ASCII table: 128 characters, codes 0 to 127", nl: "ASCII-tabel: 128 tekens, codes 0 tot en met 127" },
  asciiControl: { en: "control", nl: "besturing" },
  asciiPicked: { en: "`{ch}` = {dec} = 0x{hex} = {bin}", nl: "`{ch}` = {dec} = 0x{hex} = {bin}" },
  asciiPick: { en: "Click a character.", nl: "Klik op een teken." },
  asciiSpace: { en: "space", nl: "spatie" },
  asciiShowHex: { en: "Show codes in hex", nl: "Toon codes in hex" },
  encText: { en: "Text", nl: "Tekst" },
  encChar: { en: "Character", nl: "Teken" },
  encCodePoint: { en: "Code point", nl: "Codepunt" },
  encDecimal: { en: "Decimal", nl: "Decimaal" },
  encUtf8: { en: "UTF-8 bytes", nl: "UTF-8-bytes" },
  encUtf16: { en: "UTF-16", nl: "UTF-16" },
  encAscii: { en: "ASCII?", nl: "ASCII?" },
  encYes: { en: "yes", nl: "ja" },
  encNo: { en: "no", nl: "nee" },
  encTotals: { en: "{chars} characters → {utf8} bytes in UTF-8, {utf16} bytes in UTF-16, {utf32} bytes in UTF-32.", nl: "{chars} tekens → {utf8} bytes in UTF-8, {utf16} bytes in UTF-16, {utf32} bytes in UTF-32." },
  encAllBytes: { en: "All UTF-8 bytes:", nl: "Alle UTF-8-bytes:" },
  encStepsFor: { en: "Steps for “{ch}”", nl: "Stappen voor “{ch}”" },
  encClick: { en: "Click a row for the steps.", nl: "Klik op een rij voor de stappen." },
  encSurrogate: { en: "two 16-bit units (a surrogate pair)", nl: "twee 16-bitseenheden (een surrogaatpaar)" },
  mojiText: { en: "Text", nl: "Tekst" },
  mojiBytes: { en: "Saved as UTF-8:", nl: "Opgeslagen als UTF-8:" },
  mojiWrong: { en: "Opened as Windows-1252 (one byte = one character):", nl: "Geopend als Windows-1252 (één byte = één teken):" },
  mojiRight: { en: "Opened as UTF-8:", nl: "Geopend als UTF-8:" },
});

(function () {
  const N = NB.num;
  const CONTROL = { 0: "NUL", 7: "BEL", 8: "BS", 9: "TAB", 10: "LF", 13: "CR", 27: "ESC", 127: "DEL" };
  const nameOf = (code) => (code === 32 ? NB.t("asciiSpace") : code < 32 || code === 127 ? CONTROL[code] || "^" + String.fromCharCode(code + 64) : String.fromCharCode(code));

  NB.widgets.asciiTable = function () {
    const state = { hex: false, picked: 65 };
    const grid = NB.el("div", { class: "nb-ascii", attrs: { role: "group", "aria-label": NB.t("asciiLabel") } });
    const info = NB.el("p", { class: "nb-stat", attrs: { "aria-live": "polite" } });
    function draw() {
      NB.fill(
        grid,
        Array.from({ length: 128 }, (_, code) =>
          NB.el(
            "button",
            {
              type: "button",
              class: "nb-ascii-cell" + (code < 32 || code === 127 ? " is-control" : "") + (code === state.picked ? " is-picked" : ""),
              attrs: { "aria-pressed": String(code === state.picked), title: `${code} = 0x${N.format(code, 16, { width: 2 })}` },
              on: { click: () => ((state.picked = code), draw()) },
            },
            NB.el("span", { class: "nb-ascii-code", text: state.hex ? N.format(code, 16, { width: 2 }) : String(code) }),
            NB.el("span", { class: "nb-ascii-char", text: nameOf(code) })
          )
        )
      );
      const c = state.picked;
      NB.fill(info, NB.rich(NB.t("asciiPicked", { ch: nameOf(c), dec: c, hex: N.format(c, 16, { width: 2 }), bin: N.format(c, 2, { width: 8 }) })));
    }
    draw();
    return NB.el("div", { class: "nb-stack" }, NB.toggle({ label: NB.t("asciiShowHex"), checked: false, onChange: (v) => ((state.hex = v), draw()) }), info, NB.el("div", { class: "nb-scroll" }, grid));
  };

  NB.widgets.encoder = function (options) {
    const state = { text: (options && options.text) || "Hé €😀", picked: 1 };
    const table = NB.el("tbody");
    const totals = NB.el("p", { class: "nb-stat" });
    const all = NB.el("p", { class: "nb-mono nb-small" });
    const steps = NB.el("div", { attrs: { "aria-live": "polite" } });
    const encoder = new TextEncoder();

    function draw() {
      const chars = [...state.text];
      if (state.picked >= chars.length) state.picked = 0;
      NB.fill(
        table,
        chars.map((ch, i) => {
          const cp = ch.codePointAt(0);
          const u8 = N.utf8(cp);
          const u16 = N.utf16(cp);
          const row = NB.el(
            "tr",
            { class: i === state.picked ? "is-picked" : null, on: { click: () => ((state.picked = i), draw()) } },
            NB.el("th", { scope: "row" }, NB.el("button", { type: "button", class: "nb-link-button", text: ch === " " ? "␠" : ch, attrs: { "aria-pressed": String(i === state.picked) }, on: { click: () => ((state.picked = i), draw()) } })),
            NB.el("td", { class: "nb-mono", text: N.hexCode(cp) }),
            NB.el("td", { class: "nb-mono", text: String(cp) }),
            NB.el("td", { class: "nb-mono" }, u8.bytes.map((b, k) => NB.el("span", { class: "nb-byte b" + (k ? "c" : "0"), text: b.hex }))),
            NB.el("td", { class: "nb-mono", text: u16.units.join(" ") + (u16.surrogate ? " *" : "") }),
            NB.el("td", { text: cp < 128 ? NB.t("encYes") : NB.t("encNo") })
          );
          return row;
        })
      );
      const utf8 = encoder.encode(state.text);
      const utf16 = chars.reduce((n, ch) => n + (ch.codePointAt(0) > 0xffff ? 4 : 2), 0);
      totals.textContent = NB.t("encTotals", { chars: chars.length, utf8: utf8.length, utf16, utf32: chars.length * 4 });
      NB.fill(all, NB.t("encAllBytes") + " ", [...utf8].map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" "));
      const ch = chars[state.picked];
      NB.fill(steps, ch ? [NB.el("h4", { text: NB.t("encStepsFor", { ch }) }), NB.steps(N.utf8(ch.codePointAt(0)))] : null);
    }

    const input = NB.input({ label: NB.t("encText"), value: state.text, mono: false, onInput: (v) => ((state.text = v), draw()) });
    draw();
    return NB.el(
      "div",
      { class: "nb-stack" },
      input,
      NB.el(
        "div",
        { class: "nb-scroll" },
        NB.el(
          "table",
          { class: "nb-steps-table nb-encoder" },
          NB.el("thead", null, NB.el("tr", null, [NB.t("encChar"), NB.t("encCodePoint"), NB.t("encDecimal"), NB.t("encUtf8"), NB.t("encUtf16"), NB.t("encAscii")].map((h) => NB.el("th", { scope: "col", text: h })))),
          table
        )
      ),
      totals,
      all,
      NB.el("p", { class: "nb-muted nb-small", text: NB.t("encClick") + " * = " + NB.t("encSurrogate") }),
      steps
    );
  };

  NB.widgets.mojibake = function (options) {
    const state = { text: (options && options.text) || "Café – 10 €" };
    const out = NB.el("div", { class: "nb-stack", attrs: { "aria-live": "polite" } });
    const latin = new TextDecoder("windows-1252");
    const utf = new TextDecoder("utf-8");
    function draw() {
      const bytes = new TextEncoder().encode(state.text);
      NB.fill(
        out,
        NB.el("p", null, NB.t("mojiBytes"), " ", NB.el("code", { text: [...bytes].map((b) => b.toString(16).toUpperCase().padStart(2, "0")).join(" ") })),
        NB.el("p", null, NB.t("mojiWrong"), " ", NB.el("strong", { class: "nb-bad", text: latin.decode(bytes) })),
        NB.el("p", null, NB.t("mojiRight"), " ", NB.el("strong", { class: "nb-good", text: utf.decode(bytes) }))
      );
    }
    draw();
    return NB.el("div", { class: "nb-stack" }, NB.input({ label: NB.t("mojiText"), value: state.text, mono: false, onInput: (v) => ((state.text = v), draw()) }), out);
  };
})();
