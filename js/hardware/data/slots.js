/*
 * slots.js — the places in the build where parts can go.
 *
 *   id        unique name; also used in css/hardware/simulator.css to place the slot
 *   category  which kind of part fits (see data/components.js)
 *   zone      "board" (on the motherboard), "case" (elsewhere in the case) or "desk" (externals)
 *   label     { en, nl } shown on the empty slot
 *   needs     optional function(motherboard) → false when this board does not have the slot
 *
 * Where each slot appears on screen is set in css/hardware/simulator.css ("Slot placement").
 */
HW.SLOTS = [
  { id: "motherboard", category: "motherboard", zone: "case", label: { en: "Motherboard", nl: "Moederbord" } },
  { id: "io", category: "io", zone: "board", label: { en: "I/O ports", nl: "I/O-poorten" } },
  { id: "cpu", category: "cpu", zone: "board", label: { en: "CPU socket", nl: "CPU-socket" } },
  { id: "cooler", category: "cooler", zone: "board", label: { en: "CPU cooler", nl: "CPU-koeler" } },
  { id: "ram", category: "ram", zone: "board", label: { en: "RAM slots", nl: "RAM-slots" } },
  { id: "bios", category: "bios", zone: "board", label: { en: "Firmware chip", nl: "Firmwarechip" } },
  { id: "ssd", category: "ssd", zone: "board", label: { en: "M.2 / SATA SSD", nl: "M.2 / SATA-SSD" } },
  { id: "gpu", category: "gpu", zone: "board", label: { en: "PCIe x16 (graphics)", nl: "PCIe x16 (graphics)" } },
  { id: "pcie1", category: "pcie", zone: "board", label: { en: "PCIe slot 1", nl: "PCIe-slot 1" }, needs: (mb) => mb.pcieSlots >= 1 },
  { id: "pcie2", category: "pcie", zone: "board", label: { en: "PCIe slot 2", nl: "PCIe-slot 2" }, needs: (mb) => mb.pcieSlots >= 2 },
  { id: "hdd", category: "hdd", zone: "case", label: { en: "Drive bay", nl: "Schijfvak" } },
  { id: "psu", category: "psu", zone: "case", label: { en: "Power supply bay", nl: "Voedingsvak" } },
  { id: "monitor", category: "monitor", zone: "desk", label: { en: "Monitor", nl: "Monitor" } },
  { id: "keyboard", category: "keyboard", zone: "desk", label: { en: "Keyboard", nl: "Toetsenbord" } },
  { id: "mouse", category: "mouse", zone: "desk", label: { en: "Mouse", nl: "Muis" } },
];

HW.getSlot = (id) => HW.SLOTS.find((s) => s.id === id);
HW.slotsFor = (categoryId) => HW.SLOTS.filter((s) => s.category === categoryId);

/* Is this slot usable with the current motherboard? (No board yet → everything is open.) */
HW.slotAvailable = function (slot, build) {
  const mb = HW.getPart(build.motherboard);
  return !(slot.needs && mb && !slot.needs(mb));
};
