/*
 * widgets/tools.js: calculators that show their working, for any base from 2 to 36.
 *
 *   NB.widgets.converter({ value, from, to })   convert, with the steps, and the number in common bases
 *   NB.widgets.arithmetic({ a, b, base, op })   written addition, subtraction and multiplication
 *   NB.widgets.twos({ value, bits })            two's complement: decimal → bits and bits → decimal
 */
window.NB = window.NB || {};
NB.widgets = NB.widgets || {};

NB.addText({
  from: { en: "From base", nl: "Van grondtal" },
  to: { en: "To base", nl: "Naar grondtal" },
  swap: { en: "Swap", nl: "Omdraaien" },
  convertInvalid: { en: "“{text}” is not a number in base {base}. Allowed digits: {digits}", nl: "“{text}” is geen getal in grondtal {base}. Toegestane cijfers: {digits}" },
  convertTooBig: { en: "That number is very long; try a shorter one to see the steps.", nl: "Dat getal is erg lang; probeer een korter getal om de stappen te zien." },
  commonBases: { en: "The same number in other bases", nl: "Hetzelfde getal in andere grondtallen" },
  operation: { en: "Operation", nl: "Bewerking" },
  firstNumber: { en: "First number", nl: "Eerste getal" },
  secondNumber: { en: "Second number", nl: "Tweede getal" },
  opAdd: { en: "+ add", nl: "+ optellen" },
  opSub: { en: "− subtract", nl: "− aftrekken" },
  opMul: { en: "× multiply", nl: "× vermenigvuldigen" },
  subNegative: { en: "The first number must be at least as big as the second (for negative results, see two's complement).", nl: "Het eerste getal moet minstens zo groot zijn als het tweede (voor negatieve uitkomsten: zie two's complement)." },
  arithCheck: { en: "Check in decimal: {a} {op} {b} = {result}", nl: "Controle in het decimaal: {a} {op} {b} = {result}" },
  twosDecimal: { en: "Decimal number", nl: "Decimaal getal" },
  twosBits: { en: "Bits", nl: "Bits" },
  twosToBits: { en: "Decimal → two's complement", nl: "Decimaal → two's complement" },
  twosToDecimal: { en: "Two's complement → decimal", nl: "Two's complement → decimaal" },
  twosBitsInvalid: { en: "Type only 0s and 1s.", nl: "Typ alleen nullen en enen." },
  notInteger: { en: "Type a whole number.", nl: "Typ een geheel getal." },
});

