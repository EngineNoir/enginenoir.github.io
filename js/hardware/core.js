/*
 * core.js — shared helpers for the hardware simulator. Load this script first.
 *
 * Everything lives on one global object, window.HW, so the files can be plain
 * <script> tags (no build step, also works when opened straight from disk).
 *
 * Language: the page's <html lang="nl"> or <html lang="en"> decides which text
 * is shown. Text in the data files is written as { en: "...", nl: "..." }.
 *
 *   HW.L(value)        picks the right language from { en, nl } (other values pass through)
 *   HW.t(key, params)  looks up an interface string from HW.STRINGS and fills in {params}
 *   HW.num(n, digits)  formats a number the Dutch or English way (1.234,5 vs 1,234.5)
 */
window.HW = window.HW || {};

HW.lang = (document.documentElement.lang || "en").toLowerCase().startsWith("nl") ? "nl" : "en";

HW.L = function (value) {
  if (value && typeof value === "object" && "en" in value) {
    return value[HW.lang] !== undefined ? value[HW.lang] : value.en;
  }
  return value;
};

HW.t = function (key, params) {
  const table = HW.STRINGS[HW.lang] || HW.STRINGS.en;
  let text = table[key] !== undefined ? table[key] : HW.STRINGS.en[key];
  if (text === undefined) return key;
  if (params) {
    text = text.replace(/\{(\w+)\}/g, (match, name) => (params[name] !== undefined ? params[name] : match));
  }
  return text;
};

