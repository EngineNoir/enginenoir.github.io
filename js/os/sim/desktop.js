/*
 * sim/desktop.js: the screen of one simulated computer: its desktop, the bars and the windows.
 *
 *   const d = OS.sim.desktop(machine)
 *   d.el                 the screen (put it on the page)
 *   d.open(app, path)    open a program: "files" | "terminal" | "taskmgr" | "editor" | "settings"
 *
 * The three systems differ on purpose:
 *   Linux (GNOME-like):   a bar at the top with "Activities", a dock on the left,
 *                         window buttons on the right: minimise, maximise, close
 *   Windows:              a taskbar at the bottom with Start; a Start menu; right-click Start for
 *                         the quick menu; window buttons on the right
 *   macOS:                a menu bar at the top with the active program's name; a Dock at the bottom;
 *                         the three round window buttons on the left (close, minimise, zoom)
 *
 * Linux comes in three distros (sim/profiles.js): Ubuntu has its dock on the left; Fedora has plain
 * GNOME, with the dash only in the Activities overview; Arch is a minimal install without a desktop,
 * so its screen is one text console (tty1) where you log in and type.
 *
 * All three desktops have several workspaces (virtual desktops) and an overview of the windows:
 * Activities (Linux), Mission Control (macOS) and Task View (Windows). Those, the search and the lock
 * screen are in sim/overview.js. The programs themselves are in sim/apps.js.
 */
window.OS = window.OS || {};
OS.sim = OS.sim || {};

OS.addText({
  dActivities: { en: "Activities", nl: "Activiteiten" },
  dStart: { en: "Start", nl: "Start" },
  dSearch: { en: "Search", nl: "Zoeken" },
  dAllApps: { en: "Show Apps", nl: "Toepassingen tonen" },
  dMinimise: { en: "Minimise", nl: "Minimaliseren" },
  dMaximise: { en: "Maximise", nl: "Maximaliseren" },
  dClose: { en: "Close", nl: "Sluiten" },
  dPower: { en: "Restart", nl: "Opnieuw opstarten" },
  dAboutMac: { en: "About This Mac", nl: "Over deze Mac" },
  dForceQuit: { en: "Force Quit…", nl: "Forceer stop…" },
  dMacMenus: { en: "File  Edit  View  Window  Help", nl: "Archief  Wijzig  Weergave  Venster  Help" },
  dForceQuitTitle: { en: "Force Quit Applications", nl: "Forceer stop van apps" },
  dForceQuitText: { en: "If an app does not respond for a while, select its name and click Force Quit.", nl: "Als een app een tijd niet reageert, selecteer je de naam en klik je op ‘Forceer stop’." },
  dRelaunch: { en: "Relaunch", nl: "Open opnieuw" },
  dScreen: { en: "Simulated {name} desktop", nl: "Nagebootste {name}-desktop" },
  dRecycle: { en: "Recycle Bin", nl: "Prullenbak" },
  dQuickMenu: { en: "Quick menu", nl: "Snelmenu" },
  dSystemMenu: { en: "System menu", nl: "Systeemmenu" },
  dTtyLogout: { en: "logout", nl: "logout" },
  // Crash and log-out screens
  panicLinuxTitle: { en: "Kernel panic - not syncing: Attempted to kill init! exitcode=0x00000009", nl: "Kernel panic - not syncing: Attempted to kill init! exitcode=0x00000009" },
  panicMacTitle: { en: "panic(cpu 0 caller 0xfffffe0012345678): initproc exited -- exit reason namespace 2 subcode 0x9", nl: "panic(cpu 0 caller 0xfffffe0012345678): initproc exited -- exit reason namespace 2 subcode 0x9" },
  panicExplain: {
    en: "You ended process 1 ({name}), the first process that the kernel starts and that starts all the others. Without it the kernel cannot go on, so it stops everything: a **kernel panic**. Only an administrator (root) can do this, which is why it needed sudo.",
    nl: "Je hebt proces 1 ({name}) beëindigd, het eerste proces dat de kernel start en dat alle andere start. Zonder dat proces kan de kernel niet verder, dus stopt hij alles: een **kernel panic**. Alleen een beheerder (root) kan dit, daarom was sudo nodig.",
  },
  bsodFace: { en: ":(", nl: ":(" },
  bsodText: { en: "Your device ran into a problem and needs to restart. We're just collecting some error info, and then we'll restart for you.", nl: "Er is een probleem opgetreden met je apparaat en het moet opnieuw worden opgestart. We verzamelen alleen wat foutinformatie. Daarna wordt het apparaat opnieuw opgestart." },
  bsodCode: { en: "Stop code: CRITICAL_PROCESS_DIED", nl: "Stopcode: CRITICAL_PROCESS_DIED" },
  bsodExplain: {
    en: "You ended {name}, a process that Windows marks as *critical*. When a critical process stops, the kernel stops the whole system on purpose: a **blue screen** (a *bug check*). This is Windows' version of a kernel panic.",
    nl: "Je hebt {name} beëindigd, een proces dat Windows als *kritiek* markeert. Als een kritiek proces stopt, stopt de kernel met opzet het hele systeem: een **blauw scherm** (een *bug check*). Dit is de Windows-versie van een kernel panic.",
  },
  logoutTitle: { en: "You have been logged out", nl: "Je bent afgemeld" },
  logoutExplain: {
    en: "You ended {name}, the program that draws the desktop and its windows. Your session stopped with it, and all your open programs were closed. The kernel and the rest of the system kept running, and your files are still there.",
    nl: "Je hebt {name} beëindigd, het programma dat de desktop en de vensters tekent. Je sessie stopte mee, en al je open programma's zijn gesloten. De kernel en de rest van het systeem bleven draaien, en je bestanden zijn er nog.",
  },
  logIn: { en: "Log in as student", nl: "Aanmelden als student" },
  restartNow: { en: "Restart the computer", nl: "Computer opnieuw opstarten" },
  whatHappened: { en: "What happened?", nl: "Wat is er gebeurd?" },
  filesKept: { en: "After the restart your files are still there: they were on the disk. Text that was not saved is gone.", nl: "Na het opnieuw opstarten zijn je bestanden er nog: ze stonden op de schijf. Tekst die niet was opgeslagen is weg." },
});

