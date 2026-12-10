/*
 * exercises.js: makes practice exercises, checks answers and provides the worked solution.
 * Used by the practice page (#/practice) and by the small exercise blocks inside the topics.
 *
 *   NB.exercises.TYPES                         every kind of exercise, with its group and label
 *   NB.exercises.make(type, rng, level, opts)  → { type, prompt, answer, check(input), solution(), hint }
 *     level: 1 (easy), 2 (medium), 3 (hard)
 *     opts for "convert": { from, to } bases (2–36) or "any" / "common" (2, 8, 10, 16)
 *     opts for "add"/"sub"/"mul": { base }
 *     opts for "bits": { kinds: ["values", "max", "min", "bytes", "kib", "hexDigits"] }
 *   NB.exercises.set({ types, level, count, seed, options }) → a list of exercises
 *     The same seed and settings always give the same exercises (so a teacher can share a set).
 *
 * prompt is text with the markup of NB.rich (10110_2 shows as 10110₂).
 */
window.NB = window.NB || {};

NB.addText({
  exConvert: { en: "Convert {n} to base {to}.", nl: "Reken {n} om naar grondtal {to}." },
  exAdd: { en: "Calculate in base {base}: {a} + {b}", nl: "Reken uit in grondtal {base}: {a} + {b}" },
  exSub: { en: "Calculate in base {base}: {a} − {b}", nl: "Reken uit in grondtal {base}: {a} − {b}" },
  exMul: { en: "Calculate in base {base}: {a} × {b}", nl: "Reken uit in grondtal {base}: {a} × {b}" },
  exTwosEncode: { en: "Write {value} in two's complement with {bits} bits.", nl: "Schrijf {value} in two's complement met {bits} bits." },
  exTwosDecode: { en: "`{bits}` is a two's complement number with {n} bits. What is its value in decimal?", nl: "`{bits}` is een two's-complementgetal met {n} bits. Wat is de waarde in het decimaal?" },
  exBitsValues: { en: "How many different values can you store in {n} bits?", nl: "Hoeveel verschillende waarden kun je opslaan in {n} bits?" },
  exBitsMax: { en: "What is the largest unsigned number you can store in {n} bits (in decimal)?", nl: "Wat is het grootste getal zonder teken dat je kunt opslaan in {n} bits (in het decimaal)?" },
  exBitsMin: { en: "What is the smallest (most negative) number in {n}-bit two's complement?", nl: "Wat is het kleinste (meest negatieve) getal in {n}-bits two's complement?" },
  exBitsBytes: { en: "How many bits are there in {n} bytes?", nl: "Hoeveel bits zitten er in {n} bytes?" },
  exBitsKib: { en: "How many bytes are there in {n} KiB (kibibyte)?", nl: "Hoeveel bytes zitten er in {n} KiB (kibibyte)?" },
  exBitsHexDigits: { en: "How many hex digits do you need to write {n} bits?", nl: "Hoeveel hexcijfers heb je nodig om {n} bits te schrijven?" },
  exHexToRgb: { en: "Colour `{hex}`: what are its red, green and blue values (0–255)? Answer like `255, 128, 0`.", nl: "Kleur `{hex}`: wat zijn de waarden voor rood, groen en blauw (0–255)? Antwoord zoals `255, 128, 0`." },
  exRgbToHex: { en: "Write `rgb({r}, {g}, {b})` as a hex colour code (like `#FF8000`).", nl: "Schrijf `rgb({r}, {g}, {b})` als hexkleurcode (zoals `#FF8000`)." },
  exChannel: { en: "In `{hex}`, how much {channel} is there (0–255)?", nl: "Hoeveel {channel} zit er in `{hex}` (0–255)?" },
  exCharToCode: { en: "What is the ASCII code of `{ch}` in {base}?", nl: "Wat is de ASCII-code van `{ch}` in het {base}?" },
  exCodeToChar: { en: "Which character has ASCII code {code}?", nl: "Welk teken heeft ASCII-code {code}?" },
  exUtf8Bytes: { en: "Character `{ch}` has code point {cp}. Write its UTF-8 bytes in hex (like `C3 A9`).", nl: "Teken `{ch}` heeft codepunt {cp}. Schrijf de UTF-8-bytes in hex (zoals `C3 A9`)." },
  exUtf8Count: { en: "How many bytes does UTF-8 need for `{ch}` ({cp})?", nl: "Hoeveel bytes heeft UTF-8 nodig voor `{ch}` ({cp})?" },
  decimalName: { en: "decimal", nl: "decimaal" },
  hexName: { en: "hexadecimal", nl: "hexadecimaal" },
  binaryName: { en: "binary", nl: "binair" },
  hintBase: { en: "Write your answer in base {base}. Prefixes like 0x or 0b and spaces are fine.", nl: "Schrijf je antwoord in grondtal {base}. Voorvoegsels zoals 0x of 0b en spaties mogen." },
  hintBits: { en: "Write exactly {bits} bits.", nl: "Schrijf precies {bits} bits." },
  hintDecimal: { en: "Answer in decimal.", nl: "Antwoord in het decimaal." },
  hintBitsValues: { en: "Every extra bit doubles the number of possibilities.", nl: "Elk extra bit verdubbelt het aantal mogelijkheden." },
  hintAscii: { en: "Convert the code to decimal first, then look it up: A = 65, a = 97, 0 = 48.", nl: "Reken de code eerst om naar decimaal en zoek hem dan op: A = 65, a = 97, 0 = 48." },
  hintBitsMin: { en: "In two's complement the first bit counts negative, and the other bits positive.", nl: "In two's complement telt het eerste bit negatief, en de andere bits positief." },
  hintKib: { en: "1 KiB = 1024 bytes (1 kB = 1000 bytes).", nl: "1 KiB = 1024 bytes (1 kB = 1000 bytes)." },
  hintHexDigits: { en: "One hex digit holds exactly 4 bits.", nl: "Eén hexcijfer bevat precies 4 bits." },
  solBitsValues: { en: "{n} bits: 2 × 2 × … × 2 ({n} times) = 2^{n} = {answer}.", nl: "{n} bits: 2 × 2 × … × 2 ({n} keer) = 2^{n} = {answer}." },
  solBitsMax: { en: "2^{n} values, starting at 0, so the largest is 2^{n} − 1 = {answer} (all {n} bits are 1).", nl: "2^{n} waarden, beginnend bij 0, dus de grootste is 2^{n} − 1 = {answer} (alle {n} bits zijn 1)." },
  solBitsMin: { en: "The first bit counts −2^{m}; with only that bit on you get −2^{m} = {answer}.", nl: "Het eerste bit telt −2^{m}; met alleen dat bit aan krijg je −2^{m} = {answer}." },
  solBitsBytes: { en: "1 byte = 8 bits, so {n} × 8 = {answer}.", nl: "1 byte = 8 bits, dus {n} × 8 = {answer}." },
  solBitsKib: { en: "1 KiB = 2^10 = 1024 bytes, so {n} × 1024 = {answer}.", nl: "1 KiB = 2^10 = 1024 bytes, dus {n} × 1024 = {answer}." },
  solBitsHexDigits: { en: "4 bits per hex digit: {n} ÷ 4 = {answer}.", nl: "4 bits per hexcijfer: {n} ÷ 4 = {answer}." },
  solCharToCode: { en: "Look up `{ch}` in the ASCII table: {dec} in decimal = {hex} in hex = {bin} in binary.", nl: "Zoek `{ch}` op in de ASCII-tabel: {dec} decimaal = {hex} hex = {bin} binair." },
  solCodeToCharDec: { en: "In the ASCII table, {dec} is `{ch}`.", nl: "In de ASCII-tabel is {dec} het teken `{ch}`." },
  solCodeToChar: { en: "{code} is {dec} in decimal; in the ASCII table that is `{ch}`.", nl: "{code} is {dec} decimaal; in de ASCII-tabel is dat `{ch}`." },
  solUtf8Count: { en: "{cp} is at most {max}, so UTF-8 uses {n}. The rule: up to U+007F 1 byte, up to U+07FF 2 bytes, up to U+FFFF 3 bytes, above that 4 bytes.", nl: "{cp} is hoogstens {max}, dus UTF-8 gebruikt {n}. De regel: tot en met U+007F 1 byte, tot en met U+07FF 2 bytes, tot en met U+FFFF 3 bytes, daarboven 4 bytes." },
});

