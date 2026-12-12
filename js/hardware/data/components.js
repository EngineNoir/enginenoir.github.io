/*
 * components.js — every kind of component and every part you can install.
 *
 * ── HW.CATEGORIES ─────────────────────────────────────────────────────────
 * One entry per kind of component:
 *   id           referenced by parts and by the slots in data/slots.js
 *   group        heading in the parts drawer: core | storage | expansion | externals
 *   name         { en, nl }
 *   description  { en, nl }  shown in the inspector: what the component does
 *   specs        which part fields the inspector shows, in this order:
 *                  key     the field name on the part
 *                  label   { en, nl }
 *                  unit    optional, written after the value
 *                  values  optional: translations for text values (e.g. "passive")
 *   cardSpecs    the 2–3 spec keys shown on the small part cards
 *
 * ── HW.PARTS ──────────────────────────────────────────────────────────────
 * One entry per part:
 *   id, category, name { en, nl }, note { en, nl } (optional), price (euro)
 *   + the spec fields of its category. The engine (engine/metrics.js) reads
 *   these fields; the comment above each category says which ones it uses.
 *   powerW is what a part draws under full load; the power supply has to deliver
 *   the total.
 *
 * To add a part: copy one in the same category, give it a unique id, change the
 * numbers. It appears in the drawer automatically.
 *
 * Prices are rough euro street prices from December 2026, when an AI-driven memory
 * shortage had made RAM about 4× and SSDs/HDDs about 2× as expensive as a year before.
 * RAM, graphics cards, SSDs and hard drives were updated then; other parts keep
 * their earlier example prices. Update them whenever the market changes.
 */

/* Spec value translations used by several categories */
const YES_NO = { true: { en: "yes", nl: "ja" }, false: { en: "no", nl: "nee" } };
const CONNECTION = {
  wired: { en: "wired (USB)", nl: "bedraad (USB)" },
  wireless: { en: "wireless (2.4 GHz)", nl: "draadloos (2,4 GHz)" },
  bluetooth: { en: "Bluetooth", nl: "Bluetooth" },
};

HW.GROUPS = [
  { id: "core", name: { en: "Core", nl: "Basis" } },
  { id: "storage", name: { en: "Storage", nl: "Opslag" } },
  { id: "expansion", name: { en: "Expansion", nl: "Uitbreiding" } },
  { id: "externals", name: { en: "Externals", nl: "Randapparatuur" } },
];

