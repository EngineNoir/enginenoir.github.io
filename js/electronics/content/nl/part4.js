/* nl/part4.js: the Dutch version of ../part4.js. Only the texts people read are translated (see nl/part1.js). */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 13. timing */
Course.lessons.push({
  id: "timing",
  part: "design",
  title: "Meerdere dingen doen: millis, toestandsmachines en interrupts",
  summary: "Laat `delay` achter je, en schrijf firmware die altijd reageert.",
  intro: "`delay` is prima om een led te laten knipperen. Zodra een apparaat twee dingen moet doen, wordt het wachten het probleem. In deze les staan de drie patronen waar bijna alle firmware uit bestaat.",
  goals: ["meerdere taken in een verschillend tempo doen zonder `delay`", "tijden vergelijken op een manier die het overlopen van de klok overleeft", "gedrag beschrijven als een toestandsmachine", "een korte, veilige interruptroutine schrijven"],
  ideas: ["Laat drie leds knipperen met periodes van 300, 500 en 700 ms, in één sketch zonder `delay`.", "Teken de toestandsmachine van een magnetron of een wasmachine. Vergeet de deur niet.", "Meet hoelang één ronde van je `loop` duurt, en print elke seconde de langste tijd."],
  blocks: [
    { t: "h", id: "millis", text: "Op de klok kijken in plaats van wachten" },
    { t: "p", text: "Tijdens `delay(1000)` is het programma doof: knoppen, sensoren en netwerk moeten wachten. Het alternatief is wat je in de keuken doet: af en toe op de klok kijken, en iets doen als het tijd is." },
    { t: "code", id: "ex-tasks", title: "Twee taken, twee ritmes (de eerste 1,2 seconde)", stop: 1200, code: `uint32_t lastSensor = 0;
uint32_t lastReport = 0;

void setup() {
  Serial.begin(9600);
}

void loop() {
  uint32_t now = millis();

  if (now - lastSensor >= 250) {
    lastSensor += 250;
    Serial.print("s ");
  }
  if (now - lastReport >= 1000) {
    lastReport += 1000;
    Serial.println("report");
  }
}`, after: "`last += 250` houdt het ritme exact. Met `last = now` zou elke kleine vertraging optellen. Beide taken lopen onafhankelijk, en je kunt een derde toevoegen zonder aan de andere te komen." },
    { t: "h", id: "rollover", text: "Het overlopen van de klok" },
    { t: "p", text: "`millis()` telt in 32 bits en begint na ongeveer 49,7 dagen weer bij 0 [@millis]. Veel apparaten lopen op dag 50 vast. Het jouwe niet, als je altijd **aftrekt** en een unsigned type gebruikt." },
    { t: "predict", id: "pr-rollover", title: "Vlak voor en vlak na het overlopen", task: "De klok stond op 4 294 967 290 en is inmiddels doorgelopen naar 10. De hoogste waarde is 4 294 967 295.", code: `void setup() {
  Serial.begin(9600);
  uint32_t start = 4294967290UL;
  uint32_t now = 10;
  Serial.println((uint32_t)(now - start));
  Serial.println(now > start + 5 ? "late" : "early");
}

void loop() {}`, options: ["16\nlate", "16\nearly", "4294967280\nlate", "4294967280\nearly"], tag: "rollover", explain: "De aftrekking loopt net zo rond als de klok en geeft 16: precies de milliseconden die voorbij zijn. De vergelijking `now > start + 5` zegt *early*, terwijl het al 11 ms te laat is. Schrijf dus `now - start >= interval`." },
    { t: "h", id: "states", text: "Toestandsmachines" },
    { t: "p", text: "Een apparaat dat dingen na elkaar doet, is altijd in één **toestand** (*state*), en een gebeurtenis brengt het naar een andere. Teken dat eerst. De code schrijft zich dan bijna vanzelf." },
    { t: "figure", fig: "states", caption: "Een plantenbewateraar. De pijlen zijn de enige wegen van de ene toestand naar de andere, dus *pomp voor altijd aan* kan niet gebeuren." },
    { t: "code", id: "ex-fsm", title: "De plantenbewateraar", run: false, code: `const uint8_t PUMP = 5, SOIL = A0;
const int DRY = 600;                        // calibrate for your sensor

enum class State { Idle, Watering, Soaking };
State state = State::Idle;
uint32_t enteredAt = 0;

void go(State next) {
  state = next;
  enteredAt = millis();
  digitalWrite(PUMP, state == State::Watering);   // one place controls the pump
}

void setup() {
  pinMode(PUMP, OUTPUT);
  go(State::Idle);
}

void loop() {
  uint32_t inState = millis() - enteredAt;
  switch (state) {
    case State::Idle:
      if (analogRead(SOIL) > DRY) go(State::Watering);
      break;
    case State::Watering:
      if (inState >= 5000) go(State::Soaking);
      break;
    case State::Soaking:
      if (inState >= 600000UL) go(State::Idle);
      break;
  }
}` },
    { t: "p", text: "Vergelijk dat eens met een stapel variabelen zoals `isPumping`, `wasDry` en `waitingForSoak`. Drie booleans geven acht combinaties, en vijf daarvan slaan nergens op." },
    { t: "h", id: "interrupts", text: "Interrupts" },
    { t: "p", text: "Een **interrupt** onderbreekt je programma heel even, voert een kleine functie uit (de ISR), en gaat dan verder waar het was. Gebruik hem voor dingen die te kort duren om in `loop` te zien: pulsen van een debietmeter, een encoder, wakker worden uit slaap. Voor een knop heb je hem meestal niet nodig." },
    { t: "olist", items: ["**Houd hem kort:** zet een vlag of tel iets. Geen `delay`, geen `Serial`, geen I2C [@attachinterrupt].", "Markeer variabelen die je ermee deelt als **`volatile`**, zodat de compiler ze elke keer opnieuw leest [@volatile].", "Kopieer een gedeelde waarde die groter is dan de chip in één keer kan lezen met **interrupts uit**. Een 8-bits chip heeft vier stappen nodig voor een `uint32_t`, en daar kan een interrupt tussen vallen."] },
    { t: "code", id: "ex-isr", title: "Pulsen tellen", run: false, code: `const uint8_t SENSOR = 2;
volatile uint32_t pulses = 0;

void onPulse() { pulses++; }              // ESP32: void IRAM_ATTR onPulse()

void setup() {
  Serial.begin(9600);
  pinMode(SENSOR, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(SENSOR), onPulse, FALLING);
}

void loop() {
  static uint32_t last = 0;
  if (millis() - last >= 1000) {
    last += 1000;
    noInterrupts();
    uint32_t count = pulses;
    pulses = 0;
    interrupts();
    Serial.println(count);
  }
}`, after: "Gebruik op een ESP32 `portENTER_CRITICAL(&mux)` en `portEXIT_CRITICAL(&mux)`, want die heeft twee kernen. Alleen `volatile` is daar niet genoeg." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "bug", id: "bug-delay", task: "De knop moet de motor meteen stoppen, maar vaak reageert hij tot vijf seconden later. Welke regel is de oorzaak?", code: `void loop() {
  if (digitalRead(STOP) == LOW) digitalWrite(MOTOR, LOW);
  readTemperature();
  sendReport();
  delay(5000);
}`, line: 5, tag: "blocking", explain: "Tijdens `delay(5000)` kijkt niemand naar de knop. Geef het rapport zijn eigen interval met `millis()`. En een echte noodstop is een schakelaar die de stroom van de motor onderbreekt, geen regel code." , fixed: `  static uint32_t last = 0;
  if (millis() - last >= 5000) {
    last += 5000;
    readTemperature();
    sendReport();
  }` },
    { t: "order", id: "ord-isr", title: "Veilig kopiëren", task: "Kopieer een teller die gedeeld wordt met een interrupt, zet hem op nul, en print de kopie.", code: `noInterrupts();
uint32_t count = pulses;
pulses = 0;
interrupts();
Serial.println(count);`, tag: "isr", explain: "Interrupts blijven zo kort mogelijk uit: alleen tijdens het kopiëren en wissen. Printen duurt milliseconden, dus dat komt erna." },
    { t: "quiz", id: "q-timing", questions: [
      { q: "Welke vergelijking werkt ook op dag 50?", options: ["`if (millis() > last + 1000)`", "`if (millis() - last >= 1000)`", "`if (millis() == last + 1000)`"], answer: 1, tag: "rollover", explain: "Unsigned getallen aftrekken geeft de verstreken tijd, ook over het overlopen heen. En test nooit met `==`: je kunt precies die milliseconde missen." },
      { q: "Waarom heeft deze ISR-variabele `volatile` nodig?", code: `bool pressed = false;
void onPress() { pressed = true; }
void waitForPress() { while (!pressed) {} }`, options: ["Om hem sneller te maken", "Anders leest de compiler hem misschien maar één keer en blijft hij eeuwig herhalen", "Omdat `bool` niet mag in een ISR"], answer: 1, tag: "isr", explain: "Vanuit de lus gezien verandert niets `pressed`, dus de compiler mag hem in een register houden. `volatile` dwingt opnieuw lezen af." },
      { q: "Wat mag je in een ISR doen?", options: ["Een sensor uitlezen via I2C", "Een vlag zetten", "`Serial.println` om te debuggen"], answer: 1, tag: "isr", explain: "I2C en Serial hebben zelf interrupts nodig en duren lang. Zet een vlag en doe het werk in `loop`." },
    ] },
    { t: "exercise", id: "ex-traffic", title: "Een verkeerslicht met een knop", task: ["Bouw een verkeerslicht voor auto's (rood, geel, groen) en een knop voor voetgangers. Normaal hebben auto's groen. Na een druk: 2 s geel, 6 s rood, terug naar groen. Maar groen duurt altijd minstens 3 seconden, ook als iemand vlak na rood drukt. Een druk moet op elk moment worden onthouden, behalve tijdens rood.", "Teken eerst de toestandsmachine. Geen `delay`."], hints: ["Toestanden: Green, Yellow, Red. En één variabele: is er een aanvraag?", "De voorwaarde van Green naar Yellow heeft twee delen: een aanvraag, en genoeg tijd in deze toestand."], solution: `const uint8_t RED = 5, YELLOW = 6, GREEN = 7, BUTTON = 4;

enum class Light { Green, Yellow, Red };
Light light;
uint32_t since = 0;
bool request = false;

void go(Light next) {
  light = next;
  since = millis();
  digitalWrite(GREEN, light == Light::Green);
  digitalWrite(YELLOW, light == Light::Yellow);
  digitalWrite(RED, light == Light::Red);
}

void setup() {
  pinMode(RED, OUTPUT);
  pinMode(YELLOW, OUTPUT);
  pinMode(GREEN, OUTPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  go(Light::Green);
}

void loop() {
  uint32_t t = millis() - since;
  if (digitalRead(BUTTON) == LOW && light != Light::Red) request = true;

  switch (light) {
    case Light::Green:
      if (request && t >= 3000) go(Light::Yellow);
      break;
    case Light::Yellow:
      if (t >= 2000) go(Light::Red);
      break;
    case Light::Red:
      request = false;
      if (t >= 6000) go(Light::Green);
      break;
  }
}`, explainSolution: "De knop hoeft niet ontdenderd te worden: een aanvraag die vijf keer wordt gezet, is nog steeds één aanvraag. Goede toestanden laten problemen verdwijnen.", ideas: ["Voeg een voetgangerslicht toe dat de laatste twee seconden knippert.", "Voeg een nachtstand toe met knipperend geel."] },
  ],
});

