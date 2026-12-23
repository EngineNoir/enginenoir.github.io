/* nl/part5.js: the Dutch version of ../part5.js. Only the texts people read are translated (see nl/part1.js). */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 17. debugging */
Course.lessons.push({
  id: "debugging",
  part: "make",
  title: "Fouten zoeken",
  summary: "Een methode die werkt, het juiste instrument, en een tabel met symptomen.",
  intro: "Niets werkt de eerste keer, ook niet bij professionals. Zij hebben een methode: meten, niet gokken.",
  goals: ["stap voor stap een fout zoeken", "kiezen tussen multimeter, seriële monitor, logic analyser en oscilloscoop", "veelvoorkomende symptomen herkennen", "een nuttige vraag stellen als je vastzit"],
  ideas: ["Laat iemand een fout inbouwen in je werkende schakeling, en vind die met alleen metingen. Wissel daarna van rol.", "Houd voor één project een logboek bij: elke fout, hoe je hem vond, hoe je hem eerder had kunnen vinden.", "Neem het indrukken van een knop op met een logic analyser of oscilloscoop en meet het stuiteren."],
  blocks: [
    { t: "h", id: "method", text: "De methode" },
    { t: "olist", items: ["**Beschrijf** wat je verwacht en wat je ziet. *Het werkt niet* is geen beschrijving.", "**Eerst de voeding.** Meet de spanning bij de pinnen van de chip, onder belasting. Dan de massa. Dan de warmte.", "**Ga terug** naar de laatste versie die werkte. Wat is er anders?", "**Halveer het probleem.** Meet in het midden van de keten. Goed? Dan zit de fout erachter. Fout? Ervoor.", "**Verander één ding tegelijk**, en schrijf het op.", "**Verklaar** de fout voordat je hem opgelost noemt. Een fout die vanzelf verdwijnt, komt ook vanzelf terug."] },
    { t: "note", kind: "tip", text: "Bewaar een piepkleine testsketch voor elk onderdeel: alleen het scherm, alleen de sensor. Werkt die, dan klopt je bedrading en zit de fout in het grote programma. Die ene stap halveert bijna elk probleem." },
    { t: "h", id: "instruments", text: "Het juiste instrument" },
    { t: "table", head: ["Instrument", "Laat zien", "Laat niet zien"], rows: [["Multimeter", "constante spanningen, verbindingen, kortsluiting", "alles wat snel gaat: een dip van 1 ms is onzichtbaar"], ["Seriële monitor", "wat je programma *denkt*", "wat er echt op de draden gebeurt"], ["Logic analyser", "digitale signalen in de tijd; leest UART, I2C en SPI voor je", "spanningsniveaus, ruis"], ["Oscilloscoop", "de echte vorm van de spanning: dips, naslingeren, ruis", "lange berichten, op een handige manier"], ["Debugger (JTAG/SWD)", "variabelen en call stack terwijl het programma stilstaat", "problemen die van de tijd afhangen"]] },
    { t: "p", text: "Laat een logic analyser minstens vier keer zo snel meten als het signaal: minstens 2 MHz voor I2C van 400 kHz. Sluit bij een oscilloscoop de massaklem alleen aan op massa: bij de meeste scopes is die verbonden met de randaarde." },
    { t: "h", id: "symptoms", text: "Symptomen en verdachten" },
    { t: "table", head: ["Symptoom", "Kijk hier het eerst"], rows: [["Bord wordt niet gevonden", "kabel zonder datadraden, driver, verkeerde poort"], ["Herstart willekeurig", "voeding zakt in (motor, wifi), watchdog, stack overflow: print de reden van de reset"], ["Ingang verandert vanzelf", "zwevende pin, geen gedeelde massa, lange draden"], ["Werkt als je het aanraakt", "zwevende ingang, los contact, slechte soldeerverbinding, ontbrekende massa"], ["I2C vindt niets", "SDA en SCL verwisseld, geen pull-ups, geen voeding, verkeerde spanning"], ["Onleesbare tekens op serieel", "baudrate, spanningsniveau"], ["Onderdeel wordt heet", "verkeerd om, kortgesloten, twee uitgangen tegen elkaar in"], ["Werkt op USB, niet op de batterij", "voeding te zwak of te laag, massa ontbreekt"], ["Gaat na dagen fout", "geheugenlek, overlopen van `millis`, wifi die nooit opnieuw verbindt"]] },
    { t: "h", id: "logging", text: "Goede meldingen" },
    { t: "p", text: "Print *wat*, *waar* en *wanneer*, met de eenheid. `712` zegt je morgen niets meer." },
    { t: "code", id: "ex-log", title: "Een kleine logfunctie", code: `#define LOG(fmt, ...) do { \\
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

void loop() {}`, after: "Tijd, functie, waarde, grens en beslissing op één regel. Print altijd de versie bij de start: je gaat je afvragen welke er op dat apparaat staat." },
    { t: "note", kind: "warn", text: "Printen verandert de timing. Een fout die verdwijnt als je `Serial.println` toevoegt, is een timingfout. Zet dan een vrije pin HIGH en LOW rond het verdachte stuk, en kijk met een logic analyser: dat kost hooguit een paar microseconden." },
    { t: "h", id: "asking", text: "Om hulp vragen" },
    { t: "p", text: "Schrijf op: het doel, het schema (een tekening, niet alleen een foto van draden), het precieze bord, de kleinste sketch die de fout laat zien, wat je hebt gemeten en wat je hebt geprobeerd. De helft van de keren vind je het antwoord tijdens het schrijven." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-debug", questions: [
      { q: "Een schakeling die gisteren werkte, is dood. Wat meet je het eerst?", options: ["Het signaal op de datadraad van het scherm", "De voedingsspanning bij de chip", "De waarde van de weerstanden"], answer: 1, tag: "power-first", explain: "Zonder de juiste voeding zeggen alle andere metingen niets. Het kost tien seconden." },
      { q: "De multimeter toont een constante 3,3 V, maar je vermoedt dat de voeding inzakt als wifi start. Hoe controleer je dat?", options: ["Nog een keer meten, preciezer", "Met een oscilloscoop: eenmalige trigger vlak onder 3,3 V", "Met een logic analyser"], answer: 1, tag: "instrument", explain: "Een multimeter middelt over een flink deel van een seconde. Een oscilloscoop vangt de dip van een fractie van een milliseconde." },
      { q: "Je hebt de kabel, de bibliotheek en de weerstand verwisseld, en nu werkt het. Wat is je probleem?", options: ["Geen, het werkt", "Je weet niet welke van de drie de oorzaak was"], answer: 1, tag: "one-change", explain: "Maak de veranderingen één voor één ongedaan tot het weer misgaat. Dan weet je het, en heb je volgende maand niet dezelfde fout." },
      { q: "Een ingang werkt als je je vinger erbij houdt. Waar wijst dat op?", options: ["De chip is te koud", "De ingang zweeft, of er ontbreekt een massa"], answer: 1, tag: "floating", explain: "Je lichaam brengt storing en capaciteit naar de draad. Een aangesloten ingang met een stevig niveau merkt daar niets van." },
    ] },
    { t: "exercise", id: "ex-hunt", lang: "text", title: "De kas die herstart", task: ["De regeling van een kas (ESP32, een 5 V-pomp met MOSFET, een vochtigheidssensor aan 2 m kabel via I2C, alles op één adapter van 5 V en 1 A) herstart een paar keer per dag, meestal als de pomp start. En soms geeft de sensor niets meer tot de volgende herstart.", "Maak een plan: wat meet je, in welke volgorde, en wat vertelt elk resultaat je? Welke aanpassingen verwacht je?"], hints: ["Misschien zijn er twee aparte fouten.", "I2C is ontworpen voor afstanden binnen een apparaat."], solution: `Fout 1: herstarts
  1  Print esp_reset_reason() bij de start.
       brownout → voeding     task watchdog → code
  2  Oscilloscoop op de 5 V en 3,3 V bij de ESP32, trigger op een dip,
     schakel de pomp. Is er een dip?
  3  Test: pomp op een eigen voeding (gedeelde massa). Weg? Dan bewezen.
  Aanpassen: voeding van 5 V, 3 A; 1000 µF bij de pomp; dikke, aparte
             draden voor de pomp; controleer de blusdiode.

Fout 2: sensor die zwijgt
  1  Na een storing: meet SDA en SCL. Blijft er een op LOW hangen?
       → een overdracht is onderbroken en de sensor wacht nog
  2  Bekijk de flanken met de oscilloscoop: traag en rond over 2 m?
  Aanpassen: pull-ups van 2,2 kΩ, 50 tot 100 kHz, of een sensor met een
             stevigere verbinding (RS-485, 1-Wire); start bus en sensor
             in de code opnieuw na drie mislukkingen.`, explainSolution: "De fouten hangen samen: storing van de pomp kan de I2C-bus verstoren. Los eerst de voeding op en kijk wat er overblijft." },
  ],
});

