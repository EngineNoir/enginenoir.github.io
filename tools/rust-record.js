#!/usr/bin/env node
/*
 * rust-record.js: records what the code of "Rust in depth" prints (or what the compiler says about it),
 * so the website can show it without running any code, and checks the content.
 *
 *   node tools/rust-record.js            (run from the repository root)
 *
 * Needs Node.js, rustc and cargo (edition 2024), the wasm32-unknown-unknown target
 * (rustup target add wasm32-unknown-unknown) and wasm-bindgen-cli in the version of the
 * wasm-bindgen crate below (cargo install wasm-bindgen-cli --version <BINDGEN>).
 * The first run downloads the crates of the course (rand, trpl, wasm-bindgen) from crates.io.
 *
 * What it does:
 *   1. Loads the lessons (js/rust/content/*.js, in the order of rust/learn.html).
 *   2. Compiles and runs every Rust example ("code" block) and prediction, each as src/main.rs of a
 *      fresh folder, so messages say src/main.rs like in a cargo project. It runs each program twice:
 *      when the two outputs differ, the block must say so (varies: "...", with a fixed output).
 *        plain programs     rustc --edition 2024
 *        deps: [...]        a cargo project with those crates (rand, trpl)
 *        test: true         rustc --test, run with --test-threads=1 (the output of `cargo test`)
 *        args, stdin        command-line arguments and typed input
 *        files: {name: text} files in the (otherwise empty) folder the program runs in
 *        wasm: "raw"        compiled for wasm32-unknown-unknown as a cdylib; then the JavaScript in
 *                           "host" runs in Node.js, with fetch() reading the .wasm file it names
 *        wasm: "bindgen"    built with the wasm-bindgen crate and `wasm-bindgen --target web` into
 *                           pkg/; "host" imports ./pkg/<crate>.js like a web page would
 *      A program the compiler refuses is recorded as kind "compile" with its error message; one that
 *      panics as kind "panic". A prediction is compared with cmp: "It does not compile" for a refused
 *      program, and "<output>\nthen it panics" for one that panics (see PANIC_LINE).
 *   3. Writes js/rust/content/recorded.js, which the website reads.
 *   4. Checks: every model solution passes its test program (prints "All tests passed."), the starting
 *      code does not, exactly one option of a prediction matches, examples only fail when they say so
 *      (error: true), every lesson has a "practice" section, ids are unique, quiz answers, bug
 *      lines, tags, the links of tags and the lessons of projects exist.
 *
 * Results are cached in tools/.rust-cache/ (not in git), keyed by the code and the rustc version,
 * so a second run is fast. Delete that folder to run everything again.
 * Problems are listed at the end and make it exit with code 1.
 */
"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const CONTENT = path.join(ROOT, "js", "rust", "content");
const OUTPUT = path.join(CONTENT, "recorded.js");
const CACHE = path.join(__dirname, ".rust-cache");
const CACHE_FILE = path.join(CACHE, "results.json");
const BINDGEN = "0.2.130";
const CRATES = { rand: '"0.9"', trpl: '"0.3"' };
const CACHE_VERSION = 2; // raise it when the way results are recorded changes
const PANIC_LINE = "then it panics";
const NOT_COMPILED = "It does not compile";
const ENV = { PATH: [path.join(os.homedir(), ".cargo", "bin"), process.env.PATH].join(path.delimiter), HOME: os.homedir(), RUST_BACKTRACE: "0", CARGO_TERM_COLOR: "never", LANG: "C.UTF-8" };

/* the same function as Course.recordKey and Course.recordSource in js/course/core.js */
function recordKey(code) {
  const text = String(code);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36) + "-" + text.length.toString(36);
}
const recordSource = (b) => [b.code, b.host, b.stdin, b.args && b.args.join("\u0001"), b.files && JSON.stringify(b.files)].map((x) => x ?? "").join("\u0000").replace(/\u0000+$/, "");
const normalize = (text) =>
  String(text ?? "").replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/^\n+|\n+$/g, "");

/* ------------------------------------------------------------ load the content (in the order of the page) */
const html = fs.readFileSync(path.join(ROOT, "rust", "learn.html"), "utf8");
const files = [...html.matchAll(/src="\.\.\/js\/rust\/content\/([\w-]+\.js)"/g)].map((m) => m[1]).filter((f) => f !== "recorded.js");
const sandbox = { window: {} };
sandbox.Course = sandbox.window.Course = {};
vm.createContext(sandbox);
for (const file of files) vm.runInContext(fs.readFileSync(path.join(CONTENT, file), "utf8"), sandbox, { filename: file });
const { lessons, parts, tags, projects } = sandbox.Course;

