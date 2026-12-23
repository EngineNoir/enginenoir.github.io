/*
 * part1.js: lessons 1–3 of "Electronics in depth": electricity, circuits, safety and tools.
 *
 * The format of a lesson and of its blocks is explained at the top of js/pydeep/content/part1.js.
 * What this course adds or does differently:
 *   { t: "figure", fig, caption }            a schematic from js/electronics/figures.js
 *   { t: "lab", id, lab, title, text, tryThis? }   an interactive lab from js/electronics/labs.js
 *   { t: "code", ..., stop }                 a sketch. tools/electronics-record.js compiles every sketch
 *        with a small imitation of the Arduino core, runs setup(), then loop() until `stop` milliseconds
 *        (default 0: only setup()), and records what Serial prints.
 *        run: false: compile only (it needs real hardware). check: false: don't compile (a fragment).
 *   exercise: no tests; lang: "text" for a solution that is a calculation.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 1. electricity */
Course.lessons.push({
  id: "electricity",
  part: "basics",
  title: "Voltage, current, resistance and power",
  summary: "The four quantities behind every circuit, Ohm's law, and why things get hot.",
  intro: "Nearly everything in this course comes back to four quantities and two short formulas. Get a feeling for them now, and the rest is mostly applying them.",
  goals: ["say what voltage, current and resistance are, and in which units", "use Ohm's law in all three directions", "calculate power, and tell whether a part will overheat", "read and write values such as 4.7 kΩ, 20 mA and 100 nF"],
  ideas: ["Collect five chargers and power supplies at home. Read the voltage and maximum current from each label and calculate the maximum power.", "A phone battery says 3.85 V and 4000 mAh. How much energy is that in watt-hours? How long could it feed a 60 mA circuit?", "Work out the resistance of a 230 V, 2000 W kettle from its label (on paper only)."],
  blocks: [
    { t: "h", id: "quantities", text: "The four quantities" },
    { t: "p", text: "Matter is full of electric charge. In a metal, some electrons can move freely. When something pushes them all the same way, you have an electric current." },
    { t: "table", head: ["Quantity", "Symbol", "Unit", "What it is"], rows: [
      ["Voltage", "V (or U)", "volt (V)", "How hard charge is pushed: the energy per unit of charge **between two points**"],
      ["Current", "I", "ampere (A)", "How much charge passes per second: 1 A is 1 coulomb per second"],
      ["Resistance", "R", "ohm (Ω)", "How strongly something opposes the current"],
      ["Power", "P", "watt (W)", "Energy per second: how fast heat, light or movement is made"],
    ] },
    { t: "p", text: "One coulomb is about 6.24 × 10¹⁸ electrons, so even a small current is a crowd [@nistampere]. Water in pipes is a helpful picture: voltage is the pressure difference, current is the flow, resistance is a narrow piece of pipe. The picture has limits: cut a pipe and water runs out, cut a wire and the current simply stops." },
    { t: "note", kind: "warn", title: "Voltage is always between two points", text: "\"This pin is at 5 V\" is short for \"5 V higher than ground\". Ground (GND) is just the point we agree to call 0 V. Current goes *through* a part, voltage is *across* it." },
    { t: "p", text: "We draw current from plus to minus. This is the **conventional current**. Electrons are negative and drift the other way, but every formula and every arrow in a symbol uses the conventional direction [@osxcurrent]." },
    { t: "h", id: "ohm", text: "Ohm's law" },
    { t: "p", text: "For a resistor, the current is proportional to the voltage [@osxohm]:" },
    { t: "table", head: ["You want", "Formula", "Example"], rows: [
      ["the current", "I = V / R", "5 V across 1 kΩ → 5 / 1000 = 0.005 A = 5 mA"],
      ["the voltage", "V = I × R", "20 mA through 220 Ω → 0.02 × 220 = 4.4 V"],
      ["the resistance", "R = V / I", "3 V and 10 mA → 3 / 0.01 = 300 Ω"],
    ] },
    { t: "p", text: "Use base units (volts, amperes, ohms) in the formula and convert at the end. One handy shortcut: **volts divided by kilo-ohms gives milliamperes**." },
    { t: "note", kind: "deeper", text: "Ohm's law describes resistors and wires, not everything. An LED, a transistor or a motor doesn't have one fixed resistance: double the voltage on an LED and the current doesn't double, it explodes. Lesson 5 is about those parts." },
    { t: "h", id: "power", text: "Power and heat" },
    { t: "p", text: "Power is voltage times current: **P = V × I**. Put Ohm's law into it and you also get P = I² × R and P = V² / R [@osxpower]. In a resistor all of that power becomes heat, so every part has a maximum. The common small resistors are rated for ¼ W." },
    { t: "lab", id: "lab-ohm", lab: "ohm", title: "One resistor, one voltage", text: "Move the sliders and watch the current and the heat.", tryThis: ["Set 5 V and find the lowest resistance that keeps a ¼ W resistor safe.", "Double the voltage. What happens to the current? And to the power?"] },
    { t: "p", text: "Doubling the voltage doubles the current **and** multiplies the power by four. That is why a circuit that is fine on 5 V can burn on 12 V." },
    { t: "h", id: "prefixes", text: "Prefixes" },
    { t: "table", head: ["Prefix", "Means", "You will see it in"], rows: [["M (mega)", "× 1 000 000", "1 MΩ, 16 MHz"], ["k (kilo)", "× 1 000", "10 kΩ"], ["m (milli)", "÷ 1 000", "20 mA, 3.3 mV"], ["µ (micro)", "÷ 1 000 000", "10 µA, 100 µF"], ["n (nano)", "÷ 1 000 000 000", "100 nF"], ["p (pico)", "÷ 1 000 000 000 000", "22 pF"]] },
    { t: "p", text: "On schematics the prefix often replaces the decimal point, because a printed dot is easily lost: `4k7` is 4.7 kΩ, `2R2` is 2.2 Ω, `3V3` is 3.3 V." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-ohm", questions: [
      { q: "A 1 kΩ resistor is connected to 3.3 V. How much current flows?", options: ["0.33 mA", "3.3 mA", "33 mA", "3.3 A"], answer: 1, tag: "units", explain: "3.3 V / 1 kΩ = 3.3 mA. Volts divided by kilo-ohms gives milliamperes." },
      { q: "A power supply says *5 V, 3 A*. Your board needs 5 V and uses 0.2 A. What happens when you connect it?", options: ["The supply pushes 3 A into the board and destroys it", "The board takes 0.2 A and works", "The board gets too little current"], answer: 1, tag: "supply-current", explain: "The supply sets the **voltage**; the circuit decides how much **current** it takes. The 3 A is the maximum the supply can deliver. Too much *voltage* would destroy the board." },
      { q: "A 100 Ω resistor is connected to 12 V. Is a ¼ W resistor good enough?", options: ["Yes, it makes 0.12 W", "No, it makes 1.44 W", "No, it makes 12 W"], answer: 1, tag: "power", explain: "P = V² / R = 144 / 100 = 1.44 W, almost six times the limit. It will smell, discolour and fail." },
      { q: "What does `4k7` next to a resistor mean?", options: ["47 kΩ", "4.7 kΩ", "4 kΩ, 7% tolerance"], answer: 1, tag: "units", explain: "The k stands where the decimal point would be: 4.7 kΩ." },
    ] },
    { t: "exercise", id: "ex-heater", lang: "text", title: "A hand warmer", task: ["You want to make a hand warmer from resistors on a 5 V USB port that may deliver 500 mA. It should make about 2 W of heat.", "Which total resistance do you need? How much current does it take? Can you build it from ordinary ¼ W resistors of 100 Ω, and how many do you need?"], hints: ["You know P and V. Which form of the power formula has only P, V and R?", "Resistors side by side (in parallel) each get the full 5 V. How much heat does one 100 Ω resistor make?"], solution: `R = V² / P = 25 / 2 = 12.5 Ω
I = P / V = 2 / 5 = 0.4 A        (under the 500 mA limit)

One 100 Ω resistor on 5 V:
  P = 25 / 100 = 0.25 W          (exactly at its limit: too hot for comfort)
  8 in parallel: 8 × 0.25 = 2 W, 100 / 8 = 12.5 Ω

Better: 16 resistors of 200 Ω.
  P = 25 / 200 = 0.125 W each    (half of the rating)
  16 × 0.125 = 2 W, 200 / 16 = 12.5 Ω`, explainSolution: "Staying at about half of the maximum rating is a habit called **derating**. Parts live longer and small mistakes don't destroy them." },
  ],
});

