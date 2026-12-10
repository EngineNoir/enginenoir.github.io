/*
 * widgets/scheduler.js: how the kernel shares the processor between processes.
 *
 *   OS.widgets.scheduler({ algorithm, cores })
 *
 * A process table (like the kernel's: PID, state, how much work is left), a ready queue and a
 * time line (Gantt chart) per processor core. Choose the planning rule and the number of cores,
 * then step through time. At the end: how long each process had to wait.
 *
 * Rules:
 *   fcfs      first come, first served: a process keeps the core until it is done
 *   rr        round robin: everyone gets a short turn (a time slice of 2) in a circle
 *   priority  the most important process (lowest number) always goes first, and pushes others away
 */
window.OS = window.OS || {};
OS.widgets = OS.widgets || {};

(function () {
  const T = {
    sAlg: { en: "Planning rule", nl: "Planningsregel" },
    sCores: { en: "Cores", nl: "Kernen" },
    s1Core: { en: "1 core", nl: "1 kern" },
    s2Cores: { en: "2 cores", nl: "2 kernen" },
    sFcfs: { en: "First come, first served", nl: "Wie eerst komt, eerst maalt" },
    sRr: { en: "Round robin (turns of 2)", nl: "Round robin (beurten van 2)" },
    sPrio: { en: "Priority", nl: "Prioriteit" },
    sTable: { en: "Process table", nl: "Procestabel" },
    sName: { en: "Program", nl: "Programma" },
    sArrive: { en: "Arrives", nl: "Komt binnen" },
    sWork: { en: "Work", nl: "Werk" },
    sLeft: { en: "Left", nl: "Over" },
    sPrioCol: { en: "Priority", nl: "Prioriteit" },
    sState: { en: "State", nl: "Toestand" },
    sWait: { en: "Waited", nl: "Gewacht" },
    sNew: { en: "not yet", nl: "nog niet" },
    sReady: { en: "ready", nl: "klaar om te draaien" },
    sRunning: { en: "running on core {n}", nl: "draait op kern {n}" },
    sDone: { en: "done", nl: "klaar" },
    sQueue: { en: "Ready queue", nl: "Wachtrij" },
    sEmpty: { en: "(empty)", nl: "(leeg)" },
    sCore: { en: "Core {n}", nl: "Kern {n}" },
    sTime: { en: "Time {t}", nl: "Tijd {t}" },
    sIdle: { en: "idle", nl: "niets te doen" },
    sAverage: { en: "Average waiting time: {n}", nl: "Gemiddelde wachttijd: {n}" },
    sNote: { en: "Time in made-up units. A real time slice is a few milliseconds.", nl: "Tijd in verzonnen eenheden. Een echte beurt duurt een paar milliseconden." },
  };
  OS.addText(T);

  const PROCS = [
    { id: 101, name: { en: "Browser", nl: "Browser" }, arrive: 0, work: 5, prio: 2 },
    { id: 102, name: { en: "Music", nl: "Muziek" }, arrive: 1, work: 2, prio: 1 },
    { id: 103, name: { en: "Compiler", nl: "Compiler" }, arrive: 2, work: 6, prio: 3 },
    { id: 104, name: { en: "Editor", nl: "Editor" }, arrive: 3, work: 1, prio: 1 },
    { id: 105, name: { en: "Backup", nl: "Back-up" }, arrive: 4, work: 3, prio: 4 },
  ];
  const SLICE = 2;

  /* Runs the whole plan and keeps a snapshot of every moment. */
  function simulate(algorithm, cores) {
    const left = new Map(PROCS.map((p) => [p.id, p.work]));
    const finish = new Map();
    let queue = [];
    const running = new Array(cores).fill(null);
    const slice = new Array(cores).fill(0);
    const frames = [];
    const prio = (id) => PROCS.find((p) => p.id === id).prio;

    for (let t = 0; t < 60 && finish.size < PROCS.length; t++) {
      for (const p of PROCS) if (p.arrive === t) queue.push(p.id);
      for (let c = 0; c < cores; c++) {
        const id = running[c];
        if (id == null) continue;
        if (algorithm === "rr" && slice[c] === 0) {
          queue.push(id);
          running[c] = null;
        }
      }
      if (algorithm === "priority") {
        // A more important process in the queue pushes away the least important running one.
        for (;;) {
          const best = queue.slice().sort((a, b) => prio(a) - prio(b))[0];
          const busy = running.map((id, c) => [id, c]).filter(([id]) => id != null);
          if (best == null || running.includes(null) || !busy.length) break;
          const [worst, c] = busy.sort((a, b) => prio(b[0]) - prio(a[0]))[0];
          if (prio(best) >= prio(worst)) break;
          queue = queue.filter((x) => x !== best).concat(worst);
          running[c] = best;
        }
      }
      for (let c = 0; c < cores; c++) {
        if (running[c] != null || !queue.length) continue;
        const next = algorithm === "priority" ? queue.slice().sort((a, b) => prio(a) - prio(b))[0] : queue[0];
        queue = queue.filter((x) => x !== next);
        running[c] = next;
        slice[c] = SLICE;
      }
      frames.push({ t, run: running.slice(), queue: queue.slice(), left: new Map(left), finish: new Map(finish) });
      for (let c = 0; c < cores; c++) {
        const id = running[c];
        if (id == null) continue;
        left.set(id, left.get(id) - 1);
        slice[c]--;
        if (left.get(id) === 0) {
          finish.set(id, t + 1);
          running[c] = null;
        }
      }
    }
    frames.push({ t: frames.length, run: new Array(cores).fill(null), queue: [], left: new Map(left), finish: new Map(finish), end: true });
    return frames;
  }

  OS.widgets.scheduler = function (options) {
    let algorithm = options.algorithm || "fcfs";
    let cores = options.cores || 1;
    let frames = simulate(algorithm, cores);
    const color = (id) => "is-c" + PROCS.findIndex((p) => p.id === id);
    const name = (id) => OS.L(PROCS.find((p) => p.id === id).name);

    const tbody = OS.el("tbody");
    const table = OS.el(
      "table",
      { class: "os-sch-table" },
      OS.el("caption", { text: OS.t("sTable") }),
      OS.el("thead", null, OS.el("tr", null, ["PID", OS.t("sName"), OS.t("sArrive"), OS.t("sWork"), OS.t("sPrioCol"), OS.t("sLeft"), OS.t("sState"), OS.t("sWait")].map((h) => OS.el("th", { scope: "col", text: h })))),
      tbody
    );
    const queue = OS.el("div", { class: "os-sch-queue" });
    const gantt = OS.el("div", { class: "os-sch-gantt" });
    const summary = OS.el("p", { class: "os-sch-summary", attrs: { "aria-live": "polite" } });

    function show(i) {
      const f = frames[i];
      const waited = (p) => {
        const end = f.finish.get(p.id);
        return end != null ? end - p.arrive - p.work : null;
      };
      OS.fill(
        tbody,
        PROCS.map((p) => {
          const core = f.run.indexOf(p.id);
          let state = OS.t("sNew");
          let cls = "is-new";
          if (f.finish.has(p.id)) (state = OS.t("sDone")), (cls = "is-done");
          else if (core >= 0) (state = OS.t("sRunning", { n: core + 1 })), (cls = "is-running");
          else if (p.arrive <= f.t) (state = OS.t("sReady")), (cls = "is-ready");
          const w = waited(p);
          return OS.el(
            "tr",
            { class: cls },
            OS.el("td", null, OS.el("span", { class: "os-sch-dot " + color(p.id) }), " " + p.id),
            OS.el("td", { text: OS.L(p.name) }),
            OS.el("td", { text: String(p.arrive) }),
            OS.el("td", { text: String(p.work) }),
            OS.el("td", { text: String(p.prio) }),
            OS.el("td", { text: String(f.left.get(p.id)) }),
            OS.el("td", { text: state }),
            OS.el("td", { text: w == null ? "" : String(w) })
          );
        })
      );
      OS.fill(
        queue,
        OS.el("span", { class: "os-sch-qlabel", text: OS.t("sQueue") + ":" }),
        f.queue.length ? f.queue.map((id) => OS.el("span", { class: "os-sch-chip " + color(id), text: name(id) })) : OS.el("span", { class: "os-muted", text: OS.t("sEmpty") })
      );
      const width = frames.length - 1;
      OS.fill(
        gantt,
        Array.from({ length: cores }, (_, c) =>
          OS.el(
            "div",
            { class: "os-sch-lane" },
            OS.el("span", { class: "os-sch-core", text: OS.t("sCore", { n: c + 1 }) }),
            OS.el(
              "div",
              { class: "os-sch-cells" },
              Array.from({ length: width }, (_, t) => {
                const id = t <= f.t && !(f.end && t >= width) ? frames[t].run[c] : undefined;
                const cell = OS.el("span", { class: "os-sch-cell" + (t === f.t ? " is-now" : "") + (id ? " " + color(id) : id === null ? " is-idle" : ""), attrs: { title: OS.t("sTime", { t }) + ": " + (id ? name(id) : id === null ? OS.t("sIdle") : "") } });
                if (id) cell.textContent = name(id).slice(0, 2);
                return cell;
              })
            )
          )
        ),
        OS.el("div", { class: "os-sch-lane is-axis" }, OS.el("span", { class: "os-sch-core" }), OS.el("div", { class: "os-sch-cells" }, Array.from({ length: width }, (_, t) => OS.el("span", { class: "os-sch-cell", text: t % 2 === 0 ? String(t) : "" }))))
      );
      gantt.style.setProperty("--cols", String(width));
      if (f.end) {
        const total = PROCS.reduce((sum, p) => sum + waited(p), 0);
        summary.textContent = OS.t("sAverage", { n: (total / PROCS.length).toLocaleString(OS.lang === "nl" ? "nl-NL" : "en-GB", { maximumFractionDigits: 1 }) });
      } else summary.textContent = OS.t("sTime", { t: f.t });
    }

    const stepper = OS.stepper({ count: () => frames.length, show, speed: 900 });
    const rebuild = () => {
      frames = simulate(algorithm, cores);
      stepper.reset();
    };
    const controls = OS.el(
      "div",
      { class: "os-w-controls" },
      OS.select({ label: OS.t("sAlg"), options: [["fcfs", OS.t("sFcfs")], ["rr", OS.t("sRr")], ["priority", OS.t("sPrio")]], value: algorithm, onChange: (v) => ((algorithm = v), rebuild()) }),
      OS.segmented({ label: OS.t("sCores"), options: [[1, OS.t("s1Core")], [2, OS.t("s2Cores")]], value: cores, onChange: (v) => ((cores = v), rebuild()) })
    );
    const el = OS.el("div", { class: "os-sch" }, controls, OS.el("div", { class: "os-scroll" }, table), queue, OS.el("div", { class: "os-scroll" }, gantt), summary, stepper.el, OS.el("p", { class: "os-muted os-small", text: OS.t("sNote") }));
    stepper.go(0);
    return el;
  };
})();
