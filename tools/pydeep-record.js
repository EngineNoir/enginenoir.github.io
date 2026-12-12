#!/usr/bin/env node
/*
 * pydeep-record.js: records what the code of "Python in depth" prints, so the website can show it
 * without running any code, and checks the content.
 *
 *   node tools/pydeep-record.js           (needs Node.js and Python 3.13; run from the repository root)
 *
 * What it does:
 *   1. Loads the lessons (js/pydeep/content/*.js).
 *   2. Runs every example ("code" block) and prediction ("predict" block) with python3 -I, each in
 *      a new empty folder, and keeps what it printed and the last line of an error.
 *   3. Writes js/pydeep/content/recorded.js, which the website reads.
 *   4. Checks: every model solution passes its test cell (prints "All tests passed."), exactly one
 *      option of a prediction is the real output, every lesson has a "practice" section, ids are
 *      unique, quiz answers, bug lines, tags, links of tags and project lessons exist.
 *
 * Run it again after changing the code of an example, a prediction or an exercise.
 * Problems are listed at the end and make it exit with code 1.
 */
"use strict";

const fs = require("fs");
const os = require("os");
const path = require("path");
const vm = require("vm");
const { spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const CONTENT = path.join(ROOT, "js", "pydeep", "content");
const OUTPUT = path.join(CONTENT, "recorded.js");
const PYTHON = process.env.PYTHON || "python3";

/* the same function as Course.recordKey in js/pydeep/core.js */
function recordKey(code) {
  const text = String(code);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36) + "-" + text.length.toString(36);
}
const normalize = (text) =>
  String(text ?? "").replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/^\n+|\n+$/g, "");

/* ------------------------------------------------------------ load the content (in the order of the page) */
const html = fs.readFileSync(path.join(ROOT, "pydeep", "learn.html"), "utf8");
const files = [...html.matchAll(/src="\.\.\/js\/pydeep\/content\/([\w-]+\.js)"/g)].map((m) => m[1]).filter((f) => f !== "recorded.js");
const sandbox = { window: {} };
sandbox.Course = sandbox.window.Course = {};
vm.createContext(sandbox);
for (const file of files) vm.runInContext(fs.readFileSync(path.join(CONTENT, file), "utf8"), sandbox, { filename: file });
const { lessons, parts, tags, projects } = sandbox.Course;

const problems = [];
const problem = (where, text) => problems.push(`${where}: ${text}`);

/* ------------------------------------------------------------ run Python */
const version = spawnSync(PYTHON, ["--version"], { encoding: "utf8" });
if (version.status !== 0) {
  console.error(`Can't run ${PYTHON}.`);
  process.exit(1);
}
const pyVersion = (version.stdout || version.stderr).trim();
if (!/^Python 3\.13\./.test(pyVersion)) console.warn(`Warning: ${pyVersion}; the page says the outputs come from Python 3.13.`);

function run(code) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pydeep-"));
  const file = path.join(dir, "main.py");
  fs.writeFileSync(file, code);
  const r = spawnSync(PYTHON, ["-I", "-X", "utf8", file], { cwd: dir, encoding: "utf8", timeout: 60000, env: { PATH: process.env.PATH, PYTHONHASHSEED: "0" } });
  fs.rmSync(dir, { recursive: true, force: true });
  if (r.error) return { out: r.stdout || "", err: `(could not run: ${r.error.message})`, failed: true };
  const errLines = (r.stderr || "").split("\n").filter((l) => l.trim());
  const err = r.status === 0 ? "" : errLines[errLines.length - 1] || `exit code ${r.status}`;
  return { out: normalize(r.stdout), err, failed: r.status !== 0 };
}

/* ------------------------------------------------------------ check and record */
const recorded = {};
let runs = 0;
const partIds = new Set(parts.map((p) => p.id));
const lessonIds = new Set();

for (const lesson of lessons) {
  const where = `lesson ${lesson.id}`;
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

    if (b.t === "code" && b.run !== false && !b.output) {
      const r = run(b.code);
      runs++;
      recorded[recordKey(b.code)] = { out: r.out, err: r.err };
      if (r.err && !b.error && !/Error|Exception|Warning|StopIteration|KeyboardInterrupt/.test(r.err)) problem(at, `unexpected end: ${r.err}`);
    }
    if (b.t === "predict") {
      const r = run(b.code);
      runs++;
      recorded[recordKey(b.code)] = { out: r.out, err: r.err };
      const real = normalize([r.out, r.err].filter(Boolean).join("\n"));
      if (b.options) {
        const hits = b.options.filter((o) => normalize(o) === real).length;
        if (hits !== 1) problem(at, `${hits} options match the real output:\n${real}`);
      }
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
    }
    if (b.t === "order") {
      if (b.code.split("\n").filter((l) => l.trim()).length < 3) problem(at, "fewer than 3 lines");
      const r = run(b.code);
      runs++;
      if (r.failed) problem(at, `the right order doesn't run: ${r.err}`);
    }
    if (b.t === "exercise") {
      if (!b.tests || !b.tests.includes('print("All tests passed.")')) problem(at, 'the test cell must print "All tests passed."');
      const r = run(`${b.solution}\n\n${b.tests}\n`);
      runs++;
      if (r.failed || !r.out.endsWith("All tests passed.")) problem(at, `the model solution fails its tests: ${r.err || r.out.slice(-200)}`);
      if (b.starter && b.starterFails !== false && !/^\s*\.\.\.\s*$/m.test(b.starter)) {
        const s = run(`${b.starter}\n\n${b.tests}\n`);
        runs++;
        if (!s.failed && s.out.endsWith("All tests passed.")) problem(at, "the starting code already passes the tests");
      }
    }
  }
  if (!ids.has("practice") || lesson.blocks.find((b) => b.id === "practice").t !== "h") problem(where, 'no section with id "practice"');
}

for (const [id, tag] of Object.entries(tags)) {
  const m = /^#\/lesson\/([\w-]+)\/([\w-]+)$/.exec(tag.href || "");
  const lesson = m && lessons.find((l) => l.id === m[1]);
  if (!lesson || !lesson.blocks.some((b) => b.t === "h" && b.id === m[2])) problem(`tag ${id}`, `link ${tag.href} goes nowhere`);
}
for (const p of projects) for (const id of p.needs) if (!lessonIds.has(id)) problem(`project ${p.id}`, `unknown lesson "${id}"`);

/* ------------------------------------------------------------ write recorded.js */
const sorted = Object.fromEntries(Object.entries(recorded).sort(([a], [b]) => (a < b ? -1 : 1)));
fs.writeFileSync(OUTPUT, `/*
 * recorded.js: what the examples and predictions of "Python in depth" print, recorded with
 * ${pyVersion} by tools/pydeep-record.js. Do not edit: run the tool again after changing code.
 *   Course.recorded = { <Course.recordKey(code)>: { out: "printed text", err: "last line of an error, or empty" } }
 */
window.Course = window.Course || {};
Course.recorded = ${JSON.stringify(sorted, null, 1)};
`);

console.log(`${lessons.length} lessons, ${runs} programs run with ${pyVersion}, ${Object.keys(sorted).length} recordings written.`);
if (problems.length) {
  console.log(`\n${problems.length} problem(s):\n- ` + problems.join("\n- "));
  process.exit(1);
}
console.log("No problems.");
