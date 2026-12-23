/* part2.js: lessons 4–7 of "Electronics in depth": passives, semiconductors, power, schematics and datasheets. See part1.js for the format. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 4. passives */
Course.lessons.push({
  id: "passives",
  part: "parts",
  title: "Resistors, capacitors and inductors",
  summary: "Colour codes, series of values, time constants, and choosing the right capacitor.",
  intro: "These parts don't amplify or switch, so they are called **passive**. They are also most of what you find on any board.",
  goals: ["read a resistor and choose a standard value", "explain what a capacitor does and calculate an RC time", "choose between ceramic and electrolytic capacitors", "say why an inductor kicks back when you switch it off"],
  ideas: ["Sort a bag of mixed resistors with only the colour code, then check with a meter.", "Charge a 1000 µF capacitor through 10 kΩ and write down the voltage every 5 seconds. Draw the curve. Where is one time constant?", "Take apart a dead (unplugged, battery-free) toy or remote control and name every passive part."],
  blocks: [
    { t: "h", id: "resistors", text: "Resistors" },
    { t: "p", text: "A resistor limits current, divides voltage, or pulls a wire to a known level. You choose it on three things: **value**, **tolerance** (how far it may be off) and **power**. Resistors don't come in every value but in a series, such as E12: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 and the same times 10, 100, and so on [@eseries]." },
    { t: "lab", id: "lab-colours", lab: "colours", title: "Read the colours", text: "Four bands: two digits, a multiplier and the tolerance [@colourcode]. Resistors with five bands have three digits.", tryThis: ["Find 330 Ω, 10 kΩ and 1 MΩ.", "What does a 10 kΩ resistor become when you mistake orange for red?"] },
    { t: "note", kind: "tip", text: "Don't trust colours in poor light. Measure a resistor before you use it: it takes three seconds." },
    { t: "p", text: "You rarely need an exact value. For a pull-up, anything from 4.7 kΩ to 47 kΩ usually works. Good design doesn't depend on exact parts, so keep a box with 220 Ω, 330 Ω, 1 kΩ, 4.7 kΩ, 10 kΩ and 100 kΩ, and you can build most things." },
    { t: "h", id: "capacitors", text: "Capacitors" },
    { t: "p", text: "A capacitor stores charge on two plates: **Q = C × V**. Its voltage can't jump, because the charge has to flow in or out first. That one property explains its uses:" },
    { t: "list", items: ["**Buffer:** it delivers current for a moment when the supply is too slow (decoupling, lesson 6).", "**Filter:** it smooths out fast changes and lets slow ones pass.", "**Timing:** with a resistor it takes a predictable time to charge.", "**Blocking DC:** a steady voltage doesn't pass, a changing one does."] },
    { t: "h", id: "rc", text: "RC: resistance times capacitance is time" },
    { t: "figure", fig: "rc", caption: "The resistor limits the current that fills the capacitor. The fuller it is, the slower it fills." },
    { t: "p", text: "The time constant is **τ = R × C**. After one τ the capacitor is at 63%, after 2 τ at 86%, after 3 τ at 95% and after 5 τ at more than 99% [@osxrc]." },
    { t: "lab", id: "lab-rc", lab: "rc", title: "Charge a capacitor", text: "Drag the time slider, or move over the graph.", tryThis: ["Find a combination that takes about 10 ms: useful against button bounce.", "Double R and halve C. What changes in the curve?"] },
    { t: "p", text: "The same two parts make a **low-pass filter**: signals much faster than τ are weakened, slower ones pass. The boundary lies at f = 1 / (2π × R × C)." },
    { t: "h", id: "types", text: "Which capacitor?" },
    { t: "table", head: ["", "Ceramic (MLCC)", "Electrolytic"], rows: [["Values", "1 pF to about 100 µF", "1 µF to many thousands of µF"], ["Direction", "none", "**has a plus and a minus**; the stripe marks minus"], ["Fast changes", "excellent", "poor"], ["Used for", "100 nF next to every chip, filters, crystals", "a bigger reserve for motors and power supplies"], ["Trap", "loses capacitance when there is voltage on it", "bursts when it is reversed or gets too much voltage"]] },
    { t: "p", text: "Choose a voltage rating of about twice what you use: 10 V or 16 V parts on a 5 V rail. This matters most for ceramic types such as X5R and X7R, which can lose more than half of their capacitance near their rated voltage [@dcbias]." },
    { t: "p", text: "The number on a small ceramic capacitor is in picofarads: two digits and a number of zeros. `104` is 10 with four zeros: 100 000 pF = 100 nF." },
    { t: "h", id: "inductors", text: "Inductors" },
    { t: "p", text: "A coil stores energy in a magnetic field. It is the mirror image of a capacitor: its **current** can't jump. The voltage across it is V = L × (change of current per second) [@osxinductor]. You meet inductors in switching regulators, and, without ordering any, in every motor, relay and solenoid." },
    { t: "note", kind: "warn", text: "Switch off a relay coil suddenly, and the current has nowhere to go. The coil raises its voltage, to a hundred volts or more, until it finds a way: usually straight through your transistor. Lesson 5 shows the one diode that prevents this." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-passives", questions: [
      { q: "A capacitor is marked `103`. What is its value?", options: ["103 pF", "10 nF", "103 nF", "10 µF"], answer: 1, tag: "units", explain: "10 with three zeros is 10 000 pF, which is 10 nF." },
      { q: "R = 100 kΩ and C = 10 µF. How long until the capacitor is practically full?", options: ["1 second", "5 seconds", "10 milliseconds"], answer: 1, tag: "tau", explain: "τ = 100 000 × 0.00001 = 1 s. Practically full is about 5 τ, so 5 seconds." },
      { q: "Your calculation says you need exactly 287 Ω for an LED. What do you do?", options: ["Order a 287 Ω precision resistor", "Use 330 Ω", "Use 220 Ω, because lower is safer"], answer: 1, tag: "led-resistor", explain: "The next higher E12 value gives slightly less current: safe, and you can't see the difference. A lower value gives **more** current." },
      { q: "Which part must be connected the right way round?", options: ["a resistor", "a ceramic capacitor", "an electrolytic capacitor"], answer: 2, tag: "polarity", explain: "An electrolytic capacitor has a plus and a minus. Reversed it heats up and may burst." },
    ] },
    { t: "predict", id: "pr-rc", title: "A capacitor in a sketch", code: `void setup() {
  Serial.begin(9600);
  float level = 0;            // percent charged
  for (int step = 1; step <= 3; step++) {
    level += (100 - level) * 0.5;
    Serial.println(level, 1);
  }
}

void loop() {}`, options: ["50.0\n100.0\n150.0", "50.0\n75.0\n87.5", "50.0\n100.0\n100.0"], tag: "tau", explain: "Every step closes half of the gap that is **left**. That is exactly how a capacitor charges: fast at first, then ever slower, and in theory never completely full. (The second argument of `println` is the number of decimals.)" },
    { t: "exercise", id: "ex-fade", lang: "text", title: "A light that fades out", task: ["Build this: 5 V → button → 100 Ω → node. From the node to GND a 1000 µF electrolytic capacitor (minus to GND), and next to it a 1 kΩ resistor in series with an LED. Hold the button for half a second and let go. The 100 Ω matters: an empty capacitor is nearly a short circuit, and without it the button and the USB port get a large current peak.", "First predict: about how long will the LED glow? Then try 470 µF, and a second capacitor in parallel."], hints: ["When you let go, the capacitor discharges through the 1 kΩ and the LED.", "Calculate τ. The LED needs about 2 V, so it goes dark before the capacitor is empty."], solution: `τ = 1 kΩ × 1000 µF = 1 s

The part above the LED's 2 V decays: from 2.7 V at the start
(the 100 Ω takes 0.3 V while you hold the button).
  after 1 s: 2.7 × 0.37 = 1.0 V → 1.0 mA    clearly visible
  after 3 s: 2.7 × 0.05 = 0.13 V → 0.13 mA  a faint glow

So it fades over about 3 to 5 seconds.
470 µF: about half as long.
Two capacitors in parallel: C adds up, so twice as long.`, explainSolution: "Capacitors in parallel add up; in series they behave like resistors in parallel. Exactly the other way round from resistors." },
  ],
});

