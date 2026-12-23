/* nl/part3.js: the Dutch version of ../part3.js. Only the texts people read are translated (see nl/part1.js). */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 8. boards */
Course.lessons.push({
  id: "boards",
  part: "mcu",
  title: "Een bord kiezen: Arduino, ESP32, Pico en meer",
  summary: "Wat er op een ontwikkelbord zit, hoe de families verschillen, en wat een pin aankan.",
  intro: "Een microcontroller is een complete kleine computer op één chip: processor, geheugen, en pinnen die de echte wereld raken. Een **ontwikkelbord** voegt daar voeding, USB en aansluitingen aan toe.",
  goals: ["het verschil uitleggen tussen een microcontroller en een computer op één printplaat", "beargumenteerd een bord kiezen voor een project", "rekening houden met de spannings- en stroomgrenzen van de pinnen", "een eerste programma uploaden"],
  ideas: ["Maak een tabel van de borden die je hebt: chip, spanning, geheugen, draadloos, pinnen die je niet kunt gebruiken.", "Draai hetzelfde knipperprogramma op twee verschillende borden. Wat moest je veranderen?", "Kies vijf apparaten in huis en gok voor elk: 8-bits chip, ESP32-klasse of Linux-computer? Geef redenen."],
  blocks: [
    { t: "h", id: "mcu", text: "Microcontroller of computer?" },
    { t: "p", text: "Een Arduino, ESP32 of Pico draait **één programma**, start binnen een seconde, gebruikt weinig energie en bestuurt zijn pinnen met precieze timing. Een Raspberry Pi 5 draait Linux: geweldig voor camera's, databases en webservers, maar hij gebruikt veel meer energie, moet netjes worden afgesloten, en Linux kan je programma op elk moment onderbreken. Veel projecten gebruiken beide: microcontrollers voor de pinnen, een Pi voor de gegevens." },
    { t: "h", id: "families", text: "De families" },
    { t: "table", head: ["Bord", "Chip", "Pinnen op", "RAM", "Draadloos", "Goed voor"], rows: [
      ["Arduino UNO R3", "ATmega328P, 8-bits, 16 MHz", "5 V", "2 KB", "–", "leren, robuust, eindeloos veel voorbeelden [@unor3]"],
      ["Arduino UNO R4 WiFi", "RA4M1, 32-bits, 48 MHz (plus een ESP32-S3)", "5 V", "32 KB", "wifi, BLE", "shields van 5 V met meer rekenkracht [@unor4]"],
      ["ESP32 (klassiek)", "2 × Xtensa, 240 MHz", "3,3 V", "520 KB", "wifi, Bluetooth Classic en LE", "verbonden projecten in alle soorten [@esp32ds]"],
      ["ESP32-S3", "2 × Xtensa, 240 MHz", "3,3 V", "512 KB", "wifi, BLE", "schermen, camera's, USB-apparaten"],
      ["ESP32-C3 / C6", "RISC-V, 160 MHz", "3,3 V", "400 / 512 KB", "wifi, BLE; C6 ook Zigbee en Thread", "klein, goedkoop, sensoren op batterijen"],
      ["Raspberry Pi Pico 2 (W)", "RP2350, 2 kernen, 150 MHz", "3,3 V", "520 KB", "W: wifi, Bluetooth Classic en LE", "exacte timing (PIO), MicroPython [@pico2]"],
      ["STM32 Nucleo", "Arm Cortex-M, veel types", "3,3 V", "verschilt", "–", "professioneel gereedschap leren, ingebouwde debugger"],
      ["BBC micro:bit V2", "nRF52833, 64 MHz", "3,3 V", "128 KB", "BLE", "in de klas; sensoren op het bord [@microbit]"],
    ] },
    { t: "p", text: "Espressif heeft nog veel meer ESP32-types, en de verschillen doen ertoe: de ESP32-S2 heeft geen Bluetooth, de H2 geen wifi, en van de Espressif-chips in deze tabel heeft alleen de klassieke ESP32 Bluetooth *Classic*, dat je nodig hebt voor gewone Bluetooth-audio [@espproducts]. De radio van de Pico W-borden heeft het ook [@picobt]. Controleer het precieze type voordat je bestelt." },
    { t: "note", kind: "tip", title: "Welke moet ik kopen?", text: "Om de basis te leren: een **Arduino UNO** of een **Pico**. Zodra je wifi wilt: een **ESP32**-bord met USB-C van een bekend merk. Koop er twee: als iets niet werkt, weet je door van bord te wisselen snel of het aan het bord ligt of aan je schakeling." },
    { t: "h", id: "limits", text: "Wat een pin aankan" },
    { t: "table", head: ["", "UNO R3", "UNO R4", "ESP32", "Pico"], rows: [["Logisch niveau", "5 V", "5 V", "3,3 V", "3,3 V"], ["Verstandige stroom per pin", "tot 20 mA", "**tot 8 mA**", "tot ongeveer 20 mA", "standaard 4 mA, hoogstens 12 mA"], ["Onthoud", "200 mA voor de hele chip", "veel minder dan een R3", "5 V op een pin kan hem kapotmaken", "5 V op een pin kan hem kapotmaken (Pico 1)"]] },
    { t: "p", text: "Houd het simpel: **5 mA of minder per led, en een transistor voor al het andere.** Dat werkt op elk bord. Een pin is een signaal, geen voeding." },
    { t: "note", kind: "warn", text: "Een project van 5 V overzetten naar een bord van 3,3 V is meer dan de code aanpassen. Controleer elke verbinding: welke kant geeft 5 V? Knoppen naar 5 V, sensoren van 5 V en I2C-pull-ups naar 5 V zijn de bekende boosdoeners." },
    { t: "h", id: "tools", text: "Programmeren" },
    { t: "table", head: ["Gereedschap", "Taal", "Kies het als"], rows: [["Arduino IDE", "C++", "je begint, of de meeste voorbeelden wilt; het ondersteunt alle borden hierboven"], ["PlatformIO", "C++", "je project groeit: bibliotheken met vaste versies, meerdere borden, tests"], ["MicroPython / CircuitPython", "Python", "je snel dingen wilt proberen op een ESP32 of Pico"], ["ESP-IDF, Pico SDK, STM32Cube", "C / C++", "je alles nodig hebt wat de chip kan"]] },
    { t: "p", text: "Deze cursus gebruikt Arduino-C++, omdat dat op al deze borden draait. Je eerste upload:" },
    { t: "olist", items: ["Installeer de Arduino IDE. Voeg voor een ESP32 of Pico het bordpakket toe in de *Boards Manager*.", "Sluit het bord aan met een datakabel, en kies het bord en de poort onder *Tools*.", "Open *File → Examples → 01.Basics → Blink* en druk op *Upload*.", "Blijft een ESP32 hangen op *Connecting…*? Houd de BOOT-knop ingedrukt tot het begint."] },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-boards", questions: [
      { q: "Je wilt een deursensor die een bericht stuurt via wifi en op een batterij werkt. Welk bord?", options: ["Raspberry Pi 5", "ESP32-C3", "Arduino UNO R3"], answer: 1, tag: "board-choice", explain: "Hij heeft wifi en kan slapen op een paar microampère. De Pi gebruikt watts, de UNO heeft geen wifi." },
      { q: "Je sluit een led met 100 Ω aan op een 5 V-pin van een UNO R4. Wat is er mis?", options: ["Niets", "Ongeveer 30 mA is veel meer dan de 8 mA per pin", "De led heeft 12 V nodig"], answer: 1, tag: "pin-current", explain: "(5 − 2) / 100 = 30 mA. Gebruik op een UNO R4 470 Ω of meer; 1 kΩ is prima." },
      { q: "Waarom sluit je een motor nooit rechtstreeks op een pin aan?", options: ["De pin kan de stroom niet leveren, en de motor stuurt spanningspieken terug", "Een motor heeft wisselstroom nodig", "De code zou te traag zijn"], answer: 0, tag: "pin-current", explain: "Zelfs een piepkleine motor neemt bij het starten honderden milliampères. Gebruik een transistor met een blusdiode, of een motordriver." },
      { q: "Wanneer is een Raspberry Pi met Linux de betere keuze?", options: ["Om een knop binnen een microseconde uit te lezen", "Om mensen te herkennen in camerabeelden en die in een database op te slaan", "Voor een sensor op een knoopcel"], answer: 1, tag: "board-choice", explain: "Veel geheugen, opslag en software: dat is werk voor Linux. Precieze timing en weinig verbruik zijn werk voor een microcontroller." },
    ] },
    { t: "exercise", id: "ex-choose", lang: "text", title: "Drie projecten, drie borden", task: ["Kies een bord voor elk project en geef twee redenen: (a) een thermometer met scherm voor een workshop voor beginners, (b) twintig bodemsensoren in een tuin met wifi, op batterijen, (c) een eigen toetsenbord met 12 toetsen.", "Voor elk: welke spanning, en tegen welke grenzen loop je het eerst aan?"], hints: ["Denk aan energie, draadloos, USB en prijs.", "Bij (c) moet de chip zich als USB-apparaat kunnen gedragen."], solution: `(a) Arduino UNO (R3 of R4)
    robuust, 5 V, de meeste voorbeelden; geen wifi nodig
    grens: 2 KB RAM op de R3 als de bibliotheek van het scherm groot is

(b) ESP32-C3 of C6
    wifi, deep sleep, goedkoop genoeg voor twintig stuks
    grens: wat het *bord* in slaap verbruikt (les 16)

(c) Raspberry Pi Pico (of ESP32-S3)
    eigen USB, dus hij kan een toetsenbord zijn; genoeg pinnen, goedkoop
    grens: niets van belang; 12 toetsen passen zonder matrix`, explainSolution: "Er is zelden één goed antwoord. Het gaat erom dat je eerst de harde eisen nagaat (spanning, draadloos, energie, USB) en pas daarna de prijs en het gemak." },
  ],
});

