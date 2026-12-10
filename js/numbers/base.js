/*
 * base.js: the maths of number systems, without any page. Every function that solves something
 * returns the answer AND the steps, as plain data; widgets/steps.js draws the steps.
 * Numbers are BigInt, so long binary numbers stay exact.
 *
 *   NB.num.parse("1011", 2) → 11n            (null if a digit does not fit the base)
 *   NB.num.format(11n, 2, { width: 8, group: 4 }) → "0000 1011"
 *   NB.num.clean(" 0x1F ") → "1F"            what a student typed, without prefix, spaces, _
 *
 *   NB.num.toDecimal(text, base)    → { result, kind: "places", terms }          place values
 *   NB.num.fromDecimal(value, base) → { result, kind: "division", rows }         repeated division
 *   NB.num.regroup(text, from, to)  → { result, kind: "groups", groups }         2 ↔ 4, 8, 16, 32
 *   NB.num.convert(text, from, to)  → { result, parts: [solution, ...] }         picks the method
 *   NB.num.add / sub / mul(a, b, base)  → { result, kind: "column", ... }        written arithmetic
 *   NB.num.twosEncode(value, bits) / twosDecode(bits) → { result, kind: "twos", ... }
 *   NB.num.utf8(codePoint) → { result, kind: "utf8", ... };  NB.num.utf16(codePoint)
 *   NB.num.hexToRgb("#1E90FF") / rgbToHex([30, 144, 255]) → { result, kind: "colour", ... }
 */
window.NB = window.NB || {};

