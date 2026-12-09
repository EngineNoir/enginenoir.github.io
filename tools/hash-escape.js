#!/usr/bin/env node
/*
 * hash-escape.js — make the answer checks for js/escaperoom/levels.js
 *
 * The escape room never contains its answers. For each accepted answer it stores
 *     v = SHA-256(key)            key = first 32 hex chars of SHA-256(salt|levelId|normalisedAnswer)
 *     f = letter XOR SHA-256("fragment|" + key)     (the code letter this layer unlocks)
 * The page checks an answer by computing the key and comparing SHA-256(key) with v.
 * Only the key is saved as progress, so progress can't be turned back into answers.
 *
 * Usage (from the repository root):
 *
 *     node tools/hash-escape.js <levelId> <letter> "<answer>" ["<other accepted answer>" ...]
 *
 * Example:
 *     node tools/hash-escape.js caesar K "weak encryption" "slechte versleuteling"
 *
 * Paste the printed lines into the `answers` list of that level. Use "" as the letter
 * for a level that unlocks no letter (the final level).
 * Never commit the plain answers to the repository.
 */

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "..", "js", "escaperoom", "levels.js");
const saltMatch = fs.readFileSync(dataFile, "utf8").match(/ER\.SALT\s*=\s*"([^"]+)"/);
if (!saltMatch) {
  console.error(`Could not find ER.SALT = "..." in ${dataFile}`);
  process.exit(1);
}
const SALT = saltMatch[1];

const [levelId, letter, ...answers] = process.argv.slice(2);
if (!levelId || letter === undefined || answers.length === 0) {
  console.log('Usage: node tools/hash-escape.js <levelId> <letter> "<answer>" ["<answer>" ...]');
  process.exit(0);
}

const sha256 = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");

/* Must match ER.normalize in js/escaperoom/core.js */
const normalize = (text) =>
  String(text).normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[\s"'`´‘’“”]/g, "");

for (const answer of answers) {
  const key = sha256(`${SALT}|${levelId}|${normalize(answer)}`).slice(0, 32);
  const mask = Buffer.from(sha256(`fragment|${key}`), "hex");
  const letterBytes = Buffer.from(letter, "utf8");
  const f = Buffer.from(letterBytes.map((b, i) => b ^ mask[i])).toString("hex");
  console.log(`      { v: "${sha256(key)}", f: "${f}" }, // ${levelId}`);
}
