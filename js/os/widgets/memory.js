/*
 * widgets/memory.js: virtual memory with page tables.
 *
 *   OS.widgets.memory({ system })
 *
 * Two processes each have their own page table. Every address a program uses is split into a
 * page number and an offset (pages of 4 KiB = 0x1000 bytes). The page table says in which frame
 * of the real memory (RAM) that page is, and what the program may do with it.
 *
 * Try: a normal read, a page both processes share, a page that is on the disk (page fault, the
 * kernel fetches it), a page that does not belong to the process (crash), and writing to code
 * (read only: crash).
 */
window.OS = window.OS || {};
OS.widgets = OS.widgets || {};

(function () {
  OS.addText({
    mProcess: { en: "Process", nl: "Proces" },
    mAccess: { en: "Access", nl: "Toegang" },
    mRead: { en: "read", nl: "lezen" },
    mWrite: { en: "write", nl: "schrijven" },
    mAddress: { en: "Virtual address (hex)", nl: "Virtueel adres (hex)" },
    mGo: { en: "Translate", nl: "Vertaal" },
    mReset: { en: "Start again", nl: "Opnieuw" },
    mExamples: { en: "Examples:", nl: "Voorbeelden:" },
    mExNormal: { en: "normal read", nl: "gewoon lezen" },
    mExShared: { en: "shared library", nl: "gedeelde bibliotheek" },
    mExDisk: { en: "page on disk", nl: "pagina op schijf" },
    mExNotMine: { en: "not mapped", nl: "niet gekoppeld" },
    mExCode: { en: "write to code", nl: "naar code schrijven" },
    mTable: { en: "Page table of {name}", nl: "Paginatabel van {name}" },
    mPage: { en: "Page", nl: "Pagina" },
    mFrame: { en: "Frame", nl: "Frame" },
    mRights: { en: "Rights", nl: "Rechten" },
    mWhat: { en: "Contains", nl: "Bevat" },
    mRam: { en: "Physical memory (RAM)", nl: "Fysiek geheugen (RAM)" },
    mDisk: { en: "Disk: {file}", nl: "Schijf: {file}" },
    mFree: { en: "free", nl: "vrij" },
    mNone: { en: "—", nl: "—" },
    mOnDisk: { en: "on disk", nl: "op schijf" },
    mBad: { en: "Not a hexadecimal address from 0x0000 to 0xFFFF.", nl: "Geen hexadecimaal adres van 0x0000 tot 0xFFFF." },
    mCode: { en: "code", nl: "code" },
    mLib: { en: "library (shared)", nl: "bibliotheek (gedeeld)" },
    mData: { en: "data", nl: "gegevens" },
    mStack: { en: "stack", nl: "stack" },
  });

  const PAGE = 0x1000;
  const hex = (n, w) => "0x" + n.toString(16).toUpperCase().padStart(w || 4, "0");
  const SWAP = { linux: "swap", windows: "pagefile.sys", macos: "/System/Volumes/VM/swapfile0" };
  const CRASH = { linux: "Segmentation fault (SIGSEGV)", windows: "Exception 0xC0000005: access violation", macos: "EXC_BAD_ACCESS (SIGSEGV)" };

  /* rights: r = read, w = write, x = run as code */
  function fresh() {
    return {
      A: {
        name: { en: "Browser", nl: "Browser" },
        pages: [
          { what: "mCode", frame: 3, rights: "r-x" },
          { what: "mLib", frame: 6, rights: "r-x" },
          { what: "mData", frame: 1, rights: "rw-" },
          { what: "mData", frame: null, disk: true, rights: "rw-" },
          null,
          { what: "mStack", frame: 4, rights: "rw-" },
        ],
      },
      B: {
        name: { en: "Editor", nl: "Editor" },
        pages: [
          { what: "mCode", frame: 0, rights: "r-x" },
          { what: "mLib", frame: 6, rights: "r-x" },
          { what: "mData", frame: 5, rights: "rw-" },
          null,
          null,
          { what: "mStack", frame: 2, rights: "rw-" },
        ],
      },
    };
  }

  const EXAMPLES = [
    ["mExNormal", "A", 0x2a10, "read"],
    ["mExShared", "B", 0x1044, "read"],
    ["mExDisk", "A", 0x3008, "read"],
    ["mExNotMine", "B", 0x4000, "read"],
    ["mExCode", "A", 0x0100, "write"],
  ];

  OS.widgets.memory = function (options) {
    let system = options.system || "linux";
    let procs = fresh();
    let who = "A";
    let access = "read";
    let steps = [];
    let marks = {};

    const addr = OS.el("input", { type: "text", value: "0x2A10", class: "os-mem-input", attrs: { spellcheck: "false", autocomplete: "off", "aria-label": OS.t("mAddress") } });
    const whoSeg = OS.segmented({ label: OS.t("mProcess"), options: [["A", "A: " + OS.L(procs.A.name)], ["B", "B: " + OS.L(procs.B.name)]], value: who, onChange: (v) => ((who = v), draw()) });
    const accessSeg = OS.segmented({ label: OS.t("mAccess"), options: [["read", OS.t("mRead")], ["write", OS.t("mWrite")]], value: access, onChange: (v) => (access = v) });
    const systemSeg = OS.segmented({ label: OS.t("chooseSystem"), options: OS.SYSTEMS.map((s) => [s, OS.systemName(s)]), value: system, onChange: (s) => ((system = s), draw()) });

    const tables = OS.el("div", { class: "os-mem-tables" });
    const ram = OS.el("div", { class: "os-mem-ram" });
    const log = OS.el("ol", { class: "os-dv-log", attrs: { "aria-live": "polite" } });

    function frameOwner(f) {
      const owners = [];
      for (const key of ["A", "B"]) procs[key].pages.forEach((pg, i) => pg && pg.frame === f && owners.push({ key, page: i, what: pg.what }));
      return owners;
    }

    function draw() {
      OS.fill(
        tables,
        ["A", "B"].map((key) =>
          OS.el(
            "table",
            { class: "os-mem-table" + (key === who ? " is-current" : "") },
            OS.el("caption", { text: OS.t("mTable", { name: key + ": " + OS.L(procs[key].name) }) }),
            OS.el("thead", null, OS.el("tr", null, [OS.t("mPage"), OS.t("mWhat"), OS.t("mFrame"), OS.t("mRights")].map((h) => OS.el("th", { scope: "col", text: h })))),
            OS.el(
              "tbody",
              null,
              procs[key].pages.map((pg, i) =>
                OS.el(
                  "tr",
                  { class: (marks.proc === key && marks.page === i ? "is-active " : "") + (pg ? "is-" + pg.what : "is-unmapped") },
                  OS.el("td", null, OS.el("code", { text: String(i) })),
                  OS.el("td", { text: pg ? OS.t(pg.what) : OS.t("mNone") }),
                  OS.el("td", { text: !pg ? "" : pg.frame == null ? OS.t("mOnDisk") : String(pg.frame) }),
                  OS.el("td", null, pg ? OS.el("code", { text: pg.rights }) : "")
                )
              )
            )
          )
        )
      );
      OS.fill(
        ram,
        OS.el("p", { class: "os-mem-head", text: OS.t("mRam") }),
        OS.el(
          "div",
          { class: "os-mem-frames" },
          Array.from({ length: 8 }, (_, f) => {
            const owners = frameOwner(f);
            const label = owners.length ? owners.map((o) => `${o.key}:${o.page}`).join(" + ") : OS.t("mFree");
            return OS.el(
              "div",
              { class: "os-mem-frame" + (owners.length > 1 ? " is-shared" : owners.length ? " is-" + owners[0].key : " is-free") + (marks.frame === f ? " is-active" : "") },
              OS.el("span", { class: "os-mem-fnum", text: `${OS.t("mFrame")} ${f}` }),
              OS.el("span", { text: label }),
              OS.el("span", { class: "os-mem-phys", text: hex(f * PAGE) })
            );
          })
        ),
        OS.el("p", { class: "os-mem-disk" + (marks.disk ? " is-active" : "") }, OS.t("mDisk", { file: SWAP[system] }), procs.A.pages[3].disk ? ": A:3" : "")
      );
    }

    function translate() {
      const text = addr.value.trim().replace(/^0x/i, "");
      const value = /^[0-9a-f]{1,4}$/i.test(text) ? parseInt(text, 16) : NaN;
      if (Number.isNaN(value)) {
        steps = [{ text: OS.t("mBad") }];
        stepper.reset();
        return;
      }
      const page = Math.floor(value / PAGE);
      const offset = value % PAGE;
      const p = procs[who];
      const pg = p.pages[page];
      const s = [];
      const name = `${who} (${OS.L(p.name)})`;
      const L = (en, nl) => ({ en, nl });
      s.push({ text: L(`${name} wants to ${access === "read" ? "read" : "write"} address \`${hex(value)}\`. The CPU splits it: page \`${page}\` (the first hex digit) and offset \`${hex(offset, 3)}\` (the place inside the page).`, `${name} wil adres \`${hex(value)}\` ${access === "read" ? "lezen" : "schrijven"}. De processor splitst het: pagina \`${page}\` (het eerste hexcijfer) en offset \`${hex(offset, 3)}\` (de plek binnen de pagina).`) });
      s.push({ proc: who, page, text: L(`The **MMU** looks up page ${page} in the page table of ${who}. Every process has its own table, so ${who} can only reach its own pages.`, `De **MMU** zoekt pagina ${page} op in de paginatabel van ${who}. Elk proces heeft een eigen tabel, dus ${who} kan alleen bij zijn eigen pagina's.`) });
      if (!pg) {
        s.push({ proc: who, page, text: L(`Page ${page} is not in the table: this memory does not belong to ${who}. The CPU raises a fault and the kernel takes over.`, `Pagina ${page} staat niet in de tabel: dit geheugen is niet van ${who}. De processor geeft een fout en de kernel neemt het over.`) });
        s.push({ proc: who, page, text: L(`The kernel ends the process: \`${CRASH[system]}\`. Other processes are safe: they were never reachable.`, `De kernel stopt het proces: \`${CRASH[system]}\`. Andere processen zijn veilig: die waren nooit bereikbaar.`) });
      } else if (access === "write" && !pg.rights.includes("w")) {
        s.push({ proc: who, page, text: L(`Page ${page} holds ${OS.t(pg.what)} and its rights are \`${pg.rights}\`: no \`w\`. Writing is not allowed. This protects the program against changing its own code (and against attacks).`, `Pagina ${page} bevat ${OS.t(pg.what)} en de rechten zijn \`${pg.rights}\`: geen \`w\`. Schrijven mag niet. Dit beschermt het programma tegen het veranderen van zijn eigen code (en tegen aanvallen).`) });
        s.push({ proc: who, page, text: L(`The kernel ends the process: \`${CRASH[system]}\`.`, `De kernel stopt het proces: \`${CRASH[system]}\`.`) });
      } else {
        if (pg.frame == null) {
          const free = Array.from({ length: 8 }, (_, f) => f).find((f) => !frameOwner(f).length);
          s.push({ proc: who, page, disk: true, text: L(`Page ${page} is not in RAM: the kernel had moved it to the disk (\`${SWAP[system]}\`) to make room. The CPU raises a **page fault**; the process waits.`, `Pagina ${page} staat niet in het RAM: de kernel had hem naar de schijf gezet (\`${SWAP[system]}\`) om ruimte te maken. De processor geeft een **paginafout**; het proces wacht.`) });
          pg.frame = free;
          pg.disk = false;
          s.push({ proc: who, page, frame: free, apply: true, text: L(`The kernel copies the page from the disk into free frame ${free}, writes ${free} in the page table, and lets the instruction run again. The program does not notice, it was only a bit slower.`, `De kernel kopieert de pagina van de schijf naar het vrije frame ${free}, schrijft ${free} in de paginatabel, en laat de instructie opnieuw lopen. Het programma merkt niets, het ging alleen wat trager.`) });
        }
        const phys = pg.frame * PAGE + offset;
        s.push({ proc: who, page, frame: pg.frame, text: L(`Page ${page} is in frame ${pg.frame}. Real address = frame × 0x1000 + offset = \`${hex(phys)}\`. The ${access === "read" ? "read" : "write"} works.`, `Pagina ${page} staat in frame ${pg.frame}. Echt adres = frame × 0x1000 + offset = \`${hex(phys)}\`. Het ${access === "read" ? "lezen" : "schrijven"} lukt.`) });
        if (frameOwner(pg.frame).length > 1) s.push({ proc: who, page, frame: pg.frame, text: L(`Frame ${pg.frame} is used by **both** processes: it holds the same library. Sharing saves memory, and it is safe because nobody may write to it (\`r-x\`).`, `Frame ${pg.frame} wordt door **beide** processen gebruikt: het bevat dezelfde bibliotheek. Delen spaart geheugen, en het is veilig omdat niemand erin mag schrijven (\`r-x\`).`) });
      }
      // The page table changes only when the page-fault step is shown; until then show the old state.
      const loaded = s.findIndex((x) => x.apply);
      if (loaded >= 0) {
        pg.frame = null;
        pg.disk = true;
        s[loaded].apply = () => {
          pg.frame = s[loaded].frame;
          pg.disk = false;
        };
      }
      steps = s;
      stepper.reset();
    }

    function show(i) {
      if (!steps.length) {
        OS.fill(log, OS.el("li", { class: "os-muted", text: OS.t("mExamples").replace(":", "") + "…" }));
        marks = {};
        draw();
        return;
      }
      steps.slice(0, i + 1).forEach((st) => typeof st.apply === "function" && st.apply());
      const st = steps[i];
      marks = { proc: st.proc, page: st.page, frame: st.frame, disk: st.disk };
      OS.fill(log, steps.slice(0, i + 1).map((x, n) => OS.el("li", { class: n === i ? "is-now" : "" }, OS.rich(x.text))));
      draw();
    }

    const stepper = OS.stepper({ count: () => Math.max(1, steps.length), show });

    const examples = OS.el(
      "div",
      { class: "os-mem-examples" },
      OS.el("span", { class: "os-muted", text: OS.t("mExamples") }),
      EXAMPLES.map(([key, p, a, acc]) =>
        OS.button(
          OS.t(key),
          () => {
            who = p;
            access = acc;
            whoSeg.set(p);
            accessSeg.set(acc);
            addr.value = hex(a);
            translate();
          },
          "btn-outline btn-small"
        )
      )
    );
    addr.addEventListener("keydown", (e) => e.key === "Enter" && translate());

    const el = OS.el(
      "div",
      { class: "os-mem" },
      OS.el("div", { class: "os-w-controls" }, whoSeg, accessSeg, systemSeg),
      OS.el("div", { class: "os-w-controls" }, OS.el("label", { class: "os-control" }, OS.el("span", { text: OS.t("mAddress") }), addr), OS.button(OS.t("mGo"), translate, "btn-small"), OS.button(OS.t("mReset"), () => ((procs = fresh()), (steps = []), stepper.reset()), "btn-outline btn-small")),
      examples,
      OS.el("div", { class: "os-mem-grid" }, tables, ram),
      log,
      stepper.el
    );
    stepper.go(0);
    return el;
  };
})();
