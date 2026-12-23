#!/usr/bin/env node
/*
 * nl-check.js: checks that the Dutch content files match the English ones.
 *
 *   node tools/nl-check.js
 *
 * Every folder js/<course>/content/nl/ holds a Dutch copy of each file in js/<course>/content/.
 * Only the texts people read are translated. This tool loads both versions and checks that:
 *   - every English content file has a Dutch version;
 *   - both have the same structure (the same keys, the same number of items in each list);
 *   - everything that is not prose (ids, code, outputs, answers, tests, links, numbers) is identical,
 *     except links to another course page, which go to its Dutch page (learn.html → learn_nl.html);
 *   - every translated text keeps the same `code` spans, [@source] citations and (links) as the
 *     English text, in any order. Code and recorded outputs are keyed on the exact code, so a code
 *     span that changes in translation would no longer match what the learner sees in the example.
 *
 * It exits with status 1 when it finds a problem.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");

// Keys whose strings are prose (translated). Their items and sub-objects are prose too.
const PROSE = new Set([
  "text", "title", "items", "rows", "explain", "goals", "task", "hints", "ideas", "q", "after", "steps",
  "summary", "head", "intro", "stretch", "explainSolution", "note", "p", "tryThis", "h", "list", "caption",
  "kicker", "options", "label", "why", "desc", "lead", "question", "varies",
]);

const marks = (text) =>
  [...text.matchAll(/(`+)(?!`)[\s\S]*?[^`]\1(?!`)|\[@[^\]]+\]|\]\([^)]+\)/g)].map((m) => m[0]).sort().join(" | ");

/* Runs one content file in an empty page-like context and returns what it defined. */
function load(file) {
  const context = { AI: { chapters: [] }, Course: { lessons: [] }, console };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(file, "utf8"), context, { filename: file });
  delete context.window;
  delete context.console;
  return JSON.parse(JSON.stringify(context)); // plain data only, as the pages use it
}

function compare(en, nl, where, prose, problems) {
  const say = (message) => problems.push(`${where}: ${message}`);
  if (typeof en !== typeof nl || Array.isArray(en) !== Array.isArray(nl) || (en === null) !== (nl === null)) {
    return say("a different kind of value");
  }
  if (typeof en === "string") {
    if (prose) {
      if (marks(en) !== marks(nl)) say(`code, citations or links differ\n    en: ${marks(en)}\n    nl: ${marks(nl)}`);
    } else if (en !== nl && en.replace(/learn\.html/g, "learn_nl.html") !== nl) {
      say(`differs but is not prose\n    en: ${en.slice(0, 120)}\n    nl: ${nl.slice(0, 120)}`);
    }
    return;
  }
  if (en === null || typeof en !== "object") {
    if (en !== nl) say(`differs: ${en} against ${nl}`);
    return;
  }
  if (Array.isArray(en)) {
    if (en.length !== nl.length) return say(`${en.length} items in English, ${nl.length} in Dutch`);
    en.forEach((item, i) => compare(item, nl[i], `${where}[${i}]`, prose, problems));
    return;
  }
  const keys = Object.keys(en).sort().join(",");
  if (keys !== Object.keys(nl).sort().join(",")) return say(`different keys: ${keys} against ${Object.keys(nl).sort().join(",")}`);
  // A block's own id names it in the messages, so problems are easy to find.
  for (const key of Object.keys(en)) {
    const name = en.id ? `${where}{${en.id}}.${key}` : `${where}.${key}`;
    // a solution in plain text (a calculation in words, not code) is translated too
    const words = key === "solution" && en.lang === "text";
    compare(en[key], nl[key], name, prose || words || PROSE.has(key), problems);
  }
}

let problems = [];
let files = 0;
for (const course of fs.readdirSync(path.join(ROOT, "js")).sort()) {
  const content = path.join(ROOT, "js", course, "content");
  const dutch = path.join(content, "nl");
  if (!fs.existsSync(dutch)) continue;
  for (const name of fs.readdirSync(content).filter((f) => f.endsWith(".js")).sort()) {
    if (name === "recorded.js") continue; // outputs are keyed on code and shared by both languages
    const where = `js/${course}/content/nl/${name}`;
    if (!fs.existsSync(path.join(dutch, name))) {
      problems.push(`${where}: missing`);
      continue;
    }
    try {
      compare(load(path.join(content, name)), load(path.join(dutch, name)), where, false, problems);
      files++;
    } catch (error) {
      problems.push(`${where}: ${error.message}`);
    }
  }
}

for (const problem of problems) console.log(problem);
console.log(`${files} Dutch content files checked, ${problems.length} problem(s).`);
process.exit(problems.length ? 1 : 0);