/* ================================================================ 9. digital */
Course.lessons.push({
  id: "digital",
  part: "mcu",
  title: "Digitale pinnen, knoppen en stuiteren",
  summary: "Uitgangen, ingangen, pull-ups, en waarom één druk als vijf kan tellen.",
  intro: "Een digitale pin kent twee toestanden. Dat klinkt simpel, tot een ingang zweeft of een knop stuitert. Na deze les doen je knoppen het gewoon.",
  goals: ["een sketch schrijven met `setup` en `loop`", "uitleggen wat een zwevende ingang is, en die voorkomen", "reageren op het indrukken in plaats van op ingedrukt zijn", "een knop ontdenderen in software"],
  ideas: ["Maak een knop die een led aan en uit zet, en een andere die hem in vier stappen feller maakt.", "Tel hoe vaak je knop stuitert: print elke verandering met `micros()`. Probeer drie soorten knoppen.", "Onderscheid een korte druk van een lange (meer dan 800 ms) met één knop."],
  blocks: [
    { t: "h", id: "sketch", text: "De vorm van een sketch" },
    { t: "code", id: "ex-blink", title: "Knipperen", run: false, code: `const uint8_t LED = 13;        // give every pin a name

void setup() {                  // runs once, after power-on or reset
  pinMode(LED, OUTPUT);
}

void loop() {                   // runs over and over, forever
  digitalWrite(LED, HIGH);      // the pin goes to 5 V (or 3.3 V)
  delay(500);                   // wait 500 ms
  digitalWrite(LED, LOW);       // the pin goes to 0 V
  delay(500);
}`, after: "Op andere borden zit de led op een andere pin: gebruik de constante `LED_BUILTIN` als je bord die heeft. Er is geen besturingssysteem en geen einde: `loop` blijft draaien tot de stroom wegvalt." },
    { t: "p", text: "Een uitgangspin op HIGH is in de chip verbonden met de voeding, op LOW met massa. Verbind nooit twee uitgangen met elkaar: is de ene HIGH en de andere LOW, dan heb je een kortsluiting door beide chips." },
    { t: "h", id: "floating", text: "Zwevende ingangen en pull-ups" },
    { t: "p", text: "Een ingangspin neemt bijna geen stroom. Is er niets aangesloten, dan zwalkt de spanning mee met elk beetje storing: de pin **zweeft** en geeft willekeurige waarden [@digitalpins]. Een open knop is precies dat: niets aangesloten. Geef de pin dus een standaardniveau met een weerstand." },
    { t: "figure", fig: "button", caption: "Open: de pull-up brengt de pin naar HIGH. Ingedrukt: de knop verbindt hem met massa, LOW. De weerstand voorkomt een kortsluiting." },
    { t: "p", text: "Bijna elke chip heeft deze weerstanden ingebouwd. `pinMode(pin, INPUT_PULLUP)` zet er een aan [@pinmode], dus een knop heeft maar twee draden nodig: pin en GND. De logica is dan omgekeerd: **ingedrukt is LOW**." },
    { t: "note", kind: "warn", text: "GPIO 34 tot en met 39 van de klassieke ESP32 zijn alleen ingangen en hebben geen interne pull-ups [@esp32ds]. Voeg extern 10 kΩ toe, of kies een andere pin. Gebruik ook bij lange draden een externe pull-up (4,7 tot 10 kΩ): de interne van ongeveer 45 kΩ is zwak en pikt storing op." },
    { t: "h", id: "edges", text: "Het indrukken, niet de toestand" },
    { t: "p", text: "`loop` draait duizenden keren per seconde. Tel je zolang de knop LOW is, dan telt één druk duizenden keren. Wat je wilt, is de **flank**: het moment waarop hij van HIGH naar LOW gaat. Onthoud dus de vorige toestand." },
    { t: "predict", id: "pr-edge", title: "Wat telt dit?", task: "De array speelt de rol van de pin: dit zijn de waarden die na elkaar worden gelezen (0 = ingedrukt).", code: `const int readings[] = {1, 1, 0, 0, 0, 1, 1, 0, 0, 1};

void setup() {
  Serial.begin(9600);
  int previous = 1;
  int count = 0;
  for (int now : readings) {
    if (previous == 1 && now == 0) count++;
    previous = now;
  }
  Serial.println(count);
}

void loop() {}`, options: ["1", "2", "4", "5"], tag: "edge", explain: "Hij telt alleen de overgangen van 1 naar 0, en dat zijn er twee. Zonder `previous` zou hij alle vijf de nullen tellen." },
    { t: "h", id: "bounce", text: "Stuiteren" },
    { t: "figure", fig: "bounce", caption: "Een schets van wat een pin ziet. De metalen contacten stuiteren letterlijk even voordat ze tot rust komen." },
    { t: "p", text: "De meeste schakelaars zijn binnen een paar milliseconden rustig, maar bij sommige duurt het 10 ms of langer [@ganssle]. Voor een microcontroller is dat een eeuwigheid: hij ziet meerdere drukken. De oplossing heet **ontdenderen** (*debouncing*): accepteer een nieuwe toestand pas als die een tijdje stabiel is, zeg 20 tot 50 ms." },
    { t: "code", id: "ex-debounce", title: "Een ontdenderde knop die een led omschakelt", run: false, code: `const uint8_t BUTTON = 4;
const uint8_t LED = 13;
const uint32_t DEBOUNCE_MS = 30;

bool stable = HIGH;             // the state we believe
bool lastRaw = HIGH;            // the last raw reading
uint32_t changedAt = 0;         // when the raw reading last changed
bool ledOn = false;

/* true exactly once per press */
bool buttonPressed() {
  bool raw = digitalRead(BUTTON);
  if (raw != lastRaw) {         // it moved: start the clock again
    lastRaw = raw;
    changedAt = millis();
  }
  if (raw != stable && millis() - changedAt >= DEBOUNCE_MS) {
    stable = raw;               // steady for long enough: believe it
    return stable == LOW;       // LOW = pressed (pull-up)
  }
  return false;
}

void setup() {
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (buttonPressed()) {
    ledOn = !ledOn;
    digitalWrite(LED, ledOn);
  }
}`, after: "Hier staat geen `delay`: het programma blijft draaien terwijl het wacht. `millis()` is het aantal milliseconden sinds de start; les 13 gaat daarover." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "bug", id: "bug-pullup", task: "Een knop zit tussen pin 4 en GND. De led flikkert willekeurig, ook als niemand de knop aanraakt. Welke regel is de oorzaak?", code: `void setup() {
  pinMode(4, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  bool pressed = digitalRead(4) == LOW;
  digitalWrite(13, pressed ? HIGH : LOW);
}`, line: 2, tag: "floating", explain: "Als de knop open is, houdt niets de pin op een niveau: hij zweeft. De interne pull-up lost dat op.", fixed: `  pinMode(4, INPUT_PULLUP);` },
    { t: "quiz", id: "q-digital", questions: [
      { q: "Met `INPUT_PULLUP` en een knop naar GND geeft `digitalRead` … terwijl je drukt.", options: ["HIGH", "LOW"], answer: 1, tag: "pullup-inverted", explain: "De knop verbindt de pin met massa, en dat is veel sterker dan de pull-up." },
      { q: "Waarom zit er eigenlijk een weerstand in de pull-up? Waarom geen draad naar de voeding?", options: ["Om stroom te sparen terwijl de knop open is", "Omdat je dan met de knop de voeding zou kortsluiten naar massa", "Om het signaal te vertragen"], answer: 1, tag: "pullup-inverted", explain: "Met 10 kΩ op 5 V loopt er maar 0,5 mA terwijl je drukt. Met een draad zou het een kortsluiting zijn." },
      { q: "Een knop telt soms dubbel. Wat is de beste oplossing?", options: ["`delay(1000)` na elke druk", "Ontdenderen: accepteer een toestand pas als die ongeveer 30 ms stabiel is", "Een pull-up met een hogere weerstand"], answer: 1, tag: "bounce", explain: "Stuiteren duurt milliseconden, dus 30 ms is genoeg en niemand merkt het. Een seconde `delay` laat het apparaat kapot aanvoelen." },
    ] },
    { t: "order", id: "ord-edge", title: "Drukken tellen", task: "Dit stukje van `loop` telt elke druk één keer (met een kleine delay als eenvoudige ontdendering). Zet de regels in de goede volgorde.", code: `bool now = digitalRead(BUTTON);
if (now != previous) {
  delay(20);
  previous = now;
  if (now == LOW) count++;
}`, also: [`bool now = digitalRead(BUTTON);
if (now != previous) {
  previous = now;
  delay(20);
  if (now == LOW) count++;
}`, `bool now = digitalRead(BUTTON);
if (now != previous) {
  previous = now;
  if (now == LOW) count++;
  delay(20);
}`, `bool now = digitalRead(BUTTON);
if (now != previous) {
  if (now == LOW) count++;
  previous = now;
  delay(20);
}`, `bool now = digitalRead(BUTTON);
if (now != previous) {
  if (now == LOW) count++;
  delay(20);
  previous = now;
}`, `bool now = digitalRead(BUTTON);
if (now != previous) {
  delay(20);
  if (now == LOW) count++;
  previous = now;
}`], tag: "edge", explain: "Eerst lezen, dan vergelijken met de vorige toestand. Alles binnen de `if` gebeurt één keer per verandering; de volgorde daar maakt niet uit." },
    { t: "exercise", id: "ex-reaction", title: "Een reactietimer", task: ["Bouw een spel met één led (met weerstand) en één knop. Na een willekeurige wachttijd van 2 tot 5 seconden gaat de led aan. De speler drukt zo snel mogelijk, en de seriële monitor toont de reactietijd in milliseconden. Te vroeg drukken is een valse start."], starter: `const uint8_t BUTTON = 4;
const uint8_t LED = 13;

void setup() {
  // your code
}

void loop() {
  // your code
}`, hints: ["`random(2000, 5000)` geeft een wachttijd. Roep `randomSeed(analogRead(A0))` aan in `setup` met niets aangesloten op A0: hier is een zwevende pin nuttig.", "Bewaar `millis()` als de led aangaat, en trek die waarde af als de knop wordt ingedrukt.", "Gebruik niet één lange `delay` om een valse start te betrappen: herhaal tot de tijd om is en controleer daarbinnen de knop."], solution: `const uint8_t BUTTON = 4;
const uint8_t LED = 13;

bool pressed() { return digitalRead(BUTTON) == LOW; }

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
  randomSeed(analogRead(A0));
}

void loop() {
  Serial.println("Get ready...");
  uint32_t wait = random(2000, 5000);
  uint32_t start = millis();
  bool foul = false;
  while (millis() - start < wait) {
    if (pressed()) foul = true;
  }

  if (foul) {
    Serial.println("Too early!");
  } else {
    digitalWrite(LED, HIGH);
    uint32_t on = millis();
    while (!pressed()) {}
    Serial.print(millis() - on);
    Serial.println(" ms");
    digitalWrite(LED, LOW);
  }

  while (pressed()) {}          // wait until the button is released
  delay(1000);
}`, explainSolution: "Stuiteren maakt hier niet uit: het eerste contact is precies het moment dat je wilt. Dat is goed om te merken. Je ontdendert alleen als het nodig is.", ideas: ["Twee spelers met twee knoppen: wie was het eerst?", "Bewaar de beste tijd en laat die zien."] },
  ],
});

