/*
 * presets.js — ready-made builds for the "Start from" buttons.
 * Each build maps a slot id (data/slots.js) to a part id (data/components.js).
 * The "broken" build is a puzzle: students fix it until it boots.
 */
HW.PRESETS = [
  {
    id: "office",
    name: { en: "Office PC", nl: "Kantoorcomputer" },
    build: {
      motherboard: "mb-matx-am4", bios: "fw-uefi-factory", cpu: "cpu-am4-4c", cooler: "cool-stock",
      ram: "ram-ddr4-16", ssd: "ssd-nvme3", psu: "psu-300", io: "io-standard",
      monitor: "mon-1080-60", keyboard: "kb-membrane", mouse: "mouse-basic",
    },
  },
  {
    id: "gaming",
    name: { en: "Gaming PC", nl: "Gamecomputer" },
    build: {
      motherboard: "mb-atx-am5", bios: "fw-uefi-updated", cpu: "cpu-am5-6c", cooler: "cool-tower",
      ram: "ram-ddr5-32", gpu: "gpu-upper", ssd: "ssd-nvme4", hdd: "hdd-4tb", psu: "psu-650",
      io: "io-standard", pcie1: "pcie-wifi",
      monitor: "mon-1440-165", keyboard: "kb-mechanical", mouse: "mouse-gaming",
    },
  },
  {
    id: "workstation",
    name: { en: "AI / video workstation", nl: "AI- / videowerkstation" },
    build: {
      motherboard: "mb-atx-am5", bios: "fw-uefi-fast", cpu: "cpu-am5-16c", cooler: "cool-aio",
      ram: "ram-ddr5-128", gpu: "gpu-flagship", ssd: "ssd-nvme5", hdd: "hdd-18tb", psu: "psu-1200",
      io: "io-creator", pcie1: "pcie-10gbe", pcie2: "pcie-sound",
      monitor: "mon-4k-60", keyboard: "kb-mechanical", mouse: "mouse-office",
    },
  },
  {
    id: "broken",
    name: { en: "Broken PC (fix it!)", nl: "Kapotte computer (repareer hem!)" },
    build: {
      motherboard: "mb-matx-am4", bios: "fw-legacy", cpu: "cpu-am5-6c", cooler: "cool-passive",
      ram: "ram-ddr5-16", gpu: "gpu-high", ssd: "ssd-nvme4", psu: "psu-300",
      io: "io-basic", pcie1: "pcie-sound", pcie2: "pcie-wifi",
      monitor: "mon-4k-240", mouse: "mouse-basic",
    },
  },
];
