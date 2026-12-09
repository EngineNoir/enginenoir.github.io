/*
 * models.js — simple 3D models of every component, for the rotating view in the inspector.
 *
 * HW.MODELS[categoryId] is a function(part) that returns a list of shapes
 * (box / cylinder / sphere, see ui/viewer3d.js). It may look at the part's specs,
 * so a 3-fan graphics card looks different from a 1-fan one, a Mini-ITX board is
 * smaller than ATX, and so on. Sizes are in centimetres, y points up.
 *
 * The helpers below (box, cyl, fan…) keep the models short. To adjust a model,
 * change the numbers; the viewer scales every model to fit the view.
 */
(function () {
  /* colours */
  const C = {
    pcb: "#1f4a33", pcbDark: "#1b1d20", gold: "#c9a227", silver: "#b9bec4", alu: "#9aa1a9",
    copper: "#b8733a", black: "#141518", dark: "#2a2d32", grey: "#50555c", light: "#c9ccd0",
    plastic: "#3a3d42", usb3: "#2f6fd0", screen: "#2a4560",
  };

  const box = (w, h, d, x, y, z, color, rot) => ({ box: [w, h, d], at: [x, y, z], color, rot });
  const cyl = (r, len, axis, x, y, z, color, sides = 20) => ({ cylinder: [r, len], axis, at: [x, y, z], color, sides });
  const range = (n) => Array.from({ length: n }, (_, i) => i);

  /* A fan facing up: square frame, hub and tilted blades. */
  function fanUp(x, y, z, size, frame = C.dark) {
    const r = size / 2 - 0.4;
    const shapes = [box(size, 0.8, size, x, y, z, frame), cyl(r, 0.9, "y", x, y + 0.05, z, "#202226", 28), cyl(r * 0.3, 1.1, "y", x, y + 0.1, z, C.grey)];
    for (const i of range(7)) {
      const a = (i / 7) * Math.PI * 2;
      const deg = (a * 180) / Math.PI;
      shapes.push(box(r * 0.62, 0.12, r * 0.32, x + Math.cos(a) * r * 0.62, y + 0.5, z - Math.sin(a) * r * 0.62, "#3c4046", [18, deg, 0]));
    }
    return shapes;
  }

  /* A fan facing sideways (along x): frame and a round "blur" of blades. */
  const fanSide = (x, y, z, size) => [
    box(1.4, size, size, x, y, z, C.dark),
    cyl(size / 2 - 0.4, 1.5, "x", x, y, z, "#33363b", 28),
    cyl(size * 0.15, 1.7, "x", x, y, z, C.grey),
  ];

  HW.MODELS = {
    motherboard(part) {
      const size = { ATX: [30.5, 24.4], "Micro-ATX": [24.4, 24.4], "Mini-ITX": [17, 17] }[part.formFactor] || [30.5, 24.4];
      const [W, D] = size;
      const left = -W / 2, top = -D / 2;
      const sx = left + Math.min(10, W * 0.38), sz = top + 7;  // CPU socket position
      const shapes = [
        box(W, 0.16, D, 0, 0, 0, C.pcb),
        box(5, 0.5, 5, sx, 0.3, sz, C.silver),                    // CPU socket
        box(4, 0.55, 4, sx, 0.35, sz, "#6e747b"),
        box(1.6, 1.8, 6, sx - 4.3, 1, sz, C.dark),                 // VRM heatsinks
        box(7, 1.8, 1.6, sx, 1, sz - 4.3, C.dark),
        box(2, 2.6, Math.min(16, D - 4), left + 1.1, 1.4, top + Math.min(16, D - 4) / 2 + 1, "#6b7078"), // rear I/O
        box(1.6, 1.2, 5.2, W / 2 - 1.3, 0.7, top + 9, C.black),   // 24-pin power
        cyl(1, 0.3, "y", sx + 6, 0.25, top + D * 0.72, C.silver),   // CMOS battery
      ];
      for (const i of range(part.ramSlots)) shapes.push(box(0.6, 0.9, 13.3, sx + 5.5 + i * 0.95, 0.5, top + 8.2, C.black));
      const pcieZ = top + Math.max(15, D * 0.62);
      shapes.push(box(8.9, 1, 0.8, left + 7.5, 0.55, pcieZ, C.black));  // x16 for the graphics card
      for (const i of range(part.pcieSlots)) shapes.push(box(4, 1, 0.8, left + 5, 0.55, pcieZ + 3 * (i + 1), "#2b2e33"));
      for (const i of range(part.m2Slots)) shapes.push(box(8, 0.5, 2.4, left + 7.5 + (i % 2) * 9, 0.35, pcieZ - 2.6 + Math.floor(i / 2) * 9, "#30343a"));
      shapes.push(box(4, 0.8, 4, Math.min(W / 2 - 4, sx + 10), 0.5, Math.min(D / 2 - 3, pcieZ + 2), "#3a3f46")); // chipset
      for (const i of range(Math.ceil(part.sataPorts / 2))) shapes.push(box(1, 0.9, 0.7, W / 2 - 0.7, 0.55, D / 2 - 1.5 - i * 1.1, "#2a3a6e"));
      return shapes;
    },

    bios(part) {
      const shapes = [box(6, 0.15, 6, 0, 0, 0, C.pcb), cyl(1.1, 0.32, "y", 1.6, 0.25, 1.6, C.silver)];
      if (part.mode === "legacy") {
        // old style: a long chip in a socket with two rows of legs
        shapes.push(box(3.6, 0.4, 1.6, -0.8, 0.28, -1, "#d8cfb4"), box(3.2, 0.45, 1.2, -0.8, 0.6, -1, C.black));
      } else {
        // modern: a small square flash chip with legs on two sides
        shapes.push(box(1.4, 0.35, 1.2, -0.8, 0.27, -1, C.black));
        for (const i of range(4)) {
          shapes.push(box(0.12, 0.08, 0.35, -1.25 + i * 0.3, 0.12, -1.75, C.silver), box(0.12, 0.08, 0.35, -1.25 + i * 0.3, 0.12, -0.25, C.silver));
        }
      }
      return shapes;
    },

    cpu(part) {
      const [w, d] = part.socket === "LGA1700" ? [4.5, 3.75] : [4, 4];
      const shapes = [
        box(w, 0.15, d, 0, 0, 0, "#2f6a3e"),
        box(w * 0.8, 0.35, d * 0.8, 0, 0.25, 0, C.silver),
        box(w * 0.6, 0.02, d * 0.6, 0, 0.43, 0, "#cfd3d8"),
      ];
      // AM4 has pins under the CPU (PGA); AM5 and LGA have flat contact pads, the pins are in the socket
      if (part.socket === "AM4") shapes.push(box(w * 0.9, 0.3, d * 0.9, 0, -0.23, 0, C.gold));
      else shapes.push(box(w * 0.9, 0.03, d * 0.9, 0, -0.09, 0, C.gold));
      return shapes;
    },

    cooler(part) {
      const id = part.id;
      if (part.coolerType === "passive") {
        const shapes = [box(7, 0.6, 7, 0, 0, 0, C.copper)];
        for (const i of range(14)) shapes.push(box(0.15, 7, 7, -3.4 + i * 0.52, 3.8, 0, C.alu));
        return shapes;
      }
      if (id === "cool-stock") {
        return [cyl(4.6, 3, "y", 0, 1.5, 0, C.alu, 24), ...fanUp(0, 3.4, 0, 9.4)];
      }
      if (part.coolerType === "air") {
        const shapes = [box(4, 0.6, 4, 0, 0, 0, C.copper)];
        for (const x of [-1.2, -0.4, 0.4, 1.2]) shapes.push(cyl(0.3, 15, "y", x, 7.5, 0, C.copper, 10));
        for (const i of range(28)) shapes.push(box(12, 0.1, 5.5, 0, 3 + i * 0.42, 0, C.alu));
        return shapes.concat(fanSide(-6.8, 8.7, 0, 12));
      }
      // water cooling: pump block on the CPU, tubes, radiator with fans
      const fans = id === "cool-loop" ? 3 : 2;
      const radW = fans * 12.2 + 2;
      const shapes = [
        cyl(3.4, 2.6, "y", 0, 1.3, 9, C.black, 24), cyl(2.6, 0.3, "y", 0, 2.7, 9, C.grey, 24),
        cyl(0.5, 10, "z", -1, 2, 3.5, C.black, 10), cyl(0.5, 10, "z", 1, 2, 3.5, C.black, 10),
        box(radW, 2.7, 12, 0, 1.35, -3.5, C.dark),
      ];
      for (const i of range(fans)) shapes.push(...fanUp(-radW / 2 + 7.1 + i * 12.2, 3.1, -3.5, 12));
      if (id === "cool-loop") shapes.push(cyl(2.6, 12, "y", radW / 2 + 4, 6, 6, "#3b6ea8"), cyl(2.8, 0.6, "y", radW / 2 + 4, 12.2, 6, C.black));
      return shapes;
    },

    ram(part) {
      const shapes = [];
      const bare = part.modules === 1; // the cheap single sticks have no heatspreader
      range(part.modules).forEach((i) => {
        const z = (i - (part.modules - 1) / 2) * 1.2;
        shapes.push(box(13.3, 3.1, 0.12, 0, 1.55, z, C.pcb), box(13, 0.3, 0.14, 0, 0.15, z, C.gold));
        if (bare) {
          for (const k of range(8)) shapes.push(box(1.1, 1, 0.16, -5.6 + k * 1.6, 1.8, z + 0.12, C.black));
        } else {
          const colour = part.ramType === "DDR5" ? "#2c3036" : "#3d2a2a";
          shapes.push(box(13.1, 2.6, 0.22, 0, 1.85, z + 0.17, colour), box(13.1, 2.6, 0.22, 0, 1.85, z - 0.17, colour), box(13.1, 0.3, 0.56, 0, 3.2, z, C.light));
        }
      });
      return shapes;
    },

    gpu(part) {
      const tier = [25, 55, 75, 100, 140].findIndex((p) => part.perf <= p);
      const L = [17, 24, 28, 30, 33][tier];
      const thick = [3.2, 3.8, 4.4, 6, 7][tier];
      const fans = [1, 2, 3, 3, 3][tier];
      const shapes = [
        box(L, 0.16, 11, 0, 0, 0, C.pcbDark),
        box(L, 0.3, 11, 0, -0.25, 0, "#3a3e45"),                     // backplate
        box(L, thick - 1, 12, 0, thick / 2, 0, C.dark),               // shroud + heatsink
        box(0.15, thick + 0.6, 12.4, -L / 2 - 0.1, thick / 2 - 0.2, 0, C.silver), // bracket
        box(8.9, 0.16, 0.9, -L / 2 + 6.5, 0, 6, C.gold),               // PCIe connector
        box(2.2, 1, 1.3, L / 2 - 4, thick - 0.2, 5.4, C.black),      // power connector
      ];
      for (const i of range(3)) shapes.push(box(0.4, 0.6, 1.4, -L / 2 - 0.35, 1 + i * 0.9, -3 + i * 1.8, C.black)); // outputs
      const step = L / fans;
      for (const i of range(fans)) shapes.push(...fanUp(-L / 2 + step * (i + 0.5), thick, 0, Math.min(step - 0.6, 10)));
      return shapes;
    },

    psu(part) {
      const label = { "80 PLUS Gold": C.gold, "80 PLUS Platinum": C.light, "80 PLUS Bronze": "#a0673a" }[part.rating] || C.grey;
      const size = part.capacityW >= 1000 ? 17 : 15;
      const shapes = [box(size, 8.6, 14, 0, 0, 0, "#1d1f22"), box(5, 3, 0.1, 0, 0, 7.02, label), ...fanUp(0, 4.3, 0, 12, "#1d1f22")];
      if (part.modular) for (const i of range(4)) shapes.push(box(2, 1, 0.3, -size / 2 + 2.5 + i * 3, -2, -7.1, C.black));
      else shapes.push(cyl(1.3, 7, "z", -size / 4, -1.5, -10.5, C.black, 12));
      return shapes;
    },

    ssd(part) {
      if (part.interface === "sata") {
        return [box(10, 0.7, 7, 0, 0, 0, "#9aa0a6"), box(7, 0.02, 4.5, 0, 0.36, 0, "#2b2e33"), box(0.4, 0.5, 2.6, 5.1, 0, 0, C.black)];
      }
      const shapes = [
        box(8, 0.1, 2.2, 0, 0, 0, C.pcbDark), box(0.7, 0.1, 1.9, -4.2, 0, 0, C.gold),
        box(1.2, 0.2, 1.2, -2.4, 0.15, 0, C.black), box(1.8, 0.2, 1.5, 0, 0.15, 0, C.black), box(1.8, 0.2, 1.5, 2.3, 0.15, 0, C.black),
      ];
      if (part.interface === "nvme5") for (const i of range(9)) shapes.push(box(7.6, 1.4, 0.12, 0, 1, -1 + i * 0.25, C.alu));
      return shapes;
    },

    hdd(part) {
      // shown opened, as in a classroom demo: base, platters, read/write arm
      const platters = part.capacityGB >= 10000 ? 4 : part.capacityGB >= 4000 ? 2 : 1;
      const shapes = [
        box(14.7, 0.4, 10.2, 0, 0, 0, C.alu), box(14.7, 0.2, 10.2, 0, -0.3, 0, C.pcb),
        box(14.7, 2.4, 0.3, 0, 1.2, 5, C.alu), box(14.7, 2.4, 0.3, 0, 1.2, -5, C.alu),
        box(0.3, 2.4, 10.2, 7.2, 1.2, 0, C.alu), box(0.3, 2.4, 10.2, -7.2, 1.2, 0, C.alu),
      ];
      for (const i of range(platters)) shapes.push(cyl(4.7, 0.12, "y", -2.4, 0.5 + i * 0.45, 0, "#dfe3e8", 40));
      const topY = 0.5 + (platters - 1) * 0.45;
      shapes.push(
        cyl(1.1, topY + 0.6, "y", -2.4, topY / 2 + 0.4, 0, C.silver),        // spindle motor
        cyl(0.8, topY + 0.8, "y", 4.6, topY / 2 + 0.5, 3, C.grey),          // arm pivot
        box(6.4, 0.12, 0.7, 1.7, topY + 0.2, 1.4, C.silver, [0, 35, 0]),     // arm reaching over the platter
        box(2.6, 0.8, 2.6, 5.4, 0.6, 3.4, C.dark),                           // voice coil magnet
      );
      return shapes;
    },

    io(part) {
      const shapes = [box(16, 4.4, 0.15, 0, 0, 0, C.silver)];
      const usb = (x, y, colour) => shapes.push(box(1.3, 0.55, 0.5, x, y, 0.2, colour));
      const usbColour = part.id === "io-basic" ? C.black : C.usb3;
      for (const i of range(2)) { usb(-6.5, 0.9 - i * 0.9, usbColour); usb(-4.7, 0.9 - i * 0.9, usbColour); }
      shapes.push(box(1.6, 1.4, 0.6, -2.4, 0.6, 0.25, C.light));                        // Ethernet
      if (part.videoOut === "vga") shapes.push(box(3, 1.1, 0.5, 1.2, 0.8, 0.2, "#3b5bb5"));
      else shapes.push(box(1.5, 0.6, 0.45, 0.4, 1.1, 0.2, C.black), box(1.6, 0.6, 0.45, 0.4, 0.1, 0.2, C.black));
      if (part.id !== "io-basic") shapes.push(box(0.9, 0.35, 0.4, 2.4, 1.1, 0.2, C.black));   // USB-C
      if (part.id === "io-creator") { usb(2.8, 0, C.usb3); usb(2.8, -0.9, C.usb3); shapes.push(box(0.9, 0.35, 0.4, 2.4, 0.5, 0.2, C.black)); }
      ["#7fb069", "#e6a3a0", "#5b8bd0"].forEach((c, i) => shapes.push(cyl(0.38, 0.5, "z", 5.6, 1.2 - i * 1, 0.2, c, 14)));
      return shapes;
    },

    pcie(part) {
      const shapes = [
        box(14, 0.16, 7, 0, 0, 0, C.pcb), box(3, 0.16, 0.9, -3, 0, 3.9, C.gold),
        box(0.15, 1.6, 8, -7.1, 0.6, -0.5, C.silver),
      ];
      if (part.cardType === "sound") {
        shapes.push(box(7, 0.8, 4.5, 2, 0.5, -0.5, C.black), box(7, 0.05, 0.3, 2, 0.92, -0.5, "#c0392b"));
        for (const i of range(4)) shapes.push(cyl(0.35, 0.9, "y", -3.5 + i * 0.9, 0.5, 2.2, i % 2 ? C.gold : C.black, 12));
        for (const i of range(3)) shapes.push(cyl(0.35, 0.6, "x", -7.4, 0.6, -2.5 + i * 1.5, ["#7fb069", "#e6a3a0", "#5b8bd0"][i], 12));
      } else if (part.cardType === "network") {
        for (const i of range(8)) shapes.push(box(4, 1.4, 0.12, 1, 0.8, -1.5 + i * 0.4, C.alu));
        shapes.push(box(0.6, 1.4, 1.6, -7.4, 0.8, -2.2, C.light), box(0.6, 1.4, 1.6, -7.4, 0.8, 0.2, C.light));
      } else if (part.cardType === "wifi") {
        shapes.push(box(2.2, 0.3, 3, 0, 0.2, 0, C.silver));
        for (const z of [-2.5, 1.5]) shapes.push(cyl(0.5, 1, "x", -7.7, 0.9, z, C.gold, 12), cyl(0.35, 9, "y", -8.4, 5.3, z, C.black, 12));
      } else {
        shapes.push(box(1.4, 0.3, 1.4, 1, 0.2, 0, C.black));
        for (const i of range(4)) shapes.push(box(0.5, 0.6, 1.3, -7.4, 0.7, -3 + i * 1.6, C.usb3));
      }
      return shapes;
    },

    monitor(part) {
      const inches = parseInt(HW.L(part.name), 10) || 24;
      const W = inches * 2.21, H = inches * 1.245;   // 16:9 panel from its diagonal
      const oled = part.panel === "OLED";
      return [
        box(W, H, oled ? 0.6 : 1.8, 0, H / 2 + 12, 0, "#1a1b1e"),
        box(W - 1, H - 1, 0.05, 0, H / 2 + 12, oled ? 0.32 : 0.92, oled ? "#1c2026" : C.screen),
        box(5, 16, 2, 0, 9, -2, C.plastic),
        box(24, 1, 17, 0, 0.5, -3, C.plastic),
      ];
    },

    keyboard(part) {
      const mech = part.id === "kb-mechanical";
      const keyH = mech ? 1 : 0.4;
      const baseH = part.connection === "bluetooth" ? 1.2 : 2.4;
      const keyColour = part.id === "kb-membrane" ? "#2b2d31" : "#1b1c1f";
      const shapes = [box(44, baseH, 14, 0, baseH / 2, 0, mech ? "#3a3d42" : C.plastic)];
      for (const row of range(5)) {
        const z = -5 + row * 2.4;
        if (row === 4) {
          shapes.push(box(11.5, keyH, 1.9, -1, baseH + keyH / 2, z, keyColour));
          for (const x of [-15, -11.5, 8.5, 12, 18.5]) shapes.push(box(1.9, keyH, 1.9, x, baseH + keyH / 2, z, keyColour));
          continue;
        }
        for (const col of range(14)) {
          const x = -19.8 + col * 2.4 + (row % 2) * 0.6;
          if (x > 19.8) continue;
          shapes.push(box(1.9, keyH, 1.9, x, baseH + keyH / 2, z, keyColour));
        }
      }
      return shapes;
    },

    mouse(part) {
      const shapes = [
        { sphere: [3, 1.9, 5.8], at: [0, 1.5, 0], color: part.id === "mouse-gaming" ? "#1f2024" : C.plastic },
        box(5.4, 0.3, 9.6, 0, 0.15, 0, "#1a1b1e"),
        cyl(0.55, 0.6, "x", 0, 3.3, -2.6, C.grey, 16),
        box(0.12, 0.3, 4, 0, 3.15, -3.2, "#101114"),
      ];
      if (part.id === "mouse-gaming") shapes.push(box(0.4, 0.5, 1.2, -2.95, 1.9, -0.6, C.grey), box(0.4, 0.5, 1.2, -2.95, 1.9, 0.9, C.grey));
      if (part.connection === "wired") shapes.push(cyl(0.25, 8, "z", 0, 1, -9.5, C.black, 8));
      return shapes;
    },
  };

  /* The model for a part, or for a typical part of the category (for empty slots). */
  HW.modelFor = function (partOrCategory) {
    const part = typeof partOrCategory === "string" ? HW.partsIn(partOrCategory)[0] : partOrCategory;
    const make = HW.MODELS[part.category];
    return make ? make(part) : [];
  };
})();