HW.num = function (n, digits = 0) {
  return Number(n).toLocaleString(HW.lang === "nl" ? "nl-NL" : "en-GB", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
};

HW.clamp = (n, min, max) => Math.min(max, Math.max(min, n));

HW.escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ---------- Interface text ----------
 * Component names, descriptions and specs are in data/components.js.
 * Metric names and explanations are in engine/metrics.js.
 * Problem messages (issue.*) may use {placeholders}, filled in by the engine.
 */
HW.STRINGS = {
  en: {
    "drawer.title": "Parts",
    "drawer.hint": "Drag a part onto the matching slot, or use Install.",
    "drawer.dropHint": "Drop here to remove",
    "part.install": "Install",
    "part.replace": "Swap in",
    "part.installed": "Installed",
    "part.remove": "Remove",
    "part.price": "Price",
    "part.free": "included",

    "case.title": "Your build",
    "case.desk": "Desk",
    "slot.empty": "Empty",
    "slot.drop": "Drop {name} here",
    "slot.unavailable": "This motherboard has no slot here",

    "inspector.title": "Inspector",
    "inspector.empty": "Click a part or a slot to see what it does and what its specs mean.",
    "inspector.category": "What does it do?",
    "inspector.specs": "Specifications",
    "inspector.installedIn": "Installed in your build.",
    "inspector.notInstalled": "Not installed.",
    "inspector.tapHint": "Tip: tap a highlighted slot to install this part.",
    "inspector.rotate": "Drag or use the arrow keys to rotate",
    "inspector.model": "3D model of {name}",
    "inspector.example": "The model shows an example part.",

    "report.title": "Results",
    "report.power": "Power on",
    "report.booting": "Booting…",
    "report.issues": "Problems and warnings",
    "report.noIssues": "No problems found.",
    "report.metrics": "Performance",
    "report.empty": "—",

    "presets.title": "Start from",
    "presets.reset": "Empty case",

    "panels.title": "Deep dive",
    "panels.unavailable": "Not available for this build yet.",

    "level.error": "Error",
    "level.warn": "Warning",
    "level.info": "Note",

    /* boot log */
    "boot.start": "Power button pressed…",
    "boot.ok": "OK",
    "boot.warn": "WARN",
    "boot.fail": "FAIL",
    "boot.halted": "System halted. Fix the error above and press Power on again.",
    "boot.done": "Operating system loaded in {seconds} s. Ready!",
    "stage.power": "Power supply",
    "stage.board": "Motherboard",
    "stage.firmware": "Firmware (POST)",
    "stage.cpu": "Processor",
    "stage.cooling": "Cooling",
    "stage.memory": "Memory test",
    "stage.graphics": "Graphics output",
    "stage.expansion": "Expansion cards",
    "stage.input": "Input devices",
    "stage.storage": "Boot drive",

    /* problems found by the engine */
    "issue.noMotherboard": "No motherboard: there is nothing to connect the other parts to.",
    "issue.noPsu": "No power supply: nothing happens when you press the power button.",
    "issue.psuOverload": "The parts need about {draw} W, but the power supply only delivers {cap} W. The PC switches off under load.",
    "issue.psuTight": "The power supply runs at {load}% under full load. It works, but it gets loud and hot. Aim for 50–80%.",
    "issue.psuOversized": "The power supply runs at only {load}% under load. Larger is not harmful, just more expensive than needed.",
    "issue.noBios": "No firmware: the motherboard does not know how to start the processor.",
    "issue.noCpu": "No processor: nothing can run.",
    "issue.socket": "The processor needs socket {need}, but the motherboard has socket {have}. It does not fit.",
    "issue.biosTooOld": "This firmware does not know the newer processor yet. Update the BIOS/UEFI first.",
    "issue.noCooler": "No CPU cooler: the processor overheats and switches off within seconds.",
    "issue.throttle": "The cooler can handle about {rated} W, the processor makes {tdp} W. It reaches {temp} °C and slows itself down (thermal throttling).",
    "issue.passiveHot": "Passive cooling has no fan: silent, but only suitable for low-power processors.",
    "issue.noRam": "No RAM: the memory test fails and the PC beeps.",
    "issue.ramType": "The RAM is {have}, but the motherboard needs {need}. The notch is in a different place, so it does not fit.",
    "issue.ramSlots": "The kit has {modules} modules, but the motherboard only has {slots} RAM slots.",
    "issue.singleChannel": "Only one RAM module: the memory runs in single channel, with half the bandwidth.",
    "issue.lowRam": "Only {gb} GB of RAM: fine for an office PC, too little for modern games.",
    "issue.noGraphics": "No graphics card, and this processor has no integrated graphics: there is no picture.",
    "issue.noVideoOut": "The processor has integrated graphics, but the I/O panel has no video output. Plug in a graphics card or use other I/O.",
    "issue.vgaLimit": "Your monitor is connected over VGA (analogue): the picture is limited to 1080p and slightly blurry.",
    "issue.vramFull": "The reference game needs about {need} GB of video memory, the GPU has {have} GB. Textures spill into system RAM: stutters.",
    "issue.pcieNoSlot": "This motherboard has {slots} free PCIe slot(s): there is no room for this card.",
    "issue.noIo": "No I/O panel: keyboard, mouse and monitor have nothing to plug into.",
    "issue.noKeyboard": "Keyboard not found. Press F1 to continue. (A classic BIOS message!)",
    "issue.noMouse": "No mouse: everything has to be done with the keyboard.",
    "issue.noMonitor": "No monitor: the PC runs, but you cannot see anything.",
    "issue.noStorage": "No SSD or hard drive: \"No bootable device found\".",
    "issue.sataPorts": "The drives need {need} SATA ports, the motherboard has {have}.",
    "issue.legacyNvme": "Old BIOS firmware cannot boot from an NVMe SSD. Use UEFI firmware.",
    "issue.legacyNvmeHdd": "Old BIOS firmware cannot boot from the NVMe SSD, so the PC starts from the slow hard drive instead.",
    "issue.hddBoot": "The operating system is on a spinning hard drive: starting and loading take a long time.",
  },

  nl: {
    "drawer.title": "Onderdelen",
    "drawer.hint": "Sleep een onderdeel naar het passende slot, of gebruik Installeren.",
    "drawer.dropHint": "Laat hier los om te verwijderen",
    "part.install": "Installeren",
    "part.replace": "Vervangen",
    "part.installed": "Geïnstalleerd",
    "part.remove": "Verwijderen",
    "part.price": "Prijs",
    "part.free": "inbegrepen",

    "case.title": "Jouw computer",
    "case.desk": "Bureau",
    "slot.empty": "Leeg",
    "slot.drop": "Sleep {name} hierheen",
    "slot.unavailable": "Dit moederbord heeft hier geen slot",

    "inspector.title": "Inspector",
    "inspector.empty": "Klik op een onderdeel of een slot om te zien wat het doet en wat de specificaties betekenen.",
    "inspector.category": "Wat doet het?",
    "inspector.specs": "Specificaties",
    "inspector.installedIn": "Zit in jouw computer.",
    "inspector.notInstalled": "Niet geïnstalleerd.",
    "inspector.tapHint": "Tip: tik op een opgelicht slot om dit onderdeel te installeren.",
    "inspector.rotate": "Sleep of gebruik de pijltjestoetsen om te draaien",
    "inspector.model": "3D-model van {name}",
    "inspector.example": "Het model toont een voorbeeldonderdeel.",

    "report.title": "Resultaten",
    "report.power": "Aanzetten",
    "report.booting": "Opstarten…",
    "report.issues": "Problemen en waarschuwingen",
    "report.noIssues": "Geen problemen gevonden.",
    "report.metrics": "Prestaties",
    "report.empty": "—",

    "presets.title": "Begin met",
    "presets.reset": "Lege kast",

    "panels.title": "Verdieping",
    "panels.unavailable": "Nog niet beschikbaar voor deze computer.",

    "level.error": "Fout",
    "level.warn": "Waarschuwing",
    "level.info": "Let op",

    "boot.start": "Aan-knop ingedrukt…",
    "boot.ok": "OK",
    "boot.warn": "LET OP",
    "boot.fail": "FOUT",
    "boot.halted": "Systeem gestopt. Los de fout hierboven op en druk opnieuw op Aanzetten.",
    "boot.done": "Besturingssysteem geladen in {seconds} s. Klaar!",
    "stage.power": "Voeding",
    "stage.board": "Moederbord",
    "stage.firmware": "Firmware (POST)",
    "stage.cpu": "Processor",
    "stage.cooling": "Koeling",
    "stage.memory": "Geheugentest",
    "stage.graphics": "Beeld",
    "stage.expansion": "Uitbreidingskaarten",
    "stage.input": "Invoerapparaten",
    "stage.storage": "Opstartschijf",

    "issue.noMotherboard": "Geen moederbord: de andere onderdelen kunnen nergens op aangesloten worden.",
    "issue.noPsu": "Geen voeding: er gebeurt niets als je op de aan-knop drukt.",
    "issue.psuOverload": "De onderdelen hebben ongeveer {draw} W nodig, maar de voeding levert maar {cap} W. De computer valt uit onder belasting.",
    "issue.psuTight": "De voeding draait op {load}% bij volle belasting. Het werkt, maar hij wordt luid en heet. Mik op 50–80%.",
    "issue.psuOversized": "De voeding draait maar op {load}% onder belasting. Groter is niet schadelijk, wel duurder dan nodig.",
    "issue.noBios": "Geen firmware: het moederbord weet niet hoe het de processor moet starten.",
    "issue.noCpu": "Geen processor: er kan niets draaien.",
    "issue.socket": "De processor heeft socket {need} nodig, maar het moederbord heeft socket {have}. Hij past niet.",
    "issue.biosTooOld": "Deze firmware kent de nieuwere processor nog niet. Update eerst de BIOS/UEFI.",
    "issue.noCooler": "Geen processorkoeler: de processor oververhit en schakelt binnen een paar seconden uit.",
    "issue.throttle": "De koeler kan ongeveer {rated} W aan, de processor maakt {tdp} W. Hij wordt {temp} °C en remt zichzelf af (thermal throttling).",
    "issue.passiveHot": "Passieve koeling heeft geen ventilator: stil, maar alleen geschikt voor zuinige processors.",
    "issue.noRam": "Geen RAM: de geheugentest mislukt en de computer piept.",
    "issue.ramType": "Het RAM is {have}, maar het moederbord heeft {need} nodig. De inkeping zit op een andere plek, dus het past niet.",
    "issue.ramSlots": "De set heeft {modules} modules, maar het moederbord heeft maar {slots} RAM-slots.",
    "issue.singleChannel": "Maar één RAM-module: het geheugen werkt in single channel, met de helft van de bandbreedte.",
    "issue.lowRam": "Maar {gb} GB RAM: prima voor een kantoorcomputer, te weinig voor moderne games.",
    "issue.noGraphics": "Geen videokaart, en deze processor heeft geen ingebouwde graphics: er is geen beeld.",
    "issue.noVideoOut": "De processor heeft ingebouwde graphics, maar het I/O-paneel heeft geen video-uitgang. Plaats een videokaart of gebruik ander I/O.",
    "issue.vgaLimit": "Je monitor is via VGA (analoog) aangesloten: het beeld is maximaal 1080p en een beetje wazig.",
    "issue.vramFull": "De referentiegame heeft ongeveer {need} GB videogeheugen nodig, de GPU heeft {have} GB. Textures lopen over naar het werkgeheugen: haperingen.",
    "issue.pcieNoSlot": "Dit moederbord heeft {slots} vrij(e) PCIe-slot(s): er is geen plek voor deze kaart.",
    "issue.noIo": "Geen I/O-paneel: toetsenbord, muis en monitor kunnen nergens in.",
    "issue.noKeyboard": "Keyboard not found. Press F1 to continue. (Een klassieke BIOS-melding!)",
    "issue.noMouse": "Geen muis: alles moet met het toetsenbord.",
    "issue.noMonitor": "Geen monitor: de computer draait, maar je ziet niets.",
    "issue.noStorage": "Geen SSD of harde schijf: \"No bootable device found\".",
    "issue.sataPorts": "De schijven hebben {need} SATA-poorten nodig, het moederbord heeft er {have}.",
    "issue.legacyNvme": "Oude BIOS-firmware kan niet opstarten vanaf een NVMe-SSD. Gebruik UEFI-firmware.",
    "issue.legacyNvmeHdd": "Oude BIOS-firmware kan niet opstarten vanaf de NVMe-SSD, dus de computer start vanaf de trage harde schijf.",
    "issue.hddBoot": "Het besturingssysteem staat op een draaiende harde schijf: opstarten en laden duren lang.",
  },
};
