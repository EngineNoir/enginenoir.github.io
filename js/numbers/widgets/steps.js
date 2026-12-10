/*
 * widgets/steps.js: draws a worked solution from base.js as steps a student can follow.
 *
 *   NB.steps(solution) → element      solution: anything NB.num.* returns (or convert()'s result)
 *
 * Every kind of solution has its own drawing: place values, repeated division, digit groups,
 * column arithmetic with carries/borrows, long multiplication, two's complement, UTF-8, colours.
 */
window.NB = window.NB || {};

NB.addText({
  stPlaces: { en: "Multiply every digit by its place value ({base} to the power of its position) and add up:", nl: "Vermenigvuldig elk cijfer met zijn plaatswaarde ({base} tot de macht van zijn positie) en tel op:" },
  stDigit: { en: "digit", nl: "cijfer" },
  stPosition: { en: "position", nl: "positie" },
  stPlace: { en: "place value", nl: "plaatswaarde" },
  stProduct: { en: "digit × place value", nl: "cijfer × plaatswaarde" },
  stSum: { en: "Add up: {sum} = {result}", nl: "Optellen: {sum} = {result}" },
  stDivision: { en: "Divide by {base} again and again and write down the remainder each time, until you reach 0:", nl: "Deel steeds door {base} en schrijf elke keer de rest op, tot je bij 0 bent:" },
  stDivide: { en: "÷ {base}", nl: "÷ {base}" },
  stQuotient: { en: "quotient", nl: "quotiënt" },
  stRemainder: { en: "remainder", nl: "rest" },
  stReadUp: { en: "Read the remainders from the bottom up: {answer}", nl: "Lees de resten van onder naar boven: {answer}" },
  stPack: { en: "{to} = 2^{size}, so every {size} bits make one base-{to} digit. Split into groups of {size} from the right (add zeros on the left if needed):", nl: "{to} = 2^{size}, dus elke {size} bits vormen één cijfer in grondtal {to}. Verdeel in groepjes van {size} vanaf rechts (vul links aan met nullen als dat nodig is):" },
  stUnpack: { en: "{from} = 2^{size}, so every base-{from} digit becomes exactly {size} bits:", nl: "{from} = 2^{size}, dus elk cijfer in grondtal {from} wordt precies {size} bits:" },
  stJoined: { en: "Together: {answer}", nl: "Samen: {answer}" },
  stVia: { en: "Step {n}: from base {from} to base {to}", nl: "Stap {n}: van grondtal {from} naar grondtal {to}" },
  stSame: { en: "Same base: nothing to convert.", nl: "Zelfde grondtal: er valt niets om te rekenen." },
  stColumns: { en: "Work from right to left, one column at a time:", nl: "Werk van rechts naar links, kolom voor kolom:" },
  stCarry: { en: "carry", nl: "onthouden" },
  stBorrow: { en: "borrow", nl: "lenen" },
  stAddCol: { en: "Column {n}: {x} + {y}{c} = {sum} → write {digit}{carry}", nl: "Kolom {n}: {x} + {y}{c} = {sum} → schrijf {digit}{carry}" },
  stAddColCarry: { en: ", carry {carry}", nl: ", onthoud {carry}" },
  stAddColIn: { en: " + {c} (carried)", nl: " + {c} (onthouden)" },
  stAddBig: { en: " ({sum} = {q} × {base} + {digit})", nl: " ({sum} = {q} × {base} + {digit})" },
  stSubCol: { en: "Column {n}: {lent}{rest}", nl: "Kolom {n}: {lent}{rest}" },
  stSubColIn: { en: "{x} − 1 (lent to the column on the right) = {top}; ", nl: "{x} − 1 (uitgeleend aan de kolom rechts) = {top}; " },
  stSubLend: { en: "{top} is smaller than {y}, so borrow 1 from the next column, worth {base} here: {top} + {base} − {y} = {diff}", nl: "{top} is kleiner dan {y}, dus leen 1 van de volgende kolom, hier {base} waard: {top} + {base} − {y} = {diff}" },
  stSubPlain: { en: "{top} − {y} = {diff}", nl: "{top} − {y} = {diff}" },
  stInDecimal: { en: "The sums in these steps are written in decimal.", nl: "De sommen in deze stappen staan in het decimaal." },
  stMultiply: { en: "Multiply by each digit of the bottom number, shifted one place to the left each time, then add the rows:", nl: "Vermenigvuldig met elk cijfer van het onderste getal, elke keer één plaats naar links verschoven, en tel de rijen op:" },
  stMulBinary: { en: "In binary this is easy: a 1 copies the top number, a 0 gives nothing.", nl: "In het binair is dit makkelijk: een 1 kopieert het bovenste getal, een 0 geeft niets." },
  stRow: { en: "× {digit}, shifted {shift}", nl: "× {digit}, {shift} verschoven" },
  stTwosPositive: { en: "{value} is not negative: just write it in binary with {bits} bits.", nl: "{value} is niet negatief: schrijf het gewoon binair met {bits} bits." },
  stTwosStep1: { en: "1. Write {abs} in binary with {bits} bits", nl: "1. Schrijf {abs} binair met {bits} bits" },
  stTwosStep2: { en: "2. Flip every bit (0 ↔ 1)", nl: "2. Draai elk bit om (0 ↔ 1)" },
  stTwosBack1: { en: "1. Flip every bit (0 ↔ 1)", nl: "1. Draai elk bit om (0 ↔ 1)" },
  stTwosBack2: { en: "2. Add 1", nl: "2. Tel 1 op" },
  stTwosStep3: { en: "3. Add 1", nl: "3. Tel 1 op" },
  stTwosOverflow: { en: "{value} does not fit: with {bits} bits two's complement goes from {min} to {max}.", nl: "{value} past niet: met {bits} bits gaat two's complement van {min} tot {max}." },
  stDecodePositive: { en: "The first bit is 0, so the number is positive: read it as normal binary = {value}.", nl: "Het eerste bit is 0, dus het getal is positief: lees het als gewoon binair = {value}." },
  stDecodeNegative: { en: "The first bit is 1, so the number is negative. Flip all bits and add 1 to find how negative:", nl: "Het eerste bit is 1, dus het getal is negatief. Draai alle bits om en tel 1 op om te vinden hoe negatief:" },
  stDecodeResult: { en: "So the value is −{magnitude}.", nl: "De waarde is dus −{magnitude}." },
  stDecodeWeights: { en: "Or: the first bit counts negative ({weight}), the others positive:", nl: "Of: het eerste bit telt negatief ({weight}), de andere positief:" },
  stUtfRange: { en: "{cp} is between {min} and {max}, so UTF-8 uses {n} with this pattern:", nl: "{cp} ligt tussen {min} en {max}, dus UTF-8 gebruikt {n} met dit patroon:" },
  stOneByte: { en: "1 byte", nl: "1 byte" },
  stBytes: { en: "{n} bytes", nl: "{n} bytes" },
  stUtfBits: { en: "Write the code point in binary with {n} bits:", nl: "Schrijf het codepunt binair met {n} bits:" },
  stUtfFill: { en: "Fill the x's from left to right with these bits:", nl: "Vul de x'en van links naar rechts met deze bits:" },
  stHexToRgb: { en: "Split into three pairs (red, green, blue). Each pair is one byte: first digit × 16 + second digit.", nl: "Splits in drie paren (rood, groen, blauw). Elk paar is één byte: eerste cijfer × 16 + tweede cijfer." },
  stRgbToHex: { en: "Each channel is one byte (0–255) = two hex digits: divide by 16; the quotient is the first digit, the remainder the second.", nl: "Elk kanaal is één byte (0–255) = twee hexcijfers: deel door 16; het quotiënt is het eerste cijfer, de rest het tweede." },
  stRed: { en: "red", nl: "rood" },
  stGreen: { en: "green", nl: "groen" },
  stBlue: { en: "blue", nl: "blauw" },
  stAnswer: { en: "Answer", nl: "Antwoord" },
  stBetween: { en: "Result of this step", nl: "Uitkomst van deze stap" },
});

