#!/usr/bin/env node
/*
 * python-record.js: records what the Python of "Learn Python" does, so the website can show it
 * without running any code in the browser.
 *
 *   node tools/python-record.js            (needs Node.js and Python 3; run from the repository root)
 *
 * What it does:
 *   1. Loads the lessons (js/python/content/*.js) in English and Dutch.
 *   2. Runs every example ("code" block) and every prediction ("predict" block) with
 *      tools/python/recorder.py: the output, and every step for the step-by-step tracer.
 *   3. Writes js/python/content/recorded.js, which the website reads.
 *   4. Checks the exercises: every model solution must pass its tests, and the starting code
 *      of a "fix" exercise must fail at least one. Problems are listed at the end.
 *
 * Run it again after changing the code of an example, a prediction or an exercise. An example
 * that uses input() needs the lines the recording types in: "runs: [["8", "2"], ["8", "0"]]"
 * records one run per list (students pick one), "stdin: [...]" in a prediction.
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { spawnSync } = require("child_process");

const ROOT = path.join(__dirname, "..");
const CONTENT = path.join(ROOT, "js", "python", "content");
const OUTPUT = path.join(CONTENT, "recorded.js");
const LESSON_FILES = ["lessons-basics.js", "lessons-intermediate.js", "lessons-advanced.js"];
const LANGS = ["en", "nl"];

/* The key of one recording: the same function is written into recorded.js for the website. */
function recordKey(code, stdin, files) {
  const text = JSON.stringify([String(code), stdin || [], files || {}]);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36) + "-" + text.length.toString(36);
}

/* ------------------------------------------------------------ load the content */
const sandbox = { window: {} };
sandbox.PY = sandbox.window.PY = {};
vm.createContext(sandbox);
for (const file of LESSON_FILES) vm.runInContext(fs.readFileSync(path.join(CONTENT, file), "utf8"), sandbox, { filename: file });
const lessons = sandbox.PY.lessons;

const isLang = (v) => v && typeof v === "object" && !Array.isArray(v) && "en" in v && "nl" in v && Object.keys(v).length === 2;
function loc(value, lang) {
  if (isLang(value)) return loc(value[lang], lang);
  if (Array.isArray(value)) return value.map((v) => loc(v, lang));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, loc(v, lang)]));
  return value;
}

/* ------------------------------------------------------------ collect the jobs */
const jobs = [];
const recordings = new Map(); // key → { run job id, trace job id }
const checks = []; // exercises: { where, kind, job id }

function addRecording(code, stdin, files, withTrace, where) {
  const key = recordKey(code, stdin, files);
  if (recordings.has(key)) {
    if (withTrace) recordings.get(key).trace = recordings.get(key).trace || addJob(code, "trace", stdin, files, where);
    return;
  }
  recordings.set(key, { where, run: addJob(code, "run", stdin, files, where), trace: withTrace ? addJob(code, "trace", stdin, files, where) : null });
}

function addJob(code, mode, stdin, files, where, tests) {
  const id = jobs.length;
  jobs.push({ id, code, mode, stdin, files, tests, where });
  return id;
}

for (const lang of LANGS) {
  for (const lesson of lessons) {
    for (const raw of lesson.blocks) {
      const block = loc(raw, lang);
      const where = `${lang} ${lesson.id}/${block.id || block.t}`;
      const files = block.files || {};
      const stdin = block.stdin || [];
      if (block.t === "code") {
        // "runs": several recorded runs, each with its own input lines (for examples with input()).
        for (const lines of block.runs || [stdin]) addRecording(block.code, lines, files, block.trace !== false, where);
      }
      else if (block.t === "predict") addRecording(block.code, stdin, files, false, where);
      else if (block.t === "exercise") {
        checks.push({ where, expect: "pass", job: addJob(block.solution, "test", [], files, where, block.tests) });
        if (block.kind === "fix" || block.kind === "modify") checks.push({ where, expect: "fail", job: addJob(block.starter, "test", [], files, where, block.tests) });
        // "What happens when you run it?" for the broken code of a fix exercise.
        if (block.kind === "fix") {
          const io = (block.tests || []).find((t) => t.type === "io" && t.stdin && t.stdin.length);
          addRecording(block.starter, io ? io.stdin : [], files, false, where);
        }
      }
    }
  }
}

/* ------------------------------------------------------------ run them with Python */
const python = process.platform === "win32" ? "python" : "python3";
const run = spawnSync(python, [path.join(__dirname, "python", "recorder.py")], {
  input: JSON.stringify(jobs.map(({ where, ...job }) => job)),
  maxBuffer: 1 << 30,
  encoding: "utf8",
});
if (run.status !== 0) {
  console.error(run.stderr || run.error);
  process.exit(1);
}
const results = JSON.parse(run.stdout);

/* ------------------------------------------------------------ write recorded.js */
const problems = [];
const slimError = (e) => (e ? { type: e.type, message: e.message, line: e.line } : null);
/* Keep at most MAX_SHOWN characters of output (an endless loop is stopped by recorder.py anyway). */
const MAX_SHOWN = 3000;
function shorten(segments) {
  let left = MAX_SHOWN;
  const out = [];
  for (const [kind, text] of segments) {
    if (left <= 0) break;
    out.push([kind, text.slice(0, left)]);
    left -= text.length;
  }
  return out;
}
const recorded = {};
for (const [key, { where, run: runId, trace: traceId }] of recordings) {
  const r = results[runId];
  const entry = { status: r.status, out: shorten(r.segments || []) };
  if (r.error) entry.error = slimError(r.error);
  if (r.files && Object.keys(r.files).length) entry.files = r.files;
  if (traceId != null) {
    const t = results[traceId];
    entry.trace = { status: t.status, steps: t.steps || [], out: shorten(t.segments || []) };
    if (t.error) entry.trace.error = slimError(t.error);
  }
  if (r.error && r.error.type === "EOFError") problems.push(`${where}: uses input(), add "stdin" to the block`);
  recorded[key] = entry;
}

const header = `/*
 * recorded.js: GENERATED by tools/python-record.js. Don't edit by hand: change the lessons and
 * run "node tools/python-record.js" again.
 *
 * The output (and the steps for the step-by-step tracer) of every example and prediction, as
 * recorded with real Python. The website runs no code itself.
 *
 *   PY.recorded(code, stdin, files) → { status, out: [[kind, text]], error, files, trace } or null
 */
window.PY = window.PY || {};
`;
const body =
  header +
  `PY.recordKey = ${recordKey.toString()};\n` +
  `PY.recorded = (code, stdin, files) => PY.RECORDED[PY.recordKey(code, stdin, files)] || null;\n` +
  `PY.RECORDED = ${JSON.stringify(recorded)};\n`;
fs.writeFileSync(OUTPUT, body);

/* ------------------------------------------------------------ check the exercises */
for (const { where, expect, job } of checks) {
  const r = results[job];
  const passed = r.status === "ok" && r.tests && r.tests.every((t) => t.ok);
  if (expect === "pass" && !passed) problems.push(`${where}: the model solution fails ${JSON.stringify(r.error || (r.tests || []).filter((t) => !t.ok)).slice(0, 300)}`);
  if (expect === "fail" && passed) problems.push(`${where}: the starting code already passes every test`);
}

console.log(`Recorded ${recordings.size} programs (${(body.length / 1024).toFixed(0)} KB), checked ${checks.length} exercise versions.`);
if (problems.length) {
  console.log("\nProblems:\n- " + problems.join("\n- "));
  process.exitCode = 1;
} else console.log("No problems.");
