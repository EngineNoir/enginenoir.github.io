/*
 * hud.js — fills in the "flags found" counter in the top bar of every
 * challenge page:  <span class="hud-counter" data-hud-count>…</span>
 *
 * Depends on: flag-data.js, progress.js
 */
(function () {
  "use strict";

  const counter = document.querySelector("[data-hud-count]");
  if (!counter || !window.CTFProgress || !window.CTFProgress.isSupported()) return;

  const data = window.CTF_DATA;
  const label = document.documentElement.lang === "nl" ? "vlaggen" : "flags";
  const scored = (indexes) => indexes.filter((i) => data.flags[i].mission !== "test").length;
  const total = data.flags.filter((f) => f.mission !== "test").length;

  window.CTFProgress.load().then((found) => {
    counter.textContent = `${scored(found)}/${total} ${label}`;
  });
})();