/* ================================================================ 5. semiconductors */
Course.lessons.push({
  id: "semiconductors",
  part: "parts",
  title: "Diodes, LEDs and transistors",
  summary: "One-way streets, light with the right resistor, and switching big loads with a small signal.",
  intro: "A microcontroller pin can light one LED. With a transistor that costs a few cents, the same pin controls a motor, a pump or metres of LED strip.",
  goals: ["calculate the resistor for an LED", "switch a load with an NPN transistor or a MOSFET", "choose a MOSFET that really switches on at 3.3 V", "protect the switch with a flyback diode"],
  ideas: ["Measure the forward voltage of every colour of LED you have with the diode test of your meter.", "Work out what you need to switch a 12 V, 2 A LED strip from a Pico: transistor, resistors, supply, heat.", "Build a light that goes on in the dark with only an LDR, a resistor, a transistor and an LED. No microcontroller."],
  blocks: [
    { t: "h", id: "diodes", text: "Diodes" },
    { t: "p", text: "A diode conducts in one direction only: the direction of the arrow in its symbol. The stripe on the part is the side the arrow points to (the **cathode**, minus). While it conducts it keeps a nearly constant voltage, the **forward voltage**: about 0.7 V for silicon and 0.2 to 0.4 V for a Schottky diode." },
    { t: "list", items: ["**Rectifier** (1N4007) and **Schottky** (1N5819): protect against reversed batteries, and catch the kick of a coil.", "**Zener** and **TVS**: conduct backwards at a fixed voltage, to clamp voltage spikes.", "**LED**: gives light while it conducts."] },
    { t: "h", id: "leds", text: "LEDs need a resistor" },
    { t: "p", text: "Above its forward voltage, the current of an LED rises extremely steeply: a tenth of a volt more can mean several times the current. So you never set the voltage of an LED, you set its **current**. The simplest way is a resistor: **R = (Vs − Vf) / I**." },
    { t: "lab", id: "lab-led", lab: "led", title: "Choose the resistor", text: "The lab rounds up to the next E12 value, so the current is never higher than you asked.", tryThis: ["A blue LED on 3.3 V: why is that awkward?", "How much current is left with a 1 kΩ resistor? Try it for real: you will probably find it bright enough."] },
    { t: "h", id: "transistor", text: "The transistor as a switch" },
    { t: "p", text: "A transistor lets a small signal control a large current. We use it as a switch: fully on or fully off. It normally sits **between the load and ground** (a *low-side switch*)." },
    { t: "table", head: ["", "NPN (bipolar)", "N-channel MOSFET"], rows: [["Legs", "base, collector, emitter", "gate, drain, source"], ["Controlled by", "a **current** into the base", "a **voltage** between gate and source"], ["Loses", "about 0.2 V or more", "I × RDS(on), often very little"], ["Good for", "small loads up to a few hundred mA", "motors, pumps, LED strips"], ["Examples", "2N2222, BC337", "IRLZ44N, AO3400"]] },
    { t: "p", text: "**NPN.** The base behaves like a diode of about 0.7 V, so it needs a resistor. To switch on fully, give it a tenth to a twentieth of the load current, much more than the gain in the datasheet suggests. Example: a 100 mA relay with a 3.3 V pin needs about 5 mA, so (3.3 − 0.7) / 0.005 = 520 Ω. Take 470 Ω. A 2N2222 can carry up to 600 mA [@p2n2222]." },
    { t: "p", text: "**MOSFET.** The gate is insulated, so once it is charged it takes no current. What matters is whether your pin has enough *voltage*." },
    { t: "figure", fig: "mosfet", caption: "The circuit to remember. The 10 kΩ keeps the gate low while the microcontroller starts, the 150 Ω softens the charging current, and the diode catches the kick of the motor." },
    { t: "note", kind: "warn", title: "The threshold trap", text: "The **threshold voltage** VGS(th) is where a MOSFET only just begins to conduct, typically at 0.25 mA. It is not where it is *on*. Look for RDS(on) **at the gate voltage you have**. The IRLZ44N is specified at 4 V and 5 V [@irlz44n], so it suits a 5 V board. For 3.3 V, choose a part with RDS(on) given at 2.5 V. A MOSFET that is half on gets very hot." },
    { t: "h", id: "flyback", text: "The flyback diode" },
    { t: "p", text: "Motors, relays, solenoids and valves are coils. At switch-off the current wants to keep flowing. Put a diode across the load, with its stripe to the **plus**. Normally it does nothing; at switch-off the current circles through it and dies out quietly. Every coil gets one. Relay modules and motor drivers usually have them built in: check the schematic." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-semi", questions: [
      { q: "A red LED (2.0 V) on 5 V should get about 10 mA. Which resistor?", options: ["500 Ω, so 470 or 560 Ω", "300 Ω, so 330 Ω", "200 Ω, so 220 Ω"], answer: 1, tag: "led-resistor", explain: "Only 5 − 2 = 3 V is left for the resistor: 3 / 0.01 = 300 Ω. The next standard value is 330 Ω." },
      { q: "A datasheet says VGS(th) = 2 to 4 V, RDS(on) = 0.02 Ω at VGS = 10 V. Is this MOSFET right for a 3.3 V pin?", options: ["Yes, 3.3 V is above the threshold", "No, at 3.3 V it is hardly on, or not at all"], answer: 1, tag: "threshold", explain: "The threshold is where it begins to conduct. The low resistance is only promised at 10 V. Choose a logic-level type." },
      { q: "Where does the stripe of a flyback diode go?", options: ["to the plus side of the load", "to the transistor side of the load"], answer: 0, tag: "flyback", explain: "In normal use the diode must block, so its arrow points towards the plus. The wrong way round it is a short circuit as soon as the transistor switches on." },
      { q: "A MOSFET with RDS(on) = 0.03 Ω switches 3 A. How much heat does it make?", options: ["0.09 W", "0.27 W", "36 W"], answer: 1, tag: "power", explain: "P = I² × R = 9 × 0.03 = 0.27 W. It gets lukewarm and needs no heat sink." },
      { q: "Can you put two LEDs in parallel on one resistor?", options: ["Yes, they share the current equally", "Better not: small differences make one take most of the current"], answer: 1, tag: "led-resistor", explain: "The LED with the slightly lower forward voltage takes most of the current. Give each its own resistor, or put them in series if the voltage allows." },
    ] },
    { t: "exercise", id: "ex-pump", lang: "text", title: "Switch a pump", task: ["A small 5 V pump takes 300 mA while running and 900 mA while starting. Your ESP32 (3.3 V) must control it. Design the switch: transistor type, resistors, protection, and where the pump gets its power from.", "Draw the schematic, then calculate the heat in the transistor if RDS(on) is 0.05 Ω at 2.5 V."], hints: ["Look at the MOSFET figure. What changes when the supply is 5 V?", "Can the 3.3 V pin of the board deliver 900 mA?"], solution: `Transistor  N-channel MOSFET with RDS(on) specified at 2.5 V (e.g. AO3400)
Gate        150 Ω from the pin, 10 kΩ from gate to GND
Pump        between +5 V and the drain
Diode       Schottky across the pump, stripe to +5 V, rated at 1 A or more
Power       a 5 V supply of 2 A; not the 3.3 V pin, not a weak USB port
            470 µF near the pump for the starting current
Ground      GND of the supply and GND of the ESP32 connected

Heat: running  0.3² × 0.05 = 0.0045 W
      starting 0.9² × 0.05 = 0.04 W      no heat sink needed`, explainSolution: "Design for the **starting** current. Without the shared ground the gate voltage has no reference, and the MOSFET does nothing or anything." },
  ],
});

