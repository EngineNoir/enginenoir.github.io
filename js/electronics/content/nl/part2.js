/* nl/part2.js: the Dutch version of ../part2.js. Only the texts people read are translated (see nl/part1.js). */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 4. passives */
Course.lessons.push({
  id: "passives",
  part: "parts",
  title: "Weerstanden, condensatoren en spoelen",
  summary: "Kleurcodes, reeksen van waarden, tijdconstanten, en de juiste condensator kiezen.",
  intro: "Deze onderdelen versterken en schakelen niet, daarom heten ze **passief**. Ze vormen ook het grootste deel van wat je op elke printplaat vindt.",
  goals: ["een weerstand aflezen en een standaardwaarde kiezen", "uitleggen wat een condensator doet en een RC-tijd berekenen", "kiezen tussen keramische en elektrolytische condensatoren", "zeggen waarom een spoel terugslaat als je hem uitschakelt"],
  ideas: ["Sorteer een zak gemengde weerstanden met alleen de kleurcode, en controleer ze daarna met een meter.", "Laad een condensator van 1000 µF op via 10 kΩ en schrijf elke 5 seconden de spanning op. Teken de kromme. Waar zit één tijdconstante?", "Haal een kapot stuk speelgoed of een afstandsbediening uit elkaar (stekker eruit, batterijen eruit) en benoem elk passief onderdeel."],
  blocks: [
    { t: "h", id: "resistors", text: "Weerstanden" },
    { t: "p", text: "Een weerstand begrenst stroom, verdeelt spanning, of trekt een draad naar een vast niveau. Je kiest hem op drie dingen: **waarde**, **tolerantie** (hoever hij ernaast mag zitten) en **vermogen**. Weerstanden bestaan niet in elke waarde maar in een reeks, zoals E12: 10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 en dezelfde getallen keer 10, 100, enzovoort [@eseries]." },
    { t: "lab", id: "lab-colours", lab: "colours", title: "Lees de kleuren", text: "Vier banden: twee cijfers, een vermenigvuldiger en de tolerantie [@colourcode]. Weerstanden met vijf banden hebben drie cijfers.", tryThis: ["Zoek 330 Ω, 10 kΩ en 1 MΩ.", "Wat wordt een weerstand van 10 kΩ als je oranje voor rood aanziet?"] },
    { t: "note", kind: "tip", text: "Vertrouw kleuren niet bij slecht licht. Meet een weerstand voor je hem gebruikt: dat kost drie seconden." },
    { t: "p", text: "Je hebt zelden een precieze waarde nodig. Voor een pull-up werkt alles van 4,7 kΩ tot 47 kΩ meestal wel. Een goed ontwerp hangt niet af van precieze onderdelen. Met een doosje 220 Ω, 330 Ω, 1 kΩ, 4,7 kΩ, 10 kΩ en 100 kΩ kun je dus de meeste dingen bouwen." },
    { t: "h", id: "capacitors", text: "Condensatoren" },
    { t: "p", text: "Een condensator bewaart lading op twee platen: **Q = C × V**. Zijn spanning kan niet springen, want de lading moet er eerst in of uit stromen. Die ene eigenschap verklaart waarvoor je hem gebruikt:" },
    { t: "list", items: ["**Buffer:** hij levert even stroom als de voeding te traag is (ontkoppelen, les 6).", "**Filter:** hij vlakt snelle veranderingen af en laat langzame door.", "**Tijd:** samen met een weerstand duurt het opladen een voorspelbare tijd.", "**Gelijkspanning tegenhouden:** een constante spanning komt er niet door, een veranderende wel."] },
    { t: "h", id: "rc", text: "RC: weerstand keer capaciteit is tijd" },
    { t: "figure", fig: "rc", caption: "De weerstand begrenst de stroom die de condensator vult. Hoe voller hij is, hoe langzamer hij zich vult." },
    { t: "p", text: "De tijdconstante is **τ = R × C**. Na één τ zit de condensator op 63%, na 2 τ op 86%, na 3 τ op 95% en na 5 τ op meer dan 99% [@osxrc]." },
    { t: "lab", id: "lab-rc", lab: "rc", title: "Laad een condensator op", text: "Versleep de tijdschuif, of beweeg over de grafiek.", tryThis: ["Zoek een combinatie die ongeveer 10 ms duurt: handig tegen het stuiteren van knoppen.", "Verdubbel R en halveer C. Wat verandert er aan de kromme?"] },
    { t: "p", text: "Dezelfde twee onderdelen vormen een **laagdoorlaatfilter**: signalen die veel sneller zijn dan τ worden verzwakt, langzamere gaan erdoor. De grens ligt bij f = 1 / (2π × R × C)." },
    { t: "h", id: "types", text: "Welke condensator?" },
    { t: "table", head: ["", "Keramisch (MLCC)", "Elektrolytisch (elco)"], rows: [["Waarden", "1 pF tot ongeveer 100 µF", "1 µF tot vele duizenden µF"], ["Richting", "geen", "**heeft een plus en een min**; de streep geeft de min aan"], ["Snelle veranderingen", "uitstekend", "slecht"], ["Gebruik je voor", "100 nF naast elke chip, filters, kristallen", "een grotere reserve voor motoren en voedingen"], ["Valkuil", "verliest capaciteit als er spanning op staat", "barst open als hij verkeerd om zit of te veel spanning krijgt"]] },
    { t: "p", text: "Kies een maximale spanning van ongeveer twee keer wat je gebruikt: onderdelen van 10 V of 16 V op een lijn van 5 V. Dat telt het meest bij keramische types zoals X5R en X7R, die dicht bij hun maximale spanning meer dan de helft van hun capaciteit kunnen verliezen [@dcbias]." },
    { t: "p", text: "Het getal op een kleine keramische condensator is in picofarad: twee cijfers en een aantal nullen. `104` is 10 met vier nullen: 100 000 pF = 100 nF." },
    { t: "h", id: "inductors", text: "Spoelen" },
    { t: "p", text: "Een spoel bewaart energie in een magnetisch veld. Hij is het spiegelbeeld van een condensator: zijn **stroom** kan niet springen. De spanning erover is V = L × (verandering van de stroom per seconde) [@osxinductor]. Je komt spoelen tegen in schakelende regelaars, en zonder er een te bestellen ook in elke motor, elk relais en elk magneetventiel." },
    { t: "note", kind: "warn", text: "Schakel je een relaisspoel plotseling uit, dan kan de stroom nergens heen. De spoel verhoogt zijn spanning, tot honderd volt of meer, tot hij een weg vindt: meestal dwars door je transistor. Les 5 laat de ene diode zien die dit voorkomt." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-passives", questions: [
      { q: "Op een condensator staat `103`. Wat is zijn waarde?", options: ["103 pF", "10 nF", "103 nF", "10 µF"], answer: 1, tag: "units", explain: "10 met drie nullen is 10 000 pF, en dat is 10 nF." },
      { q: "R = 100 kΩ en C = 10 µF. Hoelang duurt het tot de condensator praktisch vol is?", options: ["1 seconde", "5 seconden", "10 milliseconden"], answer: 1, tag: "tau", explain: "τ = 100 000 × 0,00001 = 1 s. Praktisch vol is ongeveer 5 τ, dus 5 seconden." },
      { q: "Uit je berekening komt dat je precies 287 Ω nodig hebt voor een led. Wat doe je?", options: ["Een precisieweerstand van 287 Ω bestellen", "330 Ω gebruiken", "220 Ω gebruiken, want lager is veiliger"], answer: 1, tag: "led-resistor", explain: "De eerstvolgende hogere E12-waarde geeft iets minder stroom: veilig, en je ziet het verschil niet. Een lagere waarde geeft juist **meer** stroom." },
      { q: "Welk onderdeel moet je op de goede manier om aansluiten?", options: ["een weerstand", "een keramische condensator", "een elektrolytische condensator"], answer: 2, tag: "polarity", explain: "Een elektrolytische condensator heeft een plus en een min. Verkeerd om wordt hij heet en kan hij openbarsten." },
    ] },
    { t: "predict", id: "pr-rc", title: "Een condensator in een sketch", code: `void setup() {
  Serial.begin(9600);
  float level = 0;            // percent charged
  for (int step = 1; step <= 3; step++) {
    level += (100 - level) * 0.5;
    Serial.println(level, 1);
  }
}

void loop() {}`, options: ["50.0\n100.0\n150.0", "50.0\n75.0\n87.5", "50.0\n100.0\n100.0"], tag: "tau", explain: "Elke stap overbrugt de helft van het gat dat er **nog** is. Precies zo laadt een condensator op: eerst snel, dan steeds langzamer, en in theorie wordt hij nooit helemaal vol. (Het tweede argument van `println` is het aantal decimalen.)" },
    { t: "exercise", id: "ex-fade", lang: "text", title: "Een lampje dat uitdooft", task: ["Bouw dit: 5 V → knop → 100 Ω → knooppunt. Van het knooppunt naar GND een elektrolytische condensator van 1000 µF (min aan GND), en ernaast een weerstand van 1 kΩ in serie met een led. Houd de knop een halve seconde ingedrukt en laat los. De 100 Ω is belangrijk: een lege condensator is bijna een kortsluiting, en zonder die weerstand krijgen de knop en de USB-poort een grote stroompiek.", "Voorspel eerst: hoelang zal de led ongeveer gloeien? Probeer daarna 470 µF, en een tweede condensator parallel."], hints: ["Als je loslaat, ontlaadt de condensator zich via de 1 kΩ en de led.", "Bereken τ. De led heeft ongeveer 2 V nodig, dus hij gaat uit voordat de condensator leeg is."], solution: `τ = 1 kΩ × 1000 µF = 1 s

Het deel boven de 2 V van de led neemt af: 2,7 V aan het begin
(over de 100 Ω valt 0,3 V zolang je de knop indrukt).
  na 1 s: 2,7 × 0,37 = 1,0 V → 1,0 mA    duidelijk zichtbaar
  na 3 s: 2,7 × 0,05 = 0,13 V → 0,13 mA  een zwakke gloed

Hij dooft dus uit in ongeveer 3 tot 5 seconden.
470 µF: ongeveer half zo lang.
Twee condensatoren parallel: C telt op, dus twee keer zo lang.`, explainSolution: "Condensatoren parallel tel je op; in serie gedragen ze zich als weerstanden parallel. Precies andersom dan bij weerstanden." },
  ],
});

