/* part2.js (Dutch): lesson 4 of "Encryption": the Enigma. The English original: ../part2.js. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 4. Enigma */
Course.lessons.push({
  id: "enigma",
  part: "machine",
  title: "Enigma: een geheimschrift dat steeds verandert",
  summary: "Rotors, reflector, stekkerbord en de dubbele stap, in een werkende machine.",
  intro: "De Enigma werd in 1918 gepatenteerd door Arthur Scherbius, en later gebruikt door het Duitse leger [@cmhist]. Druk op een toets en een lampje toont de versleutelde letter. Druk nog eens op dezelfde toets en er gaat een ander lampje branden.",
  goals: ["de stroom volgen door stekkerbord, rotors en reflector", "de machine instellen en een echt bericht ontsleutelen", "de dubbele stap uitleggen", "uitleggen hoe een letter die nooit zichzelf wordt de codebrekers hielp"],
  ideas: ["Geef een vriend een cijfertekst en al je instellingen, behalve de beginstand van de rechterrotor. Hoeveel pogingen zijn er nodig?", "Zet de reflector van B op C en verander verder niets. Hoeveel letters van de uitvoer veranderen?"],
  blocks: [
    { t: "h", id: "path", text: "Het pad van de stroom" },
    { t: "olist", items: [
      "**Stekkerbord**: een kabel verwisselt twee letters. Letters zonder kabel blijven gelijk.",
      "**Drie rotors**, van rechts naar links. Elke rotor heeft aan beide kanten 26 contacten en vanbinnen een wirwar van draden, dus elke letter komt er als een andere uit.",
      "**Reflector**: stuurt de stroom terug door een andere draad.",
      "**Weer drie rotors**, nu van links naar rechts, en nog een keer het stekkerbord. Dan gaat het lampje branden.",
    ] },
    { t: "p", text: "Een rotor is gewoon één vaste vervanging. De truc is dat de rotors **draaien**: bij elke toets zitten de draden op een nieuwe plek, dus elke letter van het bericht heeft een eigen alfabet." },
    { t: "lab", id: "lab-enigma", lab: "enigma", title: "De Enigma I", text: "Typ een bericht of druk op de toetsen. De gele lijn is de stroom op de heenweg, de blauwe streepjeslijn is de terugweg. De bedrading van de rotors is die van de echte machine [@cmwiring].", tryThis: ["Typ `AAAAAA`. Welke uitvoer krijg je? Komt er ooit een A uit?", "Druk op *Gebruik de uitvoer als bericht*. Welke instellingen moest je veranderen om te ontsleutelen?", "Laad het bericht uit de handleiding. Het is Duits: X staat voor een punt, en Q voor CH.", "Verander dan één instelling, en kijk wat er van het bericht overblijft."] },
    { t: "h", id: "settings", text: "De instellingen zijn de sleutel" },
    { t: "table", head: ["Instelling", "Wat het doet"], rows: [
      ["Rotors en hun volgorde", "3 van de 5, in elke volgorde: 60 manieren"],
      ["Ringstand", "draait de bedrading in een rotor ten opzichte van de letters op de ring"],
      ["Beginstand", "de letters in de vensters voordat je begint: 26 × 26 × 26 = 17.576"],
      ["Stekkerbord", "met 10 kabels: 150.738.274.937.250 manieren"],
    ] },
    { t: "p", text: "Rotorvolgorde, beginstand en stekkerbord geven samen al bijna 159 triljoen instellingen (159 met 18 nullen). Zender en ontvanger gebruikten dezelfde instellingen van de dag, van een gedrukte lijst. Door de reflector werkt de machine twee kanten op: typ je met dezelfde instellingen de cijfertekst, dan krijg je het bericht." },
    { t: "p", text: "Het bericht uit de handleiding is echt. Het komt uit een Duitse instructie van 1930, en is nog steeds zonder één fout te ontsleutelen [@cellar1930]." },
    { t: "h", id: "stepping", text: "Hoe de rotors draaien" },
    { t: "p", text: "Bij elke toets gaat de rechterrotor één plaats verder, **voordat** de stroom gaat lopen. Elke rotor heeft een inkeping. Als de rechterrotor zijn inkeping passeert, draait de middelste mee. Als de middelste rotor zijn inkeping passeert, draait de linker mee." },
    { t: "p", text: "Het is bijna een kilometerteller, maar niet helemaal. De pal die de linkerrotor draait, duwt ook de middelste rotor mee. Daardoor draait de middelste rotor soms bij twee toetsen achter elkaar: de **dubbele stap** [@hamer1997]." },
    { t: "table", head: ["Toets", "Links (III)", "Midden (II)", "Rechts (I)", "Wat er gebeurt"], rows: [
      ["begin", "A", "D", "O", ""],
      ["1", "A", "D", "P", ""],
      ["2", "A", "D", "Q", "de rechterrotor staat bij zijn inkeping"],
      ["3", "A", "E", "R", "de middelste rotor draait, en staat nu bij zijn eigen inkeping"],
      ["4", "B", "F", "S", "de middelste rotor draait weer, samen met de linker"],
      ["5", "B", "F", "T", ""],
    ] },
    { t: "p", text: "Druk in het lab op *Toon een dubbele stap* om het te zien gebeuren. De machine slaat zo sommige standen over, dus de rotors staan na 26 × 25 × 26 = 16.900 toetsen weer in dezelfde stand, in plaats van na 17.576." },
    { t: "h", id: "broken", text: "Hoe hij gekraakt werd" },
    { t: "p", text: "Het aantal instellingen was niet de zwakke plek. De Poolse wiskundigen Marian Rejewski, Jerzy Różycki en Henryk Zygalski kraakten de militaire Enigma in de jaren dertig, en gaven hun kennis vlak voor de oorlog aan Frankrijk en Groot-Brittannië [@cmhist]. De codebrekers in Bletchley Park, onder wie Alan Turing, bouwden daarop voort." },
    { t: "p", text: "Een van de zwakke plekken is de reflector. De stroom gaat nooit door dezelfde draad terug, dus **een letter wordt nooit zichzelf** [@cmworking]. Stel dat je het woord WETTER (weer) in een bericht verwacht. Schuif het langs de cijfertekst: waar een letter zichzelf tegenkomt, kan het woord niet staan. Dat sluit veel plekken uit, en wat overblijft kun je met een machine testen." },
    { t: "note", kind: "tip", text: "Menselijke gewoontes hielpen minstens zo veel: vaste zinnen, voorspelbare berichten en luie beginstanden. Een geheimschrift is zo sterk als de manier waarop mensen het gebruiken." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-enigma", questions: [
      { q: "Je drukt drie keer op A. Waarom gaan er drie verschillende lampjes branden?", options: ["Het stekkerbord verandert na elke letter", "De rechterrotor draait voor elke letter, dus de stroom neemt een ander pad", "De machine kiest een willekeurige letter"], answer: 1, tag: "stepping", explain: "Niets in de machine is willekeurig. De rotors draaien op een vaste manier, en daarom kan de ontvanger het volgen.", why: { 2: "Dan kon de ontvanger het bericht nooit ontsleutelen." } },
      { q: "In een cijfertekst zie je `Q` op plek 5. Wat weet je over letter 5 van het bericht?", options: ["Niets", "Het is geen Q", "Hij is met een kabel verbonden met Q"], answer: 1, explain: "Door de reflector wordt een letter nooit zichzelf. Een klein lek, maar het zit op elke plek." },
      { q: "De vensters tonen A E R, met rotor II (inkeping E) in het midden en rotor I (inkeping Q) rechts. Wat tonen ze na de volgende toets?", options: ["A E S", "A F S", "B F S", "B E S"], answer: 2, tag: "stepping", explain: "De middelste rotor staat bij zijn inkeping, dus de linkerrotor draait, en de middelste wordt meegeduwd: de dubbele stap. De rechterrotor draait altijd." },
    ] },
    { t: "exercise", id: "ex-crib", lang: "text", title: "Waar kan het woord staan?", task: ["Je hebt `QWETRZTU` onderschept en verwacht daarin het woord `WETTER`. Het woord heeft 6 letters, dus het kan beginnen op plek 1, 2 of 3.", "Op welke plekken is het onmogelijk?"], hints: ["Schrijf het woord onder de cijfertekst, drie keer, steeds één plek verder.", "Een plek is onmogelijk zodra één letter onder zichzelf staat."], solution: `cijfertekst  Q W E T R Z T U
begin op 1   W E T T E R        4e plek: T onder T, onmogelijk
begin op 2     W E T T E R      2e plek: W onder W, onmogelijk
begin op 3       W E T T E R    geen letter onder zichzelf: mogelijk

Alleen plek 3 blijft over.`, explainSolution: "Met een langer woord en een langer bericht valt zo het grootste deel van de plekken af, zonder iets uit te rekenen." },
    { t: "exercise", id: "ex-step", lang: "text", title: "Voorspel de rotors", task: ["Linkerrotor I, middelste rotor II (inkeping E), rechterrotor III (inkeping V). De vensters tonen `ADU`.", "Welke letters tonen ze na elk van de volgende vier toetsen? Schrijf ze eerst op, stel dan het lab in en controleer het."], hints: ["De rechterrotor draait bij elke toets.", "Als het rechtervenster V toont, draait bij de volgende toets ook de middelste rotor."], solution: `begin  A D U
1      A D V    de rechterrotor staat nu bij zijn inkeping
2      A E W    de middelste rotor draait, en staat nu bij zijn inkeping
3      B F X    dubbele stap: links en midden draaien
4      B F Y`, explainSolution: "Zie je de middelste rotor twee keer achter elkaar draaien, van D naar E naar F?" },
  ],
});