(function () {
  const N = NB.num;
  const BASES = Array.from({ length: 35 }, (_, i) => [i + 2, String(i + 2)]);
  const digitList = (base) => N.DIGITS.slice(0, base).split("").join(" ");

  NB.widgets.converter = function (options) {
    const o = Object.assign({ value: "157", from: 10, to: 2 }, options);
    const state = { text: o.value, from: o.from, to: o.to };
    const out = NB.el("div", { attrs: { "aria-live": "polite" } });
    const table = NB.el("div");
    const fromSel = NB.select({ label: NB.t("from"), value: state.from, options: BASES, onChange: (v) => ((state.from = Number(v)), draw()) });
    const toSel = NB.select({ label: NB.t("to"), value: state.to, options: BASES, onChange: (v) => ((state.to = Number(v)), draw()) });
    const input = NB.input({ label: NB.t("number"), value: state.text, onInput: (v) => ((state.text = v), draw()) });

    function draw() {
      const value = N.parse(state.text, state.from);
      if (value == null || value < 0n) {
        NB.fill(table);
        return NB.fill(out, NB.el("p", { class: "nb-bad", text: NB.t("convertInvalid", { text: state.text, base: state.from, digits: digitList(state.from) }) }));
      }
      if (value > 2n ** 64n) NB.fill(out, NB.el("p", { class: "nb-muted", text: NB.t("convertTooBig") }), NB.el("p", { class: "nb-step-answer" }, NB.el("code", { text: N.format(value, state.to) })));
      else NB.fill(out, NB.steps(N.convert(state.text, state.from, state.to)));
      NB.fill(
        table,
        NB.el("h4", { text: NB.t("commonBases") }),
        NB.el(
          "dl",
          { class: "nb-values" },
          [2, 8, 10, 16, 36].map((b) => [NB.el("dt", null, `${NB.t("base")} ${b}`), NB.el("dd", null, NB.el("code", { text: N.format(value, b, b === 2 ? { group: 4 } : null) }))])
        )
      );
    }
    draw();
    return NB.el(
      "div",
      { class: "nb-stack" },
      NB.el(
        "div",
        { class: "nb-controls nb-controls-row" },
        input,
        fromSel,
        toSel,
        NB.el(
          "div",
          { class: "nb-actions" },
          NB.button(NB.t("swap"), () => {
            const value = N.parse(state.text, state.from);
            [state.from, state.to] = [state.to, state.from];
            if (value != null) state.text = N.format(value, state.from);
            fromSel.select.value = state.from;
            toSel.select.value = state.to;
            input.input.value = state.text;
            draw();
          }, "btn-outline")
        )
      ),
      out,
      table
    );
  };

  NB.widgets.arithmetic = function (options) {
    const o = Object.assign({ a: "1011", b: "110", base: 2, op: "+" }, options);
    const state = Object.assign({}, o);
    const out = NB.el("div", { attrs: { "aria-live": "polite" } });
    function draw() {
      const a = N.parse(state.a, state.base);
      const b = N.parse(state.b, state.base);
      const bad = [[state.a, a], [state.b, b]].find(([text, v]) => v == null || v < 0n);
      if (bad) return NB.fill(out, NB.el("p", { class: "nb-bad", text: NB.t("convertInvalid", { text: bad[0], base: state.base, digits: digitList(state.base) }) }));
      if (state.op === "−" && a < b) return NB.fill(out, NB.el("p", { class: "nb-bad", text: NB.t("subNegative") }));
      const s = state.op === "+" ? N.add(a, b, state.base) : state.op === "−" ? N.sub(a, b, state.base) : N.mul(a, b, state.base);
      NB.fill(out, NB.steps(s), NB.el("p", { class: "nb-muted nb-small", text: NB.t("arithCheck", { a, b, op: state.op, result: s.result }) }));
    }
    draw();
    return NB.el(
      "div",
      { class: "nb-stack" },
      NB.el(
        "div",
        { class: "nb-controls nb-controls-row" },
        NB.input({ label: NB.t("firstNumber"), value: state.a, onInput: (v) => ((state.a = v), draw()) }),
        NB.select({ label: NB.t("operation"), value: state.op, options: [["+", NB.t("opAdd")], ["−", NB.t("opSub")], ["×", NB.t("opMul")]], onChange: (v) => ((state.op = v), draw()) }),
        NB.input({ label: NB.t("secondNumber"), value: state.b, onInput: (v) => ((state.b = v), draw()) }),
        NB.select({ label: NB.t("base"), value: state.base, options: BASES, onChange: (v) => ((state.base = Number(v)), draw()) })
      ),
      out
    );
  };

  NB.widgets.twos = function (options) {
    const o = Object.assign({ value: "-37", bits: 8, bitsText: "11011011" }, options);
    const state = Object.assign({}, o);
    const encodeOut = NB.el("div", { attrs: { "aria-live": "polite" } });
    const decodeOut = NB.el("div", { attrs: { "aria-live": "polite" } });
    function draw() {
      const v = N.parse(state.value, 10);
      if (v == null) NB.fill(encodeOut, NB.el("p", { class: "nb-bad", text: NB.t("notInteger") }));
      else NB.fill(encodeOut, NB.steps(N.twosEncode(v, state.bits)));
      const bits = N.clean(state.bitsText);
      if (!/^[01]{1,32}$/.test(bits)) NB.fill(decodeOut, NB.el("p", { class: "nb-bad", text: NB.t("twosBitsInvalid") }));
      else NB.fill(decodeOut, NB.steps(N.twosDecode(bits)));
    }
    draw();
    return NB.el(
      "div",
      { class: "nb-split" },
      NB.el(
        "div",
        { class: "nb-stack" },
        NB.el("h4", { text: NB.t("twosToBits") }),
        NB.el(
          "div",
          { class: "nb-controls nb-controls-row" },
          NB.input({ label: NB.t("twosDecimal"), value: state.value, onInput: (v) => ((state.value = v), draw()) }),
          NB.select({ label: NB.t("bitWidth"), value: state.bits, options: [4, 8, 16, 32].map((b) => [b, String(b)]), onChange: (v) => ((state.bits = Number(v)), draw()) })
        ),
        encodeOut
      ),
      NB.el(
        "div",
        { class: "nb-stack" },
        NB.el("h4", { text: NB.t("twosToDecimal") }),
        NB.input({ label: NB.t("twosBits"), value: state.bitsText, onInput: (v) => ((state.bitsText = v), draw()) }),
        decodeOut
      )
    );
  };
})();