const problems = [];
const problem = (where, text) => problems.push(`${where}: ${text}`);

/* ------------------------------------------------------------ tools */
function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", timeout: 600000, env: ENV, maxBuffer: 1 << 26, ...opts });
  if (r.error) throw new Error(`${cmd}: ${r.error.message}`);
  return r;
}
const rustcVersion = sh("rustc", ["--version"]).stdout.trim();
const nodeVersion = process.version;
fs.mkdirSync(CACHE, { recursive: true });
let cache = {};
try {
  cache = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"));
} catch (e) {
  cache = {};
}
const used = {};

/* the compiler's message, without the lines that are the same every time */
function cleanCompiler(text) {
  return normalize(text.split("\n").filter((l) =>
    !/^error: aborting due to/.test(l) &&
    !/^For more information about (this|an) error/.test(l) &&
    !/^Some errors have detailed explanations/.test(l) &&
    !/^error: could not compile/.test(l) &&
    !/^\s+(Compiling|Finished|Running|Blocking|Updating|Locking|Downloaded|Downloading)\b/.test(l)
  ).join("\n"));
}
/* a run's stderr: no thread numbers and no "run with RUST_BACKTRACE" note */
const cleanRun = (text) =>
  normalize(String(text).replace(/thread '([^']*)' \(\d+\)/g, "thread '$1'").split("\n").filter((l) => !/^note: run with `RUST_BACKTRACE=1`/.test(l)).join("\n"));
const cleanOut = (text) =>
  normalize(String(text).replace(/thread '([^']*)' \(\d+\)/g, "thread '$1'").replace(/finished in \d+\.\d+s/g, "finished in 0.00s").replace(/^note: run with `RUST_BACKTRACE=1`.*\n/gm, ""));

/* a cargo project in the cache, made once */
function cargoProject(name, toml) {
  const dir = path.join(CACHE, name);
  fs.mkdirSync(path.join(dir, "src"), { recursive: true });
  const file = path.join(dir, "Cargo.toml");
  if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== toml) fs.writeFileSync(file, toml);
  fs.mkdirSync(path.join(dir, ".cargo"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".cargo", "config.toml"), '[build]\nrustflags = ["-A", "warnings"]\n');
  return dir;
}

/* compile; returns { bin } or { compile: message } */
function build(b, code, dir) {
  const warn = b.warn ? [] : ["-A", "warnings"];
  if (b.deps && b.deps.length) {
    const proj = cargoProject("deps", `[package]\nname = "main"\nversion = "0.1.0"\nedition = "2024"\n\n[dependencies]\n${Object.entries(CRATES).map(([k, v]) => `${k} = ${v}`).join("\n")}\n`);
    fs.writeFileSync(path.join(proj, "src", "main.rs"), code);
    const r = sh("cargo", ["build", "-q", ...(b.test ? ["--tests"] : [])], { cwd: proj });
    if (r.status !== 0) return { compile: cleanCompiler(r.stderr) };
    if (b.test) {
      const t = sh("cargo", ["test", "-q", "--no-run", "--message-format=json"], { cwd: proj });
      const exe = t.stdout.split("\n").filter(Boolean).map((l) => JSON.parse(l)).find((m) => m.executable && m.profile && m.profile.test);
      return { bin: exe.executable };
    }
    const bin = path.join(dir, "main");
    fs.copyFileSync(path.join(proj, "target", "debug", "main"), bin);
    fs.chmodSync(bin, 0o755);
    return { bin };
  }
  fs.mkdirSync(path.join(dir, "src"), { recursive: true });
  fs.writeFileSync(path.join(dir, "src", "main.rs"), code);
  const r = sh("rustc", ["--edition", "2024", ...warn, ...(b.test ? ["--test"] : []), "-o", "main", path.join("src", "main.rs")], { cwd: dir });
  if (r.status !== 0) return { compile: cleanCompiler(r.stderr) };
  if (b.warn && r.stderr.trim()) return { bin: path.join(dir, "main"), warnings: cleanCompiler(r.stderr) };
  return { bin: path.join(dir, "main") };
}

