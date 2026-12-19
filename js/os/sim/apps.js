/*
 * sim/apps.js: the five programs that all three systems have, each in its own style.
 *
 *   OS.sim.apps.files      Files / File Explorer / Finder
 *   OS.sim.apps.terminal   Terminal with bash / PowerShell / zsh   (commands: sim/shell.js)
 *   OS.sim.apps.taskmgr    System Monitor / Task Manager / Activity Monitor
 *   OS.sim.apps.editor     Text Editor / Notepad / TextEdit
 *   OS.sim.apps.settings   Settings / Settings / System Settings: "About" and the devices
 *
 * Each one is a function ({ machine, desktop, win, arg, screen }) that returns
 * { el, title(), refresh?(), show?(arg), destroy?(), focus?() }.
 */
window.OS = window.OS || {};
OS.sim = OS.sim || {};
OS.sim.apps = {};

OS.addText({
  fBack: { en: "Back", nl: "Terug" },
  fUp: { en: "Up one folder", nl: "Eén map omhoog" },
  fNewFolder: { en: "New folder", nl: "Nieuwe map" },
  fDelete: { en: "Move to trash", nl: "Naar de prullenbak" },
  fEmpty: { en: "Empty", nl: "Legen" },
  fHiddenLinux: { en: "Show hidden files (Ctrl+H)", nl: "Verborgen bestanden tonen (Ctrl+H)" },
  fHiddenWindows: { en: "Hidden items", nl: "Verborgen items" },
  fHiddenMac: { en: "Show hidden files (⌘⇧.)", nl: "Verborgen bestanden tonen (⌘⇧.)" },
  fItems: { en: "{n} items", nl: "{n} items" },
  fItem: { en: "1 item", nl: "1 item" },
  fEmptyFolder: { en: "This folder is empty.", nl: "Deze map is leeg." },
  fPlaces: { en: "Places", nl: "Locaties" },
  fFavourites: { en: "Favourites", nl: "Favorieten" },
  fLocations: { en: "Locations", nl: "Locaties" },
  fDesktop: { en: "Desktop", nl: "Bureaublad" },
  fDocuments: { en: "Documents", nl: "Documenten" },
  fDownloads: { en: "Downloads", nl: "Downloads" },
  fPictures: { en: "Pictures", nl: "Afbeeldingen" },
  fMusic: { en: "Music", nl: "Muziek" },
  fApplications: { en: "Applications", nl: "Programma's" },
  fLocalDisk: { en: "Local Disk (C:)", nl: "Lokale schijf (C:)" },
  fNoAccess: { en: "You do not have permission to change this folder.", nl: "Je hebt geen toestemming om deze map te veranderen." },
  fNoAccessWin: { en: "You'll need to provide administrator permission to make this change.", nl: "U moet beheerdersmachtigingen opgeven om deze wijziging aan te brengen." },
  fCantOpen: { en: "This file cannot be opened in the simulation.", nl: "Dit bestand kan in de simulatie niet worden geopend." },
  fPathNote: { en: "The real names on disk stay English (Documents), even when the system shows a translated name.", nl: "De echte namen op de schijf blijven Engels (Documents), ook als het systeem een vertaalde naam laat zien." },
  tBanner: { en: "Type help to see the commands of this simulation.", nl: "Typ help om de opdrachten van deze simulatie te zien." },
  tInput: { en: "Command", nl: "Opdracht" },
  tmAll: { en: "All processes", nl: "Alle processen" },
  tmMine: { en: "My processes", nl: "Mijn processen" },
  tmName: { en: "Name", nl: "Naam" },
  tmUser: { en: "User", nl: "Gebruiker" },
  tmStatus: { en: "Status", nl: "Status" },
  tmRunning: { en: "Running", nl: "Wordt uitgevoerd" },
  tmMemory: { en: "Memory", nl: "Geheugen" },
  tmCpu: { en: "CPU", nl: "CPU" },
  tmPick: { en: "Select a process first.", nl: "Selecteer eerst een proces." },
  tmKernel: { en: "“{name}” is part of the kernel. It cannot be ended.", nl: "“{name}” is een onderdeel van de kernel. Het kan niet worden beëindigd." },
  tmRestart: { en: "Restart", nl: "Opnieuw opstarten" },
  tmCriticalTitle: { en: "Task Manager", nl: "Taakbeheer" },
  tmCritical: {
    en: "Do you want to end the system process “{name}”? Ending this process will shut down the operating system immediately. You will lose all unsaved data. Are you sure you want to continue?",
    nl: "Wilt u het systeemproces “{name}” beëindigen? Als u dit proces beëindigt, wordt het besturingssysteem direct afgesloten. Alle niet-opgeslagen gegevens gaan verloren. Weet u zeker dat u wilt doorgaan?",
  },
  tmShutDown: { en: "Shut down", nl: "Afsluiten" },
  tmEndLinux: { en: "End the selected process “{name}” (PID {pid})? Ending a process may destroy data, break the session or introduce a security risk.", nl: "Het geselecteerde proces “{name}” (PID {pid}) beëindigen? Een proces beëindigen kan gegevens vernietigen, de sessie verstoren of een beveiligingsrisico opleveren." },
  tmQuitMac: { en: "Are you sure you want to quit this process? “{name}”", nl: "Weet je zeker dat je dit proces wilt stoppen? “{name}”" },
  tmQuit: { en: "Quit", nl: "Stop" },
  tmNotYours: { en: "“{name}” belongs to the user {user}. Only an administrator may end it. (In this simulation: try sudo kill {pid} in the terminal.)", nl: "“{name}” is van de gebruiker {user}. Alleen een beheerder mag het beëindigen. (In deze simulatie: probeer sudo kill {pid} in de terminal.)" },
  tmTotalCpu: { en: "CPU {n}%", nl: "CPU {n}%" },
  tmTotalMem: { en: "Memory {used} of {total} GB", nl: "Geheugen {used} van {total} GB" },
  tmCount: { en: "{n} processes", nl: "{n} processen" },
  eSave: { en: "Save", nl: "Opslaan" },
  eSaveAs: { en: "Save as…", nl: "Opslaan als…" },
  eSaveTitle: { en: "Save as", nl: "Opslaan als" },
  eSaveLabel: { en: "File name, with its folder", nl: "Bestandsnaam, met de map" },
  eSaved: { en: "Saved: {path}", nl: "Opgeslagen: {path}" },
  eError: { en: "Could not save: {msg}", nl: "Kon niet opslaan: {msg}" },
  eText: { en: "Text", nl: "Tekst" },
  eEdited: { en: "Edited", nl: "Gewijzigd" },
  sAbout: { en: "About", nl: "Info" },
  sDevices: { en: "Devices and drivers", nl: "Apparaten en drivers" },
  sDeviceName: { en: "Device name", nl: "Apparaatnaam" },
  sSystem: { en: "Operating system", nl: "Besturingssysteem" },
  sKernel: { en: "Kernel", nl: "Kernel" },
  sKernelType: { en: "Kind of kernel", nl: "Soort kernel" },
  sShell: { en: "Shell in the terminal", nl: "Shell in de terminal" },
  sFormat: { en: "File system", nl: "Bestandssysteem" },
  sExec: { en: "Format of programs", nl: "Formaat van programma's" },
  sMemory: { en: "Memory", nl: "Geheugen" },
  sCpu: { en: "Processor", nl: "Processor" },
  sDevice: { en: "Device", nl: "Apparaat" },
  sDriver: { en: "Driver", nl: "Driver" },
  sDevFile: { en: "Name for programs", nl: "Naam voor programma's" },
  sDevNote: {
    en: "Programs never talk to the hardware themselves. They ask the kernel, and the kernel passes the request to the **driver** of that device.",
    nl: "Programma's praten nooit zelf met de hardware. Ze vragen het aan de kernel, en de kernel geeft het verzoek door aan de **driver** van dat apparaat.",
  },
});

