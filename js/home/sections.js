/*
 * sections.js: the home page shows one section at a time.
 *
 * The address decides which one: index.html (or #home) is the selection screen, and
 * #projects, #personal and #links are the sections. css/site.css hides the rest, based
 * on <html data-view="...">. Without JavaScript nothing is hidden and the links just scroll.
 *
 * The language switch (links with data-keep-hash) opens the same section in the other language.
 * Used by index.html and index_nl.html.
 *
 * Loaded in <head> without defer, so the right section is there from the first paint.
 */
(function () {
  "use strict";

  var VIEWS = ["home", "projects", "personal", "links"];
  var root = document.documentElement;

  function viewFromHash() {
    var id = location.hash.slice(1);
    if (id === "") return "home";
    return VIEWS.indexOf(id) >= 0 ? id : null; // null: another anchor, such as the skip link
  }

  function updateLinks() {
    document.querySelectorAll("a[data-keep-hash]").forEach(function (link) {
      link.hash = root.dataset.view === "home" ? "" : root.dataset.view;
    });
    document.querySelectorAll('.site-nav a[href^="#"]').forEach(function (link) {
      if (link.getAttribute("href") === "#" + root.dataset.view) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  root.dataset.view = viewFromHash() || "home";
  document.addEventListener("DOMContentLoaded", updateLinks);

  window.addEventListener("hashchange", function () {
    var view = viewFromHash();
    if (!view || view === root.dataset.view) return;
    root.dataset.view = view;
    updateLinks();
    window.scrollTo({ top: 0, behavior: "instant" });
    // move the keyboard and screen reader position to the new section
    document.querySelector("#" + view + " [tabindex='-1']").focus({ preventScroll: true });
  });
})();