NB.steps = function (solution) {
  const N = NB.num;
  const code = (text) => NB.el("code", { text: String(text) });
  const num = (value, base) => NB.el("span", { class: "nb-num" }, String(value), NB.el("sub", { text: String(base) }));
  const answer = (value, base) => NB.el("p", { class: "nb-step-answer" }, NB.el("strong", { text: NB.t("stAnswer") + ": " }), base ? num(value, base) : code(String(value).replace(/^-/, "−")));
  const p = (key, vars) => NB.el("p", null, NB.rich(NB.t(key, vars))); // rich: 2^4 becomes 2⁴
  const minus = (v) => String(v).replace(/-/g, "−"); // a real minus sign, not a hyphen
  const table = (head, rows, cls) =>
    NB.el(
      "div",
      { class: "nb-scroll" },
      NB.el("table", { class: "nb-steps-table " + (cls || "") }, head ? NB.el("thead", null, NB.el("tr", null, head.map((h) => NB.el("th", { scope: "col", text: h })))) : null, NB.el("tbody", null, rows))
    );

  function places(s) {
    const cells = s.terms.map((t) => NB.el("tr", null, NB.el("td", { class: "nb-digit", text: t.ch }), NB.el("td", { text: String(t.power) }), NB.el("td", null, `${s.base}`, NB.el("sup", { text: String(t.power) }), ` = ${t.place}`), NB.el("td", { text: `${t.digit} × ${t.place} = ${t.value}` })));
    const sum = s.terms.filter((t) => t.value > 0n).map((t) => String(t.value)).join(" + ") || "0";
    return [p("stPlaces", { base: s.base }), table([NB.t("stDigit"), NB.t("stPosition"), NB.t("stPlace"), NB.t("stProduct")], cells), p("stSum", { sum, result: s.result }), answer(s.answer, 10)];
  }

  function division(s) {
    const rows = s.rows.map((r) => NB.el("tr", null, NB.el("td", { text: `${r.n} ÷ ${s.base}` }), NB.el("td", { text: `= ${r.q}` }), NB.el("td", { class: "nb-digit" }, `${NB.t("stRemainder")} ${r.r}`, s.base > 10 && r.r > 9n ? ` → ${r.digit}` : "")));
    return [p("stDivision", { base: s.base }), table([NB.t("stDivide", { base: s.base }), NB.t("stQuotient"), NB.t("stRemainder")], rows, "is-division"), p("stReadUp", { answer: s.answer }), answer(s.answer, s.base)];
  }

  function groups(s) {
    const intro = s.direction === "pack" ? p("stPack", { to: s.to, size: s.size }) : p("stUnpack", { from: s.from, size: s.size });
    const row = NB.el(
      "div",
      { class: "nb-groups" },
      s.groups.map((g) => {
        // Always read from top to bottom: bits ↓ digit when packing, digit ↓ bits when unpacking.
        const bits = NB.el("code", { class: "nb-group-bits", text: g.bits });
        const digit = NB.el("code", { class: "nb-group-digit", text: g.digit + (g.value > 9n ? ` (${g.value})` : "") });
        const arrow = NB.el("span", { class: "nb-group-arrow", text: "↓" });
        return NB.el("div", { class: "nb-group" }, s.direction === "pack" ? [bits, arrow, digit] : [digit, arrow, bits]);
      })
    );
    return [intro, row, p("stJoined", { answer: s.answer }), answer(s.answer, s.to)];
  }

  function column(s) {
    const width = s.width;
    const isAdd = s.op === "+";
    const marks = s.cols.map((c, i) => {
      const next = s.cols[i + 1];
      // The mark sits above the column that receives the carry, or that lends for a borrow.
      if (isAdd) return next && next.carryOut ? String(next.carryOut) : "";
      return next && next.borrowOut ? "−1" : "";
    });
    if (isAdd && s.cols[0].carryOut) marks.unshift(String(s.cols[0].carryOut));
    const pad = (list, n) => Array(Math.max(0, n - list.length)).fill("").concat(list);
    const resultDigits = s.answer.split("");
    const cols = Math.max(width, resultDigits.length);
    const line = (label, digits, cls) => NB.el("tr", { class: cls || null }, NB.el("th", { scope: "row", text: label }), pad(digits, cols).map((d) => NB.el("td", { text: d })));
    const grid = NB.el(
      "table",
      { class: "nb-column" },
      NB.el(
        "tbody",
        null,
        line(isAdd ? NB.t("stCarry") : NB.t("stBorrow"), pad(marks, cols), "is-carry"),
        line("", s.top),
        line(s.op, s.bottom, "is-bottom"),
        line("=", pad(resultDigits, cols), "is-result")
      )
    );
    const n = s.cols.length;
    const big = s.base !== 10;
    const explain = s.cols
      .map((c, i) => {
        const nr = n - i;
        if (isAdd) {
          const q = c.sum / BigInt(s.base);
          return NB.t("stAddCol", {
            n: nr,
            x: c.x,
            y: c.y,
            c: c.carryIn ? NB.t("stAddColIn", { c: c.carryIn }) : "",
            sum: String(c.sum) + (c.sum >= BigInt(s.base) ? NB.t("stAddBig", { sum: c.sum, q, base: s.base, digit: c.sum % BigInt(s.base) }) : ""),
            digit: c.digit,
            carry: c.carryOut ? NB.t("stAddColCarry", { carry: c.carryOut }) : "",
          });
        }
        const top = String(c.x - c.borrowIn).replace("-", "−");
        const diff = `${c.diff}` + (c.diff > 9n ? ` → ${c.digit}` : "");
        return NB.t("stSubCol", {
          n: nr,
          lent: c.borrowIn ? NB.t("stSubColIn", { x: c.x, top }) : "",
          rest: NB.t(c.borrowOut ? "stSubLend" : "stSubPlain", { top, y: c.y, base: s.base, diff }),
        });
      })
      .reverse();
    return [p("stColumns"), NB.el("div", { class: "nb-scroll" }, grid), NB.el("ol", { class: "nb-explain" }, explain.map((x) => NB.el("li", { text: x }))), big ? NB.el("p", { class: "nb-muted", text: NB.t("stInDecimal") }) : null, answer(s.answer, s.base)];
  }

  function multiply(s) {
    const aText = N.format(s.a, s.base);
    const bText = N.format(s.b, s.base);
    const cols = Math.max(s.answer.length, aText.length, bText.length) + 1;
    const cells = (text) => Array(cols - text.length).fill("").concat(text.split(""));
    const line = (label, text, cls) => NB.el("tr", { class: cls || null }, NB.el("th", { scope: "row", text: label }), cells(text).map((d) => NB.el("td", { text: d })));
    const rows = [line("", aText), line("×", bText, "is-bottom")];
    s.partials.forEach((part, i) => rows.push(line(NB.t("stRow", { digit: part.digit, shift: part.shift }), part.text.replace(/^0+(?=.)/, "") || "0", i === s.partials.length - 1 ? "is-bottom" : "is-partial")));
    rows.push(line("=", s.answer, "is-result"));
    return [p("stMultiply"), s.base === 2 ? p("stMulBinary") : null, NB.el("div", { class: "nb-scroll" }, NB.el("table", { class: "nb-column is-multiply" }, NB.el("tbody", null, rows))), answer(s.answer, s.base)];
  }

  function twos(s) {
    if (s.mode === "encode") {
      if (s.overflow) return [p("stTwosOverflow", { value: minus(s.value), bits: s.bits, min: minus(s.min), max: s.max })];
      if (s.positive) return [p("stTwosPositive", { value: s.value, bits: s.bits }), answer(s.answer)];
      const row = (label, bits) => NB.el("tr", null, NB.el("th", { scope: "row", text: label }), NB.el("td", null, code(bits)));
      return [
        table(null, [row(NB.t("stTwosStep1", { abs: -s.value, bits: s.bits }), s.magnitude), row(NB.t("stTwosStep2"), s.inverted), row(NB.t("stTwosStep3"), s.answer)], "is-twos"),
        answer(s.answer),
      ];
    }
    const weights = NB.el("p", { class: "nb-mono nb-small" }, s.weights.filter((w) => w.bit === "1").map((w) => String(w.weight)).join(" + ").replace(/\+ -/g, "− ").replace(/^-/, "−") + ` = ${minus(s.value)}`);
    if (!s.negative) return [p("stDecodePositive", { value: s.value }), answer(s.answer)];
    const row = (label, bits) => NB.el("tr", null, NB.el("th", { scope: "row", text: label }), NB.el("td", null, code(bits)));
    return [
      p("stDecodeNegative"),
      table(null, [row(NB.t("stTwosBack1"), s.inverted), row(NB.t("stTwosBack2"), N.format(s.magnitude, 2, { width: s.bits }) + ` = ${s.magnitude}`)], "is-twos"),
      p("stDecodeResult", { magnitude: s.magnitude }),
      p("stDecodeWeights", { weight: minus(s.weights[0].weight) }),
      weights,
      answer(s.answer),
    ];
  }

  const UTF8_MIN = { 1: 0, 2: 0x80, 3: 0x800, 4: 0x10000 }; // first code point of each row of the UTF-8 table

  function utf8(s) {
    const range = s.range;
    const bytes = NB.el(
      "div",
      { class: "nb-utf8" },
      s.bytes.map((b) => NB.el("div", { class: "nb-utf8-byte" }, NB.el("code", { class: "nb-utf8-pattern", text: b.pattern }), NB.el("code", null, NB.el("span", { class: "nb-prefix", text: b.prefix }), NB.el("span", { class: "nb-payload", text: b.payload })), NB.el("code", { class: "nb-utf8-hex", text: b.hex })))
    );
    return [
      p("stUtfRange", { cp: N.hexCode(s.codePoint), min: N.hexCode(UTF8_MIN[range.bytes]), max: N.hexCode(range.max), n: range.bytes === 1 ? NB.t("stOneByte") : NB.t("stBytes", { n: range.bytes }) }),
      p("stUtfBits", { n: range.payload }),
      NB.el("p", null, code(s.bitsText)),
      p("stUtfFill"),
      bytes,
      answer(s.answer),
    ];
  }

  function colour(s) {
    const names = [NB.t("stRed"), NB.t("stGreen"), NB.t("stBlue")];
    const rows = s.channels.map((c, i) =>
      NB.el(
        "tr",
        null,
        NB.el("th", { scope: "row", text: names[i] }),
        s.mode === "hexToRgb"
          ? NB.el("td", { text: `${c.pair} → ${c.high} × 16 + ${c.low} = ${c.value}` })
          : NB.el("td", { text: `${c.value} ÷ 16 = ${c.high} ${NB.t("stRemainder")} ${c.low} → ${N.digitChar(c.high)}${N.digitChar(c.low)}` })
      )
    );
    const swatch = NB.el("span", { class: "nb-swatch", attrs: { "aria-hidden": "true" } });
    swatch.style.background = s.hex;
    return [p(s.mode === "hexToRgb" ? "stHexToRgb" : "stRgbToHex"), table(null, rows, "is-colour"), NB.el("p", { class: "nb-step-answer" }, swatch, NB.el("strong", { text: NB.t("stAnswer") + ": " }), code(s.mode === "hexToRgb" ? `rgb(${s.answer})` : s.answer))];
  }

  function one(s) {
    switch (s.kind) {
      case "places": return places(s);
      case "division": return division(s);
      case "groups": return groups(s);
      case "column": return column(s);
      case "multiply": return multiply(s);
      case "twos": return twos(s);
      case "utf8": return utf8(s);
      case "colour": return colour(s);
      default: return [];
    }
  }

  // A conversion (convert()) has one or two parts.
  if (solution.parts) {
    if (!solution.parts.length) return NB.el("div", { class: "nb-steps" }, p("stSame"));
    if (solution.parts.length === 1) return NB.el("div", { class: "nb-steps" }, one(solution.parts[0]));
    return NB.el(
      "div",
      { class: "nb-steps" },
      solution.parts.map((part, i) => {
        const from = part.kind === "places" || part.direction === "unpack" ? part.from || part.base : part.from || 10;
        const to = part.kind === "division" ? part.base : part.kind === "places" ? 10 : part.to;
        const node = NB.el("section", { class: "nb-step-part" }, NB.el("h4", { text: NB.t("stVia", { n: i + 1, from: part.kind === "places" ? part.base : from, to }) }), one(part));
        // Only the last step gives the answer; the step before it gives an in-between result.
        const label = i < solution.parts.length - 1 && node.querySelector(".nb-step-answer strong");
        if (label) label.textContent = NB.t("stBetween") + ": ";
        return node;
      })
    );
  }
  return NB.el("div", { class: "nb-steps" }, one(solution));
};