/* ================================================================ 10. analog */
Course.lessons.push({
  id: "analog",
  part: "mcu",
  title: "Analoge ingang en PWM-uitgang",
  summary: "Van een spanning naar een getal en terug: ADC, resolutie, ruis en dimmen.",
  intro: "De wereld is niet alleen aan of uit. Een **ADC** maakt van een spanning een getal. Met **PWM** kan een digitale pin doen alsof hij iets ertussenin geeft.",
  goals: ["een ADC-waarde omrekenen naar volt, en terug", "de valkuil van de gehele deling vermijden", "een sensor rustig uitlezen door te middelen", "een led dimmen met PWM, en zeggen wat PWM niet is"],
  ideas: ["Lees een potmeter uit en teken de waarde als een balk van `#`-tekens in de seriële monitor.", "Maak een nachtlampje: hoe donkerder het is, hoe feller de led. Welke waarden zijn *donker* en *licht* in jouw kamer?", "Vergelijk je ADC met een multimeter bij tien spanningen en zet de fouten in een tabel."],
  blocks: [
    { t: "h", id: "adc", text: "Van spanning naar getal" },
    { t: "p", text: "Een ADC met n bits verdeelt het bereik van 0 V tot zijn **referentiespanning** in 2ⁿ stappen. De UNO R3 heeft 10 bits, dus 1024 stappen van 5 V / 1024 = 4,9 mV. De ADC's van de ESP32 en de Pico hebben 12 bits. Maar kijk wat `analogRead` teruggeeft: een ESP32 geeft 12 bits [@esp32adc], terwijl een UNO R4 en een Pico beginnen met 10 bits, om compatibel te blijven, tot je `analogReadResolution(12)` aanroept [@analogread]." },
    { t: "lab", id: "lab-adc", lab: "adc", title: "Een analoge ingang", tryThis: ["Zet 1,65 V op een ingang van 5 V en op een van 3,3 V. Waarom verschillen de waarden?", "Ga boven de referentiespanning."] },
    { t: "code", id: "ex-read", title: "Een potmeter uitlezen in volt", run: false, code: `const uint8_t POT = A0;
const float VREF = 5.0;         // measure your real supply voltage
const int STEPS = 1024;         // 4096 for 12 bits

void setup() {
  Serial.begin(9600);
}

void loop() {
  int raw = analogRead(POT);
  float volts = raw * VREF / STEPS;
  Serial.print(raw);
  Serial.print("  ");
  Serial.println(volts, 3);
  delay(200);
}`, after: "Verbind de buitenste pootjes van de potmeter met de voeding en massa, en het middelste met de pin. Het is een regelbare spanningsdeler." },
    { t: "predict", id: "pr-intdiv", title: "Twee manieren om volt te berekenen", code: `void setup() {
  Serial.begin(9600);
  int raw = 512;
  float a = raw / 1024 * 5.0;
  float b = raw * 5.0 / 1024;
  Serial.println(a);
  Serial.println(b);
}

void loop() {}`, options: ["2.50\n2.50", "0.00\n2.50", "2.00\n2.50", "0.00\n0.00"], tag: "int-division", explain: "`raw / 1024` deelt twee gehele getallen, en het resultaat is een geheel getal: 0. Dan is 0 × 5,0 ook 0. In de tweede regel wordt eerst `raw * 5.0` berekend, en dat is een `float`." },
    { t: "h", id: "noise", text: "Ruis" },
    { t: "p", text: "De laatste cijfers van een meting dansen altijd. Een paar gewoontes die helpen:" },
    { t: "list", items: ["**Middel** 8 tot 64 metingen; de ruis daalt met de wortel van het aantal.", "Zet **100 nF** van de pin naar massa, dicht bij de chip.", "Houd de bronweerstand laag. De ATmega328P is gemaakt voor bronnen van ongeveer 10 kΩ of minder [@atmega328p]. Ook hier helpt een condensator.", "Houd analoge draden kort, en weg van motoren en PWM-signalen.", "Vraag geen nauwkeurigheid die de ADC niet heeft: gebruik voor precieze metingen een externe zoals de ADS1115, of een digitale sensor."] },
    { t: "note", kind: "warn", title: "De ADC van de ESP32", text: ["Hij is niet lineair, vooral niet dicht bij 0 V en dicht bij 3,3 V. Gebruik `analogReadMilliVolts(pin)`, dat de fabriekskalibratie toepast [@esp32adc], en blijf tussen ongeveer 0,15 en 2,4 V.", "Op de klassieke ESP32 werken de pinnen van **ADC2 niet zolang wifi aanstaat** [@espgpio]. Gebruik GPIO 32 tot en met 39 (ADC1)."] },
    { t: "h", id: "sensors", text: "Sensoren met een weerstand" },
    { t: "p", text: "Een ADC meet spanning, maar bij een LDR (licht) of NTC (temperatuur) verandert de *weerstand*. Maak een spanningsdeler met een vaste weerstand. Kies die ongeveer gelijk aan de weerstand van de sensor in het midden van het bereik dat je belangrijk vindt: daar verandert de spanning het meest." },
    { t: "h", id: "pwm", text: "PWM: dimmen door te schakelen" },
    { t: "p", text: "De meeste chips kunnen geen 2 V naar buiten brengen. In plaats daarvan schakelen ze een pin snel aan en uit en variëren ze het deel van de tijd dat hij aan is: de **duty cycle**. Dat is pulsbreedtemodulatie (PWM) [@analogoutput]." },
    { t: "lab", id: "lab-pwm", lab: "pwm", title: "Pulsbreedtemodulatie", tryThis: ["Stel 50% in. Wat zou een multimeter aangeven? En wat doet de pin echt?"] },
    { t: "code", id: "ex-pwm", title: "Een ademende led", run: false, code: `const uint8_t LED = 9;          // UNO: a pin marked with ~

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int d = 0; d <= 255; d++) { analogWrite(LED, d); delay(4); }
  for (int d = 255; d >= 0; d--) { analogWrite(LED, d); delay(4); }
}` },
    { t: "p", text: "Onze ogen zijn niet lineair: van 0 naar 50 lijkt een grote stap, van 200 naar 250 lijkt niets. Gebruik voor een vloeiend verloop het kwadraat: `d * d / 255`." },
    { t: "p", text: "De frequentie doet er ook toe. Ongeveer 500 Hz is prima voor een led, maar een motor kan daarbij fluiten; 20 kHz horen we niet. Op een ESP32 kies je hem zelf [@ledc]:" },
    { t: "code", id: "ex-ledc", title: "ESP32: kies frequentie en resolutie", run: false, code: `const uint8_t MOTOR = 18;

void setup() {
  ledcAttach(MOTOR, 20000, 10);   // pin, 20 kHz, 10 bits: 0 to 1023
  ledcWrite(MOTOR, 512);          // 50%
}

void loop() {}`, after: "Dit is de functie van ESP32-core 3. Oudere voorbeelden gebruiken `ledcSetup` en `ledcAttachPin`, en die bestaan niet meer." },
    { t: "note", kind: "deeper", text: "Een echte analoge uitgang heet een **DAC**. De klassieke ESP32 heeft er twee (GPIO 25 en 26, 8 bits), de UNO R4 één. PWM met een RC-laagdoorlaatfilter erachter is een eenvoudig alternatief voor signalen die langzaam veranderen." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-analog", questions: [
      { q: "Een 12-bits ADC met een referentie van 3,3 V geeft 2048. Wat is de spanning?", options: ["0,8 V", "1,65 V", "2,5 V"], answer: 1, tag: "adc-ref", explain: "2048 / 4096 = de helft; de helft van 3,3 V is 1,65 V." },
      { q: "`analogWrite(pin, 127)` op een 5 V-pin. Wat ziet de ingang van een andere chip?", options: ["Een constante 2,5 V", "Afwisselend 0 V en 5 V", "Niets"], answer: 1, tag: "pwm-analog", explain: "PWM blijft een digitaal signaal op volle spanning. Daarom beschermt PWM een ingang van 3,3 V niet tegen 5 V." },
      { q: "Je ESP32 leest een sensor op GPIO 25 perfect uit, tot je wifi aanzet. Waarom?", options: ["Wifi gebruikt te veel geheugen", "GPIO 25 hoort bij ADC2, en die heeft wifi nodig", "De sensor is kapot"], answer: 1, tag: "adc2", explain: "Verplaats de sensor naar een ADC1-pin: GPIO 32 tot en met 39." },
    ] },
    { t: "exercise", id: "ex-smooth", title: "Een rustige sensor", task: ["Schrijf een functie `int readSmooth(uint8_t pin)` die 16 metingen doet en het gemiddelde teruggeeft, zonder kans op overflow. Schrijf dan een sketch die in het donker een led aanzet, **zonder te flikkeren rond de grens**: aan onder 300, pas uit boven 350."], starter: `const uint8_t SENSOR = A0;
const uint8_t LED = 13;

int readSmooth(uint8_t pin) {
  // your code
  return 0;
}

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  // your code
}`, hints: ["16 × 1023 = 16 368 past nog net in de 16-bits `int` van een UNO, maar 16 × 4095 = 65 520 niet. Welk type is veilig?", "Twee grenzen: onthoud in een variabele of het licht aan is, en verander dat alleen als de meting de *andere* grens passeert."], solution: `const uint8_t SENSOR = A0;
const uint8_t LED = 13;

int readSmooth(uint8_t pin) {
  uint32_t sum = 0;
  for (uint8_t i = 0; i < 16; i++) sum += analogRead(pin);
  return sum / 16;
}

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  static bool on = false;         // keeps its value between calls
  int light = readSmooth(SENSOR);
  if (light < 300) on = true;
  else if (light > 350) on = false;
  digitalWrite(LED, on);
  delay(50);
}`, explainSolution: "Twee verschillende grenzen voor aan en uit heten **hysterese**. Je thermostaat doet het ook. Vraag je bij elke vergelijking van een meting met een grens af of je dit nodig hebt." },
  ],
});