/* ================================================================ 18. PCB */
Course.lessons.push({
  id: "pcb",
  part: "make",
  title: "Van breadboard naar een eigen printplaat",
  summary: "Solderen, een printplaat ontwerpen, layoutregels, en zorgen dat het lang meegaat.",
  intro: "Een schakeling op een breadboard is een schets. Wil je hem houden, soldeer hem dan. En een eigen printplaat (PCB) is goedkoper en makkelijker dan de meeste mensen denken.",
  goals: ["een goede soldeerverbinding maken en een slechte herkennen", "de stappen van schema naar printplaat volgen", "de belangrijkste layoutregels toepassen", "een eerste printplaat veilig testen"],
  ideas: ["Soldeer een eenvoudige schakeling op gaatjesprint voordat je je eerste printplaat bestelt.", "Open de KiCad-bestanden van een open-sourcebord (Adafruit en SparkFun publiceren die van hen) en zoek de ontkoppelcondensatoren, het massavlak en de antenne.", "Ontwerp een piepkleine printplaat: een USB-C-aansluiting, een zekering, een led met een weerstand. Bestel hem en bouw hem."],
  blocks: [
    { t: "h", id: "soldering", text: "Solderen" },
    { t: "olist", items: ["Zet de bout op ongeveer 350 °C voor loodhoudend soldeer, iets hoger voor loodvrij. Maak de punt schoon en doe er wat soldeer op.", "Verwarm het **eilandje en het pootje samen**, ongeveer twee seconden.", "Breng het soldeer naar de verbinding, niet naar de bout. Het vloeit vanzelf als het metaal heet genoeg is.", "Haal het soldeer weg, dan de bout, en houd alles stil."] },
    { t: "p", text: "Een goede verbinding is glad en heeft de vorm van een kleine vulkaan. Een bolletje erbovenop betekent dat het eilandje te koud was, een doffe en ruwe verbinding dat er iets bewoog tijdens het afkoelen [@adasolder]. **Vloeimiddel** (flux) lost de meeste problemen op. Ventileer, en was daarna je handen, zeker bij loodhoudend soldeer." },
    { t: "h", id: "steps", text: "Van idee naar printplaat" },
    { t: "olist", items: ["**Prototype** op een breadboard tot alles werkt.", "**Schema** in KiCad [@kicadstart]. Draai de elektrische controle (ERC).", "**Footprints:** de precieze vorm van elk onderdeel. Vergelijk ze met de datasheet, en print de plaat 1:1 op papier om je onderdelen erop te leggen.", "**Plaatsing:** eerst aansluitingen en montagegaten, dan de chip, dan zijn condensatoren. Dit bepaalt 80% van de kwaliteit.", "**Routing**, en dan de ontwerpcontrole (DRC) met de grenzen van je fabrikant.", "**Controleren**, liefst door iemand anders, een dag later.", "**Bestellen:** Gerber-bestanden; eventueel met montage. Vijf kleine printplaten kosten weinig meer dan de verzending."] },
    { t: "h", id: "layout", text: "Layoutregels die ertoe doen" },
    { t: "list", items: ["**Een ononderbroken massavlak.** Vul één hele laag met massa. Stroom keert altijd terug naar zijn bron, en bij hoge frequenties volgt hij de weg vlak onder het signaal. Onderbreek je het vlak daar, dan maakt de stroom een omweg, en die lus wordt een antenne [@groundlayout].", "**Ontkoppelcondensatoren naast de pinnen**, met een korte weg naar massa.", "**Houd lussen met grote, snelle stromen klein:** de ingangscondensator, schakelaar en spoel van een buck-converter zitten vlak naast elkaar. Neem de layout uit de datasheet over [@bucklayout].", "**Brede sporen voor voeding.** Neem voor 1 A op een buitenlaag van normaal koper ongeveer 0,5 mm of meer; voor signalen is 0,2 tot 0,25 mm prima.", "**Geen koper onder de antenne** van een ESP32-module; laat hem over de rand van de printplaat steken [@esphw].", "**Warmte heeft koper nodig:** het metalen lipje van een regelaar hoort op een groot vlak met veel via's.", "**Bescherming aan de rand:** ESD-diodes bij USB en andere aansluitingen, vlak naast de connector."] },
    { t: "h", id: "testable", text: "Maak hem testbaar" },
    { t: "list", items: ["Testpunten voor elke voedingsspanning, massa en de belangrijke bussen.", "Een led op 3,3 V (met een jumper, als hij op een batterij werkt) en een die de firmware aanstuurt.", "Connectoren die maar op één manier passen. Zet erbij op de printplaat: naam, spanning, plus en min.", "Een versienummer en datum op de printplaat.", "Plekken voor onderdelen die je misschien nodig hebt: met een weerstand van 0 Ω in serie kun je nog van gedachten veranderen.", "De reset- en bootknop, of in elk geval de plekken ervoor."] },
    { t: "h", id: "first", text: "De eerste printplaat" },
    { t: "p", text: "Soldeer niet alles in één keer. Zoek eerst **zonder** onderdelen naar kortsluiting tussen voeding en massa. Bouw dan de voeding en meet die. Dan de microcontroller: kun je een programma uploaden? Dan blok voor blok. Is er iets mis, dan weet je waar." },
    { t: "note", kind: "deeper", title: "Verder graven: verkopen", text: "Verkoop je elektronica in de EU, dan verklaar je dat die aan de regels voldoet (CE-markering). Voor apparatuur met wifi of Bluetooth is dat onder andere de richtlijn radioapparatuur (RED) [@red]. Sinds augustus 2025 stelt die ook eisen aan de cyberbeveiliging van apparaten die met internet verbinden [@redcyber]. Een voorgecertificeerde radiomodule bespaart veel van het werk, maar niet alles. Voor eigen gebruik thuis heb je dit niet nodig, maar de bedoeling erachter geldt wel: geen storing, geen brand." },
    { t: "h", id: "checklist", text: "Een checklist voordat je bestelt" },
    { t: "list", items: ["Heeft elke chip zijn ontkoppelcondensatoren, en elke ongebruikte ingang een niveau?", "Zijn strapping-, enable- en resetpinnen aangesloten zoals de datasheet vraagt?", "Klopt de spanning overal? Kloppen de niveaus tussen de chips?", "Zit er een blusdiode bij elke spoel, en een pull-down op elke gate?", "Is de voedingsingang beschermd tegen verkeerd om aansluiten en kortsluiting?", "Komen footprints en pinnummers overeen met de datasheet? Is pin 1 gemarkeerd?", "Kun je hem programmeren en meten als hij in zijn behuizing zit?", "Kan hij ergens warm worden, en waar gaat die warmte heen?"] },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-pcb", questions: [
      { q: "Wat doe je op een printplaat met twee lagen met de onderste laag?", options: ["Zo veel mogelijk signalen", "Vooral een ononderbroken massavlak", "Niets"], answer: 1, tag: "ground-plane", explain: "De retourstroom loopt dan vlak onder elk signaal. Dat geeft minder ruis en minder straling, en maakt het routen makkelijker: massa is overal." },
      { q: "Een soldeerverbinding is een rond bolletje dat op het eilandje ligt. Wat is er gebeurd?", options: ["Te veel hitte", "Het eilandje werd niet heet genoeg, dus het soldeer vloeide niet", "Te weinig soldeer"], answer: 1, tag: "solder", explain: "Verwarm het eilandje en het pootje samen, voeg vloeimiddel toe, en laat het opnieuw vloeien." },
      { q: "Je nieuwe printplaat heeft kortsluiting tussen 3,3 V en GND. Alle onderdelen zitten erop. Wat had dit makkelijker gemaakt?", options: ["Een grotere printplaat", "Hem in blokken bouwen en testen, te beginnen met de voeding", "Dikker soldeer"], answer: 1, tag: "power-first", explain: "Dan zat de kortsluiting in het laatste blok dat je toevoegde. Nu moet je hem zoeken met een meter, of voelen wat er warm wordt bij een begrensde stroom." },
      { q: "Waar zet je een ESP32-module op je printplaat?", options: ["In het midden, op het massavlak", "Aan de rand, met de antenne over de rand of zonder koper eromheen"], answer: 1, tag: "antenna", explain: "Koper dicht bij de antenne ontstemt hem, en het bereik zakt flink." },
    ] },
    { t: "exercise", id: "ex-review", lang: "text", title: "Beoordeel een ontwerp", task: ["Een vriend laat je een ontwerp zien: een 12 V-adapter → AMS1117-3.3 → ESP32 met wifi. Een relaisspoel (12 V, 40 mA) wordt geschakeld door een 2N2222, waarvan de basis rechtstreeks op GPIO 12 zit. Er is één condensator van 100 nF, naast de 12 V-aansluiting. De ESP32 zit midden op de printplaat.", "Zoek minstens zes problemen, en geef voor elk de oplossing."], hints: ["Bereken de warmte in de regelaar.", "Kijk naar elke aansluiting van de transistor, en naar de gekozen pin.", "Wat doet het relais terwijl de ESP32 opstart?"], solution: `1  Warmte: (12 − 3,3) × 0,1 tot 0,5 A = 0,9 tot 4,4 W in een kleine regelaar
     → buck-converter van 12 V naar 3,3 V
2  Geen basisweerstand: de pin en de transistor worden overbelast
     → 1 kΩ: (3,3 − 0,7) / 1000 = 2,6 mA, genoeg voor 40 mA
3  GPIO 12 is een strapping pin
     → gebruik GPIO 25, 26 of 27
4  Geen blusdiode over de spoel
     → 1N4007 of 1N4148, streep naar +12 V
5  Ontkoppeling ontbreekt
     → 100 nF en 10 µF vlak naast de 3,3 V-pin van de ESP32,
       plus de condensatoren waar de converter om vraagt
6  Antenne midden in het koper
     → module aan de rand, geen koper rond de antenne
7  Basis zweeft tijdens het opstarten
     → 10 kΩ van basis naar GND
8  Geen bescherming op de 12 V-ingang
     → zekering, en een diode of P-MOSFET tegen verkeerd om aansluiten`, explainSolution: "Vond je er zes, dan kun je ontwerpen van anderen beoordelen, en die van jezelf. Elk punt komt uit een eerdere les. Dat is wat embedded ontwerpen is: veel kleine, eenvoudige regels, allemaal tegelijk toegepast." },
  ],
});
