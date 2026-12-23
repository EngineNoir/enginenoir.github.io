/*
 * figures.js: the schematics and drawings of "Electronics in depth", drawn as SVG.
 *
 *   { t: "figure", fig: "<name>", caption }   a block in a lesson; the names are at the bottom (FIGURES)
 *   Course.schematic                          the drawing kit, also used by labs.js
 *
 * The kit: part(kind, x, y, dir, label, value) draws a component with two legs that starts at (x, y)
 * and ends 80 units further, to the right (dir "h") or down (dir "v"). Kinds: res, cap, cpol, ind, bat,
 * diode, led, sw, motor. For bat and cpol the start is the plus side; a diode points from start to end.
 * Everything is a class (css/electronics/electronics.css), because the page allows no inline styles.
 */
window.Course = window.Course || {};

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, attrs, ...children) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) node.setAttribute(k, v);
    node.append(...children.flat(Infinity).filter((c) => c != null));
    return node;
  };
  const { T } = Course; // T(english, dutch)
  const local = (t) => (Course.lang === "nl" ? String(t).replace(/(\d)\.(\d)/g, "$1,$2") : t); // a decimal comma
  const path = (d, cls) => s("path", { d, class: cls || "el-line" });
  const wire = (...p) => path("M" + p.map((q) => q.join(" ")).join("L"));
  const text = (x, y, t, anchor, cls) => s("text", { x, y, "text-anchor": anchor || "middle", class: cls || "el-label" }, local(t));
  const dot = (x, y) => s("circle", { cx: x, cy: y, r: 3.5, class: "el-dot" });
  const arrow = (x, y, angle, cls) => s("path", { d: "M0 0L-9 -4.5L-9 4.5Z", transform: `translate(${x} ${y}) rotate(${angle})`, class: cls || "el-dot" });

  /* symbols, drawn from (-40, 0) to (40, 0) */
  const SYMBOLS = {
    res: () => [path("M-40 0H-20M20 0H40"), s("rect", { x: -20, y: -8, width: 40, height: 16, class: "el-line" })],
    cap: () => [path("M-40 0H-5M5 0H40M-5 -13V13M5 -13V13")],
    cpol: () => [path("M-40 0H-5M5 0H40M-5 -13V13M11 -13Q0 0 11 13"), path("M-19 -10H-11M-15 -14V-6")],
    ind: () => [path("M-40 0H-24A6 6 0 0 1 -12 0A6 6 0 0 1 0 0A6 6 0 0 1 12 0A6 6 0 0 1 24 0H40")],
    bat: () => [path("M-40 0H-5M5 0H40M-5 -16V16"), path("M5 -8V8", "el-line el-thick"), path("M-19 -10H-11M-15 -14V-6")],
    diode: () => [path("M-40 0H-10M10 0H40M-10 -10V10L10 0ZM10 -10V10")],
    led: () => [path("M-40 0H-10M10 0H40M-10 -10V10L10 0ZM10 -10V10"), path("M-2 -13L6 -23M6 -11L14 -21"), arrow(7, -24.5, -51), arrow(15, -22.5, -51)],
    sw: () => [path("M-40 0H-16M16 0H40M-16 0L13 -14"), s("circle", { cx: -16, cy: 0, r: 3, class: "el-dot" }), s("circle", { cx: 16, cy: 0, r: 3, class: "el-dot" })],
    motor: () => [path("M-40 0H-16M16 0H40"), s("circle", { cx: 0, cy: 0, r: 16, class: "el-line" })],
  };

  function part(kind, x, y, dir, label, value) {
    const v = dir === "v";
    const cx = v ? x : x + 40;
    const cy = v ? y + 40 : y;
    const side = kind === "led" || kind === "motor" ? 28 : 20;
    return s("g", null,
      s("g", { transform: `translate(${cx} ${cy})${v ? " rotate(90)" : ""}` }, SYMBOLS[kind]()),
      kind === "motor" ? text(cx, cy + 5, "M") : null,
      label ? (v ? text(cx + side, cy + (value ? -2 : 5), label, "start") : text(cx, cy - (kind === "led" ? 30 : 20), label)) : null,
      value ? (v ? text(cx + side, cy + 15, value, "start", "el-value") : text(cx, cy + 27, value, null, "el-value")) : null);
  }
  const gnd = (x, y) => path(`M${x} ${y}V${y + 10}M${x - 12} ${y + 10}H${x + 12}M${x - 8} ${y + 15}H${x + 8}M${x - 4} ${y + 20}H${x + 4}`);
  const rail = (x, y, label) => [path(`M${x} ${y}V${y - 10}M${x - 10} ${y - 10}H${x + 10}`), text(x, y - 17, label)];
  const pin = (x, y, label) => [s("rect", { x: x - 92, y: y - 13, width: 92, height: 26, class: "el-box" }), text(x - 46, y + 5, label, null, "el-value")];
  const box = (x, y, w, h, title, sub) => [s("rect", { x, y, width: w, height: h, class: "el-box" }), text(x + w / 2, y + h / 2 + (sub ? -3 : 5), title), sub ? text(x + w / 2, y + h / 2 + 15, sub, null, "el-value") : null];
  /* transistors: control leg ends at (x - 30, y), the others at (x + 14, y ∓ 40) */
  const nmos = (x, y) => [path(`M${x - 30} ${y}H${x - 10}M${x - 10} ${y - 14}V${y + 14}M${x - 4} ${y - 17}V${y - 7}M${x - 4} ${y - 4}V${y + 4}M${x - 4} ${y + 7}V${y + 17}M${x - 4} ${y - 12}H${x + 14}V${y - 40}M${x - 4} ${y + 12}H${x + 14}V${y + 40}M${x - 4} ${y}H${x + 14}V${y + 12}`), arrow(x - 3, y, 180)];
  const npn = (x, y) => [path(`M${x - 30} ${y}H${x - 6}M${x - 6} ${y - 14}V${y + 14}M${x - 6} ${y - 6}L${x + 14} ${y - 19}V${y - 40}M${x - 6} ${y + 6}L${x + 14} ${y + 19}V${y + 40}`), s("circle", { cx: x + 2, cy: y, r: 23, class: "el-line" }), arrow(x + 11, y + 17, 33)];

  const svg = (w, h, label, ...children) => s("svg", { viewBox: `0 0 ${w} ${h}`, width: w, role: "img", "aria-label": label, class: "el-svg" }, children);

  Course.schematic = { s, path, wire, text, dot, arrow, part, gnd, rail, pin, box, nmos, npn, svg, local };

  /* ------------------------------------------------------------ the figures */
  const FIGURES = {
    loop: () => svg(420, 215, T("A battery, a switch, a resistor and an LED in one closed loop", "Een batterij, een schakelaar, een weerstand en een led in één gesloten kring"),
      wire([60, 70], [60, 40], [90, 40]), part("bat", 60, 70, "v", T("Battery", "Batterij"), "5 V"), part("sw", 90, 40, "h", T("Switch", "Schakelaar")), wire([170, 40], [200, 40]),
      part("res", 200, 40, "h", "R", "330 Ω"), wire([280, 40], [330, 40], [330, 70]), part("led", 330, 70, "v", T("LED", "Led")), wire([330, 150], [330, 190], [60, 190], [60, 150]),
      arrow(200, 190, 180), text(200, 178, T("current", "stroom"), null, "el-value")),

    seriesparallel: () => svg(600, 215, T("Left: two resistors in series, one after the other. Right: two resistors in parallel, side by side", "Links: twee weerstanden in serie, achter elkaar. Rechts: twee weerstanden parallel, naast elkaar"),
      part("bat", 40, 70, "v"), wire([40, 70], [40, 40], [60, 40]), part("res", 60, 40, "h", "R1"), wire([140, 40], [150, 40]), part("res", 150, 40, "h", "R2"), wire([230, 40], [250, 40], [250, 180], [40, 180], [40, 150]),
      text(145, 205, T("series: the same current", "serie: dezelfde stroom"), null, "el-value"),
      part("bat", 350, 70, "v"), wire([350, 70], [350, 40], [530, 40], [530, 70]), part("res", 440, 70, "v", "R1"), part("res", 530, 70, "v", "R2"), wire([440, 40], [440, 70]), wire([440, 150], [440, 180]), wire([530, 150], [530, 180], [350, 180], [350, 150]), dot(440, 40), dot(440, 180),
      text(440, 205, T("parallel: the same voltage", "parallel: dezelfde spanning"), null, "el-value")),

    divider: () => svg(360, 260, T("A voltage divider: R1 from the input to the output, R2 from the output to ground, and a load next to R2", "Een spanningsdeler: R1 van de ingang naar de uitgang, R2 van de uitgang naar massa, en een belasting naast R2"),
      rail(100, 35, "Vin"), part("res", 100, 35, "v", "R1"), part("res", 100, 125, "v", "R2"), wire([100, 115], [100, 125]), dot(100, 120), wire([100, 120], [290, 120]), text(298, 125, T("Vout", "Vuit"), "start"),
      gnd(100, 205), s("g", { class: "el-faded" }, wire([230, 120], [230, 125]), part("res", 230, 125, "v", T("Load", "Belasting")), gnd(230, 205)), dot(230, 120)),

    rc: () => svg(420, 200, T("A resistor charges a capacitor when the switch closes", "Een weerstand laadt een condensator op als de schakelaar sluit"),
      wire([50, 70], [50, 40], [60, 40]), part("bat", 50, 70, "v", "Vs"), part("sw", 60, 40, "h"), part("res", 150, 40, "h", "R"), wire([140, 40], [150, 40]), wire([230, 40], [280, 40], [280, 70]), dot(280, 40), wire([280, 40], [340, 40]), text(348, 45, "Vc", "start"),
      part("cap", 280, 70, "v", "C"), wire([280, 150], [280, 175], [50, 175], [50, 150])),

    button: () => svg(420, 255, T("A button to ground with a pull-up resistor to the supply", "Een knop naar massa met een pull-upweerstand naar de voeding"),
      rail(250, 35, T("3.3 V or 5 V", "3,3 V of 5 V")), part("res", 250, 35, "v", "pull-up", T("10 kΩ or internal", "10 kΩ of intern")), wire([250, 115], [250, 145]), dot(250, 130), wire([112, 130], [250, 130]), pin(112, 130, T("input pin", "ingangspin")), part("sw", 250, 145, "v", T("button", "knop")), gnd(250, 225)),

    bounce: () => svg(560, 170, T("A drawing of the voltage on a button pin: when pressed it jumps between high and low a few times before it stays low", "Een tekening van de spanning op een pin met een knop: bij het indrukken springt hij een paar keer tussen hoog en laag voordat hij laag blijft"),
      path("M50 20V130H540", "el-axis"), text(44, 38, "HIGH", "end", "el-value"), text(44, 124, "LOW", "end", "el-value"),
      path("M50 34H170V120H180V34H186V120H200V34H205V120H216V34H219V120H400V34H410V120H417V34H540", "el-signal"),
      text(195, 152, T("press: bounces", "indrukken: stuitert"), null, "el-value"), text(408, 152, T("release: bounces", "loslaten: stuitert"), null, "el-value")),

    mosfet: () => svg(500, 330, T("A MOSFET switches a motor between the 12 volt supply and ground, with a flyback diode across the motor and a resistor from gate to ground", "Een MOSFET schakelt een motor tussen de voeding van 12 volt en massa, met een blusdiode over de motor en een weerstand van gate naar massa"),
      rail(300, 45, "12 V"), wire([300, 45], [300, 65]), part("motor", 300, 65, "v"), wire([300, 145], [300, 170]), dot(300, 55), dot(300, 155),
      wire([300, 55], [390, 55], [390, 65]), s("g", { transform: "translate(390 105) rotate(-90)" }, SYMBOLS.diode()), text(408, 102, T("flyback", "blus-"), "start"), text(408, 119, "diode", "start"), wire([390, 145], [390, 155], [300, 155]),
      nmos(286, 210), text(318, 206, "logic-level", "start"), text(318, 223, "MOSFET", "start"), gnd(300, 250),
      pin(112, 210, T("output pin", "uitgangspin")), wire([112, 210], [120, 210]), part("res", 120, 210, "h", "150 Ω"), wire([200, 210], [256, 210]), dot(225, 210), wire([225, 210], [225, 220]), part("res", 225, 220, "v"), text(207, 265, "10 kΩ", "end"), gnd(225, 300),
      wire([20, 223], [20, 290]), gnd(20, 290), text(40, 300, T("shared ground", "gedeelde massa"), "start", "el-value")),

    hbridge: () => svg(420, 260, T("An H-bridge: four switches around a motor; closing two on opposite corners sets the direction", "Een H-brug: vier schakelaars rond een motor; twee schakelaars op tegenoverliggende hoeken sluiten bepaalt de richting"),
      wire([110, 40], [310, 40]), rail(210, 40, T("motor supply", "motorvoeding")), part("sw", 110, 40, "v", "S1"), part("sw", 310, 40, "v", "S2"), wire([110, 120], [110, 140]), wire([310, 120], [310, 140]),
      wire([110, 130], [170, 130]), part("motor", 170, 130, "h"), wire([250, 130], [310, 130]), dot(110, 130), dot(310, 130), part("sw", 110, 140, "v", "S3"), part("sw", 310, 140, "v", "S4"), wire([110, 220], [310, 220]), gnd(210, 220)),

    supply: () => svg(660, 210, T("A battery feeds a regulator; capacitors stand at the input, the output and right next to the chip", "Een batterij voedt een regelaar; er staan condensatoren bij de ingang, bij de uitgang en vlak naast de chip"),
      part("bat", 40, 80, "v", T("Battery", "Batterij")), wire([40, 80], [40, 50], [180, 50]), part("cap", 140, 80, "v", "Cin"), wire([140, 50], [140, 80]), dot(140, 50), box(200, 30, 100, 44, T("Regulator", "Regelaar"), T("to 3.3 V", "naar 3,3 V")), wire([180, 50], [200, 50]), wire([250, 74], [250, 180]),
      wire([300, 50], [530, 50]), part("cpol", 350, 80, "v", T("bulk", "buffer"), "100 µF"), wire([350, 50], [350, 80]), dot(350, 50), part("cap", 460, 80, "v", "100 nF"), wire([460, 50], [460, 80]), dot(460, 50),
      box(530, 30, 110, 130, "Chip", T("VCC and GND", "VCC en GND")), wire([585, 160], [585, 180]), wire([40, 160], [40, 180], [585, 180]), wire([140, 160], [140, 180]), wire([350, 160], [350, 180]), wire([460, 160], [460, 180]), [140, 250, 350, 460].map((x) => dot(x, 180)), gnd(300, 180)),

    i2c: () => svg(600, 230, T("An I2C bus: two wires, SDA and SCL, shared by all chips, each with one pull-up resistor", "Een I2C-bus: twee draden, SDA en SCL, gedeeld door alle chips, elk met één pull-upweerstand"),
      box(20, 140, 120, 60, "Controller", T("your board", "jouw bord")), box(290, 140, 120, 60, "Sensor", "0x76"), box(450, 140, 120, 60, T("Display", "Scherm"), "0x3C"),
      wire([60, 90], [560, 90]), wire([100, 110], [560, 110]), text(566, 95, "SDA", "start", "el-value"), text(566, 115, "SCL", "start", "el-value"),
      [[60, 90], [330, 90], [490, 90], [100, 110], [370, 110], [530, 110]].map(([x, y]) => [wire([x, y], [x, 140]), dot(x, y)]),
      s("g", { transform: "translate(170 -4)" }, rail(0, 24, ""), part("res", 0, 14, "v")), dot(170, 90), s("g", { transform: "translate(230 -4)" }, rail(0, 24, ""), part("res", 0, 14, "v")), wire([230, 90], [230, 110]), dot(230, 110), text(258, 45, T("pull-ups to 3.3 V, 4.7 kΩ", "pull-ups naar 3,3 V, 4,7 kΩ"), "start")),

    levelshift: () => svg(480, 210, T("A divider of 1 and 2 kilo-ohm brings a 5 volt output down to 3.3 volt for an input", "Een spanningsdeler van 1 en 2 kilo-ohm brengt een uitgang van 5 volt terug naar 3,3 volt voor een ingang"),
      pin(112, 60, T("5 V output", "uitgang 5 V")), wire([112, 60], [130, 60]), part("res", 130, 60, "h", "1 kΩ"), wire([210, 60], [360, 60]), dot(260, 60), wire([260, 60], [260, 80]), part("res", 260, 80, "v", "2 kΩ"), gnd(260, 160), s("rect", { x: 360, y: 47, width: 104, height: 26, class: "el-box" }), text(412, 65, T("3.3 V input", "ingang 3,3 V"), null, "el-value")),

    states: () => {
      const state = (x, title, sub) => box(x, 60, 130, 56, title, sub);
      return svg(620, 180, T("A state machine with three states: idle, watering and pause", "Een toestandsmachine met drie toestanden: wachten, water geven en pauze"),
        state(20, "IDLE", T("pump off", "pomp uit")), state(245, "WATERING", T("pump on", "pomp aan")), state(470, "SOAKING", T("pump off", "pomp uit")),
        wire([150, 88], [240, 88]), arrow(245, 88, 0), text(197, 78, T("soil dry", "grond droog"), null, "el-value"), wire([375, 88], [465, 88]), arrow(470, 88, 0), text(422, 78, T("after 5 s", "na 5 s"), null, "el-value"),
        wire([535, 116], [535, 150], [85, 150], [85, 121]), arrow(85, 116, -90), text(310, 142, T("after 10 minutes", "na 10 minuten"), null, "el-value"));
    },

    breadboard: () => {
      const holes = [];
      const links = [];
      for (let c = 0; c < 20; c++) {
        const x = 50 + c * 25;
        for (const y of [30, 50, 270, 290]) holes.push(s("rect", { x: x - 4, y: y - 4, width: 8, height: 8, class: "el-hole" }));
        for (let r = 0; r < 5; r++) for (const top of [85, 175]) holes.push(s("rect", { x: x - 4, y: top + r * 15 - 4, width: 8, height: 8, class: "el-hole" }));
        if (c === 3 || c === 9 || c === 15) links.push(path(`M${x} 85V145M${x} 175V235`, "el-link"));
      }
      return svg(580, 330, T("A breadboard: the holes of a column of five are connected, the two halves are separate, and the long rails run along the edges", "Een breadboard: de gaatjes van een kolom van vijf zijn verbonden, de twee helften zijn gescheiden, en de lange rails lopen langs de randen"),
        s("rect", { x: 25, y: 12, width: 525, height: 296, class: "el-box" }), path("M50 30H525M50 290H525", "el-link is-gnd"), path("M50 50H525M50 270H525", "el-link is-plus"), links, holes, path("M35 160H540", "el-axis"),
        text(535, 35, "−", "start"), text(535, 55, "+", "start"), text(535, 275, "+", "start"), text(535, 295, "−", "start"));
    },

    symbols: () => {
      const items = [["res", T("resistor", "weerstand")], ["cap", T("capacitor", "condensator")], ["cpol", T("polarised capacitor", "elektrolytische condensator")], ["ind", T("inductor", "spoel")], ["bat", T("battery", "batterij")], ["diode", "diode"], ["led", T("LED", "led")], ["sw", T("switch", "schakelaar")], ["motor", "motor"]];
      const at = (i) => [30 + (i % 4) * 150, 45 + Math.floor(i / 4) * 95];
      const extra = (i, node, label) => { const [x, y] = at(i); return s("g", null, node(x + 40, y), text(x + 40, y + 45, label, null, "el-value")); };
      return svg(610, 320, T("Common schematic symbols", "Veelgebruikte schemasymbolen"),
        items.map(([kind, label], i) => { const [x, y] = at(i); return [part(kind, x, y, "h"), text(x + 40, y + 45, label, null, "el-value")]; }),
        extra(9, (x, y) => s("g", null, path(`M${x} ${y - 25}V${y - 5}`), gnd(x, y - 5)), T("ground", "massa")),
        extra(10, (x, y) => s("g", { transform: `translate(${x} ${y - 5}) scale(0.72)` }, npn(0, 0)), T("NPN transistor", "NPN-transistor")),
        extra(11, (x, y) => s("g", { transform: `translate(${x} ${y - 5}) scale(0.72)` }, nmos(0, 0)), T("N-channel MOSFET", "N-kanaal-MOSFET")));
    },
  };
  Course.figures = FIGURES;

  Course.widgets.figure = (b) => Course.el("figure", { class: "el-figure" },
    Course.el("div", { class: "el-scroll" }, FIGURES[b.fig]()),
    b.caption ? Course.el("figcaption", null, Course.rich(b.caption)) : null);
})();