/* ================================================================ 11. buses */
Course.lessons.push({
  id: "buses",
  part: "mcu",
  title: "Praten met chips: UART, I2C en SPI",
  summary: "Drie manieren om sensoren en schermen aan te sluiten, en wat je controleert als ze zwijgen.",
  intro: "Moderne sensoren meten zelf en sturen je getallen. Bijna allemaal spreken ze een van drie talen.",
  goals: ["kiezen tussen UART, I2C en SPI", "ze alle drie goed aansluiten", "het adres van een I2C-apparaat vinden", "bytes samenvoegen tot een getal"],
  ideas: ["Verbind twee borden via UART en laat een knop op het ene bord een led op het andere aanzetten.", "Lees het ID-register van een I2C-sensor zonder bibliotheek, met alleen de datasheet.", "Bekijk een I2C-bericht met een logic analyser en zoek het adres, het bevestigingsbit en de data."],
  blocks: [
    { t: "h", id: "compare", text: "De drie in één oogopslag" },
    { t: "table", head: ["", "UART (serieel)", "I2C", "SPI"], rows: [["Draden", "2: TX, RX", "2: SDA, SCL", "4: SCK, MOSI, MISO, CS"], ["Apparaten", "2", "veel, op adres", "veel, elk een eigen CS-draad"], ["Klok", "geen: spreek de snelheid af", "van de controller", "van de controller"], ["Gebruikelijke snelheid", "9600 tot 921 600 bit/s", "100 of 400 kbit/s", "1 tot 80 Mbit/s"], ["Typisch gebruik", "gps, debuggen, modules", "sensoren, kleine schermen", "SD-kaarten, kleurenschermen"]] },
    { t: "p", text: "Alle drie hebben ze een **gedeelde massa** en passende spanningsniveaus nodig." },
    { t: "h", id: "uart", text: "UART" },
    { t: "p", text: "Elke kant zendt op TX en luistert op RX, dus **kruis ze**: TX naar RX, RX naar TX. Er is geen klok, dus beide kanten moeten dezelfde snelheid (*baudrate*) gebruiken. Onleesbare tekens betekenen bijna altijd verschillende snelheden [@sfserial]." },
    { t: "lab", id: "lab-uart", lab: "uart", title: "Eén teken op de draad", tryThis: ["`U` geeft een bijzonder patroon. Waarom zou die populair zijn om de snelheid te testen?", "Vergelijk `A` en `a`: welk bit verschilt?"] },
    { t: "h", id: "i2c", text: "I2C" },
    { t: "figure", fig: "i2c", caption: "Een heel aantal apparaten op twee draden. De controller roept een adres, en het apparaat met dat adres antwoordt." },
    { t: "p", text: "Apparaten trekken de lijnen alleen maar **laag**; weerstanden trekken ze weer hoog [@i2cspec]. Zonder pull-ups werkt er niets. 4,7 kΩ is een goed begin voor 100 kbit/s. Lange draden en veel apparaten voegen capaciteit toe, en dat maakt de flanken traag; gebruik dan 2,2 kΩ of een lagere snelheid [@i2cpullup]. De meeste modules hebben al pull-ups. Controleer naar welke spanning ze trekken: een 5 V-module aan een ESP32 zet 5 V op zijn pinnen." },
    { t: "code", id: "ex-scan", title: "I2C-scanner: wie is daar?", run: false, code: `#include <Wire.h>

void setup() {
  Serial.begin(115200);
  Wire.begin();                 // ESP32: Wire.begin(SDA, SCL) for other pins
  for (uint8_t address = 1; address < 127; address++) {
    Wire.beginTransmission(address);
    if (Wire.endTransmission() == 0) {   // 0 = somebody answered
      Serial.print("Found 0x");
      Serial.println(address, HEX);
    }
  }
  Serial.println("Done");
}

void loop() {}`, after: "Draai deze altijd eerst als je een nieuw I2C-apparaat aansluit. Niets gevonden? Kijk naar voeding, massa, verwisselde SDA en SCL, en pull-ups, in die volgorde." },
    { t: "note", kind: "tip", text: "Twee gelijke sensoren hebben hetzelfde adres en antwoorden tegelijk. Veel sensoren hebben een pin om een tweede adres te kiezen. Zo niet, gebruik dan de tweede I2C-bus van je chip of een multiplexer (TCA9548A)." },
    { t: "h", id: "spi", text: "SPI" },
    { t: "p", text: "SPI is snel en eenvoudig: bij elke klokpuls gaat er één bit uit en komt er één binnen. Elk apparaat heeft zijn eigen **chip select** (CS), die LOW is zolang je ermee praat [@sfspi]. Zet alle CS-pinnen op HIGH voordat je begint, anders antwoorden er meerdere apparaten tegelijk. Datasheets noemen een van vier **modes** (polariteit en fase van de klok); mode 0 komt het meest voor." },
    { t: "h", id: "bytes", text: "Van bytes naar getallen" },
    { t: "p", text: "Een bus vervoert bytes. Een meting van 16 bits komt in twee delen aan, die je samenvoegt met een verschuiving en een OR. De datasheet zegt welke byte eerst komt, en of het getal negatief kan zijn." },
    { t: "predict", id: "pr-bytes", title: "Een temperatuursensor stuurde twee bytes", task: "De hoge byte komt eerst; één stap is 1/256 °C.", code: `void setup() {
  Serial.begin(9600);
  uint8_t high = 0x19;
  uint8_t low = 0x80;
  int16_t raw = (high << 8) | low;
  Serial.println(raw);
  Serial.println(raw / 256.0, 2);
}

void loop() {}`, options: ["153\n0.60", "6528\n25.50", "32793\n128.10", "6528\n25.00"], tag: "byte-order", explain: "0x19 is 25, en 8 bits verschoven is dat 25 × 256 = 6400. Tel er 0x80 = 128 bij op en je hebt 6528. Gedeeld door 256: 25,5 °C." },
    { t: "p", text: "Gebruik `int16_t`, niet `int`, voor een 16-bits waarde met teken. Op een ESP32 heeft een `int` 32 bits, dus −1 °C zou verschijnen als een groot positief getal." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-buses", questions: [
      { q: "Je sluit een gps-module aan via UART en ontvangt niets. Zijn TX gaat naar jouw TX. Wat is er mis?", options: ["Niets, TX hoort bij TX", "TX moet naar RX", "UART heeft pull-ups nodig"], answer: 1, tag: "tx-rx", explain: "Wat de ene kant zendt, moet de andere ontvangen. Twee TX-pinnen aan elkaar zijn twee uitgangen die elkaar tegenwerken." },
      { q: "De I2C-scanner vindt helemaal niets, hoewel voeding en massa kloppen. Wat ontbreekt er meestal bij een losse chip?", options: ["Een klokkristal", "De pull-upweerstanden op SDA en SCL", "Een CS-draad"], answer: 1, tag: "i2c-pullup", explain: "De lijnen kunnen alleen laag worden getrokken. Zonder weerstand worden ze nooit hoog." },
      { q: "Je wilt snel afbeeldingen naar een kleurenscherm schrijven. Welke bus?", options: ["I2C", "SPI", "UART op 9600"], answer: 1, tag: "bus-choice", explain: "Een beeld van 240 × 240 in 16-bits kleur is 115 KB. Via I2C op 400 kbit/s duurt dat meer dan twee seconden, via SPI op 40 Mbit/s ongeveer 25 milliseconden." },
      { q: "De seriële monitor toont `⸮⸮x⸮`. Wat controleer je het eerst?", options: ["De baudrate in de monitor en in de sketch", "De led", "Het I2C-adres"], answer: 0, tag: "baud", explain: "`Serial.begin(115200)` en een monitor op 9600: de bits worden op de verkeerde momenten gelezen." },
    ] },
    { t: "bug", id: "bug-signed", title: "Vorst geeft 255°", task: "Deze ESP32-sketch werkt in de zomer. Bij −1 °C toont hij ongeveer 255 °C. Welke regel is de oorzaak? (Eén stap is 1/256 °C.)", code: `float toCelsius(uint8_t high, uint8_t low) {
  int raw = (high << 8) | low;
  float celsius = raw / 256.0;
  return celsius;
}`, line: 2, tag: "byte-order", explain: "−1 °C wordt verstuurd als 0xFF00. In een 32-bits `int` is dat +65 280, dus 255 °C. In een `int16_t` is het hoogste bit het teken, en is het −256, dus −1 °C.", fixed: `  int16_t raw = (high << 8) | low;` },
    { t: "exercise", id: "ex-weather", title: "Een echte sensor uitlezen", task: ["Sluit een I2C-sensor aan die je hebt (BME280, SHT31, AHT20 …). Zoek zijn adres met de scanner. Installeer de bibliotheek en print elke twee seconden een meting.", "Maak het daarna robuust: wat doet je sketch als de sensor er bij de start niet is? En als je tijdens het draaien een draad lostrekt?"], hints: ["De meeste bibliotheken hebben een `begin()` die `false` teruggeeft als de sensor niet antwoordt.", "`isnan(value)` vertelt je of een bibliotheek *not a number* teruggaf."], solution: `#include <Wire.h>
#include <Adafruit_BME280.h>

Adafruit_BME280 bme;
bool sensorOk = false;

void setup() {
  Serial.begin(115200);
  Wire.begin();
}

void loop() {
  if (!sensorOk) {
    sensorOk = bme.begin(0x76);
    if (!sensorOk) Serial.println("No BME280 at 0x76, trying again");
  } else {
    float t = bme.readTemperature();
    if (isnan(t) || t < -40 || t > 85) {
      Serial.println("Bad reading, starting the sensor again");
      sensorOk = false;
    } else {
      Serial.print(t, 1);
      Serial.println(" C");
    }
  }
  delay(2000);
}`, explainSolution: "Veel voorbeelden eindigen met `while (true);` als de sensor ontbreekt. Een apparaat op een plank heeft dan iemand nodig om het te resetten. Opnieuw proberen kost drie regels." },
  ],
});

