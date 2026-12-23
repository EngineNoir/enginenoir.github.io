/*
 * nl/part1.js: the Dutch version of ../part1.js (lessons 1–3). Only the texts people read are translated;
 * code, ids, answers and citations are the same. Check with: node tools/nl-check.js
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 1. electricity */
Course.lessons.push({
  id: "electricity",
  part: "basics",
  title: "Spanning, stroom, weerstand en vermogen",
  summary: "De vier grootheden achter elke schakeling, de wet van Ohm, en waarom dingen heet worden.",
  intro: "Bijna alles in deze cursus komt neer op vier grootheden en twee korte formules. Krijg er nu gevoel voor, dan is de rest vooral toepassen.",
  goals: ["zeggen wat spanning, stroom en weerstand zijn, en in welke eenheden", "de wet van Ohm in alle drie de richtingen gebruiken", "vermogen berekenen, en zeggen of een onderdeel te heet wordt", "waarden zoals 4,7 kΩ, 20 mA en 100 nF lezen en schrijven"],
  ideas: ["Verzamel thuis vijf opladers en adapters. Lees de spanning en de maximale stroom van elk etiket en bereken het maximale vermogen.", "Op een telefoonaccu staat 3,85 V en 4000 mAh. Hoeveel energie is dat in wattuur? Hoelang kan die een schakeling van 60 mA voeden?", "Bereken de weerstand van een waterkoker van 230 V en 2000 W uit de gegevens op het etiket (alleen op papier)."],
  blocks: [
    { t: "h", id: "quantities", text: "De vier grootheden" },
    { t: "p", text: "Materie zit vol elektrische lading. In een metaal kunnen sommige elektronen vrij bewegen. Als iets ze allemaal dezelfde kant op duwt, heb je een elektrische stroom." },
    { t: "table", head: ["Grootheid", "Symbool", "Eenheid", "Wat het is"], rows: [
      ["Spanning", "V (of U)", "volt (V)", "Hoe hard lading wordt geduwd: de energie per eenheid lading **tussen twee punten**"],
      ["Stroom", "I", "ampère (A)", "Hoeveel lading er per seconde langskomt: 1 A is 1 coulomb per seconde"],
      ["Weerstand", "R", "ohm (Ω)", "Hoe sterk iets de stroom tegenwerkt"],
      ["Vermogen", "P", "watt (W)", "Energie per seconde: hoe snel er warmte, licht of beweging wordt gemaakt"],
    ] },
    { t: "p", text: "Eén coulomb is ongeveer 6,24 × 10¹⁸ elektronen, dus zelfs een kleine stroom is een menigte [@nistampere]. Water in leidingen is een handig beeld: spanning is het drukverschil, stroom is hoeveel er stroomt, weerstand is een nauw stuk leiding. Het beeld heeft grenzen: zaag een leiding door en het water loopt eruit, knip een draad door en de stroom stopt gewoon." },
    { t: "note", kind: "warn", title: "Spanning is altijd tussen twee punten", text: "\"Deze pin staat op 5 V\" is kort voor \"5 V hoger dan massa\". Massa (GND) is gewoon het punt dat we afspreken 0 V te noemen. Stroom gaat *door* een onderdeel, spanning staat *over* een onderdeel." },
    { t: "p", text: "We tekenen stroom van plus naar min. Dat is de **conventionele stroomrichting**. Elektronen zijn negatief en bewegen de andere kant op, maar elke formule en elke pijl in een symbool gebruikt de conventionele richting [@osxcurrent]." },
    { t: "h", id: "ohm", text: "De wet van Ohm" },
    { t: "p", text: "Bij een weerstand is de stroom evenredig met de spanning [@osxohm]:" },
    { t: "table", head: ["Je zoekt", "Formule", "Voorbeeld"], rows: [
      ["de stroom", "I = V / R", "5 V over 1 kΩ → 5 / 1000 = 0,005 A = 5 mA"],
      ["de spanning", "V = I × R", "20 mA door 220 Ω → 0,02 × 220 = 4,4 V"],
      ["de weerstand", "R = V / I", "3 V en 10 mA → 3 / 0,01 = 300 Ω"],
    ] },
    { t: "p", text: "Reken met basiseenheden (volt, ampère, ohm) en zet pas aan het eind om. Een handige kortere weg: **volt gedeeld door kilo-ohm geeft milliampère**." },
    { t: "note", kind: "deeper", text: "De wet van Ohm beschrijft weerstanden en draden, niet alles. Een led, een transistor of een motor heeft niet één vaste weerstand: verdubbel de spanning op een led en de stroom verdubbelt niet, hij schiet omhoog. Les 5 gaat over die onderdelen." },
    { t: "h", id: "power", text: "Vermogen en warmte" },
    { t: "p", text: "Vermogen is spanning keer stroom: **P = V × I**. Vul de wet van Ohm in en je krijgt ook P = I² × R en P = V² / R [@osxpower]. In een weerstand wordt al dat vermogen warmte, dus elk onderdeel heeft een maximum. De gewone kleine weerstanden kunnen ¼ W aan." },
    { t: "lab", id: "lab-ohm", lab: "ohm", title: "Eén weerstand, één spanning", text: "Beweeg de schuiven en kijk naar de stroom en de warmte.", tryThis: ["Stel 5 V in en zoek de laagste weerstandswaarde waarbij een weerstand van ¼ W veilig blijft.", "Verdubbel de spanning. Wat gebeurt er met de stroom? En met het vermogen?"] },
    { t: "p", text: "Een dubbele spanning geeft een dubbele stroom **en** een vier keer zo groot vermogen. Daarom kan een schakeling die het op 5 V goed doet, op 12 V verbranden." },
    { t: "h", id: "prefixes", text: "Voorvoegsels" },
    { t: "table", head: ["Voorvoegsel", "Betekent", "Je ziet het in"], rows: [["M (mega)", "× 1 000 000", "1 MΩ, 16 MHz"], ["k (kilo)", "× 1 000", "10 kΩ"], ["m (milli)", "÷ 1 000", "20 mA, 3,3 mV"], ["µ (micro)", "÷ 1 000 000", "10 µA, 100 µF"], ["n (nano)", "÷ 1 000 000 000", "100 nF"], ["p (pico)", "÷ 1 000 000 000 000", "22 pF"]] },
    { t: "p", text: "In schema's vervangt het voorvoegsel vaak de komma, want een gedrukte komma of punt raakt makkelijk zoek: `4k7` is 4,7 kΩ, `2R2` is 2,2 Ω, `3V3` is 3,3 V." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-ohm", questions: [
      { q: "Een weerstand van 1 kΩ is aangesloten op 3,3 V. Hoeveel stroom loopt er?", options: ["0,33 mA", "3,3 mA", "33 mA", "3,3 A"], answer: 1, tag: "units", explain: "3,3 V / 1 kΩ = 3,3 mA. Volt gedeeld door kilo-ohm geeft milliampère." },
      { q: "Op een voeding staat *5 V, 3 A*. Je bord heeft 5 V nodig en gebruikt 0,2 A. Wat gebeurt er als je het aansluit?", options: ["De voeding duwt 3 A in het bord en maakt het kapot", "Het bord neemt 0,2 A en werkt", "Het bord krijgt te weinig stroom"], answer: 1, tag: "supply-current", explain: "De voeding bepaalt de **spanning**; de schakeling bepaalt hoeveel **stroom** ze neemt. Die 3 A is het maximum dat de voeding kan leveren. Een te hoge *spanning* zou het bord wel kapotmaken." },
      { q: "Een weerstand van 100 Ω is aangesloten op 12 V. Is een weerstand van ¼ W goed genoeg?", options: ["Ja, hij maakt 0,12 W", "Nee, hij maakt 1,44 W", "Nee, hij maakt 12 W"], answer: 1, tag: "power", explain: "P = V² / R = 144 / 100 = 1,44 W, bijna zes keer de grens. Hij gaat stinken, verkleurt en gaat kapot." },
      { q: "Wat betekent `4k7` naast een weerstand?", options: ["47 kΩ", "4,7 kΩ", "4 kΩ, 7% tolerantie"], answer: 1, tag: "units", explain: "De k staat waar de komma zou staan: 4,7 kΩ." },
    ] },
    { t: "exercise", id: "ex-heater", lang: "text", title: "Een handwarmer", task: ["Je wilt een handwarmer maken van weerstanden op een USB-poort van 5 V die 500 mA mag leveren. Hij moet ongeveer 2 W aan warmte maken.", "Welke totale weerstand heb je nodig? Hoeveel stroom loopt er? Kun je hem bouwen met gewone weerstanden van 100 Ω en ¼ W, en hoeveel heb je er nodig?"], hints: ["Je weet P en V. In welke vorm van de vermogensformule staan alleen P, V en R?", "Weerstanden naast elkaar (parallel) krijgen elk de volle 5 V. Hoeveel warmte maakt één weerstand van 100 Ω?"], solution: `R = V² / P = 25 / 2 = 12,5 Ω
I = P / V = 2 / 5 = 0,4 A        (onder de grens van 500 mA)

Eén weerstand van 100 Ω op 5 V:
  P = 25 / 100 = 0,25 W          (precies op zijn grens: te heet)
  8 parallel: 8 × 0,25 = 2 W, 100 / 8 = 12,5 Ω

Beter: 16 weerstanden van 200 Ω.
  P = 25 / 200 = 0,125 W per stuk  (de helft van het maximum)
  16 × 0,125 = 2 W, 200 / 16 = 12,5 Ω`, explainSolution: "Op ongeveer de helft van het maximum blijven is een gewoonte die **derating** heet. Onderdelen gaan langer mee en kleine fouten maken ze niet kapot." },
  ],
});

