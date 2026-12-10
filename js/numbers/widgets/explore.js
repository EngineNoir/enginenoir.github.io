/*
 * widgets/explore.js: explorers for place value and bits.
 *
 *   NB.widgets.counter({ base })   count up and down in any base; see a digit roll over
 *   NB.widgets.places({ base, value })   any number in any base, split into place values
 *   NB.widgets.bits({ width, signed })   click bits on and off: unsigned, signed (two's complement), hex
 */
window.NB = window.NB || {};
NB.widgets = NB.widgets || {};

NB.addText({
  base: { en: "Base", nl: "Grondtal" },
  number: { en: "Number", nl: "Getal" },
  countUp: { en: "+1", nl: "+1" },
  countDown: { en: "−1", nl: "−1" },
  countUp10: { en: "+{base}", nl: "+{base}" },
  countReset: { en: "Back to 0", nl: "Terug naar 0" },
  counterSays: { en: "In decimal: {value}. The digits of base {base} are {digits}.", nl: "In het decimaal: {value}. De cijfers van grondtal {base} zijn {digits}." },
  counterRoll: { en: "The {digit} went past the last digit, became 0, and added 1 to the place on its left.", nl: "De {digit} ging voorbij het laatste cijfer, werd 0, en telde 1 op bij de plaats links ervan." },
  placesInvalid: { en: "That is not a number in base {base}: allowed digits are {digits}.", nl: "Dat is geen getal in grondtal {base}: toegestane cijfers zijn {digits}." },
  placeValue: { en: "place value", nl: "plaatswaarde" },
  bitWidth: { en: "Number of bits", nl: "Aantal bits" },
  bitLabel: { en: "Bit {n}, worth {weight}: {state}", nl: "Bit {n}, waarde {weight}: {state}" },
  bitOn: { en: "on (1)", nl: "aan (1)" },
  bitOff: { en: "off (0)", nl: "uit (0)" },
  unsigned: { en: "Unsigned", nl: "Zonder teken" },
  signed: { en: "Signed (two's complement)", nl: "Met teken (two's complement)" },
  hex: { en: "Hex", nl: "Hex" },
  octal: { en: "Octal", nl: "Octaal" },
  showSigned: { en: "Count the first bit as negative (two's complement)", nl: "Tel het eerste bit negatief (two's complement)" },
  bitsAll: { en: "All on", nl: "Alles aan" },
  bitsNone: { en: "All off", nl: "Alles uit" },
  bitsShiftL: { en: "Shift left (×2)", nl: "Schuif links (×2)" },
  bitsShiftR: { en: "Shift right (÷2)", nl: "Schuif rechts (÷2)" },
  bitsBinary: { en: "Binary", nl: "Binair" },
  bitsInvert: { en: "Flip all bits", nl: "Draai alle bits om" },
  bitsPlus1: { en: "+1", nl: "+1" },
  bitsOverflow: { en: "Overflow: the result did not fit in {width} bits, the extra bit fell off.", nl: "Overflow: de uitkomst paste niet in {width} bits, het extra bit viel eraf." },
  bitsRange: { en: "With {width} bits: unsigned 0 to {umax}; signed {smin} to {smax}. That is {count} different values either way.", nl: "Met {width} bits: zonder teken 0 tot {umax}; met teken {smin} tot {smax}. Dat zijn in beide gevallen {count} verschillende waarden." },
});

