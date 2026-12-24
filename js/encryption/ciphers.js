/*
 * ciphers.js: every calculation of "Encryption", without any page. js/encryption/labs.js shows them;
 * tools/encryption-check.js compares them with published test values.
 *
 *   Ciphers.caesar(text, shift)                     letters A–Z shift, everything else stays
 *   Ciphers.crack(text, lang)                       all 26 shifts, the most language-like first
 *   Ciphers.vigenere(text, key, decrypt)            { text, steps: [{ i, in, key, out }] }
 *   Ciphers.bytes / .text / .hex / .unhex / .xor    text ↔ UTF-8 bytes ↔ hexadecimal, and XOR
 *   Ciphers.enigma(settings, text)                  { text, steps: [{ in, out, window, moved, path }] }
 *   Ciphers.powmod / .inverse / .gcd / .rsa / .factor / .dh     small numbers only
 *   Ciphers.sha256(text or bytes)                   the hash in hexadecimal
 *
 * These are for learning. Real programs use a tested library with full-size keys.
 */
var Ciphers = (function () {
  const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const mod = (a, n) => ((a % n) + n) % n;
  /* é → e, ß stays: the old ciphers only know A to Z */
  const plain = (text) => String(text).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const letters = (text) => plain(text).toUpperCase().replace(/[^A-Z]/g, "");

  /* ------------------------------------------------------------ Caesar */
  const shiftLetter = (ch, by) => {
    const i = AZ.indexOf(ch.toUpperCase());
    if (i < 0) return ch;
    const out = AZ[mod(i + by, 26)];
    return ch === ch.toUpperCase() ? out : out.toLowerCase();
  };
  const caesar = (text, shift) => [...plain(text)].map((ch) => shiftLetter(ch, shift)).join("");

  /* how often each letter is used, in percent (rounded, A to Z) */
  const FREQUENCY = {
    en: [8.2, 1.5, 2.8, 4.3, 12.7, 2.2, 2.0, 6.1, 7.0, 0.15, 0.77, 4.0, 2.4, 6.7, 7.5, 1.9, 0.095, 6.0, 6.3, 9.1, 2.8, 0.98, 2.4, 0.15, 2.0, 0.074],
    nl: [7.5, 1.6, 1.2, 5.9, 18.9, 0.8, 3.4, 2.4, 6.5, 1.5, 2.2, 3.6, 2.2, 10.0, 6.1, 1.6, 0.01, 6.4, 3.7, 6.8, 2.0, 2.9, 1.5, 0.04, 0.04, 1.4],
  };
  /* chi-squared: how far the letters are from the language; lower is closer */
  function distance(text, lang) {
    const only = letters(text);
    if (!only) return Infinity;
    return FREQUENCY[lang].reduce((sum, percent, i) => {
      const expected = (only.length * percent) / 100;
      return sum + (only.split(AZ[i]).length - 1 - expected) ** 2 / expected;
    }, 0);
  }
  const crack = (text, lang) =>
    Array.from({ length: 26 }, (_, shift) => ({ shift, text: caesar(text, -shift) }))
      .map((c) => ({ ...c, distance: distance(c.text, lang || "en") }))
      .sort((a, b) => a.distance - b.distance || a.shift - b.shift);

  /* ------------------------------------------------------------ Vigenère */
  function vigenere(text, key, decrypt) {
    const k = letters(key);
    const steps = [];
    let n = 0;
    const out = [...plain(text)].map((ch, i) => {
      if (!k || !/[a-z]/i.test(ch)) return ch;
      const row = k[n++ % k.length];
      const by = AZ.indexOf(row);
      const result = shiftLetter(ch, decrypt ? -by : by);
      steps.push({ i, in: ch.toUpperCase(), key: row, out: result.toUpperCase() });
      return result;
    });
    return { text: out.join(""), steps };
  }

  /* ------------------------------------------------------------ bytes and XOR */
  const bytes = (text) => [...new TextEncoder().encode(text)];
  const text = (list) => new TextDecoder().decode(new Uint8Array(list));
  const hex = (list) => [...list].map((b) => b.toString(16).padStart(2, "0")).join("");
  const unhex = (s) => (s.match(/../g) || []).map((x) => parseInt(x, 16));
  const xor = (a, b) => a.slice(0, b.length).map((x, i) => x ^ b[i]);

  /* ------------------------------------------------------------ Enigma I
   * wiring and notch per rotor: with the notch letter in the window, the next key press also moves
   * the rotor to its left. Contacts are numbered 0–25; 0 is the contact at the window letter. */
  const ROTORS = {
    I: ["EKMFLGDQVZNTOWYHXUSPAIBRCJ", "Q"],
    II: ["AJDKSIRUXBLHWTMCQGZNPYFVOE", "E"],
    III: ["BDFHJLCPRTXVZNYEIWGAKMUSQO", "V"],
    IV: ["ESOVPZJAYQUIRHXLNFTGKDCMWB", "J"],
    V: ["VZBRGITYUPSDNHLXAWMJQOFECK", "Z"],
  };
  const REFLECTORS = { A: "EJMZALYXVBWFCRQUONTSPIKHGD", B: "YRUHQSLDPXNGOKMIEBFZCWVJAT", C: "FVPJIAOYEDRZXWGCTKUQSBNMHL" };

  /* "AM FI" → { pairs: [["A","M"],["F","I"]], bad: [] }; a letter can hold only one cable */
  function plugs(input) {
    const pairs = [];
    const bad = [];
    const used = new Set();
    for (const word of String(input).toUpperCase().split(/[^A-Z]+/).filter(Boolean)) {
      if (word.length !== 2 || word[0] === word[1] || used.has(word[0]) || used.has(word[1])) bad.push(word);
      else {
        pairs.push([word[0], word[1]]);
        used.add(word[0]).add(word[1]);
      }
    }
    return { pairs, bad };
  }

  /* the windows after one key press; w and the result are letters, left to right */
  function step(order, w) {
    const at = order.map((name, i) => w[i] === ROTORS[name][1]);
    const moved = [at[1], at[1] || at[2], true]; // at[1] moves the middle rotor itself too: the double step
    return { window: [...w].map((ch, i) => (moved[i] ? AZ[(AZ.indexOf(ch) + 1) % 26] : ch)).join(""), moved };
  }

  /* one rotor as a table from contact to contact (right to left), for this window and ring letter */
  function rotorMap(name, windowLetter, ring) {
    const offset = mod(AZ.indexOf(windowLetter) - AZ.indexOf(ring), 26);
    return Array.from({ length: 26 }, (_, i) => mod(AZ.indexOf(ROTORS[name][0][(i + offset) % 26]) - offset, 26));
  }

  /* settings: { rotors: ["II","I","III"], rings: "XMV", start: "ABL", reflector: "A", plugs: "AM FI" } */
  function enigma(settings, message) {
    const board = Array.from({ length: 26 }, (_, i) => i);
    for (const [a, b] of plugs(settings.plugs || "").pairs) {
      board[AZ.indexOf(a)] = AZ.indexOf(b);
      board[AZ.indexOf(b)] = AZ.indexOf(a);
    }
    const mirror = [...REFLECTORS[settings.reflector]].map((ch) => AZ.indexOf(ch));
    let window = settings.start;
    const steps = [...letters(message)].map((ch) => {
      const next = step(settings.rotors, window);
      window = next.window;
      const maps = settings.rotors.map((name, i) => rotorMap(name, window[i], settings.rings[i]));
      const path = [AZ.indexOf(ch)]; // key, plugboard, right, middle, left, reflector, left, middle, right, plugboard
      const go = (value) => path.push(value);
      const now = () => path[path.length - 1];
      go(board[now()]);
      for (const i of [2, 1, 0]) go(maps[i][now()]);
      go(mirror[now()]);
      for (const i of [0, 1, 2]) go(maps[i].indexOf(now()));
      go(board[now()]);
      return { in: ch, out: AZ[now()], window, moved: next.moved, path, maps, board, mirror };
    });
    return { text: steps.map((s) => s.out).join(""), steps };
  }

  /* ------------------------------------------------------------ public keys, with small numbers */
  function powmod(base, exponent, n) {
    let b = BigInt(base) % BigInt(n);
    let e = BigInt(exponent);
    let result = 1n;
    while (e > 0n) {
      if (e & 1n) result = (result * b) % BigInt(n);
      b = (b * b) % BigInt(n);
      e >>= 1n;
    }
    return Number(result % BigInt(n));
  }
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  /* the number x with a × x mod n = 1 (extended Euclid) */
  function inverse(a, n) {
    let [r0, r1, s0, s1] = [n, mod(a, n), 0, 1];
    while (r1) {
      const q = Math.floor(r0 / r1);
      [r0, r1, s0, s1] = [r1, r0 - q * r1, s1, s0 - q * s1];
    }
    return r0 === 1 ? mod(s0, n) : null;
  }
  function rsa(p, q, e) {
    const n = p * q;
    const phi = (p - 1) * (q - 1);
    return { p, q, n, phi, e, d: inverse(e, phi) };
  }
  /* the smallest factor, and how many divisions that took */
  function factor(n) {
    let tries = 0;
    for (let f = 2; f * f <= n; f++) {
      tries++;
      if (n % f === 0) return { p: f, q: n / f, tries };
    }
    return { p: n, q: 1, tries };
  }
  function dh(p, g, a, b) {
    const A = powmod(g, a, p);
    const B = powmod(g, b, p);
    return { A, B, alice: powmod(B, a, p), bob: powmod(A, b, p) };
  }

  /* ------------------------------------------------------------ SHA-256 (FIPS 180-4) */
  const PRIMES = [];
  for (let n = 2; PRIMES.length < 64; n++) if (PRIMES.every((p) => n % p)) PRIMES.push(n);
  const fraction = (x) => Math.floor((x - Math.floor(x)) * 2 ** 32) >>> 0; // the first 32 bits behind the point
  const K = PRIMES.map((p) => fraction(Math.cbrt(p)));
  const START = PRIMES.slice(0, 8).map((p) => fraction(Math.sqrt(p)));
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  function sha256(input) {
    const data = typeof input === "string" ? bytes(input) : [...input];
    const bits = data.length * 8;
    data.push(0x80);
    while (data.length % 64 !== 56) data.push(0);
    for (let i = 7; i >= 0; i--) data.push(Math.floor(bits / 2 ** (8 * i)) & 255);
    const h = START.slice();
    const w = new Array(64);
    for (let at = 0; at < data.length; at += 64) {
      for (let i = 0; i < 16; i++) w[i] = (data[at + 4 * i] << 24) | (data[at + 4 * i + 1] << 16) | (data[at + 4 * i + 2] << 8) | data[at + 4 * i + 3];
      for (let i = 16; i < 64; i++) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, z] = h;
      for (let i = 0; i < 64; i++) {
        const t1 = (z + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        [z, g, f, e, d, c, b, a] = [g, f, e, (d + t1) | 0, c, b, a, (t1 + t2) | 0];
      }
      [a, b, c, d, e, f, g, z].forEach((x, i) => (h[i] = (h[i] + x) >>> 0));
    }
    return h.map((x) => x.toString(16).padStart(8, "0")).join("");
  }

  return { AZ, letters, caesar, crack, vigenere, bytes, text, hex, unhex, xor, ROTORS, REFLECTORS, plugs, step, enigma, powmod, gcd, inverse, rsa, factor, dh, sha256 };
})();