function runBin(b, bin, dir) {
  const args = b.test ? ["--test-threads=1"] : b.args || [];
  const cwd = fs.mkdtempSync(path.join(dir, "run-")); // every run starts in an empty folder
  for (const [name, text] of Object.entries(b.files || {})) {
    fs.mkdirSync(path.dirname(path.join(cwd, name)), { recursive: true });
    fs.writeFileSync(path.join(cwd, name), text);
  }
  const r = spawnSync(bin, args, { cwd, input: b.stdin || "", encoding: "utf8", timeout: 60000, env: ENV });
  if (r.error) return { out: r.stdout || "", err: `(could not run: ${r.error.message})`, kind: "panic" };
  const out = cleanOut(r.stdout);
  const err = cleanRun(r.stderr || "");
  if (b.test) return { out, err };
  if (r.status !== 0 && /panicked at/.test(err)) return { out, err, kind: "panic", cmp: normalize([out, PANIC_LINE].filter(Boolean).join("\n")) };
  return { out, err, exit: r.status };
}

/* the fetch() of a web page, for Node.js: it reads the file next to the script */
const FETCH_SHIM = `import __fs from "node:fs";
globalThis.fetch = async (url) => new Response(__fs.readFileSync(url instanceof URL ? url : new URL(String(url), import.meta.url)), { headers: { "content-type": url.toString().endsWith(".wasm") ? "application/wasm" : "text/plain" } });
`;

