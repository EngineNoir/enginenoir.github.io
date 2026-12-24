/*
 * sections.js: the home page shows one section at a time.
 *
 * The address decides which one: index.html (or #home) is the selection screen, and
 * #projects, #personal and #links are the sections. css/site.css hides the rest, based
 * on <html data-view="...">. Without JavaScript nothing is hidden and the links just scroll.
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

  function markNav() {
    document.querySelectorAll('.site-nav a[href^="#"]').forEach(function (link) {
      if (link.getAttribute("href") === "#" + root.dataset.view) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  root.dataset.view = viewFromHash() || "home";
  document.addEventListener("DOMContentLoaded", markNav);

  window.addEventListener("hashchange", function () {
    var view = viewFromHash();
    if (!view || view === root.dataset.view) return;
    root.dataset.view = view;
    markNav();
    window.scrollTo({ top: 0, behavior: "instant" });
    // move the keyboard and screen reader position to the new section
    document.querySelector("#" + view + " [tabindex='-1']").focus({ preventScroll: true });
  });
})();
