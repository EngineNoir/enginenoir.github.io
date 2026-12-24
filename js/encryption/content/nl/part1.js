/* part1.js (Dutch): lessons 1–3 of "Encryption": Caesar, Vigenère and Vernam. The English original, with the format: ../part1.js. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 1. Caesar */
Course.lessons.push({
  id: "caesar",
  part: "classic",
  title: "Caesar: schuif het alfabet op",
  summary: "Het eenvoudigste geheimschrift, de woorden die je nodig hebt, en waarom 26 sleutels niet genoeg zijn.",
  intro: "Julius Caesar schreef vertrouwelijke brieven met een verschoven alfabet: een D betekende A, enzovoort [@suetonius]. Het is een zwak geheimschrift, en een goede plek om de woorden te leren.",
  goals: ["de woorden klare tekst, cijfertekst, sleutel, versleutelen en ontsleutelen gebruiken", "versleutelen en ontsleutelen met een verschuiving", "een Caesarcijfer op twee manieren kraken", "uitleggen waarom de sleutel geheim moet zijn en de methode niet"],
  ideas: ["Versleutel een kort bericht voor een vriend met een verschuiving die je niet vertelt. Hoelang doet die erover?", "Tel de letters op een bladzijde van een boek. Welke vijf komen het meest voor? Probeer het ook in een andere taal."],
  blocks: [
    { t: "h", id: "words", text: "De woorden" },
    { t: "table", head: ["Woord", "Betekenis"], rows: [
      ["klare tekst (plaintext)", "het leesbare bericht"],
      ["cijfertekst (ciphertext)", "het onleesbare resultaat"],
      ["sleutel (key)", "het geheim waarmee je van het een het ander maakt"],
      ["versleutelen, ontsleutelen", "van klare tekst naar cijfertekst, en terug"],
      ["cijfer (cipher)", "de methode, ook wel geheimschrift"],
    ] },
    { t: "p", text: "Bij een Caesarcijfer is de sleutel een getal: hoeveel plaatsen elke letter opschuift. Met sleutel 3 wordt A een D en B een E. Na de Z begin je weer bij A, dus X wordt A." },
    { t: "lab", id: "lab-caesar", lab: "caesar", title: "Het verschoven alfabet", text: "Typ een bericht en beweeg de schuif. De bovenste rij is het bericht, de blauwe rij is het resultaat.", tryThis: ["Versleutel met verschuiving 13, en versleutel het resultaat nog eens met 13. Wat krijg je, en waarom?", "Ontsleutel `KHOOR` met verschuiving 3."] },
    { t: "p", text: "Nummer de letters van A = 0 tot en met Z = 25, en het geheimschrift is een klein sommetje: cijfertekst = (klare tekst + sleutel) mod 26. \"Mod 26\" is de rest na delen door 26. Daarmee kom je van Z weer bij A. Mod kom je in les 5 weer tegen." },
    { t: "h", id: "break", text: "Kraken" },
    { t: "p", text: "Er zijn maar 26 verschuivingen, en een daarvan doet niets. Een aanvaller probeert ze dus allemaal en leest welke ergens op lijkt. Elke sleutel proberen heet **brute force**." },
    { t: "lab", id: "lab-brute", lab: "brute", title: "Probeer elke sleutel", text: "Dit bericht is onderschept. Welke sleutel is er gebruikt?", tryThis: ["Vind het bericht door de lijst te lezen.", "Sorteer de lijst. Hoe weet de pagina het, zonder de taal te begrijpen?", "Plak een cijfertekst die je in het eerste lab hebt gemaakt."] },
    { t: "p", text: "De tweede manier is **letters tellen**. In het Engels is de E de meest gebruikte letter, met ongeveer 12% [@frequencies]. In het Nederlands is het ook de E, en nog vaker. Een verschuiving verplaatst de letters, maar verandert niet hoe vaak ze voorkomen. Zit de cijfertekst vol met H, dan is H waarschijnlijk E, en is de sleutel 3." },
    { t: "note", kind: "deeper", title: "De vijand kent het systeem", text: "Reken er nooit op dat niemand je methode kent. Methodes lekken uit, worden gestolen of worden uitgevogeld. Ontwerpers gaan ervan uit dat de vijand het systeem kent en alleen de sleutel mist [@shannon1949]. Daarom zijn moderne cijfers openbaar, en toch veilig." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-caesar", questions: [
      { q: "Je versleutelt de letter Y met sleutel 4. Wat krijg je?", options: ["U", "B", "C", "D"], answer: 2, explain: "Y, Z, A, B, C: vier stappen verder dan Y is C. In getallen: (24 + 4) mod 26 = 2, en 2 is C.", why: { 0: "Dat is vier stappen terug: je hebt ontsleuteld." } },
      { q: "Waarom is het Caesarcijfer onveilig?", options: ["De cijfertekst is even lang als het bericht", "Er zijn zo weinig sleutels dat je ze allemaal kunt proberen", "Iedereen kent de methode", "Het werkt alleen met hoofdletters"], answer: 1, tag: "few-keys", explain: "Met 25 bruikbare sleutels kost alles proberen met de hand een minuut. Dat iedereen de methode kent, is voor een goed cijfer geen probleem.", why: { 2: "Een goed cijfer blijft veilig als iedereen de methode kent. Er is hier iets anders mis." } },
      { q: "Een vriend bedenkt een geheimschrift en zegt: \"Het is veilig, want niemand weet hoe het werkt.\" Wat klopt daar niet aan?", options: ["Niets, zolang die vriend het aan niemand vertelt", "Alleen computers kunnen veilige cijfers maken", "Als de methode uitlekt, is elk bericht leesbaar, en een methode vervang je niet zomaar"], answer: 2, tag: "secret-method", explain: "Een sleutel vervang je makkelijk, een methode niet. De veiligheid moet dus alleen van de sleutel komen." },
    ] },
    { t: "exercise", id: "ex-caesar", lang: "text", title: "Met de hand", task: ["Versleutel `ZEBRA` met sleutel 5, op papier, met de formule: cijfertekst = (klare tekst + sleutel) mod 26.", "Schrijf daarna de formule op om te ontsleutelen."], hints: ["A = 0, B = 1, … Z = 25. Dus Z is 25.", "25 + 5 = 30. Wat blijft er over als je 30 door 26 deelt?"], solution: `Z = 25   (25 + 5) mod 26 =  4   E
E =  4   ( 4 + 5) mod 26 =  9   J
B =  1   ( 1 + 5) mod 26 =  6   G
R = 17   (17 + 5) mod 26 = 22   W
A =  0   ( 0 + 5) mod 26 =  5   F

ZEBRA wordt EJGWF

klare tekst = (cijfertekst - sleutel) mod 26`, explainSolution: "Controleer het met het eerste lab. In Python geeft `(4 - 5) % 26` het getal 25. In veel andere talen krijg je -1, dus daar tel je er eerst 26 bij op." },
  ],
});