/* ================================================================ 2. circuits */
Course.lessons.push({
  id: "circuits",
  part: "basics",
  title: "Circuits: Kirchhoff, series, parallel and dividers",
  summary: "How current and voltage share themselves out, and the voltage divider you will use everywhere.",
  intro: "One resistor is easy. Real circuits have many parts, and two rules by Gustav Kirchhoff tell you how current and voltage divide between them.",
  goals: ["explain why a circuit must be a closed loop", "apply Kirchhoff's current and voltage laws", "calculate resistors in series and in parallel", "design a voltage divider, and know when not to use one"],
  ideas: ["Make as many different resistances as you can with three 10 kΩ resistors. There are seven, if you may leave some out. Check them with a multimeter.", "Measure a battery without a load, and then with a 100 Ω resistor connected for a moment. Calculate its internal resistance from the difference.", "Design a divider that turns 0–12 V into 0–3 V and takes less than 0.1 mA."],
  blocks: [
    { t: "h", id: "loop", text: "Current needs a closed loop" },
    { t: "figure", fig: "loop", caption: "The simplest useful circuit. Open the switch anywhere in the loop and the current stops everywhere at once." },
    { t: "p", text: "Current leaves the plus side of the source and must be able to come back to the minus side. A part with only one wire connected does nothing. When a circuit does not work, the first question is always: *where is the loop?*" },
    { t: "p", text: "A loop with almost no resistance is a **short circuit**. By Ohm's law the current becomes huge, limited only by the source and the wires. That is how wires melt and batteries catch fire." },
    { t: "h", id: "kirchhoff", text: "Kirchhoff's two laws" },
    { t: "list", items: ["**Current law:** at any point where wires meet, the current that flows in equals the current that flows out. Charge doesn't pile up or disappear.", "**Voltage law:** go around any closed loop and add up the rises and drops in voltage. The total is zero. What the battery gives, the parts use up [@osxkirchhoff]."] },
    { t: "p", text: "Take the loop above with a red LED that keeps about 2 V. The battery gives 5 V, so 5 − 2 = 3 V must be left for the resistor. Ohm's law then gives the current: 3 V / 330 Ω ≈ 9 mA. The LED carries the same 9 mA, because there is only one path. That is a complete circuit analysis." },
    { t: "h", id: "series", text: "Series and parallel" },
    { t: "figure", fig: "seriesparallel", caption: "In series there is one path, so the current is the same. In parallel both parts sit between the same two points, so the voltage is the same." },
    { t: "table", head: ["", "Series", "Parallel"], rows: [["Same for all parts", "current", "voltage"], ["Total resistance", "R = R1 + R2", "R = (R1 × R2) / (R1 + R2)"], ["Compared with the parts", "larger than the largest", "smaller than the smallest"], ["Two equal resistors", "double", "half"]] },
    { t: "p", text: "More than two in parallel: 1/R = 1/R1 + 1/R2 + 1/R3 [@osxseries]. Adding a parallel path always lowers the total resistance, because you give the current one more way through." },
    { t: "h", id: "divider", text: "The voltage divider" },
    { t: "figure", fig: "divider", caption: "Two resistors in series split the input voltage in the ratio of their resistances." },
    { t: "p", text: "The same current flows through both resistors, so the voltage divides in proportion: **Vout = Vin × R2 / (R1 + R2)**. You use it to bring a battery voltage into the range of an input, to read a light sensor, and to set a reference." },
    { t: "p", text: "There is a catch. Whatever you connect to Vout stands in parallel with R2 and changes the ratio. This is called **loading**." },
    { t: "lab", id: "lab-divider", lab: "divider", title: "A divider with and without load", text: "Choose the resistors, then connect something to the output.", tryThis: ["Make 5 V into 3.3 V with values you can buy: 1 kΩ and 2 kΩ, or 10 kΩ and 20 kΩ.", "Put a 1 kΩ load on a divider of two 10 kΩ resistors.", "Lower both resistors until the 1 kΩ load hardly matters. What does the divider itself now waste?"] },
    { t: "note", kind: "warn", text: "Never use a divider as a power supply. It only holds its voltage when the load takes far less current than the divider itself. A rule of thumb: at least ten times less. To power something, use a regulator (lesson 6)." },
    { t: "h", id: "internal", text: "Real sources sag" },
    { t: "p", text: "A real battery behaves like an ideal one with a small resistor inside: its **internal resistance** [@osxemf]. A 9 V block battery may have a few ohms. Draw 500 mA through 2 Ω and you lose 1 V inside the battery. That is why a motor that starts can make your microcontroller reset: the supply dips for everyone." },
    { t: "note", kind: "deeper", title: "Going deeper: Thévenin", text: "Every network of sources and resistors with two terminals behaves like **one** voltage source with **one** series resistor. For a divider that source is the unloaded Vout, and the resistor is R1 parallel to R2. Two 10 kΩ resistors on 5 V act like 2.5 V behind 5 kΩ. With that you can predict any load with a single Ohm's law step." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-circuits", questions: [
      { q: "Two 10 kΩ resistors divide 5 V. You connect a 10 kΩ load to the output. What is the output voltage?", options: ["2.5 V", "1.67 V", "1.25 V", "3.33 V"], answer: 1, tag: "loading", explain: "The load and R2 in parallel are 5 kΩ. So 5 V × 5 / (10 + 5) = 1.67 V." },
      { q: "You put a second resistor in parallel with the first. The total resistance …", options: ["goes up", "goes down", "stays the same if they are equal"], answer: 1, tag: "parallel", explain: "An extra path makes it easier for current to flow, so the total resistance is lower than that of either resistor." },
      { q: "In a loop with a resistor and an LED, is the current *after* the resistor smaller than before it?", options: ["Yes, the resistor uses some of it up", "No, it is the same everywhere in the loop"], answer: 1, tag: "current-used-up", explain: "Current is not used up: the same charge goes around. What drops across the resistor is **voltage**." },
      { q: "It follows that the resistor of an LED may be placed …", options: ["only before the LED (the plus side)", "only after the LED (the minus side)", "on either side"], answer: 2, tag: "current-used-up", explain: "One loop, one current. On either side it limits the current just as well." },
    ] },
    { t: "exercise", id: "ex-battery-divider", lang: "text", title: "Measure a battery with a 3.3 V board", task: ["You want an ESP32 to measure a lithium battery of 3.0 to 4.2 V. The input should not see more than about 2.4 V, and the divider is connected all the time, so it should take less than 10 µA.", "Choose R1 and R2 from the usual values (10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 and their multiples)."], hints: ["What total resistance gives 10 µA at 4.2 V?", "The simplest ratio that keeps 4.2 V under 2.4 V is one half."], solution: `R1 + R2 ≥ 4.2 V / 10 µA = 420 kΩ

Two equal resistors halve the voltage: 4.2 V → 2.1 V
Choose R1 = R2 = 220 kΩ:
  total  440 kΩ
  current at 4.2 V = 4.2 / 440k = 9.5 µA
  output 1.5 V (empty) to 2.1 V (full)`, explainSolution: "High resistances save energy but react slowly to the sampling of the analog input. Put a 100 nF capacitor from the output to ground: it supplies the short gulp of charge that a measurement takes (lesson 10)." },
  ],
});

