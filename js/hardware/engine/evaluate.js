/*
 * evaluate.js — turns a build into numbers and problems. No HTML in here.
 *
 *   const result = HW.evaluate(build)
 *     build          { slotId: partId }, e.g. { cpu: "cpu-am5-6c", ram: "ram-ddr5-32" }
 *     result.parts   { slotId: part object }
 *     result.ctx     every calculated number (see "ctx" below); metrics.js turns these into text
 *     result.issues  [{ level: "error" | "warn" | "info", stage, slot, key, params }]
 *                    key is a message in HW.STRINGS ("issue.*"), stage a step of the boot log
 *
 * The formulas are simple on purpose: they show the right relations (more
 * pixels → fewer FPS, more heat → throttling) without pretending to be exact.
 * All tuning numbers are in HW.MODEL so you can adjust them in one place.
 */
HW.MODEL = {
  ambientC: 25,            // room temperature
  coolerRatedC: 85,        // a cooler working at its rated wattage holds the CPU at this temperature
  throttleC: 95,           // above this the CPU slows itself down
  refPixels: 1920 * 1080,  // 1080p: the resolution the GPU "perf" points are measured at
  gpuFpsPerPoint: 1.4,     // FPS in the reference game per GPU point at 1080p
  pixelExponent: 0.7,      // 4× the pixels costs about 4^0.7 ≈ 2.6× the FPS (not all work scales with pixels)
  cpuFpsPerPoint: 28,      // FPS the CPU can prepare per point of single-core speed
  vramSpillFactor: 0.55,   // FPS multiplier when the game does not fit in VRAM
  osLoadMB: 2500,          // data read from disk to start the operating system
  gameLoadMB: 6000,        // data read to load a level in the reference game
  igpuMaxShareGB: 8,       // integrated graphics may borrow up to this much RAM (and at most half)
  hoursPerDay: 4,          // for the energy cost metric
  euroPerKWh: 0.3,
  aiModelGB: 4.6,          // the 8B 4-bit chat model from workloads.js
};