/* ================================================================ 5. semiconductors */
Course.lessons.push({
  id: "semiconductors",
  part: "parts",
  title: "Diodes, leds en transistors",
  summary: "Eenrichtingsverkeer, licht met de juiste weerstand, en grote belastingen schakelen met een klein signaal.",
  intro: "Een pin van een microcontroller kan één led laten branden. Met een transistor van een paar cent stuurt diezelfde pin een motor, een pomp of meters ledstrip aan.",
  goals: ["de weerstand voor een led berekenen", "een belasting schakelen met een NPN-transistor of een MOSFET", "een MOSFET kiezen die op 3,3 V echt aangaat", "de schakelaar beschermen met een blusdiode"],
  ideas: ["Meet de doorlaatspanning van elke kleur led die je hebt met de diodetest van je meter.", "Zoek uit wat je nodig hebt om een ledstrip van 12 V en 2 A te schakelen met een Pico: transistor, weerstanden, voeding, warmte.", "Bouw een lampje dat in het donker aangaat met alleen een LDR, een weerstand, een transistor en een led. Zonder microcontroller."],
  blocks: [
    { t: "h", id: "diodes", text: "Diodes" },
    { t: "p", text: "Een diode geleidt maar in één richting: de richting van de pijl in het symbool. De streep op het onderdeel is de kant waar de pijl naartoe wijst (de **kathode**, min). Als hij geleidt, houdt hij een bijna vaste spanning, de **doorlaatspanning**: ongeveer 0,7 V bij silicium en 0,2 tot 0,4 V bij een schottkydiode." },
    { t: "list", items: ["**Gelijkrichter** (1N4007) en **schottky** (1N5819): beschermen tegen omgedraaide batterijen en vangen de terugslag van een spoel op.", "**Zener** en **TVS**: geleiden in de sperrichting bij een vaste spanning, om spanningspieken af te toppen.", "**Led**: geeft licht terwijl hij geleidt."] },
    { t: "h", id: "leds", text: "Leds hebben een weerstand nodig" },
    { t: "p", text: "Boven de doorlaatspanning stijgt de stroom van een led extreem steil: een tiende volt meer kan een paar keer zo veel stroom betekenen. Je stelt dus nooit de spanning van een led in, maar zijn **stroom**. De eenvoudigste manier is een weerstand: **R = (Vs − Vf) / I**." },
    { t: "lab", id: "lab-led", lab: "led", title: "Kies de weerstand", text: "Het lab rondt af naar de eerstvolgende hogere E12-waarde, dus de stroom is nooit hoger dan je vroeg.", tryThis: ["Een blauwe led op 3,3 V: waarom is dat lastig?", "Hoeveel stroom blijft er over met een weerstand van 1 kΩ? Probeer het echt: je vindt het waarschijnlijk licht genoeg."] },
    { t: "h", id: "transistor", text: "De transistor als schakelaar" },
    { t: "p", text: "Een transistor laat een klein signaal een grote stroom besturen. Wij gebruiken hem als schakelaar: helemaal aan of helemaal uit. Meestal zit hij **tussen de belasting en massa** (een *low-side switch*)." },
    { t: "table", head: ["", "NPN (bipolair)", "N-kanaal-MOSFET"], rows: [["Pootjes", "basis, collector, emitter", "gate, drain, source"], ["Bestuurd door", "een **stroom** in de basis", "een **spanning** tussen gate en source"], ["Verliest", "ongeveer 0,2 V of meer", "I × RDS(on), vaak heel weinig"], ["Goed voor", "kleine belastingen tot een paar honderd mA", "motoren, pompen, ledstrips"], ["Voorbeelden", "2N2222, BC337", "IRLZ44N, AO3400"]] },
    { t: "p", text: "**NPN.** De basis gedraagt zich als een diode van ongeveer 0,7 V, dus er moet een weerstand voor. Geef hem om helemaal aan te gaan een tiende tot een twintigste van de belastingsstroom, veel meer dan de versterking in de datasheet doet vermoeden. Voorbeeld: een relais van 100 mA aan een pin van 3,3 V heeft ongeveer 5 mA nodig, dus (3,3 − 0,7) / 0,005 = 520 Ω. Neem 470 Ω. Een 2N2222 kan tot 600 mA aan [@p2n2222]." },
    { t: "p", text: "**MOSFET.** De gate is geïsoleerd, dus als hij eenmaal geladen is, neemt hij geen stroom meer. Het gaat erom of je pin genoeg *spanning* heeft." },
    { t: "figure", fig: "mosfet", caption: "De schakeling om te onthouden. De 10 kΩ houdt de gate laag terwijl de microcontroller opstart, de 150 Ω verzacht de laadstroom, en de diode vangt de terugslag van de motor op." },
    { t: "note", kind: "warn", title: "De valkuil van de drempel", text: "De **drempelspanning** VGS(th) is het punt waarop een MOSFET nog maar nét begint te geleiden, meestal bij 0,25 mA. Hij is daar niet *aan*. Zoek RDS(on) **bij de gatespanning die jij hebt**. De IRLZ44N is gespecificeerd bij 4 V en 5 V [@irlz44n], dus hij past bij een bord van 5 V. Kies voor 3,3 V een type waarbij RDS(on) bij 2,5 V staat vermeld. Een MOSFET die half aan is, wordt heel heet." },
    { t: "h", id: "flyback", text: "De blusdiode" },
    { t: "p", text: "Motoren, relais, elektromagneten en ventielen zijn spoelen. Bij het uitschakelen wil de stroom doorlopen. Zet een diode over de belasting, met de streep naar de **plus**. Normaal doet hij niets; bij het uitschakelen loopt de stroom erdoorheen rond en dooft rustig uit. Elke spoel krijgt er een. In het Engels heet hij *flyback diode*. Relaismodules en motordrivers hebben ze meestal ingebouwd: kijk in het schema." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-semi", questions: [
      { q: "Een rode led (2,0 V) op 5 V moet ongeveer 10 mA krijgen. Welke weerstand?", options: ["500 Ω, dus 470 of 560 Ω", "300 Ω, dus 330 Ω", "200 Ω, dus 220 Ω"], answer: 1, tag: "led-resistor", explain: "Er blijft maar 5 − 2 = 3 V over voor de weerstand: 3 / 0,01 = 300 Ω. De eerstvolgende standaardwaarde is 330 Ω." },
      { q: "Een datasheet zegt VGS(th) = 2 tot 4 V, RDS(on) = 0,02 Ω bij VGS = 10 V. Is deze MOSFET geschikt voor een pin van 3,3 V?", options: ["Ja, 3,3 V ligt boven de drempel", "Nee, bij 3,3 V is hij nauwelijks of helemaal niet aan"], answer: 1, tag: "threshold", explain: "Bij de drempel begint hij te geleiden. De lage weerstand is alleen bij 10 V beloofd. Kies een logic-level-type." },
      { q: "Naar welke kant wijst de streep van een blusdiode?", options: ["naar de pluskant van de belasting", "naar de transistorkant van de belasting"], answer: 0, tag: "flyback", explain: "Bij normaal gebruik moet de diode sperren, dus zijn pijl wijst naar de plus. Verkeerd om is hij een kortsluiting zodra de transistor aangaat." },
      { q: "Een MOSFET met RDS(on) = 0,03 Ω schakelt 3 A. Hoeveel warmte maakt hij?", options: ["0,09 W", "0,27 W", "36 W"], answer: 1, tag: "power", explain: "P = I² × R = 9 × 0,03 = 0,27 W. Hij wordt lauw en heeft geen koelplaat nodig." },
      { q: "Kun je twee leds parallel zetten op één weerstand?", options: ["Ja, ze delen de stroom eerlijk", "Liever niet: door kleine verschillen neemt één led de meeste stroom"], answer: 1, tag: "led-resistor", explain: "De led met de iets lagere doorlaatspanning neemt de meeste stroom. Geef elke led zijn eigen weerstand, of zet ze in serie als de spanning dat toelaat." },
    ] },
    { t: "exercise", id: "ex-pump", lang: "text", title: "Een pomp schakelen", task: ["Een kleine pomp van 5 V gebruikt 300 mA als hij loopt en 900 mA bij het starten. Je ESP32 (3,3 V) moet hem aansturen. Ontwerp de schakelaar: type transistor, weerstanden, bescherming, en waar de pomp zijn stroom vandaan haalt.", "Teken het schema en bereken dan de warmte in de transistor als RDS(on) 0,05 Ω is bij 2,5 V."], hints: ["Kijk naar de figuur met de MOSFET. Wat verandert er als de voeding 5 V is?", "Kan de 3,3 V-pin van het bord 900 mA leveren?"], solution: `Transistor  N-kanaal-MOSFET met RDS(on) opgegeven bij 2,5 V (bijv. AO3400)
Gate        150 Ω vanaf de pin, 10 kΩ van gate naar GND
Pomp        tussen +5 V en de drain
Diode       schottky over de pomp, streep naar +5 V, voor 1 A of meer
Voeding     5 V, 2 A; niet de 3,3 V-pin, geen zwakke USB-poort
            470 µF dicht bij de pomp voor de startstroom
Massa       GND van de voeding en GND van de ESP32 verbonden

Warmte: lopend   0,3² × 0,05 = 0,0045 W
        startend 0,9² × 0,05 = 0,04 W      geen koelplaat nodig`, explainSolution: "Ontwerp voor de **startstroom**. Zonder gedeelde massa heeft de gatespanning geen referentie, en doet de MOSFET niets of zomaar iets." },
  ],
});