/* ================================================================ 3. safety and tools */
Course.lessons.push({
  id: "safety",
  part: "basics",
  title: "Safety, tools and the workbench",
  summary: "What can hurt you, what can hurt your parts, and how to use a breadboard and a multimeter.",
  intro: "Low-voltage electronics is a safe hobby if you know where the edges are. This lesson has the rules, the few tools you need, and a routine for switching on a new circuit.",
  goals: ["name what is dangerous and stay away from it", "build a circuit on a breadboard", "measure voltage, current and resistance without blowing a fuse", "switch on a new circuit in a safe order"],
  ideas: ["Measure the resistance between holes of a breadboard until you can draw its connections from memory.", "Measure your own skin resistance between two fingers, dry and wet, and calculate the current at 5 V. Never use that value for mains: a high voltage breaks through the skin, and then only a small part of the resistance on your meter is left.", "Write your own one-page checklist for switching on a new circuit, and hang it above your desk."],
  blocks: [
    { t: "h", id: "danger", text: "What is dangerous" },
    { t: "p", text: "It is current through the body that harms, and the heart is the weak spot. At mains frequency you feel about 1 mA. Around 10 to 16 mA your muscles cramp and you may be unable to let go. From about 100 mA, and under bad conditions less, the heart can lose its rhythm [@niosh; @osxsafety]. Dry skin has a high resistance, so 5 V can't push a dangerous current through it. 230 V can, easily." },
    { t: "note", kind: "warn", title: "The rules", text: ["**No mains.** Don't open, build or repair anything connected to a wall socket. If a project must switch a lamp or heater, use a certified smart plug and control that.", "**Stay on low voltage:** USB, batteries and closed, certified adapters, up to 12 or 24 V.", "**Never open** microwaves, old televisions, camera flashes or power supplies. Their capacitors stay charged long after the plug is out."] },
    { t: "p", text: "Low voltage has its own risks, and they are mostly about heat:" },
    { t: "list", items: ["**Lithium batteries** can deliver tens of amperes and burn when they are shorted, pierced, overcharged or crushed. Use cells with a protection circuit and a charger made for them [@adalipo], and never charge unattended.", "**Hot parts** burn fingers: a regulator can pass 100 °C without looking different. Hold a finger near it, not on it.", "**Soldering irons** are at 300 to 400 °C, and the smoke of the flux irritates your lungs. Ventilate, and wash your hands.", "**Electrolytic capacitors** can burst when they are connected backwards. Wear glasses when you switch on something new, and when you clip wires."] },
    { t: "h", id: "tools", text: "What you need" },
    { t: "table", head: ["To start", "Later"], rows: [["A microcontroller board with a USB **data** cable", "Soldering iron with temperature control"], ["Breadboard and jumper wires", "Adjustable bench supply with current limit"], ["Multimeter with fused current input", "Logic analyser (a cheap 8-channel one is fine)"], ["Resistors, capacitors, LEDs, buttons, a few transistors", "Oscilloscope"], ["Side cutters and a wire stripper", "Hot-air station, magnifier"]] },
    { t: "note", kind: "tip", text: "Some USB cables only have power wires. \"My board isn't found\" is very often the cable." },
    { t: "h", id: "breadboard", text: "The breadboard" },
    { t: "figure", fig: "breadboard", caption: "Yellow: the five holes of a column are one connection. The gap in the middle separates the halves, so a chip can sit across it. Red and blue: the long rails for power and ground." },
    { t: "list", items: ["Put both legs of a part in **different** columns. In the same column you short it out [@sfbreadboard].", "On many boards the long rails are interrupted in the middle. Check with the multimeter.", "Red wire for plus, black for ground, other colours for signals. You will thank yourself later.", "A breadboard is for low currents (under about 1 A) and slow signals. Loose contacts are the most common fault of all."] },
    { t: "h", id: "multimeter", text: "The multimeter" },
    { t: "table", head: ["You measure", "How", "Mind this"], rows: [["Voltage", "Probes **across** the part, circuit on", "Measure against GND unless you want one part"], ["Current", "**Open the circuit** and put the meter in the gap", "Move the red probe to the A or mA socket, and back afterwards"], ["Resistance", "Across the part, circuit **off**", "Take one leg out: other parts in parallel change the result"], ["Continuity (beep)", "Between two points, circuit **off**", "The best test for broken wires and shorts"]] },
    { t: "note", kind: "warn", text: "In the current position a meter is almost a plain wire. Put it across a battery like that and you make a short circuit through the meter. At best the fuse blows [@sfmultimeter]. Turn the meter back to voltage as soon as you have measured a current." },
    { t: "h", id: "power-on", text: "Switching on a new circuit" },
    { t: "olist", items: ["Compare the circuit with the schematic, wire by wire. Look at the direction of LEDs, diodes, electrolytic capacitors and chips.", "With the power off, measure from plus to ground. A beep means a short: find it first.", "If you have a bench supply, set the voltage and limit the current to a little more than you expect.", "Switch on, one hand near the switch. Look, smell, feel for heat. Anything odd: off, then think.", "Measure the supply voltage at the chip itself, not at the supply.", "Only now test the function, one block at a time."] },
    { t: "p", text: "Change wires only with the power off. And touch something grounded before you pick up bare chips: static electricity you don't even feel can damage them." },
    { t: "h", id: "practice", text: "Practice" },
    { t: "quiz", id: "q-safety", questions: [
      { q: "You want to know how much current an LED circuit takes. Where does the meter go?", options: ["Across the LED, in the A position", "In the loop, in place of a wire", "Across the battery, in the A position"], answer: 1, tag: "ammeter", explain: "Current is measured in series: the current has to go through the meter. Across the LED or the battery the meter is a short circuit." },
      { q: "You measure a 10 kΩ resistor in a circuit and read 3.2 kΩ. What is the most likely reason?", options: ["The resistor is broken", "Other parts in the circuit are parallel to it", "The battery of the meter is empty"], answer: 1, tag: "parallel", explain: "The meter sees every path between its probes. Take one leg out of the circuit and measure again." },
      { q: "Your project should switch a 230 V lamp. What do you do?", options: ["Put a relay module on the breadboard", "Use a certified smart plug and control it over the network", "Use a big MOSFET"], answer: 1, tag: "mains", explain: "Bare relay modules and breadboards have no insulation that you can trust your life to. A certified plug keeps the mains part closed." },
      { q: "Which mistake makes all current skip a resistor on a breadboard?", options: ["The resistor is backwards", "Both legs are in the same column", "The legs are too long"], answer: 1, tag: "breadboard", explain: "The five holes of a column are connected, so the resistor is shorted. (A resistor has no direction.)" },
    ] },
    { t: "exercise", id: "ex-first-loop", lang: "text", title: "Build and measure your first loop", task: ["Build the loop of lesson 2 on a breadboard: the 5 V pin of your board (or 3.3 V), a 330 Ω resistor, an LED, and back to GND.", "First **calculate** the voltage across the resistor and the current. Then measure three voltages: supply, resistor, LED. Do they obey Kirchhoff's voltage law? Calculate the current from the voltage across the resistor."], hints: ["The long leg of an LED is the plus side.", "You don't need to open the circuit for the current: measure the voltage across the resistor and use Ohm's law."], solution: `Example with 5 V and a red LED:

expected: LED 2.0 V, resistor 5 − 2 = 3 V, I = 3 / 330 = 9.1 mA

measured: supply   5.04 V
          resistor 3.11 V
          LED      1.93 V      3.11 + 1.93 = 5.04   ✓
          I = 3.11 / 330 = 9.4 mA`, explainSolution: "Measuring current through the voltage across a known resistor is what professionals do too: no rewiring, no blown fuse. A resistor used for this is called a **shunt**." },
  ],
});