/* ================================================================ 2. circuits */
Course.lessons.push({
  id: "circuits",
  part: "basics",
  title: "Schakelingen: Kirchhoff, serie, parallel en spanningsdelers",
  summary: "Hoe stroom en spanning zich verdelen, en de spanningsdeler die je overal gaat gebruiken.",
  intro: "Eén weerstand is makkelijk. Echte schakelingen hebben veel onderdelen, en twee regels van Gustav Kirchhoff vertellen je hoe stroom en spanning zich daarover verdelen.",
  goals: ["uitleggen waarom een schakeling een gesloten kring moet zijn", "de stroomwet en de spanningswet van Kirchhoff toepassen", "weerstanden in serie en parallel berekenen", "een spanningsdeler ontwerpen, en weten wanneer je er geen moet gebruiken"],
  ideas: ["Maak zo veel mogelijk verschillende weerstandswaarden met drie weerstanden van 10 kΩ. Het zijn er zeven, als je er ook een paar mag weglaten. Controleer ze met een multimeter.", "Meet een batterij zonder belasting, en daarna met heel even een weerstand van 100 Ω eraan. Bereken uit het verschil de inwendige weerstand.", "Ontwerp een spanningsdeler die van 0–12 V 0–3 V maakt en minder dan 0,1 mA gebruikt."],
  blocks: [
    { t: "h", id: "loop", text: "Stroom heeft een gesloten kring nodig" },
    { t: "figure", fig: "loop", caption: "De eenvoudigste nuttige schakeling. Onderbreek de kring op een willekeurige plek en de stroom stopt overal tegelijk." },
    { t: "p", text: "Stroom verlaat de pluskant van de bron en moet terug kunnen naar de minkant. Een onderdeel waarvan maar één draad is aangesloten, doet niets. Werkt een schakeling niet, dan is de eerste vraag altijd: *waar is de kring?*" },
    { t: "p", text: "Een kring met bijna geen weerstand is een **kortsluiting**. Volgens de wet van Ohm wordt de stroom enorm, en alleen de bron en de draden begrenzen hem nog. Zo smelten draden en vliegen batterijen in brand." },
    { t: "h", id: "kirchhoff", text: "De twee wetten van Kirchhoff" },
    { t: "list", items: ["**Stroomwet:** in elk punt waar draden samenkomen, is de stroom die erin gaat gelijk aan de stroom die eruit gaat. Lading hoopt zich niet op en verdwijnt niet.", "**Spanningswet:** ga een gesloten kring rond en tel alle stijgingen en dalingen van de spanning op. Het totaal is nul. Wat de batterij geeft, gebruiken de onderdelen op [@osxkirchhoff]."] },
    { t: "p", text: "Neem de kring hierboven met een rode led die ongeveer 2 V houdt. De batterij geeft 5 V, dus er moet 5 − 2 = 3 V overblijven voor de weerstand. De wet van Ohm geeft dan de stroom: 3 V / 330 Ω ≈ 9 mA. Door de led loopt dezelfde 9 mA, want er is maar één weg. Dat is een complete analyse van een schakeling." },
    { t: "h", id: "series", text: "Serie en parallel" },
    { t: "figure", fig: "seriesparallel", caption: "In serie is er één weg, dus de stroom is gelijk. Parallel zitten beide onderdelen tussen dezelfde twee punten, dus de spanning is gelijk." },
    { t: "table", head: ["", "Serie", "Parallel"], rows: [["Gelijk voor alle onderdelen", "stroom", "spanning"], ["Totale weerstand", "R = R1 + R2", "R = (R1 × R2) / (R1 + R2)"], ["Vergeleken met de onderdelen", "groter dan de grootste", "kleiner dan de kleinste"], ["Twee gelijke weerstanden", "dubbel", "de helft"]] },
    { t: "p", text: "Meer dan twee parallel: 1/R = 1/R1 + 1/R2 + 1/R3 [@osxseries]. Een extra parallelle weg verlaagt altijd de totale weerstand, want je geeft de stroom er een doorgang bij." },
    { t: "h", id: "divider", text: "De spanningsdeler" },
    { t: "figure", fig: "divider", caption: "Twee weerstanden in serie verdelen de ingangsspanning in de verhouding van hun weerstandswaarden." },
    { t: "p", text: "Door beide weerstanden loopt dezelfde stroom, dus de spanning verdeelt zich naar verhouding: **Vuit = Vin × R2 / (R1 + R2)**. Je gebruikt dit om de spanning van een accu binnen het bereik van een ingang te brengen, om een lichtsensor uit te lezen en om een referentie te maken." },
    { t: "p", text: "Er zit een addertje onder het gras. Alles wat je op Vuit aansluit, staat parallel aan R2 en verandert de verhouding. Dat heet **belasting**." },
    { t: "lab", id: "lab-divider", lab: "divider", title: "Een spanningsdeler met en zonder belasting", text: "Kies de weerstanden en sluit dan iets aan op de uitgang.", tryThis: ["Maak van 5 V 3,3 V met waarden die je kunt kopen: 1 kΩ en 2 kΩ, of 10 kΩ en 20 kΩ.", "Zet een belasting van 1 kΩ op een spanningsdeler van twee weerstanden van 10 kΩ.", "Verlaag beide weerstanden tot de belasting van 1 kΩ bijna niets meer uitmaakt. Hoeveel verspilt de spanningsdeler zelf nu?"] },
    { t: "note", kind: "warn", text: "Gebruik een spanningsdeler nooit als voeding. Hij houdt zijn spanning alleen vast als de belasting veel minder stroom neemt dan de deler zelf. Een vuistregel: minstens tien keer minder. Wil je iets voeden, gebruik dan een spanningsregelaar (les 6)." },
    { t: "h", id: "internal", text: "Echte bronnen zakken in" },
    { t: "p", text: "Een echte batterij gedraagt zich als een ideale batterij met een kleine weerstand erin: de **inwendige weerstand** [@osxemf]. Bij een blokbatterij van 9 V kan dat een paar ohm zijn. Trek 500 mA door 2 Ω en je verliest 1 V in de batterij zelf. Daarom kan een motor die start je microcontroller laten resetten: de voeding zakt in voor iedereen." },
    { t: "note", kind: "deeper", title: "Verder graven: Thévenin", text: "Elk netwerk van bronnen en weerstanden met twee aansluitingen gedraagt zich als **één** spanningsbron met **één** weerstand in serie. Bij een spanningsdeler is die bron de onbelaste Vuit, en de weerstand is R1 parallel aan R2. Twee weerstanden van 10 kΩ op 5 V gedragen zich als 2,5 V achter 5 kΩ. Daarmee voorspel je elke belasting met één stap wet van Ohm." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-circuits", questions: [
      { q: "Twee weerstanden van 10 kΩ verdelen 5 V. Je sluit een belasting van 10 kΩ aan op de uitgang. Wat is de uitgangsspanning?", options: ["2,5 V", "1,67 V", "1,25 V", "3,33 V"], answer: 1, tag: "loading", explain: "De belasting en R2 parallel zijn 5 kΩ. Dus 5 V × 5 / (10 + 5) = 1,67 V." },
      { q: "Je zet een tweede weerstand parallel aan de eerste. De totale weerstand …", options: ["wordt hoger", "wordt lager", "blijft gelijk als ze even groot zijn"], answer: 1, tag: "parallel", explain: "Een extra weg maakt het makkelijker voor de stroom, dus de totale weerstand is lager dan die van elk van beide weerstanden." },
      { q: "Is in een kring met een weerstand en een led de stroom *na* de weerstand kleiner dan ervoor?", options: ["Ja, de weerstand gebruikt er een deel van op", "Nee, hij is overal in de kring gelijk"], answer: 1, tag: "current-used-up", explain: "Stroom wordt niet opgebruikt: dezelfde lading gaat rond. Wat er over de weerstand afvalt, is **spanning**." },
      { q: "Daaruit volgt dat de weerstand van een led …", options: ["alleen vóór de led mag zitten (de pluskant)", "alleen na de led mag zitten (de minkant)", "aan beide kanten mag zitten"], answer: 2, tag: "current-used-up", explain: "Eén kring, één stroom. Aan beide kanten begrenst hij de stroom even goed." },
    ] },
    { t: "exercise", id: "ex-battery-divider", lang: "text", title: "Een accu meten met een bord van 3,3 V", task: ["Je wilt met een ESP32 een lithiumaccu van 3,0 tot 4,2 V meten. De ingang mag niet meer dan ongeveer 2,4 V krijgen, en de spanningsdeler zit er altijd aan, dus hij moet minder dan 10 µA gebruiken.", "Kies R1 en R2 uit de gebruikelijke waarden (10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82 en veelvouden daarvan)."], hints: ["Welke totale weerstand geeft 10 µA bij 4,2 V?", "De eenvoudigste verhouding die 4,2 V onder 2,4 V houdt, is de helft."], solution: `R1 + R2 ≥ 4,2 V / 10 µA = 420 kΩ

Twee gelijke weerstanden halveren de spanning: 4,2 V → 2,1 V
Kies R1 = R2 = 220 kΩ:
  totaal 440 kΩ
  stroom bij 4,2 V = 4,2 / 440k = 9,5 µA
  uitgang 1,5 V (leeg) tot 2,1 V (vol)`, explainSolution: "Hoge weerstanden sparen energie, maar kunnen het bemonsteren van de analoge ingang niet goed bijhouden. Zet een condensator van 100 nF van de uitgang naar massa: die levert het korte slokje lading dat een meting neemt (les 10)." },
  ],
});