/* ================================================================ 6. power */
Course.lessons.push({
  id: "power",
  part: "parts",
  title: "Voedingen, spanningsregelaars en batterijen",
  summary: "Schone en voldoende voeding: regelaars, warmte, ontkoppelcondensatoren, massa en batterijen.",
  intro: "Er mislukken meer projecten door de voeding dan door de code. Willekeurige resets, onrustige metingen en wifi die wegvalt: meestal is het een voeding die het niet bijhoudt.",
  goals: ["een vermogensbudget maken", "kiezen tussen een lineaire en een schakelende regelaar", "ontkoppelcondensatoren plaatsen waar ze werken", "verantwoord omgaan met lithiumaccu's"],
  ideas: ["Maak een vermogensbudget voor een project dat je wilt bouwen: elk onderdeel, normale stroom en piekstroom.", "Zet een condensator van 100 nF en een van 100 µF op een schakeling met een motor, en bekijk de voeding met en zonder (op een oscilloscoop, of door resets te tellen).", "Vergelijk de prijs van energie (per Wh) van AA-batterijen, een blokbatterij van 9 V en een oplaadbare 18650."],
  blocks: [
    { t: "h", id: "budget", text: "Begin met een budget" },
    { t: "p", text: "Schrijf van elk onderdeel de normale stroom en de **piekstroom** op. De voeding moet de piek aankunnen, met wat marge. Een ESP32 gebruikt met wifi aan gemiddeld zo'n 100 mA, maar neemt korte pieken van enkele honderden mA; Espressif raadt een voeding van minstens 500 mA aan [@esp32ds]." },
    { t: "table", head: ["Onderdeel", "Normaal", "Piek"], rows: [["ESP32 met wifi", "100 mA", "500 mA"], ["Klein oled-scherm", "15 mA", "30 mA"], ["Temperatuursensor (I2C)", "minder dan 1 mA", "1 mA"], ["Kleine servo", "150 mA", "700 mA of meer, als hij vastzit"], ["Eén adresseerbare RGB-led, wit", "20 mA", "60 mA"]] },
    { t: "note", kind: "warn", text: "Voed motoren, servo's en ledstrips rechtstreeks uit de voeding, **niet** via de pinnen van je bord. De 3,3 V-pin van een Arduino UNO R3 levert hoogstens 50 mA [@unor3]. Verbind alle massa's met elkaar." },
    { t: "h", id: "regulators", text: "Spanningsregelaars" },
    { t: "p", text: "Een regelaar maakt een vaste spanning van een hogere, wisselende spanning. Een **lineaire** regelaar (7805, AMS1117) zet het overschot om in warmte: P = (Vin − Vuit) × I. Een **schakelende** regelaar (buck-converter) hakt de ingang in stukjes en vlakt die af met een spoel: vaak een rendement van zo'n 85 tot 95%, maar hij maakt wat elektrische ruis." },
    { t: "table", head: ["", "Lineair / LDO", "Buck", "Boost"], rows: [["Uitgang", "lager dan de ingang", "lager dan de ingang", "hoger dan de ingang"], ["Rendement", "Vuit / Vin", "hoog", "hoog"], ["Ruis", "heel weinig", "wat rimpel", "wat rimpel"], ["Kies hem voor", "kleine stromen, kleine verschillen, analoge onderdelen", "12 V → 5 V, grotere stromen", "één accucel → 5 V"]] },
    { t: "lab", id: "lab-regulator", lab: "regulator", title: "Waar blijft de energie?", text: "De temperatuur is een schatting voor een regelaar zonder koelplaat in een kamer van 25 °C, met een aangenomen 50 °C per watt.", tryThis: ["12 V naar 5 V bij 300 mA: hoe heet wordt de lineaire?", "Verlaag de ingangsspanning naar 7 V en vergelijk."] },
    { t: "p", text: "Elke regelaar heeft ook een minimaal overschot nodig, de **dropoutspanning**: ongeveer 2 V bij een klassieke 7805 [@lm7805], een paar tiende volt bij een moderne LDO (*low dropout*). En hij heeft de condensatoren nodig waar de datasheet om vraagt: zonder kan hij gaan oscilleren." },
    { t: "h", id: "decoupling", text: "Ontkoppelen" },
    { t: "p", text: "Een chip schakelt miljoenen keren per seconde en neemt zijn stroom in scherpe slokken. De draad vanaf de voeding is een kleine spoel en kan niet zo snel leveren. Daarom krijgt elke chip een klein reservoir vlak naast zich: een **keramische condensator van 100 nF** tussen VCC en GND, zo dicht mogelijk bij de pinnen [@mt101]." },
    { t: "figure", fig: "supply", caption: "Van batterij naar chip. De grote condensator vangt langzame, grote dips op; de kleine naast de chip de snelle." },
    { t: "list", items: ["100 nF keramisch bij **elke** voedingspin van elke chip.", "10 tot 100 µF voor het hele bord; 470 tot 1000 µF bij motoren, servo's en ledstrips.", "Korte verbindingen. Een condensator aan het andere eind van het breadboard helpt nauwelijks."] },
    { t: "h", id: "ground", text: "Massa" },
    { t: "p", text: "Twee borden die signalen uitwisselen, hebben een gemeenschappelijke massa nodig, anders zeggen hun spanningen elkaar niets. Massadraden hebben ook weerstand: gaat de 2 A van een motor terug door de dunne draad van je sensor, dan verschuift de 0 V van de sensor en de meting mee. Geef grote stromen hun eigen weg terug naar de voeding." },
    { t: "h", id: "batteries", text: "Batterijen en accu's" },
    { t: "table", head: ["Type", "Spanning", "Opmerkingen"], rows: [["AA alkaline", "1,5 V, zakt naar ongeveer 1 V", "veilig en overal te koop; zwak bij grote stromen"], ["AA NiMH", "1,2 V, vrij constant", "oplaadbaar, goed voor motoren"], ["Lithium (LiPo, 18650)", "3,0 tot 4,2 V, nominaal 3,7 V", "veel energie; heeft beveiliging en een eigen lader nodig"], ["CR2032-knoopcel", "3 V", "voor microampères tot een paar mA; niet voor wifi"], ["Blokbatterij 9 V", "9 V", "weinig energie, hoge inwendige weerstand: een slechte keuze"]] },
    { t: "p", text: "Capaciteit staat in mAh: 2000 mAh is 2000 uur bij 1 mA, of 20 uur bij 100 mA. In de praktijk krijg je minder, dus reken op 80%. Lithiumcellen mogen niet ver onder 3 V worden ontladen en niet boven 4,2 V worden geladen. Gebruik cellen met beveiliging en een goede laadmodule, en vermijd beschadigde of opgezwollen cellen [@adalipo]." },
    { t: "note", kind: "tip", title: "Bescherm je ingang", text: "Twee onderdelen redden veel borden: een zekering (een herstellende *polyfuse* is makkelijk) tegen kortsluiting, en een schottkydiode of P-kanaal-MOSFET tegen een omgedraaide batterij. En sluit USB en een andere voeding niet tegelijk aan, tenzij uit het schema van je bord blijkt dat het mag." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-power", questions: [
      { q: "Een 7805 maakt van 12 V 5 V bij 0,5 A. Hoeveel warmte maakt hij?", options: ["2,5 W", "3,5 W", "6 W"], answer: 1, tag: "power", explain: "(12 − 5) × 0,5 = 3,5 W. Dat is meer dan de nuttige 2,5 W, en veel te veel zonder koelplaat. Gebruik een buck-converter." },
      { q: "Je ESP32 herstart elke keer als hij verbinding maakt met wifi. Wat verdenk je het eerst?", options: ["Een fout in de wifi-bibliotheek", "De voeding zakt in tijdens de stroompieken", "Een slechte antenne"], answer: 1, tag: "brownout", explain: "Zenden kost korte, hoge pieken. Door een dunne kabel, zwakke voeding of ontbrekende condensator zakt de spanning in, en de brownout-detector reset de chip. In de seriële monitor staat vaak *Brownout detector was triggered*." },
      { q: "Waar hoort de condensator van 100 nF van een chip?", options: ["Naast de voedingsaansluiting", "Zo dicht mogelijk bij de VCC- en GND-pinnen van de chip", "Dat maakt niet uit, het is dezelfde verbinding"], answer: 1, tag: "decoupling", explain: "Het gaat erom dat je de zelfinductie van de draden vermijdt. In het schema maakt de plek geen verschil, op de print wel." },
      { q: "Kun je een ESP32 voeden met twee AA-batterijen via een LDO van 3,3 V?", options: ["Ja, 2 × 1,5 V is bijna 3,3 V", "Nee, 3 V is minder dan 3,3 V, en een LDO kan een spanning niet verhogen"], answer: 1, tag: "regulator-down", explain: "Je hebt een boost-converter nodig, of drie tot vier batterijen met een LDO of buck-converter." },
    ] },
    { t: "exercise", id: "ex-budget", lang: "text", title: "Voeding voor een ledlamp", task: ["Je maakt een lamp met een ESP32 en een strip van 60 adresseerbare RGB-leds op 5 V. Maak het vermogensbudget voor vol wit. Kies een voeding, en zeg hoe je de onderdelen verbindt en welke condensatoren je toevoegt.", "Wat kun je in de software doen om met een kleinere voeding uit te komen?"], hints: ["Reken op 60 mA per led bij vol wit.", "De strip mag zijn stroom niet via het ESP32-bord krijgen."], solution: `Strip    60 × 60 mA = 3,6 A      (18 W)
ESP32    0,5 A piek
Totaal   4,1 A → kies 5 V, 5 A (of 6 A)

Bedrading voeding → strip rechtstreeks, met dikke draad (minstens 0,75 mm²)
          voeding → 5V/VIN-pin van het ESP32-bord
          alle massa's met elkaar verbonden
Extra     1000 µF, 6,3 V of hoger, over de voeding van de strip
          330 Ω in de datalijn, dicht bij de eerste led
          een zekering van 5 A in de plusdraad

Software: begrens de helderheid. Bij 30% neemt de strip ongeveer 1,1 A,
          en voor je ogen lijkt hij nog meer dan half zo helder.`, explainSolution: "De grote condensator en de weerstand in de datalijn zijn het standaardadvies voor deze strips [@neopixel]. Een grens in de software helpt, maar kies de voeding en de zekering alsof de software faalt." },
  ],
});