HW.CATEGORIES = [
  /* ---------------------------------------------------------------- */
  {
    id: "motherboard",
    group: "core",
    name: { en: "Motherboard", nl: "Moederbord" },
    description: {
      en: "The big circuit board that connects everything. Its socket decides which processors fit, its RAM slots decide which memory fits, and its PCIe, M.2 and SATA connectors decide how many cards and drives you can add. The form factor (ATX, Micro-ATX, Mini-ITX) is its size.",
      nl: "De grote printplaat die alles met elkaar verbindt. De socket bepaalt welke processors passen, de RAM-slots welk geheugen past, en de PCIe-, M.2- en SATA-aansluitingen hoeveel kaarten en schijven je kunt toevoegen. De vormfactor (ATX, Micro-ATX, Mini-ITX) is de grootte.",
    },
    specs: [
      { key: "formFactor", label: { en: "Form factor", nl: "Vormfactor" } },
      { key: "socket", label: { en: "CPU socket", nl: "CPU-socket" } },
      { key: "ramType", label: { en: "RAM type", nl: "RAM-type" } },
      { key: "ramSlots", label: { en: "RAM slots", nl: "RAM-slots" } },
      { key: "pcieSlots", label: { en: "Free PCIe slots (besides the GPU)", nl: "Vrije PCIe-slots (naast de GPU)" } },
      { key: "m2Slots", label: { en: "M.2 slots (NVMe)", nl: "M.2-slots (NVMe)" } },
      { key: "sataPorts", label: { en: "SATA ports", nl: "SATA-poorten" } },
      { key: "powerW", label: { en: "Power draw", nl: "Stroomverbruik" }, unit: "W" },
    ],
    cardSpecs: ["formFactor", "socket", "ramType"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "bios",
    group: "core",
    name: { en: "BIOS / UEFI firmware", nl: "BIOS / UEFI-firmware" },
    description: {
      en: "Small program stored in a chip on the motherboard. It runs first when you press the power button: it tests the hardware (POST, Power-On Self-Test), then looks for a drive with an operating system and hands over control [@uefi]. Old-style BIOS is replaced by UEFI, which starts faster, supports Secure Boot and can boot from NVMe SSDs [@uefi]. New processors often need a firmware update.",
      nl: "Klein programma in een chip op het moederbord. Het draait als eerste als je op de aan-knop drukt: het test de hardware (POST, Power-On Self-Test), zoekt een schijf met een besturingssysteem en geeft de controle door [@uefi]. De ouderwetse BIOS is vervangen door UEFI, dat sneller start, Secure Boot ondersteunt en kan opstarten vanaf NVMe-SSD's [@uefi]. Nieuwe processors hebben vaak een firmware-update nodig.",
    },
    specs: [
      { key: "firmware", label: { en: "Type", nl: "Type" } },
      { key: "version", label: { en: "Version", nl: "Versie" } },
      { key: "cpuSupport", label: { en: "Supports CPU generations up to", nl: "Ondersteunt CPU-generaties t/m" } },
      { key: "postSeconds", label: { en: "Self-test (POST) time", nl: "Zelftest (POST)-tijd" }, unit: "s" },
      { key: "nvmeBoot", label: { en: "Can boot from NVMe", nl: "Kan opstarten vanaf NVMe" }, values: YES_NO },
      { key: "secureBoot", label: { en: "Secure Boot", nl: "Secure Boot" }, values: YES_NO },
    ],
    cardSpecs: ["firmware", "version"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "cpu",
    group: "core",
    name: { en: "Processor (CPU)", nl: "Processor (CPU)" },
    description: {
      en: "The brain that runs every program. More cores means more tasks at the same time (good for video editing and compiling); a higher clock speed (GHz) and IPC (instructions per clock) make each single task faster (good for games) [@hennessy2019]. TDP is how much heat it makes, which the cooler must remove. Some CPUs have integrated graphics, so they can show a picture without a graphics card.",
      nl: "Het brein dat elk programma uitvoert. Meer cores betekent meer taken tegelijk (goed voor video bewerken en compileren); een hogere kloksnelheid (GHz) en IPC (instructies per kloktik) maken elke losse taak sneller (goed voor games) [@hennessy2019]. TDP is hoeveel warmte hij maakt, die de koeler moet afvoeren. Sommige CPU's hebben ingebouwde graphics, zodat ze beeld kunnen geven zonder videokaart.",
    },
    specs: [
      { key: "socket", label: { en: "Socket", nl: "Socket" } },
      { key: "cores", label: { en: "Cores", nl: "Cores" } },
      { key: "threads", label: { en: "Threads", nl: "Threads" } },
      { key: "baseGHz", label: { en: "Base clock", nl: "Basiskloksnelheid" }, unit: "GHz" },
      { key: "boostGHz", label: { en: "Boost clock", nl: "Boostkloksnelheid" }, unit: "GHz" },
      { key: "ipc", label: { en: "IPC (relative, higher = newer design)", nl: "IPC (relatief, hoger = nieuwer ontwerp)" } },
      { key: "powerW", label: { en: "TDP (heat / power)", nl: "TDP (warmte / stroom)" }, unit: "W" },
      { key: "cacheMB", label: { en: "L3 cache (fast memory on the chip)", nl: "L3-cache (snel geheugen op de chip)" }, unit: "MB" },
      { key: "igpu", label: { en: "Integrated graphics", nl: "Ingebouwde graphics" }, values: { 0: { en: "none", nl: "geen" } } },
      { key: "generation", label: { en: "Generation (firmware needed)", nl: "Generatie (benodigde firmware)" } },
    ],
    cardSpecs: ["cores", "boostGHz", "socket"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "cooler",
    group: "core",
    name: { en: "CPU cooling", nl: "CPU-koeling" },
    description: {
      en: "Moves heat away from the processor. Passive coolers are just a large metal heatsink: silent, but only for low-power chips. Active air coolers add a fan. Water cooling pumps liquid to a radiator with fans, which moves a lot of heat quietly. If the cooler can't keep up, the CPU slows itself down to protect itself (thermal throttling) [@intelsdm].",
      nl: "Voert warmte af van de processor. Passieve koelers zijn alleen een groot metalen koelblok: stil, maar alleen voor zuinige chips. Actieve luchtkoelers hebben een ventilator. Waterkoeling pompt vloeistof naar een radiator met ventilatoren en voert veel warmte stil af. Als de koeler het niet bijhoudt, remt de CPU zichzelf af om zichzelf te beschermen (thermal throttling) [@intelsdm].",
    },
    specs: [
      {
        key: "coolerType",
        label: { en: "Type", nl: "Type" },
        values: {
          passive: { en: "passive (no fan)", nl: "passief (geen ventilator)" },
          air: { en: "active air (fan)", nl: "actief, lucht (ventilator)" },
          water: { en: "water cooling", nl: "waterkoeling" },
        },
      },
      { key: "ratedW", label: { en: "Handles up to", nl: "Kan aan tot" }, unit: "W" },
      { key: "noiseDb", label: { en: "Noise", nl: "Geluid" }, unit: "dB" },
      { key: "powerW", label: { en: "Power draw (fans/pump)", nl: "Stroomverbruik (ventilatoren/pomp)" }, unit: "W" },
    ],
    cardSpecs: ["coolerType", "ratedW", "noiseDb"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "ram",
    group: "core",
    name: { en: "Memory (RAM)", nl: "Werkgeheugen (RAM)" },
    description: {
      en: "Fast, temporary workspace for running programs. It is emptied when the power goes off. More GB means more programs and browser tabs open without slowing down. Speed (MT/s) and channels decide how fast the CPU can read it: two modules work in dual channel, which doubles the bandwidth [@hennessy2019]. DDR4 and DDR5 do not fit in each other's slots [@jedecddr5].",
      nl: "Snelle, tijdelijke werkruimte voor programma's die draaien. Het wordt leeggemaakt als de stroom uitgaat. Meer GB betekent meer programma's en tabbladen open zonder dat het traag wordt. Snelheid (MT/s) en kanalen bepalen hoe snel de CPU het kan lezen: twee modules werken in dual channel, wat de bandbreedte verdubbelt [@hennessy2019]. DDR4 en DDR5 passen niet in elkaars slots [@jedecddr5].",
    },
    specs: [
      { key: "ramType", label: { en: "Type", nl: "Type" } },
      { key: "capacityGB", label: { en: "Capacity", nl: "Capaciteit" }, unit: "GB" },
      { key: "modules", label: { en: "Modules", nl: "Modules" } },
      { key: "speedMT", label: { en: "Speed", nl: "Snelheid" }, unit: "MT/s" },
      { key: "casLatency", label: { en: "CAS latency (lower = quicker response)", nl: "CAS-latency (lager = snellere reactie)" } },
      { key: "powerW", label: { en: "Power draw", nl: "Stroomverbruik" }, unit: "W" },
    ],
    cardSpecs: ["capacityGB", "ramType", "speedMT"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "gpu",
    group: "core",
    name: { en: "Graphics card (GPU)", nl: "Videokaart (GPU)" },
    description: {
      en: "A processor with thousands of small cores that all do the same calculation at once: perfect for drawing millions of pixels, but also for video editing and AI [@cuda; @hennessy2019]. It has its own fast memory, VRAM, for textures, 3D models and AI models. When VRAM runs out, data spills into the much slower system RAM. Open the VRAM deep dive below to see what fills it.",
      nl: "Een processor met duizenden kleine cores die allemaal tegelijk dezelfde berekening doen: perfect om miljoenen pixels te tekenen, maar ook voor video bewerken en AI [@cuda; @hennessy2019]. Hij heeft zijn eigen snelle geheugen, VRAM, voor textures, 3D-modellen en AI-modellen. Als het VRAM vol is, loopt data over naar het veel tragere werkgeheugen. Open de VRAM-verdieping hieronder om te zien wat erin zit.",
    },
    specs: [
      { key: "perf", label: { en: "Graphics performance (points)", nl: "Grafische prestaties (punten)" } },
      { key: "vramGB", label: { en: "VRAM", nl: "VRAM" }, unit: "GB" },
      { key: "vramType", label: { en: "VRAM type", nl: "VRAM-type" } },
      { key: "bandwidthGBs", label: { en: "Memory bandwidth", nl: "Geheugenbandbreedte" }, unit: "GB/s" },
      { key: "powerW", label: { en: "Power draw", nl: "Stroomverbruik" }, unit: "W" },
      { key: "noiseDb", label: { en: "Noise under load", nl: "Geluid onder belasting" }, unit: "dB" },
    ],
    cardSpecs: ["vramGB", "perf", "powerW"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "psu",
    group: "core",
    name: { en: "Power supply (PSU)", nl: "Voeding (PSU)" },
    description: {
      en: "Turns 230 V from the wall socket into the 12 V, 5 V and 3.3 V the parts use. Its wattage must cover everything at full load, with some headroom. Efficiency (80 PLUS Bronze, Gold, Platinum…) tells how much is lost as heat: a 90% efficient PSU takes 111 W from the wall to deliver 100 W [@plus80].",
      nl: "Zet 230 V uit het stopcontact om in de 12 V, 5 V en 3,3 V die de onderdelen gebruiken. Het vermogen moet alles bij volle belasting aankunnen, met wat marge. Efficiëntie (80 PLUS Bronze, Gold, Platinum…) zegt hoeveel als warmte verloren gaat: een voeding van 90% neemt 111 W uit het stopcontact om 100 W te leveren [@plus80].",
    },
    specs: [
      { key: "capacityW", label: { en: "Capacity", nl: "Vermogen" }, unit: "W" },
      { key: "rating", label: { en: "Efficiency rating", nl: "Efficiëntielabel" } },
      { key: "efficiency", label: { en: "Efficiency", nl: "Efficiëntie" }, unit: "%" },
      { key: "modular", label: { en: "Modular cables", nl: "Modulaire kabels" }, values: YES_NO },
      { key: "noiseDb", label: { en: "Noise", nl: "Geluid" }, unit: "dB" },
    ],
    cardSpecs: ["capacityW", "rating"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "ssd",
    group: "storage",
    name: { en: "SSD", nl: "SSD" },
    description: {
      en: "Stores files permanently on flash memory chips, with no moving parts. SATA SSDs use the same cable as hard drives and reach about 550 MB/s [@sataio]. NVMe SSDs plug straight into an M.2 slot and use PCIe lanes: 3,500 to 12,000 MB/s [@nvme; @pcisig]. The operating system on an SSD makes a PC start in seconds.",
      nl: "Slaat bestanden permanent op in flashgeheugenchips, zonder bewegende delen. SATA-SSD's gebruiken dezelfde kabel als harde schijven en halen ongeveer 550 MB/s [@sataio]. NVMe-SSD's gaan direct in een M.2-slot en gebruiken PCIe-lanes: 3.500 tot 12.000 MB/s [@nvme; @pcisig]. Met het besturingssysteem op een SSD start een computer in een paar seconden.",
    },
    specs: [
      {
        key: "interface",
        label: { en: "Interface", nl: "Aansluiting" },
        values: { sata: "SATA", nvme3: "NVMe PCIe 3.0", nvme4: "NVMe PCIe 4.0", nvme5: "NVMe PCIe 5.0" },
      },
      { key: "capacityGB", label: { en: "Capacity", nl: "Capaciteit" }, unit: "GB" },
      { key: "readMBs", label: { en: "Read speed", nl: "Leessnelheid" }, unit: "MB/s" },
      { key: "writeMBs", label: { en: "Write speed", nl: "Schrijfsnelheid" }, unit: "MB/s" },
      { key: "powerW", label: { en: "Power draw", nl: "Stroomverbruik" }, unit: "W" },
    ],
    cardSpecs: ["interface", "capacityGB", "readMBs"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "hdd",
    group: "storage",
    name: { en: "Hard drive (HDD)", nl: "Harde schijf (HDD)" },
    description: {
      en: "Stores files magnetically on spinning platters. A read/write head on an arm moves to the right track and waits for the data to spin past: that is the seek time [@ostepdisks]. Very cheap per terabyte, so great for photos, backups and video, but slow to start programs from. Files spread over the disk (fragmented) make it even slower.",
      nl: "Slaat bestanden magnetisch op draaiende platen op. Een lees-/schrijfkop op een arm beweegt naar het juiste spoor en wacht tot de data voorbij draait: dat is de zoektijd [@ostepdisks]. Heel goedkoop per terabyte, dus ideaal voor foto's, back-ups en video, maar traag om programma's vanaf te starten. Bestanden verspreid over de schijf (gefragmenteerd) maken het nog trager.",
    },
    specs: [
      { key: "capacityGB", label: { en: "Capacity", nl: "Capaciteit" }, unit: "GB" },
      { key: "rpm", label: { en: "Spindle speed", nl: "Toerental" }, unit: "rpm" },
      { key: "readMBs", label: { en: "Read speed", nl: "Leessnelheid" }, unit: "MB/s" },
      { key: "seekMs", label: { en: "Seek time", nl: "Zoektijd" }, unit: "ms" },
      { key: "noiseDb", label: { en: "Noise", nl: "Geluid" }, unit: "dB" },
      { key: "powerW", label: { en: "Power draw", nl: "Stroomverbruik" }, unit: "W" },
    ],
    cardSpecs: ["capacityGB", "rpm", "readMBs"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "io",
    group: "expansion",
    name: { en: "I/O ports", nl: "I/O-poorten" },
    description: {
      en: "The connectors on the back of the PC (I/O = input/output). USB is for keyboards, mice and drives; HDMI and DisplayPort carry the picture from integrated graphics; Ethernet is wired network; the audio jacks are for headphones and speakers. Newer USB versions and faster Ethernet move more data per second.",
      nl: "De aansluitingen aan de achterkant van de computer (I/O = input/output). USB is voor toetsenborden, muizen en schijven; HDMI en DisplayPort geven het beeld van de ingebouwde graphics door; Ethernet is bedraad netwerk; de audio-aansluitingen zijn voor koptelefoons en speakers. Nieuwere USB-versies en sneller Ethernet verplaatsen meer data per seconde.",
    },
    specs: [
      { key: "usb", label: { en: "USB", nl: "USB" } },
      {
        key: "videoOut",
        label: { en: "Video output (for integrated graphics)", nl: "Video-uitgang (voor ingebouwde graphics)" },
        values: { vga: "VGA (analogue)", hdmi: "HDMI + DisplayPort", usb4: "HDMI + DisplayPort + USB4" },
      },
      { key: "ethernetGbps", label: { en: "Ethernet", nl: "Ethernet" }, unit: "Gbit/s" },
      { key: "audioSnr", label: { en: "Audio quality (signal-to-noise)", nl: "Geluidskwaliteit (signaal-ruis)" }, unit: "dB" },
    ],
    cardSpecs: ["usb", "ethernetGbps"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "pcie",
    group: "expansion",
    name: { en: "PCIe expansion card", nl: "PCIe-uitbreidingskaart" },
    description: {
      en: "Cards that plug into a free PCIe slot to add something the motherboard does not have: a better sound card, faster networking, Wi-Fi or extra USB ports. Small motherboards have fewer free slots.",
      nl: "Kaarten die in een vrij PCIe-slot gaan om iets toe te voegen dat het moederbord niet heeft: een betere geluidskaart, sneller netwerk, wifi of extra USB-poorten. Kleine moederborden hebben minder vrije slots.",
    },
    specs: [
      {
        key: "cardType",
        label: { en: "Type", nl: "Type" },
        values: {
          sound: { en: "sound card", nl: "geluidskaart" },
          network: { en: "network card", nl: "netwerkkaart" },
          wifi: { en: "Wi-Fi card", nl: "wifikaart" },
          usb: { en: "USB card", nl: "USB-kaart" },
        },
      },
      { key: "audioSnr", label: { en: "Audio quality (signal-to-noise)", nl: "Geluidskwaliteit (signaal-ruis)" }, unit: "dB" },
      { key: "ethernetGbps", label: { en: "Ethernet", nl: "Ethernet" }, unit: "Gbit/s" },
      { key: "wifi", label: { en: "Wi-Fi", nl: "Wifi" } },
      { key: "extraUsb", label: { en: "Extra USB ports", nl: "Extra USB-poorten" } },
      { key: "powerW", label: { en: "Power draw", nl: "Stroomverbruik" }, unit: "W" },
    ],
    cardSpecs: ["cardType"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "monitor",
    group: "externals",
    name: { en: "Monitor", nl: "Monitor" },
    description: {
      en: "Shows the picture. Resolution is the number of pixels (more = sharper, but the GPU has to draw more). Refresh rate (Hz) is how many new pictures per second it can show: a 60 Hz screen can never show more than 60 FPS. Response time is how fast a pixel changes colour.",
      nl: "Laat het beeld zien. De resolutie is het aantal pixels (meer = scherper, maar de GPU moet meer tekenen). De verversingssnelheid (Hz) is hoeveel nieuwe beelden per seconde hij kan tonen: een scherm van 60 Hz kan nooit meer dan 60 FPS laten zien. De reactietijd is hoe snel een pixel van kleur verandert.",
    },
    specs: [
      { key: "resolution", label: { en: "Resolution", nl: "Resolutie" } },
      { key: "refreshHz", label: { en: "Refresh rate", nl: "Verversingssnelheid" }, unit: "Hz" },
      { key: "panel", label: { en: "Panel", nl: "Paneel" } },
      { key: "responseMs", label: { en: "Response time", nl: "Reactietijd" }, unit: "ms" },
    ],
    cardSpecs: ["resolution", "refreshHz"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "keyboard",
    group: "externals",
    name: { en: "Keyboard", nl: "Toetsenbord" },
    description: {
      en: "The main input device. Membrane keyboards are quiet and cheap; mechanical keyboards have a separate switch under every key, which feels precise and lasts longer. The polling rate is how often per second the PC asks the keyboard for key presses.",
      nl: "Het belangrijkste invoerapparaat. Membraantoetsenborden zijn stil en goedkoop; mechanische toetsenborden hebben een losse schakelaar onder elke toets, wat precies aanvoelt en langer meegaat. De polling rate is hoe vaak per seconde de computer het toetsenbord vraagt naar toetsaanslagen.",
    },
    specs: [
      { key: "switches", label: { en: "Switches", nl: "Schakelaars" } },
      { key: "connection", label: { en: "Connection", nl: "Verbinding" }, values: CONNECTION },
      { key: "pollingHz", label: { en: "Polling rate", nl: "Polling rate" }, unit: "Hz" },
    ],
    cardSpecs: ["switches", "connection"],
  },

  /* ---------------------------------------------------------------- */
  {
    id: "mouse",
    group: "externals",
    name: { en: "Mouse", nl: "Muis" },
    description: {
      en: "Moves the pointer. An optical sensor photographs the desk thousands of times per second to measure movement. DPI is how far the pointer moves per inch of movement. A higher polling rate means the PC hears about movement sooner, which lowers the delay between your hand and the screen.",
      nl: "Beweegt de aanwijzer. Een optische sensor fotografeert het bureau duizenden keren per seconde om beweging te meten. DPI is hoe ver de aanwijzer beweegt per inch beweging. Een hogere polling rate betekent dat de computer eerder hoort dat je beweegt, wat de vertraging tussen je hand en het scherm verkleint.",
    },
    specs: [
      { key: "dpi", label: { en: "Sensor resolution", nl: "Sensorresolutie" }, unit: "DPI" },
      { key: "pollingHz", label: { en: "Polling rate", nl: "Polling rate" }, unit: "Hz" },
      { key: "connection", label: { en: "Connection", nl: "Verbinding" }, values: CONNECTION },
    ],
    cardSpecs: ["dpi", "pollingHz"],
  },
];

/* ======================================================================== */

HW.PARTS = [
  /* Motherboards — engine uses: socket, ramType, ramSlots, pcieSlots, m2Slots, sataPorts, powerW */
  { id: "mb-matx-am4", category: "motherboard", name: { en: "Micro-ATX board, AM4", nl: "Micro-ATX-bord, AM4" },
    note: { en: "Older platform, cheap, still common in school PCs.", nl: "Ouder platform, goedkoop, nog veel in schoolcomputers." },
    formFactor: "Micro-ATX", socket: "AM4", ramType: "DDR4", ramSlots: 4, pcieSlots: 1, m2Slots: 1, sataPorts: 4, powerW: 8, price: 80 },
  { id: "mb-itx-am5", category: "motherboard", name: { en: "Mini-ITX board, AM5", nl: "Mini-ITX-bord, AM5" },
    note: { en: "Tiny board for small cases: only two RAM slots and no free PCIe slot.", nl: "Klein bord voor kleine kasten: maar twee RAM-slots en geen vrij PCIe-slot." },
    formFactor: "Mini-ITX", socket: "AM5", ramType: "DDR5", ramSlots: 2, pcieSlots: 0, m2Slots: 1, sataPorts: 2, powerW: 10, price: 190 },
  { id: "mb-atx-am5", category: "motherboard", name: { en: "ATX board, AM5", nl: "ATX-bord, AM5" },
    formFactor: "ATX", socket: "AM5", ramType: "DDR5", ramSlots: 4, pcieSlots: 2, m2Slots: 2, sataPorts: 4, powerW: 12, price: 220 },
  { id: "mb-atx-lga1700", category: "motherboard", name: { en: "ATX board, LGA1700", nl: "ATX-bord, LGA1700" },
    formFactor: "ATX", socket: "LGA1700", ramType: "DDR5", ramSlots: 4, pcieSlots: 2, m2Slots: 3, sataPorts: 6, powerW: 12, price: 200 },

  /* Firmware — engine uses: mode ("legacy" | "uefi"), cpuSupport, postSeconds, nvmeBoot */
  { id: "fw-legacy", category: "bios", name: { en: "Legacy BIOS", nl: "Legacy BIOS" },
    note: { en: "The old way of starting a PC, from the 1980s. Slow and cannot boot from NVMe.", nl: "De oude manier van opstarten, uit de jaren 80. Traag en kan niet opstarten vanaf NVMe." },
    mode: "legacy", firmware: "BIOS", version: "1.0 (CSM)", cpuSupport: 1, postSeconds: 14, nvmeBoot: false, secureBoot: false, price: 0 },
  { id: "fw-uefi-factory", category: "bios", name: { en: "UEFI, factory version", nl: "UEFI, fabrieksversie" },
    note: { en: "The version the board shipped with. Does not know the newest processors yet.", nl: "De versie waarmee het bord geleverd is. Kent de nieuwste processors nog niet." },
    mode: "uefi", firmware: "UEFI", version: "1.02", cpuSupport: 1, postSeconds: 8, nvmeBoot: true, secureBoot: true, price: 0 },
  { id: "fw-uefi-updated", category: "bios", name: { en: "UEFI, updated", nl: "UEFI, bijgewerkt" },
    note: { en: "Latest version: supports every processor and boots faster.", nl: "Nieuwste versie: ondersteunt elke processor en start sneller." },
    mode: "uefi", firmware: "UEFI", version: "3.40", cpuSupport: 2, postSeconds: 5, nvmeBoot: true, secureBoot: true, price: 0 },
  { id: "fw-uefi-fast", category: "bios", name: { en: "UEFI + Fast Boot", nl: "UEFI + Fast Boot" },
    note: { en: "Skips most tests when nothing changed since the last start.", nl: "Slaat de meeste tests over als er sinds de vorige start niets veranderd is." },
    mode: "uefi", firmware: "UEFI", version: "3.40 (Fast Boot)", cpuSupport: 2, postSeconds: 2, nvmeBoot: true, secureBoot: true, price: 0 },

  /* Processors — engine uses: socket, cores, threads, boostGHz, ipc, powerW, igpu (graphics points, 0 = none), generation.
     cacheMB (L3 cache) is used by the memory-hierarchy deep dive. */
  { id: "cpu-am4-4c", category: "cpu", name: { en: "4-core with graphics (AM4)", nl: "4-core met graphics (AM4)" },
    note: { en: "Budget chip with integrated graphics: no graphics card needed for office work.", nl: "Budgetchip met ingebouwde graphics: geen videokaart nodig voor kantoorwerk." },
    socket: "AM4", cores: 4, threads: 8, baseGHz: 3.7, boostGHz: 4.2, ipc: 1.0, powerW: 65, igpu: 8, cacheMB: 8, generation: 1, price: 90 },
  { id: "cpu-am4-8c", category: "cpu", name: { en: "8-core (AM4)", nl: "8-core (AM4)" },
    socket: "AM4", cores: 8, threads: 16, baseGHz: 3.4, boostGHz: 4.6, ipc: 1.1, powerW: 105, igpu: 0, cacheMB: 32, generation: 1, price: 170 },
  { id: "cpu-am5-6c", category: "cpu", name: { en: "6-core (AM5)", nl: "6-core (AM5)" },
    note: { en: "Newer generation: needs updated firmware.", nl: "Nieuwere generatie: heeft bijgewerkte firmware nodig." },
    socket: "AM5", cores: 6, threads: 12, baseGHz: 4.7, boostGHz: 5.3, ipc: 1.3, powerW: 105, igpu: 4, cacheMB: 32, generation: 2, price: 220 },
  { id: "cpu-am5-16c", category: "cpu", name: { en: "16-core flagship (AM5)", nl: "16-core topmodel (AM5)" },
    note: { en: "Huge multi-core power, and a lot of heat to remove.", nl: "Enorm veel multi-core-kracht, en veel warmte om af te voeren." },
    socket: "AM5", cores: 16, threads: 32, baseGHz: 4.5, boostGHz: 5.7, ipc: 1.35, powerW: 170, igpu: 4, cacheMB: 64, generation: 2, price: 600 },
  { id: "cpu-lga1700-14c", category: "cpu", name: { en: "14-core hybrid (LGA1700)", nl: "14-core hybride (LGA1700)" },
    note: { en: "6 fast performance cores + 8 efficient cores.", nl: "6 snelle performance-cores + 8 zuinige efficiency-cores." },
    socket: "LGA1700", cores: 14, threads: 20, baseGHz: 3.5, boostGHz: 5.1, ipc: 1.25, powerW: 125, igpu: 6, cacheMB: 24, generation: 1, price: 320 },

  /* Cooling — engine uses: coolerType, ratedW (the CPU power it keeps at about 85 °C), noiseDb, powerW.
     heatCapacityJK (joules needed to warm the CPU + cooler by 1 °C; bigger = heats up more slowly) is used by the thermals deep dive. */
  { id: "cool-passive", category: "cooler", name: { en: "Passive heatsink", nl: "Passief koelblok" },
    coolerType: "passive", ratedW: 65, heatCapacityJK: 45, noiseDb: 0, powerW: 0, price: 35 },
  { id: "cool-stock", category: "cooler", name: { en: "Stock air cooler", nl: "Standaard luchtkoeler" },
    note: { en: "The small cooler that comes in the box with many CPUs.", nl: "De kleine koeler die bij veel CPU's in de doos zit." },
    coolerType: "air", ratedW: 95, heatCapacityJK: 12, noiseDb: 38, powerW: 2, price: 15 },
  { id: "cool-tower", category: "cooler", name: { en: "Tower air cooler", nl: "Torenkoeler (lucht)" },
    coolerType: "air", ratedW: 180, heatCapacityJK: 45, noiseDb: 31, powerW: 3, price: 50 },
  { id: "cool-aio", category: "cooler", name: { en: "All-in-one water cooler, 240 mm", nl: "All-in-one waterkoeler, 240 mm" },
    note: { en: "Closed loop: pump, tubes and radiator come pre-filled.", nl: "Gesloten systeem: pomp, slangen en radiator komen voorgevuld." },
    coolerType: "water", ratedW: 250, heatCapacityJK: 120, noiseDb: 29, powerW: 8, price: 110 },
  { id: "cool-loop", category: "cooler", name: { en: "Custom water loop, 360 mm", nl: "Custom waterkoeling, 360 mm" },
    note: { en: "Self-built loop with a reservoir: best cooling, most work.", nl: "Zelfgebouwd circuit met reservoir: beste koeling, meeste werk." },
    coolerType: "water", ratedW: 400, heatCapacityJK: 350, noiseDb: 26, powerW: 15, price: 350 },

  /* Memory — engine uses: ramType, capacityGB, modules, speedMT */
  { id: "ram-ddr4-8", category: "ram", name: { en: "8 GB DDR4-2666 (1 × 8)", nl: "8 GB DDR4-2666 (1 × 8)" },
    ramType: "DDR4", capacityGB: 8, modules: 1, speedMT: 2666, casLatency: 19, powerW: 3, price: 75 },
  { id: "ram-ddr4-16", category: "ram", name: { en: "16 GB DDR4-3200 (2 × 8)", nl: "16 GB DDR4-3200 (2 × 8)" },
    ramType: "DDR4", capacityGB: 16, modules: 2, speedMT: 3200, casLatency: 16, powerW: 6, price: 150 },
  { id: "ram-ddr5-16", category: "ram", name: { en: "16 GB DDR5-4800 (1 × 16)", nl: "16 GB DDR5-4800 (1 × 16)" },
    ramType: "DDR5", capacityGB: 16, modules: 1, speedMT: 4800, casLatency: 40, powerW: 4, price: 210 },
  { id: "ram-ddr5-32", category: "ram", name: { en: "32 GB DDR5-6000 (2 × 16)", nl: "32 GB DDR5-6000 (2 × 16)" },
    ramType: "DDR5", capacityGB: 32, modules: 2, speedMT: 6000, casLatency: 30, powerW: 8, price: 480 },
  { id: "ram-ddr5-64", category: "ram", name: { en: "64 GB DDR5-6000 (2 × 32)", nl: "64 GB DDR5-6000 (2 × 32)" },
    ramType: "DDR5", capacityGB: 64, modules: 2, speedMT: 6000, casLatency: 30, powerW: 10, price: 920 },
  { id: "ram-ddr5-128", category: "ram", name: { en: "128 GB DDR5-5200 (4 × 32)", nl: "128 GB DDR5-5200 (4 × 32)" },
    note: { en: "Four modules: needs a board with four RAM slots.", nl: "Vier modules: heeft een bord met vier RAM-slots nodig." },
    ramType: "DDR5", capacityGB: 128, modules: 4, speedMT: 5200, casLatency: 40, powerW: 18, price: 1850 },

  /* Graphics cards — engine uses: perf (points), vramGB, bandwidthGBs, powerW, noiseDb */
  { id: "gpu-entry", category: "gpu", name: { en: "Entry graphics card, 4 GB", nl: "Instap-videokaart, 4 GB" },
    perf: 25, vramGB: 4, vramType: "GDDR6", bandwidthGBs: 128, powerW: 75, noiseDb: 30, price: 220 },
  { id: "gpu-mid", category: "gpu", name: { en: "Mid-range graphics card, 8 GB", nl: "Middenklasse-videokaart, 8 GB" },
    perf: 55, vramGB: 8, vramType: "GDDR6", bandwidthGBs: 288, powerW: 160, noiseDb: 33, price: 480 },
  { id: "gpu-upper", category: "gpu", name: { en: "Upper mid-range card, 12 GB", nl: "Hogere middenklasse, 12 GB" },
    perf: 75, vramGB: 12, vramType: "GDDR6X", bandwidthGBs: 504, powerW: 220, noiseDb: 35, price: 900 },
  { id: "gpu-high", category: "gpu", name: { en: "High-end graphics card, 16 GB", nl: "High-end videokaart, 16 GB" },
    perf: 100, vramGB: 16, vramType: "GDDR6X", bandwidthGBs: 736, powerW: 320, noiseDb: 37, price: 1450 },
  { id: "gpu-flagship", category: "gpu", name: { en: "Flagship graphics card, 24 GB", nl: "Topmodel-videokaart, 24 GB" },
    note: { en: "Popular for AI work because of the large, fast VRAM.", nl: "Populair voor AI-werk vanwege het grote, snelle VRAM." },
    perf: 140, vramGB: 24, vramType: "GDDR7", bandwidthGBs: 1008, powerW: 450, noiseDb: 39, price: 2500 },

  /* Power supplies — engine uses: capacityW, efficiency, noiseDb */
  { id: "psu-300", category: "psu", name: { en: "300 W, no rating", nl: "300 W, zonder label" },
    capacityW: 300, rating: "—", efficiency: 75, modular: false, noiseDb: 34, price: 25 },
  { id: "psu-450", category: "psu", name: { en: "450 W Bronze", nl: "450 W Bronze" },
    capacityW: 450, rating: "80 PLUS Bronze", efficiency: 85, modular: false, noiseDb: 30, price: 50 },
  { id: "psu-650", category: "psu", name: { en: "650 W Gold", nl: "650 W Gold" },
    capacityW: 650, rating: "80 PLUS Gold", efficiency: 90, modular: true, noiseDb: 25, price: 90 },
  { id: "psu-850", category: "psu", name: { en: "850 W Gold", nl: "850 W Gold" },
    capacityW: 850, rating: "80 PLUS Gold", efficiency: 90, modular: true, noiseDb: 26, price: 130 },
  { id: "psu-1200", category: "psu", name: { en: "1200 W Platinum", nl: "1200 W Platinum" },
    capacityW: 1200, rating: "80 PLUS Platinum", efficiency: 92, modular: true, noiseDb: 24, price: 250 },

  /* SSDs — engine uses: interface, capacityGB, readMBs, powerW */
  { id: "ssd-sata", category: "ssd", name: { en: "SATA SSD, 500 GB", nl: "SATA-SSD, 500 GB" },
    note: { en: "Uses a SATA port, like a hard drive.", nl: "Gebruikt een SATA-poort, net als een harde schijf." },
    interface: "sata", capacityGB: 500, readMBs: 550, writeMBs: 500, powerW: 3, price: 85 },
  { id: "ssd-nvme3", category: "ssd", name: { en: "NVMe SSD Gen 3, 1 TB", nl: "NVMe-SSD Gen 3, 1 TB" },
    interface: "nvme3", capacityGB: 1000, readMBs: 3500, writeMBs: 3000, powerW: 5, price: 130 },
  { id: "ssd-nvme4", category: "ssd", name: { en: "NVMe SSD Gen 4, 2 TB", nl: "NVMe-SSD Gen 4, 2 TB" },
    interface: "nvme4", capacityGB: 2000, readMBs: 7000, writeMBs: 6500, powerW: 7, price: 260 },
  { id: "ssd-nvme5", category: "ssd", name: { en: "NVMe SSD Gen 5, 2 TB", nl: "NVMe-SSD Gen 5, 2 TB" },
    note: { en: "Extremely fast, and gets hot enough to need its own heatsink.", nl: "Extreem snel, en wordt zo warm dat hij een eigen koelblok nodig heeft." },
    interface: "nvme5", capacityGB: 2000, readMBs: 12000, writeMBs: 11000, powerW: 10, price: 420 },

  /* Hard drives — engine uses: capacityGB, readMBs, seekMs, noiseDb, powerW */
  { id: "hdd-1tb", category: "hdd", name: { en: "1 TB, 5400 rpm", nl: "1 TB, 5400 rpm" },
    capacityGB: 1000, rpm: 5400, readMBs: 120, seekMs: 14, noiseDb: 24, powerW: 5, price: 80 },
  { id: "hdd-4tb", category: "hdd", name: { en: "4 TB, 7200 rpm", nl: "4 TB, 7200 rpm" },
    capacityGB: 4000, rpm: 7200, readMBs: 190, seekMs: 9, noiseDb: 28, powerW: 7, price: 190 },
  { id: "hdd-18tb", category: "hdd", name: { en: "18 TB, 7200 rpm (helium)", nl: "18 TB, 7200 rpm (helium)" },
    note: { en: "Filled with helium so the platters spin with less resistance.", nl: "Gevuld met helium, zodat de platen met minder weerstand draaien." },
    capacityGB: 18000, rpm: 7200, readMBs: 270, seekMs: 8, noiseDb: 32, powerW: 8, price: 450 },

  /* I/O panels — engine uses: videoOut, ethernetGbps, audioSnr */
  { id: "io-basic", category: "io", name: { en: "Basic I/O", nl: "Basis-I/O" },
    usb: "4 × USB 2.0", videoOut: "vga", ethernetGbps: 1, audioSnr: 90, price: 0 },
  { id: "io-standard", category: "io", name: { en: "Standard I/O", nl: "Standaard-I/O" },
    usb: "4 × USB 3.2 + 1 × USB-C", videoOut: "hdmi", ethernetGbps: 2.5, audioSnr: 100, price: 0 },
  { id: "io-creator", category: "io", name: { en: "Creator I/O", nl: "Creator-I/O" },
    usb: "6 × USB 3.2 + 2 × USB4 (40 Gbit/s)", videoOut: "usb4", ethernetGbps: 10, audioSnr: 108, price: 60 },

  /* PCIe cards — engine uses: cardType, audioSnr, ethernetGbps, wifi, powerW */
  { id: "pcie-sound", category: "pcie", name: { en: "Sound card", nl: "Geluidskaart" },
    note: { en: "Its own shielded audio chip: less hiss than the motherboard audio.", nl: "Een eigen afgeschermde audiochip: minder ruis dan het geluid van het moederbord." },
    cardType: "sound", audioSnr: 122, powerW: 5, price: 90 },
  { id: "pcie-10gbe", category: "pcie", name: { en: "10 Gbit network card", nl: "10 Gbit-netwerkkaart" },
    cardType: "network", ethernetGbps: 10, powerW: 8, price: 100 },
  { id: "pcie-wifi", category: "pcie", name: { en: "Wi-Fi 6E card", nl: "Wifi 6E-kaart" },
    cardType: "wifi", wifi: "Wi-Fi 6E", powerW: 4, price: 45 },
  { id: "pcie-usb", category: "pcie", name: { en: "USB 3.2 expansion card", nl: "USB 3.2-uitbreidingskaart" },
    cardType: "usb", extraUsb: "4 × USB 3.2", powerW: 6, price: 35 },

  /* Monitors — engine uses: width, height, refreshHz, responseMs */
  { id: "mon-1080-60", category: "monitor", name: { en: "24\" 1080p, 60 Hz", nl: "24\" 1080p, 60 Hz" },
    resolution: "1920 × 1080", width: 1920, height: 1080, refreshHz: 60, panel: "IPS", responseMs: 5, price: 100 },
  { id: "mon-1080-144", category: "monitor", name: { en: "24\" 1080p, 144 Hz", nl: "24\" 1080p, 144 Hz" },
    resolution: "1920 × 1080", width: 1920, height: 1080, refreshHz: 144, panel: "IPS", responseMs: 1, price: 150 },
  { id: "mon-1440-165", category: "monitor", name: { en: "27\" 1440p, 165 Hz", nl: "27\" 1440p, 165 Hz" },
    resolution: "2560 × 1440", width: 2560, height: 1440, refreshHz: 165, panel: "IPS", responseMs: 1, price: 280 },
  { id: "mon-4k-60", category: "monitor", name: { en: "27\" 4K, 60 Hz", nl: "27\" 4K, 60 Hz" },
    resolution: "3840 × 2160", width: 3840, height: 2160, refreshHz: 60, panel: "IPS", responseMs: 5, price: 300 },
  { id: "mon-4k-240", category: "monitor", name: { en: "32\" 4K OLED, 240 Hz", nl: "32\" 4K OLED, 240 Hz" },
    resolution: "3840 × 2160", width: 3840, height: 2160, refreshHz: 240, panel: "OLED", responseMs: 0.1, price: 1000 },

  /* Keyboards — engine uses: connection, pollingHz */
  { id: "kb-membrane", category: "keyboard", name: { en: "Membrane keyboard", nl: "Membraantoetsenbord" },
    switches: { en: "rubber membrane", nl: "rubber membraan" }, connection: "wired", pollingHz: 125, price: 15 },
  { id: "kb-mechanical", category: "keyboard", name: { en: "Mechanical keyboard", nl: "Mechanisch toetsenbord" },
    switches: { en: "mechanical", nl: "mechanisch" }, connection: "wired", pollingHz: 1000, price: 80 },
  { id: "kb-wireless", category: "keyboard", name: { en: "Wireless keyboard", nl: "Draadloos toetsenbord" },
    switches: { en: "scissor (laptop-style)", nl: "schaar (zoals een laptop)" }, connection: "bluetooth", pollingHz: 90, price: 50 },

  /* Mice — engine uses: connection, pollingHz */
  { id: "mouse-basic", category: "mouse", name: { en: "Basic optical mouse", nl: "Eenvoudige optische muis" },
    dpi: 1000, pollingHz: 125, connection: "wired", price: 10 },
  { id: "mouse-office", category: "mouse", name: { en: "Wireless office mouse", nl: "Draadloze kantoormuis" },
    dpi: 1600, pollingHz: 90, connection: "bluetooth", price: 30 },
  { id: "mouse-gaming", category: "mouse", name: { en: "Gaming mouse", nl: "Gamingmuis" },
    dpi: 26000, pollingHz: 1000, connection: "wireless", price: 90 },
];

/* Lookups used everywhere */
HW.getCategory = (id) => HW.CATEGORIES.find((c) => c.id === id);
HW.getPart = (id) => (id ? HW.PARTS.find((p) => p.id === id) : undefined);
HW.partsIn = (categoryId) => HW.PARTS.filter((p) => p.category === categoryId);
