/*
 * vram.js — deep dive: what fills the graphics card's memory?
 *
 * Students switch programs on and off and see the VRAM fill up block by block,
 * coloured by the kind of data (textures, AI weights, …). What does not fit
 * spills into system RAM. The programs and amounts are in data/workloads.js.
 */
(function () {
  const L = (en, nl) => (HW.lang === "nl" ? nl : en);
  const active = new Set(["desktop", "game-aaa"]); // programs switched on at the start
  let animateNext = false;

  /* Pick a block size so the map has roughly 64–96 blocks. */
  function blockSizeMB(capacityMB) {
    if (capacityMB > 12 * 1024) return 256;
    if (capacityMB > 6 * 1024) return 128;
    return 64;
  }

  /* Everything that is in memory, in order: reserved first, then each active program. */
  function allocations(pixels) {
    const list = HW.VRAM_RESERVED.map((u) => ({ program: L("Always reserved", "Altijd gereserveerd"), kind: u.kind, mb: u.mb }));
    for (const workload of HW.WORKLOADS) {
      if (!active.has(workload.id)) continue;
      for (const use of HW.workloadUse(workload, pixels)) {
        list.push({ program: HW.L(workload.name), kind: use.kind, mb: use.mb });
      }
    }
    return list;
  }

  /* Colour each block by the allocation that fills most of it. */
  function blocksFor(list, totalBlocks, blockMB) {
    const ranges = [];
    let cursor = 0;
    for (const a of list) {
      ranges.push({ ...a, from: cursor, to: cursor + a.mb });
      cursor += a.mb;
    }
    const blocks = [];
    for (let i = 0; i < totalBlocks; i++) {
      const from = i * blockMB;
      const to = from + blockMB;
      let best = null;
      let bestOverlap = 0;
      for (const r of ranges) {
        const overlap = Math.min(to, r.to) - Math.max(from, r.from);
        if (overlap > bestOverlap) {
          best = r;
          bestOverlap = overlap;
        }
      }
      blocks.push(best);
    }
    return blocks;
  }

  function blockHtml(alloc, index) {
    if (!alloc) return `<span class="vram-block"></span>`;
    const kind = HW.VRAM_KINDS[alloc.kind];
    const title = HW.escapeHtml(`${alloc.program}: ${HW.L(kind.name)}`);
    const delay = animateNext ? ` style="--i:${index}"` : "";
    return `<span class="vram-block is-used${animateNext ? " is-new" : ""}" data-kind="${alloc.kind}" title="${title}"${delay}></span>`;
  }

  HW.registerPanel({
    id: "vram",
    category: "gpu",
    title: { en: "GPU: what fills the VRAM?", nl: "GPU: wat zit er in het VRAM?" },

    available(result) {
      return !!(result.ctx.graphics && result.ctx.graphics.vramGB > 0);
    },

    render(container, result) {
      const g = result.ctx.graphics;
      const pixels = result.ctx.pixels;
      const capacityMB = Math.round(g.vramGB * 1024);
      const blockMB = blockSizeMB(capacityMB);
      const list = allocations(pixels);
      const usedMB = list.reduce((sum, a) => sum + a.mb, 0);
      const spillMB = Math.max(0, usedMB - capacityMB);
      const totalBlocks = Math.ceil(capacityMB / blockMB);
      const spillBlocks = Math.ceil(spillMB / blockMB);
      const blocks = blocksFor(list, totalBlocks + spillBlocks, blockMB);
      const gb = (mb) => HW.num(mb / 1024, 1);

      const gpu = result.parts.gpu;
      const source = g.shared
        ? L(
            `<strong>Integrated graphics</strong> have no VRAM of their own: they borrow ${gb(capacityMB)} GB of system RAM, with only ${HW.num(g.bandwidthGBs, 0)} GB/s of bandwidth.`,
            `<strong>Ingebouwde graphics</strong> hebben geen eigen VRAM: ze lenen ${gb(capacityMB)} GB van het werkgeheugen, met maar ${HW.num(g.bandwidthGBs, 0)} GB/s bandbreedte.`
          )
        : L(
            `<strong>${HW.escapeHtml(HW.L(gpu.name))}</strong>: ${gpu.vramGB} GB ${gpu.vramType}, ${HW.num(gpu.bandwidthGBs, 0)} GB/s. Each block is ${blockMB} MB.`,
            `<strong>${HW.escapeHtml(HW.L(gpu.name))}</strong>: ${gpu.vramGB} GB ${gpu.vramType}, ${HW.num(gpu.bandwidthGBs, 0)} GB/s. Elk blokje is ${blockMB} MB.`
          );

      const resolution = result.parts.monitor ? result.parts.monitor.resolution : "1920 × 1080";
      const buttons = HW.WORKLOADS.map((w) => {
        const on = active.has(w.id);
        const mb = HW.workloadMB(w, pixels);
        return `<button type="button" class="vram-toggle" data-workload="${w.id}" aria-pressed="${on}" title="${HW.escapeHtml(HW.L(w.about))}">
            <span>${HW.escapeHtml(HW.L(w.name))}</span><span class="vram-toggle-size">${gb(mb)} GB</span>
          </button>`;
      }).join("");

      const percent = Math.round((Math.min(usedMB, capacityMB) / capacityMB) * 100);
      const summary = spillMB
        ? L(
            `<strong class="is-bad">${gb(usedMB)} GB needed, ${gb(capacityMB)} GB available.</strong> ${gb(spillMB)} GB spills into system RAM over the PCIe bus, which is many times slower: games stutter, AI models crawl.`,
            `<strong class="is-bad">${gb(usedMB)} GB nodig, ${gb(capacityMB)} GB beschikbaar.</strong> ${gb(spillMB)} GB loopt over naar het werkgeheugen via de PCIe-bus, die vele malen trager is: games haperen, AI-modellen kruipen.`
          )
        : L(`<strong>${gb(usedMB)} of ${gb(capacityMB)} GB in use (${percent}%).</strong> Everything fits.`, `<strong>${gb(usedMB)} van ${gb(capacityMB)} GB in gebruik (${percent}%).</strong> Alles past.`);

      /* legend: only the kinds that are in use, with their total size */
      const perKind = {};
      for (const a of list) perKind[a.kind] = (perKind[a.kind] || 0) + a.mb;
      const legend = Object.keys(HW.VRAM_KINDS)
        .filter((k) => perKind[k])
        .map((k) => {
          const kind = HW.VRAM_KINDS[k];
          return `<li><span class="vram-swatch" data-kind="${k}"></span>
              <span><strong>${HW.escapeHtml(HW.L(kind.name))}</strong> · ${gb(perKind[k])} GB<br><span class="dim">${HW.escapeHtml(HW.L(kind.about))}</span></span></li>`;
        })
        .join("");

      container.innerHTML = `
        <p>${L(
          "VRAM is the graphics card's own memory. Everything the GPU works on has to be in it: if it is not, the GPU waits for the much slower system RAM. Switch programs on and off and see how they fill it. Games also need more when your monitor has more pixels (current monitor: " + resolution + ").",
          "VRAM is het eigen geheugen van de videokaart. Alles waar de GPU mee werkt moet erin staan: zo niet, dan wacht de GPU op het veel tragere werkgeheugen. Zet programma's aan en uit en kijk hoe ze het vullen. Games hebben ook meer nodig als je monitor meer pixels heeft (huidige monitor: " + resolution + ")."
        )}</p>
        <p class="vram-source">${source}</p>
        <div class="vram-toggles" role="group" aria-label="${L("Programs", "Programma's")}">${buttons}</div>
        <p class="vram-summary" aria-live="polite">${summary}</p>
        <div class="vram-map" aria-hidden="true">${blocks.slice(0, totalBlocks).map(blockHtml).join("")}</div>
        ${
          spillBlocks
            ? `<p class="vram-spill-label">${L("Spilled into system RAM (slow)", "Overgelopen naar werkgeheugen (traag)")}</p>
               <div class="vram-map vram-map--spill" aria-hidden="true">${blocks.slice(totalBlocks).map(blockHtml).join("")}</div>`
            : ""
        }
        <ul class="vram-legend">${legend}</ul>`;

      animateNext = false;
      container.querySelectorAll(".vram-toggle").forEach((button) => {
        button.addEventListener("click", () => {
          const id = button.dataset.workload;
          if (active.has(id)) active.delete(id);
          else active.add(id);
          animateNext = true;
          this.render(container, result);
          container.querySelector(`[data-workload="${id}"]`).focus();
        });
      });
    },
  });
})();