HW.evaluate = function (build) {
  const M = HW.MODEL;
  const parts = {};
  for (const slot of HW.SLOTS) {
    const part = HW.getPart(build[slot.id]);
    if (part) parts[slot.id] = part;
  }
  const { motherboard: mb, bios, cpu, cooler, ram, gpu, psu, ssd, hdd, io, monitor, keyboard, mouse } = parts;
  const pcieCards = ["pcie1", "pcie2"].filter((s) => parts[s]).map((s) => ({ slot: s, part: parts[s] }));

  const issues = [];
  const add = (level, stage, slot, key, params = {}) => issues.push({ level, stage, slot, key, params });
  const ctx = { parts, pcieCards };

  /* ---------- Power ---------- */
  const internal = HW.SLOTS.filter((s) => s.zone !== "desk").map((s) => parts[s.id]).filter(Boolean);
  ctx.powerW = internal.reduce((sum, p) => sum + (p.powerW || 0), 0);
  if (!psu) {
    add("error", "power", "psu", "issue.noPsu");
  } else {
    ctx.psuLoad = ctx.powerW / psu.capacityW;
    ctx.wallW = ctx.powerW / (psu.efficiency / 100);
    const load = Math.round(ctx.psuLoad * 100);
    if (ctx.psuLoad > 1) add("error", "power", "psu", "issue.psuOverload", { draw: Math.round(ctx.powerW), cap: psu.capacityW });
    else if (ctx.psuLoad > 0.85) add("warn", "power", "psu", "issue.psuTight", { load });
    else if (ctx.powerW > 0 && ctx.psuLoad < 0.25 && mb && cpu) add("info", "power", "psu", "issue.psuOversized", { load });
  }

  /* ---------- Motherboard + firmware ---------- */
  if (!mb) add("error", "board", "motherboard", "issue.noMotherboard");
  if (!bios) add("error", "firmware", "bios", "issue.noBios");

  /* ---------- Processor + cooling ---------- */
  ctx.cpuPerfFactor = 1;
  if (!cpu) {
    add("error", "cpu", "cpu", "issue.noCpu");
  } else {
    if (mb && cpu.socket !== mb.socket) add("error", "cpu", "cpu", "issue.socket", { need: cpu.socket, have: mb.socket });
    if (bios && cpu.generation > bios.cpuSupport) add("error", "firmware", "bios", "issue.biosTooOld");

    if (!cooler) {
      add("error", "cooling", "cooler", "issue.noCooler");
      ctx.cpuTempC = 105;
      ctx.cpuPerfFactor = 0;
    } else {
      // °C per watt: at its rated wattage the cooler holds the CPU at coolerRatedC
      const cPerWatt = (M.coolerRatedC - M.ambientC) / cooler.ratedW;
      const rawTemp = M.ambientC + cpu.powerW * cPerWatt;
      if (rawTemp > M.throttleC) {
        // The CPU lowers its power until it sits at the throttle temperature.
        // Speed drops slower than power (power grows much faster than clock speed).
        const allowedW = (M.throttleC - M.ambientC) / cPerWatt;
        ctx.cpuPerfFactor = Math.pow(allowedW / cpu.powerW, 0.4);
        ctx.cpuTempC = M.throttleC;
        ctx.throttling = true;
        add("warn", "cooling", "cooler", "issue.throttle", { rated: cooler.ratedW, tdp: cpu.powerW, temp: M.throttleC });
      } else {
        ctx.cpuTempC = rawTemp;
      }
      if (cooler.coolerType === "passive" && cpu.powerW > cooler.ratedW * 0.8 && !ctx.throttling) {
        add("info", "cooling", "cooler", "issue.passiveHot");
      }
    }
    // single-core speed: clock × work per clock. Multi-core: extra threads (SMT) add ~30%.
    ctx.cpuSingle = cpu.boostGHz * cpu.ipc * ctx.cpuPerfFactor;
    ctx.cpuMulti = ctx.cpuSingle * (cpu.cores + 0.3 * (cpu.threads - cpu.cores));
  }

  /* ---------- Memory ---------- */
  if (!ram) {
    add("error", "memory", "ram", "issue.noRam");
  } else {
    if (mb && ram.ramType !== mb.ramType) add("error", "memory", "ram", "issue.ramType", { have: ram.ramType, need: mb.ramType });
    if (mb && ram.modules > mb.ramSlots) add("error", "memory", "ram", "issue.ramSlots", { modules: ram.modules, slots: mb.ramSlots });
    ctx.ramGB = ram.capacityGB;
    ctx.ramChannels = Math.min(ram.modules, 2);
    // bytes per second = transfers per second × 8 bytes per channel × channels
    ctx.ramBandwidthGBs = (ram.speedMT * 8 * ctx.ramChannels) / 1000;
    if (ctx.ramChannels === 1) add("info", "memory", "ram", "issue.singleChannel");
    if (ram.capacityGB < 16) add("warn", "memory", "ram", "issue.lowRam", { gb: ram.capacityGB });
  }

  /* ---------- Graphics + monitor ---------- */
  ctx.pixels = monitor ? monitor.width * monitor.height : M.refPixels;
  ctx.refreshHz = monitor ? monitor.refreshHz : null;

  if (gpu) {
    ctx.graphics = { source: "gpu", perf: gpu.perf, vramGB: gpu.vramGB, bandwidthGBs: gpu.bandwidthGBs, shared: false };
  } else if (cpu && cpu.igpu > 0) {
    // integrated graphics borrow part of the system RAM and share its bandwidth
    const share = ram ? Math.min(M.igpuMaxShareGB, ram.capacityGB / 2) : 0;
    ctx.graphics = { source: "igpu", perf: cpu.igpu, vramGB: share, bandwidthGBs: ctx.ramBandwidthGBs || 0, shared: true };
    if (io && io.videoOut === "vga" && monitor && monitor.height > 1080) add("warn", "graphics", "io", "issue.vgaLimit");
  } else if (cpu) {
    add("error", "graphics", "gpu", "issue.noGraphics");
  }
  if (!gpu && cpu && cpu.igpu > 0 && !io && mb) add("error", "graphics", "io", "issue.noVideoOut");

  /* Reference game: open world, high settings, at the monitor's resolution */
  const refGame = HW.getWorkload("game-aaa");
  ctx.vramNeedGB = (HW.workloadMB(refGame, ctx.pixels) + 300) / 1024;
  if (ctx.graphics && ctx.cpuSingle) {
    const pixelCost = Math.pow(ctx.pixels / M.refPixels, M.pixelExponent);
    let gpuFps = (ctx.graphics.perf * M.gpuFpsPerPoint) / pixelCost;
    let cpuFps = ctx.cpuSingle * M.cpuFpsPerPoint;
    if (ctx.ramChannels === 1) cpuFps *= 0.85;   // the CPU waits on memory more often
    if (ctx.ramGB && ctx.ramGB < 16) cpuFps *= 0.7; // the game swaps to disk

    if (ctx.vramNeedGB > ctx.graphics.vramGB) {
      gpuFps *= M.vramSpillFactor;
      if (gpu) add("warn", "graphics", "gpu", "issue.vramFull", { need: HW.num(ctx.vramNeedGB, 1), have: gpu.vramGB });
    }
    const fps = Math.min(gpuFps, cpuFps);
    ctx.fps = {
      gpu: gpuFps,
      cpu: cpuFps,
      raw: fps,
      shown: ctx.refreshHz ? Math.min(fps, ctx.refreshHz) : fps,
      bottleneck: gpuFps < cpuFps ? "gpu" : "cpu",
    };
  }

  /* ---------- Expansion cards ---------- */
  for (const card of pcieCards) {
    const slot = HW.getSlot(card.slot);
    if (mb && !HW.slotAvailable(slot, build)) add("error", "expansion", card.slot, "issue.pcieNoSlot", { slots: mb.pcieSlots });
  }

  /* ---------- Input/output ---------- */
  if (!io && (keyboard || mouse || monitor)) add("warn", "input", "io", "issue.noIo");
  if (!keyboard) add("warn", "input", "keyboard", "issue.noKeyboard");
  if (!mouse) add("info", "input", "mouse", "issue.noMouse");
  if (!monitor) add("warn", "graphics", "monitor", "issue.noMonitor");

  /* ---------- Storage ---------- */
  const sataNeeded = (ssd && ssd.interface === "sata" ? 1 : 0) + (hdd ? 1 : 0);
  if (mb && sataNeeded > mb.sataPorts) add("error", "storage", "hdd", "issue.sataPorts", { need: sataNeeded, have: mb.sataPorts });

  let bootDrive = ssd || hdd;
  if (ssd && ssd.interface !== "sata" && bios && !bios.nvmeBoot) {
    if (hdd) {
      bootDrive = hdd;
      add("warn", "storage", "bios", "issue.legacyNvmeHdd");
    } else {
      bootDrive = null;
      add("error", "storage", "bios", "issue.legacyNvme");
    }
  }
  if (!ssd && !hdd) add("error", "storage", "ssd", "issue.noStorage");
  else if (bootDrive && bootDrive.category === "hdd") add("warn", "storage", "hdd", "issue.hddBoot");

  ctx.storageGB = (ssd ? ssd.capacityGB : 0) + (hdd ? hdd.capacityGB : 0);
  if (bootDrive) {
    ctx.bootDrive = bootDrive;
    // a hard drive also loses time on seeks: the OS reads thousands of small files
    const seekPenalty = bootDrive.category === "hdd" ? 2500 * bootDrive.seekMs / 1000 : 0;
    ctx.osLoadSeconds = M.osLoadMB / bootDrive.readMBs + seekPenalty;
    ctx.bootSeconds = (bios ? bios.postSeconds : 0) + ctx.osLoadSeconds + 2;
    ctx.gameLoadSeconds = M.gameLoadMB / Math.min(bootDrive.readMBs, 3500) + (bootDrive.category === "hdd" ? 8 : 1);
  }

  /* ---------- AI: an 8B chat model, 4-bit ---------- */
  // Generating one word (token) reads all weights once, so speed ≈ memory bandwidth ÷ model size.
  if (ctx.graphics && ctx.graphics.source === "gpu" && ctx.graphics.vramGB >= M.aiModelGB + 1.3) {
    ctx.ai = { where: "gpu", tps: (ctx.graphics.bandwidthGBs * 0.7) / M.aiModelGB };
  } else if (ctx.ramBandwidthGBs && ctx.cpuSingle && ctx.ramGB >= 12) {
    ctx.ai = { where: "cpu", tps: (ctx.ramBandwidthGBs * 0.7) / M.aiModelGB };
  }

  /* ---------- Noise: decibels add up logarithmically ---------- */
  const sources = [cooler, gpu, psu, hdd].filter((p) => p && p.noiseDb > 0).map((p) => p.noiseDb);
  ctx.noiseDb = sources.length ? 10 * Math.log10(sources.reduce((sum, db) => sum + Math.pow(10, db / 10), 0)) : 0;

  /* ---------- Input lag: hand → screen ---------- */
  if (mouse && monitor && ctx.fps) {
    const mouseMs = 1000 / mouse.pollingHz / 2 + (mouse.connection === "bluetooth" ? 8 : 0);
    const frameMs = 1000 / ctx.fps.raw;
    const displayMs = 1000 / monitor.refreshHz / 2 + monitor.responseMs;
    ctx.latencyMs = mouseMs + frameMs * 1.5 + displayMs;
  }

  /* ---------- Network + audio ---------- */
  ctx.ethernetGbps = Math.max(io ? io.ethernetGbps : 0, ...pcieCards.map((c) => c.part.ethernetGbps || 0));
  ctx.wifi = (pcieCards.find((c) => c.part.wifi) || {}).part?.wifi || null;
  ctx.audioSnr = Math.max(io ? io.audioSnr : 0, ...pcieCards.map((c) => c.part.audioSnr || 0));

  /* ---------- Money ---------- */
  ctx.priceEUR = Object.values(parts).reduce((sum, p) => sum + (p.price || 0), 0);
  if (ctx.wallW) ctx.energyEURYear = (ctx.wallW / 1000) * M.hoursPerDay * 365 * M.euroPerKWh;

  ctx.canBoot = !issues.some((i) => i.level === "error");
  return { parts, ctx, issues };
};
