#!/usr/bin/env node
/*
 * encryption-check.js: tests the calculations and the content of "Encryption".
 *
 *   node tools/encryption-check.js
 *
 * 1. Compares js/encryption/ciphers.js with published values: the Enigma message of the 1930 manual,
 *    Hamer's double-step table, the RSA example of the 1978 paper, the SHA-256 values of NIST, and
 *    known Vigenère examples. Then round trips of every cipher with random keys, and SHA-256
 *    against the one in Node.js.
 * 2. Checks the lessons: ids, quiz answers, tags, links, labs, projects and sources.
 *
 * It exits with status 1 when it finds a problem. The Dutch texts: node tools/nl-check.js.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");

const COURSE = path.join(__dirname, "..", "js", "encryption");
const read = (file) => fs.readFileSync(path.join(COURSE, file), "utf8");
const problems = [];
let checks = 0;
const say = (where, message) => problems.push(`${where}: ${message}`);
const same = (where, got, want) => {
  checks++;
  if (JSON.stringify(got) !== JSON.stringify(want)) say(where, `got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
};

const context = { console, TextEncoder, TextDecoder, sources: {}, Course: { lessons: [], rich: null } };
context.window = context;
context.Cite = { add: (more) => Object.assign(context.sources, more), wrap: (f) => f };
vm.createContext(context);
vm.runInContext(read("ciphers.js"), context, { filename: "ciphers.js" });
const C = context.Ciphers;

/* ------------------------------------------------------------ 1. published values */
same("Caesar, Suetonius: D for A", C.caesar("Abc xyz!", 3), "Def abc!");
same("Vigenère, ATTACKATDAWN with LEMON", C.vigenere("ATTACKATDAWN", "LEMON").text, "LXFOPVEFRNHR");
same("Vigenère, Michigan Tech tutorial", C.vigenere("MICHIGAN TECHNOLOGICAL UNIVERSITY", "HOUGHTON").text, "TWWNPZOA ASWNUHZBNWWGS NBVCSLYPMM");

const M1930 = { rotors: ["II", "I", "III"], rings: "XMV", start: "ABL", reflector: "A", plugs: "AM FI NV PS TU WZ" };
const CIPHER = "GCDSE AHUGW TQGRK VLFGX UCALX VYMIG MMNMF DXTGN VHVRM MEVOU YFZSL RHDRR XFJWC FHUHM UNZEF RDISI KBGPM YVXUZ";
const PLAIN = "FEIND LIQEI NFANT ERIEK OLONN EBEOB AQTET XANFA NGSUE DAUSG ANGBA ERWAL DEXEN DEDRE IKMOS TWAER TSNEU STADT";
const solid = (t) => t.replace(/ /g, "");
same("Enigma, 1930 manual, deciphering", C.enigma(M1930, CIPHER).text, solid(PLAIN));
same("Enigma, 1930 manual, enciphering", C.enigma(M1930, PLAIN).text, solid(CIPHER));
same("Enigma, 1930 manual, the message key", C.enigma({ ...M1930, start: "FOL" }, "PKPJXI").text, "ABLABL");
same("Enigma, AAAAA with I II III and B", C.enigma({ rotors: ["I", "II", "III"], rings: "AAA", start: "AAA", reflector: "B" }, "AAAAA").text, "BDZGO");
same("Enigma, Hamer's double step", C.enigma({ rotors: ["III", "II", "I"], rings: "AAA", start: "ADO", reflector: "B" }, "AAAAAA").steps.map((s) => s.window), ["ADP", "ADQ", "AER", "BFS", "BFT", "BFU"]);
same("Enigma, a German army message of 7 July 1941",
  C.enigma({ rotors: ["II", "IV", "V"], rings: "BUL", start: "BLA", reflector: "B", plugs: "AV BS CG DL FU HZ IN KM OW RX" }, "EDPUDNRGYSZRCXNUYTPOMRMBOFKTBZREZKMLXLVEFGUEYSIOZVEQMIKUBPMMYLKLTTDEISMDICAGYKUACTCDOMOHWXMUUIAUBSTSLRNBZSZWNRFXWFYSSXJZVIJHIDISHPRKLKAYUPADTXQSPINQMATLPIFSVKDASCTACDPBOPVHJK").text,
  "AUFKLXABTEILUNGXVONXKURTINOWAXKURTINOWAXNORDWESTLXSEBEZXSEBEZXUAFFLIEGERSTRASZERIQTUNGXDUBROWKIXDUBROWKIXOPOTSCHKAXOPOTSCHKAXUMXEINSAQTDREINULLXUHRANGETRETENXANGRIFFXINFXRGTX");
{
  let w = "AAA"; // a position on the cycle, then count until it comes back
  for (let i = 0; i < 20000; i++) w = C.step(["I", "II", "III"], w).window;
  const from = w;
  let n = 0;
  do { w = C.step(["I", "II", "III"], w).window; n++; } while (w !== from);
  same("Enigma, period 26 × 25 × 26", n, 16900);
}
for (const [name, wires] of Object.entries(C.REFLECTORS)) same(`reflector ${name} swaps pairs`, [...wires].every((ch, i) => C.AZ[i] !== ch && wires[C.AZ.indexOf(ch)] === C.AZ[i]), true);
for (const [name, [wires]] of Object.entries(C.ROTORS)) same(`rotor ${name} uses every letter`, [...wires].sort().join(""), C.AZ);

