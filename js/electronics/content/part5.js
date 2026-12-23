/* part5.js: lessons 17–18 of "Electronics in depth": debugging, and from breadboard to PCB. See part1.js for the format. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 17. debugging */
Course.lessons.push({
  id: "debugging",
  part: "make",
  title: "Finding faults",
  summary: "A method that works, the right instrument, and a table of symptoms.",
  intro: "Nothing works the first time, also not for professionals. What they have is a method: measure, don't guess.",
  goals: ["look for a fault step by step", "choose between multimeter, serial monitor, logic analyser and oscilloscope", "recognise common symptoms", "write a useful question when you're stuck"],
  ideas: ["Ask somebody to build a fault into your working circuit, and find it with measurements only. Then swap roles.", "Keep a logbook for one project: every fault, how you found it, how you could have found it sooner.", "Record a button press with a logic analyser or oscilloscope and measure its bounce."],
  blocks: [
    { t: "h", id: "method", text: "The method" },
    { t: "olist", items: ["**Describe** what you expect and what you see. *It doesn't work* is not a description.", "**Power first.** Measure the supply at the pins of the chip, under load. Then ground. Then heat.", "**Go back** to the last version that worked. What is different?", "**Halve the problem.** Measure in the middle of the chain. Good? The fault is behind it. Bad? Before it.", "**Change one thing at a time**, and write it down.", "**Explain** the fault before you call it solved. A fault that disappears by itself comes back by itself."] },
    { t: "note", kind: "tip", text: "Keep a tiny test sketch for each part: only the display, only the sensor. If that works, your wiring is right and the fault is in the large program. That one step halves nearly every problem." },
    { t: "h", id: "instruments", text: "The right instrument" },
    { t: "table", head: ["Instrument", "Shows", "Doesn't show"], rows: [["Multimeter", "steady voltages, connections, shorts", "anything fast: a dip of 1 ms is invisible"], ["Serial monitor", "what your program *thinks*", "what really happens on the wires"], ["Logic analyser", "digital signals over time; reads UART, I2C and SPI for you", "voltage levels, noise"], ["Oscilloscope", "the real shape of the voltage: dips, ringing, noise", "long messages, conveniently"], ["Debugger (JTAG/SWD)", "variables and call stack while the program stands still", "problems that depend on time"]] },
    { t: "p", text: "Let a logic analyser sample at least four times as fast as the signal: at least 2 MHz for 400 kHz I2C. With an oscilloscope, connect the ground clip only to ground: in most scopes it is connected to the protective earth." },
    { t: "h", id: "symptoms", text: "Symptoms and suspects" },
    { t: "table", head: ["Symptom", "Look here first"], rows: [["Board isn't found", "cable without data wires, driver, wrong port"], ["Restarts at random", "supply dips (motor, Wi-Fi), watchdog, stack overflow: print the reset reason"], ["Input changes by itself", "floating pin, no shared ground, long wires"], ["Works when you touch it", "floating input, loose contact, bad solder joint, missing ground"], ["I2C finds nothing", "SDA and SCL swapped, no pull-ups, no power, wrong voltage"], ["Garbage on serial", "baud rate, voltage level"], ["Part gets hot", "reversed, shorted, two outputs against each other"], ["Works on USB, not on the battery", "supply too weak or too low, ground missing"], ["Fails after days", "memory leak, `millis` rollover, Wi-Fi that never reconnects"]] },
    { t: "h", id: "logging", text: "Good messages" },
    { t: "p", text: "Print *what*, *where* and *when*, with the unit. `712` tells you nothing tomorrow." },
    { t: "code", id: "ex-log", title: "A small log function", code: `#define LOG(fmt, ...) do { \\
    char text[80]; \\
    snprintf(text, sizeof text, "[%lu] %s: " fmt, (unsigned long)millis(), __func__, ##__VA_ARGS__); \\
    Serial.println(text); \\
  } while (0)

void readSoil() {
  int raw = 712;
  LOG("raw=%d limit=%d -> %s", raw, 600, raw > 600 ? "dry" : "wet");
}

void setup() {
  Serial.begin(115200);
  LOG("start, version %s", "1.4.0");
  delay(250);
  readSoil();
}

void loop() {}`, after: "Time, function, value, limit and decision on one line. Always print the version at the start: you will wonder which one is on that device." },
    { t: "note", kind: "warn", text: "Printing changes the timing. A fault that disappears when you add `Serial.println` is a timing fault. Then set a free pin HIGH and LOW around the suspicious piece, and look with a logic analyser: that costs a few microseconds at most." },
    { t: "h", id: "asking", text: "Asking for help" },
    { t: "p", text: "Write down: the goal, the schematic (a drawing, not only a photo of wires), the exact board, the smallest sketch that shows the fault, what you measured, and what you tried. Half of the time you find the answer while writing." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-debug", questions: [
      { q: "A circuit that worked yesterday is dead. What do you measure first?", options: ["The signal on the display's data wire", "The supply voltage at the chip", "The value of the resistors"], answer: 1, tag: "power-first", explain: "Without the right supply all other measurements mean nothing. It takes ten seconds." },
      { q: "The multimeter shows a steady 3.3 V, yet you suspect that the supply dips when Wi-Fi starts. How do you check?", options: ["Measure again, more precisely", "With an oscilloscope: one-shot trigger just below 3.3 V", "With a logic analyser"], answer: 1, tag: "instrument", explain: "A multimeter averages over a large part of a second. An oscilloscope catches the dip of a fraction of a millisecond." },
      { q: "You changed the cable, the library and the resistor, and now it works. What is your problem?", options: ["None, it works", "You don't know which of them was the cause"], answer: 1, tag: "one-change", explain: "Undo the changes one at a time until it fails again. Then you know, and you won't have the same fault next month." },
      { q: "An input works when you hold your finger near it. What does that suggest?", options: ["The chip is too cold", "The input is floating, or a ground is missing"], answer: 1, tag: "floating", explain: "Your body brings interference and capacitance to the wire. A connected input with a firm level doesn't notice that." },
    ] },
    { t: "exercise", id: "ex-hunt", lang: "text", title: "The restarting greenhouse", task: ["A greenhouse controller (ESP32, a 5 V pump with MOSFET, a humidity sensor on 2 m of cable by I2C, all on one 5 V, 1 A adapter) restarts a few times a day, mostly when the pump starts. And sometimes the sensor reads nothing until the next restart.", "Make a plan: what do you measure, in which order, and what does each result tell you? Which changes do you expect to make?"], hints: ["There may be two separate faults.", "I2C was designed for distances within a device."], solution: `Fault 1: restarts
  1  Print esp_reset_reason() at the start.
       brownout → supply     task watchdog → code
  2  Oscilloscope on the 5 V and 3.3 V at the ESP32, trigger on a dip,
     switch the pump. Is there a dip?
  3  Test: pump on its own supply (shared ground). Gone? Then proven.
  Changes: 5 V, 3 A supply; 1000 µF at the pump; thick, separate wires
           for the pump; check the flyback diode.

Fault 2: silent sensor
  1  After a failure: measure SDA and SCL. Is one of them stuck LOW?
       → a transfer was interrupted and the sensor is still waiting
  2  Look at the edges with the oscilloscope: slow and round over 2 m?
  Changes: 2.2 kΩ pull-ups, 50 to 100 kHz, or a sensor with a sturdier
           connection (RS-485, 1-Wire); restart bus and sensor
           in the code after three failures.`, explainSolution: "The faults are related: pump noise can disturb the I2C bus. Solve the supply first and see what remains." },
  ],
});