/* ================================================================ 3. safety and tools */
Course.lessons.push({
  id: "safety",
  part: "basics",
  title: "Veiligheid, gereedschap en de werkplek",
  summary: "Wat jou kan schaden, wat je onderdelen kan schaden, en hoe je een breadboard en een multimeter gebruikt.",
  intro: "Elektronica op lage spanning is een veilige hobby als je weet waar de grenzen liggen. In deze les staan de regels, het weinige gereedschap dat je nodig hebt, en een vaste volgorde om een nieuwe schakeling aan te zetten.",
  goals: ["benoemen wat gevaarlijk is en daar vanaf blijven", "een schakeling bouwen op een breadboard", "spanning, stroom en weerstand meten zonder een zekering op te blazen", "een nieuwe schakeling in een veilige volgorde aanzetten"],
  ideas: ["Meet de weerstand tussen gaatjes van een breadboard tot je de verbindingen uit je hoofd kunt tekenen.", "Meet je eigen huidweerstand tussen twee vingers, droog en nat, en bereken de stroom bij 5 V. Gebruik die waarde nooit voor netspanning: een hoge spanning slaat door de huid heen, en dan blijft er maar een klein deel over van de weerstand op je meter.", "Schrijf je eigen checklist van één pagina voor het aanzetten van een nieuwe schakeling, en hang die boven je bureau."],
  blocks: [
    { t: "h", id: "danger", text: "Wat gevaarlijk is" },
    { t: "p", text: "Stroom door je lichaam is wat schade doet, en het hart is het zwakke punt. Bij netfrequentie voel je ongeveer 1 mA. Rond 10 tot 16 mA verkrampen je spieren en kun je soms niet meer loslaten. Vanaf ongeveer 100 mA, en onder slechte omstandigheden minder, kan het hart zijn ritme verliezen [@niosh; @osxsafety]. Droge huid heeft een hoge weerstand, dus 5 V kan er geen gevaarlijke stroom doorheen duwen. 230 V kan dat met gemak." },
    { t: "note", kind: "warn", title: "De regels", text: ["**Geen netspanning.** Open, bouw of repareer niets dat op het stopcontact zit. Moet een project een lamp of verwarming schakelen, gebruik dan een gecertificeerde slimme stekker en stuur die aan.", "**Blijf op lage spanning:** USB, batterijen en gesloten, gecertificeerde adapters, tot 12 of 24 V.", "**Open nooit** magnetrons, oude televisies, cameraflitsers of voedingen. De condensatoren daarin blijven nog lang geladen nadat de stekker eruit is."] },
    { t: "p", text: "Lage spanning heeft zijn eigen risico's, en die gaan vooral over hitte:" },
    { t: "list", items: ["**Lithiumaccu's** kunnen tientallen ampères leveren en branden als ze worden kortgesloten, doorboord, overladen of geplet. Gebruik cellen met een beveiligingsschakeling en een lader die ervoor gemaakt is [@adalipo], en laad nooit zonder toezicht.", "**Hete onderdelen** branden je vingers: een spanningsregelaar kan boven de 100 °C komen zonder er anders uit te zien. Houd een vinger erbij, niet erop.", "**Soldeerbouten** zijn 300 tot 400 °C, en de rook van het vloeimiddel irriteert je longen. Ventileer, en was je handen.", "**Elektrolytische condensatoren** kunnen openbarsten als je ze verkeerd om aansluit. Draag een bril als je iets nieuws aanzet, en als je draden knipt."] },
    { t: "h", id: "tools", text: "Wat je nodig hebt" },
    { t: "table", head: ["Om te beginnen", "Later"], rows: [["Een microcontrollerbord met een USB-**datakabel**", "Soldeerbout met temperatuurregeling"], ["Breadboard en jumperdraden", "Regelbare labvoeding met stroombegrenzing"], ["Multimeter met gezekerde stroomingang", "Logic analyser (een goedkope met 8 kanalen is prima)"], ["Weerstanden, condensatoren, leds, knoppen, een paar transistors", "Oscilloscoop"], ["Zijkniptang en draadstripper", "Heteluchtstation, loep"]] },
    { t: "note", kind: "tip", text: "Sommige USB-kabels hebben alleen voedingsdraden. \"Mijn bord wordt niet gevonden\" is heel vaak de kabel." },
    { t: "h", id: "breadboard", text: "Het breadboard" },
    { t: "figure", fig: "breadboard", caption: "Geel: de vijf gaatjes van een kolom zijn één verbinding. De gleuf in het midden scheidt de helften, zodat een chip eroverheen past. Rood en blauw: de lange rails voor voeding en massa." },
    { t: "list", items: ["Zet de twee pootjes van een onderdeel in **verschillende** kolommen. In dezelfde kolom sluit je het kort [@sfbreadboard].", "Op veel breadboards zijn de lange rails in het midden onderbroken. Controleer het met de multimeter.", "Een rode draad voor plus, zwart voor massa, andere kleuren voor signalen. Daar ben je later blij mee.", "Een breadboard is voor kleine stromen (minder dan ongeveer 1 A) en langzame signalen. Losse contacten zijn de meest voorkomende fout van allemaal."] },
    { t: "h", id: "multimeter", text: "De multimeter" },
    { t: "table", head: ["Je meet", "Hoe", "Let hierop"], rows: [["Spanning", "Meetpennen **over** het onderdeel, schakeling aan", "Meet ten opzichte van GND, tenzij je één onderdeel wilt weten"], ["Stroom", "**Onderbreek de kring** en zet de meter ertussen", "Zet de rode meetpen in de A- of mA-bus, en daarna weer terug"], ["Weerstand", "Over het onderdeel, schakeling **uit**", "Haal één pootje los: andere onderdelen parallel veranderen het resultaat"], ["Doorverbinding (piep)", "Tussen twee punten, schakeling **uit**", "De beste test voor gebroken draden en kortsluiting"]] },
    { t: "note", kind: "warn", text: "In de stroomstand is een meter bijna een gewone draad. Zet je hem zo over een batterij, dan maak je een kortsluiting door de meter. In het beste geval springt de zekering [@sfmultimeter]. Zet de meter terug op spanning zodra je een stroom hebt gemeten." },
    { t: "h", id: "power-on", text: "Een nieuwe schakeling aanzetten" },
    { t: "olist", items: ["Vergelijk de schakeling draad voor draad met het schema. Let op de richting van leds, diodes, elektrolytische condensatoren en chips.", "Meet met de voeding uit van plus naar massa. Een piep betekent kortsluiting: zoek die eerst.", "Heb je een labvoeding, stel dan de spanning in en begrens de stroom op iets meer dan je verwacht.", "Zet hem aan, met één hand bij de schakelaar. Kijk, ruik, voel of er iets warm wordt. Iets vreemds: uit, en dan nadenken.", "Meet de voedingsspanning bij de chip zelf, niet bij de voeding.", "Test nu pas de werking, blok voor blok."] },
    { t: "p", text: "Verander draden alleen met de voeding uit. En raak iets geaards aan voordat je losse chips oppakt: statische elektriciteit die je niet eens voelt, kan ze beschadigen." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-safety", questions: [
      { q: "Je wilt weten hoeveel stroom een schakeling met een led gebruikt. Waar komt de meter?", options: ["Over de led, in de A-stand", "In de kring, op de plek van een draad", "Over de batterij, in de A-stand"], answer: 1, tag: "ammeter", explain: "Stroom meet je in serie: de stroom moet door de meter heen. Over de led of de batterij is de meter een kortsluiting." },
      { q: "Je meet een weerstand van 10 kΩ in een schakeling en leest 3,2 kΩ af. Wat is de waarschijnlijkste reden?", options: ["De weerstand is kapot", "Andere onderdelen in de schakeling staan er parallel aan", "De batterij van de meter is leeg"], answer: 1, tag: "parallel", explain: "De meter ziet elke weg tussen zijn meetpennen. Haal één pootje uit de schakeling en meet opnieuw." },
      { q: "Je project moet een lamp van 230 V schakelen. Wat doe je?", options: ["Een relaismodule op het breadboard zetten", "Een gecertificeerde slimme stekker gebruiken en die via het netwerk aansturen", "Een grote MOSFET gebruiken"], answer: 1, tag: "mains", explain: "Losse relaismodules en breadboards hebben geen isolatie waaraan je je leven kunt toevertrouwen. Een gecertificeerde stekker houdt het netspanningsdeel gesloten." },
      { q: "Bij welke fout loopt alle stroom om een weerstand op een breadboard heen?", options: ["De weerstand zit verkeerd om", "Beide pootjes zitten in dezelfde kolom", "De pootjes zijn te lang"], answer: 1, tag: "breadboard", explain: "De vijf gaatjes van een kolom zijn verbonden, dus de weerstand is kortgesloten. (Een weerstand heeft geen richting.)" },
    ] },
    { t: "exercise", id: "ex-first-loop", lang: "text", title: "Bouw en meet je eerste kring", task: ["Bouw de kring van les 2 op een breadboard: de 5 V-pin van je bord (of 3,3 V), een weerstand van 330 Ω, een led, en terug naar GND.", "**Bereken** eerst de spanning over de weerstand en de stroom. Meet dan drie spanningen: voeding, weerstand, led. Kloppen ze met de spanningswet van Kirchhoff? Bereken de stroom uit de spanning over de weerstand."], hints: ["Het lange pootje van een led is de pluskant.", "Je hoeft de kring niet te onderbreken voor de stroom: meet de spanning over de weerstand en gebruik de wet van Ohm."], solution: `Voorbeeld met 5 V en een rode led:

verwacht: led 2,0 V, weerstand 5 − 2 = 3 V, I = 3 / 330 = 9,1 mA

gemeten:  voeding   5,04 V
          weerstand 3,11 V
          led       1,93 V      3,11 + 1,93 = 5,04   ✓
          I = 3,11 / 330 = 9,4 mA`, explainSolution: "Stroom meten via de spanning over een bekende weerstand is wat professionals ook doen: niets ombouwen, geen kapotte zekering. Een weerstand die je hiervoor gebruikt, heet een **shunt**." },
  ],
});
