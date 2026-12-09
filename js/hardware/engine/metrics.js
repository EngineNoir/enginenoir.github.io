/*
 * metrics.js — the rows of the "Performance" list.
 *
 * Each metric reads the numbers that evaluate.js calculated (ctx) and returns
 *   { text, bar, tone }
 *     text  what is shown, e.g. "93 FPS"
 *     bar   0…1, how full the little bar is (leave out for no bar)
 *     tone  "good" | "ok" | "bad" (colour of the bar; leave out for neutral)
 * or null when the build does not have enough parts to say anything yet.
 *
 * explain { en, nl } appears when a student opens the row: write it as the lesson.
 * To add a metric, add an entry here; if it needs a new number, calculate it in evaluate.js.
 */
(function () {
  const L = (en, nl) => (HW.lang === "nl" ? nl : en);
  const tone = (value, okFrom, goodFrom) => (value >= goodFrom ? "good" : value >= okFrom ? "ok" : "bad");
  const toneLow = (value, okBelow, goodBelow) => (value <= goodBelow ? "good" : value <= okBelow ? "ok" : "bad");

  HW.METRICS = [
    {
      id: "fps",
      label: { en: "Gaming (open-world game)", nl: "Gamen (open-wereldgame)" },
      explain: {
        en: "Frames per second in a demanding game at your monitor's resolution. The GPU draws the pixels, the CPU prepares every frame (physics, AI, draw calls): the slowest of the two is the bottleneck. Your monitor cannot show more FPS than its refresh rate.",
        nl: "Beelden per seconde in een zware game op de resolutie van je monitor. De GPU tekent de pixels, de CPU bereidt elk beeld voor (natuurkunde, AI, draw calls): de langzaamste van de twee is de bottleneck. Je monitor kan niet meer FPS laten zien dan zijn verversingssnelheid.",
      },
      show(ctx) {
        if (!ctx.fps) return null;
        const fps = Math.round(ctx.fps.raw);
        const by = ctx.fps.bottleneck === "gpu" ? L("limited by GPU", "beperkt door GPU") : L("limited by CPU", "beperkt door CPU");
        let text = `${fps} FPS · ${by}`;
        if (ctx.refreshHz && fps > ctx.refreshHz) text += L(` · screen shows ${ctx.refreshHz}`, ` · scherm toont ${ctx.refreshHz}`);
        return { text, bar: fps / 165, tone: tone(fps, 30, 60) };
      },
    },
    {
      id: "single",
      label: { en: "Single-core speed", nl: "Snelheid per core" },
      explain: {
        en: "How fast one core finishes one task: clock speed × IPC. Most games and everyday programs depend on this. Throttling lowers it.",
        nl: "Hoe snel één core één taak afmaakt: kloksnelheid × IPC. De meeste games en dagelijkse programma's hangen hiervan af. Throttling verlaagt het.",
      },
      show(ctx) {
        if (!ctx.cpuSingle) return null;
        const points = Math.round(ctx.cpuSingle * 10);
        return { text: L(`${points} points`, `${points} punten`), bar: points / 80, tone: tone(points, 45, 60) };
      },
    },
    {
      id: "multi",
      label: { en: "Multi-core power", nl: "Multi-core-kracht" },
      explain: {
        en: "All cores working together, for video export, 3D rendering and compiling code. Extra threads (hyper-threading/SMT) help a little: two threads share one core.",
        nl: "Alle cores samen, voor video exporteren, 3D-renderen en code compileren. Extra threads (hyper-threading/SMT) helpen een beetje: twee threads delen één core.",
      },
      show(ctx) {
        if (!ctx.cpuMulti) return null;
        const points = Math.round(ctx.cpuMulti * 10);
        return { text: L(`${points} points`, `${points} punten`), bar: points / 1650, tone: tone(points, 300, 600) };
      },
    },
    {
      id: "temp",
      label: { en: "CPU temperature (full load)", nl: "CPU-temperatuur (volle belasting)" },
      explain: {
        en: "Heat produced (TDP) against what the cooler can remove. Above about 95 °C the processor lowers its clock speed to protect itself.",
        nl: "Geproduceerde warmte (TDP) tegenover wat de koeler kan afvoeren. Boven ongeveer 95 °C verlaagt de processor zijn kloksnelheid om zichzelf te beschermen.",
      },
      show(ctx) {
        if (ctx.cpuTempC === undefined) return null;
        const t = Math.round(ctx.cpuTempC);
        const text = ctx.throttling ? L(`${t} °C · throttling!`, `${t} °C · throttling!`) : `${t} °C`;
        return { text, bar: t / 100, tone: ctx.throttling ? "bad" : toneLow(t, 88, 78) };
      },
    },
    {
      id: "memory",
      label: { en: "Memory", nl: "Werkgeheugen" },
      explain: {
        en: "Capacity decides how much can be open at once; bandwidth how fast the CPU gets its data. Two modules (dual channel) double the bandwidth.",
        nl: "De capaciteit bepaalt hoeveel er tegelijk open kan staan; de bandbreedte hoe snel de CPU zijn data krijgt. Twee modules (dual channel) verdubbelen de bandbreedte.",
      },
      show(ctx) {
        if (!ctx.ramGB) return null;
        const channels = ctx.ramChannels === 1 ? "single channel" : "dual channel";
        return {
          text: `${ctx.ramGB} GB · ${channels} · ${HW.num(ctx.ramBandwidthGBs, 0)} GB/s`,
          bar: Math.log2(ctx.ramGB) / Math.log2(128),
          tone: tone(ctx.ramGB, 16, 32),
        };
      },
    },
    {
      id: "vram",
      label: { en: "Video memory", nl: "Videogeheugen" },
      explain: {
        en: "Memory for the graphics processor. A graphics card has its own fast VRAM; integrated graphics borrow part of the normal RAM, which is slower and leaves less for programs. See the VRAM deep dive below.",
        nl: "Geheugen voor de grafische processor. Een videokaart heeft eigen snel VRAM; ingebouwde graphics lenen een deel van het normale RAM, dat trager is en minder overlaat voor programma's. Zie de VRAM-verdieping hieronder.",
      },
      show(ctx) {
        if (!ctx.graphics) return null;
        const g = ctx.graphics;
        const text = g.shared
          ? L(`shares ${HW.num(g.vramGB, 0)} GB of RAM`, `deelt ${HW.num(g.vramGB, 0)} GB van het RAM`)
          : `${g.vramGB} GB · ${HW.num(g.bandwidthGBs, 0)} GB/s`;
        return { text, bar: g.vramGB / 24, tone: g.shared ? "ok" : tone(g.vramGB, 8, 12) };
      },
    },
    {
      id: "ai",
      label: { en: "AI chat speed (8B model)", nl: "AI-chatsnelheid (8B-model)" },
      explain: {
        en: "Running a language model locally. For every word (token) the computer reads all model weights once, so memory bandwidth decides the speed. If the model does not fit in VRAM, it runs on the CPU from much slower RAM.",
        nl: "Een taalmodel lokaal draaien. Voor elk woord (token) leest de computer alle modelgewichten één keer, dus de geheugenbandbreedte bepaalt de snelheid. Past het model niet in het VRAM, dan draait het op de CPU vanuit veel trager RAM.",
      },
      show(ctx) {
        if (!ctx.ai) return null;
        const tps = ctx.ai.tps;
        const where = ctx.ai.where === "gpu" ? L("on the GPU", "op de GPU") : L("on the CPU (does not fit in VRAM)", "op de CPU (past niet in VRAM)");
        return { text: L(`${HW.num(tps, tps < 10 ? 1 : 0)} words/s ${where}`, `${HW.num(tps, tps < 10 ? 1 : 0)} woorden/s ${where}`), bar: tps / 150, tone: tone(tps, 5, 20) };
      },
    },
    {
      id: "boot",
      label: { en: "Start-up time", nl: "Opstarttijd" },
      explain: {
        en: "Firmware self-test (POST) plus loading the operating system from the boot drive. Hard drives lose time moving their read head between thousands of small files.",
        nl: "Zelftest van de firmware (POST) plus het besturingssysteem laden vanaf de opstartschijf. Harde schijven verliezen tijd met het verplaatsen van hun leeskop tussen duizenden kleine bestanden.",
      },
      show(ctx) {
        if (!ctx.bootSeconds) return null;
        const s = ctx.bootSeconds;
        return { text: `${HW.num(s, 1)} s`, bar: 1 - Math.min(s, 60) / 60, tone: toneLow(s, 25, 12) };
      },
    },
    {
      id: "load",
      label: { en: "Game level load time", nl: "Laadtijd van een level" },
      explain: {
        en: "Reading about 6 GB of game data. Above a few thousand MB/s the CPU becomes the limit, so the fastest SSDs gain less than their numbers promise.",
        nl: "Ongeveer 6 GB gamedata lezen. Boven een paar duizend MB/s wordt de CPU de beperking, dus de snelste SSD's winnen minder dan hun getallen beloven.",
      },
      show(ctx) {
        if (!ctx.gameLoadSeconds) return null;
        const s = ctx.gameLoadSeconds;
        return { text: `${HW.num(s, 1)} s`, bar: 1 - Math.min(s, 60) / 60, tone: toneLow(s, 20, 6) };
      },
    },
    {
      id: "storage",
      label: { en: "Storage space", nl: "Opslagruimte" },
      explain: {
        en: "Total space on SSD and hard drive. A common setup: a fast SSD for the system and programs, a big cheap hard drive for files.",
        nl: "Totale ruimte op SSD en harde schijf. Veelgebruikt: een snelle SSD voor het systeem en programma's, een grote goedkope harde schijf voor bestanden.",
      },
      show(ctx) {
        if (!ctx.storageGB) return null;
        const tb = ctx.storageGB / 1000;
        const text = tb >= 1 ? `${HW.num(tb, tb % 1 ? 1 : 0)} TB` : `${ctx.storageGB} GB`;
        return { text, bar: Math.log10(ctx.storageGB / 100) / Math.log10(250), tone: tone(ctx.storageGB, 500, 1000) };
      },
    },
    {
      id: "power",
      label: { en: "Power draw (full load)", nl: "Stroomverbruik (volle belasting)" },
      explain: {
        en: "What all parts inside the case draw together, compared with what the power supply can deliver. 50–80% load is the sweet spot: efficient and quiet.",
        nl: "Wat alle onderdelen in de kast samen verbruiken, vergeleken met wat de voeding kan leveren. 50–80% belasting is ideaal: efficiënt en stil.",
      },
      show(ctx) {
        if (!ctx.powerW) return null;
        const psu = ctx.parts.psu;
        if (!psu) return { text: `${Math.round(ctx.powerW)} W` };
        const pct = Math.round(ctx.psuLoad * 100);
        const text = L(`${Math.round(ctx.powerW)} W of ${psu.capacityW} W (${pct}%)`, `${Math.round(ctx.powerW)} W van ${psu.capacityW} W (${pct}%)`);
        return { text, bar: ctx.psuLoad, tone: ctx.psuLoad > 1 ? "bad" : ctx.psuLoad > 0.85 ? "ok" : "good" };
      },
    },
    {
      id: "energy",
      label: { en: "Energy cost", nl: "Energiekosten" },
      explain: {
        en: "Power from the wall, including what the power supply loses as heat, for 4 hours of full load a day at €0.30 per kWh.",
        nl: "Stroom uit het stopcontact, inclusief wat de voeding als warmte verliest, bij 4 uur volle belasting per dag en €0,30 per kWh.",
      },
      show(ctx) {
        if (!ctx.energyEURYear) return null;
        return { text: L(`€ ${HW.num(ctx.energyEURYear, 0)} per year`, `€ ${HW.num(ctx.energyEURYear, 0)} per jaar`), bar: ctx.energyEURYear / 400, tone: toneLow(ctx.energyEURYear, 250, 120) };
      },
    },
    {
      id: "noise",
      label: { en: "Noise", nl: "Geluid" },
      explain: {
        en: "Fans, pumps and hard drives together. Decibels add up logarithmically: two equally loud fans are only 3 dB louder than one. 25 dB is a whisper, 40 dB a quiet office.",
        nl: "Ventilatoren, pompen en harde schijven samen. Decibellen tellen logaritmisch op: twee even luide ventilatoren zijn maar 3 dB luider dan één. 25 dB is fluisteren, 40 dB een rustig kantoor.",
      },
      show(ctx) {
        if (!ctx.parts.motherboard && !ctx.parts.psu) return null;
        const db = ctx.noiseDb;
        if (db === 0) return { text: L("silent", "geruisloos"), bar: 0, tone: "good" };
        return { text: `${HW.num(db, 0)} dB`, bar: db / 50, tone: toneLow(db, 38, 32) };
      },
    },
    {
      id: "latency",
      label: { en: "Input lag (hand → screen)", nl: "Invoervertraging (hand → scherm)" },
      explain: {
        en: "Time from moving the mouse until you see it: the mouse reports movement (polling rate), the PC draws a frame (FPS), the monitor shows it (refresh rate + response time).",
        nl: "Tijd van muisbeweging tot je het ziet: de muis meldt de beweging (polling rate), de computer tekent een beeld (FPS), de monitor laat het zien (verversingssnelheid + reactietijd).",
      },
      show(ctx) {
        if (!ctx.latencyMs) return null;
        const ms = ctx.latencyMs;
        return { text: `${HW.num(ms, 0)} ms`, bar: 1 - Math.min(ms, 100) / 100, tone: toneLow(ms, 50, 25) };
      },
    },
    {
      id: "network",
      label: { en: "Network", nl: "Netwerk" },
      explain: {
        en: "Wired Ethernet speed (from the I/O panel or a network card) and Wi-Fi. 1 Gbit/s downloads about 110 MB per second.",
        nl: "Snelheid van bedraad Ethernet (van het I/O-paneel of een netwerkkaart) en wifi. 1 Gbit/s downloadt ongeveer 110 MB per seconde.",
      },
      show(ctx) {
        if (!ctx.ethernetGbps && !ctx.wifi) return null;
        const parts = [];
        if (ctx.ethernetGbps) parts.push(L(`${HW.num(ctx.ethernetGbps, ctx.ethernetGbps % 1 ? 1 : 0)} Gbit/s wired`, `${HW.num(ctx.ethernetGbps, ctx.ethernetGbps % 1 ? 1 : 0)} Gbit/s bedraad`));
        parts.push(ctx.wifi || L("no Wi-Fi", "geen wifi"));
        return { text: parts.join(" · "), bar: Math.log10(ctx.ethernetGbps * 10) / 2, tone: tone(ctx.ethernetGbps, 1, 2.5) };
      },
    },
    {
      id: "audio",
      label: { en: "Audio quality", nl: "Geluidskwaliteit" },
      explain: {
        en: "Signal-to-noise ratio of the audio output: how much louder the music is than the background hiss. Higher is cleaner.",
        nl: "Signaal-ruisverhouding van de audio-uitgang: hoeveel luider de muziek is dan de achtergrondruis. Hoger is zuiverder.",
      },
      show(ctx) {
        if (!ctx.audioSnr) return null;
        return { text: `${ctx.audioSnr} dB SNR`, bar: (ctx.audioSnr - 80) / 45, tone: tone(ctx.audioSnr, 95, 105) };
      },
    },
    {
      id: "price",
      label: { en: "Total price", nl: "Totaalprijs" },
      explain: {
        en: "All installed parts together, at rough street prices from December 2026. Memory, SSDs and hard drives became much more expensive in 2025–2026 because AI data centres bought up most of the chips.",
        nl: "Alle geïnstalleerde onderdelen samen, tegen ruwe winkelprijzen van december 2026. Geheugen, SSD's en harde schijven werden in 2025–2026 veel duurder doordat AI-datacenters de meeste chips opkochten.",
      },
      show(ctx) {
        if (!ctx.priceEUR) return null;
        return { text: `€ ${HW.num(ctx.priceEUR, 0)}` };
      },
    },
  ];
})();