/* ================================================================ 18. PCB */
Course.lessons.push({
  id: "pcb",
  part: "make",
  title: "From breadboard to a board of your own",
  summary: "Soldering, designing a PCB, layout rules, and making it last.",
  intro: "A circuit on a breadboard is a sketch. If you want to keep it, solder it. And a printed circuit board of your own is cheaper and easier than most people think.",
  goals: ["make a good solder joint and recognise a bad one", "follow the steps from schematic to finished PCB", "apply the most important layout rules", "test a first board safely"],
  ideas: ["Solder a simple circuit on perfboard before you order your first PCB.", "Open the KiCad files of an open-source board (Adafruit and SparkFun publish theirs) and find the decoupling capacitors, the ground plane and the antenna.", "Design a tiny PCB: a USB-C connector, a fuse, an LED with a resistor. Order it and build it."],
  blocks: [
    { t: "h", id: "soldering", text: "Soldering" },
    { t: "olist", items: ["Set the iron to about 350 °C for leaded solder, a little higher for lead-free. Clean the tip and put a little solder on it.", "Heat the **pad and the leg together**, for about two seconds.", "Bring the solder to the joint, not to the iron. It flows by itself when the metal is hot enough.", "Take the solder away, then the iron, and keep everything still."] },
    { t: "p", text: "A good joint is smooth and shaped like a small volcano. A ball on top means that the pad was too cold, a dull and rough joint that it moved while it cooled [@adasolder]. **Flux** solves most problems. Ventilate, and wash your hands afterwards, certainly with leaded solder." },
    { t: "h", id: "steps", text: "From idea to board" },
    { t: "olist", items: ["**Prototype** on a breadboard until everything works.", "**Schematic** in KiCad [@kicadstart]. Run the electrical rules check (ERC).", "**Footprints:** the exact shape of each part. Compare them with the datasheet, and print the board at 1:1 on paper to lay your parts on it.", "**Placement:** connectors and mounting holes first, then the chip, then its capacitors. This decides 80% of the quality.", "**Routing**, then the design rules check (DRC) with the limits of your manufacturer.", "**Check**, preferably by somebody else, a day later.", "**Order:** Gerber files; optionally with assembly. Five small boards cost little more than the postage."] },
    { t: "h", id: "layout", text: "Layout rules that matter" },
    { t: "list", items: ["**An unbroken ground plane.** Fill one whole layer with ground. Current always returns to its source, and at high frequencies it follows the path right under the signal. If you cut the plane there, the current makes a detour, and that loop becomes an antenna [@groundlayout].", "**Decoupling capacitors next to the pins**, with a short path to ground.", "**Keep loops of large, fast currents small:** the input capacitor, switch and coil of a buck converter sit right beside each other. Copy the layout from the datasheet [@bucklayout].", "**Wide tracks for power.** For 1 A on an outer layer of normal copper, take about 0.5 mm or more; for signals 0.2 to 0.25 mm is fine.", "**No copper under the antenna** of an ESP32 module; let it stick out over the edge of the board [@esphw].", "**Heat needs copper:** the metal tab of a regulator belongs on a large area with many vias.", "**Protection at the edge:** ESD diodes at USB and other connectors, right by the connector."] },
    { t: "h", id: "testable", text: "Make it testable" },
    { t: "list", items: ["Test points for every supply voltage, ground and the important buses.", "An LED on 3.3 V (with a jumper, if it runs on a battery) and one that the firmware controls.", "Connectors that only fit one way. Label them on the board: name, voltage, plus and minus.", "A version number and date on the board.", "Pads for parts you may need: a resistor of 0 Ω in series lets you change your mind.", "The reset and boot button, or at least their pads."] },
    { t: "h", id: "first", text: "The first board" },
    { t: "p", text: "Don't solder everything at once. First look for shorts between supply and ground **without** parts. Then build the power supply and measure it. Then the microcontroller: can you upload a program? Then block after block. If something is wrong, you know where." },
    { t: "note", kind: "deeper", title: "Going deeper: selling it", text: "If you sell electronics in the EU, you declare that it meets the rules (CE marking). For equipment with Wi-Fi or Bluetooth that is the Radio Equipment Directive [@red], among others. Since August 2025 it also sets cybersecurity requirements for devices that connect to the internet [@redcyber]. A pre-certified radio module saves much of the work, but not all of it. For your own use at home you don't need this, but the sense behind it applies: no interference, no fire." },
    { t: "h", id: "checklist", text: "A checklist before you order" },
    { t: "list", items: ["Does every chip have its decoupling capacitors, and every unused input a level?", "Are strapping, enable and reset pins connected as the datasheet asks?", "Is the voltage right everywhere? Are the levels between chips right?", "Is there a flyback diode for every coil, and a pull-down on every gate?", "Is the power input protected against a reversed connection and shorts?", "Do footprints and pin numbers match the datasheet? Is pin 1 marked?", "Can you program and measure it when it's in its case?", "Can it get warm somewhere, and where does that heat go?"] },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-pcb", questions: [
      { q: "On a two-layer board, what do you do with the bottom layer?", options: ["As many signals as possible", "Mainly an unbroken ground plane", "Nothing"], answer: 1, tag: "ground-plane", explain: "The return current then flows right under each signal. It gives less noise, less radiation, and makes routing easier: ground is everywhere." },
      { q: "A solder joint is a round ball that sits on the pad. What happened?", options: ["Too much heat", "The pad didn't get hot enough, so the solder didn't flow", "Too little solder"], answer: 1, tag: "solder", explain: "Heat the pad and the leg together, add flux, and let it flow again." },
      { q: "Your new board has a short between 3.3 V and GND. All parts are on it. What would have made this easier?", options: ["A larger board", "Building and testing it in blocks, starting with the power supply", "Thicker solder"], answer: 1, tag: "power-first", explain: "Then the short would be in the last block you added. Now you have to look for it with a meter, or feel what gets warm with a limited current." },
      { q: "Where do you put an ESP32 module on your board?", options: ["In the middle, on the ground plane", "At the edge, with the antenna over the edge or without copper around it"], answer: 1, tag: "antenna", explain: "Copper near the antenna detunes it, and the range drops sharply." },
    ] },
    { t: "exercise", id: "ex-review", lang: "text", title: "Review a design", task: ["A friend shows you a design: a 12 V adapter → AMS1117-3.3 → ESP32 with Wi-Fi. A relay coil (12 V, 40 mA) is switched by a 2N2222, whose base is connected directly to GPIO 12. There is one 100 nF capacitor, next to the 12 V connector. The ESP32 sits in the middle of the board.", "Find at least six problems, and give the solution for each."], hints: ["Calculate the heat in the regulator.", "Look at each connection of the transistor, and at the pin that was chosen.", "What happens to the relay while the ESP32 starts?"], solution: `1  Heat: (12 − 3.3) × 0.1 to 0.5 A = 0.9 to 4.4 W in a small regulator
     → buck converter from 12 V to 3.3 V
2  No base resistor: the pin and the transistor are overloaded
     → 1 kΩ: (3.3 − 0.7) / 1000 = 2.6 mA, enough for 40 mA
3  GPIO 12 is a strapping pin
     → use GPIO 25, 26 or 27
4  No flyback diode across the coil
     → 1N4007 or 1N4148, stripe to +12 V
5  Decoupling is missing
     → 100 nF and 10 µF right next to the ESP32's 3.3 V pin,
       plus the capacitors that the converter asks for
6  Antenna in the middle of the copper
     → module at the edge, no copper around the antenna
7  Base floats during the start
     → 10 kΩ from base to GND
8  No protection at the 12 V input
     → fuse, and a diode or P-MOSFET against reversed polarity`, explainSolution: "If you found six of these, you can review the designs of others, and your own. Every point comes from an earlier lesson. That is what embedded design is: many small, simple rules, all applied at the same time." },
  ],
});
