/*
 * sim/overview.js: the parts of a simulated desktop that show more than one window at a time.
 *
 *   OS.sim.overview(ctx)    Activities overview (Linux), Mission Control (macOS), Task View (Windows):
 *                           all windows of a workspace side by side, and the workspaces themselves
 *   OS.sim.search(ctx, …)   search for programs and files (the overview on Linux, Spotlight on macOS,
 *                           the search box on Windows)
 *   OS.sim.lockScreen(ctx)  the lock screen: the session keeps running behind it
 *
 * ctx comes from sim/desktop.js. It gives the machine, the screen, the list of windows and what you
 * can do with them (focus, close, launch, and the workspaces in ctx.spaces).
 *
 * Workspaces work like on the real systems:
 *   Linux (GNOME)  there is always one empty workspace at the end; empty ones in between disappear
 *   macOS          Spaces: "Desktop 1", "Desktop 2", …; add one with + in Mission Control
 *   Windows        virtual desktops: "Desktop 1", …; add one with "New desktop" in Task View
 */
window.OS = window.OS || {};
OS.sim = OS.sim || {};

OS.addText({
  ovLinux: { en: "Activities overview", nl: "Activiteitenoverzicht" },
  ovMac: { en: "Mission Control", nl: "Mission Control" },
  ovWindows: { en: "Task View", nl: "Taakweergave" },
  wsLinux: { en: "Workspace {n}", nl: "Werkblad {n}" },
  wsDesktop: { en: "Desktop {n}", nl: "Bureaublad {n}" },
  wsAddMac: { en: "Add a desktop", nl: "Voeg een bureaublad toe" },
  wsAddWindows: { en: "New desktop", nl: "Nieuw bureaublad" },
  wsRemove: { en: "Remove {name}", nl: "Verwijder {name}" },
  wsEmpty: { en: "No windows here. Open a program, or drag a window here from another workspace.", nl: "Hier zijn geen vensters. Open een programma, of sleep een venster hierheen vanaf een ander werkblad." },
  wsEmptyDesk: { en: "No windows here. Open a program, or drag a window here from another desktop.", nl: "Hier zijn geen vensters. Open een programma, of sleep een venster hierheen vanaf een ander bureaublad." },
  wsMoveNext: { en: "Move to the next workspace", nl: "Verplaats naar het volgende werkblad" },
  wsMoveNextDesk: { en: "Move to the next desktop", nl: "Verplaats naar het volgende bureaublad" },
  wsTipLinux: { en: "Ctrl+Alt+← / → switches workspace, Ctrl+Alt+Shift+← / → takes the active window along. Drag a window onto a workspace at the top to move it.", nl: "Ctrl+Alt+← / → wisselt van werkblad, Ctrl+Alt+Shift+← / → neemt het actieve venster mee. Sleep een venster naar een werkblad bovenaan om het te verplaatsen." },
  wsTipMac: { en: "Ctrl+↑ opens Mission Control, Ctrl+← / → switches desktop. Drag a window onto a desktop at the top to move it.", nl: "Ctrl+↑ opent Mission Control, Ctrl+← / → wisselt van bureaublad. Sleep een venster naar een bureaublad bovenaan om het te verplaatsen." },
  wsTipWindows: { en: "Ctrl+Win+← / → switches desktop. Drag a window onto a desktop at the bottom to move it.", nl: "Ctrl+Win+← / → wisselt van bureaublad. Sleep een venster naar een bureaublad onderaan om het te verplaatsen." },
  srLinux: { en: "Type to search", nl: "Typ om te zoeken" },
  srMac: { en: "Spotlight Search", nl: "Spotlight-zoekopdracht" },
  srWindows: { en: "Type here to search", nl: "Typ hier om te zoeken" },
  srApps: { en: "Programs", nl: "Programma's" },
  srFiles: { en: "Files and folders", nl: "Bestanden en mappen" },
  srNone: { en: "No results for “{q}”.", nl: "Geen resultaten voor ‘{q}’." },
  lkLock: { en: "Lock", nl: "Vergrendelen" },
  lkLockMac: { en: "Lock Screen", nl: "Vergrendel scherm" },
  lkUnlock: { en: "Unlock", nl: "Ontgrendel" },
  lkSignIn: { en: "Sign in", nl: "Aanmelden" },
  lkNote: { en: "The screen is locked, but your session keeps running: your windows are still open behind it. (In this simulation there is no password.)", nl: "Het scherm is vergrendeld, maar je sessie loopt door: je vensters zijn er nog, erachter. (In deze simulatie is er geen wachtwoord.)" },
});

