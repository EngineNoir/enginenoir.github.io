/*
 * widgets/files.js: how a file system finds a file, and what "delete" really does.
 *
 *   OS.widgets.files({ mode: "find" | "delete", system })
 *
 *   find    A path is looked up one folder at a time. Every folder is a small table
 *           "name → number"; the number points to an inode (Linux, macOS) or an MFT record
 *           (Windows) with the owner, the rights, the size and the blocks where the data is.
 *           Opening the file adds a row to the process's file descriptor table.
 *   delete  Deleting removes the name and marks the blocks as free, but the data stays on the disk
 *           until something else is written there.
 */
window.OS = window.OS || {};
OS.widgets = OS.widgets || {};

(function () {
  OS.addText({
    fwMode: { en: "Part", nl: "Onderdeel" },
    fwFind: { en: "Find a file", nl: "Een bestand vinden" },
    fwDelete: { en: "Delete a file", nl: "Een bestand verwijderen" },
    fwPath: { en: "Path", nl: "Pad" },
    fwGo: { en: "Look up", nl: "Opzoeken" },
    fwDir: { en: "Folder being read: {name}", nl: "Map die gelezen wordt: {name}" },
    fwName: { en: "Name", nl: "Naam" },
    fwNumber: { en: "Number", nl: "Nummer" },
    fwInode: { en: "inode {n}", nl: "inode {n}" },
    fwRecord: { en: "MFT record {n}", nl: "MFT-record {n}" },
    fwDisk: { en: "Disk blocks", nl: "Blokken op de schijf" },
    fwFd: { en: "File descriptor table of the process", nl: "Tabel met bestandsdescriptoren van het proces" },
    fwFree: { en: "free", nl: "vrij" },
    fwOwner: { en: "Owner", nl: "Eigenaar" },
    fwRights: { en: "Rights", nl: "Rechten" },
    fwSize: { en: "Size", nl: "Grootte" },
    fwBlocks: { en: "Blocks", nl: "Blokken" },
    fwLinks: { en: "Names pointing here", nl: "Namen die hierheen wijzen" },
  });

  /*
   * One small disk, the same for every system; only the names and numbers differ.
   * dirs: number → { name, owner, entries: [[name, number], ...], closed: true if only its owner may enter }
   */
  const DISKS = {
    linux: { root: 2, sep: "/", kind: "inode", prefix: "/", sample: ["/home/student/Documents/report.txt", "/home/student/Documents/missing.txt", "/home/alex/private.txt"] },
    macos: { root: 2, sep: "/", kind: "inode", prefix: "/", sample: ["/Users/student/Documents/report.txt", "/Users/student/Documents/missing.txt", "/Users/alex/private.txt"] },
    windows: { root: 5, sep: "\\", kind: "record", prefix: "C:\\", sample: ["C:\\Users\\student\\Documents\\report.txt", "C:\\Users\\student\\Documents\\missing.txt", "C:\\Users\\alex\\private.txt"] },
  };

  function tree(system) {
    const w = system === "windows";
    const n = w ? { root: 5, home: 312, me: 2048, docs: 2101, file: 2210, alex: 2300, priv: 2311, sys: 1200, notes: 2105 } : { root: 2, home: 12, me: 401, docs: 522, file: 777, alex: 455, priv: 460, sys: 30, notes: 523 };
    const homeName = system === "linux" ? "home" : "Users";
    const sysName = system === "linux" ? "etc" : system === "macos" ? "System" : "Windows";
    const dirs = {
      [n.root]: { name: w ? "C:\\" : "/", owner: w ? "SYSTEM" : "root", entries: [[sysName, n.sys], [homeName, n.home]] },
      [n.home]: { name: homeName, owner: w ? "SYSTEM" : "root", entries: [["alex", n.alex], ["student", n.me]] },
      [n.me]: { name: "student", owner: "student", entries: [["Desktop", n.me + 3], ["Documents", n.docs], ["Downloads", n.me + 5]] },
      [n.docs]: { name: "Documents", owner: "student", entries: [["notes.txt", n.notes], ["report.txt", n.file]] },
      [n.alex]: { name: "alex", owner: "alex", closed: true, entries: [["private.txt", n.priv]] },
    };
    const file = { number: n.file, name: "report.txt", owner: "student", rights: w ? "student: Full control; Administrators: Full control" : "rw-r--r--", size: "9.8 KB", blocks: [41, 42, 43], links: 1 };
    return { n, dirs, file };
  }

  OS.widgets.files = function (options) {
    let mode = options.mode || "find";
    let system = options.system || "linux";
    let steps = [];
    let t = tree(system);
    // The disk: 12 blocks, three of them hold the report; one holds another file.
    let blocks = [];
    const resetDisk = () => {
      blocks = Array.from({ length: 12 }, (_, i) => ({ id: 36 + i, used: false, data: "" }));
      const put = (id, data) => Object.assign(blocks[id - 36], { used: true, data });
      put(41, "Report: oper");
      put(42, "ating system");
      put(43, "s compared…");
      put(38, "notes notes");
    };
    resetDisk();

    const input = OS.el("input", { type: "text", class: "os-mem-input is-wide", attrs: { spellcheck: "false", autocomplete: "off", "aria-label": OS.t("fwPath") } });
    const samples = OS.el("div", { class: "os-mem-examples" });
    const dirBox = OS.el("div", { class: "os-fw-dir" });
    const nodeBox = OS.el("div", { class: "os-fw-node" });
    const diskBox = OS.el("div", { class: "os-fw-disk" });
    const fdBox = OS.el("div", { class: "os-fw-fd" });
    const log = OS.el("ol", { class: "os-dv-log", attrs: { "aria-live": "polite" } });
    const findRow = OS.el("div", { class: "os-w-controls" }, OS.el("label", { class: "os-control" }, OS.el("span", { text: OS.t("fwPath") }), input), OS.button(OS.t("fwGo"), () => run(), "btn-small"));
    const numberName = (num) => (DISKS[system].kind === "inode" ? OS.t("fwInode", { n: num }) : OS.t("fwRecord", { n: num }));
    const L = (en, nl) => ({ en, nl });

    function findSteps(path) {
      const d = DISKS[system];
      const s = [];
      let rest = path.trim();
      if (system === "windows") rest = rest.replace(/^c:\\?/i, "");
      else rest = rest.replace(/^\/+/, "");
      const parts = rest.split(d.sep).filter(Boolean);
      const same = (a, b) => (system === "linux" ? a === b : a.toLowerCase() === b.toLowerCase());
      s.push({ text: L(`The kernel splits the path into parts: ${parts.map((x) => "`" + x + "`").join(", ")}. It starts at the top folder, which always has the same number: ${numberName(d.root)}.`, `De kernel splitst het pad in delen: ${parts.map((x) => "`" + x + "`").join(", ")}. Hij begint bij de bovenste map, die altijd hetzelfde nummer heeft: ${numberName(d.root)}.`) });
      let current = t.dirs[d.root];
      let currentNum = d.root;
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (current.closed && current.owner !== "student") {
          s.push({ dir: currentNum, text: L(`Folder \`${current.name}\` belongs to ${current.owner} and is closed to others. The kernel checks the rights before it reads the folder: **permission denied**.`, `Map \`${current.name}\` is van ${current.owner} en is gesloten voor anderen. De kernel controleert de rechten voordat hij de map leest: **geen toegang**.`), error: system === "windows" ? "Access is denied." : "Permission denied" });
          return s;
        }
        const entry = current.entries.find(([name]) => same(name, part));
        if (!entry) {
          s.push({ dir: currentNum, text: L(`Folder \`${current.name}\` has no entry \`${part}\`. The search stops: **no such file**.`, `Map \`${current.name}\` heeft geen regel \`${part}\`. Het zoeken stopt: **bestand bestaat niet**.`), error: system === "windows" ? "Cannot find path because it does not exist." : "No such file or directory" });
          return s;
        }
        const [name, num] = entry;
        s.push({ dir: currentNum, hit: name, text: L(`In folder \`${current.name}\` the kernel looks up \`${part}\` and finds number ${num}.${system !== "linux" && name !== part ? ` (Capitals do not matter on ${OS.systemName(system)}: \`${part}\` = \`${name}\`.)` : ""}`, `In map \`${current.name}\` zoekt de kernel \`${part}\` op en vindt nummer ${num}.${system !== "linux" && name !== part ? ` (Hoofdletters maken op ${OS.systemName(system)} niet uit: \`${part}\` = \`${name}\`.)` : ""}`) });
        if (t.dirs[num]) {
          current = t.dirs[num];
          currentNum = num;
        } else if (num === t.file.number && i === parts.length - 1) {
          s.push({ node: true, text: L(`${numberName(num)} holds everything about the file **except its name**: owner, rights, size, and the blocks where the data is (${t.file.blocks.join(", ")}). The kernel checks the rights: student may read.`, `${numberName(num)} bevat alles over het bestand **behalve de naam**: eigenaar, rechten, grootte, en de blokken waar de gegevens staan (${t.file.blocks.join(", ")}). De kernel controleert de rechten: student mag lezen.`) });
          s.push({ node: true, blocks: t.file.blocks, text: L("To read the file, the kernel asks the disk driver for exactly those blocks.", "Om het bestand te lezen vraagt de kernel de schijfdriver om precies die blokken.") });
          s.push({ node: true, fd: true, text: system === "windows" ? L("The process gets a **handle**: a row in its handle table that points to the open file. From now on the program only uses that number.", "Het proces krijgt een **handle**: een regel in zijn handletabel die naar het geopende bestand wijst. Vanaf nu gebruikt het programma alleen dat nummer.") : L("The process gets a **file descriptor**: row 3 in its table (0, 1 and 2 are always the keyboard input, the output and the error output). From now on the program only uses that number.", "Het proces krijgt een **bestandsdescriptor**: regel 3 in zijn tabel (0, 1 en 2 zijn altijd de invoer van het toetsenbord, de uitvoer en de foutuitvoer). Vanaf nu gebruikt het programma alleen dat nummer.") });
          return s;
        } else {
          s.push({ text: L(`\`${part}\` is not a folder, so the path cannot go on.`, `\`${part}\` is geen map, dus het pad kan niet verder.`), error: "Not a directory" });
          return s;
        }
      }
      s.push({ dir: currentNum, text: L(`\`${current.name}\` is a folder. Its table is shown on the left.`, `\`${current.name}\` is een map. De tabel ervan staat links.`) });
      return s;
    }

    function deleteSteps() {
      const trash = { linux: "~/.local/share/Trash", windows: "C:\\$Recycle.Bin", macos: "~/.Trash" }[system];
      const cmd = { linux: "rm report.txt", windows: "Remove-Item report.txt", macos: "rm report.txt" }[system];
      return [
        { dir: t.n.docs, hit: "report.txt", node: true, blocks: t.file.blocks, text: L(`Before: folder Documents has a line \`report.txt → ${t.file.number}\`, and the data is in blocks ${t.file.blocks.join(", ")}.`, `Voor: map Documents heeft een regel \`report.txt → ${t.file.number}\`, en de gegevens staan in blok ${t.file.blocks.join(", ")}.`) },
        { dir: t.n.docs, node: true, text: L(`Moving to the ${OS.L({ linux: { en: "Trash", nl: "Prullenbak" }, windows: { en: "Recycle Bin", nl: "Prullenbak" }, macos: { en: "Trash", nl: "Prullenmand" } }[system])} does not delete anything: it only moves the line to another folder (\`${trash}\`). Now we really delete it: \`${cmd}\`.`, `Naar de ${OS.L({ linux: { en: "Trash", nl: "Prullenbak" }, windows: { en: "Recycle Bin", nl: "Prullenbak" }, macos: { en: "Trash", nl: "Prullenmand" } }[system])} verplaatsen verwijdert niets: het zet de regel alleen in een andere map (\`${trash}\`). Nu verwijderen we echt: \`${cmd}\`.`), apply: () => (t.dirs[t.n.docs].entries = t.dirs[t.n.docs].entries.filter(([x]) => x !== "report.txt")) },
        { dir: t.n.docs, node: true, text: L("The line is gone from the folder. No name points to the file any more, so the kernel marks the inode/record as free.", "De regel is weg uit de map. Geen naam wijst nog naar het bestand, dus de kernel markeert de inode/het record als vrij."), apply: () => (t.file.links = 0) },
        { blocks: t.file.blocks, text: L("Blocks 41, 42 and 43 are marked **free** in the list of free blocks. But look: the data is **still there**. Nothing was erased, because that would cost time.", "Blok 41, 42 en 43 worden als **vrij** gemarkeerd in de lijst met vrije blokken. Maar kijk: de gegevens staan **er nog**. Er is niets gewist, want dat kost tijd."), apply: () => t.file.blocks.forEach((b) => (blocks[b - 36].used = false)) },
        { blocks: [41], text: L("Later a new file is saved. The kernel picks a free block: 41. Only now is part of the old data overwritten. Until then a recovery program can find the old text back.", "Later wordt er een nieuw bestand opgeslagen. De kernel kiest een vrij blok: 41. Pas nu wordt een deel van de oude gegevens overschreven. Tot dan kan een herstelprogramma de oude tekst terugvinden."), apply: () => Object.assign(blocks[41 - 36], { used: true, data: "photo.jpg ÿØÿà" }) },
        { text: L("That is why you wipe a disk before you give it away. SSDs with **TRIM** clear freed blocks sooner, and an **encrypted** disk only leaves unreadable data behind.", "Daarom wis je een schijf voordat je hem weggeeft. SSD's met **TRIM** maken vrije blokken sneller leeg, en een **versleutelde** schijf laat alleen onleesbare gegevens achter.") },
      ];
    }

    function drawPanels(st) {
      const dir = st && st.dir != null ? t.dirs[st.dir] : null;
      OS.fill(
        dirBox,
        dir
          ? OS.el(
              "table",
              { class: "os-dv-table" },
              OS.el("caption", { text: OS.t("fwDir", { name: dir.name }) }),
              OS.el("thead", null, OS.el("tr", null, OS.el("th", { scope: "col", text: OS.t("fwName") }), OS.el("th", { scope: "col", text: OS.t("fwNumber") }))),
              OS.el("tbody", null, dir.entries.map(([name, num]) => OS.el("tr", { class: st.hit === name ? "is-active" : "" }, OS.el("td", null, OS.el("code", { text: name })), OS.el("td", { text: String(num) }))))
            )
          : null
      );
      OS.fill(
        nodeBox,
        st && st.node
          ? OS.el(
              "dl",
              { class: "os-fw-card" + (t.file.links === 0 ? " is-freed" : "") },
              OS.el("dt", { class: "os-fw-card-title", text: numberName(t.file.number) + (t.file.links === 0 ? " · " + OS.t("fwFree") : "") }),
              [[OS.t("fwOwner"), t.file.owner], [OS.t("fwRights"), t.file.rights], [OS.t("fwSize"), t.file.size], [OS.t("fwBlocks"), t.file.blocks.join(", ")], [OS.t("fwLinks"), String(t.file.links)]].map(([k, v]) => OS.el("div", null, OS.el("dt", { text: k }), OS.el("dd", { text: v })))
            )
          : null
      );
      OS.fill(
        diskBox,
        OS.el("p", { class: "os-mem-head", text: OS.t("fwDisk") }),
        OS.el(
          "div",
          { class: "os-fw-blocks" },
          blocks.map((b) => OS.el("div", { class: "os-fw-block" + (b.used ? " is-used" : "") + (b.data && !b.used ? " is-ghost" : "") + (st && st.blocks && st.blocks.includes(b.id) ? " is-active" : "") }, OS.el("span", { class: "os-mem-fnum", text: String(b.id) }), OS.el("span", { class: "os-fw-data", text: b.data || OS.t("fwFree") })))
        )
      );
      OS.fill(
        fdBox,
        st && st.fd
          ? OS.el(
              "table",
              { class: "os-dv-table" },
              OS.el("caption", { text: system === "windows" ? OS.t("fwFd").replace(/file descriptor/i, "handle").replace(/bestandsdescriptoren/i, "handles") : OS.t("fwFd") }),
              OS.el(
                "tbody",
                null,
                (system === "windows" ? [["0x4", "\\Device\\ConDrv"], ["0x8", "\\Device\\ConDrv"], ["0x1a4", "report.txt"]] : [["0", "stdin (keyboard)"], ["1", "stdout (screen)"], ["2", "stderr (screen)"], ["3", "report.txt"]]).map(([k, v]) => OS.el("tr", { class: v === "report.txt" ? "is-active" : "" }, OS.el("td", null, OS.el("code", { text: k })), OS.el("td", { text: v })))
              )
            )
          : null
      );
    }

    function show(i) {
      if (!steps.length) {
        OS.fill(log, OS.el("li", { class: "os-muted", text: "…" }));
        drawPanels(null);
        return;
      }
      // Rebuild the disk from the start up to this step, so "Previous" also works.
      t = tree(system);
      resetDisk();
      steps.slice(0, i + 1).forEach((st) => st.apply && st.apply());
      OS.fill(log, steps.slice(0, i + 1).map((x, n) => OS.el("li", { class: (n === i ? "is-now " : "") + (x.error ? "is-error" : "") }, OS.rich(x.text), x.error ? OS.el("code", { class: "os-fw-err", text: x.error }) : null)));
      drawPanels(steps[i]);
    }

    const stepper = OS.stepper({ count: () => Math.max(1, steps.length), show });

    function run(path) {
      t = tree(system);
      resetDisk();
      if (path != null) input.value = path;
      steps = mode === "find" ? findSteps(input.value) : deleteSteps();
      stepper.reset();
    }

    function setup() {
      findRow.hidden = mode !== "find";
      samples.hidden = mode !== "find";
      OS.fill(samples, DISKS[system].sample.map((p) => OS.button(p, () => run(p), "btn-outline btn-small os-path-btn")));
      if (mode === "find") run(DISKS[system].sample[0]);
      else run();
    }

    input.addEventListener("keydown", (e) => e.key === "Enter" && run());
    const controls = OS.el(
      "div",
      { class: "os-w-controls" },
      OS.segmented({ label: OS.t("fwMode"), options: [["find", OS.t("fwFind")], ["delete", OS.t("fwDelete")]], value: mode, onChange: (m) => ((mode = m), setup()) }),
      OS.segmented({ label: OS.t("chooseSystem"), options: OS.SYSTEMS.map((s) => [s, OS.systemName(s)]), value: system, onChange: (s) => ((system = s), setup()) })
    );
    const el = OS.el("div", { class: "os-fw" }, controls, findRow, samples, OS.el("div", { class: "os-fw-grid" }, dirBox, nodeBox, fdBox), diskBox, log, stepper.el);
    setup();
    return el;
  };
})();