/* ================================================================ 2. Vigenère */
Course.lessons.push({
  id: "vigenere",
  part: "classic",
  title: "Vigenère: een woord als sleutel",
  summary: "Een andere verschuiving voor elke letter, met de tabel die laat zien welke.",
  intro: "Caesar faalt omdat elke letter dezelfde verschuiving krijgt. Het Vigenèrecijfer gebruikt een sleutelwoord, zodat de verschuiving bij elke letter verandert.",
  goals: ["versleutelen en ontsleutelen met de Vigenèretabel", "uitleggen waarom letters tellen niet meer zomaar werkt", "uitleggen hoe de herhaling van de sleutel het geheim verraadt"],
  ideas: ["Versleutel dezelfde zin met de sleutelwoorden `A`, `AB` en `ABCDEFGH`. Wat verandert er?", "Versleutel een tekst met een sleutel die even lang is als de tekst, overgenomen uit een boek. Wat is daar beter aan, en wat blijft zwak?"],
  blocks: [
    { t: "h", id: "table", text: "De tabel" },
    { t: "p", text: "Schrijf het sleutelwoord boven het bericht, steeds opnieuw tot het eind. Elke sleutelletter zegt hoe ver je schuift: A is 0, B is 1, enzovoort. De tabel doet het sommetje voor je: de rij is de sleutelletter, de kolom is de letter van het bericht, en waar ze kruisen staat het resultaat." },
    { t: "lab", id: "lab-vigenere", lab: "vigenere", title: "De Vigenèretabel, live", text: "Typ in het bericht of de sleutel en kijk naar de tabel: die laat de letter zien die je net typte. Of loop door het bericht met de knoppen of de pijltjestoetsen.", tryThis: ["In het bericht staan meerdere letters A. Krijgen die allemaal hetzelfde resultaat?", "Druk op *Gebruik het resultaat als bericht*. Hoe lees je de tabel als je ontsleutelt?", "Neem de sleutel `B`. Welk geheimschrift is dit nu? En met de sleutel `A`?"] },
    { t: "p", text: "Spaties en leestekens worden hier niet versleuteld, en verbruiken geen sleutelletter. Dat leest makkelijk, maar een aanvaller ziet zo waar de woorden zitten. In de praktijk liet men ze weg." },
    { t: "note", kind: "tip", title: "De verkeerde naam", text: "Giovan Battista Bellaso beschreef dit soort geheimschrift al in 1553, meer dan dertig jaar voor het boek van Blaise de Vigenère. De naam is aan de verkeerde persoon blijven hangen [@mtuvig]." },
    { t: "h", id: "break", text: "Hoe het gekraakt werd" },
    { t: "p", text: "Letters tellen werkt niet meer zomaar: E wordt steeds een andere letter. Het cijfer hield ongeveer drie eeuwen stand, tot Friedrich Kasiski in 1863 een aanval publiceerde. Charles Babbage had er al eerder een gevonden, maar publiceerde die niet [@mtuvig]." },
    { t: "p", text: "De zwakke plek is dat de sleutel zich **herhaalt**. Met een sleutel van 5 letters hebben de letters 1, 6, 11, 16 … allemaal dezelfde verschuiving. Dus:" },
    { t: "olist", items: ["Zoek groepjes letters die vaker dan één keer in de cijfertekst staan. Vaak is dat hetzelfde woord, versleuteld met hetzelfde stuk van de sleutel.", "De afstand ertussen is dan een veelvoud van de sleutellengte. Afstanden van 15 en 20 wijzen op een sleutel van 5 letters.", "Verdeel de cijfertekst in 5 stapels. Elke stapel is een gewoon Caesarcijfer, en die kraak je door letters te tellen."] },
    { t: "p", text: "Een langere sleutel maakt de stapels kleiner en het tellen moeilijker. Wat als de sleutel even lang is als het bericht, en zich nooit herhaalt? Dat is les 3." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-vigenere", questions: [
      { q: "Je versleutelt met de Vigenèretabel. De sleutelletter is C en de letter van het bericht is B. Wat is het resultaat?", options: ["D", "C", "A", "E"], answer: 0, explain: "C is een verschuiving van 2, en twee stappen verder dan B is D. In de tabel: rij C, kolom B." },
      { q: "De sleutel is `KEY` en het bericht heeft 30 letters. Hoeveel letters worden met de K versleuteld?", options: ["1", "3", "10", "30"], answer: 2, tag: "repeat", explain: "De sleutel herhaalt zich elke 3 letters, dus elke sleutelletter wordt 30 / 3 = 10 keer gebruikt. Die tien letters samen zijn één Caesarcijfer." },
      { q: "In een cijfertekst staat `XQF` op de plekken 4, 22 en 34. Welke sleutellengte past daarbij?", options: ["4", "6", "7", "9"], answer: 1, tag: "repeat", explain: "De afstanden zijn 18 en 12. Van deze getallen past alleen 6 in allebei. (2 en 3 zouden ook kunnen.)", why: { 3: "9 past in 18, maar niet in 12." } },
    ] },
    { t: "exercise", id: "ex-vigenere", lang: "text", title: "Ontsleutel met de tabel", task: ["Je krijgt `RIJVS`. Het sleutelwoord is `KEY`. Ontsleutel het met de tabel hierboven, zonder de stand Ontsleutelen te gebruiken."], hints: ["Schrijf de sleutel onder de cijfertekst: K E Y K E.", "Ga naar rij K, zoek R in die rij, en lees de letter boven die kolom."], solution: `cijfertekst  R I J V S
sleutel      K E Y K E
rij K, zoek R: kolom H
rij E, zoek I: kolom E
rij Y, zoek J: kolom L
rij K, zoek V: kolom L
rij E, zoek S: kolom O

HELLO`, explainSolution: "Zie je dat de twee letters L een J en een V werden? Dat is precies het nut van het sleutelwoord." },
  ],
});