/* ================================================================ 12. actuators */
Course.lessons.push({
  id: "actuators",
  part: "mcu",
  title: "Sensoren, motoren, servo's en leds",
  summary: "Dingen laten bewegen en oplichten, en de sensor kiezen die past.",
  intro: "Nu gaat je schakeling de wereld raken. Hier komen ook de grootste stromen en de meeste elektrische storing vandaan.",
  goals: ["een geschikte sensor voor een taak kiezen", "DC-motoren, servo's en stappenmotoren uit elkaar houden", "een motor in beide richtingen besturen met een H-brug", "adresseerbare leds betrouwbaar aansluiten"],
  ideas: ["Laat een servo de temperatuur aanwijzen op een papieren wijzerplaat.", "Meet de blokkeerstroom van een kleine motor: houd de as een seconde tegen terwijl je meet.", "Vergelijk een goedkope en een goede temperatuursensor een dag lang, en teken het verschil in een grafiek."],
  blocks: [
    { t: "h", id: "choose", text: "Een sensor kiezen" },
    { t: "table", head: ["Je wilt weten", "Gebruikelijke keuze", "Vermijd / let op"], rows: [["Temperatuur, vochtigheid", "SHT31, BME280, AHT20 (I2C)", "DHT11: grof en traag. Houd de sensor weg van warme chips"], ["Temperatuur in vloeistof", "DS18B20, waterdicht (1-Wire)", "heeft een pull-up van 4,7 kΩ nodig; veel namaak"], ["Afstand", "VL53L0X (laser, I2C), HC-SR04 (ultrasoon)", "ultrasoon: zachte materialen dempen het, en de uitgang is 5 V"], ["Beweging van mensen", "PIR HC-SR501, radar LD2410", "een PIR heeft na het aanzetten tot een minuut nodig"], ["Bodemvocht", "capacitieve sensor", "vorken die weerstand meten, roesten binnen weken weg"], ["Licht", "BH1750 (I2C), LDR", "een LDR is goedkoop maar niet gekalibreerd"], ["Stand, beweging", "MPU-6050 of een nieuwere IMU", "drift: de hoek van alleen een gyroscoop glijdt langzaam weg"]] },
    { t: "p", text: "Een sensor heeft **resolutie** (de kleinste stap), **nauwkeurigheid** (hoe dicht bij de waarheid) en **herhaalbaarheid**. Een scherm met 21,37 °C zegt niets over nauwkeurigheid: ±0,5 °C is normaal. Vergelijk met iets dat je vertrouwt en corrigeer het verschil: kalibreren." },
    { t: "h", id: "motors", text: "Drie soorten motoren" },
    { t: "table", head: ["", "DC-motor", "Servo", "Stappenmotor"], rows: [["Beweegt", "draait door en door", "naar een hoek, meestal 0–180°", "in precieze stappen, vaak 200 per omwenteling"], ["Aansturing", "PWM via een driver", "één signaaldraad", "een driver met STEP en DIR"], ["Kent zijn positie", "nee", "ja, van binnen", "zolang hij geen stappen mist"], ["Gebruik", "wielen, ventilatoren, pompen", "sturen, armen, kleppen", "3D-printers, klokken"]] },
    { t: "p", text: "Elke motor neemt de meeste stroom als hij stilstaat: de **blokkeerstroom**, vaak vijf tot tien keer de normale stroom. Kies de voeding en de driver daarop." },
    { t: "h", id: "hbridge", text: "Vooruit en achteruit" },
    { t: "figure", fig: "hbridge", caption: "S1 en S4 gesloten: de stroom gaat van links naar rechts door de motor. S2 en S3 gesloten: de andere kant op. S1 en S3 tegelijk: een kortsluiting." },
    { t: "p", text: "Bouw geen H-brug van losse transistors. Een moderne driverchip voorkomt de kortsluiting en heeft de blusdiodes ingebouwd. Goede zijn de TB6612 en DRV8833. Beide hebben een stand-bypin (STBY of SLEEP) die HIGH moet zijn, anders beweegt de motor nooit. De bekende L298N is oud, heeft externe diodes nodig (de meeste modules hebben ze) en verliest ongeveer 2 V, dus een motor van 6 V krijgt maar 4 V, en de chip wordt heet." },
    { t: "code", id: "ex-motor", title: "Eén motor aan een TB6612 of vergelijkbare driver", run: false, code: `const uint8_t IN1 = 7, IN2 = 8, PWM_PIN = 9;

/* speed from -255 (full reverse) to 255 (full forward) */
void motor(int speed) {
  speed = constrain(speed, -255, 255);
  digitalWrite(IN1, speed > 0);
  digitalWrite(IN2, speed < 0);
  analogWrite(PWM_PIN, abs(speed));
}

void setup() {
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(PWM_PIN, OUTPUT);
}

void loop() {
  motor(180);  delay(2000);
  motor(0);    delay(500);        // stop before you reverse
  motor(-180); delay(2000);
  motor(0);    delay(500);
}` },
    { t: "h", id: "servo", text: "Servo's en relais" },
    { t: "p", text: "Een servo krijgt 50 keer per seconde een puls. De breedte bepaalt de hoek: ongeveer 1 ms voor het ene uiterste en 2 ms voor het andere, al hebben veel servo's een groter bereik nodig voor hun volle hoek. De bibliotheek doet dit voor je. Voed een servo uit de **voeding** van 5 V, met 470 µF ernaast, en nooit uit de 3,3 V-pin." },
    { t: "p", text: "Een relais is een schakelaar die door een spoel wordt bewogen: elektrisch gescheiden van je schakeling, maar traag, hoorbaar en een grote verbruiker. Voor lage gelijkspanning is een MOSFET bijna altijd beter. Voor netspanning: zie [de regels in les 3](#/lesson/safety/danger)." },
    { t: "h", id: "neopixel", text: "Adresseerbare leds" },
    { t: "p", text: "In een WS2812B-strip (*NeoPixel*) heeft elke led zijn eigen chip. Eén datadraad stuurt er honderden aan. Vier regels voorkomen de meeste ellende [@neopixel]:" },
    { t: "list", items: ["Reken op maximaal 60 mA per led, en voed lange strips op meerdere punten.", "Een grote condensator (500 tot 1000 µF) over de voeding van de strip.", "Een weerstand van 300 tot 500 Ω in de datalijn, dicht bij de eerste led.", "Een bord van 3,3 V geeft een datasignaal dat bij 5 V eigenlijk te laag is. Het kan werken; een level shifter maakt het betrouwbaar."] },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-actuators", questions: [
      { q: "Je robot herstart telkens als de motoren starten. Wat helpt?", options: ["Een langere `delay` in `setup`", "Een aparte voeding (of regelaar) voor de logica, grote condensatoren, en een gedeelde massa", "Snellere PWM"], answer: 1, tag: "brownout", explain: "De startstroom laat de gedeelde voeding inzakken. Scheid de twee, maar houd de massa's verbonden." },
      { q: "Een gordijn moet elke dag op precies dezelfde plek stoppen. Welke motor is de eenvoudigste keuze?", options: ["DC-motor met een vaste tijd", "Stappenmotor met een eindschakelaar", "Modelbouwservo"], answer: 1, tag: "motor-choice", explain: "Een stappenmotor telt stappen en de eindschakelaar geeft hem na het aanzetten een nulpunt. De snelheid van een DC-motor hangt af van belasting en spanning." },
      { q: "Een driver verliest 2 V, en de motor neemt 1 A van 6 V. Hoeveel warmte zit er in de driver?", options: ["2 W", "4 W", "6 W"], answer: 0, tag: "power", explain: "P = 2 V × 1 A = 2 W: een derde van de energie. Een TB6612 heeft ongeveer 0,5 Ω weerstand en verliest dus 0,5 W: een kwart daarvan." },
      { q: "Een sensor toont 21,37 °C en heeft een nauwkeurigheid van ±0,5 °C. Wat weet je?", options: ["Het is 21,37 °C", "Het is ergens tussen ongeveer 20,9 en 21,9 °C", "Niets"], answer: 1, tag: "accuracy", explain: "De decimalen zijn resolutie, geen nauwkeurigheid. Ze zijn nuttig om kleine **veranderingen** te zien." },
    ] },
    { t: "exercise", id: "ex-fan", title: "Een ventilator die de temperatuur kent", task: ["Ontwerp en bouw een ventilator (5 of 12 V, DC) die start bij 26 °C, bij 32 °C op volle snelheid draait en daartussen evenredig is. Hij mag pas onder 25 °C stoppen. Gebruik een temperatuursensor en een MOSFET.", "Schrijf eerst de functie die van een temperatuur een PWM-waarde maakt, en test die met verzonnen temperaturen in de seriële monitor."], starter: `/* temperature in °C → PWM value from 0 to 255 */
uint8_t fanSpeed(float celsius, bool running) {
  // your code
  return 0;
}`, hints: ["De meeste ventilatoren starten niet bij een lage duty cycle. Laat het bereik bij ongeveer 80 beginnen.", "Hysterese: de grens hangt ervan af of de ventilator al draait."], solution: `/* temperature in °C → PWM value from 0 to 255 */
uint8_t fanSpeed(float celsius, bool running) {
  if (isnan(celsius)) return 255;             // sensor broken: play safe
  float limit = running ? 25.0 : 26.0;        // hysteresis
  if (celsius < limit) return 0;
  if (celsius >= 32.0) return 255;
  if (celsius < 26.0) return 80;              // still running: lowest speed
  return 80 + (celsius - 26.0) / 6.0 * 175;   // 80 at 26 °C, 255 at 32 °C
}

void setup() {
  Serial.begin(9600);
  const float tests[] = {24, 25.5, 26, 29, 32, 40};
  for (float t : tests) {
    Serial.print(t, 1);
    Serial.print(": off ");
    Serial.print(fanSpeed(t, false));
    Serial.print(", running ");
    Serial.println(fanSpeed(t, true));
  }
}

void loop() {}`, explainSolution: "Wat er gebeurt als de sensor faalt, is een ontwerpbeslissing. Bij koelen is volle snelheid veilig. Bij een verwarming zou dat **uit** zijn. Dit heet een **fail-safe** toestand." },
  ],
});