/* ================================================================ 7. schematics and datasheets */
Course.lessons.push({
  id: "datasheets",
  part: "parts",
  title: "Schema's en datasheets lezen",
  summary: "De twee documenten die elke maker nodig heeft, en hoe je de vijf getallen vindt die ertoe doen.",
  intro: "Een tutorial laat je één schakeling zien. Met schema's en datasheets kun je **elk** onderdeel gebruiken. Ze zien er ingewikkeld uit, maar je hebt er maar een klein stukje van nodig.",
  goals: ["een schema lezen aan de hand van symbolen en netten", "snel de belangrijke getallen in een datasheet vinden", "absolute maximumwaarden onderscheiden van werkomstandigheden", "nagaan of twee chips elkaars spanningsniveaus begrijpen"],
  ideas: ["Zoek het schema van je eigen ontwikkelbord. Volg de weg van de USB-aansluiting naar de 3,3 V-pin en benoem elk onderdeel.", "Neem een sensor die je hebt en schrijf een samenvatting van een halve pagina van de datasheet: voeding, stroom, interface, adres, nauwkeurigheid, opstarttijd.", "Teken een schakeling die je ooit met een tutorial bouwde in KiCad, zonder in de tutorial te kijken."],
  blocks: [
    { t: "h", id: "schematics", text: "Schema's" },
    { t: "p", text: "Een schema laat zien wat met wat verbonden is, niet waar dingen zitten. Lijnen zijn draden; alles wat door lijnen verbonden is, is één **net** en heeft dezelfde spanning." },
    { t: "figure", fig: "symbols", caption: "De symbolen van deze cursus. Amerikaanse schema's tekenen een weerstand als een zigzaglijn." },
    { t: "list", items: ["Kruisende lijnen zijn alleen verbonden als er een **stip** staat.", "Dezelfde naam (`3V3`, `GND`, `SDA`) op twee plekken betekent hetzelfde net, ook zonder lijn.", "Elk onderdeel heeft een code: R1, C3, D2 (diode), Q1 (transistor), U1 (chip), J1 (connector).", "Volgens afspraak staat plus bovenaan en massa onderaan, en lopen signalen van links naar rechts."] },
    { t: "p", text: "Lees een groot schema in blokken: eerst de voeding, dan de hoofdchip, dan elke groep eromheen. Teken je eigen schema's ook zo. Een gratis programma zoals KiCad controleert ze voor je [@kicad]." },
    { t: "h", id: "datasheet", text: "Datasheets" },
    { t: "p", text: "Lees een datasheet niet van voor naar achter. Zoek deze dingen, in deze volgorde:" },
    { t: "olist", items: ["**Eerste pagina:** wat het is, en of het überhaupt bij je plan past.", "**Pinout:** voor *jouw* behuizing. Dezelfde chip kan in een andere behuizing andere pinnummers hebben.", "**Recommended operating conditions:** voedingsspanning en temperatuur.", "**Electrical characteristics:** stroom, kracht van de uitgangen, ingangsniveaus. Gebruik voor je ontwerp de kolommen **min** en **max**, niet *typ*.", "**Typical application:** een schema dat werkt. Neem het over, ook de condensatoren.", "**Layoutadvies**, en apart daarvan de **errata**: de bekende fouten van de chip."] },
    { t: "note", kind: "warn", title: "Een absoluut maximum is geen streefwaarde", text: "De tabel *Absolute maximum ratings* zegt waar schade begint, niet waar de chip werkt. Een pin van de ATmega328P heeft een absoluut maximum van 40 mA, maar de uitgangsniveaus zijn opgegeven bij 20 mA [@atmega328p]. Ontwerp voor de werkomstandigheden en blijf ruim onder het maximum." },
    { t: "h", id: "levels", text: "Begrijpen ze elkaar?" },
    { t: "p", text: "Digitale chips beloven spanningen. Een uitgang is minstens **VOH** als hij hoog is en hoogstens **VOL** als hij laag is. Een ingang ziet alles boven **VIH** als hoog en onder **VIL** als laag. Daartussen is het resultaat onbepaald. Een verbinding werkt als VOH > VIH en VOL < VIL, en als de uitgang nooit boven komt wat de ingang aankan." },
    { t: "table", head: ["Van → naar", "Werkt het?", "Waarom"], rows: [["uitgang 3,3 V → ingang UNO R3 (5 V)", "meestal", "hij heeft 0,6 × 5 = 3,0 V nodig [@atmega328p]; de marge is klein"], ["uitgang 5 V → ingang ESP32", "**nee**", "de ingang mag hoogstens VDD + 0,3 V = 3,6 V krijgen [@esp32ds]"], ["uitgang 3,3 V → ledstrip op 5 V", "twijfelachtig", "die wil vaak 0,7 × 5 = 3,5 V; gebruik een level shifter zoals de 74AHCT125"], ["3,3 V → 3,3 V", "ja", "de niveaus passen bij elkaar"]] },
    { t: "figure", fig: "levelshift", caption: "Voor een langzaam signaal in één richting is een spanningsdeler genoeg: 5 V × 2 / 3 = 3,3 V." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-datasheets", questions: [
      { q: "Twee lijnen kruisen elkaar in een schema, zonder stip. Zijn ze verbonden?", options: ["Ja", "Nee", "Alleen als ze dezelfde kleur hebben"], answer: 1, tag: "nets", explain: "Geen stip, geen verbinding. Daarom vermijden goede tekeningen kruisingen van vier lijnen met een stip: een vlekje zou de schakeling veranderen." },
      { q: "Een sensor vermeldt: voeding 1,8 tot 3,6 V, absoluut maximum 4,0 V. Jij hebt 3,9 V. Is dat goed?", options: ["Ja, het is onder het maximum", "Nee, de sensor is maar tot 3,6 V gespecificeerd"], answer: 1, tag: "absmax", explain: "Tussen 3,6 V en 4,0 V overleeft hij het misschien, maar niemand belooft dat hij goed meet, of hoelang." },
      { q: "Een HC-SR04-afstandssensor werkt op 5 V en heeft een *echo*-uitgang van 5 V. Hoe sluit je hem aan op een ESP32?", options: ["Rechtstreeks, het is maar een signaal", "Via een spanningsdeler van 1 kΩ en 2 kΩ", "Met een pull-up naar 5 V"], answer: 1, tag: "levels", explain: "De ingangen van de ESP32 zijn niet gemaakt voor 5 V. De spanningsdeler maakt er 3,3 V van." },
      { q: "Welke kolom gebruik je om de batterijduur in het slechtste geval te berekenen?", options: ["typ", "max", "min"], answer: 1, tag: "absmax", explain: "Typical is wat een gemiddeld exemplaar doet bij kamertemperatuur. Je ontwerp moet ook met het slechtste exemplaar werken." },
    ] },
    { t: "exercise", id: "ex-datasheet", lang: "text", title: "Een datasheet in tien minuten", task: ["Open de datasheet van de BME280, een sensor voor temperatuur, vochtigheid en luchtdruk (zoek op *BME280 datasheet Bosch*). Zet een timer op tien minuten en zoek op: de voedingsspanning, de interface en de adressen, de stroom tijdens het meten en in slaap, de nauwkeurigheid van de temperatuur, en wat je bij I2C met de pinnen `CSB` en `SDO` moet doen.", "Kun je hem rechtstreeks op een ESP32 aansluiten? En op een Arduino UNO R3?"], hints: ["Zoek in de pdf op *operating conditions*, *I2C address*, *CSB*.", "Denk bij de UNO aan zowel de voeding als de signaalniveaus."], solution: `Voeding    1,71 tot 3,6 V (VDD); interface 1,2 tot 3,6 V (VDDIO)
Interface  I2C (tot 3,4 MHz) of SPI (tot 10 MHz)
Adres      0x76 met SDO aan GND, 0x77 met SDO aan VDDIO
Stroom     3,6 µA bij één volledige meting per seconde; 0,1 µA in slaap
Nauwkeurig temperatuur ongeveer ±1 °C (0 tot 65 °C)
CSB        aan VDDIO om I2C te kiezen; SDO mag niet zweven

ESP32      rechtstreeks: beide zijn onderdelen van 3,3 V
UNO R3     niet de losse chip: voeding en I2C-niveaus zouden 5 V zijn.
           Gebruik een module met spanningsregelaar en level shifter.`, explainSolution: "Goedkope modules verschillen: sommige hebben de regelaar en level shifter, andere niet. Bekijk de module, of zoek het schema ervan, voordat je 5 V aansluit." },
  ],
});