(function () {
  const N = NB.num;
  const COMMON = [2, 8, 10, 16];
  const big = (v) => BigInt(v);
  const numText = (value, base) => (base === 10 ? String(value) : `${N.format(value, base)}_${base}`);
  const baseName = (b) => (b === 10 ? NB.t("decimalName") : b === 16 ? NB.t("hexName") : b === 2 ? NB.t("binaryName") : String(b));

  /* A random number for the level: easy 4–8 bits, medium 8–12, hard 12–20 (whatever the base). */
  function randomValue(rng, base, level) {
    const range = { 1: [4, 8], 2: [8, 12], 3: [12, 20] }[level];
    const bits = rng.int(range[0], range[1]);
    const min = 2 ** (bits - 1);
    return big(min + Math.floor(rng() * min));
  }

  function pickBases(rng, opts) {
    const choose = (b) => (b === "any" ? rng.int(2, 36) : b === "common" ? rng.pick(COMMON) : b === "rare" ? rng.pick([3, 4, 5, 6, 7, 9, 12, 20]) : Number(b));
    let from = choose(opts.from || "common");
    let to = choose(opts.to || "common");
    // The two bases must differ: choose again on the side that is not fixed to one base.
    const fixedTo = !["any", "common", "rare", undefined].includes(opts.to);
    let guard = 0;
    while (from === to && guard++ < 20) {
      if (fixedTo) from = choose(opts.from || "common");
      else to = choose(opts.to || "common");
    }
    if (from === to) fixedTo ? (from = to === 10 ? 2 : 10) : (to = from === 10 ? 2 : 10);
    return [from, to];
  }

  const baseHint = (base) => (base === 10 ? NB.t("hintDecimal") : NB.t("hintBase", { base }));
  const baseCheck = (value, base) => (input) => N.parse(input, base) === value;

  const TYPES = {
    convert: {
      group: "conversions",
      make(rng, level, opts) {
        const [from, to] = pickBases(rng, opts || {});
        let value = randomValue(rng, from === 10 ? to : from, level);
        // at least two digits in both bases, so that there is something to convert
        const least = BigInt(Math.max(from, to));
        if (value < least) value += least;
        const text = N.format(value, from);
        return {
          prompt: NB.t("exConvert", { n: numText(value, from), to }),
          answer: N.format(value, to),
          answerBase: to,
          check: baseCheck(value, to),
          hint: baseHint(to),
          solution: () => N.convert(text, from, to),
        };
      },
    },
    add: {
      group: "arithmetic",
      make(rng, level, opts) {
        const base = opts && opts.base && opts.base !== "common" ? Number(opts.base) : rng.pick([2, 2, 8, 16]);
        const a = randomValue(rng, base, level);
        const b = randomValue(rng, base, level);
        return { prompt: NB.t("exAdd", { base, a: numText(a, base), b: numText(b, base) }), answer: N.format(a + b, base), answerBase: base, check: baseCheck(a + b, base), hint: NB.t("hintBase", { base }), solution: () => N.add(a, b, base) };
      },
    },
    sub: {
      group: "arithmetic",
      make(rng, level, opts) {
        const base = opts && opts.base && opts.base !== "common" ? Number(opts.base) : rng.pick([2, 2, 8, 16]);
        let a = randomValue(rng, base, level);
        let b = randomValue(rng, base, level);
        if (a < b) [a, b] = [b, a];
        if (a === b) a += 1n;
        return { prompt: NB.t("exSub", { base, a: numText(a, base), b: numText(b, base) }), answer: N.format(a - b, base), answerBase: base, check: baseCheck(a - b, base), hint: NB.t("hintBase", { base }), solution: () => N.sub(a, b, base) };
      },
    },
    mul: {
      group: "arithmetic",
      make(rng, level, opts) {
        const base = opts && opts.base && opts.base !== "common" ? Number(opts.base) : rng.pick([2, 2, 16]);
        const a = randomValue(rng, base, Math.max(1, level - 1));
        const b = big(rng.int(2, base === 2 ? [7, 15, 31][level - 1] : [base - 1, base * 2, base * 4][level - 1]));
        return { prompt: NB.t("exMul", { base, a: numText(a, base), b: numText(b, base) }), answer: N.format(a * b, base), answerBase: base, check: baseCheck(a * b, base), hint: NB.t("hintBase", { base }), solution: () => N.mul(a, b, base) };
      },
    },
    twosEncode: {
      group: "signed",
      make(rng, level) {
        const bits = [4, 8, 16][level - 1];
        const limit = 2 ** (bits - 1);
        let value = rng.int(-limit, limit - 1);
        if (rng() < 0.75 && value > 0) value = -value; // mostly negative numbers: those are the interesting ones
        const s = N.twosEncode(value, bits);
        return {
          prompt: NB.t("exTwosEncode", { value: String(value).replace("-", "−"), bits }),
          answer: s.answer,
          check: (input) => N.clean(input) === s.answer,
          hint: NB.t("hintBits", { bits }),
          solution: () => s,
        };
      },
    },
    twosDecode: {
      group: "signed",
      make(rng, level) {
        const bits = [4, 8, 16][level - 1];
        let value = rng.int(-(2 ** (bits - 1)), 2 ** (bits - 1) - 1);
        if (rng() < 0.75 && value > 0) value = -value;
        const text = N.twosEncode(value, bits).answer;
        return { prompt: NB.t("exTwosDecode", { bits: text, n: bits }), answer: String(value), check: (input) => N.parse(input, 10) === big(value), hint: NB.t("hintDecimal"), solution: () => N.twosDecode(text) };
      },
    },
    bits: {
      group: "bits",
      make(rng, level, opts) {
        // opts.kinds limits the questions (the bits topic comes before two's complement, so it leaves out "min")
        const kind = rng.pick((opts && opts.kinds) || ["values", "max", "min", "bytes", "kib", "hexDigits"]);
        const n = { values: rng.int(2, [8, 16, 32][level - 1]), max: rng.pick([4, 8, 10, 12, 16, 24, 32].slice(0, 3 + level * 1)), min: rng.pick([4, 8, 16, 32].slice(0, level + 1)), bytes: rng.int(2, [8, 64, 1024][level - 1]), kib: rng.int(1, [4, 16, 64][level - 1]), hexDigits: 4 * rng.int(1, [4, 8, 16][level - 1]) }[kind];
        const answers = { values: () => 2n ** big(n), max: () => 2n ** big(n) - 1n, min: () => -(2n ** big(n - 1)), bytes: () => big(n * 8), kib: () => big(n * 1024), hexDigits: () => big(n / 4) };
        const answer = answers[kind]();
        const key = { values: "BitsValues", max: "BitsMax", min: "BitsMin", bytes: "BitsBytes", kib: "BitsKib", hexDigits: "BitsHexDigits" }[kind];
        const hints = { values: "hintBitsValues", max: "hintBitsValues", min: "hintBitsMin", bytes: "hintDecimal", kib: "hintKib", hexDigits: "hintHexDigits" };
        return {
          prompt: NB.t("ex" + key, { n }),
          answer: String(answer),
          check: (input) => N.parse(String(input).replace(/[.,](?=\d{3}\b)/g, ""), 10) === answer,
          hint: NB.t(hints[kind]),
          solution: () => NB.el("p", null, NB.rich(NB.t("sol" + key, { n, m: n - 1, answer: String(answer).replace(/^-/, "−") }))),
        };
      },
    },
    hexToRgb: {
      group: "colours",
      make(rng, level) {
        const rgb = [0, 1, 2].map(() => (level === 1 ? rng.pick([0, 0x33, 0x66, 0x80, 0x99, 0xcc, 0xff]) : rng.int(0, 255)));
        const hex = N.rgbToHex(rgb).answer;
        return {
          prompt: NB.t("exHexToRgb", { hex }),
          answer: rgb.join(", "),
          check: (input) => {
            const parts = (String(input).match(/\d+/g) || []).map(Number);
            return parts.length === 3 && parts.every((v, i) => v === rgb[i]);
          },
          hint: NB.t("hintDecimal"),
          solution: () => N.hexToRgb(hex),
          colour: hex,
        };
      },
    },
    rgbToHex: {
      group: "colours",
      make(rng, level) {
        const rgb = [0, 1, 2].map(() => (level === 1 ? rng.pick([0, 17, 51, 128, 204, 255]) : rng.int(0, 255)));
        const s = N.rgbToHex(rgb);
        return {
          prompt: NB.t("exRgbToHex", { r: rgb[0], g: rgb[1], b: rgb[2] }),
          answer: s.answer,
          check: (input) => {
            let c = N.clean(input);
            if (c.length === 3) c = [...c].map((x) => x + x).join("");
            return "#" + c === s.answer;
          },
          hint: NB.t("hintBase", { base: 16 }),
          solution: () => s,
          colour: s.answer,
        };
      },
    },
    asciiCode: {
      group: "text",
      make(rng, level) {
        let pickCode = level === 1 ? rng.pick([rng.int(65, 90), rng.int(97, 122), rng.int(48, 57)]) : rng.int(33, 126);
        if (pickCode === 96) pickCode = 64; // a backtick would end the `code` markup of the prompt
        const ch = String.fromCharCode(pickCode);
        const code = ch.charCodeAt(0);
        const toChar = rng() < 0.4;
        if (toChar) {
          const base = level === 1 ? 10 : rng.pick([10, 16, 2]);
          return {
            prompt: NB.t("exCodeToChar", { code: numText(code, base) }),
            answer: ch,
            check: (input) => String(input).trim() === ch,
            hint: NB.t("hintAscii"),
            solution: () => NB.el("p", null, NB.rich(NB.t(base === 10 ? "solCodeToCharDec" : "solCodeToChar", { code: numText(code, base), dec: code, ch }))),
          };
        }
        const base = level === 1 ? 10 : rng.pick([10, 16, 2]);
        return {
          prompt: NB.t("exCharToCode", { ch, base: baseName(base) }),
          answer: N.format(code, base),
          answerBase: base,
          check: baseCheck(big(code), base),
          hint: baseHint(base),
          solution: () => NB.el("p", null, NB.rich(NB.t("solCharToCode", { ch, dec: code, hex: N.format(code, 16), bin: N.format(code, 2, { width: 8 }) }))),
        };
      },
    },
    utf8: {
      group: "text",
      make(rng, level) {
        const pools = [
          ["A", "z", "7", "é", "ü", "ß", "ñ", "ø"],
          ["é", "ë", "ç", "Ω", "π", "Ж", "€", "→"],
          ["€", "✓", "♥", "你", "日", "😀", "🚀", "𝄞"],
        ];
        const ch = rng.pick(pools[level - 1]);
        const cp = ch.codePointAt(0);
        const s = N.utf8(cp);
        if (rng() < 0.3) {
          return {
            prompt: NB.t("exUtf8Count", { ch, cp: N.hexCode(cp) }),
            answer: String(s.range.bytes),
            check: (input) => N.parse(input, 10) === big(s.range.bytes),
            hint: NB.t("hintDecimal"),
            solution: () => NB.el("p", null, NB.t("solUtf8Count", { cp: N.hexCode(cp), max: N.hexCode(s.range.max), n: s.range.bytes === 1 ? NB.t("stOneByte") : NB.t("stBytes", { n: s.range.bytes }) })),
          };
        }
        return { prompt: NB.t("exUtf8Bytes", { ch, cp: N.hexCode(cp) }), answer: s.answer, check: (input) => N.clean(input) === s.answer.replace(/ /g, ""), hint: NB.t("hintBase", { base: 16 }), solution: () => s };
      },
    },
  };

  function make(type, rng, level, opts) {
    const exercise = TYPES[type].make(rng, level || 1, opts || {});
    exercise.type = type;
    return exercise;
  }

  function set({ types, level, count, seed, options }) {
    const rng = NB.rng(seed);
    const list = [];
    for (let i = 0; i < count; i++) {
      const type = types[i % types.length];
      list.push(make(type, rng, level, (options || {})[type]));
    }
    // Shuffle so that the types are mixed, but keep it the same for the same seed.
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  NB.exercises = { TYPES, make, set };
})();
