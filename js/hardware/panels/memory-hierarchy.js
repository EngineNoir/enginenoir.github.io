/*
 * memory-hierarchy.js — deep dive: why a CPU needs cache, RAM and storage.
 *
 * Every level is a trade-off: the closer to the CPU, the faster but the smaller.
 * The table uses the installed parts where it can (CPU clock and L3 size, RAM timings,
 * SSD type, HDD rpm) and typical values for the rest.
 *
 * "Human scale" stretches time so that one CPU clock cycle lasts one second:
 * then you can feel how long the CPU waits for RAM, an SSD or a hard drive.
 *
 * Adjust LEVELS to change the typical numbers.
 */
(function () {
  const L = (en, nl) => (HW.lang === "nl" ? nl : en);

  /* Typical latencies, in CPU clock cycles for the caches. */
  const CYCLES = { register: 1, l1: 4, l2: 14, l3: 45 };
  const RAM_CONTROLLER_NS = 60;      // time in the memory controller and on the wires, on top of the CAS latency
  const SSD_US = { sata: 120, nvme3: 90, nvme4: 70, nvme5: 60 };   // microseconds for one small random read

  let hitRate = 95;
  let container = null, result = null;

  function levels() {
    const p = result.parts;
    const ghz = p.cpu ? p.cpu.boostGHz : 4.5;
    const cycleNs = 1 / ghz;
    const ram = p.ram;
    const ramNs = ram ? (ram.casLatency * 2000) / ram.speedMT + RAM_CONTROLLER_NS : 75;
    const ssdUs = p.ssd ? SSD_US[p.ssd.interface] || 90 : 90;
    const hddMs = p.hdd ? p.hdd.seekMs + 30000 / p.hdd.rpm : 12.7;

    return [
      { id: "register", ns: CYCLES.register * cycleNs, name: L("Registers", "Registers"), size: L("a few hundred bytes", "een paar honderd bytes"),
        where: L("inside each core", "in elke core") },
      { id: "l1", ns: CYCLES.l1 * cycleNs, name: L("L1 cache", "L1-cache"), size: L("about 48 KB per core", "ongeveer 48 KB per core"), where: L("inside each core", "in elke core") },
      { id: "l2", ns: CYCLES.l2 * cycleNs, name: L("L2 cache", "L2-cache"), size: L("1–2 MB per core", "1–2 MB per core"), where: L("next to each core", "naast elke core") },
      { id: "l3", ns: CYCLES.l3 * cycleNs, name: L("L3 cache", "L3-cache"), size: p.cpu ? `${p.cpu.cacheMB} MB` : "32 MB", where: L("shared by all cores", "gedeeld door alle cores") },
      { id: "ram", ns: ramNs, name: "RAM", size: ram ? `${ram.capacityGB} GB ${ram.ramType}` : "16 GB", where: L("on the motherboard", "op het moederbord") },
      { id: "ssd", ns: ssdUs * 1000, name: "SSD", size: p.ssd ? `${HW.num(p.ssd.capacityGB / 1000, 1)} TB` : "1 TB", where: L("flash chips, no moving parts", "flashchips, geen bewegende delen") },
      { id: "hdd", ns: hddMs * 1e6, name: "HDD", size: p.hdd ? `${HW.num(p.hdd.capacityGB / 1000, 0)} TB` : "4 TB", where: L("spinning platters + moving head", "draaiende platen + bewegende kop") },
    ].map((lv) => ({ ...lv, cycles: lv.ns / cycleNs, example: !isInstalled(lv.id) }));

    function isInstalled(id) {
      if (["register", "l1", "l2", "l3"].includes(id)) return !!p.cpu;
      return !!p[id];
    }
  }

  function realTime(ns) {
    if (ns < 1000) return `${HW.num(ns, ns < 10 ? 1 : 0)} ns`;
    if (ns < 1e6) return `${HW.num(ns / 1000, 0)} µs`;
    return `${HW.num(ns / 1e6, 1)} ms`;
  }

  /* seconds → readable duration, when one clock cycle = one second */
  function humanTime(s) {
    const units = [
      [365 * 86400, L("years", "jaar")], [30 * 86400, L("months", "maanden")], [86400, L("days", "dagen")],
      [3600, L("hours", "uur")], [60, L("minutes", "minuten")],
    ];
    for (const [size, name] of units) if (s >= size * 1.5) return `${HW.num(s / size, s / size < 10 ? 1 : 0)} ${name}`;
    return `${HW.num(s, 0)} ${L(s < 1.5 ? "second" : "seconds", s < 1.5 ? "seconde" : "seconden")}`;
  }

  function draw() {
    const rows = levels();
    const minLog = Math.log10(rows[0].ns) - 0.3;
    const maxLog = Math.log10(rows[rows.length - 1].ns);
    const width = (ns) => 3 + (97 * (Math.log10(ns) - minLog)) / (maxLog - minLog);
    const ex = `<span class="dim"> ${L("(example)", "(voorbeeld)")}</span>`;

    const table = rows.map((r) => `
      <tr>
        <th scope="row">${r.name}${r.example ? ex : ""}<span class="mem-where">${r.where}</span></th>
        <td>${r.size}</td>
        <td><div class="mem-bar"><span style="width:${width(r.ns)}%"></span></div><code>${realTime(r.ns)}</code></td>
        <td>${humanTime(r.cycles)}</td>
      </tr>`).join("");

    const l3 = rows.find((r) => r.id === "l3").ns;
    const ram = rows.find((r) => r.id === "ram").ns;
    const h = hitRate / 100;
    const avg = h * l3 + (1 - h) * ram;

    container.innerHTML = `
      <p>${L(
        "A CPU core can do a calculation in a fraction of a nanosecond, but fetching the numbers from RAM takes far longer. That is why computers stack several kinds of memory: tiny and very fast close to the core, huge and slow further away [@hennessy2019; @norvig]. The bars use a logarithmic scale: every step to the right is about 10× slower.",
        "Een CPU-core doet een berekening in een fractie van een nanoseconde, maar de getallen uit het RAM halen duurt veel langer. Daarom stapelen computers verschillende soorten geheugen: piepklein en supersnel dicht bij de core, enorm en traag verder weg [@hennessy2019; @norvig]. De balken gebruiken een logaritmische schaal: elke stap naar rechts is ongeveer 10× trager."
      )}</p>
      <div class="mem-scroll">
        <table class="mem-table">
          <thead><tr>
            <th>${L("Level", "Niveau")}</th><th>${L("Size", "Grootte")}</th><th>${L("Time to get one piece of data", "Tijd om één stukje data te halen")}</th>
            <th>${L("If 1 clock cycle took 1 second", "Als 1 kloktik 1 seconde duurde")}</th>
          </tr></thead>
          <tbody>${table}</tbody>
        </table>
      </div>
      <h4 class="mem-sub">${L("Cache hits", "Cache-hits")}</h4>
      <p>${L(
        "When the CPU needs data, it first looks in its cache. Found it: a <em>hit</em>, fast. Not there: a <em>miss</em>, and it waits for RAM. Programs tend to reuse the same data and read it in order, so caches hit surprisingly often [@denning2005]. Slide to see what misses cost.",
        "Als de CPU data nodig heeft, kijkt hij eerst in zijn cache. Gevonden: een <em>hit</em>, snel. Niet gevonden: een <em>miss</em>, en hij wacht op het RAM. Programma's gebruiken vaak dezelfde data opnieuw en lezen op volgorde, dus caches raken verrassend vaak [@denning2005]. Schuif om te zien wat missers kosten."
      )}</p>
      <label class="mem-slider">${L("Hit rate", "Hit rate")} <input type="range" min="50" max="100" step="1" value="${hitRate}" data-mem="hit" /> <output>${hitRate}%</output></label>
      <p class="defrag-result">${L(
        `Average wait per memory access: <strong>${HW.num(avg, 1)} ns</strong>. That is ${HW.num(avg / l3, 1)}× slower than if every access hit the L3 cache. ${hitRate < 100 ? `Even with only ${100 - hitRate}% misses, the misses cause ${HW.num((100 * (1 - h) * ram) / avg, 0)}% of the waiting.` : "Every access hits: the dream, but no real program manages it."}`,
        `Gemiddelde wachttijd per geheugentoegang: <strong>${HW.num(avg, 1)} ns</strong>. Dat is ${HW.num(avg / l3, 1)}× trager dan wanneer elke toegang in de L3-cache raak was. ${hitRate < 100 ? `Met maar ${100 - hitRate}% missers veroorzaken die missers ${HW.num((100 * (1 - h) * ram) / avg, 0)}% van het wachten.` : "Alles raak: de droom, maar geen echt programma haalt dat."}`
      )}</p>`;

    container.querySelector("[data-mem='hit']").addEventListener("input", (e) => {
      hitRate = parseInt(e.target.value, 10);
      draw();
      container.querySelector("[data-mem='hit']").focus();
    });
  }

  HW.registerPanel({
    id: "memory-hierarchy",
    category: "ram",
    title: { en: "Memory: cache, RAM and storage", nl: "Geheugen: cache, RAM en opslag" },
    available: () => true,
    render(el, res) {
      container = el;
      result = res;
      draw();
    },
  });
})();