(function () {
  const A = OS.sim.apps;

  /* ================================================================ Files */
  A.files = function ({ machine, desktop, arg, screen }) {
    const p = machine.profile;
    const fs = machine.fs;
    const sys = p.id;
    const trash = fs.parse(p.fs.trash, []);
    let path = arg && fs.node(arg) && fs.node(arg).type === "dir" ? fs.canonical(arg) : sys === "windows" && arg === "pc" ? null : fs.home.slice();
    let selected = null;
    let hidden = false;
    let lastClock = -1;
    const back = [];

    const named = (name) => (fs.node(fs.home.concat(name)) ? fs.home.concat(name) : null);
    const places = (sys === "linux"
      ? [["home", OS.L(p.words.home), fs.home], ["folder", OS.t("fDesktop"), named("Desktop")], ["file", OS.t("fDocuments"), named("Documents")], ["folder", OS.t("fDownloads"), named("Downloads")], ["folder", OS.t("fMusic"), named("Music")], ["picture", OS.t("fPictures"), named("Pictures")], ["trash", OS.L(p.words.trash), trash], ["computer", OS.L(p.words.computer), []]]
      : sys === "windows"
      ? [["home", OS.L(p.words.home), fs.home], ["folder", OS.t("fDesktop"), named("Desktop")], ["file", OS.t("fDocuments"), named("Documents")], ["folder", OS.t("fDownloads"), named("Downloads")], ["picture", OS.t("fPictures"), named("Pictures")], ["computer", OS.L(p.words.computer), "pc"], ["trash", OS.L(p.words.trash), trash]]
      : [["app", OS.t("fApplications"), ["Applications"]], ["folder", OS.t("fDesktop"), named("Desktop")], ["file", OS.t("fDocuments"), named("Documents")], ["folder", OS.t("fDownloads"), named("Downloads")], ["home", "student", fs.home], ["disk", OS.L(p.words.computer), []], ["trash", OS.L(p.words.trash), trash]]
    ).filter((x) => x[2]);

    const list = OS.el("div", { class: "os-f-items", attrs: { role: "listbox", "aria-label": OS.sim.appName(machine, "files") } });
    const crumbs = OS.el("div", { class: "os-f-path" });
    const status = OS.el("div", { class: "os-f-status" });
    const side = OS.el(
      "nav",
      { class: "os-f-side", attrs: { "aria-label": OS.t("fPlaces") } },
      sys === "macos" ? OS.el("p", { class: "os-f-side-title", text: OS.t("fFavourites") }) : null,
      places.map(([icon, label, target]) => OS.el("button", { type: "button", class: "os-f-place", on: { click: () => go(target === "pc" ? null : target) } }, OS.sim.icon(icon), OS.el("span", { text: label })))
    );
    const tool = (label, icon, fn, cls) => OS.el("button", { type: "button", class: "os-f-tool " + (cls || ""), attrs: { title: label, "aria-label": label }, on: { click: fn } }, icon);
    const hiddenToggle = OS.el("label", { class: "os-f-hidden" }, OS.el("input", { type: "checkbox", on: { change: (e) => ((hidden = e.target.checked), machine.action("hidden", { on: hidden, system: sys }), render()) } }), " ", OS.t(sys === "linux" ? "fHiddenLinux" : sys === "windows" ? "fHiddenWindows" : "fHiddenMac"));
    const emptyBtn = tool(OS.t("fEmpty"), OS.t("fEmpty"), emptyTrash, "is-text");
    const toolbar = OS.el(
      "div",
      { class: "os-f-toolbar" },
      tool(OS.t("fBack"), "←", () => back.length && go(back.pop(), true)),
      tool(OS.t("fUp"), "↑", () => path && path.length && go(path.slice(0, -1))),
      sys !== "macos" ? crumbs : OS.el("span", { class: "os-f-spacer" }),
      tool(OS.t("fNewFolder"), "+", newFolder),
      tool(OS.t("fDelete"), "🗑", del),
      emptyBtn,
      hiddenToggle
    );

    function go(target, isBack) {
      if (!isBack) back.push(path);
      path = target ? fs.canonical(target) : null;
      selected = null;
      machine.action("navigate", { path: path ? fs.format(path) : "pc", system: sys });
      render();
    }

    function label(name) {
      if (sys === "windows" && name === "") return OS.t("fLocalDisk");
      return name;
    }

    function crumbParts() {
      if (!path) return [[OS.L(p.words.computer), null]];
      const parts = [];
      if (sys === "linux") {
        const inHome = fs.startsWith(path, p.fs.home);
        const start = inHome ? fs.home.length : 0;
        parts.push(inHome ? [OS.L(p.words.home), fs.home] : ["/", []]);
        for (let i = start; i < path.length; i++) parts.push([path[i], path.slice(0, i + 1)]);
      } else {
        if (sys === "windows") parts.push([OS.L(p.words.computer), null]);
        parts.push([sys === "windows" ? OS.t("fLocalDisk") : OS.L(p.words.computer), []]);
        path.forEach((name, i) => parts.push([name, path.slice(0, i + 1)]));
      }
      return parts;
    }

    function entries() {
      if (!path) return [{ name: "", type: "dir", drive: true }];
      let items;
      try {
        items = fs.list(path);
      } catch (e) {
        return [];
      }
      if (!hidden) items = items.filter((e) => !fs.isHidden(e, true));
      return items;
    }

    function open(entry) {
      if (entry.drive) return go([]);
      const target = path.concat(entry.name);
      if (entry.type === "dir" && /\.app$/.test(entry.name)) {
        const app = { "TextEdit.app": "editor", "Terminal.app": "terminal", "Activity Monitor.app": "taskmgr" }[entry.name];
        if (app) desktop.launch(app);
        else OS.sim.dialog(screen, { title: entry.name, text: OS.t("fCantOpen") });
        return;
      }
      if (entry.type === "dir") return go(target);
      if (/\.(png|jpe?g|exe|deb|dmg|sys|ko|dll|DAT)$/i.test(entry.name)) return OS.sim.dialog(screen, { title: entry.name, text: OS.t("fCantOpen") + "\n" + entry.content });
      desktop.open("editor", target);
    }

    function denied() {
      OS.sim.dialog(screen, { title: OS.sim.appName(machine, "files"), text: OS.t(sys === "windows" ? "fNoAccessWin" : "fNoAccess") });
    }

    function newFolder() {
      if (!path) return;
      if (!fs.canWrite(path.concat("x"))) return denied();
      const dir = fs.node(path);
      const name = fs.freeName(dir, OS.L(p.words.newFolder));
      fs.mkdir(path.concat(name));
      selected = name;
      machine.action("mkdir", { path: fs.format(path.concat(name)), via: "gui" });
      render();
    }

    function del() {
      if (!path || !selected) return;
      const from = path.concat(selected);
      if (!fs.canWrite(from)) return denied();
      if (fs.startsWith(from, p.fs.trash)) {
        fs.remove(from, { recursive: true });
        machine.action("delete", { path: fs.format(from), via: "gui", trash: false });
      } else {
        const node = fs.remove(from, { recursive: true });
        fs.adopt(node, trash, node.name);
        machine.action("delete", { path: fs.format(from), via: "gui", trash: true });
      }
      selected = null;
      render();
    }

    function emptyTrash() {
      for (const e of fs.list(trash)) fs.remove(trash.concat(e.name), { recursive: true });
      machine.action("emptyTrash", {});
      render();
    }

    function render() {
      lastClock = fs.clock;
      const parts = crumbParts();
      OS.fill(
        crumbs,
        parts.map(([name, target], i) => [
          i ? OS.el("span", { class: "os-f-sep", text: sys === "linux" ? "/" : "›" }) : null,
          OS.el("button", { type: "button", class: "os-f-crumb", text: label(name), on: { click: () => (target === null ? go(null) : go(target)) } }),
        ])
      );
      const items = entries();
      emptyBtn.hidden = !(path && fs.format(path) === fs.format(trash));
      OS.fill(
        list,
        items.length
          ? items.map((e) => {
              const b = OS.el(
                "button",
                {
                  type: "button",
                  class: "os-f-item" + (fs.isHidden(e, true) && !e.drive ? " is-hidden" : ""),
                  attrs: { role: "option", "aria-selected": String(selected === e.name), title: e.drive ? OS.t("fLocalDisk") : e.name },
                  on: {
                    click: () => {
                      selected = e.name;
                      list.querySelectorAll(".os-f-item").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
                    },
                    dblclick: () => open(e),
                    keydown: (ev) => {
                      if (ev.key === "Enter") open(e);
                      if (ev.key === "Delete") {
                        selected = e.name;
                        del();
                      }
                    },
                  },
                },
                OS.sim.icon(e.drive ? "disk" : OS.sim.entryIcon(e)),
                OS.el("span", { class: "os-f-name", text: e.drive ? OS.t("fLocalDisk") : e.name })
              );
              return b;
            })
          : OS.el("p", { class: "os-f-empty", text: OS.t("fEmptyFolder") })
      );
      status.textContent = items.length === 1 ? OS.t("fItem") : OS.t("fItems", { n: items.length });
    }

    const body = OS.el(
      "div",
      { class: "os-files" },
      toolbar,
      OS.el("div", { class: "os-f-main" }, side, list),
      sys === "macos" ? OS.el("div", { class: "os-f-pathbar" }, crumbs) : null,
      status
    );
    render();

    return {
      el: body,
      title: () => (path ? (path.length ? (sys === "linux" && fs.format(path) === fs.format(fs.home) ? OS.L(p.words.home) : fs.format(path) === fs.format(trash) ? OS.L(p.words.trash) : path[path.length - 1]) : sys === "windows" ? OS.t("fLocalDisk") : OS.L(p.words.computer)) : OS.L(p.words.computer)),
      refresh: () => {
        if (fs.clock !== lastClock) render();
      },
      focus: () => {},
    };
  };

  /* ================================================================ Terminal */
  A.terminal = function ({ machine, desktop, win }) {
    const p = machine.profile;
    const out = OS.el("div", { class: "os-t-out", attrs: { "aria-live": "polite" } });
    const promptEl = OS.el("span", { class: "os-t-prompt" });
    const input = OS.el("input", { type: "text", class: "os-t-input", attrs: { "aria-label": OS.t("tInput"), spellcheck: "false", autocomplete: "off", autocapitalize: "off" } });
    const body = OS.el("div", { class: `os-term is-${p.id} is-${machine.variant}` + (p.tty ? " is-tty" : "") }, out, OS.el("div", { class: "os-t-line" }, promptEl, input));
    const def = p.apps.terminal;
    // A terminal program starts a shell as its child. On the Arch console the window's process is the shell itself.
    const child = def.child ? machine.spawn(def.child, { app: "terminal", parent: win.pid, mem: 8 }) : machine.find(win.pid);
    const sh = OS.sim.shell(machine, {
      open: (app, path) => desktop.open(app, path),
    });
    sh.pid = child.pid;
    let back = -1;

    function print(item) {
      const row = OS.el("div", { class: "os-t-row " + (item.cls ? "is-" + item.cls : "") });
      const sep = item.join != null ? item.join : "  ";
      if (item.parts) item.parts.forEach((part, i) => row.append(i ? sep : "", OS.el("span", { class: part.cls ? "is-" + part.cls : "", text: part.text })));
      else row.textContent = item.text;
      out.append(row);
      while (out.childElementCount > 400) out.firstChild.remove();
    }

    const tty = () => {
      const when = new Date().toString().slice(0, 24);
      return [{ text: "" }, { text: `Arch Linux ${p.kernel.version} (tty1)` }, { text: "" }, { text: `${p.host} login: student` }, { text: "Password: " }, { text: `Last login: ${when} on tty1` }];
    };
    const banner = {
      linux: p.tty ? tty() : [],
      windows: [{ text: "Windows PowerShell" }, { text: "Copyright (C) Microsoft Corporation. All rights reserved." }, { text: "" }],
      macos: [{ text: `Last login: ${new Date().toDateString().slice(0, 10)} 09:00:00 on ttys000` }],
    }[p.id];
    banner.forEach(print);
    print({ text: OS.t("tBanner"), cls: "dim" });

    function update() {
      promptEl.textContent = sh.prompt();
      body.scrollTop = body.scrollHeight;
    }

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const text = input.value;
        print({ text: sh.prompt() + text, cls: "cmd" });
        input.value = "";
        back = -1;
        const result = sh.run(text);
        if (result.clear) out.replaceChildren();
        (result.out || []).forEach(print);
        if (result.exit) return desktop.close(win);
        update();
      } else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && !e.ctrlKey && !e.altKey && !e.metaKey) {
        e.preventDefault();
        const h = sh.history;
        if (!h.length) return;
        back = e.key === "ArrowUp" ? Math.min(h.length - 1, back + 1) : Math.max(-1, back - 1);
        input.value = back < 0 ? "" : h[h.length - 1 - back];
      } else if (e.key === "Tab") {
        e.preventDefault();
        input.value = sh.complete(input.value);
      } else if (e.key === "l" && e.ctrlKey) {
        e.preventDefault();
        out.replaceChildren();
      } else if (e.key === "c" && e.ctrlKey && input.selectionStart === input.selectionEnd) {
        print({ text: sh.prompt() + input.value + "^C", cls: "cmd" });
        input.value = "";
      }
    });
    body.addEventListener("click", () => {
      if (!window.getSelection().toString()) input.focus();
    });
    update();

    return {
      el: body,
      title: () => sh.title(),
      focus: () => input.focus({ preventScroll: true }),
      shell: sh,
    };
  };

  /* ================================================================ Task manager */
  A.taskmgr = function ({ machine, screen }) {
    const p = machine.profile;
    const sys = p.id;
    let selected = null;
    let mine = sys === "linux"; // System Monitor shows only your own processes at first
    let sortKey = sys === "macos" ? "cpu" : "name";
    let sortDir = sys === "macos" ? -1 : 1;

    const cols =
      sys === "windows"
        ? [["name", OS.t("tmName")], ["pid", "PID"], ["status", OS.t("tmStatus")], ["user", OS.t("tmUser")], ["cpu", OS.t("tmCpu")], ["mem", OS.t("tmMemory")]]
        : sys === "linux"
        ? [["name", OS.t("tmName")], ["user", OS.t("tmUser")], ["cpu", "% CPU"], ["pid", "ID"], ["mem", OS.t("tmMemory")]]
        : [["name", OS.t("tmName")], ["cpu", "% CPU"], ["pid", "PID"], ["user", OS.t("tmUser")], ["mem", OS.t("tmMemory")]];

    const summary = OS.el("div", { class: "os-tm-summary" });
    const table = OS.el("table", { class: "os-tm-table" });
    const scroller = OS.el("div", { class: "os-tm-scroll" }, table);
    const endBtn = OS.el("button", { type: "button", class: "os-tm-end", on: { click: end } });
    const view = sys === "linux" ? OS.segmented({ label: OS.t("tmAll"), options: [["mine", OS.t("tmMine")], ["all", OS.t("tmAll")]], value: "mine", onChange: (v) => ((mine = v === "mine"), render()) }) : null;
    const top = OS.el("div", { class: "os-tm-top" }, view, summary, sys === "macos" ? endBtn : null);
    const body = OS.el("div", { class: `os-taskmgr is-${sys}` }, top, scroller, sys !== "macos" ? OS.el("div", { class: "os-tm-bottom" }, endBtn) : null);

    const fmtMem = (mb) => (sys === "windows" ? `${(mb * 1.0).toFixed(1)} MB` : sys === "linux" ? `${mb.toFixed(1)} MiB` : mb >= 1024 ? `${(mb / 1024).toFixed(2)} GB` : `${mb.toFixed(1)} MB`);

    function rows() {
      let list = machine.processes.slice();
      if (mine) list = list.filter((x) => x.user === "student");
      list.sort((a, b) => {
        const va = a[sortKey];
        const vb = b[sortKey];
        return (typeof va === "number" ? va - vb : String(va).localeCompare(String(vb), "en", { sensitivity: "base" })) * sortDir;
      });
      return list;
    }

    function render() {
      const t = machine.totals();
      summary.textContent = `${OS.t("tmTotalCpu", { n: Math.round(t.cpu) })} · ${OS.t("tmTotalMem", { used: (t.mem / 1024).toFixed(1), total: 16 })} · ${OS.t("tmCount", { n: machine.processes.length })}`;
      const sel = machine.find(selected);
      if (!sel) selected = null;
      endBtn.textContent = sys === "macos" ? "ⓧ " + OS.L(p.words.end) : sel && sel.restart && sys === "windows" ? OS.t("tmRestart") : OS.L(p.words.end);
      const scroll = scroller.scrollTop;
      OS.fill(
        table,
        OS.el(
          "thead",
          null,
          OS.el(
            "tr",
            null,
            cols.map(([key, label]) =>
              OS.el(
                "th",
                { attrs: { scope: "col", "aria-sort": sortKey === key ? (sortDir > 0 ? "ascending" : "descending") : null } },
                OS.el("button", { type: "button", class: "os-tm-sort", text: label + (sortKey === key ? (sortDir > 0 ? " ▲" : " ▼") : ""), on: { click: () => ((sortDir = sortKey === key ? -sortDir : key === "cpu" || key === "mem" ? -1 : 1), (sortKey = key), render()) } })
              )
            )
          )
        ),
        OS.el(
          "tbody",
          null,
          rows().map((x) => {
            const cells = {
              name: x.kernel && sys === "linux" ? x.name : x.name,
              pid: x.pid,
              status: OS.t("tmRunning"),
              user: x.user,
              cpu: x.cpu.toFixed(sys === "windows" ? 0 : 1) + (sys === "windows" ? " %" : ""),
              mem: fmtMem(x.mem),
            };
            const tr = OS.el(
              "tr",
              {
                class: x.pid === selected ? "is-selected" : "",
                attrs: { tabindex: "0", "aria-selected": String(x.pid === selected) },
                on: {
                  click: () => ((selected = x.pid), render()),
                  keydown: (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      selected = x.pid;
                      render();
                    }
                    if (e.key === "Delete") ((selected = x.pid), end());
                  },
                },
              },
              cols.map(([key]) => OS.el("td", { class: "is-" + key, text: String(cells[key]) }))
            );
            return tr;
          })
        )
      );
      scroller.scrollTop = scroll;
    }

    async function end() {
      const x = machine.find(selected);
      if (!x) return OS.sim.dialog(screen, { title: OS.sim.appName(machine, "taskmgr"), text: OS.t("tmPick") });
      if (x.kernel) return OS.sim.dialog(screen, { title: OS.sim.appName(machine, "taskmgr"), text: OS.t("tmKernel", { name: x.name }) });
      // Windows: Task Manager runs with administrator rights for an administrator account.
      const admin = sys === "windows";
      if (!admin && x.user !== "student") return OS.sim.dialog(screen, { title: OS.sim.appName(machine, "taskmgr"), text: OS.t("tmNotYours", { name: x.name, user: x.user, pid: x.pid }) });
      let ok;
      if (sys === "windows" && x.critical) ok = await OS.sim.dialog(screen, { title: OS.t("tmCriticalTitle"), text: OS.t("tmCritical", { name: x.name }), buttons: [{ label: OS.t("dlgCancel"), value: false }, { label: OS.t("tmShutDown"), value: true, primary: true, danger: true }] });
      else if (sys === "linux") ok = await OS.sim.dialog(screen, { title: OS.L(p.words.end), text: OS.t("tmEndLinux", { name: x.name, pid: x.pid }), buttons: [{ label: OS.t("dlgCancel"), value: false }, { label: OS.L(p.words.end), value: true, primary: true, danger: true }] });
      else if (sys === "macos") ok = await OS.sim.dialog(screen, { title: OS.sim.appName(machine, "taskmgr"), text: OS.t("tmQuitMac", { name: x.name }), buttons: [{ label: OS.t("dlgCancel"), value: false }, { label: OS.L(p.words.end), value: true, danger: true }, { label: OS.t("tmQuit"), value: true, primary: true }] });
      else ok = true;
      if (!ok) return;
      machine.kill(x.pid, { admin, via: "taskmgr" });
      selected = null;
      render();
    }

    render();
    return { el: body, title: () => OS.sim.appName(machine, "taskmgr"), refresh: render };
  };

  /* ================================================================ Text editor */
  A.editor = function ({ machine, screen, arg }) {
    const p = machine.profile;
    const fs = machine.fs;
    const sys = p.id;
    let path = arg || null;
    let dirty = false;
    const text = OS.el("textarea", { class: "os-e-text", attrs: { "aria-label": OS.t("eText"), spellcheck: "false" } });
    const info = OS.el("span", { class: "os-e-info" });
    const note = OS.el("span", { class: "os-e-note", attrs: { "aria-live": "polite" } });

    if (path && fs.node(path)) {
      try {
        text.value = fs.read(path).replace(/\r\n/g, "\n");
        path = fs.canonical(path);
      } catch (e) {
        note.textContent = e.code;
      }
    }

    const name = () => (path ? path[path.length - 1] : OS.L(p.words.untitled));

    async function save(as) {
      let target = path;
      if (!target || as) {
        const suggestion = fs.format((path ? path.slice(0, -1) : fs.home.concat("Documents")).concat(path ? name() : OS.L(p.words.untitled).replace(/ /g, "_") + ".txt"));
        const answer = await OS.sim.dialog(screen, { title: OS.t("eSaveTitle"), input: { value: suggestion, label: OS.t("eSaveLabel") }, buttons: [{ label: OS.t("dlgCancel"), value: null }, { label: OS.t("eSave"), value: true, primary: true }] });
        if (!answer || answer.value === null) return;
        try {
          target = fs.parse(answer.text, fs.home);
        } catch (e) {
          note.textContent = OS.t("eError", { msg: e.code });
          return;
        }
      }
      try {
        const content = sys === "windows" ? text.value.replace(/\r?\n/g, "\r\n") : text.value;
        fs.write(target, content);
        path = fs.canonical(target);
        dirty = false;
        note.textContent = OS.t("eSaved", { path: fs.format(path) });
        machine.action("write", { path: fs.format(path), via: "editor" });
      } catch (e) {
        note.textContent = OS.t("eError", { msg: { EACCES: sys === "windows" ? "Access is denied." : "Permission denied", ENOENT: sys === "windows" ? "The system cannot find the path specified." : "No such file or directory", EISDIR: "Is a directory", EINVAL: "Invalid name" }[e.code] || e.code });
      }
    }

    function status() {
      const before = text.value.slice(0, text.selectionStart || 0).split("\n");
      info.textContent = `${OS.lang === "nl" ? "Rg" : "Ln"} ${before.length}, ${OS.lang === "nl" ? "kol" : "Col"} ${before[before.length - 1].length + 1} · UTF-8`;
    }

    text.addEventListener("input", () => {
      dirty = true;
      status();
    });
    text.addEventListener("keyup", status);
    text.addEventListener("click", status);
    text.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save(e.shiftKey);
      }
    });
    status();

    const bar = OS.el("div", { class: "os-e-bar" }, OS.el("button", { type: "button", class: "os-e-btn", text: OS.t("eSave"), on: { click: () => save(false) } }), OS.el("button", { type: "button", class: "os-e-btn", text: OS.t("eSaveAs"), on: { click: () => save(true) } }), note);
    const body = OS.el("div", { class: `os-editor is-${sys}` }, bar, text, OS.el("div", { class: "os-e-status" }, info, OS.el("span", { class: "os-e-ending", text: sys === "windows" ? "Windows (CRLF)" : "Unix (LF)" })));

    return {
      el: body,
      title: () => (sys === "windows" ? `${dirty ? "*" : ""}${name()} - ${OS.sim.appName(machine, "editor")}` : sys === "macos" ? `${name()}${dirty ? " — " + OS.t("eEdited") : ""}` : `${dirty ? "*" : ""}${name()}`),
      focus: () => text.focus({ preventScroll: true }),
    };
  };

  /* ================================================================ Settings: About and devices */
  A.settings = function ({ machine }) {
    const p = machine.profile;
    const content = OS.el("div", { class: "os-s-content" });
    const tabs = [
      ["about", OS.t("sAbout")],
      ["devices", OS.t("sDevices")],
    ];
    let current = "about";
    const nav = OS.el(
      "nav",
      { class: "os-s-nav" },
      tabs.map(([id, label]) => OS.el("button", { type: "button", class: "os-s-tab", text: label, dataset: { tab: id }, on: { click: () => show(id) } }))
    );

    function about() {
      const rows = [
        [OS.t("sDeviceName"), p.host],
        [OS.t("sSystem"), p.distro],
        [OS.t("sKernel"), `${p.kernel.name} ${p.kernel.version}`],
        [OS.t("sKernelType"), OS.L(p.kernel.type)],
        [OS.t("sShell"), p.shell === "powershell" ? "PowerShell 5.1" : p.shell],
        [OS.t("sFormat"), p.fs.format],
        [OS.t("sExec"), p.fs.exec],
        [OS.t("sCpu"), OS.lang === "nl" ? "Nagebootste processor, 4 kernen" : "Simulated processor, 4 cores"],
        [OS.t("sMemory"), "16 GB"],
      ];
      machine.action("about", { system: p.id });
      return [OS.el("h4", { class: "os-s-head", text: OS.t("sAbout") }), OS.el("dl", { class: "os-s-list" }, rows.map(([k, v]) => [OS.el("dt", { text: k }), OS.el("dd", { text: v })]))];
    }

    function devices() {
      machine.action("drivers", { via: "settings" });
      return [
        OS.el("h4", { class: "os-s-head", text: OS.t("sDevices") }),
        OS.el("p", { class: "os-s-note" }, OS.rich(OS.t("sDevNote"))),
        OS.el(
          "table",
          { class: "os-s-table" },
          OS.el("thead", null, OS.el("tr", null, [OS.t("sDevice"), OS.t("sDriver"), OS.t("sDevFile")].map((h) => OS.el("th", { text: h })))),
          OS.el("tbody", null, p.devices.map((d) => OS.el("tr", null, OS.el("td", { text: OS.L(d.name) }), OS.el("td", null, OS.el("code", { text: OS.L(d.driver) })), OS.el("td", null, OS.el("code", { text: d.file })))))
        ),
      ];
    }

    function show(id) {
      current = id === "devices" ? "devices" : "about";
      nav.querySelectorAll(".os-s-tab").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.tab === current)));
      OS.fill(content, current === "about" ? about() : devices());
    }
    show("about");

    return { el: OS.el("div", { class: `os-settings is-${p.id}` }, nav, content), title: () => OS.sim.appName(machine, "settings"), show: (arg) => arg && show(arg) };
  };
})();
