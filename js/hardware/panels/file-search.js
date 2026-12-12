/*
 * file-search.js — deep dive: searching for a file on an SSD versus a hard drive.
 *
 * Two lanes race through the same folder of files. Each square is a group of files;
 * the found file lights up when its lane gets there. Three kinds of search:
 *   name     reads the file table (names, folders, dates): small, but spread over many folders
 *   content  opens every file and reads what is inside ("find all files that mention…")
 *   index    asks the search index (Windows Search, Spotlight): a small database that was
 *            built in advance, so only a few reads are needed
 *
 * Times come from the installed drives (seek time, rpm, read speed). If the build has
 * no SSD or no HDD, a typical one from the catalogue is used and marked "example".
 * The numbers to tune are in SETTINGS.
 */
(function () {
  const L = (en, nl) => (HW.lang === "nl" ? nl : en);

  const SETTINGS = {
    files: 20000,        // files on the drive (a school year of documents, photos, games…)
    folders: 800,        // folders: each one is a separate place on the disk to visit
    averageFileKB: 400,  // average file size, for searching inside files
    entryKB: 1,          // size of one file-table entry (name, size, dates)
    ssdAccessMs: 0.08,   // time for an SSD to find any block: no moving parts
    indexReads: 6,       // reads needed to look something up in the search index
    squares: 240,        // squares per lane
    foundAt: 0.73,       // where in the folder the file is (0 = start, 1 = end)
  };

  const MODES = [
    { id: "name", name: { en: "Search by file name", nl: "Zoeken op bestandsnaam" } },
    { id: "content", name: { en: "Search inside files", nl: "Zoeken in bestanden" } },
    { id: "index", name: { en: "Search with the index", nl: "Zoeken met de index" } },
  ];

  let mode = "name";
  let frame = null;
  let container = null, result = null;

  function drives() {
    const ssd = result.parts.ssd || HW.partsIn("ssd").find((p) => p.interface === "nvme3");
    const hdd = result.parts.hdd || HW.partsIn("hdd")[0];
    return { ssd, hdd, ssdExample: !result.parts.ssd, hddExample: !result.parts.hdd };
  }

  /* Milliseconds for one search on one drive. `accessMs` = time to reach a new place on the drive. */
  function searchTime(accessMs, readMBs) {
    const S = SETTINGS;
    if (mode === "index") return S.indexReads * accessMs + 0.5;
    if (mode === "name") return S.folders * accessMs + ((S.files * S.entryKB) / 1024 / readMBs) * 1000;
    return S.files * accessMs + ((S.files * S.averageFileKB) / 1024 / readMBs) * 1000;
  }

  function lanes() {
    const { ssd, hdd, ssdExample, hddExample } = drives();
    const hddAccess = hdd.seekMs + 30000 / hdd.rpm; // seek + half a rotation
    return [
      { id: "hdd", part: hdd, example: hddExample, accessMs: hddAccess, ms: searchTime(hddAccess, hdd.readMBs) },
      { id: "ssd", part: ssd, example: ssdExample, accessMs: SETTINGS.ssdAccessMs, ms: searchTime(SETTINGS.ssdAccessMs, ssd.readMBs) },
    ];
  }

  function formatTime(ms) {
    if (ms < 1) return `${HW.num(ms, 2)} ms`;
    if (ms < 1000) return `${HW.num(ms, 0)} ms`;
    if (ms < 60000) return `${HW.num(ms / 1000, 1)} s`;
    const minutes = Math.floor(ms / 60000);
    return `${minutes} min ${Math.round((ms % 60000) / 1000)} s`;
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
  }

  /* Race: the slowest lane takes 1.5–7 s on screen; the other keeps the real ratio. */
  function race() {
    stop();
    const list = lanes();
    const slowest = Math.max(...list.map((l) => l.ms));
    const scale = slowest > 7000 ? 7000 / slowest : slowest < 1500 ? 1500 / slowest : 1;
    const start = performance.now();
    const foundSquare = Math.floor(SETTINGS.squares * SETTINGS.foundAt);
    const instant = mode === "index"; // the index points straight at the file

    const tick = (now) => {
      const wall = now - start;
      let running = false;
      for (const lane of list) {
        const el = container.querySelector(`[data-lane="${lane.id}"]`);
        if (!el) return;
        const progress = Math.min(1, wall / (lane.ms * scale));
        if (progress < 1) running = true;
        const filled = instant ? (progress >= 1 ? SETTINGS.squares : 0) : Math.floor(progress * SETTINGS.squares);
        el.querySelectorAll(".search-square").forEach((sq, i) => {
          sq.classList.toggle("is-scanned", !instant && i < filled);
          sq.classList.toggle("is-found", i === foundSquare && (instant ? progress >= 1 : i < filled));
        });
        el.querySelector(".search-clock").textContent = formatTime(Math.min(lane.ms, wall / scale));
        el.classList.toggle("is-done", progress >= 1);
      }
      frame = running ? requestAnimationFrame(tick) : null;
    };
    frame = requestAnimationFrame(tick);
  }

  function draw() {
    stop();
    const list = lanes();
    const [hddLane, ssdLane] = list;
    const squares = Array.from({ length: SETTINGS.squares }, () => `<span class="search-square"></span>`).join("");
    const laneHtml = (lane) => `
      <div class="search-lane" data-lane="${lane.id}">
        <div class="search-lane-head">
          <span>${HW.icon(lane.id, "icon icon--label")} <strong>${HW.escapeHtml(HW.L(lane.part.name))}</strong>${lane.example ? ` <span class="dim">(${L("example", "voorbeeld")})</span>` : ""}</span>
          <span class="search-clock">0 ms</span>
        </div>
        <div class="search-grid" aria-hidden="true">${squares}</div>
        <p class="dim search-lane-foot">${L("Per new place on the drive", "Per nieuwe plek op de schijf")}: ${HW.num(lane.accessMs, lane.accessMs < 1 ? 2 : 1)} ms · ${HW.num(lane.part.readMBs)} MB/s · ${L("total", "totaal")} <strong>${formatTime(lane.ms)}</strong></p>
      </div>`;

    const explain = {
      name: L(
        `The computer walks through ${HW.num(SETTINGS.folders)} folders and reads the name of every one of the ${HW.num(SETTINGS.files)} files. That is not much data, but every folder is somewhere else on the drive: the hard drive has to move its head ${HW.num(SETTINGS.folders)} times.`,
        `De computer loopt door ${HW.num(SETTINGS.folders)} mappen en leest de naam van elk van de ${HW.num(SETTINGS.files)} bestanden. Dat is niet veel data, maar elke map staat ergens anders op de schijf: de harde schijf moet zijn kop ${HW.num(SETTINGS.folders)} keer verplaatsen.`
      ),
      content: L(
        `Now every file is opened and read: about ${HW.num((SETTINGS.files * SETTINGS.averageFileKB) / 1024 / 1024, 1)} GB, in ${HW.num(SETTINGS.files)} different places. The hard drive spends most of its time waiting for the head and the platter, not reading.`,
        `Nu wordt elk bestand geopend en gelezen: ongeveer ${HW.num((SETTINGS.files * SETTINGS.averageFileKB) / 1024 / 1024, 1)} GB, op ${HW.num(SETTINGS.files)} verschillende plekken. De harde schijf is vooral bezig met wachten op de kop en de plaat, niet met lezen.`
      ),
      index: L(
        "The operating system built a search index in advance: a small database of names and words, like the index at the back of a book [@winsearch]. A search now needs only a handful of reads, so even a hard drive answers almost at once. That is why the Start menu finds things quickly, and why indexing a new drive takes a while the first time.",
        "Het besturingssysteem heeft vooraf een zoekindex gemaakt: een kleine database van namen en woorden, zoals het register achter in een boek [@winsearch]. Een zoekopdracht heeft nu maar een paar leesacties nodig, dus zelfs een harde schijf antwoordt bijna meteen. Daarom vindt het Startmenu dingen snel, en daarom duurt het indexeren van een nieuwe schijf de eerste keer even."
      ),
    }[mode];

    const ratio = hddLane.ms / ssdLane.ms;
    container.innerHTML = `
      <p>${L(
        "Searching for a file means the drive has to visit many different places. A hard drive must move its read/write head and wait for the platter to turn for every place; an SSD reaches any block electronically in a fraction of a millisecond [@ostepdisks; @ostepssd].",
        "Een bestand zoeken betekent dat de schijf veel verschillende plekken moet bezoeken. Een harde schijf moet voor elke plek zijn lees-/schrijfkop verplaatsen en wachten tot de plaat ronddraait; een SSD bereikt elk blok elektronisch in een fractie van een milliseconde [@ostepdisks; @ostepssd]."
      )}</p>
      <div class="vram-toggles" role="group" aria-label="${L("Kind of search", "Soort zoekopdracht")}">
        ${MODES.map((m) => `<button type="button" class="vram-toggle" data-mode="${m.id}" aria-pressed="${m.id === mode}">${HW.escapeHtml(HW.L(m.name))}</button>`).join("")}
      </div>
      <p>${explain}</p>
      <div class="defrag-actions"><button type="button" class="btn-mini" data-search="go">${L("Start the race", "Start de race")}</button></div>
      <div class="search-lanes">${laneHtml(hddLane)}${laneHtml(ssdLane)}</div>
      <p class="defrag-result"><strong>${L(`The SSD is about ${HW.num(ratio, ratio < 10 ? 1 : 0)}× faster`, `De SSD is ongeveer ${HW.num(ratio, ratio < 10 ? 1 : 0)}× zo snel`)}</strong> ${L("for this search.", "bij deze zoekopdracht.")}</p>`;

    container.querySelectorAll("[data-mode]").forEach((b) =>
      b.addEventListener("click", () => {
        mode = b.dataset.mode;
        draw();
      })
    );
    container.querySelector("[data-search]").addEventListener("click", race);
  }

  HW.registerPanel({
    id: "file-search",
    category: ["ssd", "hdd"],
    title: { en: "Storage: file search, SSD vs HDD", nl: "Opslag: bestand zoeken, SSD vs HDD" },
    available: () => true,
    render(el, res) {
      container = el;
      result = res;
      draw();
    },
    stop,
  });
})();