/* ================================================================ 6. power */
Course.lessons.push({
  id: "power",
  part: "parts",
  title: "Power supplies, regulators and batteries",
  summary: "Clean, sufficient power: regulators, heat, decoupling capacitors, grounding and batteries.",
  intro: "More projects fail on power than on code. Random resets, noisy readings and Wi-Fi that drops out are usually a supply that can't keep up.",
  goals: ["make a power budget", "choose between a linear and a switching regulator", "place decoupling capacitors where they work", "use lithium batteries responsibly"],
  ideas: ["Make a power budget for a project you'd like to build: every part, typical and peak current.", "Put a 100 nF and a 100 µF capacitor on a circuit with a motor, and look at the supply with and without them (on a scope, or by counting resets).", "Compare the price of energy (per Wh) of AA cells, a 9 V block and a rechargeable 18650."],
  blocks: [
    { t: "h", id: "budget", text: "Begin with a budget" },
    { t: "p", text: "List every part with its typical and its **peak** current. The supply must handle the peak with some margin. An ESP32 averages perhaps 100 mA with Wi-Fi on, but it takes short peaks of several hundred mA; Espressif recommends a supply of at least 500 mA [@esp32ds]." },
    { t: "table", head: ["Part", "Typical", "Peak"], rows: [["ESP32 with Wi-Fi", "100 mA", "500 mA"], ["Small OLED display", "15 mA", "30 mA"], ["Temperature sensor (I2C)", "under 1 mA", "1 mA"], ["Small servo", "150 mA", "700 mA or more, when it gets stuck"], ["One addressable RGB LED, white", "20 mA", "60 mA"]] },
    { t: "note", kind: "warn", text: "Power motors, servos and LED strips straight from the supply, **not** through the pins of your board. The 3.3 V pin of an Arduino UNO R3 gives at most 50 mA [@unor3]. Connect all grounds together." },
    { t: "h", id: "regulators", text: "Regulators" },
    { t: "p", text: "A regulator makes a steady voltage from a higher, varying one. A **linear** regulator (7805, AMS1117) turns the surplus into heat: P = (Vin − Vout) × I. A **switching** regulator (buck converter) chops the input and smooths it with a coil: often around 85 to 95% efficient, but it makes some electrical noise." },
    { t: "table", head: ["", "Linear / LDO", "Buck", "Boost"], rows: [["Output", "lower than the input", "lower than the input", "higher than the input"], ["Efficiency", "Vout / Vin", "high", "high"], ["Noise", "very low", "some ripple", "some ripple"], ["Choose it for", "small currents, small differences, analog parts", "12 V → 5 V, larger currents", "one battery cell → 5 V"]] },
    { t: "lab", id: "lab-regulator", lab: "regulator", title: "Where does the energy go?", text: "The temperature is an estimate for a regulator without heat sink in a room of 25 °C, with an assumed 50 °C per watt.", tryThis: ["12 V to 5 V at 300 mA: how hot does the linear one get?", "Lower the input voltage to 7 V and compare."] },
    { t: "p", text: "Every regulator also needs a minimum surplus, the **dropout voltage**: about 2 V for a classic 7805 [@lm7805], a few tenths of a volt for a modern LDO (*low dropout*). And it needs the capacitors its datasheet asks for: without them it can oscillate." },
    { t: "h", id: "decoupling", text: "Decoupling" },
    { t: "p", text: "A chip switches millions of times per second and takes its current in sharp gulps. The wire from the supply is a small inductor and can't deliver that fast. So every chip gets a small reservoir right next to it: a **100 nF ceramic capacitor** between VCC and GND, as close to the pins as possible [@mt101]." },
    { t: "figure", fig: "supply", caption: "From battery to chip. The large capacitor handles slow, big dips; the small one next to the chip handles the fast ones." },
    { t: "list", items: ["100 nF ceramic at **every** power pin of every chip.", "10 to 100 µF for the whole board; 470 to 1000 µF near motors, servos and LED strips.", "Short connections. A capacitor at the far end of the breadboard hardly helps."] },
    { t: "h", id: "ground", text: "Ground" },
    { t: "p", text: "Two boards that exchange signals need a common ground, or their voltages mean nothing to each other. Ground wires also have resistance: if a motor's 2 A returns through the thin wire of your sensor, the sensor's 0 V shifts and the reading with it. Give heavy currents their own path back to the supply." },
    { t: "h", id: "batteries", text: "Batteries" },
    { t: "table", head: ["Type", "Voltage", "Remarks"], rows: [["AA alkaline", "1.5 V, falling to about 1 V", "safe and everywhere; weak at high currents"], ["AA NiMH", "1.2 V, fairly constant", "rechargeable, good for motors"], ["Lithium (LiPo, 18650)", "3.0 to 4.2 V, nominal 3.7 V", "much energy; needs protection and its own charger"], ["CR2032 coin cell", "3 V", "for microamperes to a few mA; not for Wi-Fi"], ["9 V block", "9 V", "little energy, high internal resistance: a poor choice"]] },
    { t: "p", text: "Capacity is in mAh: 2000 mAh is 2000 hours at 1 mA, or 20 hours at 100 mA. In practice you get less, so count on 80%. Lithium cells may not be discharged far below 3 V or charged above 4.2 V. Use cells with protection and a proper charging module, and avoid damaged or swollen ones [@adalipo]." },
    { t: "note", kind: "tip", title: "Protect your input", text: "Two parts save many boards: a fuse (a resettable *polyfuse* is easy) against shorts, and a Schottky diode or P-channel MOSFET against a reversed battery. And don't connect USB and another supply at the same time unless the schematic of your board shows that this is allowed." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-power", questions: [
      { q: "A 7805 turns 12 V into 5 V at 0.5 A. How much heat does it make?", options: ["2.5 W", "3.5 W", "6 W"], answer: 1, tag: "power", explain: "(12 − 5) × 0.5 = 3.5 W. That is more than the useful 2.5 W, and far too much without a heat sink. Use a buck converter." },
      { q: "Your ESP32 restarts every time it connects to Wi-Fi. What do you suspect first?", options: ["A bug in the Wi-Fi library", "The supply dips during the current peaks", "A bad antenna"], answer: 1, tag: "brownout", explain: "Transmitting takes short, high peaks. A thin cable, weak supply or missing capacitor lets the voltage dip, and the brownout detector resets the chip. The serial monitor often says *Brownout detector was triggered*." },
      { q: "Where should the 100 nF capacitor of a chip go?", options: ["Next to the supply connector", "As close as possible to the chip's VCC and GND pins", "It doesn't matter, it is the same net"], answer: 1, tag: "decoupling", explain: "The point is to avoid the inductance of the wires. On the schematic the place makes no difference, on the board it does." },
      { q: "Can you feed an ESP32 from two AA cells through an LDO of 3.3 V?", options: ["Yes, 2 × 1.5 V is nearly 3.3 V", "No, 3 V is less than 3.3 V, and an LDO can't raise a voltage"], answer: 1, tag: "regulator-down", explain: "You need a boost converter, or three to four cells with an LDO or buck converter." },
    ] },
    { t: "exercise", id: "ex-budget", lang: "text", title: "Power for a LED lamp", task: ["You're making a lamp with an ESP32 and a strip of 60 addressable RGB LEDs at 5 V. Make the power budget for full white. Choose a supply, and say how the parts are connected and which capacitors you add.", "What could you do in software to use a smaller supply?"], hints: ["Count 60 mA per LED at full white.", "The strip should not get its current through the ESP32 board."], solution: `Strip    60 × 60 mA = 3.6 A      (18 W)
ESP32    0.5 A peak
Total    4.1 A → choose 5 V, 5 A (or 6 A)

Wiring   supply → strip directly, with thick wire (at least 0.75 mm²)
         supply → 5V/VIN pin of the ESP32 board
         all grounds together
Extra    1000 µF, 6.3 V or higher, across the strip's supply
         330 Ω in the data line, close to the first LED
         a fuse of 5 A in the plus wire

Software: limit the brightness. At 30% the strip takes about 1.1 A,
          and to your eyes it still looks more than half as bright.`, explainSolution: "The large capacitor and the resistor in the data line are the standard advice for these strips [@neopixel]. A limit in software helps, but choose the supply and the fuse as if the software fails." },
  ],
});