(function () {
  const sysText = (sys, linux, mac, windows) => OS.t(sys === "linux" ? linux : sys === "macos" ? mac : windows);

  /* ================================================================ search */
  OS.sim.search = function (ctx, { cls, onPick } = {}) {
    const { machine, sys } = ctx;
    const fs = machine.fs;
    const input = OS.el("input", { type: "search", class: "os-sr-input", attrs: { "aria-label": sysText(sys, "srLinux", "srMac", "srWindows"), placeholder: sysText(sys, "srLinux", "srMac", "srWindows"), spellcheck: "false", autocomplete: "off" } });
    const results = OS.el("div", { class: "os-sr-results", attrs: { role: "list" } });
    const el = OS.el("div", { class: "os-search " + (cls || "") }, OS.el("div", { class: "os-sr-field" }, OS.sim.icon("search"), input), results);
    let first = null;

    /* Files and folders under the home folder whose name contains the text (not hidden ones). */
    function findFiles(q) {
      const hits = [];
      const walk = (path, depth) => {
        let list;
        try {
          list = fs.list(path);
        } catch (e) {
          return;
        }
        for (const e of list) {
          if (fs.isHidden(e, true) || hits.length >= 6) continue;
          if (e.name.toLowerCase().includes(q)) hits.push({ entry: e, path: path.concat(e.name) });
          if (e.type === "dir" && depth < 4) walk(path.concat(e.name), depth + 1);
        }
      };
      walk(fs.home.slice(), 0);
      return hits;
    }

    function render() {
      const q = input.value.trim().toLowerCase();
      first = null;
      results.replaceChildren();
      el.classList.toggle("has-query", Boolean(q));
      if (!q) return;
      const apps = ctx.apps.filter((a) => OS.sim.appName(machine, a).toLowerCase().includes(q) || machine.profile.apps[a].process.toLowerCase().includes(q));
      const files = findFiles(q);
      const row = (iconNode, label, sub, run) => {
        const b = OS.el("button", { type: "button", class: "os-sr-item", attrs: { role: "listitem" }, on: { click: () => (run(), onPick && onPick()) } }, iconNode, OS.el("span", { class: "os-sr-label", text: label }), sub ? OS.el("span", { class: "os-sr-sub", text: sub }) : null);
        if (!first) first = b;
        return b;
      };
      if (apps.length) OS.append(results, OS.el("p", { class: "os-sr-head", text: OS.t("srApps") }), apps.map((a) => row(ctx.appIcon(a), OS.sim.appName(machine, a), null, () => ctx.launch(a))));
      if (files.length)
        OS.append(
          results,
          OS.el("p", { class: "os-sr-head", text: OS.t("srFiles") }),
          files.map(({ entry, path }) => row(OS.sim.icon(OS.sim.entryIcon(entry)), entry.name, fs.format(path.slice(0, -1)), () => (entry.type === "dir" ? ctx.open("files", path) : ctx.open("editor", path))))
        );
      if (!apps.length && !files.length) results.append(OS.el("p", { class: "os-sr-none", text: OS.t("srNone", { q: input.value.trim() }) }));
      machine.action("search", { q });
    }

    input.addEventListener("input", render);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && first) {
        e.preventDefault();
        first.click();
      }
    });
    return {
      el,
      input,
      clear() {
        input.value = "";
        render();
      },
      focus: () => input.focus({ preventScroll: true }),
      hasQuery: () => Boolean(input.value.trim()),
    };
  };

  /* ================================================================ overview */
  OS.sim.overview = function (ctx) {
    const { machine, sys, screen, spaces } = ctx;
    const el = OS.el("div", { class: `os-overview is-${sys}`, hidden: true, attrs: { role: "dialog", "aria-label": sysText(sys, "ovLinux", "ovMac", "ovWindows") } });
    const search = sys === "linux" ? OS.sim.search(ctx, { cls: "is-overview", onPick: () => hide() }) : null;
    let isOpen = false;
    if (search) search.input.addEventListener("input", () => renderBody());

    const strip = OS.el("div", { class: "os-ov-spaces" });
    const body = OS.el("div", { class: "os-ov-windows" });
    const tip = OS.el("p", { class: "os-ov-tip", text: sysText(sys, "wsTipLinux", "wsTipMac", "wsTipWindows") });
    // Fedora's plain GNOME has no dock on the desktop: the dash is at the bottom of the overview.
    const dash = ctx.overviewDash ? ctx.overviewDash() : null;
    OS.append(el, search ? search.el : null, sys === "windows" ? null : strip, body, sys === "windows" ? strip : null, dash, tip);

    // A click on the empty background closes the overview, as on the real systems.
    el.addEventListener("click", (e) => {
      if (e.target === el || e.target === body) hide();
    });

    /* A window can be dragged onto a workspace (HTML drag and drop), or moved with its ⇥ button. */
    function dropTarget(node, index) {
      node.addEventListener("dragover", (e) => {
        if (![...e.dataTransfer.types].includes("text/x-os-win")) return;
        e.preventDefault();
        node.classList.add("is-drop");
      });
      node.addEventListener("dragleave", () => node.classList.remove("is-drop"));
      node.addEventListener("drop", (e) => {
        e.preventDefault();
        node.classList.remove("is-drop");
        const w = ctx.wins.find((x) => String(x.id) === e.dataTransfer.getData("text/x-os-win"));
        if (w) spaces.move(w, index);
        render();
      });
    }

    function thumb(i) {
      const minis = OS.el("span", { class: "os-ov-minis" });
      for (const w of ctx.wins.filter((x) => x.ws === i && !x.min)) {
        const [x, y, width, height] = w.max ? [0, 0, 100, 100] : w.box;
        const mini = OS.el("span", { class: "os-ov-mini" }, ctx.appIcon(w.app));
        mini.style.left = Math.max(0, x) + "%";
        mini.style.top = y + "%";
        mini.style.width = Math.min(width, 100 - Math.max(0, x)) + "%";
        mini.style.height = Math.min(height, 100 - y) + "%";
        minis.append(mini);
      }
      const name = spaces.name(i);
      const pick = OS.el(
        "button",
        { type: "button", class: "os-ov-thumb", attrs: { "aria-label": name, "aria-current": i === spaces.current() ? "true" : "false", title: name }, on: { click: () => (spaces.switchTo(i), render()) } },
        minis,
        sys !== "linux" ? OS.el("span", { class: "os-ov-name", text: name }) : null
      );
      const box = OS.el("div", { class: "os-ov-space" }, pick);
      if (spaces.editable && spaces.count() > 1) box.append(OS.el("button", { type: "button", class: "os-ov-remove", text: "×", attrs: { "aria-label": OS.t("wsRemove", { name }), title: OS.t("wsRemove", { name }) }, on: { click: () => (spaces.remove(i), render()) } }));
      dropTarget(pick, i);
      return box;
    }

    const moveKey = sys === "linux" ? "wsMoveNext" : "wsMoveNextDesk";
    function card(w) {
      const title = w.content.title();
      const node = OS.el(
        "div",
        { class: "os-ov-card" + (w.min ? " is-min" : ""), attrs: { draggable: "true" } },
        OS.el(
          "button",
          { type: "button", class: "os-ov-pick", attrs: { "aria-label": title }, on: { click: () => (hide(), (w.min = false), ctx.focus(w), ctx.layout()) } },
          OS.el("span", { class: `os-ov-preview is-${w.app}` }, ctx.appIcon(w.app)),
          OS.el("span", { class: "os-ov-title" }, ctx.appIcon(w.app), OS.el("span", { text: title }))
        ),
        OS.el("button", { type: "button", class: "os-ov-close", text: "×", attrs: { "aria-label": OS.t("dClose") + ": " + title, title: OS.t("dClose") }, on: { click: () => (ctx.close(w), render()) } }),
        OS.el("button", { type: "button", class: "os-ov-move", text: "⇥", attrs: { "aria-label": OS.t(moveKey) + ": " + title, title: OS.t(moveKey) }, on: { click: () => (spaces.move(w, spaces.next()), render()) } })
      );
      node.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/x-os-win", String(w.id));
        e.dataTransfer.effectAllowed = "move";
      });
      return node;
    }

    function renderBody() {
      if (search && search.hasQuery()) {
        body.hidden = true;
        return;
      }
      body.hidden = false;
      // macOS keeps minimised windows in the Dock, not in Mission Control.
      const here = ctx.wins.filter((w) => w.ws === spaces.current() && !(sys === "macos" && w.min));
      OS.fill(body, here.length ? here.map(card) : OS.el("p", { class: "os-ov-empty", text: OS.t(sys === "linux" ? "wsEmpty" : "wsEmptyDesk") }));
    }

    function render() {
      if (!isOpen) return;
      const items = [];
      for (let i = 0; i < spaces.count(); i++) items.push(thumb(i));
      if (spaces.editable) items.push(OS.el("button", { type: "button", class: "os-ov-add", text: sys === "windows" ? "+ " + OS.t("wsAddWindows") : "+", attrs: { "aria-label": sysText(sys, "wsAddMac", "wsAddMac", "wsAddWindows"), title: sysText(sys, "wsAddMac", "wsAddMac", "wsAddWindows") }, on: { click: () => (spaces.add(), render()) } }));
      OS.fill(strip, items);
      renderBody();
    }

    function show() {
      if (isOpen || machine.state !== "running") return;
      ctx.closeMenus();
      isOpen = true;
      el.hidden = false;
      screen.classList.add("is-overview-open");
      if (search) search.clear();
      render();
      machine.action("overview", { system: sys });
      (search ? search.input : el.querySelector(".os-ov-pick") || el.querySelector("button")).focus({ preventScroll: true });
    }

    function hide() {
      if (!isOpen) return;
      isOpen = false;
      el.hidden = true;
      screen.classList.remove("is-overview-open");
    }

    return { el, show, hide, toggle: () => (isOpen ? hide() : show()), isOpen: () => isOpen, render };
  };

  /* ================================================================ lock screen */
  OS.sim.lockScreen = function (ctx) {
    const { machine, sys } = ctx;
    const time = OS.el("p", { class: "os-lk-time" });
    const day = OS.el("p", { class: "os-lk-date" });
    const unlockBtn = OS.el("button", { type: "button", class: "os-lk-btn", text: OS.t(sys === "windows" ? "lkSignIn" : "lkUnlock"), on: { click: () => unlock() } });
    const el = OS.el(
      "div",
      { class: `os-lock is-${sys}`, hidden: true, attrs: { role: "dialog", "aria-label": OS.t(sys === "macos" ? "lkLockMac" : "lkLock"), tabindex: "-1" } },
      time,
      day,
      OS.el("div", { class: "os-lk-user" }, OS.el("div", { class: "os-login-avatar", text: "S" }), OS.el("p", { class: "os-login-name", text: "student" }), unlockBtn),
      OS.el("p", { class: "os-lk-note", text: OS.t("lkNote") })
    );

    function tick() {
      const now = new Date();
      const loc = OS.lang === "nl" ? "nl-NL" : "en-GB";
      time.textContent = now.toLocaleTimeString(loc, { hour: "2-digit", minute: "2-digit" });
      day.textContent = now.toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long" });
    }
    function lock() {
      if (machine.state !== "running") return;
      ctx.closeMenus();
      tick();
      el.hidden = false;
      machine.action("lock", { system: sys });
      unlockBtn.focus({ preventScroll: true });
    }
    function unlock() {
      el.hidden = true;
    }
    return { el, lock, unlock, tick, locked: () => !el.hidden };
  };
})();