function runWasm(b, dir) {
  if (b.wasm === "raw") {
    const name = (/["'`]([\w-]+)\.wasm["'`]/.exec(b.host) || [, "main"])[1];
    fs.mkdirSync(path.join(dir, "src"), { recursive: true });
    fs.writeFileSync(path.join(dir, "src", "lib.rs"), b.code);
    const r = sh("rustc", ["--edition", "2024", "-A", "warnings", "--target", "wasm32-unknown-unknown", "--crate-type", "cdylib", "-O", "-o", `${name}.wasm`, path.join("src", "lib.rs")], { cwd: dir });
    if (r.status !== 0) return { out: "", err: cleanCompiler(r.stderr), kind: "compile", cmp: NOT_COMPILED };
  } else {
    const crate = b.crate || "hello";
    const proj = cargoProject("bindgen", `[package]\nname = "${crate}"\nversion = "0.1.0"\nedition = "2024"\n\n[lib]\ncrate-type = ["cdylib"]\n\n[dependencies]\nwasm-bindgen = "=${BINDGEN}"\n`);
    fs.writeFileSync(path.join(proj, "src", "lib.rs"), b.code);
    const r = sh("cargo", ["build", "-q", "--release", "--target", "wasm32-unknown-unknown"], { cwd: proj });
    if (r.status !== 0) return { out: "", err: cleanCompiler(r.stderr), kind: "compile", cmp: NOT_COMPILED };
    const g = sh("wasm-bindgen", ["--target", "web", "--out-dir", path.join(dir, "pkg"), path.join(proj, "target", "wasm32-unknown-unknown", "release", `${crate}.wasm`)]);
    if (g.status !== 0) return { out: "", err: `(wasm-bindgen failed: ${g.stderr.trim()})`, kind: "panic" };
  }
  fs.writeFileSync(path.join(dir, "host.mjs"), FETCH_SHIM + b.host);
  const n = spawnSync(process.execPath, ["host.mjs"], { cwd: dir, encoding: "utf8", timeout: 60000, env: { PATH: ENV.PATH } });
  const errLines = (n.stderr || "").split("\n").filter((l) => l.trim() && !/^\s+at /.test(l) && !/^Node\.js v/.test(l) && !/ExperimentalWarning|--trace-warnings/.test(l));
  return { out: normalize(n.stdout), err: n.status === 0 ? "" : errLines.slice(0, 2).join("\n"), kind: n.status === 0 ? undefined : "panic" };
}

/* only compile (for blocks with a fixed output); returns the error message or null; cached */
function compileOnly(b) {
  const key = recordKey(`${rustcVersion}\u0000compile\u0000${JSON.stringify([b.deps || [], !!b.test, b.wasm || ""])}\u0000${b.code}`) + "-c";
  used[key] = true;
  if (cache[key]) return cache[key].err;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rust-rec-"));
  try {
    const made = build(b, b.code, dir);
    cache[key] = { err: made.compile ?? null };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  return cache[key].err;
}

let runs = 0;
let fresh = 0;
/* compile and run a block (or other code with the options of block b); cached */
function run(b, code) {
  const src = code ?? recordSource(b);
  const opts = JSON.stringify([b.deps || [], !!b.test, !!b.warn, b.wasm || "", b.crate || ""]);
  const key = recordKey(`${CACHE_VERSION}\u0000${rustcVersion}\u0000${opts}\u0000${src}`) + (code != null ? "-x" : "");
  runs++;
  used[key] = true;
  if (cache[key]) return cache[key];
  fresh++;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rust-rec-"));
  let result;
  try {
    if (b.wasm) {
      result = runWasm(b, dir);
      const again = result.kind ? result : runWasm(b, dir);
      if (again.out !== result.out) result.differs = again.out;
    } else {
      const made = build(b, code ?? b.code, dir);
      if (made.compile != null) result = { out: "", err: made.compile, kind: "compile", cmp: NOT_COMPILED };
      else {
        result = runBin(b, made.bin, dir);
        const again = runBin(b, made.bin, dir);
        if (again.out !== result.out || again.err !== result.err) result.differs = again.out + "\n" + again.err;
        if (made.warnings) result.warnings = made.warnings;
      }
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  cache[key] = result;
  return result;
}

const isRust = (b) => !b.lang || b.lang === "rust";
const full = (r) => normalize([r.out, r.err].filter(Boolean).join("\n"));
/* what the page gets: a program that ran with warnings (warn: true) keeps them apart in "warnings" */
const recording = (r) => {
  const out = { out: r.out, err: r.err || "" };
  if (r.kind) out.kind = r.kind;
  if (r.cmp) out.cmp = r.cmp;
  if (r.warnings && !r.kind) out.warnings = r.warnings;
  return out;
};

/* ------------------------------------------------------------ check and record */
const recorded = {};
const partIds = new Set(parts.map((p) => p.id));
const lessonIds = new Set();

for (const lesson of lessons) {
  const where = `lesson ${lesson.id}`;
  process.stdout.write(`${lesson.id} `);
  if (lessonIds.has(lesson.id)) problem(where, "the id is used twice");
  lessonIds.add(lesson.id);
  if (!partIds.has(lesson.part)) problem(where, `unknown part "${lesson.part}"`);
  for (const field of ["title", "summary", "intro", "goals", "blocks"]) if (!lesson[field]) problem(where, `no ${field}`);
  const ids = new Set();
  for (const b of lesson.blocks) {
    const at = `${where}, ${b.t} ${b.id || ""}`.trim();
    if (b.id) {
      if (ids.has(b.id)) problem(at, "the id is used twice in this lesson");
      ids.add(b.id);
    } else if (["h", "code", "predict", "quiz", "bug", "order", "exercise"].includes(b.t)) problem(at, "no id");
    if (b.tag && !tags[b.tag]) problem(at, `unknown tag "${b.tag}"`);
    if ((b.t === "code" || b.t === "predict") && b.host && !b.wasm) problem(at, "host code without wasm");

    if (b.t === "code" && b.run !== false && isRust(b) && !b.output) {
      const r = run(b);
      recorded[recordKey(recordSource(b))] = recording(r);
      if (r.differs) problem(at, `the output differs between two runs; give a fixed output with varies:\n${r.out}\n---\n${r.differs}`);
      if (r.kind === "compile" && b.error !== "compile") problem(at, `does not compile:\n${r.err}`);
      if (r.kind === "panic" && b.error !== "panic") problem(at, `panics:\n${full(r)}`);
      if (b.error && r.kind !== b.error) problem(at, `should end with a ${b.error} error, but ${r.kind ? "ends with a " + r.kind : "runs fine"}`);
      if (b.exit != null && r.exit !== b.exit) problem(at, `exit code ${r.exit}, expected ${b.exit}`);
    }
    if (b.t === "code" && b.output && b.run !== false && isRust(b)) {
      const err = compileOnly(b); // a fixed output (it differs per run, or waits for input): the program must still compile
      if (err != null) problem(at, `does not compile:\n${err}`);
    }
    if (b.t === "predict") {
      const r = run(b);
      recorded[recordKey(recordSource(b))] = recording(r);
      if (r.differs) problem(at, "the output differs between two runs: a prediction needs a fixed output");
      const real = r.cmp != null ? normalize(r.cmp) : full(r);
      if (b.options) {
        const hits = b.options.filter((o) => normalize(o) === real).length;
        if (hits !== 1) problem(at, `${hits} options match the real output:\n${real}`);
      } else if (r.kind) problem(at, `a program that ends with a ${r.kind} error needs options`);
      if (!b.explain) problem(at, "no explanation");
    }
    if (b.t === "quiz") {
      b.questions.forEach((q, i) => {
        if (!(q.answer >= 0 && q.answer < q.options.length)) problem(`${at} question ${i + 1}`, "the answer is not one of the options");
        if (q.tag && !tags[q.tag]) problem(`${at} question ${i + 1}`, `unknown tag "${q.tag}"`);
        if (!q.explain) problem(`${at} question ${i + 1}`, "no explanation");
      });
    }
    if (b.t === "bug") {
      const n = b.code.split("\n").length;
      for (const line of [].concat(b.line)) if (!(line >= 1 && line <= n)) problem(at, `line ${line} is not in the code`);
      // the bug must really break the program (unless it is a logic bug), and the fixed code must work
      const withMain = (code) => (/\bfn main\b/.test(code) ? code : code + "\n\nfn main() {}\n");
      if (b.kind !== "logic" && !b.wasm && isRust(b)) {
        const r = run(b, withMain(b.code));
        if (!r.kind) problem(at, "the code with the bug compiles and runs without a panic (say kind: \"logic\" if that is meant)");
        else if (b.kind && r.kind !== b.kind) problem(at, `the bug gives a ${r.kind} error, not a ${b.kind} error`);
      }
      if (b.fixed && !b.wasm && isRust(b)) {
        const r = run(b, withMain(b.fixed));
        if (r.kind) problem(at, `the fixed code fails:\n${full(r)}`);
      }
    }
    if (b.t === "order") {
      if (b.code.split("\n").filter((l) => l.trim()).length < 3) problem(at, "fewer than 3 lines");
      if (b.run !== false && isRust(b)) {
        const r = run(b);
        if (r.kind) problem(at, `the right order doesn't work:\n${full(r)}`);
      }
    }
    if (b.t === "exercise") {
      if (!b.tests || !b.tests.includes('println!("All tests passed.")')) problem(at, 'the test program must print "All tests passed."');
      const r = run(b, `${b.solution}\n\n${b.tests}\n`);
      if (r.kind || !r.out.endsWith("All tests passed.")) problem(at, `the model solution fails its tests:\n${full(r).slice(-1500)}`);
      if (b.starter) {
        const s = run(b, `${b.starter}\n\n${b.tests}\n`);
        if (!s.kind && s.out.endsWith("All tests passed.")) problem(at, "the starting code already passes the tests");
        if (s.kind === "compile" && b.starterCompiles !== false) problem(at, `the starting code does not compile:\n${s.err}`);
      }
    }
  }
  if (!ids.has("practice") || lesson.blocks.find((b) => b.id === "practice").t !== "h") problem(where, 'no section with id "practice"');
}
process.stdout.write("\n");

for (const [id, tag] of Object.entries(tags)) {
  const m = /^#\/lesson\/([\w-]+)\/([\w-]+)$/.exec(tag.href || "");
  const lesson = m && lessons.find((l) => l.id === m[1]);
  if (!lesson || !lesson.blocks.some((b) => b.t === "h" && b.id === m[2])) problem(`tag ${id}`, `link ${tag.href} goes nowhere`);
}
for (const p of projects) for (const id of p.needs) if (!lessonIds.has(id)) problem(`project ${p.id}`, `unknown lesson "${id}"`);

/* keep only what this run used */
fs.writeFileSync(CACHE_FILE, JSON.stringify(Object.fromEntries(Object.entries(cache).filter(([k]) => used[k]))));

/* ------------------------------------------------------------ write recorded.js */
const sorted = Object.fromEntries(Object.entries(recorded).sort(([a], [b]) => (a < b ? -1 : 1)));
fs.writeFileSync(OUTPUT, `/*
 * recorded.js: what the examples and predictions of "Rust in depth" print, recorded with
 * ${rustcVersion} (and Node.js ${nodeVersion} for WebAssembly) by tools/rust-record.js.
 * Do not edit: run the tool again after changing code.
 *   Course.recorded = { <Course.recordKey(Course.recordSource(block))>: { out, err, kind?, cmp? } }
 *   kind "compile": the compiler refused the program (err is its message); "panic": the program
 *   panicked. warnings: what the compiler warned about a program that still ran (blocks with warn: true).
 *   cmp: what a prediction must match, when that is not the whole output.
 */
window.Course = window.Course || {};
Course.recorded = ${JSON.stringify(sorted, null, 1)};
`);

console.log(`${lessons.length} lessons, ${runs} programs (${fresh} compiled now, the rest from the cache) with ${rustcVersion}, ${Object.keys(sorted).length} recordings written.`);
if (problems.length) {
  console.log(`\n${problems.length} problem(s):\n- ` + problems.join("\n- "));
  process.exit(1);
}
console.log("No problems.");