/* ================================================================ 7. schematics and datasheets */
Course.lessons.push({
  id: "datasheets",
  part: "parts",
  title: "Reading schematics and datasheets",
  summary: "The two documents every maker needs, and how to find the five numbers that matter.",
  intro: "Tutorials show you one circuit. Schematics and datasheets let you use **any** part. They look dense, but you only need a small piece of them.",
  goals: ["read a schematic by its symbols and nets", "find the important numbers in a datasheet quickly", "tell absolute maximum ratings from operating conditions", "check whether two chips understand each other's voltage levels"],
  ideas: ["Find the schematic of your own development board. Follow the path from the USB connector to the 3.3 V pin and name every part.", "Take a sensor you own and write a half-page summary of its datasheet: supply, current, interface, address, accuracy, start-up time.", "Draw a circuit you once built from a tutorial in KiCad, without looking at the tutorial."],
  blocks: [
    { t: "h", id: "schematics", text: "Schematics" },
    { t: "p", text: "A schematic shows what is connected to what, not where things are. Lines are wires; everything joined by lines is one **net** and has the same voltage." },
    { t: "figure", fig: "symbols", caption: "The symbols of this course. American schematics draw a resistor as a zigzag line." },
    { t: "list", items: ["Crossing lines are connected only when there is a **dot**.", "The same name (`3V3`, `GND`, `SDA`) in two places means the same net, even without a line.", "Every part has a designator: R1, C3, D2 (diode), Q1 (transistor), U1 (chip), J1 (connector).", "By convention plus is at the top, ground at the bottom, and signals run from left to right."] },
    { t: "p", text: "Read a large schematic in blocks: first the power supply, then the main chip, then each group around it. Draw your own that way too. A free program such as KiCad checks it for you [@kicad]." },
    { t: "h", id: "datasheet", text: "Datasheets" },
    { t: "p", text: "Don't read a datasheet from front to back. Look for these things, in this order:" },
    { t: "olist", items: ["**First page:** what it is, and whether it fits your plan at all.", "**Pinout:** for *your* package. The same chip in another package may have other pin numbers.", "**Recommended operating conditions:** supply voltage and temperature.", "**Electrical characteristics:** current, output strength, input levels. Use the **min** and **max** columns for your design, not *typ*.", "**Typical application:** a schematic that works. Copy it, capacitors included.", "**Layout advice**, and separately the **errata**: the known faults of the chip."] },
    { t: "note", kind: "warn", title: "Absolute maximum is not a target", text: "The table *Absolute maximum ratings* says where damage begins, not where the chip works. An ATmega328P pin has an absolute maximum of 40 mA, but its output levels are specified at 20 mA [@atmega328p]. Design for the operating conditions and stay well under the maximum." },
    { t: "h", id: "levels", text: "Do they understand each other?" },
    { t: "p", text: "Digital chips promise voltages. An output is at least **VOH** when high and at most **VOL** when low. An input sees anything above **VIH** as high and below **VIL** as low. In between, the result is undefined. A connection works if VOH > VIH and VOL < VIL, and if the output never exceeds what the input can take." },
    { t: "table", head: ["From → to", "Works?", "Why"], rows: [["3.3 V output → UNO R3 input (5 V)", "usually", "it needs 0.6 × 5 = 3.0 V [@atmega328p]; the margin is small"], ["5 V output → ESP32 input", "**no**", "the input may see at most VDD + 0.3 V = 3.6 V [@esp32ds]"], ["3.3 V output → LED strip at 5 V", "doubtful", "it often wants 0.7 × 5 = 3.5 V; use a level shifter such as the 74AHCT125"], ["3.3 V → 3.3 V", "yes", "the levels match"]] },
    { t: "figure", fig: "levelshift", caption: "For a slow signal in one direction, a divider is enough: 5 V × 2 / 3 = 3.3 V." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-datasheets", questions: [
      { q: "Two lines cross on a schematic, without a dot. Are they connected?", options: ["Yes", "No", "Only when they have the same colour"], answer: 1, tag: "nets", explain: "No dot, no connection. That is why good drawings avoid four-way crossings with a dot: a smudge would change the circuit." },
      { q: "A sensor lists: supply 1.8 to 3.6 V, absolute maximum 4.0 V. You have 3.9 V. Is that fine?", options: ["Yes, it is under the maximum", "No, the sensor is only specified up to 3.6 V"], answer: 1, tag: "absmax", explain: "Between 3.6 V and 4.0 V it may survive, but nobody promises that it measures correctly, or for how long." },
      { q: "An HC-SR04 distance sensor runs on 5 V and has a 5 V *echo* output. How do you connect it to an ESP32?", options: ["Directly, it is only a signal", "Through a divider of 1 kΩ and 2 kΩ", "With a pull-up to 5 V"], answer: 1, tag: "levels", explain: "The ESP32 inputs are not made for 5 V. The divider makes 3.3 V of it." },
      { q: "Which column do you use to calculate the battery life in the worst case?", options: ["typ", "max", "min"], answer: 1, tag: "absmax", explain: "Typical is what an average part does at room temperature. Your design should also work with the worst part." },
    ] },
    { t: "exercise", id: "ex-datasheet", lang: "text", title: "A datasheet in ten minutes", task: ["Open the datasheet of the BME280, a sensor for temperature, humidity and pressure (search for *BME280 datasheet Bosch*). Set a timer for ten minutes and find: the supply voltage, the interface and the addresses, the current while measuring and asleep, the accuracy of the temperature, and what to do with the pins `CSB` and `SDO` for I2C.", "Can it be connected to an ESP32 directly? And to an Arduino UNO R3?"], hints: ["Search in the PDF for *operating conditions*, *I2C address*, *CSB*.", "For the UNO, think about both the supply and the signal levels."], solution: `Supply     1.71 to 3.6 V (VDD); interface 1.2 to 3.6 V (VDDIO)
Interface  I2C (up to 3.4 MHz) or SPI (up to 10 MHz)
Address    0x76 with SDO to GND, 0x77 with SDO to VDDIO
Current    3.6 µA at one measurement of everything per second; 0.1 µA asleep
Accuracy   temperature about ±1 °C (0 to 65 °C)
CSB        to VDDIO to choose I2C; SDO must not be left floating

ESP32      directly: both are 3.3 V parts
UNO R3     not the bare chip: supply and I2C levels would be 5 V.
           Use a module with a regulator and level shifter.`, explainSolution: "Cheap modules differ: some have the regulator and level shifter, some don't. Look at the module, or find its schematic, before you connect 5 V." },
  ],
});