(function () {
  const N = NB.num;
  const digitList = (base) => N.DIGITS.slice(0, base).split("").join(" ");
  const minus = (v) => String(v).replace("-", "−"); // a real minus sign, not a hyphen

  NB.widgets.counter = function (options) {
    const state = { base: (options && options.base) || 2, value: 0n, rolled: null };
    const display = NB.el("div", { class: "nb-odometer", attrs: { "aria-live": "polite" } });
    const info = NB.el("p", { class: "nb-stat" });
    const roll = NB.el("p", { class: "nb-muted nb-small", attrs: { "aria-live": "polite" } });

    function step(delta) {
      const before = N.format(state.value, state.base, { width: 6 });
      state.value = state.value + BigInt(delta);
      if (state.value < 0n) state.value = 0n;
      const after = N.format(state.value, state.base, { width: 6 });
      state.rolled = delta > 0 ? [...after].map((d, i) => d !== before[i]) : null;
      draw();
    }
    function draw() {
      const text = N.format(state.value, state.base, { width: 6 });
      NB.fill(
        display,
        [...text].map((d, i) =>
          NB.el(
            "span",
            { class: "nb-wheel" + (state.rolled && state.rolled[i] ? " is-changed" : "") },
            NB.el("span", { class: "nb-wheel-digit", text: d }),
            NB.el("span", { class: "nb-wheel-place" }, String(state.base), NB.el("sup", { text: String(5 - i) }))
          )
        ),
        NB.el("span", { class: "nb-wheel-base" }, NB.el("sub", { text: String(state.base) }))
      );
      info.textContent = NB.t("counterSays", { value: state.value, base: state.base, digits: digitList(state.base) });
      const changed = state.rolled ? state.rolled.filter(Boolean).length : 0;
      roll.textContent = changed > 1 ? NB.t("counterRoll", { digit: N.digitChar(state.base - 1) }) : "";
    }
    const plusBase = NB.button(NB.t("countUp10", { base: state.base }), () => step(state.base), "btn-outline");
    draw();
    return NB.el(
      "div",
      { class: "nb-stack" },
      display,
      info,
      roll,
      NB.el(
        "div",
        { class: "nb-controls nb-controls-row" },
        NB.slider({ label: NB.t("base"), min: 2, max: 16, value: state.base, onInput: (v) => ((state.base = v), (state.rolled = null), (plusBase.textContent = NB.t("countUp10", { base: v })), draw()) }),
        NB.el("div", { class: "nb-actions" }, NB.button(NB.t("countDown"), () => step(-1), "btn-outline"), NB.button(NB.t("countUp"), () => step(1)), plusBase, NB.button(NB.t("countReset"), () => ((state.value = 0n), (state.rolled = null), draw()), "btn-outline"))
      )
    );
  };

  NB.widgets.places = function (options) {
    const state = { base: (options && options.base) || 16, text: (options && options.value) || "2A7" };
    const out = NB.el("div", { attrs: { "aria-live": "polite" } });
    function draw() {
      const value = N.parse(state.text, state.base);
      if (value == null || value < 0n) return NB.fill(out, NB.el("p", { class: "nb-bad", text: NB.t("placesInvalid", { base: state.base, digits: digitList(state.base) }) }));
      NB.fill(out, NB.steps(N.toDecimal(state.text, state.base)));
    }
    const input = NB.input({ label: NB.t("number"), value: state.text, onInput: (v) => ((state.text = v), draw()) });
    draw();
    return NB.el(
      "div",
      { class: "nb-stack" },
      NB.el("div", { class: "nb-controls nb-controls-row" }, input, NB.select({ label: NB.t("base"), value: state.base, options: Array.from({ length: 35 }, (_, i) => [i + 2, String(i + 2)]), onChange: (v) => ((state.base = Number(v)), draw()) })),
      out
    );
  };

  NB.widgets.bits = function (options) {
    const o = Object.assign({ width: 8, signed: false, widths: [4, 8, 16] }, options);
    const state = { width: o.width, signed: o.signed, bits: Array(o.width).fill(0), overflow: false };
    if (o.value != null) setValue(BigInt(o.value));
    const row = NB.el("div", { class: "nb-bits" });
    const values = NB.el("dl", { class: "nb-values" });
    const note = NB.el("p", { class: "nb-stat", attrs: { "aria-live": "polite" } });
    const range = NB.el("p", { class: "nb-muted nb-small" });

    function unsigned() {
      return state.bits.reduce((v, b) => v * 2n + BigInt(b), 0n);
    }
    function setValue(v) {
      const mod = 2n ** BigInt(state.width);
      let x = ((v % mod) + mod) % mod;
      state.bits = Array.from({ length: state.width }, (_, i) => Number((x >> BigInt(state.width - 1 - i)) & 1n));
    }
    function signedValue() {
      const u = unsigned();
      return state.bits[0] ? u - 2n ** BigInt(state.width) : u;
    }
    function draw() {
      // Every bit gets the same width: room for the longest weight (e.g. −32768 with 16 bits).
      row.style.setProperty("--nb-bit-chars", String(String(2n ** BigInt(state.width - 1)).length + (state.signed ? 1 : 0)));
      NB.fill(
        row,
        state.bits.map((b, i) => {
          const power = state.width - 1 - i;
          const weight = state.signed && i === 0 ? -(2n ** BigInt(power)) : 2n ** BigInt(power);
          return NB.el(
            "button",
            {
              type: "button",
              class: "nb-bit" + (b ? " is-on" : "") + (state.signed && i === 0 ? " is-sign" : "") + (power % 4 === 0 && power > 0 ? " is-nibble" : ""),
              attrs: { "aria-pressed": String(Boolean(b)), "aria-label": NB.t("bitLabel", { n: power, weight, state: b ? NB.t("bitOn") : NB.t("bitOff") }) },
              on: { click: () => ((state.bits[i] = 1 - state.bits[i]), (state.overflow = false), draw()) },
            },
            NB.el("span", { class: "nb-bit-value", text: String(b) }),
            NB.el("span", { class: "nb-bit-weight", text: minus(weight) })
          );
        })
      );
      const u = unsigned();
      const pair = (label, value) => [NB.el("dt", { text: label }), NB.el("dd", null, NB.el("code", { text: value }))];
      NB.fill(
        values,
        pair(NB.t("unsigned"), String(u)),
        state.signed ? pair(NB.t("signed"), minus(signedValue())) : null,
        pair(NB.t("hex"), "0x" + N.format(u, 16, { width: state.width / 4 })),
        pair(NB.t("bitsBinary"), N.format(u, 2, { width: state.width, group: 4 }))
      );
      note.textContent = state.overflow ? NB.t("bitsOverflow", { width: state.width }) : "";
      const w = BigInt(state.width);
      range.textContent = NB.t("bitsRange", { width: state.width, umax: 2n ** w - 1n, smin: minus(-(2n ** (w - 1n))), smax: 2n ** (w - 1n) - 1n, count: 2n ** w });
    }
    function op(fn) {
      const before = unsigned();
      const after = fn(before);
      state.overflow = after >= 2n ** BigInt(state.width) || after < 0n;
      setValue(after);
      draw();
    }
    draw();
    return NB.el(
      "div",
      { class: "nb-stack" },
      NB.el("div", { class: "nb-scroll" }, row),
      values,
      note,
      NB.el(
        "div",
        { class: "nb-actions" },
        NB.button(NB.t("bitsPlus1"), () => op((v) => v + 1n), "btn-outline"),
        NB.button(NB.t("bitsShiftL"), () => op((v) => v * 2n), "btn-outline"),
        NB.button(NB.t("bitsShiftR"), () => op((v) => v / 2n), "btn-outline"),
        NB.button(NB.t("bitsInvert"), () => op((v) => 2n ** BigInt(state.width) - 1n - v), "btn-outline"),
        NB.button(NB.t("bitsNone"), () => op(() => 0n), "btn-outline"),
        NB.button(NB.t("bitsAll"), () => op(() => 2n ** BigInt(state.width) - 1n), "btn-outline")
      ),
      NB.el(
        "div",
        { class: "nb-controls nb-controls-row" },
        o.widths.length > 1
          ? NB.select({
              label: NB.t("bitWidth"),
              value: state.width,
              options: o.widths.map((w) => [w, String(w)]),
              onChange: (v) => {
                const keep = unsigned();
                state.width = Number(v);
                setValue(keep);
                state.overflow = false;
                draw();
              },
            })
          : null,
        NB.toggle({ label: NB.t("showSigned"), checked: state.signed, onChange: (v) => ((state.signed = v), draw()) })
      ),
      range
    );
  };
})();