(function () {
  const APPS = ["files", "terminal", "editor", "taskmgr", "settings"];
  /* Where a new window appears, in % of the screen: x, y, width, height */
  const PLACE = { files: [6, 6, 62, 68], terminal: [26, 18, 62, 60], taskmgr: [14, 8, 70, 76], editor: [22, 12, 56, 66], settings: [10, 6, 66, 78] };
  const SINGLE = { taskmgr: true, settings: true };

  OS.sim.desktop = function (machine) {
    const p = machine.profile;
    const sys = p.id;
    const wins = [];
    let z = 10;
    let counter = 0;
    const tty = Boolean(p.tty); // Arch: only a text console, no desktop
    const dock = sys !== "linux" || (p.distroInfo && p.distroInfo.dock);
    const icon = (app) => OS.sim.icon(OS.sim.appIcon(machine, app));

    /* Workspaces. Every window has w.ws, the number of its workspace; only the current one is shown. */
    let ws = 0;
    let wsCount = sys === "linux" ? 2 : 1;
    const used = (i) => wins.some((w) => w.ws === i);
    /* GNOME: empty workspaces disappear, except the current one, and there is always one empty at the end. */
    function tidySpaces() {
      if (sys !== "linux") return;
      for (let i = 0; i < wsCount - 1; ) {
        if (!used(i) && i !== ws) {
          wins.forEach((w) => w.ws > i && w.ws--);
          if (ws > i) ws--;
          wsCount--;
        } else i++;
      }
      if (used(wsCount - 1)) wsCount++;
    }
    function switchTo(i, quiet) {
      if (i < 0 || i >= wsCount || i === ws) return;
      const dir = i > ws ? "is-slide-left" : "is-slide-right";
      ws = i;
      area.classList.remove("is-slide-left", "is-slide-right");
      void area.offsetWidth; // start the animation again
      area.classList.add(dir);
      layout();
      const top = wins.filter((w) => w.ws === ws && !w.min).sort((a, b) => Number(b.el.style.zIndex) - Number(a.el.style.zIndex))[0];
      if (top) focus(top);
      else focusNone();
      if (!quiet) osd();
      machine.action("workspace", { index: ws, system: sys });
      if (overview && overview.isOpen()) overview.render();
    }
    function moveWin(w, i) {
      if (!w || i < 0) return;
      if (i >= wsCount) wsCount = i + 1;
      w.ws = i;
      machine.action("move-workspace", { app: w.app, index: i, system: sys });
      layout();
    }
    const spaces = {
      current: () => ws,
      count: () => wsCount,
      name: (i) => OS.t(sys === "linux" ? "wsLinux" : "wsDesktop", { n: i + 1 }),
      next: () => (sys === "linux" ? ws + 1 : (ws + 1) % wsCount),
      editable: sys !== "linux",
      switchTo: (i) => switchTo(i, true),
      move: moveWin,
      add() {
        if (wsCount < 6) wsCount++;
      },
      /* Removing a desktop on macOS or Windows moves its windows to the desktop before it. */
      remove(i) {
        if (wsCount < 2) return;
        const to = i === 0 ? 0 : i - 1;
        wins.forEach((w) => {
          if (w.ws === i) w.ws = to;
          else if (w.ws > i) w.ws--;
        });
        wsCount--;
        if (ws >= i && ws > 0) ws--;
        layout();
      },
    };

    /* A short sign that shows which workspace you are on, after switching. */
    const osdEl = OS.el("div", { class: "os-ws-osd", hidden: true, attrs: { "aria-live": "polite" } });
    let osdTimer = null;
    function osd() {
      const dots = [];
      for (let i = 0; i < wsCount; i++) dots.push(OS.el("span", { class: "os-osd-dot" + (i === ws ? " is-current" : "") }));
      OS.fill(osdEl, OS.el("span", { class: "os-osd-dots" }, dots), OS.el("span", { class: "os-osd-name", text: spaces.name(ws) }));
      osdEl.hidden = false;
      clearTimeout(osdTimer);
      osdTimer = setTimeout(() => (osdEl.hidden = true), 1100);
    }

    const area = OS.el("div", { class: "os-area" });
    const clockEls = [];
    const clock = (cls) => {
      const el = OS.el("span", { class: cls || "os-clock" });
      clockEls.push(el);
      return el;
    };
    const overlay = OS.el("div", { class: "os-overlay", hidden: true, attrs: { tabindex: "-1", role: "alert" } });
    const screen = OS.el("div", { class: `os-screen is-${sys} is-${machine.variant}` + (tty ? " is-tty" : "") + (dock ? "" : " is-nodock"), attrs: { role: "region", "aria-label": OS.t("dScreen", { name: p.name }) } });
    const chrome = OS.el("div", { class: "os-chrome" });
    const appButtons = {};

    /* ------------------------------------------------------------ the bars */
    const launcher = (app, cls) => {
      const b = OS.el("button", { type: "button", class: "os-launch " + (cls || ""), attrs: { "aria-label": OS.sim.appName(machine, app), title: OS.sim.appName(machine, app) }, on: { click: () => launch(app) } }, icon(app));
      appButtons[app] = (appButtons[app] || []).concat(b);
      return b;
    };

    function launch(app) {
      closeMenus();
      if (overview) overview.hide();
      const mine = wins.filter((w) => w.app === app);
      if (mine.length && (SINGLE[app] || mine.every((w) => w.min))) {
        mine.forEach((w) => (w.min = false));
        focus(mine[mine.length - 1]);
        layout();
        return;
      }
      open(app);
    }

    const menus = [];
    function closeMenus() {
      menus.forEach((m) => (m.hidden = true));
      if (spotlight) spotlight.el.hidden = true;
      screen.querySelectorAll("[aria-expanded='true']").forEach((b) => b.setAttribute("aria-expanded", "false"));
    }
    function menu(button, items, cls) {
      const box = OS.el(
        "div",
        { class: "os-menu " + (cls || ""), hidden: true, attrs: { role: "menu" } },
        items.map((it) =>
          it === "-"
            ? OS.el("hr")
            : OS.el(
                "button",
                {
                  type: "button",
                  class: "os-menu-item",
                  attrs: { role: "menuitem" },
                  on: {
                    click: () => {
                      closeMenus();
                      it.run();
                    },
                  },
                },
                it.icon ? icon(it.icon) : null,
                OS.el("span", { text: it.label })
              )
        )
      );
      menus.push(box);
      button.setAttribute("aria-haspopup", "menu");
      button.setAttribute("aria-expanded", "false");
      const toggle = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const show = box.hidden;
        closeMenus();
        box.hidden = !show;
        button.setAttribute("aria-expanded", String(show));
        if (show) (box.querySelector("button") || box).focus();
      };
      return { box, toggle };
    }

    const appItems = () => APPS.map((app) => ({ label: OS.sim.appName(machine, app), icon: app, run: () => launch(app) }));

    /* What sim/overview.js may use of this desktop. */
    let overview = null;
    let spotlight = null;
    let lockScreen = null;
    const ctx = {
      machine,
      sys,
      screen,
      wins,
      apps: APPS,
      spaces,
      appIcon: icon,
      launch,
      open: (app, arg) => open(app, arg),
      focus: (w) => focus(w),
      close: (w) => closeWin(w),
      layout: () => layout(),
      closeMenus: () => closeMenus(),
    };
    const overviewButton = (label, kind) => OS.el("button", { type: "button", class: "os-launch is-" + kind, attrs: { "aria-label": label, title: label }, on: { click: () => overview.toggle() } }, OS.sim.icon(kind));

    if (tty) {
      // Arch: no bars at all. The whole screen is the console (see open()).
    } else if (sys === "linux") {
      // GNOME 45 and later: the Activities button shows one dot per workspace, the current one long.
      const act = OS.el("button", { type: "button", class: "os-activities", attrs: { "aria-label": OS.t("dActivities"), title: OS.t("dActivities") }, on: { click: () => overview.toggle() } });
      ctx.activities = act;
      const showApps = OS.el("button", { type: "button", class: "os-launch is-grid", attrs: { "aria-label": OS.t("dAllApps"), title: OS.t("dAllApps") } }, OS.sim.icon("grid"));
      const grid = menu(showApps, appItems(), "is-overview");
      showApps.addEventListener("click", grid.toggle);
      const status = OS.el("button", { type: "button", class: "os-status", text: "⏻", attrs: { "aria-label": OS.t("dSystemMenu"), title: OS.t("dSystemMenu") } });
      const statusMenu = menu(status, [{ label: OS.t("lkLock"), run: () => lockScreen.lock() }, "-", { label: OS.t("dPower") + "…", run: () => machine.reboot(true) }], "is-status");
      status.addEventListener("click", statusMenu.toggle);
      // Fedora: the same launchers, but only inside the overview.
      if (!dock) {
        const showApps2 = OS.el("button", { type: "button", class: "os-launch is-grid", attrs: { "aria-label": OS.t("dAllApps"), title: OS.t("dAllApps") } }, OS.sim.icon("grid"));
        const grid2 = menu(showApps2, appItems(), "is-overview");
        showApps2.addEventListener("click", grid2.toggle);
        ctx.overviewDash = () => OS.el("nav", { class: "os-ov-dash", attrs: { "aria-label": "Dash" } }, APPS.map((a) => launcher(a)), OS.el("span", { class: "os-dock-sep" }), showApps2);
        chrome.append(grid2.box);
      }
      OS.append(
        chrome,
        OS.el("div", { class: "os-topbar" }, act, clock("os-clock is-center"), status),
        dock ? OS.el("nav", { class: "os-dash", attrs: { "aria-label": "Dock" } }, APPS.map((a) => launcher(a)), OS.el("span", { class: "os-dash-gap" }), showApps) : null,
        grid.box,
        statusMenu.box
      );
    } else if (sys === "windows") {
      const start = OS.el("button", { type: "button", class: "os-launch is-start", attrs: { "aria-label": OS.t("dStart"), title: OS.t("dStart") } }, OS.sim.icon("start"));
      const startMenu = menu(start, appItems().concat("-", { label: OS.t("lkLock"), run: () => lockScreen.lock() }, { label: OS.t("dPower"), run: () => machine.reboot(true) }), "is-start");
      start.addEventListener("click", startMenu.toggle);
      // Right-click on Start (or Win+X) gives the quick menu with Terminal and Task Manager.
      const quick = menu(OS.el("span"), [{ label: OS.sim.appName(machine, "taskmgr"), run: () => launch("taskmgr") }, { label: OS.sim.appName(machine, "settings"), run: () => launch("settings") }, { label: OS.sim.appName(machine, "files"), run: () => launch("files") }, "-", { label: OS.sim.appName(machine, "terminal"), run: () => launch("terminal") }], "is-quick");
      start.addEventListener("contextmenu", quick.toggle);
      const searchBtn = OS.el("button", { type: "button", class: "os-launch is-search", attrs: { "aria-label": OS.t("dSearch"), title: OS.t("dSearch") }, on: { click: (e) => toggleSpotlight(e) } }, OS.sim.icon("search"));
      const recycle = OS.el(
        "button",
        { type: "button", class: "os-desk-icon", on: { dblclick: () => open("files", machine.fs.parse(p.fs.trash, [])), keydown: (e) => e.key === "Enter" && open("files", machine.fs.parse(p.fs.trash, [])) } },
        OS.sim.icon("trash"),
        OS.el("span", { text: OS.t("dRecycle") })
      );
      OS.append(
        chrome,
        OS.el("div", { class: "os-desk-icons" }, recycle),
        OS.el(
          "nav",
          { class: "os-taskbar", attrs: { "aria-label": "Taskbar" } },
          OS.el("div", { class: "os-taskbar-apps" }, start, searchBtn, overviewButton(OS.t("ovWindows"), "taskview"), ["files", "editor", "terminal", "settings", "taskmgr"].map((a) => launcher(a))),
          clock("os-clock is-tray")
        ),
        startMenu.box,
        quick.box
      );
    } else {
      const logo = OS.el("button", { type: "button", class: "os-logo", attrs: { "aria-label": "Menu" } }, OS.el("span", { class: "os-logo-dot" }));
      const logoMenu = menu(logo, [{ label: OS.t("dAboutMac"), run: () => open("settings") }, { label: OS.sim.appName(machine, "settings") + "…", run: () => launch("settings") }, "-", { label: OS.t("dForceQuit"), run: forceQuit }, "-", { label: OS.t("dPower") + "…", run: () => machine.reboot(true) }, { label: OS.t("lkLockMac"), run: () => lockScreen.lock() }], "is-apple");
      logo.addEventListener("click", logoMenu.toggle);
      const trash = OS.el("button", { type: "button", class: "os-launch", attrs: { "aria-label": OS.L(p.words.trash), title: OS.L(p.words.trash) }, on: { click: () => open("files", machine.fs.parse(p.fs.trash, [])) } }, OS.sim.icon("trash"));
      const spot = OS.el("button", { type: "button", class: "os-spot-btn", attrs: { "aria-label": OS.t("srMac"), title: OS.t("srMac") }, on: { click: (e) => toggleSpotlight(e) } }, OS.sim.icon("search"));
      OS.append(
        chrome,
        OS.el("div", { class: "os-menubar" }, logo, OS.el("strong", { class: "os-active-app" }), OS.el("span", { class: "os-menubar-items", text: OS.t("dMacMenus") }), spot, clock("os-clock is-right")),
        OS.el("nav", { class: "os-dock", attrs: { "aria-label": "Dock" } }, APPS.map((a) => launcher(a)), overviewButton(OS.t("ovMac"), "overview"), OS.el("span", { class: "os-dock-sep" }), trash),
        logoMenu.box
      );
    }

    if (!tty) {
      overview = OS.sim.overview(ctx);
      lockScreen = OS.sim.lockScreen(ctx);
      if (sys !== "linux") spotlight = OS.sim.search(ctx, { cls: "is-" + sys, onPick: () => (spotlight.el.hidden = true) });
      if (spotlight) spotlight.el.hidden = true;
    }

    /* Spotlight (macOS) and the search box (Windows) float above the windows. */
    function toggleSpotlight(e) {
      if (e) e.stopPropagation();
      const show = spotlight.el.hidden;
      closeMenus();
      if (overview) overview.hide();
      spotlight.el.hidden = !show;
      if (show) {
        spotlight.clear();
        spotlight.focus();
      }
    }

    screen.addEventListener("click", (e) => {
      if (!e.target.closest(".os-menu") && !e.target.closest("[aria-haspopup]")) closeMenus();
      if (spotlight && !spotlight.el.hidden && !e.target.closest(".os-search") && !e.target.closest(".is-search, .os-spot-btn")) spotlight.el.hidden = true;
    });

    /* Keyboard shortcuts of the real systems, as far as a browser lets a page see them. */
    screen.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeMenus();
        if (overview) overview.hide();
        return;
      }
      if (tty || machine.state !== "running" || (lockScreen && lockScreen.locked())) return;
      const arrow = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      const active = wins.find((w) => w.el.classList.contains("is-active") && w.ws === ws);
      let handled = false;
      if (sys === "linux" && e.ctrlKey && e.altKey && arrow) {
        if (e.shiftKey && active) moveWin(active, Math.max(0, ws + arrow));
        switchTo(Math.max(0, Math.min(wsCount - 1, ws + arrow)));
        if (e.shiftKey && active) focus(active);
        handled = true;
      } else if (sys === "macos" && e.ctrlKey && !e.altKey && arrow) {
        switchTo(ws + arrow);
        handled = true;
      } else if (sys === "macos" && ((e.ctrlKey && e.key === "ArrowUp") || e.key === "F3")) {
        overview.toggle();
        handled = true;
      } else if (sys === "windows" && e.ctrlKey && e.metaKey && arrow) {
        switchTo(ws + arrow);
        handled = true;
      } else if (sys === "windows" && e.metaKey && e.key === "Tab") {
        overview.toggle();
        handled = true;
      }
      if (handled) {
        e.preventDefault();
        e.stopPropagation();
      }
    });
    // Linux: pressing and releasing Super (the Windows key) alone opens the overview.
    let superAlone = false;
    screen.addEventListener("keydown", (e) => (superAlone = e.key === "Meta" && !e.repeat), true);
    screen.addEventListener("keyup", (e) => {
      if (sys === "linux" && !tty && e.key === "Meta" && superAlone) overview.toggle();
      superAlone = false;
    });

    /* macOS: the Force Quit window lists the programs that have a window. */
    function forceQuit() {
      const apps = [...new Set(wins.map((w) => w.app))].filter((a) => a !== "files");
      const list = ["files"].concat(apps);
      let chosen = list[0];
      const rows = OS.el(
        "div",
        { class: "os-fq-list", attrs: { role: "listbox", "aria-label": OS.t("dForceQuitTitle") } },
        list.map((a, i) => {
          const row = OS.el("button", { type: "button", class: "os-fq-row", attrs: { role: "option", "aria-selected": String(i === 0) } }, icon(a), OS.el("span", { text: OS.sim.appName(machine, a) }));
          row.addEventListener("click", () => {
            chosen = a;
            rows.querySelectorAll(".os-fq-row").forEach((r) => r.setAttribute("aria-selected", String(r === row)));
          });
          return row;
        })
      );
      const layer = OS.el("div", { class: "os-dlg-layer" });
      const box = OS.el(
        "div",
        { class: "os-dlg is-fq", attrs: { role: "dialog", "aria-label": OS.t("dForceQuitTitle") } },
        OS.el("p", { class: "os-dlg-title", text: OS.t("dForceQuitTitle") }),
        OS.el("p", { class: "os-dlg-text", text: OS.t("dForceQuitText") }),
        rows,
        OS.el(
          "div",
          { class: "os-dlg-buttons" },
          OS.el("button", { type: "button", class: "os-dlg-btn", text: OS.t("dlgCancel"), on: { click: () => layer.remove() } }),
          OS.el(
            "button",
            {
              type: "button",
              class: "os-dlg-btn is-primary",
              text: OS.t("dForceQuit").replace("…", ""),
              on: {
                click: () => {
                  layer.remove();
                  const name = p.apps[chosen].process;
                  for (const proc of machine.processes.filter((x) => x.name === name)) machine.kill(proc.pid, { via: "forcequit" });
                },
              },
            }
          )
        )
      );
      layer.append(box);
      screen.append(layer);
      box.querySelector("button").focus();
    }

    /* ------------------------------------------------------------ windows */
    function focus(w) {
      if (!w) return;
      if (w.ws !== ws) switchTo(w.ws); // a window on another workspace: go there, as GNOME and macOS do
      w.el.style.zIndex = String(++z);
      wins.forEach((x) => x.el.classList.toggle("is-active", x === w));
      const name = screen.querySelector(".os-active-app");
      if (name) name.textContent = OS.sim.appName(machine, w.app);
      if (w.content.focus) w.content.focus();
    }

    /* No window is active (an empty workspace): macOS shows "Finder" in the menu bar. */
    function focusNone() {
      wins.forEach((x) => x.el.classList.remove("is-active"));
      const name = screen.querySelector(".os-active-app");
      if (name) name.textContent = OS.sim.appName(machine, "files");
    }
    /* The top window of the current workspace. */
    const topWin = () => wins.filter((w) => w.ws === ws && !w.min).sort((a, b) => Number(b.el.style.zIndex) - Number(a.el.style.zIndex))[0];

    function layout() {
      tidySpaces();
      if (ctx.activities) {
        const dots = [];
        for (let i = 0; i < wsCount; i++) dots.push(OS.el("span", { class: "os-act-dot" + (i === ws ? " is-current" : "") }));
        OS.fill(ctx.activities, dots);
      }
      for (const w of wins) {
        w.el.hidden = w.min || w.ws !== ws;
        w.el.classList.toggle("is-max", w.max);
        const [x, y, width, height] = w.max ? [0, 0, 100, 100] : w.box;
        w.el.style.left = x + "%";
        w.el.style.top = y + "%";
        w.el.style.width = width + "%";
        w.el.style.height = height + "%";
        w.title.textContent = w.content.title();
      }
      for (const app of APPS) for (const b of appButtons[app] || []) b.classList.toggle("is-running", wins.some((w) => w.app === app));
    }

    function titleButtons(w) {
      const btn = (kind, label, fn) => OS.el("button", { type: "button", class: "os-wbtn is-" + kind, attrs: { "aria-label": label, title: label }, on: { click: (e) => (e.stopPropagation(), fn()) } });
      const close = btn("close", OS.t("dClose"), () => closeWin(w));
      const min = btn("min", OS.t("dMinimise"), () => {
        w.min = true;
        layout();
      });
      const max = btn("max", OS.t("dMaximise"), () => {
        w.max = !w.max;
        layout();
      });
      return sys === "macos" ? [close, min, max] : [min, max, close];
    }

    function drag(w, bar) {
      bar.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || e.target.closest("button") || w.max) return;
        focus(w);
        const rect = area.getBoundingClientRect();
        const start = { x: e.clientX, y: e.clientY, bx: w.box[0], by: w.box[1] };
        bar.setPointerCapture(e.pointerId);
        const move = (ev) => {
          const dx = ((ev.clientX - start.x) / rect.width) * 100;
          const dy = ((ev.clientY - start.y) / rect.height) * 100;
          w.box[0] = Math.max(-w.box[2] + 10, Math.min(90, start.bx + dx));
          w.box[1] = Math.max(0, Math.min(90, start.by + dy));
          layout();
        };
        const up = () => {
          bar.removeEventListener("pointermove", move);
          bar.removeEventListener("pointerup", up);
          bar.removeEventListener("pointercancel", up);
        };
        bar.addEventListener("pointermove", move);
        bar.addEventListener("pointerup", up);
        bar.addEventListener("pointercancel", up);
      });
      bar.addEventListener("dblclick", (e) => {
        if (e.target.closest("button")) return;
        w.max = !w.max;
        layout();
      });
    }

    function open(app, arg) {
      if (machine.state !== "running") return null;
      closeMenus();
      if (SINGLE[app]) {
        const existing = wins.find((w) => w.app === app);
        if (existing) {
          existing.min = false;
          if (existing.content.show) existing.content.show(arg);
          focus(existing);
          layout();
          return existing;
        }
      }
      if (tty && app !== "terminal") return null; // no desktop programs on the console
      if (overview) overview.hide();
      const def = p.apps[app];
      // explorer.exe and Finder are always running: a new window does not start a new process.
      let proc = def.shared ? machine.processes.find((x) => x.name === def.process) : null;
      // On the console, login starts the shell.
      const login = tty ? machine.processes.find((x) => x.name === "login") : null;
      if (!proc) proc = machine.spawn(def.process, { app, user: def.user, parent: login ? login.pid : null, mem: tty ? 6 : undefined });
      const w = { id: ++counter, app, pid: proc.pid, min: false, max: tty, ws };
      const offset = (wins.filter((x) => x.ws === ws).length % 5) * 3;
      const [x, y, width, height] = PLACE[app];
      w.box = [x + offset, y + offset, width, height];
      w.content = OS.sim.apps[app]({ machine, desktop: api, win: w, arg, screen });
      w.title = OS.el("span", { class: "os-wtitle" });
      if (tty) {
        // The console has no window frame: it fills the whole screen.
        w.el = OS.el("section", { class: "os-win is-terminal is-console", attrs: { "aria-label": OS.sim.appName(machine, app) } }, OS.el("div", { class: "os-wbody" }, w.content.el));
      } else {
        const bar = OS.el("div", { class: "os-wbar" }, OS.el("span", { class: "os-wbtns" }, titleButtons(w)), w.title);
        w.el = OS.el("section", { class: `os-win is-${app}`, attrs: { "aria-label": OS.sim.appName(machine, app) } }, bar, OS.el("div", { class: "os-wbody" }, w.content.el));
        drag(w, bar);
      }
      w.el.addEventListener("pointerdown", () => focus(w));
      wins.push(w);
      area.append(w.el);
      layout();
      focus(w);
      machine.action("open", { app, system: sys });
      return w;
    }

    function closeWin(w, fromProcessEnd) {
      const i = wins.indexOf(w);
      if (i < 0) return;
      wins.splice(i, 1);
      w.el.remove();
      if (w.content.destroy) w.content.destroy();
      const def = p.apps[w.app];
      if (!fromProcessEnd && !def.shared) machine.end(w.pid, "close");
      machine.action("close", { app: w.app });
      const next = topWin();
      if (next) focus(next);
      else focusNone();
      layout();
      if (tty) relogin();
    }

    /* The console: after logging out (exit, or the shell was ended) you can log in again. */
    let reloginTimer = null;
    function relogin() {
      clearTimeout(reloginTimer);
      reloginTimer = setTimeout(() => {
        if (machine.state === "running" && !wins.length && screen.isConnected) open("terminal");
      }, 900);
    }

    /* ------------------------------------------------------------ machine events */
    function onEnd({ proc }) {
      for (const w of wins.slice()) if (w.pid === proc.pid) closeWin(w, true);
      // Without explorer.exe or Finder the taskbar / Dock and the file windows disappear.
      if (proc.restart) screen.classList.add("is-shell-gone");
    }
    function onRestart() {
      screen.classList.remove("is-shell-gone");
    }
    function onState(state) {
      if (overview) overview.hide();
      if (state === "running") {
        overlay.hidden = true;
        return;
      }
      for (const w of wins.slice()) closeWin(w, true);
      showStopped(state);
    }
    function onReboot() {
      for (const w of wins.slice()) closeWin(w, true);
      screen.classList.remove("is-shell-gone");
      overlay.hidden = true;
      ws = 0;
      wsCount = sys === "linux" ? 2 : 1;
      if (lockScreen) lockScreen.unlock();
      layout();
      if (tty) open("terminal");
    }
    function onTick() {
      const now = new Date();
      const time = now.toLocaleTimeString(OS.lang === "nl" ? "nl-NL" : "en-GB", { hour: "2-digit", minute: "2-digit" });
      for (const el of clockEls) el.textContent = sys === "windows" ? `${time}  ${now.toLocaleDateString(OS.lang === "nl" ? "nl-NL" : "en-GB")}` : sys === "macos" ? now.toLocaleDateString(OS.lang === "nl" ? "nl-NL" : "en-GB", { weekday: "short", day: "numeric", month: "short" }) + "  " + time : now.toLocaleDateString(OS.lang === "nl" ? "nl-NL" : "en-GB", { day: "numeric", month: "short" }) + "  " + time;
      for (const w of wins) {
        if (w.content.refresh) w.content.refresh();
        w.title.textContent = w.content.title();
      }
      if (lockScreen && lockScreen.locked()) lockScreen.tick();
    }

    function showStopped(state) {
      const name = machine.stoppedBy ? machine.stoppedBy.name : "";
      const explain = (key) => OS.el("div", { class: "os-crash-explain" }, OS.el("p", { class: "os-crash-q", text: OS.t("whatHappened") }), OS.el("p", null, OS.rich(OS.t(key, { name }))), state !== "logout" ? OS.el("p", { text: OS.t("filesKept") }) : null);
      const restart = OS.el("button", { type: "button", class: "os-crash-btn", text: state === "logout" ? OS.t("logIn") : OS.t("restartNow"), on: { click: () => machine.reboot(true) } });
      let content;
      if (state === "panic" && sys === "linux") content = [OS.el("pre", { class: "os-crash-log", text: `[  412.081734] ${OS.t("panicLinuxTitle")}\n[  412.081902] CPU: 2 PID: 1 Comm: systemd Not tainted ${p.kernel.version}\n[  412.082010] Call Trace:\n[  412.082044]  <TASK>\n[  412.082061]  panic+0x34a/0x380\n[  412.082093]  do_exit.cold+0x15/0x15\n[  412.082121] ---[ end Kernel panic - not syncing: Attempted to kill init! ]---` }), explain("panicExplain")];
      else if (state === "panic") content = [OS.el("pre", { class: "os-crash-log", text: `${OS.t("panicMacTitle")}\nDebugger message: panic\nKernel version: Darwin Kernel Version ${p.kernel.version}` }), explain("panicExplain")];
      else if (state === "bsod") content = [OS.el("p", { class: "os-bsod-face", text: OS.t("bsodFace") }), OS.el("p", { class: "os-bsod-text", text: OS.t("bsodText") }), OS.el("p", { class: "os-bsod-code", text: OS.t("bsodCode") }), explain("bsodExplain")];
      else content = [OS.el("div", { class: "os-login-avatar", text: "S" }), OS.el("p", { class: "os-login-name", text: OS.t("logoutTitle") }), explain("logoutExplain")];
      OS.fill(overlay, OS.el("div", { class: `os-crash is-${state} is-${sys}` }, content, restart));
      overlay.hidden = false;
      // Focus the screen, not the button: the Enter that caused the crash would otherwise press it.
      overlay.focus({ preventScroll: true });
    }

    OS.append(screen, OS.el("div", { class: "os-wallpaper" }), chrome, area, overview ? overview.el : null, spotlight ? spotlight.el : null, osdEl, lockScreen ? lockScreen.el : null, overlay);

    const api = { el: screen, open, launch, close: (w) => closeWin(w), machine, windows: wins };
    machine.events.on("proc:end", onEnd);
    machine.events.on("restarted", onRestart);
    machine.events.on("state", onState);
    machine.events.on("reboot", onReboot);
    document.addEventListener("os-sim-tick", onTick);
    onTick();
    if (machine.state !== "running") showStopped(machine.state);
    else if (tty) open("terminal");
    layout();
    if (!wins.length) focusNone();

    /* Stop listening when the screen is removed from the page. */
    api.destroy = () => {
      machine.events.off("proc:end", onEnd);
      machine.events.off("restarted", onRestart);
      machine.events.off("state", onState);
      machine.events.off("reboot", onReboot);
      document.removeEventListener("os-sim-tick", onTick);
      for (const w of wins.slice()) closeWin(w, false);
      clearTimeout(reloginTimer);
      clearTimeout(osdTimer);
    };
    return api;
  };
})();