/* ================================================================ 14. robust firmware */
Course.lessons.push({
  id: "robust",
  part: "design",
  title: "Geheugen, getallen en firmware die blijft draaien",
  summary: "Flash en RAM, overflow, buffers, watchdogs, en rekening houden met fouten.",
  intro: "Als een programma op je laptop vastloopt, start je het opnieuw. Een apparaat op zolder moet dat zelf oplossen. Deze les gaat over firmware die het na een jaar nog doet.",
  goals: ["zeggen wat er in flash, RAM en blijvende opslag staat", "getaltypes kiezen die niet overlopen", "bufferoverruns en versnippering van de heap vermijden", "een watchdog op de goede manier gebruiken"],
  ideas: ["Print een uur lang elke minuut het vrije geheugen van je bord. Wordt het minder?", "Schrijf voor een eigen apparaat op wat er bij elke storing gebeurt: sensor weg, wifi weg, stroom knippert, knop zit vast.", "Test een sketch van jezelf door draden los te trekken terwijl hij draait. Wat verrast je?"],
  blocks: [
    { t: "h", id: "memory", text: "Soorten geheugen" },
    { t: "table", head: ["Geheugen", "Bevat", "Zonder stroom", "UNO R3"], rows: [["Flash", "je programma en constanten", "blijft", "32 KB"], ["SRAM", "variabelen, stack, heap", "weg", "2 KB"], ["EEPROM / NVS", "instellingen, tellers", "blijft, maar slijt", "1 KB"]] },
    { t: "p", text: "2 KB is weinig: één schermbuffer van 128 × 64 pixels neemt de helft. Als stack en heap in elkaar lopen, krijg je geen foutmelding, alleen vreemd gedrag [@memoryguide]. Houd teksten op een UNO in flash met `F()`: `Serial.println(F(\"Hello\"))`." },
    { t: "p", text: "Een EEPROM-cel van de ATmega328P is goed voor 100 000 keer schrijven [@atmega328p]. Schrijf één keer per seconde, en hij kan in iets meer dan een dag versleten zijn. Schrijf alleen als er iets veranderd is, en niet vaker dan nodig." },
    { t: "h", id: "numbers", text: "Getallen met een grens" },
    { t: "p", text: "Een `int` heeft 16 bits op een UNO (tot 32 767) en 32 bits op een ESP32 of Pico [@arduinoint]. Dezelfde sketch kan dus op de ene werken en op de andere falen. Gebruik types die zeggen wat ze zijn: `uint8_t`, `int16_t`, `uint32_t`." },
    { t: "predict", id: "pr-overflow", title: "Een kleine teller", code: `void setup() {
  Serial.begin(9600);
  uint8_t level = 250;
  for (int i = 0; i < 4; i++) level += 2;
  Serial.println(level);

  uint8_t low = 5;
  low -= 10;
  Serial.println(low);
}

void loop() {}`, options: ["258\n-5", "2\n251", "255\n0", "2\n-5"], tag: "overflow", explain: "Een `uint8_t` loopt van 0 tot 255 en begint dan opnieuw: 258 − 256 = 2, en 5 − 10 + 256 = 251. Niemand waarschuwt je. Wil je bij de grenzen stoppen, reken dan in een groter type en gebruik `constrain`." },
    { t: "note", kind: "warn", text: "Een klassieker op de UNO: `uint32_t t = 60 * 1000;`. Beide getallen zijn 16-bits `int`s, dus het product loopt over **voordat** het in de grote variabele komt. Schrijf `60 * 1000UL`." },
    { t: "h", id: "buffers", text: "Vaste buffers" },
    { t: "p", text: "In een klein geheugen kun je het best alles vooraf reserveren. Veel objecten van verschillende grootte maken en weggooien (`String`, `new`) laat gaten achter in de heap, tot er op een dag geen stuk meer is dat groot genoeg is. Gebruik arrays met een vaste grootte, en functies die die grootte kennen:" },
    { t: "code", id: "ex-snprintf", title: "Veilig tekst opbouwen", code: `void setup() {
  Serial.begin(9600);
  char line[24];
  int written = snprintf(line, sizeof line, "t=%d.%d h=%d", 21, 5, 48);
  Serial.println(line);

  char tiny[8];
  written = snprintf(tiny, sizeof tiny, "t=%d.%d h=%d", 21, 5, 48);
  Serial.println(tiny);
  Serial.println(written >= (int)sizeof tiny ? "cut off" : "fits");
}

void loop() {}`, after: "`snprintf` schrijft nooit voorbij het einde en geeft terug hoe lang de tekst had moeten zijn, zodat je kunt merken dat hij is afgekapt." },
    { t: "bug", id: "bug-buffer", task: "Deze functie verzamelt tekens tot het einde van de regel. Dat werkt, tot iemand een lange regel stuurt, en dan gedraagt het apparaat zich vreemd. Welke regel is gevaarlijk?", code: `char buffer[16];
uint8_t length = 0;

void receive(char c) {
  if (c == '\\n') {
    buffer[length] = 0;
    handleLine(buffer);
    length = 0;
  } else {
    buffer[length++] = c;
  }
}`, line: 10, tag: "buffer", explain: "Niets controleert of er plaats is. Teken 17 overschrijft wat er in het geheugen na de buffer komt. Houd één plek vrij voor de afsluitende 0.", fixed: `  } else if (length < sizeof buffer - 1) {
    buffer[length++] = c;
  }` },
    { t: "h", id: "failures", text: "Houd rekening met fouten" },
    { t: "list", items: ["**Controleer elk antwoord.** Gaf `begin()` `false` terug? Zegt de sensor 85 °C of `NaN`? Bepaal wat er dan gebeurt.", "**Niets wacht eeuwig.** Elke wachttijd heeft een grens.", "**Begin in een veilige toestand.** Pompen, verwarmingen en motoren zijn uit tot het programma anders beslist, ook tijdens een reset (daarvoor is de pull-down op de gate).", "**Begrens in hardware** wat nooit mag gebeuren: een zekering, een thermische beveiliging, een eindschakelaar. Software faalt."] },
    { t: "h", id: "watchdog", text: "De watchdog" },
    { t: "p", text: "Een **watchdog** is een timer in de chip die hem reset, tenzij je programma regelmatig zegt: *ik leef nog*. Als het programma vastloopt, herstart het apparaat vanzelf. De ESP32 heeft er meerdere [@espwdt]." },
    { t: "code", id: "ex-wdt", title: "Een watchdog op de UNO R3", run: false, code: `#include <avr/wdt.h>

void setup() {
  wdt_enable(WDTO_4S);          // reset after 4 seconds of silence
}

void loop() {
  bool sensorsOk = true;        // = readSensors() in a real program
  bool outputsOk = true;        // = updateOutputs()
  if (sensorsOk && outputsOk) wdt_reset();   // only when all is well
}`, after: "Reset hem op **één** plek in de hoofdlus, nooit in een timerinterrupt: die blijft vrolijk doorlopen terwijl je programma vastzit. En zoek ook de oorzaak: een watchdog is een airbag, geen rem." },
    { t: "p", text: "De **brownout-detector** is zijn broertje: hij houdt de chip in reset zolang de voedingsspanning te laag is, want een processor op 2 V doet onvoorspelbare dingen. Laat hem aan. Meldingen erover wijzen naar je voeding." },
    { t: "h", id: "structure", text: "Code die je volgend jaar nog kunt lezen" },
    { t: "list", items: ["Geef elke pin en elke grens een naam bovenaan. Geen losse getallen in de code.", "Scheid **lezen**, **beslissen** en **doen**. Het beslisgedeelte kun je op je laptop testen, zonder hardware.", "Zet het vanaf de eerste dag in Git, met het schema en de versies van je bibliotheken.", "Zet alle waarschuwingen van de compiler aan, en los ze op."] },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-robust", questions: [
      { q: "Op een UNO R3 geeft `int seconds = 40000;` …", options: ["40000", "een negatief getal", "een compileerfout"], answer: 1, tag: "overflow", explain: "Het past niet in 16 bits: 40 000 − 65 536 = −25 536. De compiler geeft hoogstens een waarschuwing. Gebruik `uint32_t`." },
      { q: "Waar reset je de watchdog?", options: ["In een timerinterrupt, dan vergeet je het nooit", "Op één plek in de hoofdlus, nadat je hebt gecontroleerd dat alles werkt", "In elke functie"], answer: 1, tag: "watchdog", explain: "Hij moet bewijzen dat het programma als geheel nog draait." },
      { q: "Een instelling moet een stroomstoring overleven. Hoe bewaar je hem?", options: ["In een globale variabele", "In EEPROM of NVS, alleen als hij verandert", "In EEPROM, elke keer dat `loop` draait"], answer: 1, tag: "eeprom", explain: "`loop` draait duizenden keren per seconde: één keer schrijven duurt ongeveer 3 ms, dus je zou binnen enkele minuten aan 100 000 keer schrijven zitten." },
      { q: "Een temperatuursensor regelt een verwarming. De sensor gaat kapot en geeft `NaN`. Wat moet er gebeuren?", options: ["De laatste toestand houden", "Verwarming uit, en de storing melden", "Verwarming aan, voor de zekerheid"], answer: 1, tag: "failsafe", explain: "Fail-safe is voor een verwarming: uit. En er hoort ook een thermische zekering in, die zonder software werkt." },
    ] },
    { t: "exercise", id: "ex-average", title: "Een voortschrijdend gemiddelde", task: ["Schrijf een klasse `Average` die de laatste 8 metingen in een vaste array bewaart en hun gemiddelde teruggeeft. Zolang er nog geen 8 metingen zijn, neemt hij het gemiddelde van wat hij heeft. Geen `new`, en in `add` geen lussen over oude gegevens."], starter: `class Average {
 public:
  void add(int16_t value) {
    // your code
  }
  int16_t get() const {
    // your code
    return 0;
  }
};`, hints: ["Een **ringbuffer**: een array met een index die aan het einde teruggaat naar 0.", "Bewaar de som. Vervangt een nieuwe waarde een oude, trek dan de oude af en tel de nieuwe op.", "Welk type kan de som van acht `int16_t`-waarden bevatten?"], solution: `class Average {
 public:
  void add(int16_t value) {
    sum += value - values[index];       // the old value leaves, the new one enters
    values[index] = value;
    index = (index + 1) % SIZE;
    if (count < SIZE) count++;
  }
  int16_t get() const { return count ? sum / count : 0; }

 private:
  static const uint8_t SIZE = 8;
  int16_t values[SIZE] = {};            // starts with zeros
  int32_t sum = 0;
  uint8_t index = 0;
  uint8_t count = 0;
};

void setup() {
  Serial.begin(9600);
  Average a;
  a.add(10);
  a.add(20);
  Serial.println(a.get());              // 15
  for (int i = 0; i < 8; i++) a.add(100);
  Serial.println(a.get());              // 100
}

void loop() {}`, explainSolution: "Een ringbuffer heeft een vaste grootte, verplaatst nooit gegevens en kan niet versnipperen. Je komt hem overal tegen: in seriële poorten, logboeken en geluid." },
  ],
});

