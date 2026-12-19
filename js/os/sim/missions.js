/*
 * sim/missions.js: small tasks to do in the simulated computers. They tick themselves off:
 * every mission listens to what the user does (machine.action: open, navigate, mkdir, write,
 * kill, …) and checks whether that completes it.
 *
 *   OS.sim.MISSIONS                       the list: { id, text, hint: { linux, windows, macos, fedora?, arch? }, gui?, done(action, machine) }
 *                                         (a hint for a distro replaces the Linux one there; gui: needs a desktop, so not on Arch)
 *   OS.sim.missionPanel(machines, only)   the checklist (only: a list of ids, or all); with two machines a column for each
 */
window.OS = window.OS || {};
OS.sim = OS.sim || {};

(function () {
  const last = (path) => String(path).split(/[\\/]/).filter(Boolean).pop() || "";
  const parent = (path) => {
    const parts = String(path).split(/[\\/]/).filter(Boolean);
    return parts[parts.length - 2] || "";
  };
  const same = (m, a, b) => (m.profile.fs.caseSensitive ? a === b : a.toLowerCase() === b.toLowerCase());

  OS.sim.MISSIONS = [
    {
      id: "documents",
      gui: true,
      text: { en: "Open the file manager and go to your **Documents** folder.", nl: "Open de bestandsbeheerder en ga naar je map **Documents** (Documenten)." },
      hint: {
        linux: { en: "Click the folder icon in the dock on the left (Files), then *Documents* in the side bar.", nl: "Klik op het map-icoon in het dock links (Bestanden), en dan op *Documenten* in de zijbalk." },
        fedora: { en: "Fedora has no dock on the desktop: click *Activities* (top left), then the folder icon (Files) in the dash at the bottom, then *Documents* in the side bar.", nl: "Fedora heeft geen dock op het bureaublad: klik op *Activiteiten* (linksboven), dan op het map-icoon (Bestanden) in de balk onderaan, en dan op *Documenten* in de zijbalk." },
        windows: { en: "Click the folder icon in the taskbar (File Explorer), then *Documents* on the left.", nl: "Klik op het map-icoon in de taakbalk (Verkenner), en dan links op *Documenten*." },
        macos: { en: "Click the first icon in the Dock (Finder), then *Documents* in the side bar.", nl: "Klik op het eerste icoon in het Dock (Finder), en dan op *Documenten* in de zijbalk." },
      },
      done: (a) => a.type === "navigate" && last(a.path).toLowerCase() === "documents",
    },
    {
      id: "pwd",
      text: { en: "Open the terminal and ask in which folder you are.", nl: "Open de terminal en vraag in welke map je bent." },
      hint: {
        linux: { en: "Type `pwd` (print working directory) and press Enter.", nl: "Typ `pwd` (print working directory) en druk op Enter." },
        windows: { en: "Type `Get-Location`, or the short alias `pwd`.", nl: "Typ `Get-Location`, of de korte alias `pwd`." },
        macos: { en: "Type `pwd` (print working directory) and press Enter.", nl: "Typ `pwd` (print working directory) en druk op Enter." },
      },
      done: (a) => a.type === "pwd",
    },
    {
      id: "hidden",
      text: { en: "Show the **hidden** files in your home folder.", nl: "Laat de **verborgen** bestanden in je thuismap zien." },
      hint: {
        linux: { en: "In the terminal: `ls -a`. In Files: tick *Show hidden files*. Hidden files on Linux simply start with a dot.", nl: "In de terminal: `ls -a`. In Bestanden: vink *Verborgen bestanden tonen* aan. Op Linux begint een verborgen bestand gewoon met een punt." },
        arch: { en: "Type `ls -a` in your home folder. Hidden files on Linux simply start with a dot.", nl: "Typ `ls -a` in je thuismap. Op Linux begint een verborgen bestand gewoon met een punt." },
        windows: { en: "In the terminal: `Get-ChildItem -Force` (or `ls -Force`). In File Explorer: tick *Hidden items*. On Windows, hidden is a property of the file.", nl: "In de terminal: `Get-ChildItem -Force` (of `ls -Force`). In Verkenner: vink *Verborgen items* aan. Op Windows is verborgen een eigenschap van het bestand." },
        macos: { en: "In the terminal: `ls -a`. In Finder: tick *Show hidden files* (on a real Mac: Cmd+Shift+.).", nl: "In de terminal: `ls -a`. In Finder: vink *Verborgen bestanden tonen* aan (op een echte Mac: Cmd+Shift+.)." },
      },
      done: (a, m) => (a.type === "list" && a.hidden && a.path === m.fs.format(m.fs.home)) || (a.type === "hidden" && a.on),
    },
    {
      id: "mkdir",
      text: { en: "Use the **terminal** to make a folder `project` inside Documents.", nl: "Maak met de **terminal** een map `project` in Documents." },
      hint: {
        linux: { en: "`cd Documents`, then `mkdir project`. Check it with `ls`.", nl: "`cd Documents`, daarna `mkdir project`. Controleer het met `ls`." },
        windows: { en: "`cd Documents`, then `mkdir project` (or `New-Item -ItemType Directory project`).", nl: "`cd Documents`, daarna `mkdir project` (of `New-Item -ItemType Directory project`)." },
        macos: { en: "`cd Documents`, then `mkdir project`. Check it with `ls`.", nl: "`cd Documents`, daarna `mkdir project`. Controleer het met `ls`." },
      },
      done: (a, m) => a.type === "mkdir" && a.via === "terminal" && same(m, last(a.path), "project") && parent(a.path).toLowerCase() === "documents",
    },
    {
      id: "save",
      gui: true,
      text: { en: "Write a short text in the **text editor** and save it in the folder `project`.", nl: "Schrijf een korte tekst in de **teksteditor** en sla die op in de map `project`." },
      hint: {
        linux: { en: "Open Text Editor, type something, click *Save* and type the path, for example `/home/student/Documents/project/hello.txt`.", nl: "Open Teksteditor, typ iets, klik op *Opslaan* en typ het pad, bijvoorbeeld `/home/student/Documents/project/hallo.txt`." },
        windows: { en: "Open Notepad, type something, click *Save* and type `C:\\Users\\student\\Documents\\project\\hello.txt`. Note the backslashes.", nl: "Open Kladblok, typ iets, klik op *Opslaan* en typ `C:\\Users\\student\\Documents\\project\\hallo.txt`. Let op de backslashes." },
        macos: { en: "Open TextEdit, type something, click *Save* and type `/Users/student/Documents/project/hello.txt`.", nl: "Open Teksteditor, typ iets, klik op *Opslaan* en typ `/Users/student/Documents/project/hallo.txt`." },
      },
      done: (a) => a.type === "write" && a.via === "editor" && parent(a.path).toLowerCase() === "project",
    },
    {
      id: "kill",
      gui: true,
      text: { en: "Open the text editor again. Then end it with the **task manager**: find its PID first.", nl: "Open de teksteditor opnieuw. Beëindig hem daarna met **taakbeheer**: zoek eerst zijn PID op." },
      hint: {
        linux: { en: "Open System Monitor, find `gnome-text-editor`, select it and click *End Process*.", nl: "Open Systeemmonitor, zoek `gnome-text-editor`, selecteer het en klik op *Proces beëindigen*." },
        windows: { en: "Open Task Manager (on a real PC: Ctrl+Shift+Esc), find `notepad.exe`, select it and click *End task*.", nl: "Open Taakbeheer (op een echte pc: Ctrl+Shift+Esc), zoek `notepad.exe`, selecteer het en klik op *Taak beëindigen*." },
        macos: { en: "Open Activity Monitor, find `TextEdit` and click the ⓧ button. Or use the round menu at the top left → *Force Quit…*.", nl: "Open Activiteitenweergave, zoek `TextEdit` en klik op de knop ⓧ. Of gebruik het ronde menu linksboven → *Forceer stop…*." },
      },
      done: (a) => a.type === "kill" && a.app === "editor" && (a.via === "taskmgr" || a.via === "forcequit"),
    },
    {
      id: "kernel",
      text: { en: "Find out which **kernel** this system runs, and which version.", nl: "Zoek uit welke **kernel** dit systeem gebruikt, en welke versie." },
      hint: {
        linux: { en: "`uname -a` or `neofetch` in the terminal, or Settings → About.", nl: "`uname -a` of `neofetch` in de terminal, of Instellingen → Info." },
        arch: { en: "`uname -a`, or `neofetch` for a summary. (There is no Settings window: Arch has only the console.)", nl: "`uname -a`, of `neofetch` voor een overzicht. (Er is geen venster Instellingen: Arch heeft alleen de console.)" },
        windows: { en: "`systeminfo` or `Get-ComputerInfo` in the terminal, or Settings → About. (`uname` does not exist on Windows!)", nl: "`systeminfo` of `Get-ComputerInfo` in de terminal, of Instellingen → Info. (`uname` bestaat niet op Windows!)" },
        macos: { en: "`uname -a` in the terminal, or the menu at the top left → *About This Mac*.", nl: "`uname -a` in de terminal, of het menu linksboven → *Over deze Mac*." },
      },
      done: (a) => a.type === "kernel" || a.type === "about",
    },
    {
      id: "drivers",
      text: { en: "Find which **driver** handles the disk.", nl: "Zoek op welke **driver** de schijf bestuurt." },
      hint: {
        linux: { en: "Settings → *Devices and drivers*, or `lsmod` in the terminal (drivers on Linux are kernel modules).", nl: "Instellingen → *Apparaten en drivers*, of `lsmod` in de terminal (drivers zijn op Linux kernelmodules)." },
        arch: { en: "`lsmod`: drivers on Linux are kernel modules.", nl: "`lsmod`: drivers zijn op Linux kernelmodules." },
        windows: { en: "Settings → *Devices and drivers*, or `driverquery` in the terminal (drivers are .sys files).", nl: "Instellingen → *Apparaten en drivers*, of `driverquery` in de terminal (drivers zijn .sys-bestanden)." },
        macos: { en: "System Settings → *Devices and drivers*, or `kextstat` in the terminal (drivers are kernel extensions).", nl: "Systeeminstellingen → *Apparaten en drivers*, of `kextstat` in de terminal (drivers zijn kernelextensies)." },
      },
      done: (a) => a.type === "drivers",
    },
    {
      id: "trash",
      gui: true,
      text: { en: "Delete a file **with the file manager**, then find it back in the trash.", nl: "Verwijder een bestand **met de bestandsbeheerder** en vind het terug in de prullenbak." },
      hint: {
        linux: { en: "Select a file and click 🗑. Then open *Trash* in the side bar. (With `rm` in the terminal a file is gone for good!)", nl: "Selecteer een bestand en klik op 🗑. Open daarna *Prullenbak* in de zijbalk. (Met `rm` in de terminal is een bestand echt weg!)" },
        windows: { en: "Select a file and click 🗑. Then open the *Recycle Bin* (on the left or on the desktop).", nl: "Selecteer een bestand en klik op 🗑. Open daarna de *Prullenbak* (links of op het bureaublad)." },
        macos: { en: "Select a file and click 🗑. Then click the trash at the right end of the Dock.", nl: "Selecteer een bestand en klik op 🗑. Klik daarna op de prullenmand rechts in het Dock." },
      },
      done: (a, m) => a.type === "navigate" && a.path === m.fs.format(m.fs.parse(m.profile.fs.trash, [])) && m.fs.list(m.fs.parse(m.profile.fs.trash, [])).length > 0,
    },
    {
      id: "workspace",
      gui: true,
      text: { en: "Move a window to a **second workspace** (a virtual desktop).", nl: "Zet een venster op een **tweede werkblad** (een virtueel bureaublad)." },
      hint: {
        linux: { en: "Open a program, click *Activities* (top left) and drag its window onto the empty workspace at the top (or click ⇥ on the window). Ctrl+Alt+Shift+→ does it with the keyboard.", nl: "Open een programma, klik op *Activiteiten* (linksboven) en sleep het venster naar het lege werkblad bovenaan (of klik op ⇥ bij het venster). Met het toetsenbord: Ctrl+Alt+Shift+→." },
        windows: { en: "Open a program, click *Task View* in the taskbar (next to search), click *+ New desktop* and drag the window onto it.", nl: "Open een programma, klik op *Taakweergave* in de taakbalk (naast zoeken), klik op *+ Nieuw bureaublad* en sleep het venster erheen." },
        macos: { en: "Open a program, click *Mission Control* in the Dock (or press Ctrl+↑), click + at the top to add a desktop and drag the window onto it.", nl: "Open een programma, klik op *Mission Control* in het Dock (of druk op Ctrl+↑), klik bovenaan op + om een bureaublad toe te voegen en sleep het venster erheen." },
      },
      done: (a) => a.type === "move-workspace" && a.index > 0,
    },
  ];

  OS.addText({
    mHintFor: { en: "How on {name}", nl: "Hoe op {name}" },
    mDoneOn: { en: "done on {name}", nl: "gedaan op {name}" },
    mNotDoneOn: { en: "not yet done on {name}", nl: "nog niet gedaan op {name}" },
    mConsoleOnly: { en: "This Arch install has no desktop, so the missions for desktop programs are left out here. Do them on Ubuntu or Fedora.", nl: "Deze Arch-installatie heeft geen desktop, dus de opdrachten voor desktopprogramma's staan hier niet. Doe die op Ubuntu of Fedora." },
  });

  /* machines: one or two; the panel keeps itself up to date. */
  OS.sim.missionPanel = function (machines, only) {
    const console = machines.every((m) => m.profile.tty);
    const items = (only ? OS.sim.MISSIONS.filter((m) => only.includes(m.id)) : OS.sim.MISSIONS).filter((m) => !(console && m.gui));
    const hintFor = (mission, m) => mission.hint[m.variant] || mission.hint[m.system];
    const count = OS.el("p", { class: "os-m-count" });
    const marks = machines.map(() => ({}));
    const list = OS.el(
      "ol",
      { class: "os-m-list" },
      items.map((mission) =>
        OS.el(
          "li",
          { class: "os-m-item", dataset: { id: mission.id } },
          OS.el(
            "div",
            { class: "os-m-row" },
            machines.map((m, i) => {
              const mark = OS.el("span", { class: "os-m-mark", attrs: { role: "img" } });
              marks[i][mission.id] = mark;
              return mark;
            }),
            OS.el("span", { class: "os-m-text" }, OS.rich(mission.text))
          ),
          OS.el(
            "details",
            { class: "os-m-hint" },
            OS.el("summary", { text: OS.t("missionHint") }),
            machines.map((m) => OS.el("p", null, machines.length > 1 ? OS.el("strong", { text: m.profile.name + ": " }) : null, OS.rich(hintFor(mission, m))))
          )
        )
      )
    );

    function render() {
      let done = 0;
      items.forEach((mission) => {
        let all = true;
        machines.forEach((m, i) => {
          const ok = m.missions.has(mission.id) || Boolean(OS.progress && OS.progress.marked(`mission:${mission.id}:${m.system}`));
          all = all && ok;
          const mark = marks[i][mission.id];
          mark.classList.toggle("is-done", ok);
          mark.textContent = ok ? "✓" : "";
          mark.setAttribute("aria-label", OS.t(ok ? "mDoneOn" : "mNotDoneOn", { name: m.profile.name }));
          mark.title = m.profile.name;
        });
        list.querySelector(`[data-id="${mission.id}"]`).classList.toggle("is-done", all);
        if (all) done++;
      });
      count.textContent = OS.t("missionsDone", { n: done, total: items.length });
    }

    const handlers = machines.map((m) => {
      const fn = (a) => {
        if (m.state !== "running") return;
        for (const mission of items) {
          if (m.missions.has(mission.id) || !mission.done(a, m)) continue;
          m.missions.add(mission.id);
          // kept in the progress record (js/os/feedback.js), so a progress file remembers it
          const mark = `mission:${mission.id}:${m.system}`;
          if (OS.progress && !OS.progress.marked(mark)) OS.progress.mark(mark);
        }
        render();
      };
      m.events.on("action", fn);
      return fn;
    });
    const resets = machines.map((m) => {
      const fn = () => render();
      m.events.on("reboot", fn);
      return fn;
    });
    render();

    const el = OS.el("section", { class: "os-missions" + (machines.length > 1 ? " is-two" : ""), attrs: { "aria-label": OS.t("missions") } }, OS.el("h4", { class: "os-m-title", text: OS.t("missions") }), count, console ? OS.el("p", { class: "os-m-note", text: OS.t("mConsoleOnly") }) : null, list);
    return {
      el,
      destroy() {
        machines.forEach((m, i) => {
          m.events.off("action", handlers[i]);
          m.events.off("reboot", resets[i]);
        });
      },
    };
  };
})();
