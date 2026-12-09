#!/usr/bin/env node
/*
 * hash-flags.js — generate verifiers for js/ctf/flag-data.js
 *
 * The flag submission page never contains the flags themselves. Instead it
 * stores a "verifier" for every flag:
 *
 *     key      = first 32 hex chars of SHA-256(SALT + "|" + normalisedFlag)
 *     verifier = SHA-256(key)
 *
 * When a student submits a flag the page computes the key, hashes it again and
 * compares the result with the verifiers. Only the *key* is saved in the
 * progress cookie, so:
 *   - the cookie cannot be turned back into a flag (SHA-256 is one-way), and
 *   - the cookie cannot be forged by copying values from the page's JS,
 *     because the page only knows the verifiers, not the keys.
 *
 * Usage (run from the repository root):
 *
 *     node tools/hash-flags.js "zcc{my_new_flag}" "zcc{another_flag}"
 *
 * Paste the printed verifier(s) into the FLAGS list in js/ctf/flag-data.js.
 * Never commit plaintext flags to that file.
 */

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const dataFile = path.join(__dirname, "..", "js", "ctf", "flag-data.js");
const saltMatch = fs.readFileSync(dataFile, "utf8").match(/salt:\s*"([^"]+)"/);

if (!saltMatch) {
  console.error("Could not find `salt: \"...\"` in " + dataFile);
  process.exit(1);
}

const SALT = saltMatch[1];
const sha256 = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");

const flags = process.argv.slice(2);
if (flags.length === 0) {
  console.log('Usage: node tools/hash-flags.js "zcc{flag_one}" "zcc{flag_two}" ...');
  process.exit(0);
}

for (const flag of flags) {
  const normalised = flag.trim().toLowerCase();
  const key = sha256(SALT + "|" + normalised).slice(0, 32);
  console.log(`${flag}\n  verifier: "${sha256(key)}"\n`);
}