/* ================================================================ 15. ESP32 and wireless */
Course.lessons.push({
  id: "esp32",
  part: "design",
  title: "ESP32: pinnen, wifi, taken en beveiliging",
  summary: "De pinnen die bijten, verbindingen die zichzelf herstellen, FreeRTOS, MQTT, en de deur niet open laten staan.",
  intro: "De ESP32 is een bijzondere chip voor zijn prijs, met een paar valkuilen waar iedereen één keer in stapt. Na deze les loop je eromheen.",
  goals: ["veilige pinnen kiezen op een ESP32", "verbinden met wifi zonder te blokkeren, en opnieuw verbinden", "werk verdelen over FreeRTOS-taken met een queue", "een verbonden apparaat op basisniveau beveiligen"],
  ideas: ["Maak een pinnenplan voor een project: elke functie, zijn pin, en waarom die pin veilig is.", "Zet je router uit terwijl je apparaat draait. Hoelang duurt het tot het terug is nadat je hem weer aanzet?", "Lees de dertien hoofdpunten van ETSI EN 303 645 en leg een slim apparaat in huis ernaast."],
  blocks: [
    { t: "h", id: "pins", text: "Welke pinnen zijn veilig?" },
    { t: "p", text: "Deze tabel is voor de **klassieke ESP32** (WROOM-32-module). Een S3, C3 of C6 heeft andere pinnen en andere uitzonderingen: zoek altijd je eigen type op [@espgpio]." },
    { t: "table", head: ["GPIO", "Gebruik", "Waarom"], rows: [["4, 13, 14, 16–19, 21–23, 25–27, 32, 33", "**goede keuzes**", "14 geeft een kort signaal bij de start; 16 en 17 zijn bezet op modules met PSRAM; 13 en 14 zijn ook JTAG"], ["34, 35, 36, 39", "alleen ingang", "geen uitgang, geen interne pull-ups"], ["0, 2, 5, 12, 15", "voorzichtig", "**strapping pins**: hun niveau bij de start bepaalt hoe de chip opstart"], ["1, 3", "vermijden", "de seriële verbinding met je computer"], ["6–11", "**nooit**", "verbonden met het flashgeheugen"]] },
    { t: "note", kind: "warn", text: "GPIO 12 is de gemeenste. Is die bij de start HIGH, dan kiest de chip 1,8 V voor zijn flashgeheugen, en de meeste borden starten dan niet op. Werkt het op je bureau, maar start het niet met je sensor eraan? Denk aan de strapping pins." },
    { t: "h", id: "wifi", text: "Wifi die zichzelf herstelt" },
    { t: "p", text: "De meeste voorbeelden wachten in `setup` tot er verbinding is. Staat de router uit, dan doet het apparaat helemaal niets. Behandel het netwerk als iets dat komt en gaat:" },
    { t: "code", id: "ex-wifi", title: "Verbinden op de achtergrond", run: false, code: `#include <WiFi.h>
#include "secrets.h"            // WIFI_NAME and WIFI_PASSWORD; not in Git!

uint32_t lastTry = 0;

void keepWifi() {
  if (WiFi.status() == WL_CONNECTED) return;
  if (lastTry != 0 && millis() - lastTry < 15000) return;   // give it time
  lastTry = millis();
  Serial.println("Wi-Fi: connecting");
  WiFi.disconnect();
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
}

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);          // be a client, not an access point
}

void loop() {
  keepWifi();
  // measuring and controlling go on, with or without a network
  if (WiFi.status() == WL_CONNECTED) {
    // send what has been collected
  }
  delay(10);
}`, after: "Zet `secrets.h` in `.gitignore`. Een wachtwoord dat één keer in een openbare repository heeft gestaan, is geen geheim meer, ook niet nadat je het hebt verwijderd." },
    { t: "h", id: "rtos", text: "Taken en queues" },
    { t: "p", text: "Op de ESP32 draait **FreeRTOS**, een klein besturingssysteem dat tussen taken wisselt; je `loop` is er een van. De klassieke ESP32 en de S3 hebben twee kernen [@espfreertos]. Gebruik taken als klussen een verschillende haast hebben: elke 10 ms regelen, het netwerk wanneer het uitkomt." },
    { t: "code", id: "ex-rtos", title: "De ene taak meet, de andere verstuurt", run: false, code: `QueueHandle_t readings;

void measureTask(void *) {
  for (;;) {
    int mv = analogReadMilliVolts(34);
    xQueueSend(readings, &mv, 0);            // full? then drop this one
    vTaskDelay(pdMS_TO_TICKS(100));          // sleeps; others can run
  }
}

void sendTask(void *) {
  int mv;
  for (;;) {
    if (xQueueReceive(readings, &mv, portMAX_DELAY)) {   // sleeps until there is work
      Serial.println(mv);                    // here you would use the network
    }
  }
}

void setup() {
  Serial.begin(115200);
  readings = xQueueCreate(20, sizeof(int));
  xTaskCreate(measureTask, "measure", 4096, nullptr, 2, nullptr);
  xTaskCreate(sendTask, "send", 4096, nullptr, 1, nullptr);
}

void loop() { vTaskDelay(portMAX_DELAY); }`, after: "De getallen zijn de stackgrootte in bytes en de prioriteit. De queue geeft kopieën door, dus de taken delen geen variabelen en kunnen elkaar niet in de weg zitten." },
    { t: "note", kind: "tip", text: "Begin niet met taken. `millis()` en een toestandsmachine zijn makkelijker te begrijpen en te debuggen. Neem een taak als een bibliotheek blokkeert, of als timing er echt toe doet. Gebruiken twee taken dezelfde I2C-bus, bescherm die dan met een mutex." },
    { t: "h", id: "protocols", text: "Hoe verstuur je het?" },
    { t: "table", head: ["Techniek", "Goed voor"], rows: [["HTTP-verzoek", "af en toe een waarde naar een webdienst sturen"], ["**MQTT**", "domotica: apparaten publiceren op *topics*, andere abonneren zich, een broker geeft het door [@mqtt]"], ["Webserver op de ESP32", "een instellingenpagina in je eigen netwerk"], ["ESP-NOW", "van ESP32 naar ESP32 zonder router; korte tijd wakker"], ["Bluetooth LE", "naar een telefoon in de buurt, op een batterij"], ["Zigbee / Thread (C6, H2)", "bestaande smarthome-netwerken"], ["LoRa (aparte module)", "kilometers bereik, een paar bytes per keer"]] },
    { t: "p", text: "MQTT heeft iets dat de moeite waard is: de **last will**. De broker meldt *offline* als je apparaat verdwijnt zonder gedag te zeggen." },
    { t: "h", id: "security", text: "Beveiliging" },
    { t: "p", text: "Een verbonden apparaat is een computer in iemands netwerk. De Europese norm voor consumentenapparaten begint met drie dingen [@etsi303645]:" },
    { t: "olist", items: ["**Geen universele standaardwachtwoorden.** Elk apparaat een eigen, of laat de gebruiker kiezen.", "**Een manier om meldingen van kwetsbaarheden te ontvangen.** Bij een hobbyproject: een contactadres in de README.", "**Houd de software actueel.** Bouw dus updates via het netwerk (OTA) in, beschermd met een wachtwoord of handtekening."] },
    { t: "list", items: ["Gebruik **TLS** (`https`, `mqtts`) en controleer het certificaat. `setInsecure()` in een voorbeeld betekent: iedereen kan zich voordoen als de server.", "Zet nooit een poort op je router open naar een ESP32. Laat hem zelf naar buiten verbinden, of gebruik een VPN.", "Wie het apparaat in handen heeft, kan de flash lezen, ook je wifi-wachtwoord. Voor producten bestaan er *secure boot* en *flash encryption* [@espsecurity]. Thuis helpt een apart gastnetwerk voor je gadgets al veel.", "Vertrouw niets dat binnenkomt: controleer lengte en bereik voordat je het gebruikt."] },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-esp32", questions: [
      { q: "Je ESP32 start alleen op als de sensor op GPIO 12 is losgekoppeld. Waarom?", options: ["GPIO 12 is alleen een ingang", "GPIO 12 is een strapping pin, en de sensor maakt hem HIGH bij de start", "De sensor gebruikt te veel stroom"], answer: 1, tag: "strapping", explain: "Bij de start leest de chip de pin om de spanning van zijn flash te kiezen. Verplaats de sensor naar bijvoorbeeld GPIO 27." },
      { q: "Wat moet een thermostaat doen als wifi weg is?", options: ["In een lus wachten tot het terug is", "Doorgaan met regelen, en af en toe opnieuw proberen te verbinden", "Herstarten"], answer: 1, tag: "network-optional", explain: "De hoofdfunctie mag niet van het netwerk afhangen." },
      { q: "Twee taken schrijven naar dezelfde I2C-bus. Wat heb je nodig?", options: ["Niets, er zijn twee kernen", "Een mutex, of één taak die de bus beheert", "`volatile`"], answer: 1, tag: "shared", explain: "Anders kunnen berichten door elkaar raken. Het netste ontwerp heeft één taak die de bus beheert en de resultaten via een queue deelt." },
      { q: "Is het een probleem dat je wifi-wachtwoord in een sketch op GitHub staat?", options: ["Alleen als de repository populair is", "Ja: verander het wachtwoord en houd geheimen buiten Git", "Nee, je moet in de buurt zijn om het te gebruiken"], answer: 1, tag: "secrets", explain: "Bots doorzoeken openbare repositories de hele dag op geheimen. Verwijderen is niet genoeg, want het staat nog in de geschiedenis." },
    ] },
    { t: "exercise", id: "ex-offline", title: "Nooit een meting kwijt", task: ["Schrijf een kleine opslag voor metingen die niet verstuurd konden worden: `push(value)` voegt er een toe, `pop(value)` haalt de oudste eruit. Er passen 5 waarden in. Is hij vol, dan wordt de oudste overschreven: recente gegevens zijn het belangrijkst.", "Test het zonder netwerk, met de seriële monitor."], starter: `class Backlog {
 public:
  void push(float value) {
    // your code
  }
  bool pop(float &value) {      // false when empty
    // your code
    return false;
  }
};`, hints: ["Het is weer een ringbuffer (les 14), nu met een begin en een aantal.", "De plek voor een nieuwe waarde is `(start + count) % SIZE`.", "Is hij vol, dan schuift het begin één op."], solution: `class Backlog {
 public:
  void push(float value) {
    values[(start + count) % SIZE] = value;
    if (count < SIZE) count++;
    else start = (start + 1) % SIZE;    // full: the oldest is gone
  }
  bool pop(float &value) {
    if (count == 0) return false;
    value = values[start];
    start = (start + 1) % SIZE;
    count--;
    return true;
  }

 private:
  static const uint8_t SIZE = 5;
  float values[SIZE];
  uint8_t start = 0;
  uint8_t count = 0;
};

void setup() {
  Serial.begin(115200);
  Backlog b;
  for (int i = 1; i <= 7; i++) b.push(i);
  float v;
  while (b.pop(v)) Serial.println(v, 0);   // 3 4 5 6 7
}

void loop() {}`, explainSolution: "In een echt apparaat bewaar je ook de **tijd** van elke meting (van NTP), want de ontvanger kan niet weten hoe oud die is.", ideas: ["Verwijder een waarde pas als de server hem heeft bevestigd: eerst `peek`, dan `drop`."] },
  ],
});