/* ================================================================ 3. Vernam */
Course.lessons.push({
  id: "vernam",
  part: "classic",
  title: "Vernam: de one-time pad",
  summary: "XOR met een willekeurige sleutel: het geheimschrift dat niet te kraken is, tenzij je een sleutel twee keer gebruikt.",
  intro: "In 1918 vroeg Gilbert Vernam patent aan op een machine die elk teken van een bericht combineerde met een teken van een sleutelband [@vernam1919]. Met een willekeurige sleutel die je maar één keer gebruikt, is dit het enige geheimschrift waarvan bewezen is dat het onkraakbaar is.",
  goals: ["versleutelen en ontsleutelen met XOR", "de vier regels van de one-time pad noemen", "uitleggen waarom geen enkele computer hem kan kraken", "laten zien wat er misgaat als je een sleutel twee keer gebruikt"],
  ideas: ["Maak met een vriend een one-time pad: dobbel 50 getallen van 0 tot en met 25 en bewaar allebei een kopie. Gebruik hem met de formule uit les 1.", "Hoeveel usb-sticks van 1 TB heb je nodig voor een one-time pad voor alle video die je in een jaar kijkt? Maak een schatting."],
  blocks: [
    { t: "h", id: "xor", text: "XOR: gelijk of verschillend" },
    { t: "p", text: "Een computer bewaart een letter als bits. XOR vergelijkt twee bits: zijn ze gelijk, dan is het resultaat 0, zijn ze verschillend, dan is het 1. Doe je het twee keer met dezelfde sleutelbit, dan krijg je het origineel terug. Versleutelen en ontsleutelen zijn dus dezelfde stap." },
    { t: "table", head: ["Bericht", "Sleutel", "Bericht XOR sleutel"], rows: [["0", "0", "0"], ["0", "1", "1"], ["1", "0", "1"], ["1", "1", "0"]] },
    { t: "lab", id: "lab-vernam", lab: "vernam", title: "Bit voor bit", text: "Elke letter krijgt een eigen willekeurige sleutelbyte. Kies een letter om de 8 bits te zien, en klik op een sleutelbit om hem om te draaien.", tryThis: ["Draai één sleutelbit om. Welke bits van de cijfertekst veranderen?", "Typ `AAAA`. Krijgen gelijke letters gelijke resultaten?"] },
    { t: "h", id: "rules", text: "Vier regels" },
    { t: "p", text: "Claude Shannon bewees dat dit **perfecte geheimhouding** geeft: de cijfertekst vertelt een aanvaller niets over het bericht, ook niet met onbeperkt veel computers [@shannon1949]. Maar alleen als de sleutel:" },
    { t: "list", items: ["echt **willekeurig** is, dus geen zin uit een boek;", "minstens **even lang** is als het bericht;", "**geheim** is, en alleen bekend bij de zender en de ontvanger;", "**één keer** wordt gebruikt, en daarna vernietigd."] },
    { t: "p", text: "Waarom kun je niet elke sleutel proberen? Omdat je dan ook elk ander bericht vindt:" },
    { t: "lab", id: "lab-anykey", lab: "anykey", title: "Elk bericht is mogelijk", text: "Deze cijfertekst is onderschept. Typ wat je denkt dat er staat: de pagina vindt een sleutel die je gelijk geeft.", tryThis: ["Probeer `ATTACK AT DAWN` en `RETREAT AT TEN`. Kun je zien welke er is verstuurd?"] },
    { t: "p", text: "Waarom gebruiken we dit dan niet voor alles? Omdat je eerst een sleutel die even lang is als al je berichten veilig naar de overkant moet brengen. Als je dat kunt, had je bijna net zo goed de berichten kunnen brengen." },
    { t: "h", id: "reuse", text: "Gebruik een sleutel nooit twee keer" },
    { t: "p", text: "Versleutel je twee berichten met dezelfde sleutel, dan kan een aanvaller XOR doen met de twee cijferteksten. De sleutel valt weg, en wat overblijft is bericht 1 XOR bericht 2. Zonder sleutel." },
    { t: "lab", id: "lab-reuse", lab: "reuse", title: "Twee plaatjes, één sleutel", text: "Twee tekeningen, versleuteld met willekeurige ruis. Zwart en geel zijn 0 en 1." },
    { t: "p", text: "Met tekst werkt het ook. Raad een woord dat waarschijnlijk in een van de berichten staat, zoals DE met een spatie aan beide kanten. Doe XOR met dat woord op elke plek: waar de gok klopt, verschijnt een leesbaar stuk van het *andere* bericht. Zo'n gok heet een **crib**." },
    { t: "lab", id: "lab-crib", lab: "crib", title: "Raad je weg naar binnen", text: "Twee berichten zijn met dezelfde sleutel versleuteld. Je hebt alleen de XOR van de twee cijferteksten. Kun je beide berichten vinden?", tryThis: ["Begin met het woord dat er al staat, en zoek stukken die Nederlands kunnen zijn.", "Gebruik een stuk dat je vond als volgende gok, en maak het langer."] },
    { t: "p", text: "Dit is echt gebeurd. In de Tweede Wereldoorlog maakte een Sovjetfabriek ongeveer 35.000 bladzijden van one-time pads dubbel. Amerikaanse codebrekers merkten dat, en lazen een deel van de geheime berichten in het project dat VENONA heet [@venona]." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-vernam", questions: [
      { q: "Bericht `1011`, sleutel `0110`. Wat is de cijfertekst?", options: ["`1111`", "`0010`", "`1101`", "`0001`"], answer: 2, explain: "Vergelijk bit voor bit: 1 en 0 verschillen (1), 0 en 1 verschillen (1), 1 en 1 zijn gelijk (0), 1 en 0 verschillen (1)." },
      { q: "Een bedrijf doet XOR op elk bestand met hetzelfde geheime wachtwoord van 16 letters. Is dit een one-time pad?", options: ["Ja, XOR is niet te kraken", "Ja, zolang het wachtwoord geheim is", "Nee: de sleutel is niet willekeurig, te kort, en wordt steeds opnieuw gebruikt"], answer: 2, tag: "otp", explain: "XOR zelf beschermt niets. De veiligheid komt van de vier regels, en hier worden er drie gebroken. Eigenlijk is dit een Vigenèrecijfer met bits." },
      { q: "Waarom helpt een snellere computer niet tegen een echte one-time pad?", options: ["Er zijn te veel sleutels om op tijd te proberen", "Elke sleutel proberen geeft elk mogelijk bericht, en niets laat zien welk bericht het echte is", "De cijfertekst kun je maar één keer lezen"], answer: 1, tag: "otp", explain: "Het is geen kwestie van tijd. Zelfs als je alle sleutels hebt geprobeerd, weet je niet meer dan daarvoor.", why: { 0: "Dat geldt voor moderne cijfers zoals AES. De one-time pad is nog sterker: denk aan het lab waarin elk bericht mogelijk was." } },
    ] },
    { t: "exercise", id: "ex-vernam", lang: "text", title: "Een sleutel twee keer gebruikt", task: ["Twee bytes cijfertekst zijn gemaakt met **dezelfde** sleutelbyte: `2B` en `29` (hexadecimaal). Je weet dat de eerste letter een C was, en dat is `43`.", "Wat was de tweede letter? En wat was de sleutelbyte?"], hints: ["Je hebt C1 = M1 XOR K en C2 = M2 XOR K. Wat is C1 XOR C2?", "Schrijf de getallen in bits: 2B is 0010 1011 en 29 is 0010 1001.", "In Python: `hex(0x2B ^ 0x29)`."], solution: `C1 XOR C2 = 2B XOR 29 = 02       dit is M1 XOR M2
M2 = M1 XOR 02 = 43 XOR 02 = 41  de letter A
K  = C1 XOR M1 = 2B XOR 43 = 68`, explainSolution: "Je vond de tweede letter voordat je de sleutel kende. Eén bekend bericht verraadt elk ander bericht met die sleutel." },
  ],
});
