/*
 * progress.js — checks flags and remembers found flags in a cookie.
 *
 * Depends on: flag-data.js (window.CTF_DATA)
 * Exposes:    window.CTFProgress
 *
 * How it works (see also tools/hash-flags.js):
 *   key      = first 32 hex chars of SHA-256(salt + "|" + flag)
 *   verifier = SHA-256(key)
 *
 * flag-data.js only contains verifiers. A submitted flag is correct when
 * SHA-256(key) equals one of them. The cookie only stores keys.
 *   - A key cannot be reversed into the flag (one-way hash).
 *   - A key cannot be guessed from the verifiers in this page's source,
 *     so copying values from the JS into the cookie does not work either.
 * On page load every key in the cookie is verified again, so a tampered
 * cookie value is simply ignored.
 *
 * Note: crypto.subtle needs a secure context (https:// or localhost).
 */
(function () {
  "use strict";

  const COOKIE_NAME = "ctf_progress";
  const ALIAS_COOKIE = "ctf_alias";
  const COOKIE_DAYS = 365;
  const data = window.CTF_DATA;

  /* ---------- small cookie helpers ---------- */

  function readCookie(name) {
    const prefix = name + "=";
    const part = document.cookie.split("; ").find((c) => c.startsWith(prefix));
    return part ? decodeURIComponent(part.slice(prefix.length)) : "";
  }

  function writeCookie(name, value) {
    const maxAge = COOKIE_DAYS * 24 * 60 * 60;
    // path=/ so the English and Dutch pages share the same progress.
    document.cookie =
      `${name}=${encodeURIComponent(value)}; max-age=${maxAge}; path=/; SameSite=Lax`;
  }

  function deleteCookie(name) {
    document.cookie = `${name}=; max-age=0; path=/; SameSite=Lax`;
  }

  /* ---------- hashing ---------- */

  async function sha256Hex(text) {
    const bytes = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  function normalise(flag) {
    return flag.trim().toLowerCase();
  }

  async function keyForFlag(flag) {
    const hash = await sha256Hex(data.salt + "|" + normalise(flag));
    return hash.slice(0, 32);
  }

  /** Returns the flag number for a key, or -1 if the key is not valid. */
  async function indexForKey(key) {
    if (!/^[0-9a-f]{32}$/.test(key)) return -1;
    const verifier = await sha256Hex(key);
    return data.flags.findIndex((f) => f.verifier === verifier);
  }

  /* ---------- state ---------- */

  // Map of flag number -> key, for every flag found so far.
  const found = new Map();

  function saveCookie() {
    const keys = [...found.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]);
    if (keys.length) writeCookie(COOKIE_NAME, keys.join("."));
    else deleteCookie(COOKIE_NAME);
  }

  /** Reads and re-verifies the cookie. Resolves to a sorted list of flag numbers. */
  async function load() {
    found.clear();
    const keys = readCookie(COOKIE_NAME).split(".").filter(Boolean);
    for (const key of keys) {
      const index = await indexForKey(key);
      if (index !== -1) found.set(index, key);
    }
    return foundIndexes();
  }

  /**
   * Checks a submitted flag.
   * Resolves to { status: "new" | "duplicate" | "wrong", index }.
   */
  async function submit(flag) {
    if (!flag || !flag.trim()) return { status: "wrong", index: -1 };
    const key = await keyForFlag(flag);
    const index = await indexForKey(key);
    if (index === -1) return { status: "wrong", index };
    if (found.has(index)) return { status: "duplicate", index };
    found.set(index, key);
    saveCookie();
    return { status: "new", index };
  }

  function reset() {
    found.clear();
    deleteCookie(COOKIE_NAME);
  }

  function foundIndexes() {
    return [...found.keys()].sort((a, b) => a - b);
  }

  /** Number of keys in the cookie, without verifying (cheap, for page headers). */
  function quickCount() {
    return readCookie(COOKIE_NAME).split(".").filter(Boolean).length;
  }

  window.CTFProgress = {
    isSupported: () => Boolean(window.crypto && crypto.subtle),
    load,
    submit,
    reset,
    foundIndexes,
    quickCount,
    total: data.flags.length,
    getAlias: () => readCookie(ALIAS_COOKIE),
    setAlias: (alias) => writeCookie(ALIAS_COOKIE, alias),
  };
})();
