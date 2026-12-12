/*
 * hdd-defrag.js — deep dive: why a fragmented hard drive is slow, and what defragmenting does.
 *
 * The panel shows a small part of the installed hard drive twice:
 *   - as a spinning platter (canvas): rings are tracks, segments are sectors,
 *     and the read/write arm moves to the track it needs
 *   - as a block map (like the classic Windows defrag screen)
 * Students can
 *   1. "use the PC for a while": files are deleted, rewritten and grow, and end up in pieces
 *   2. read a file: the head jumps to every piece; seeks and time are counted
 *   3. defragment: pieces are moved until every file is in one row again
 *   4. read the file again and compare the time
 *
 * Times come from the installed drive's specs: seek time, rotation speed (rpm) and read speed.
 * The numbers to tune are in SETTINGS; the files are in FILES.
 */
(function () {
  const L = (en, nl) => (HW.lang === "nl" ? nl : en);

  const SETTINGS = {
    tracks: 12,          // rings on the platter = rows in the block map
    sectors: 32,         // blocks per track = columns in the block map
    systemBlocks: 12,    // blocks at the start that never move (boot sector, file table)
    blockKB: 64,         // size of one block (small blocks, so seeking dominates as on a real full disk)
    readStepMs: 45,      // animation speed while reading
    defragStepMs: 14,    // animation speed while defragmenting
    useRounds: 140,      // how many write/delete actions "use the PC" performs
  };
  const TOTAL = SETTINGS.tracks * SETTINGS.sectors;

  const FILES = [
    { id: "video", name: "holiday.mp4", size: 72, color: "#5b8bd0" },
    { id: "game", name: "level3.pak", size: 64, color: "#7fb069" },
    { id: "photos", name: "photos.zip", size: 48, color: "#e3c149" },
    { id: "music", name: "album.flac", size: 36, color: "#de8a5a" },
    { id: "essay", name: { en: "essay.docx", nl: "werkstuk.docx" }, size: 10, color: "#a88ac4" },
    { id: "cache", name: { en: "browser cache", nl: "browsercache" }, size: 24, color: "#4fb3a9" },
  ];
  const SYSTEM_COLOR = "#6b6e73";
  const FREE_COLOR = "#24272b";

  /* ---------- the disk: one entry per block ---------- */
  // disk[i] = null (free) | { file: "system" } | { file: id, part: n }  (part = piece number inside the file)
  let disk = [];
  let selectedFile = "video";
  let busy = null;           // "read" | "defrag" while an animation runs
  let timers = [];
  let head = { block: null, track: 0 };  // where the read/write head is
  let lastRead = null;       // { file, seeks, ms, fragmented }
  let lastReadBefore = null; // the read before defragmenting, for the comparison
  let container = null, result = null;
  let platter = null;        // { canvas, ctx, angle, armTrack, frame }

  function freshDisk() {
    disk = new Array(TOTAL).fill(null);
    for (let i = 0; i < SETTINGS.systemBlocks; i++) disk[i] = { file: "system" };
    let pos = SETTINGS.systemBlocks;
    for (const f of FILES) {
      for (let p = 0; p < f.size; p++) disk[pos++] = { file: f.id, part: p };
    }
    lastRead = lastReadBefore = null;
  }

  function blocksOf(fileId) {
    const list = [];
    disk.forEach((cell, index) => cell && cell.file === fileId && list.push({ index, part: cell.part }));
    return list.sort((a, b) => a.part - b.part).map((b) => b.index);
  }

  /* A fragment is a run of blocks that follow each other on the disk. */
  function fragmentsOf(fileId) {
    const blocks = blocksOf(fileId);
    let count = blocks.length ? 1 : 0;
    for (let i = 1; i < blocks.length; i++) if (blocks[i] !== blocks[i - 1] + 1) count++;
    return count;
  }

  /* Write blocks into the first free places, starting at `from`: that is how files get scattered. */
  function writeParts(fileId, firstPart, count, from = SETTINGS.systemBlocks) {
    let part = firstPart;
    for (let step = 0; step < TOTAL && part < firstPart + count; step++) {
      const i = SETTINGS.systemBlocks + ((from - SETTINGS.systemBlocks + step) % (TOTAL - SETTINGS.systemBlocks));
      if (disk[i] === null) disk[i] = { file: fileId, part: part++ };
    }
  }

  function freeBlocks() {
    return disk.filter((c) => c === null).length;
  }

  /* "Use the PC": files are edited (grow), deleted and saved again, temp files come and go. */
  function useComputer() {
    const random = (n) => Math.floor(Math.random() * n);
    for (let round = 0; round < SETTINGS.useRounds; round++) {
      const file = FILES[random(FILES.length)];
      const action = Math.random();
      if (action < 0.45 && freeBlocks() > 20) {
        // the file grows: new pieces go wherever there is space
        const blocks = blocksOf(file.id);
        writeParts(file.id, blocks.length, 1 + random(4), SETTINGS.systemBlocks + random(TOTAL));
      } else if (action < 0.8) {
        // the file is saved again: old blocks freed, new copy written into the first gaps
        const size = blocksOf(file.id).length;
        disk = disk.map((c) => (c && c.file === file.id ? null : c));
        writeParts(file.id, 0, size, SETTINGS.systemBlocks + random(TOTAL));
      } else {
        // the previous temporary file is deleted and a new one written: it takes up gaps for a while
        disk = disk.map((c) => (c && c.file === "temp" ? null : c));
        writeParts("temp", 0, 4 + random(10), SETTINGS.systemBlocks + random(TOTAL));
      }
    }
    disk = disk.map((c) => (c && c.file === "temp" ? null : c)); // temp files are gone at the end
    lastRead = lastReadBefore = null;
  }

  /* ---------- timing, from the installed drive ---------- */
  function driveTiming() {
    const hdd = result.parts.hdd;
    const rotationMs = 60000 / hdd.rpm / 2;   // on average the sector is half a turn away
    const blockMs = (SETTINGS.blockKB / 1024 / hdd.readMBs) * 1000;
    return { hdd, seekMs: hdd.seekMs, rotationMs, blockMs };
  }

  function readCost(fileId) {
    const { seekMs, rotationMs, blockMs } = driveTiming();
    const blocks = blocksOf(fileId);
    const seeks = fragmentsOf(fileId);
    return { blocks: blocks.length, seeks, ms: seeks * (seekMs + rotationMs) + blocks.length * blockMs };
  }

  function ssdCost(fileId) {
    const ssd = result.parts.ssd;
    const readMBs = ssd ? ssd.readMBs : 3500;
    const blocks = blocksOf(fileId).length;
    return { ms: fragmentsOf(fileId) * 0.05 + ((blocks * SETTINGS.blockKB) / 1024 / readMBs) * 1000, ssd };
  }

  /* ---------- animations ---------- */
  function stopAnimations() {
    timers.forEach(clearTimeout);
    timers = [];
    busy = null;
  }

  function readFile() {
    if (busy) return;
    busy = "read";
    const blocks = blocksOf(selectedFile);
    const cost = readCost(selectedFile);
    blocks.forEach((index, step) => {
      timers.push(setTimeout(() => {
        moveHead(index);
        markBlock(index, "is-reading");
        updateLive(step + 1, blocks.length);
      }, step * SETTINGS.readStepMs));
    });
    timers.push(setTimeout(() => {
      busy = null;
      lastRead = { file: selectedFile, ...cost, fragmented: cost.seeks > 1 };
      draw();
    }, blocks.length * SETTINGS.readStepMs + 200));
    draw({ keepLive: true });
  }

  /* Defragmenting: for every position, from the start of the disk, move the block that belongs there into place. */
  function defragment() {
    if (busy) return;
    busy = "defrag";
    if (lastRead) lastReadBefore = lastRead;
    lastRead = null;

    const target = disk.slice(0, SETTINGS.systemBlocks);
    for (const f of FILES) blocksOf(f.id).forEach((_, part) => target.push({ file: f.id, part }));
    while (target.length < TOTAL) target.push(null);

    const moves = [];
    const work = disk.slice();
    const same = (a, b) => (a === null && b === null) || (a && b && a.file === b.file && a.part === b.part);
    for (let pos = SETTINGS.systemBlocks; pos < TOTAL; pos++) {
      if (same(work[pos], target[pos]) || target[pos] === null) continue;
      const from = work.findIndex((c, i) => i > pos && same(c, target[pos]));
      if (from < 0) continue;
      [work[pos], work[from]] = [work[from], work[pos]];
      moves.push([from, pos]);
    }

    draw({ keepLive: true });
    moves.forEach(([from, to], step) => {
      timers.push(setTimeout(() => {
        [disk[to], disk[from]] = [disk[from], disk[to]];
        moveHead(to);
        paintBlock(from);
        paintBlock(to);
        markBlock(to, "is-writing");
        updateLive(step + 1, moves.length, true);
      }, step * SETTINGS.defragStepMs));
    });
    timers.push(setTimeout(() => {
      busy = null;
      draw();
    }, moves.length * SETTINGS.defragStepMs + 250));
  }

  /* ---------- drawing: block map ---------- */
  function colourOf(cell) {
    if (!cell) return FREE_COLOR;
    if (cell.file === "system") return SYSTEM_COLOR;
    const f = FILES.find((x) => x.id === cell.file);
    return f ? f.color : FREE_COLOR;
  }

  function paintBlock(index) {
    const el = container && container.querySelector(`[data-block="${index}"]`);
    if (!el) return;
    el.style.background = colourOf(disk[index]);
    el.classList.toggle("is-selected-file", !!(disk[index] && disk[index].file === selectedFile));
  }

  function markBlock(index, cls) {
    const el = container && container.querySelector(`[data-block="${index}"]`);
    if (!el) return;
    el.classList.remove("is-reading", "is-writing");
    void el.offsetWidth; // restart the CSS flash
    el.classList.add(cls);
  }

  function updateLive(done, total, defrag) {
    const el = container && container.querySelector(".defrag-live");
    if (!el) return;
    el.textContent = defrag
      ? L(`Moving blocks… ${done} of ${total}`, `Blokken verplaatsen… ${done} van ${total}`)
      : L(`Reading block ${done} of ${total}…`, `Blok ${done} van ${total} lezen…`);
  }

  /* ---------- drawing: platter ---------- */
  function moveHead(index) {
    head.block = index;
    head.track = Math.floor(index / SETTINGS.sectors);
    if (platter) {
      // turn the platter so the block passes under the head (which sits at angle 0, on the right)
      const sector = index % SETTINGS.sectors;
      platter.targetAngle = -((sector + 0.5) / SETTINGS.sectors) * Math.PI * 2;
    }
  }

  function startPlatter(canvas) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d");
    const previous = platter;
    platter = { canvas, ctx, angle: previous ? previous.angle : 0, targetAngle: null, armTrack: previous ? previous.armTrack : 0, frame: null };
    const me = platter;

    const frame = () => {
      if (platter !== me || !canvas.isConnected) return;
      const ratio = window.devicePixelRatio || 1;
      const size = canvas.clientWidth;
      if (canvas.width !== Math.round(size * ratio)) {
        canvas.width = canvas.height = Math.round(size * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      if (me.targetAngle !== null && busy) me.angle = me.targetAngle;
      else if (!reduceMotion) me.angle -= 0.01;
      me.armTrack += (head.track - me.armTrack) * 0.35;
      drawPlatter(ctx, size, me);
      me.frame = requestAnimationFrame(frame);
    };
    me.frame = requestAnimationFrame(frame);
  }

  function drawPlatter(ctx, size, state) {
    const c = size / 2 - 6;
    const outer = c * 0.92, inner = c * 0.3;
    const ring = (outer - inner) / SETTINGS.tracks;
    const step = (Math.PI * 2) / SETTINGS.sectors;
    ctx.clearRect(0, 0, size, size);

    ctx.fillStyle = "#cfd4da";              // the shiny platter
    ctx.beginPath();
    ctx.arc(c + 6, c + 6, c * 0.97, 0, Math.PI * 2);
    ctx.fill();

    for (let t = 0; t < SETTINGS.tracks; t++) {
      const r1 = outer - t * ring, r0 = r1 - ring + 1.2;   // track 0 is on the outside, like on a real disk
      for (let s = 0; s < SETTINGS.sectors; s++) {
        const index = t * SETTINGS.sectors + s;
        const a0 = state.angle + s * step + 0.012, a1 = a0 + step - 0.024;
        ctx.beginPath();
        ctx.arc(c + 6, c + 6, r1, a0, a1);
        ctx.arc(c + 6, c + 6, r0, a1, a0, true);
        ctx.closePath();
        ctx.fillStyle = colourOf(disk[index]);
        ctx.fill();
        if (index === head.block && busy) {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
    }

    ctx.fillStyle = "#9aa1a9";               // spindle
    ctx.beginPath();
    ctx.arc(c + 6, c + 6, inner * 0.55, 0, Math.PI * 2);
    ctx.fill();

    // read/write arm: from a pivot below right to the head above the right track
    const headR = outer - (state.armTrack + 0.5) * ring;
    const hx = c + 6 + headR, hy = c + 6;
    const px = size - 8, py = size - 8;
    ctx.strokeStyle = "#e8e6e1";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(hx, hy);
    ctx.stroke();
    ctx.fillStyle = "#e3c149";
    ctx.beginPath();
    ctx.arc(hx, hy, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#50555c";
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ---------- the whole panel ---------- */
  function fileName(f) {
    return HW.L(f.name);
  }

  function draw(options = {}) {
    if (!container) return;
    const { hdd, seekMs, rotationMs } = driveTiming();
    const totalFragments = FILES.reduce((sum, f) => sum + fragmentsOf(f.id), 0);
    const fragmentation = Math.round(((totalFragments - FILES.length) / Math.max(1, FILES.reduce((s, f) => s + blocksOf(f.id).length, 0) - FILES.length)) * 100);

    const fileButtons = FILES.map((f) => {
      const frags = fragmentsOf(f.id);
      return `<button type="button" class="vram-toggle defrag-file" data-file="${f.id}" aria-pressed="${f.id === selectedFile}" ${busy ? "disabled" : ""}>
          <span class="vram-swatch" style="background:${f.color}"></span>
          <span>${HW.escapeHtml(fileName(f))}</span>
          <span class="vram-toggle-size">${frags} ${frags === 1 ? L("piece", "stuk") : L("pieces", "stukken")}</span>
        </button>`;
    }).join("");

    const blocks = disk.map((cell, i) => {
      const mine = cell && cell.file === selectedFile ? " is-selected-file" : "";
      return `<span class="defrag-block${mine}" data-block="${i}" style="background:${colourOf(cell)}"></span>`;
    }).join("");

    const fmtMs = (ms) => (ms >= 1000 ? `${HW.num(ms / 1000, 2)} s` : `${HW.num(ms, 0)} ms`);
    let readout = "";
    if (lastRead) {
      const f = FILES.find((x) => x.id === lastRead.file);
      const ssd = ssdCost(lastRead.file);
      readout = `<p class="defrag-result"><strong>${HW.escapeHtml(fileName(f))}: ${fmtMs(lastRead.ms)}</strong> · ${lastRead.seeks} ${lastRead.seeks === 1 ? L("head movement", "kopbeweging") : L("head movements", "kopbewegingen")} · ${lastRead.blocks} ${L("blocks", "blokken")}</p>`;
      if (lastReadBefore && lastReadBefore.file === lastRead.file && lastReadBefore.ms > lastRead.ms) {
        readout += `<p class="defrag-result">${L(
          `Before defragmenting: ${fmtMs(lastReadBefore.ms)} with ${lastReadBefore.seeks} head movements. That is <strong>${HW.num(lastReadBefore.ms / lastRead.ms, 1)}× slower</strong>.`,
          `Voor het defragmenteren: ${fmtMs(lastReadBefore.ms)} met ${lastReadBefore.seeks} kopbewegingen. Dat is <strong>${HW.num(lastReadBefore.ms / lastRead.ms, 1)}× zo traag</strong>.`
        )}</p>`;
      }
      readout += `<p class="dim">${L(
        `The same file on ${ssd.ssd ? "your SSD" : "an NVMe SSD"}: about ${fmtMs(ssd.ms)}, in pieces or not. An SSD has no moving parts, so it never waits for a head or a spinning platter.`,
        `Hetzelfde bestand op ${ssd.ssd ? "je SSD" : "een NVMe-SSD"}: ongeveer ${fmtMs(ssd.ms)}, in stukken of niet. Een SSD heeft geen bewegende delen, dus hij wacht nooit op een kop of een draaiende plaat.`
      )}</p>`;
    }

    container.innerHTML = `
      <p>${L(
        "A file is stored in blocks. When the disk gets full and files keep changing, a file ends up in many pieces all over the platter: it is <strong>fragmented</strong>. For every piece the read/write head has to move to another track (seek) and wait until the right sector spins past [@ostepdisks]. <strong>Defragmenting</strong> moves the blocks so every file is in one row again.",
        "Een bestand wordt in blokken opgeslagen. Als de schijf voller raakt en bestanden steeds veranderen, komt een bestand in veel stukken verspreid over de plaat te staan: het is <strong>gefragmenteerd</strong>. Voor elk stuk moet de lees-/schrijfkop naar een ander spoor (zoeken) en wachten tot de juiste sector voorbij draait [@ostepdisks]. <strong>Defragmenteren</strong> verplaatst de blokken zodat elk bestand weer op één rij staat."
      )}</p>
      <p class="vram-source"><strong>${HW.escapeHtml(HW.L(hdd.name))}</strong>: ${L("seek", "zoektijd")} ${seekMs} ms + ${L("half a turn", "halve omwenteling")} ${HW.num(rotationMs, 1)} ms ${L("per piece", "per stuk")} · ${hdd.readMBs} MB/s. ${L(`Each square is one block of ${SETTINGS.blockKB} KB.`, `Elk vakje is één blok van ${SETTINGS.blockKB} KB.`)}</p>

      <div class="defrag-actions">
        <button type="button" class="btn-mini btn-mini--outline" data-defrag="use" ${busy ? "disabled" : ""}>${L("Use the PC for a while", "Gebruik de computer een tijdje")}</button>
        <button type="button" class="btn-mini" data-defrag="read" ${busy ? "disabled" : ""}>${L("Read selected file", "Lees gekozen bestand")}</button>
        <button type="button" class="btn-mini" data-defrag="defrag" ${busy ? "disabled" : ""}>${L("Defragment", "Defragmenteren")}</button>
        <button type="button" class="btn-mini btn-mini--outline" data-defrag="fresh" ${busy ? "disabled" : ""}>${L("Fresh disk", "Nieuwe schijf")}</button>
      </div>
      <div class="vram-toggles" role="group" aria-label="${L("Files", "Bestanden")}">${fileButtons}</div>
      <p class="defrag-live" aria-live="polite">${options.keepLive ? "" : L(`Fragmentation: ${Math.max(0, fragmentation)}%`, `Fragmentatie: ${Math.max(0, fragmentation)}%`)}</p>

      <div class="defrag-views">
        <figure class="defrag-platter">
          <canvas aria-label="${L("Platter seen from above, with the read/write arm", "Plaat van bovenaf gezien, met de lees-/schrijfarm")}" role="img"></canvas>
          <figcaption>${L("Platter: rings are tracks (outer = track 1)", "Plaat: ringen zijn sporen (buitenste = spoor 1)")}</figcaption>
        </figure>
        <figure class="defrag-map-wrap">
          <div class="defrag-map" aria-hidden="true">${blocks}</div>
          <figcaption>${L("Block map: one row per track", "Blokkenkaart: één rij per spoor")}
            <span class="defrag-key"><span class="vram-swatch" style="background:${SYSTEM_COLOR}"></span>${L("system (does not move)", "systeem (blijft staan)")}
            <span class="vram-swatch" style="background:${FREE_COLOR};outline:1px solid #3b3e42"></span>${L("free", "vrij")}</span>
          </figcaption>
        </figure>
      </div>
      ${readout}
      <p class="dim defrag-note">${L(
        "Modern Windows, macOS and Linux keep hard drives tidy automatically. SSDs are never defragmented: it gives no speed and only wears out the flash cells [@ostepssd]. Windows runs TRIM on them instead, which tells the SSD which blocks are free [@msdefrag].",
        "Moderne versies van Windows, macOS en Linux houden harde schijven automatisch netjes. SSD's worden nooit gedefragmenteerd: het levert geen snelheid op en slijt alleen de flashcellen [@ostepssd]. Windows voert er in plaats daarvan TRIM op uit, wat de SSD vertelt welke blokken vrij zijn [@msdefrag]."
      )}</p>`;

    startPlatter(container.querySelector(".defrag-platter canvas"));

    container.querySelectorAll("[data-file]").forEach((b) =>
      b.addEventListener("click", () => {
        selectedFile = b.dataset.file;
        draw();
      })
    );
    container.querySelectorAll("[data-defrag]").forEach((b) =>
      b.addEventListener("click", () => {
        const action = b.dataset.defrag;
        if (action === "use") { useComputer(); draw(); }
        else if (action === "fresh") { freshDisk(); draw(); }
        else if (action === "read") readFile();
        else if (action === "defrag") defragment();
      })
    );
  }

  freshDisk();
  useComputer(); // start fragmented, so there is something to fix

  HW.registerPanel({
    id: "hdd-defrag",
    category: "hdd",
    title: { en: "HDD: fragmentation and defragmenting", nl: "HDD: fragmentatie en defragmenteren" },
    unavailable: {
      en: "Install a hard drive (HDD) in the drive bay to open this deep dive.",
      nl: "Plaats een harde schijf (HDD) in het schijfvak om deze verdieping te openen.",
    },

    available(res) {
      return !!res.parts.hdd;
    },

    render(el, res) {
      stopAnimations();      // a change to the build interrupts a running read or defrag
      container = el;
      result = res;
      draw();
    },

    stop() {
      stopAnimations();
      platter = null;
    },
  });
})();