/* ================================================================ 16. low power */
Course.lessons.push({
  id: "lowpower",
  part: "design",
  title: "Zuinig: maanden op een batterij",
  summary: "Gemiddelde stroom, deep sleep, en de onderdelen vinden die nooit slapen.",
  intro: "Een ESP32 die altijd aanstaat, trekt een goede batterij in een dag leeg. Dezelfde chip kan een jaar op die batterij werken. Het verschil is hoeveel van de tijd hij slaapt.",
  goals: ["de gemiddelde stroom en de batterijduur berekenen", "deep sleep gebruiken op een ESP32", "de verborgen verbruikers op een bord vinden", "de tijd dat hij wakker is verkorten"],
  ideas: ["Meet hoelang je bord wakker is: zet bij de start een pin op HIGH en vlak voor het slapen op LOW, en bekijk dat met een logic analyser.", "Zoek uit wat je ontwikkelbord in deep sleep verbruikt, en door welk onderdeel dat komt.", "Ontwerp een deurbel die helemaal geen stroom gebruikt tot iemand erop drukt."],
  blocks: [
    { t: "h", id: "average", text: "Het gaat om het gemiddelde" },
    { t: "p", text: "Gemiddelde stroom = (stroom wakker × tijd wakker + stroom in slaap × tijd in slaap) / totale tijd. De batterijduur is de capaciteit gedeeld door dat getal." },
    { t: "lab", id: "lab-battery", lab: "battery", title: "Hoelang gaat hij mee?", text: "Het lab rekent op 80% van de capaciteit.", tryThis: ["Begin met de standaardwaarden. Halveer nu de tijd dat hij wakker is.", "Zet de slaapstroom op 10 mA, zoals bij een bord met een voedingsled en een oude regelaar. Wat blijft er over?", "Zet hem daarna op 10 µA."] },
    { t: "h", id: "sleep", text: "Deep sleep" },
    { t: "table", head: ["Toestand van de ESP32", "Stroom (alleen de chip)", "Geheugen"], rows: [["Wifi zendt", "pieken van enkele honderden mA", "blijft"], ["Aan het werk, radio uit", "20 tot 70 mA", "blijft"], ["Light sleep", "ongeveer 0,8 mA", "blijft"], ["Deep sleep met timer", "ongeveer 10 µA", "alleen RTC-geheugen"]] },
    { t: "p", text: "De waarden komen uit de datasheet van de klassieke ESP32 [@esp32ds]. Na **deep sleep** begint het programma opnieuw bij `setup`. Alleen variabelen in het RTC-geheugen overleven [@espsleep]." },
    { t: "code", id: "ex-sleep", title: "Meten, versturen, tien minuten slapen", run: false, code: `#include "esp_sleep.h"

RTC_DATA_ATTR uint32_t wakeups = 0;       // survives deep sleep
const uint64_t SLEEP_S = 600;

void setup() {
  Serial.begin(115200);
  wakeups++;
  int mv = analogReadMilliVolts(34);
  Serial.printf("wake-up %lu: %d mV\\n", (unsigned long)wakeups, mv);

  // send it here, with a time limit of a few seconds

  esp_sleep_enable_timer_wakeup(SLEEP_S * 1000000ULL);   // microseconds
  Serial.flush();                         // let the last text go out
  esp_deep_sleep_start();                 // nothing after this line runs
}

void loop() {}` },
    { t: "note", kind: "warn", text: "`SLEEP_S` heeft niet voor niets 64 bits. 3600 × 1 000 000 microseconden past in 32 unsigned bits, maar twee uur niet, en dan wordt je apparaat veel te vroeg wakker." },
    { t: "h", id: "hidden", text: "De onderdelen die nooit slapen" },
    { t: "p", text: "De chip slaapt op 10 µA, je meter wijst 8 mA aan. De rest van het bord is nog wakker:" },
    { t: "list", items: ["De **voedingsled**: 1 tot 5 mA, dag en nacht.", "De **regelaar**: een AMS1117 gebruikt zelf al ongeveer 5 mA. Zoek een lage *quiescent current* (Iq), een paar µA.", "De **USB-naar-serieel-chip**, als de batterij die ook voedt.", "**Sensoren** die blijven meten: gebruik hun slaapstand, of schakel hun voeding met een MOSFET.", "**Pull-ups en spanningsdelers**: 10 kΩ naar een pin die LOW blijft, kost 0,33 mA bij 3,3 V."] },
    { t: "p", text: "Kies voor een batterijproject een bord dat daarvoor gemaakt is en dat zijn deep-sleepstroom vermeldt, of ontwerp er zelf een (les 18)." },
    { t: "h", id: "awake", text: "Korter wakker" },
    { t: "list", items: ["Meet **eerst**, zet wifi **daarna** aan.", "Verzamel tien metingen in het RTC-geheugen en verstuur ze samen.", "Verbinden kost seconden, vooral voor het vinden van het netwerk en het krijgen van een adres. Met een vast IP-adres en een onthouden kanaal gaat het veel sneller, en ESP-NOW hoeft helemaal niet te verbinden.", "Geef het na een tijdje op. Een dode router mag je batterij niet leegtrekken."] },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "predict", id: "pr-average", title: "Gemiddelde stroom", task: "4 seconden wakker op 90 mA, de rest van 10 minuten in slaap op 0,02 mA.", code: `void setup() {
  Serial.begin(9600);
  float awake = 90.0 * 4 / 600;
  float asleep = 0.02 * 596 / 600;
  float average = awake + asleep;
  Serial.println(average, 2);
  Serial.println(2000 * 0.8 / average / 24, 0);   // days on 2000 mAh
}

void loop() {}`, options: ["0.62\n108", "0.60\n8", "45.01\n1", "6.02\n11"], tag: "average", explain: "De 4 seconden wakker geven gemiddeld 0,6 mA, al het slapen maar 0,02 mA. Voor een langere levensduur maak je dus de tijd wakker korter." },
    { t: "quiz", id: "q-power2", questions: [
      { q: "Een variabele moet op een ESP32 zijn waarde houden tijdens deep sleep. Wat doe je?", options: ["Hem `static` maken", "Hem declareren met `RTC_DATA_ATTR`", "Hem `volatile` maken"], answer: 1, tag: "deepsleep", explain: "Gewoon RAM staat uit tijdens deep sleep. RTC-geheugen blijft aan. (Na een stroomonderbreking is ook dat weg; dan heb je NVS nodig.)" },
      { q: "Je sensor gebruikt 6 mA in deep sleep. De chip hoort 10 µA te gebruiken. Wat controleer je het eerst?", options: ["De code", "De voedingsled en de regelaar van het bord", "De capaciteit van de batterij"], answer: 1, tag: "quiescent", explain: "Milliampères in slaap komen bijna altijd van de onderdelen rond de chip." },
      { q: "Wakker zijn kost gemiddeld 0,6 mA en slapen 0,01 mA. Waarmee win je de meeste batterijduur?", options: ["Een regelaar met een lagere ruststroom", "Half zo vaak wakker worden", "Een ander merk batterij"], answer: 1, tag: "average", explain: "Pak het grootste deel het eerst aan. Hier is dat de tijd dat hij wakker is." },
    ] },
    { t: "exercise", id: "ex-node", lang: "text", title: "Een jaar op twee batterijen", task: ["Je ontwerpt een temperatuursensor met een ESP32-C3 op twee AA-alkalinebatterijen in serie (2500 mAh) met een zuinige boost-converter naar 3,3 V. Hij moet een jaar meegaan.", "Hoe hoog mag de gemiddelde stroom zijn? De hele schakeling gebruikt 40 µA in slaap en 80 mA gedurende 3 seconden per meting: hoe vaak mag hij versturen? Neem 80% van de capaciteit, en bedenk dat de converter de spanning van 2,4 V (gemiddeld) naar 3,3 V brengt met een rendement van 85%."], hints: ["Een jaar heeft 8760 uur.", "Vermogen in = vermogen uit / rendement. Hoeveel stroom verlaat de batterij dus voor elke mA bij 3,3 V?"], solution: `Toegestaan gemiddelde uit de batterij
  2500 × 0,8 / 8760 h = 0,228 mA

Converter: 1 mA bij 3,3 V kost 3,3 / (2,4 × 0,85) = 1,62 mA uit de batterij
  toegestaan bij 3,3 V = 0,228 / 1,62 = 0,141 mA

Slapen kost 0,040 mA, dus er blijft 0,101 mA over voor wakker zijn
  80 mA × 3 s = 240 mA·s per meting
  240 / 0,101 = 2380 s → ongeveer één keer per 40 minuten

Kies één keer per uur: 240 / 3600 = 0,067 mA
  totaal 0,107 mA bij 3,3 V → 0,173 mA uit de batterij → ongeveer 1,3 jaar`, explainSolution: "Rond af naar de veilige kant: batterijen leveren minder in de kou, en wifi heeft soms een tweede poging nodig. Wil je vaker versturen, maak dan de 3 seconden korter." },
  ],
});