(function () {
  const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const big = (v) => BigInt(v);
  const digitValue = (ch) => DIGITS.indexOf(ch.toUpperCase());
  const digitChar = (v) => DIGITS[Number(v)];

  /* What a student typed, tidied: no prefix (0x, 0b, 0o, #), no spaces or underscores, capitals. */
  function clean(text) {
    let s = String(text == null ? "" : text).trim().replace(/[\s_]/g, "").toUpperCase();
    let negative = false;
    if (s.startsWith("-") || s.startsWith("−")) { // a hyphen or a real minus sign
      negative = true;
      s = s.slice(1);
    }
    s = s.replace(/^(0X|0B|0O|#)/, "");
    s = s.replace(/[₀-₉]+$/, ""); // a subscript base typed after the number
    return (negative ? "-" : "") + s;
  }

  function parse(text, base) {
    let s = clean(text);
    let negative = false;
    if (s.startsWith("-") || s.startsWith("−")) { // a hyphen or a real minus sign
      negative = true;
      s = s.slice(1);
    }
    if (!s) return null;
    let value = 0n;
    for (const ch of s) {
      const d = digitValue(ch);
      if (d < 0 || d >= base) return null;
      value = value * big(base) + big(d);
    }
    return negative ? -value : value;
  }

  function format(value, base, options) {
    const o = options || {};
    let v = big(value);
    const negative = v < 0n;
    if (negative) v = -v;
    let s = v.toString(base).toUpperCase();
    if (o.width && s.length < o.width) s = s.padStart(o.width, "0");
    if (o.group) s = s.replace(new RegExp(`\\B(?=(.{${o.group}})+$)`, "g"), " ");
    return (negative ? "-" : "") + s;
  }

  /* ------------------------------------------------------------ conversions */

  /* base → decimal: every digit × base^position, then add up. */
  function toDecimal(text, base) {
    const s = clean(text).replace(/^-/, "");
    const terms = [...s].map((ch, i) => {
      const power = s.length - 1 - i;
      const digit = big(digitValue(ch));
      const place = big(base) ** big(power);
      return { ch, digit, power, place, value: digit * place };
    });
    const result = terms.reduce((sum, t) => sum + t.value, 0n);
    return { kind: "places", base, text: s, terms, result, answer: result.toString() };
  }

  /* decimal → base: divide by the base again and again; the remainders, read from the bottom up. */
  function fromDecimal(value, base) {
    let n = big(value);
    const rows = [];
    if (n === 0n) rows.push({ n: 0n, q: 0n, r: 0n, digit: "0" });
    while (n > 0n) {
      const q = n / big(base);
      const r = n % big(base);
      rows.push({ n, q, r, digit: digitChar(r) });
      n = q;
    }
    const answer = format(big(value), base);
    return { kind: "division", base, value: big(value), rows, result: big(value), answer };
  }

  /* Bases that are powers of each other (2 and 16: 16 = 2⁴) convert digit group by digit group. */
  const POWERS = { 4: 2, 8: 3, 16: 4, 32: 5 };
  function related(a, b) {
    if (a === 2 && POWERS[b]) return POWERS[b];
    if (b === 2 && POWERS[a]) return POWERS[a];
    return 0;
  }
  function regroup(text, from, to) {
    const s = clean(text).replace(/^-/, "");
    if (from === 2) {
      const size = POWERS[to];
      const padded = s.padStart(Math.ceil(s.length / size) * size, "0");
      const groups = [];
      for (let i = 0; i < padded.length; i += size) {
        const bits = padded.slice(i, i + size);
        groups.push({ bits, digit: digitChar(parse(bits, 2)), value: parse(bits, 2) });
      }
      const answer = groups.map((g) => g.digit).join("").replace(/^0+(?=.)/, "");
      return { kind: "groups", from, to, size, direction: "pack", groups, result: parse(s, 2), answer };
    }
    const size = POWERS[from];
    const groups = [...s].map((ch) => ({ digit: ch, value: big(digitValue(ch)), bits: format(big(digitValue(ch)), 2, { width: size }) }));
    const answer = groups.map((g) => g.bits).join("").replace(/^0+(?=.)/, "");
    return { kind: "groups", from, to, size, direction: "unpack", groups, result: parse(s, from), answer };
  }

  /* Any base to any base: choose the shortest written method. */
  function convert(text, from, to) {
    const value = parse(text, from);
    if (value == null) return null;
    let parts;
    if (from === to) parts = [];
    else if (to === 10) parts = [toDecimal(text, from)];
    else if (from === 10) parts = [fromDecimal(value, to)];
    else if (related(from, to)) parts = [regroup(text, from, to)];
    else if (POWERS[from] && POWERS[to]) parts = [regroup(text, from, 2), regroup(format(value, 2), 2, to)]; // e.g. 8 → 2 → 16
    else parts = [toDecimal(text, from), fromDecimal(value, to)];
    return { from, to, value, parts, answer: format(value, to) };
  }

  /* ------------------------------------------------------------ written arithmetic */

  function digitsOf(value, base, width) {
    return format(value, base, { width }).split("");
  }

  function add(a, b, base) {
    const A = big(a);
    const B = big(b);
    const result = A + B;
    const width = format(result, base).length;
    const top = digitsOf(A, base, width);
    const bottom = digitsOf(B, base, width);
    const cols = [];
    let carry = 0n;
    for (let i = width - 1; i >= 0; i--) {
      const x = big(digitValue(top[i]));
      const y = big(digitValue(bottom[i]));
      const sum = x + y + carry;
      cols.unshift({ x, y, carryIn: carry, sum, digit: digitChar(sum % big(base)), carryOut: sum / big(base) });
      carry = sum / big(base);
    }
    return { kind: "column", op: "+", base, a: A, b: B, width, top, bottom, cols, result, answer: format(result, base) };
  }

  function sub(a, b, base) {
    const A = big(a);
    const B = big(b);
    const result = A - B; // the generator makes sure a ≥ b
    const width = format(A, base).length;
    const top = digitsOf(A, base, width);
    const bottom = digitsOf(B, base, width);
    const cols = [];
    let borrow = 0n;
    for (let i = width - 1; i >= 0; i--) {
      let x = big(digitValue(top[i])) - borrow;
      const y = big(digitValue(bottom[i]));
      const borrowIn = borrow;
      let borrowOut = 0n;
      if (x < y) {
        x += big(base);
        borrowOut = 1n;
      }
      cols.unshift({ x: big(digitValue(top[i])), y, borrowIn, borrowOut, digit: digitChar(x - y), diff: x - y, used: x });
      borrow = borrowOut;
    }
    return { kind: "column", op: "−", base, a: A, b: B, width, top, bottom, cols, result, answer: format(result, base) };
  }

  /* Long multiplication: one partial product per digit of b, shifted; then add them up. */
  function mul(a, b, base) {
    const A = big(a);
    const B = big(b);
    const bText = format(B, base);
    const partials = [...bText].reverse().map((ch, shift) => {
      const d = big(digitValue(ch));
      const value = A * d * big(base) ** big(shift);
      return { digit: ch, shift, value, text: format(A * d, base) + "0".repeat(shift) };
    });
    const result = A * B;
    return { kind: "multiply", base, a: A, b: B, partials, result, answer: format(result, base) };
  }

  /* ------------------------------------------------------------ two's complement */

  function twosEncode(value, bits) {
    const v = big(value);
    const n = big(bits);
    const min = -(2n ** (n - 1n));
    const max = 2n ** (n - 1n) - 1n;
    if (v < min || v > max) return { kind: "twos", mode: "encode", value: v, bits, overflow: true, min, max };
    if (v >= 0n) {
      const answer = format(v, 2, { width: bits });
      return { kind: "twos", mode: "encode", value: v, bits, positive: true, magnitude: answer, answer, result: v };
    }
    const magnitude = format(-v, 2, { width: bits });
    const inverted = [...magnitude].map((c) => (c === "0" ? "1" : "0")).join("");
    const answer = format((parse(inverted, 2) + 1n) % 2n ** n, 2, { width: bits });
    return { kind: "twos", mode: "encode", value: v, bits, positive: false, magnitude, inverted, answer, result: v, min, max };
  }

  function twosDecode(text) {
    const s = clean(text);
    const bits = s.length;
    const unsigned = parse(s, 2);
    const negative = s[0] === "1";
    const value = negative ? unsigned - 2n ** big(bits) : unsigned;
    let inverted = null;
    let magnitude = null;
    if (negative) {
      inverted = [...s].map((c) => (c === "0" ? "1" : "0")).join("");
      magnitude = parse(inverted, 2) + 1n;
    }
    const weights = [...s].map((c, i) => ({ bit: c, weight: (i === 0 ? -1n : 1n) * 2n ** big(bits - 1 - i) }));
    return { kind: "twos", mode: "decode", text: s, bits, unsigned, negative, inverted, magnitude, weights, value, result: value, answer: value.toString() };
  }

  /* ------------------------------------------------------------ text: UTF-8 and UTF-16 */

  const UTF8_RANGES = [
    { max: 0x7f, bytes: 1, payload: 7, pattern: ["0xxxxxxx"] },
    { max: 0x7ff, bytes: 2, payload: 11, pattern: ["110xxxxx", "10xxxxxx"] },
    { max: 0xffff, bytes: 3, payload: 16, pattern: ["1110xxxx", "10xxxxxx", "10xxxxxx"] },
    { max: 0x10ffff, bytes: 4, payload: 21, pattern: ["11110xxx", "10xxxxxx", "10xxxxxx", "10xxxxxx"] },
  ];

  function utf8(codePoint) {
    const cp = Number(codePoint);
    const range = UTF8_RANGES.find((r) => cp <= r.max);
    const bitsText = cp.toString(2).padStart(range.payload, "0");
    let pos = 0;
    const bytes = range.pattern.map((pattern) => {
      const free = pattern.split("x").length - 1;
      const payload = bitsText.slice(pos, pos + free);
      pos += free;
      const binary = pattern.replace(/x+/, payload);
      return { pattern, prefix: pattern.replace(/x+$/, ""), payload, binary, hex: parseInt(binary, 2).toString(16).toUpperCase().padStart(2, "0") };
    });
    return { kind: "utf8", codePoint: cp, range, bitsText, bytes, answer: bytes.map((b) => b.hex).join(" "), result: cp };
  }

  function utf16(codePoint) {
    const cp = Number(codePoint);
    if (cp < 0x10000) return { kind: "utf16", codePoint: cp, units: [cp.toString(16).toUpperCase().padStart(4, "0")], surrogate: false };
    const v = cp - 0x10000;
    const high = 0xd800 + (v >> 10);
    const low = 0xdc00 + (v & 0x3ff);
    return { kind: "utf16", codePoint: cp, v, units: [high, low].map((u) => u.toString(16).toUpperCase()), surrogate: true };
  }

  const hexCode = (cp) => "U+" + cp.toString(16).toUpperCase().padStart(4, "0");

  /* ------------------------------------------------------------ colours */

  function hexToRgb(text) {
    let s = clean(text);
    if (s.length === 3) s = [...s].map((c) => c + c).join("");
    const channels = [0, 2, 4].map((i) => {
      const pair = s.slice(i, i + 2);
      return { pair, high: digitValue(pair[0]), low: digitValue(pair[1]), value: digitValue(pair[0]) * 16 + digitValue(pair[1]) };
    });
    return { kind: "colour", mode: "hexToRgb", hex: "#" + s, channels, answer: channels.map((c) => c.value).join(", "), result: channels.map((c) => c.value) };
  }

  function rgbToHex(rgb) {
    const channels = rgb.map((v) => ({ value: v, high: Math.floor(v / 16), low: v % 16, pair: v.toString(16).toUpperCase().padStart(2, "0") }));
    const hex = "#" + channels.map((c) => c.pair).join("");
    return { kind: "colour", mode: "rgbToHex", hex, channels, answer: hex, result: rgb };
  }

  NB.num = { DIGITS, digitValue, digitChar, clean, parse, format, toDecimal, fromDecimal, regroup, related, convert, add, sub, mul, twosEncode, twosDecode, utf8, utf16, hexCode, hexToRgb, rgbToHex, UTF8_RANGES };
})();
