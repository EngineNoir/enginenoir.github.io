/*
 * sim/ui.js: small building blocks for the simulated desktops.
 *
 *   OS.sim.icon(kind)                  a simple drawn icon (svg): files, terminal, taskmgr, editor,
 *                                      settings, trash, folder, file, app, disk, start, search
 *   OS.sim.dialog(screen, options)     a message box inside the simulated screen; returns a Promise
 *                                      with the label of the button that was pressed
 *   OS.sim.appName(machine, app)       "File Explorer", "Finder", "Files", … in the page language
 *   OS.sim.appIcon(machine, app)       the kind of icon a program has on this system (Finder has its own)
 *
 * The icons are our own simple drawings, not the logos or icons of the real systems.
 */
window.OS = window.OS || {};
OS.sim = OS.sim || {};

(function () {
  const NS = "http://www.w3.org/2000/svg";

  function svg(children, viewBox) {
    const node = document.createElementNS(NS, "svg");
    node.setAttribute("viewBox", viewBox || "0 0 24 24");
    node.setAttribute("aria-hidden", "true");
    node.setAttribute("focusable", "false");
    for (const [tag, attrs] of children) {
      const child = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(attrs)) child.setAttribute(k, v);
      node.append(child);
    }
    return node;
  }

  /* Each icon is a few shapes. "currentColor" follows the CSS colour of the icon's box. */
  const SHAPES = {
    files: [["path", { d: "M3 6h7l2 2h9v11H3z", fill: "currentColor" }], ["path", { d: "M3 9h18", stroke: "rgba(0,0,0,.25)", "stroke-width": "1.2" }]],
    folder: [["path", { d: "M3 6h7l2 2h9v11H3z", fill: "currentColor" }]],
    file: [["path", { d: "M6 3h8l4 4v14H6z", fill: "currentColor" }], ["path", { d: "M14 3v4h4", fill: "none", stroke: "rgba(0,0,0,.3)", "stroke-width": "1.2" }], ["path", { d: "M8.5 11h7M8.5 14h7M8.5 17h5", stroke: "rgba(0,0,0,.35)", "stroke-width": "1.2" }]],
    app: [["rect", { x: "4", y: "4", width: "16", height: "16", rx: "4", fill: "currentColor" }], ["circle", { cx: "12", cy: "12", r: "3.5", fill: "rgba(255,255,255,.8)" }]],
    terminal: [["rect", { x: "3", y: "4", width: "18", height: "16", rx: "2", fill: "currentColor" }], ["path", { d: "M7 9l3 3-3 3M12 15h5", fill: "none", stroke: "#fff", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" }]],
    taskmgr: [["rect", { x: "3", y: "4", width: "18", height: "16", rx: "2", fill: "currentColor" }], ["path", { d: "M6 15l3-4 3 2 3-5 3 3", fill: "none", stroke: "#fff", "stroke-width": "1.8", "stroke-linecap": "round", "stroke-linejoin": "round" }]],
    editor: [["path", { d: "M6 3h12v18H6z", fill: "currentColor" }], ["path", { d: "M9 8h6M9 11h6M9 14h4", stroke: "#fff", "stroke-width": "1.5", "stroke-linecap": "round" }]],
    settings: [["circle", { cx: "12", cy: "12", r: "8", fill: "currentColor" }], ["circle", { cx: "12", cy: "12", r: "3", fill: "#fff" }], ["path", { d: "M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3", stroke: "currentColor", "stroke-width": "2.2" }]],
    trash: [["path", { d: "M5 7h14l-1.2 14H6.2z", fill: "currentColor" }], ["path", { d: "M3.5 7h17M9 4h6", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" }]],
    disk: [["rect", { x: "3", y: "7", width: "18", height: "10", rx: "2", fill: "currentColor" }], ["circle", { cx: "17", cy: "12", r: "1.3", fill: "#fff" }]],
    start: [["rect", { x: "4", y: "4", width: "7", height: "7", rx: "1", fill: "currentColor" }], ["rect", { x: "13", y: "4", width: "7", height: "7", rx: "1", fill: "currentColor", opacity: ".75" }], ["rect", { x: "4", y: "13", width: "7", height: "7", rx: "1", fill: "currentColor", opacity: ".75" }], ["rect", { x: "13", y: "13", width: "7", height: "7", rx: "1", fill: "currentColor", opacity: ".5" }]],
    grid: [["circle", { cx: "6", cy: "6", r: "2", fill: "currentColor" }], ["circle", { cx: "12", cy: "6", r: "2", fill: "currentColor" }], ["circle", { cx: "18", cy: "6", r: "2", fill: "currentColor" }], ["circle", { cx: "6", cy: "12", r: "2", fill: "currentColor" }], ["circle", { cx: "12", cy: "12", r: "2", fill: "currentColor" }], ["circle", { cx: "18", cy: "12", r: "2", fill: "currentColor" }], ["circle", { cx: "6", cy: "18", r: "2", fill: "currentColor" }], ["circle", { cx: "12", cy: "18", r: "2", fill: "currentColor" }], ["circle", { cx: "18", cy: "18", r: "2", fill: "currentColor" }]],
    search: [["circle", { cx: "10.5", cy: "10.5", r: "6", fill: "none", stroke: "currentColor", "stroke-width": "2" }], ["path", { d: "M15 15l5 5", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round" }]],
    home: [["path", { d: "M4 11l8-7 8 7v9H4z", fill: "currentColor" }]],
    computer: [["rect", { x: "3", y: "4", width: "18", height: "12", rx: "1.5", fill: "currentColor" }], ["path", { d: "M8 20h8M12 16v4", stroke: "currentColor", "stroke-width": "2" }]],
    // Finder: a two-tone face (our own drawing). The light half is the face seen from the front, the
    // dark half the same face in profile; the eyes and the smile cross the line between them.
    finder: [
      ["rect", { x: "2.5", y: "2.5", width: "19", height: "19", rx: "4.5", fill: "#1e6fd9" }],
      ["path", { d: "M7 2.5h6.2c-1.6 3.4-2.4 6.6-2.4 9.6h2.6c-.2 3.2.2 6.3 1.1 9.4H7a4.5 4.5 0 0 1-4.5-4.5V7A4.5 4.5 0 0 1 7 2.5z", fill: "#8fd3ff" }],
      ["path", { d: "M8 8.2v2.4M16.2 8.2v2.4", stroke: "#0b2545", "stroke-width": "1.5", "stroke-linecap": "round" }],
      ["path", { d: "M6.6 15.4c3.2 2.4 7.6 2.4 10.8 0", fill: "none", stroke: "#0b2545", "stroke-width": "1.4", "stroke-linecap": "round" }],
    ],
    // Mission Control and Task View: windows side by side.
    overview: [["rect", { x: "2.5", y: "4", width: "8.5", height: "7", rx: "1.2", fill: "currentColor" }], ["rect", { x: "13", y: "4", width: "8.5", height: "7", rx: "1.2", fill: "currentColor", opacity: ".8" }], ["rect", { x: "2.5", y: "13", width: "8.5", height: "7", rx: "1.2", fill: "currentColor", opacity: ".8" }], ["rect", { x: "13", y: "13", width: "8.5", height: "7", rx: "1.2", fill: "currentColor", opacity: ".6" }]],
    taskview: [["rect", { x: "3", y: "6", width: "11", height: "12", rx: "1.5", fill: "none", stroke: "currentColor", "stroke-width": "1.8" }], ["path", { d: "M17 8v8M20.5 9.5v5", stroke: "currentColor", "stroke-width": "1.8", "stroke-linecap": "round" }]],
    picture: [["rect", { x: "3", y: "5", width: "18", height: "14", rx: "1.5", fill: "currentColor" }], ["path", { d: "M5 17l5-6 4 4 2-2 3 4z", fill: "rgba(255,255,255,.75)" }]],
  };

  OS.sim.icon = function (kind, cls) {
    const box = OS.el("span", { class: "os-ico is-" + kind + (cls ? " " + cls : "") });
    box.append(svg(SHAPES[kind] || SHAPES.app));
    return box;
  };

  /* What kind of icon a file or folder gets. */
  OS.sim.entryIcon = function (entry) {
    if (entry.type === "dir") return /\.(app|kext)$/.test(entry.name) ? "app" : "folder";
    if (/\.(png|jpe?g|gif)$/i.test(entry.name)) return "picture";
    if (/\.(exe|deb|dmg|sys|ko|dll)$/i.test(entry.name)) return "app";
    return "file";
  };

  OS.sim.appName = (machine, app) => OS.L(machine.profile.apps[app].name);
  OS.sim.appIcon = (machine, app) => (app === "files" && machine.profile.id === "macos" ? "finder" : app);

  OS.addText({
    dlgOk: { en: "OK", nl: "OK" },
    dlgCancel: { en: "Cancel", nl: "Annuleren" },
  });

  /* A message box inside the simulated screen. buttons: [{ label, value, primary, danger }] */
  OS.sim.dialog = function (screen, { title, text, buttons, input }) {
    return new Promise((resolve) => {
      const field = input ? OS.el("input", { type: "text", class: "os-dlg-input", value: input.value || "", attrs: { "aria-label": input.label || title, spellcheck: "false" } }) : null;
      const done = (value) => {
        layer.remove();
        resolve(field && value !== null ? { value, text: field.value } : value);
      };
      const list = buttons || [{ label: OS.t("dlgOk"), value: true, primary: true }];
      const box = OS.el(
        "div",
        { class: "os-dlg", attrs: { role: "alertdialog", "aria-modal": "true", "aria-label": title } },
        OS.el("p", { class: "os-dlg-title", text: title }),
        text ? OS.el("p", { class: "os-dlg-text" }, OS.rich(text)) : null,
        field,
        OS.el("div", { class: "os-dlg-buttons" }, list.map((b) => OS.el("button", { type: "button", class: "os-dlg-btn" + (b.primary ? " is-primary" : "") + (b.danger ? " is-danger" : ""), text: b.label, on: { click: () => done(b.value) } })))
      );
      const layer = OS.el("div", { class: "os-dlg-layer" }, box);
      layer.addEventListener("keydown", (e) => {
        if (e.key === "Escape") done(null);
        if (e.key === "Enter" && field) done(list.find((b) => b.primary).value);
      });
      screen.append(layer);
      (field || box.querySelector(".is-primary") || box.querySelector("button")).focus();
      if (field) field.select();
    });
  };
})();