const paper = { ...C.rsa(47, 59, 17) };
same("RSA, the example of 1978", [paper.n, paper.phi, paper.d], [2773, 2668, 157]);
const blocks = [920, 1900, 112, 1200, 718, 505, 1100, 2015, 13, 500];
const sent = [948, 2342, 1084, 1444, 2663, 2390, 778, 774, 219, 1655];
same("RSA, enciphering the example", blocks.map((m) => C.powmod(m, 17, 2773)), sent);
same("RSA, deciphering the example", sent.map((c) => C.powmod(c, 157, 2773)), blocks);
same("Diffie-Hellman, p 23, g 5", C.dh(23, 5, 4, 3), { A: 4, B: 10, alice: 18, bob: 18 });

same("SHA-256 of nothing", C.sha256(""), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
same("SHA-256 of abc", C.sha256("abc"), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
same("SHA-256, two blocks", C.sha256("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq"), "248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1");
same("SHA-256, a million times a", C.sha256("a".repeat(1e6)), "cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0");

/* ------------------------------------------------------------ round trips */
const int = (n) => crypto.randomInt(n);
const word = (n) => Array.from({ length: n }, () => C.AZ[int(26)]).join("");
for (let i = 0; i < 300; i++) {
  const message = word(1 + int(120));
  const shift = int(26);
  same("Caesar round trip", C.caesar(C.caesar(message, shift), -shift), message);
  const key = word(1 + int(12));
  same("Vigenère round trip", C.vigenere(C.vigenere(message, key).text, key, true).text, message);
  const pad = [...crypto.randomBytes(400)];
  const data = C.bytes(message + " é€😀");
  same("Vernam round trip", C.text(C.xor(C.xor(data, pad), pad)), message + " é€😀");
  const names = Object.keys(C.ROTORS).sort(() => int(3) - 1).slice(0, 3);
  const plugs = [...C.AZ].sort(() => int(3) - 1).join("").match(/../g).slice(0, int(11)).join(" ");
  const settings = { rotors: names, rings: word(3), start: word(3), reflector: "ABC"[int(3)], plugs };
  const secret = C.enigma(settings, message).text;
  same("Enigma round trip", C.enigma(settings, secret).text, message);
  same("Enigma never gives the same letter", [...secret].some((ch, j) => ch === message[j]), false);
  const random = crypto.randomBytes(int(300));
  same("SHA-256 against Node.js", C.sha256(random), crypto.createHash("sha256").update(random).digest("hex"));
}

/* the choices the labs offer (read from labs.js), all of them */
const labText = read("labs.js");
const list = (name) => JSON.parse((labText.match(new RegExp(`const ${name} = (\\[.*\\]);`)) || [0, "null"])[1]);
const [primes, exponents, groups] = [list("PRIMES"), list("EXPONENTS"), list("GROUPS")];
if (!primes || !exponents || !groups) say("labs.js", "PRIMES, EXPONENTS or GROUPS not found");
else {
  for (const p of primes) for (const q of primes) if (p < q) {
    const usable = exponents.filter((e) => C.gcd(e, (p - 1) * (q - 1)) === 1);
    if (!usable.length) say("RSA lab", `no exponent for ${p} and ${q}`);
    for (const e of usable) {
      const k = C.rsa(p, q, e);
      same(`RSA ${p} ${q} ${e}`, [0, 1, 65, 122, 255, k.n - 1].map((m) => C.powmod(C.powmod(m, e, k.n), k.d, k.n)), [0, 1, 65, 122, 255, k.n - 1]);
    }
    if (p * q <= 255) say("RSA lab", `${p} × ${q} is too small for a byte`);
  }
  for (const [p, g] of groups) {
    same(`${g} reaches every number below ${p}`, new Set(Array.from({ length: p - 1 }, (_, i) => C.powmod(g, i, p))).size, p - 1);
    for (let i = 0; i < 50; i++) { const r = C.dh(p, g, 1 + int(p - 2), 1 + int(p - 2)); same("Diffie-Hellman agrees", r.alice, r.bob); }
  }
}

/* ------------------------------------------------------------ 2. the lessons */
for (const file of ["sources.js", ...fs.readdirSync(path.join(COURSE, "content")).filter((f) => f.endsWith(".js")).map((f) => "content/" + f)]) vm.runInContext(read(file), context, { filename: file });
const { Course, sources } = context;
const parts = new Set(Course.parts.map((p) => p.id));
const labs = new Set([...labText.slice(labText.indexOf("const LABS")).matchAll(/^    (\w+)\(ui\) \{/gm)].map((m) => m[1]));
const used = { labs: new Set(), tags: new Set(), sources: new Set() };
for (const lesson of Course.lessons) {
  if (!parts.has(lesson.part)) say(lesson.id, `unknown part ${lesson.part}`);
  if (!lesson.blocks.some((b) => b.t === "h" && b.id === "practice")) say(lesson.id, 'no "practice" section');
  const ids = new Set();
  for (const b of lesson.blocks) {
    const where = `${lesson.id}/${b.id || b.t}`;
    if (b.id && ids.has(b.id)) say(where, "this id is used twice");
    ids.add(b.id);
    if (!b.id && ["h", "quiz", "exercise", "lab"].includes(b.t)) say(where, "no id");
    if (b.t === "lab") labs.has(b.lab) ? used.labs.add(b.lab) : say(where, `unknown lab ${b.lab}`);
    if (b.t === "exercise" && (!b.solution || !b.hints)) say(where, "no solution or no hints");
    for (const [i, q] of (b.questions || []).entries()) {
      if (!q.options[q.answer]) say(where, `question ${i + 1} has no answer`);
      if (!q.explain) say(where, `question ${i + 1} has no explanation`);
      if (q.tag) Course.tags[q.tag] ? used.tags.add(q.tag) : say(where, `unknown tag ${q.tag}`);
    }
  }
}
const flat = (v) => (typeof v === "string" ? v : v && typeof v === "object" ? Object.values(v).map(flat).join("\n") : "");
const all = flat([Course.lessons, Course.tags, Course.projects, Course.parts]);
for (const [, id, section] of all.matchAll(/#\/lesson\/([\w-]+)\/?([\w-]*)/g)) {
  const lesson = Course.lessons.find((l) => l.id === id);
  if (!lesson) say("links", `no lesson ${id}`);
  else if (section && !lesson.blocks.some((b) => b.t === "h" && b.id === section)) say("links", `no section ${id}/${section}`);
}
for (const [, ids] of all.matchAll(/\[(@[^\]]+)\]/g)) for (const id of ids.split(";").map((x) => x.trim().slice(1))) sources[id] ? used.sources.add(id) : say("sources", `unknown source ${id}`);
for (const id of Object.keys(sources)) if (!used.sources.has(id)) say("sources", `${id} is never cited`);
for (const id of Object.keys(Course.tags)) if (!used.tags.has(id)) say("tags", `${id} is never used`);
for (const id of labs) if (!used.labs.has(id)) say("labs", `${id} is never shown`);
for (const p of Course.projects) for (const id of p.needs) if (!Course.lessons.some((l) => l.id === id)) say(`project ${p.id}`, `no lesson ${id}`);

for (const problem of [...new Set(problems)]) console.log(problem);
console.log(`${checks} calculations and ${Course.lessons.length} lessons checked, ${problems.length} problem(s).`);
process.exit(problems.length ? 1 : 0);
