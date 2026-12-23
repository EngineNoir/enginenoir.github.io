/*
 * labs.js: the interactive labs of "Electronics in depth". Everything is calculated in the browser
 * with the ideal formulas of the lessons; where a lab assumes a number (such as the thermal
 * resistance of a regulator), its text says so.
 *
 *   { t: "lab", lab: "<name>", title, text, tryThis?: [...] }   a block in a lesson
 *
 * A lab is LABS.<name> = (ui) => draw: it makes its controls with ui.slider and ui.select, and
 * returns a function that is called after every change and fills the read-outs and the drawing:
 *   ui.slider(label, { min, max, value, unit | show, log?, step? }) → () => number
 *   ui.select(label, [[value, text], ...], value)                   → () => value
 *   ui.out([[label, value, state?], ...])   read-outs; state "good" | "bad"
 *   ui.say(text, state?)                    one line of advice (rich text)
 *   ui.draw(svg)                            the drawing
 */
window.Course = window.Course || {};

(function () {
  const { el, T } = Course;
  const { s, path, text, svg, local } = Course.schematic; // local: a decimal comma on the Dutch page

  /* 0.0047, "A" → "4.7 mA" */
  function si(value, unit) {
    if (!value) return "0 " + unit;
    const PREFIX = [[1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];
    const rounded = Number(value.toPrecision(3));
    const [size, prefix] = PREFIX.find(([p]) => Math.abs(rounded) >= p * 0.9999999) || PREFIX[PREFIX.length - 1];
    return `${Number((rounded / size).toPrecision(3))} ${prefix}${unit}`;
  }
  const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
  /* the next E12 value at or above r */
  function e12Up(r) {
    for (let d = 1e-1; d < 1e7; d *= 10) for (const v of E12) if (v * d >= r * 0.99999) return Number((v * d).toPrecision(2));
    return r;
  }
  Course.electronics = { si, e12Up };

  const LABS = {
    ohm(ui) {
      const V = ui.slider(T("Voltage V", "Spanning V"), { min: 0, max: 24, step: 0.1, value: 5, unit: "V" });
      const R = ui.slider(T("Resistance R", "Weerstand R"), { min: 1, max: 1e6, log: true, value: 220, unit: "Ω" });
      return () => {
        const I = V() / R();
        const P = V() * I;
        ui.out([[T("Current I = V / R", "Stroom I = V / R"), si(I, "A")], [T("Power P = V × I", "Vermogen P = V × I"), si(P, "W"), P > 0.25 ? "bad" : "good"]]);
        ui.say(P > 0.25 ? T("An ordinary ¼ W resistor would overheat here. Use a higher resistance, a lower voltage or a bigger resistor.", "Een gewone weerstand van ¼ W zou hier te heet worden. Neem een hogere waarde, een lagere spanning of een grotere weerstand.") : P > 0.125 ? T("Within ¼ W, but over half of it: the resistor gets noticeably warm.", "Onder de ¼ W, maar boven de helft: de weerstand wordt merkbaar warm.") : T("An ordinary ¼ W resistor stays cool.", "Een gewone weerstand van ¼ W blijft koel."), P > 0.25 ? "bad" : null);
      };
    },

    divider(ui) {
      const Vin = ui.slider("Vin", { min: 1, max: 24, step: 0.1, value: 5, unit: "V" });
      const R1 = ui.slider("R1", { min: 100, max: 1e6, log: true, value: 1e4, unit: "Ω" });
      const R2 = ui.slider("R2", { min: 100, max: 1e6, log: true, value: 1e4, unit: "Ω" });
      const load = ui.select(T("Load on Vout", "Belasting op Vuit"), [["Infinity", T("nothing", "niets")], ["1e8", T("an input pin (100 MΩ)", "een ingangspin (100 MΩ)")], ["1e4", "10 kΩ"], ["1e3", "1 kΩ"], ["100", "100 Ω"]], "Infinity");
      return () => {
        const RL = Number(load());
        const low = RL === Infinity ? R2() : (R2() * RL) / (R2() + RL);
        const ideal = (Vin() * R2()) / (R1() + R2());
        const out = (Vin() * low) / (R1() + low);
        const drop = 1 - out / ideal;
        ui.out([[T("Vout without load", "Vuit zonder belasting"), ideal.toFixed(2) + " V"], [T("Vout with this load", "Vuit met deze belasting"), out.toFixed(2) + " V", drop > 0.05 ? "bad" : "good"], [T("Current through the divider", "Stroom door de deler"), si(Vin() / (R1() + low), "A")]]);
        ui.say(drop > 0.05 ? T(`The load pulls the output down by ${Math.round(drop * 100)}%. A divider can feed an input, not a device that draws current.`, `De belasting trekt de uitgang ${Math.round(drop * 100)}% omlaag. Een spanningsdeler kan een ingang voeden, geen apparaat dat stroom neemt.`) : out > 3.6 ? T("Fine for a 5 V input, but too much for a 3.3 V board such as an ESP32 or Pico.", "Prima voor een ingang van 5 V, maar te veel voor een bord van 3,3 V zoals een ESP32 of Pico.") : T("This output is safe for a 3.3 V input.", "Deze uitgang is veilig voor een ingang van 3,3 V."), drop > 0.05 || out > 3.6 ? "bad" : null);
      };
    },

    colours(ui) {
      const NAMES = ["black", "brown", "red", "orange", "yellow", "green", "blue", "violet", "grey", "white"]; // also the class names
      const DUTCH = { black: "zwart", brown: "bruin", red: "rood", orange: "oranje", yellow: "geel", green: "groen", blue: "blauw", violet: "violet", grey: "grijs", white: "wit", gold: "goud", silver: "zilver" };
      const colour = (n) => T(n, DUTCH[n]);
      const digits = NAMES.map((n, i) => [String(i), `${colour(n)} (${i})`]);
      const a = ui.select(T("1st band", "1e band"), digits.slice(1), "4");
      const b = ui.select(T("2nd band", "2e band"), digits, "7");
      const m = ui.select(T("3rd band (multiplier)", "3e band (vermenigvuldiger)"), [["-1", T("gold (×0.1)", "goud (×0,1)")], ...NAMES.slice(0, 8).map((n, i) => [String(i), `${colour(n)} (×${["1", "10", "100", "1 k", "10 k", "100 k", "1 M", "10 M"][i]})`])], "2");
      const t = ui.select(T("4th band (tolerance)", "4e band (tolerantie)"), [["5", T("gold (±5%)", "goud (±5%)")], ["10", T("silver (±10%)", "zilver (±10%)")], ["1", T("brown (±1%)", "bruin (±1%)")], ["2", T("red (±2%)", "rood (±2%)")]], "5");
      const TOL = { 5: "gold", 10: "silver", 1: "brown", 2: "red" };
      return () => {
        const R = (Number(a()) * 10 + Number(b())) * 10 ** Number(m());
        const d = (R * Number(t())) / 100;
        const bands = [NAMES[a()], NAMES[b()], m() === "-1" ? "gold" : NAMES[m()], TOL[t()]];
        ui.draw(svg(420, 110, T(`A resistor with the bands ${bands.join(", ")}`, `Een weerstand met de banden ${bands.map(colour).join(", ")}`), path("M10 55H80M340 55H410"), s("rect", { x: 80, y: 20, width: 260, height: 70, rx: 16, class: "el-resistor" }),
          bands.map((c, i) => s("rect", { x: [115, 160, 205, 285][i], y: 20, width: 20, height: 70, class: "el-band el-band-" + c }))));
        ui.out([[T("Resistance", "Weerstand"), si(R, "Ω")], [T("Between", "Tussen"), `${si(R - d, "Ω")} ${T("and", "en")} ${si(R + d, "Ω")}`]]);
        ui.say(E12.includes(Number(a()) * 10 + Number(b())) ? T("This is a value from the E12 series: easy to buy.", "Dit is een waarde uit de E12-reeks: makkelijk te koop.") : T("The first two digits are not in the E12 series (10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82), so you will rarely meet this one.", "De eerste twee cijfers zitten niet in de E12-reeks (10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82), dus deze kom je zelden tegen."));
      };
    },

    rc(ui) {
      const R = ui.slider(T("Resistor R", "Weerstand R"), { min: 100, max: 1e6, log: true, value: 1e4, unit: "Ω" });
      const C = ui.slider(T("Capacitor C", "Condensator C"), { min: 1e-9, max: 1e-3, log: true, value: 1e-5, unit: "F" });
      const at = ui.slider(T("Look at time", "Kijk op tijdstip"), { min: 0, max: 5, step: 0.05, value: 1, show: (v) => `${v.toFixed(2)} τ` });
      const X = (t) => 60 + t * 90;
      const Y = (v) => 190 - v * 150;
      return () => {
        const tau = R() * C();
        const v = 1 - Math.exp(-at());
        let d = "";
        for (let i = 0; i <= 100; i++) d += `${i ? "L" : "M"}${X(i / 20).toFixed(1)} ${Y(1 - Math.exp(-i / 20)).toFixed(1)}`;
        const g = svg(560, 235, T(`The capacitor voltage rises quickly at first and then ever more slowly; after ${at().toFixed(2)} time constants it is at ${Math.round(v * 100)} percent`, `De spanning van de condensator stijgt eerst snel en dan steeds langzamer; na ${at().toFixed(2)} tijdconstanten staat hij op ${Math.round(v * 100)} procent`),
          [0, 0.5, 1].map((y) => [path(`M60 ${Y(y)}H510`, "el-grid"), text(52, Y(y) + 5, `${y * 100}%`, "end", "el-value")]),
          [0, 1, 2, 3, 4, 5].map((t) => text(X(t), 212, si(t * tau, "s"), null, "el-value")), text(285, 231, T("time after the switch closes", "tijd na het sluiten van de schakelaar"), null, "el-value"),
          path(d, "el-signal"), path(`M${X(at())} ${Y(0)}V${Y(v)}`, "el-cross"), s("circle", { cx: X(at()), cy: Y(v), r: 5, class: "el-marker" }), text(X(at()) + (at() > 4.2 ? -10 : 10), Y(v) + 20, `${(v * 100).toFixed(0)}%`, at() > 4.2 ? "end" : "start"));
        g.addEventListener("pointermove", (e) => {
          const r = g.getBoundingClientRect();
          at.set(Math.min(5, Math.max(0, (((e.clientX - r.left) / r.width) * 560 - 60) / 90)));
        });
        ui.draw(g);
        ui.out([[T("Time constant τ = R × C", "Tijdconstante τ = R × C"), si(tau, "s")], [T("Charged after ", "Geladen na ") + si(at() * tau, "s"), (v * 100).toFixed(1) + "%"], [T("Practically full (5 τ)", "Praktisch vol (5 τ)"), si(5 * tau, "s")]]);
        ui.say(tau < 1e-3 ? T("Fast: good for filtering noise from a signal.", "Snel: goed om ruis uit een signaal te filteren.") : tau < 0.1 ? T("In the range people use to debounce a button.", "In het bereik dat je gebruikt om een knop te ontdenderen.") : T("Slow: you could see an LED fade at this speed.", "Langzaam: met deze snelheid zou je een led zien uitdoven."));
      };
    },

    led(ui) {
      const Vs = ui.select(T("Supply (or output pin)", "Voeding (of uitgangspin)"), [["3.3", "3.3 V"], ["5", "5 V"], ["9", "9 V"], ["12", "12 V"]], "5");
      const Vf = ui.select(T("LED", "Led"), [["2.0", T("red (about 2.0 V)", "rood (ongeveer 2,0 V)")], ["2.1", T("yellow (about 2.1 V)", "geel (ongeveer 2,1 V)")], ["3.0", T("blue or white (about 3.0 V)", "blauw of wit (ongeveer 3,0 V)")], ["1.2", T("infrared (about 1.2 V)", "infrarood (ongeveer 1,2 V)")]], "2.0");
      const I = ui.slider(T("Current you want", "Gewenste stroom"), { min: 1, max: 30, step: 1, value: 10, unit: "mA" });
      return () => {
        const spare = Vs() - Vf();
        const exact = spare / (I() / 1000);
        const R = e12Up(exact);
        const real = spare / R;
        ui.out([[T("Exact resistor (Vs − Vf) / I", "Precieze weerstand (Vs − Vf) / I"), si(exact, "Ω")], [T("Next E12 value", "Volgende E12-waarde"), si(R, "Ω")], [T("Current you get", "Stroom die je krijgt"), si(real, "A"), real > 0.02 ? "bad" : "good"], [T("Heat in the resistor", "Warmte in de weerstand"), si(real * real * R, "W")]]);
        ui.say(spare < 0.5 ? T("Only a few tenths of a volt are left for the resistor, so small differences between LEDs change the current a lot. Use a higher supply voltage, or accept a dim LED.", "Er blijft maar een paar tiende volt over voor de weerstand, dus kleine verschillen tussen leds veranderen de stroom flink. Neem een hogere voedingsspanning, of accepteer een zwak brandende led.") : real > 0.02 ? T("Over 20 mA: too much for most small LEDs and most output pins. Modern LEDs are already bright at 2 to 5 mA.", "Meer dan 20 mA: te veel voor de meeste kleine leds en de meeste uitgangspinnen. Moderne leds zijn al fel bij 2 tot 5 mA.") : T("Fine for a small LED. Check the current limit of the pin as well (lesson 8).", "Prima voor een kleine led. Controleer ook de stroomgrens van de pin (les 8)."), spare < 0.5 || real > 0.02 ? "bad" : null);
      };
    },

    regulator(ui) {
      const Vin = ui.slider(T("Input voltage", "Ingangsspanning"), { min: 3.5, max: 24, step: 0.1, value: 12, unit: "V" });
      const Vout = ui.select(T("Output voltage", "Uitgangsspanning"), [["3.3", "3.3 V"], ["5", "5 V"]], "5");
      const I = ui.slider(T("Current", "Stroom"), { min: 10, max: 1000, step: 10, value: 300, unit: "mA" });
      return () => {
        const amps = I() / 1000;
        const over = Vin() - Vout();
        if (over < 0.3) {
          ui.out([[T("Linear regulator", "Lineaire regelaar"), T("too little input voltage", "te weinig ingangsspanning"), "bad"]]);
          return ui.say(T("A linear or buck regulator can only step **down**. You need a higher input voltage, or a boost converter.", "Een lineaire of buck-regelaar kan een spanning alleen **verlagen**. Je hebt een hogere ingangsspanning nodig, of een boost-converter."), "bad");
        }
        const load = Vout() * amps;
        const heat = over * amps;
        const buck = load / 0.88 - load;
        const temp = 25 + heat * 50;
        ui.out([[T("Power for your circuit", "Vermogen voor je schakeling"), si(load, "W")], [T("Heat, linear regulator", "Warmte, lineaire regelaar"), si(heat, "W"), heat > 1 ? "bad" : "good"], [T("Its chip temperature, no heat sink", "Temperatuur van de chip, zonder koelplaat"), temp > 200 ? T("over 200 °C", "boven de 200 °C") : T(`about ${Math.round(temp)} °C`, `ongeveer ${Math.round(temp)} °C`), temp > 125 ? "bad" : "good"], [T("Efficiency, linear", "Rendement, lineair"), Math.round((load / (load + heat)) * 100) + "%"], [T("Heat, buck converter at 88%", "Warmte, buck-converter bij 88%"), si(buck, "W")]]);
        ui.say(temp > 125 ? T("The linear regulator would switch itself off or fail. Use a buck converter, or a lower input voltage.", "De lineaire regelaar zou zichzelf uitschakelen of kapotgaan. Gebruik een buck-converter, of een lagere ingangsspanning.") : over < 2 ? T("With so little voltage to spare, check the *dropout voltage* in the datasheet: a classic 7805 needs about 2 V, a modern LDO far less.", "Met zo weinig spanning over moet je de *dropout voltage* in de datasheet nakijken: een klassieke 7805 heeft ongeveer 2 V nodig, een moderne LDO veel minder.") : heat > 1 ? T("This works, but the regulator gets very hot. A buck converter is the better choice.", "Dit werkt, maar de regelaar wordt erg heet. Een buck-converter is de betere keuze.") : T("A linear regulator is fine here: simple, cheap and quiet.", "Een lineaire regelaar is hier prima: eenvoudig, goedkoop en met weinig ruis."), temp > 125 ? "bad" : null);
      };
    },

    adc(ui) {
      const V = ui.slider(T("Voltage on the pin", "Spanning op de pin"), { min: 0, max: 5, step: 0.01, value: 1.65, show: (v) => v.toFixed(2) + " V" });
      const ref = ui.select(T("Reference voltage", "Referentiespanning"), [["5", "5 V (Arduino UNO)"], ["3.3", T("3.3 V (many boards)", "3,3 V (veel borden)")], ["1.1", T("1.1 V (UNO, internal)", "1,1 V (UNO, intern)")]], "5");
      const bits = ui.select(T("Resolution", "Resolutie"), [["8", "8 bits"], ["10", "10 bits (UNO R3)"], ["12", "12 bits (ESP32, Pico)"]], "10");
      return () => {
        const steps = 2 ** Number(bits());
        const code = Math.min(steps - 1, Math.floor((V() / ref()) * steps));
        const over = V() > Number(ref());
        ui.out([[T("Reading", "Meetwaarde"), String(code), over ? "bad" : "good"], [T("In binary", "Binair"), code.toString(2).padStart(Number(bits()), "0")], [T("Size of one step", "Grootte van één stap"), si(ref() / steps, "V")], [T("Back to volts", "Terug naar volt"), over ? T("at the maximum", "op het maximum") : ((code * ref()) / steps).toFixed(3) + " V"]]);
        ui.say(over ? T("Above the reference every reading is the maximum, and above the supply voltage of the chip you can **damage the pin**.", "Boven de referentie geeft elke meting het maximum, en boven de voedingsspanning van de chip kun je **de pin beschadigen**.") : T("A lower reference voltage gives smaller steps: more detail for small signals.", "Een lagere referentiespanning geeft kleinere stappen: meer detail voor kleine signalen."), over ? "bad" : null);
      };
    },

    pwm(ui) {
      const D = ui.slider("Duty cycle", { min: 0, max: 255, step: 1, value: 64, show: (v) => T(`${v} of 255 (${Math.round((v / 255) * 100)}%)`, `${v} van 255 (${Math.round((v / 255) * 100)}%)`) });
      const Vs = ui.select(T("Output voltage", "Uitgangsspanning"), [["5", "5 V"], ["3.3", "3.3 V"]], "5");
      return () => {
        const f = D() / 255;
        const W = 110;
        let d = "M50 110";
        for (let i = 0; i < 4; i++) d += f === 0 ? `H${50 + (i + 1) * W}` : f === 1 ? `V30H${50 + (i + 1) * W}` : `V30H${50 + i * W + f * W}V110H${50 + (i + 1) * W}`;
        const mean = 110 - 80 * f;
        ui.draw(svg(560, 150, T(`A square wave that is high ${Math.round(f * 100)} percent of the time`, `Een blokgolf die ${Math.round(f * 100)} procent van de tijd hoog is`), path("M50 110H490M50 30H490", "el-grid"), text(42, 35, `${Vs()} V`, "end", "el-value"), text(42, 115, "0 V", "end", "el-value"), path(d, "el-signal"), path(`M50 ${mean}H490`, "el-cross"), text(496, mean + 5, T("average", "gemiddeld"), "start", "el-value"), text(105, 138, T("one period", "één periode"), null, "el-value")));
        ui.out([[T("analogWrite value", "Waarde voor analogWrite"), String(D())], [T("Average voltage", "Gemiddelde spanning"), (f * Vs()).toFixed(2) + " V"], [T("Highest voltage on the pin", "Hoogste spanning op de pin"), D() ? `${Vs()} V` : "0 V"]]);
        ui.say(T("The pin is only ever fully on or fully off. An LED or motor smooths it out; an input pin of another chip does not.", "De pin is altijd helemaal aan of helemaal uit. Bij een led of motor vlakt dat af; bij een ingangspin van een andere chip niet."));
      };
    },

    uart(ui) {
      const ch = ui.select(T("Send the character", "Verstuur het teken"), ["A", "B", "U", "a", "0", "7", "?"].map((c) => [c, c]), "A");
      const baud = ui.select(T("Baud rate", "Baudrate"), ["9600", "115200", "921600"].map((b) => [b, b]), "9600");
      return () => {
        const code = ch().charCodeAt(0);
        const bits = [...Array(8)].map((_, i) => (code >> i) & 1);
        const frame = [["start", 0], ...bits.map((b, i) => ["b" + i, b]), ["stop", 1]];
        const Y = (b) => (b ? 35 : 95);
        let d = "M20 35H45";
        frame.forEach(([, b], i) => (d += `V${Y(b)}H${45 + (i + 1) * 47}`));
        d += "V35H540";
        ui.draw(svg(560, 150, T(`The serial line while the character ${ch()} is sent: start bit, the bits ${bits.join(" ")} and a stop bit`, `De seriële lijn terwijl het teken ${ch()} wordt verstuurd: startbit, de bits ${bits.join(" ")} en een stopbit`), frame.map(([name, b], i) => [path(`M${45 + i * 47} 25V105`, "el-grid"), text(45 + (i + 0.5) * 47, 122, String(b)), text(45 + (i + 0.5) * 47, 140, name, null, "el-value")]), path("M515 25V105", "el-grid"), path(d, "el-signal")));
        ui.out([[T("Character code", "Tekencode"), `${code} = 0b${code.toString(2).padStart(8, "0")}`], [T("Order on the wire", "Volgorde op de draad"), bits.join(" ")], [T("One bit takes", "Eén bit duurt"), si(1 / baud(), "s")], [T("Characters per second", "Tekens per seconde"), String(Math.floor(baud() / 10))]]);
        ui.say(T("The lowest bit goes first. With 1 start bit and 1 stop bit, every character of 8 bits takes 10 bits on the wire.", "Het laagste bit gaat eerst. Met 1 startbit en 1 stopbit kost elk teken van 8 bits 10 bits op de draad."));
      };
    },

    battery(ui) {
      const cap = ui.slider(T("Battery capacity", "Capaciteit van de batterij"), { min: 100, max: 10000, log: true, value: 2000, show: (v) => `${Math.round(v)} mAh` });
      const active = ui.slider(T("Current while awake", "Stroom als hij wakker is"), { min: 1, max: 300, log: true, value: 100, show: (v) => si(v / 1000, "A") });
      const secs = ui.slider(T("Awake per cycle", "Wakker per ronde"), { min: 0.1, max: 60, log: true, value: 5, unit: "s" });
      const sleep = ui.slider(T("Current asleep", "Stroom in slaap"), { min: 1, max: 20000, log: true, value: 50, show: (v) => si(v / 1e6, "A") });
      const every = ui.select(T("Wake up every", "Wordt wakker elke"), [["60", T("minute", "minuut")], ["600", T("10 minutes", "10 minuten")], ["3600", T("hour", "uur")], ["86400", T("day", "dag")]], "600");
      return () => {
        const cycle = Number(every());
        const on = Math.min(secs(), cycle);
        const a = (active() * on) / cycle;
        const z = ((sleep() / 1000) * (cycle - on)) / cycle;
        const days = (cap() * 0.8) / (a + z) / 24;
        ui.out([[T("Average current", "Gemiddelde stroom"), si((a + z) / 1000, "A")], [T("Share of being awake", "Aandeel van wakker zijn"), Math.round((a / (a + z)) * 100) + "%"], [T("Battery life", "Batterijduur"), days > 730 ? T(`${(days / 365).toFixed(1)} years`, `${(days / 365).toFixed(1)} jaar`) : days > 2 ? T(`${Math.round(days)} days`, `${Math.round(days)} dagen`) : T(`${(days * 24).toFixed(1)} hours`, `${(days * 24).toFixed(1)} uur`), days > 90 ? "good" : null]]);
        ui.say((a > z ? T("Most energy goes to being awake: make that part shorter, or do it less often.", "De meeste energie gaat naar wakker zijn: maak dat deel korter, of doe het minder vaak.") : T("Most energy goes to sleeping: look for a regulator, LED or sensor that stays on.", "De meeste energie gaat naar slapen: zoek een regelaar, led of sensor die aan blijft.")) + (days > 1095 ? T(" Beyond a few years the battery's own self-discharge and age decide.", " Na een paar jaar bepalen zelfontlading en veroudering van de batterij hoelang hij meegaat.") : ""));
      };
    },
  };

  function slider(o) {
    const input = el("input", { type: "range" });
    const scale = o.log ? { to: (v) => Math.log10(v), from: (x) => Number((10 ** x).toPrecision(2)) } : { to: (v) => v, from: (x) => x };
    input.min = scale.to(o.min);
    input.max = scale.to(o.max);
    input.step = o.log ? (scale.to(o.max) - scale.to(o.min)) / 400 : o.step;
    input.value = scale.to(o.value);
    // log sliders land on two-digit values, so the start value is kept until the learner moves it
    const get = () => scale.from(Number(input.value));
    const show = o.show || ((v) => (o.unit === "mA" || o.unit === "V" ? `${v} ${o.unit}` : si(v, o.unit)));
    return { input, get, show, set: (v) => { input.value = scale.to(v); input.dispatchEvent(new Event("input")); } };
  }

  Course.widgets.lab = function (b) {
    const controls = el("div", { class: "el-controls" });
    const drawing = el("div", { class: "el-scroll" });
    const outputs = el("dl", { class: "el-outs" });
    const advice = el("p", { class: "el-advice" });
    let redraw = () => {};
    const ui = {
      slider(label, o) {
        const { input, get, show, set } = slider(o);
        const value = el("output", { class: "el-output" });
        const update = () => { value.textContent = local(show(get())); input.setAttribute("aria-valuetext", value.textContent); };
        input.addEventListener("input", () => { update(); redraw(); });
        update();
        controls.append(el("label", { class: "el-control" }, el("span", null, label), value, input));
        get.set = set;
        return get;
      },
      select(label, options, start) {
        const node = el("select", null, options.map(([v, t]) => el("option", { value: v }, local(t))));
        node.value = start;
        node.addEventListener("change", () => redraw());
        controls.append(el("label", { class: "el-control" }, el("span", null, label), node));
        return () => node.value;
      },
      out: (rows) => Course.fill(outputs, rows.map(([label, value, state]) => el("div", { class: state ? "is-" + state : null }, el("dt", null, local(label)), el("dd", null, local(value))))),
      say: (t, state) => { advice.className = "el-advice" + (state ? " is-" + state : ""); Course.fill(advice, Course.rich(t)); },
      draw: (node) => Course.fill(drawing, node),
    };
    redraw = LABS[b.lab](ui);
    redraw();
    return el("div", { class: "py-block el-lab" },
      el("div", { class: "py-block-head" }, el("p", { class: "py-block-title" }, el("span", { class: "py-badge", text: "Lab" }), " ", Course.rich(b.title))),
      b.text ? el("p", null, Course.rich(b.text)) : null,
      controls, drawing, outputs, advice,
      b.tryThis ? [el("p", { class: "py-try-title", text: T("Try this", "Probeer dit") }), el("ul", { class: "py-list" }, b.tryThis.map((x) => el("li", null, Course.rich(x))))] : null);
  };
  Course.labs = LABS;
})();
