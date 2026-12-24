/* part3.js (Dutch): lessons 5–7 of "Encryption": public keys, hashing and salting. The English original: ../part3.js. */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

/* ================================================================ 5. private and public keys */
Course.lessons.push({
  id: "keys",
  part: "modern",
  title: "Privésleutels en publieke sleutels",
  summary: "In het openbaar een geheim afspreken, versleutelen met een sleutel die iedereen kent, en ondertekenen.",
  intro: "Alle geheimschriften tot nu toe hebben aan beide kanten dezelfde sleutel nodig. Maar hoe spreek je een sleutel af met een winkel aan de andere kant van de wereld, terwijl iedereen meeluistert? In 1976 publiceerden Whitfield Diffie en Martin Hellman een antwoord [@dh1976].",
  goals: ["symmetrische en asymmetrische versleuteling uit elkaar houden", "een gedeeld geheim afspreken met Diffie-Hellman", "versleutelen en ontsleutelen met een kleine RSA-sleutel", "de juiste sleutel kiezen om te versleutelen en om te ondertekenen"],
  ideas: ["Open in je browser het slotje of de site-informatie op een paar websites, en zoek op wie het certificaat heeft ondertekend.", "Neem p = 29 en q = 31 en maak met de hand een sleutelpaar met e = 11. Controleer het in het lab."],
  blocks: [
    { t: "h", id: "two", text: "Eén sleutel of twee" },
    { t: "table", head: ["", "Symmetrisch", "Asymmetrisch"], rows: [
      ["Sleutels", "één geheime sleutel, aan beide kanten dezelfde", "een paar: een publieke sleutel en een privésleutel"],
      ["Voorbeelden", "Caesar, Vernam, Enigma, AES", "RSA, Diffie-Hellman, elliptische krommen"],
      ["Sterk punt", "snel", "je hoeft vooraf geen geheim uit te wisselen"],
      ["Zwak punt", "hoe krijg je de sleutel aan de overkant?", "traag, dus alleen voor kleine dingen"],
    ] },
    { t: "p", text: "Je **publieke sleutel** geef je aan iedereen. Je **privésleutel** verlaat je computer nooit. Wat de ene sleutel doet, kan alleen de andere terugdraaien, en uit de publieke sleutel kun je de privésleutel niet binnen een redelijke tijd uitrekenen." },
    { t: "note", kind: "warn", title: "Speelgoedgetallen", text: "De getallen in deze labs zijn piepklein, zodat je de berekening kunt volgen. Een telefoon kraakt ze meteen. Echte sleutels zijn enorm: minstens 2048 bits voor RSA, een getal van 617 cijfers [@sp80057]. Neem voor echt gebruik een bekende library en schrijf dit nooit zelf." },
    { t: "h", id: "dh", text: "In het openbaar een geheim afspreken" },
    { t: "p", text: "Alice en Bob kiezen allebei een geheim getal. Ieder rekent een macht uit, houdt alleen de rest (mod p) over, en stuurt die op. Daarna gebruikt ieder het eigen geheim op wat de ander stuurde. Ze komen uit op hetzelfde getal, en dat is nooit verstuurd." },
    { t: "lab", id: "lab-dh", lab: "dh", title: "Diffie-Hellman", text: "Beweeg de schuiven. De rode vakken zijn geheim, het groene vak is wat een afluisteraar ziet.", tryThis: ["Verwissel de waarden van a en b. Wat gebeurt er met het gedeelde geheim?", "Kies de grootste p en zet a ver naar rechts. Hoeveel pogingen heeft de afluisteraar nu nodig?"] },
    { t: "p", text: "Vooruit is makkelijk: 5⁴ mod 23 is een snel sommetje. Terug is moeilijk: bij welke macht van 5 houd je 4 over? Voor grote getallen kent niemand een snelle manier op een gewone computer." },
    { t: "note", kind: "warn", title: "Wie zit er aan de andere kant?", text: "Diffie-Hellman vertelt je niet met *wie* je een geheim hebt afgesproken. Iemand in het midden kan het met jullie allebei doen. Daarom worden de berichten ook ondertekend, en dat is het laatste deel van deze les." },
    { t: "h", id: "rsa", text: "Versleutelen met een publieke sleutel" },
    { t: "p", text: "RSA, uit 1978, maakt een sleutelpaar van twee priemgetallen [@rsa1978]. Vermenigvuldigen is makkelijk. Ze terugvinden uit het product is heel moeilijk, als ze groot zijn." },
    { t: "olist", items: ["Kies twee priemgetallen p en q. Hun product is n.", "Kies e, zonder gemeenschappelijke deler met (p − 1) × (q − 1).", "Zoek d, zodat e × d mod ((p − 1) × (q − 1)) = 1.", "De publieke sleutel is (n, e). De privésleutel is d. Gooi p en q weg, of houd ze geheim."] },
    { t: "p", text: "Versleutel een getal m met c = mᵉ mod n. Ontsleutel met m = cᵈ mod n." },
    { t: "lab", id: "lab-rsa", lab: "rsa", title: "Een kleine RSA-sleutel", text: "Alice maakt de sleutels. Bob gebruikt haar publieke sleutel om haar een bericht te sturen, letter voor letter.", tryThis: ["Welke getallen mag Bob weten? En welke moet Alice voor zichzelf houden?", "Kijk naar de twee letters L in HELLO. Waarom is dit onveilig?", "Kies p = 61, q = 53 en e = 3. Wat gaat er mis?"] },
    { t: "note", kind: "deeper", title: "Wat echte programma's anders doen", text: "Die versleutelen nooit letter voor letter. Ze voegen willekeurige opvulling toe, zodat hetzelfde bericht er elke keer anders uitziet, en ze versleutelen er alleen een korte symmetrische sleutel mee. Het bericht zelf gaat door een snel cijfer zoals AES." },
    { t: "h", id: "sign", text: "Ondertekenen is iets anders" },
    { t: "p", text: "Met een sleutelpaar kun je ook bewijzen dat een bericht van jou is. Je maakt een handtekening met je **privésleutel**, en iedereen kan die controleren met je **publieke** sleutel." },
    { t: "table", head: ["", "Versleutelen", "Ondertekenen"], rows: [
      ["Doel", "niemand anders kan het lezen", "iedereen kan controleren van wie het is, en dat er niets veranderd is"],
      ["De zender gebruikt", "de **publieke sleutel van de ontvanger**", "de **eigen privésleutel**"],
      ["De ontvanger gebruikt", "de **eigen privésleutel**", "de **publieke sleutel van de zender**"],
      ["Is het bericht geheim?", "ja", "nee"],
    ] },
    { t: "lab", id: "lab-sign", lab: "sign", title: "Ondertekenen en controleren", text: "Alice ondertekent een hash van haar bericht (een korte vingerafdruk, zie les 6). Bob controleert die. De hash is hier ingekort tot een klein getal.", tryThis: ["Verander het bericht dat Bob krijgt. Hoeveel moet je veranderen?", "Kan Bob een ander bericht ondertekenen in de naam van Alice? Welk getal mist hij?"] },
    { t: "p", text: "Soms lees je dat ondertekenen \"versleutelen met de privésleutel\" is. Bij RSA lijkt de som erop, maar het doel is anders, en andere methodes voor handtekeningen versleutelen helemaal niets [@fips186]." },
    { t: "p", text: "Wil je allebei? Onderteken het bericht dan en versleutel het. Je browser combineert alles op deze pagina: hij spreekt met Diffie-Hellman een geheim af met de server, controleert de handtekening van de server, en versleutelt de rest met een snel symmetrisch cijfer [@rfc8446]." },
    { t: "note", kind: "deeper", title: "Kwantumcomputers", text: "Een grote kwantumcomputer zou RSA en Diffie-Hellman kraken. Die bestaat nog niet, maar berichten die nu worden opgeslagen, kunnen later alsnog gelezen worden. Daarom zijn er nieuwe methodes, zoals ML-KEM, sinds 2024 een standaard [@fips203]." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-keys", questions: [
      { q: "Bob wil Alice een bericht sturen dat alleen zij kan lezen. Welke sleutel gebruikt hij?", options: ["zijn eigen privésleutel", "zijn eigen publieke sleutel", "de publieke sleutel van Alice", "de privésleutel van Alice"], answer: 2, tag: "key-direction", explain: "Wat met de publieke sleutel van Alice is versleuteld, kan alleen met haar privésleutel worden ontsleuteld, en die heeft alleen zij.", why: { 0: "Dan kan iedereen met zijn publieke sleutel het terugdraaien.", 3: "Die sleutel heeft Bob niet. Niemand heeft hem, behalve Alice." } },
      { q: "Een bedrijf publiceert een update met een handtekening. Wat bewijst de handtekening?", options: ["dat niemand anders de update kan lezen", "dat de update van de eigenaar van de privésleutel komt en niet is veranderd", "dat er geen fouten in de update zitten"], answer: 1, tag: "sign-secret", explain: "Een handtekening gaat over herkomst en veranderingen. De update zelf is voor iedereen leesbaar." },
      { q: "Alice en Bob gebruiken Diffie-Hellman. Welk getal wordt **nooit** verstuurd?", options: ["p", "g", "A", "het gedeelde geheim"], answer: 3, explain: "Alleen p, g, A en B zijn zichtbaar. Het gedeelde geheim rekenen ze allebei zelf uit, ieder met het eigen geheime getal." },
      { q: "Waarom gebruiken programma's RSA alleen voor een korte sleutel, en niet voor het hele bericht?", options: ["RSA is traag, en een symmetrisch cijfer is snel", "RSA kan alleen cijfers versleutelen", "RSA is niet geheim"], answer: 0, explain: "Zo krijg je het beste van allebei: de publieke sleutel lost de uitwisseling op, het symmetrische cijfer doet het zware werk." },
    ] },
    { t: "exercise", id: "ex-rsa", lang: "text", title: "RSA met een rekenmachine", task: ["Neem p = 5, q = 11 en e = 3.", "Bereken n en d. Versleutel het getal 7. Onderteken daarna het getal 7, en controleer de handtekening."], hints: ["(p − 1) × (q − 1) = 40. Bij welke d is 3 × d één meer dan een veelvoud van 40?", "81 = 2 × 40 + 1.", "In Python rekent `pow(7, 27, 55)` uit wat 7²⁷ mod 55 is."], solution: `n = 5 × 11 = 55
(p - 1) × (q - 1) = 4 × 10 = 40
3 × 27 = 81 = 2 × 40 + 1, dus d = 27

versleutel met de publieke sleutel   7^3  mod 55 = 343 mod 55 = 13
ontsleutel met de privésleutel       13^27 mod 55 = 7

onderteken met de privésleutel       7^27 mod 55 = 28
controleer met de publieke sleutel   28^3 mod 55 = 7   gelijk, dus hij klopt`, explainSolution: "De twee resultaten, 13 en 28, komen van hetzelfde getal en hetzelfde sleutelpaar. Alleen de sleutel waarmee je begint is anders." },
  ],
});

/* ================================================================ 6. hashing */
Course.lessons.push({
  id: "hashing",
  part: "modern",
  title: "Hashen: een vingerafdruk van gegevens",
  summary: "Een tekst erin, 64 tekens eruit, en geen weg terug.",
  intro: "Een hashfunctie maakt van alle gegevens, van één letter tot een hele film, een korte code met een vaste lengte. De bekendste is SHA-256: altijd 256 bits, geschreven als 64 hexadecimale cijfers [@fips180].",
  goals: ["de eigenschappen van een goede hashfunctie noemen", "het verschil tussen hashen en versleutelen uitleggen", "een bestand controleren met een hash", "uitleggen waarom je de hash van iets korts kunt raden"],
  ideas: ["Zoek een downloadpagina die een SHA-256-waarde toont, en controleer het bestand.", "Bereken de hash van een foto, verander één pixel, en bereken hem opnieuw."],
  blocks: [
    { t: "h", id: "avalanche", text: "Eén letter verandert alles" },
    { t: "lab", id: "lab-avalanche", lab: "avalanche", title: "Twee teksten, twee hashes", text: "De teksten verschillen in één teken. Cijfers die verschillen zijn geel.", tryThis: ["Maak de teksten precies gelijk.", "Maak van één letter een hoofdletter. Hoeveel bits veranderen er nu?", "Maak een van de teksten heel lang, of leeg. Hoe lang is de hash?"] },
    { t: "p", text: "Een goede hashfunctie heeft deze eigenschappen:" },
    { t: "list", items: ["Dezelfde gegevens geven altijd dezelfde hash.", "Een kleine verandering geeft een heel andere hash. Ongeveer de helft van de bits draait om.", "Je kunt niet terugrekenen van de hash naar de gegevens.", "Niemand kan twee verschillende stukken gegevens vinden met dezelfde hash (een **collision**, of botsing)."] },
    { t: "p", text: "Botsingen moeten wel bestaan: er zijn oneindig veel teksten en \"maar\" 2²⁵⁶ hashes. Maar voor SHA-256 heeft niemand er ooit een gevonden. Voor het oudere SHA-1 lukte het in 2017, met twee verschillende pdf-bestanden [@sha1collision]. Gebruik SHA-1 en het nog oudere MD5 dus niet meer voor beveiliging." },
    { t: "h", id: "compare", text: "Hashen is geen versleutelen" },
    { t: "table", head: ["", "Versleutelen", "Hashen"], rows: [
      ["Sleutel", "ja", "nee"],
      ["Weg terug", "ja, met de sleutel", "nee"],
      ["Lengte van het resultaat", "groeit mee met het bericht", "altijd hetzelfde"],
      ["Waarvoor", "iets geheim houden wat je later wilt lezen", "controleren of iets hetzelfde is"],
    ] },
    { t: "p", text: "Je komt hashes tegen bij downloads (is dit bestand compleet en niet veranderd?), bij handtekeningen (les 5 ondertekent de hash, niet het hele bericht), en bij het opslaan van wachtwoorden (les 7)." },
    { t: "h", id: "guess", text: "Geen weg terug, maar je kunt raden" },
    { t: "p", text: "Een hash verbergt de invoer alleen als er te veel mogelijkheden zijn om te proberen. Een pincode heeft er 10.000:" },
    { t: "lab", id: "lab-pin", lab: "pin", title: "Vind de pincode", text: "De hash van een pincode is net zo lang en net zo vreemd als elke andere hash. Helpt dat?", tryThis: ["Probeer `0001` en `9999`. Wat is het verschil?"] },
    { t: "p", text: "Hetzelfde geldt voor telefoonnummers, geboortedatums en de meeste wachtwoorden." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-hashing", questions: [
      { q: "Een website zegt: \"We versleutelen je wachtwoord met SHA-256.\" Wat klopt er niet aan deze zin?", options: ["SHA-256 is geen versleuteling: er is geen sleutel en geen weg terug", "SHA-256 is gekraakt", "Niets"], answer: 0, tag: "hash-key", explain: "Het is hashen. Dat is hier ook beter: een website hoeft je wachtwoord nooit terug te lezen. Maar alleen SHA-256 is niet genoeg voor wachtwoorden, zoals les 7 laat zien." },
      { q: "Je verandert één letter in een boek van 500 bladzijden. Wat gebeurt er met de SHA-256-hash?", options: ["er verandert één cijfer", "de hash wordt iets langer", "ongeveer de helft van de bits verandert", "niets, de verandering is te klein"], answer: 2, explain: "Elke bit van de hash hangt af van de hele invoer. De lengte blijft 256 bits." },
      { q: "Iemand heeft de SHA-256-hash van een pincode van vier cijfers. Wat kan die persoon doen?", options: ["Niets, een hash heeft geen weg terug", "Alle 10.000 pincodes hashen en vergelijken", "Hem ontsleutelen met de publieke sleutel"], answer: 1, tag: "hash-key", explain: "Je hebt geen weg terug nodig als je elke invoer kunt proberen.", why: { 0: "Er is geen weg terug, maar wel een weg eromheen." } },
    ] },
    { t: "exercise", id: "ex-hash", lang: "python", title: "Hash een bestand", task: ["Schrijf een Python-programma dat de SHA-256-hash van een bestand berekent. Test het eerst met de tekst `abc`: de hash moet beginnen met `ba7816bf`.", "Hash daarna een bestand, verander er één teken in, en hash het opnieuw."], hints: ["De module `hashlib` heeft een functie `sha256`. Die wil bytes, geen tekst.", "Open het bestand met `\"rb\"`: lezen, als bytes.", "Begint jouw hash van `abc` met iets anders? Dan staat er misschien een regeleinde aan het eind van je tekst."], solution: `import hashlib

print(hashlib.sha256(b"abc").hexdigest())

with open("letter.txt", "rb") as file:
    print(hashlib.sha256(file.read()).hexdigest())`, explainSolution: "Op Linux doet `sha256sum letter.txt` hetzelfde. Een bestand dat eindigt met een regeleinde heeft een andere hash dan dezelfde tekst zonder." },
  ],
});

/* ================================================================ 7. salting */
Course.lessons.push({
  id: "salting",
  part: "modern",
  title: "Salten: wachtwoorden veilig opslaan",
  summary: "Waarom gelijke wachtwoorden er niet gelijk uit mogen zien, en waarom een wachtwoordhash traag moet zijn.",
  intro: "Databases worden gestolen. Een website moet je wachtwoord dus zo opslaan dat een dief er zo min mogelijk mee kan. Hashen is een begin. Er zijn nog twee dingen nodig: een salt, en tijd.",
  goals: ["uitleggen wat er misgaat met alleen een hash", "uitleggen wat een salt wel en niet doet", "uitleggen waarom een wachtwoordhash met opzet traag is", "beoordelen hoe een programma wachtwoorden opslaat"],
  ideas: ["Lees hoe het webframework of de taal die je gebruikt wachtwoorden opslaat. Welke methode, en hoeveel rondes?", "Zoek op wat een *pepper* is, en hoe die verschilt van een salt."],
  blocks: [
    { t: "h", id: "plain", text: "Alleen een hash is niet genoeg" },
    { t: "p", text: "Als je inlogt, hasht een website wat je typt en vergelijkt dat met de opgeslagen hash. Het wachtwoord zelf hoeft de website niet te kennen. Maar hetzelfde wachtwoord geeft altijd dezelfde hash, en dat helpt een dief op twee manieren:" },
    { t: "list", items: ["Gebruikers met hetzelfde wachtwoord vallen meteen op.", "De dief kan miljoenen veelgebruikte wachtwoorden **één keer, vooraf** hashen, en elke gestolen hash in die lijst opzoeken."] },
    { t: "h", id: "salt", text: "Een snufje zout" },
    { t: "p", text: "Een **salt** (zout) is een willekeurig stukje gegevens, voor elke gebruiker anders, dat samen met het wachtwoord wordt gehasht. Hij staat naast de hash opgeslagen, want de website heeft hem bij de volgende login weer nodig." },
    { t: "lab", id: "lab-salt", lab: "salt", title: "De gestolen database", text: "Drie gebruikers, en een dief met een lijst van tien veelgebruikte wachtwoorden. Typ geen wachtwoord dat je echt gebruikt.", tryThis: ["Zet de salt aan. Wat verandert er voor de dief?", "Geef alle drie de gebruikers hetzelfde wachtwoord.", "De dief kan de salts lezen. Waarom helpen ze toch?"] },
    { t: "p", text: "Een salt is **geen geheim**. Zijn taak is dat elke hash uniek is. Een lijst die vooraf is gemaakt is nutteloos, en de dief moet elke gebruiker apart aanvallen [@owasp]." },
    { t: "p", text: "De salt maakt een zwak wachtwoord niet sterk. Bij één gebruiker, met een bekende salt, kan de dief nog steeds de tienduizend meest gebruikte wachtwoorden proberen. Met een snelle hash kost dat bijna geen tijd." },
    { t: "h", id: "slow", text: "Met opzet traag" },
    { t: "p", text: "SHA-256 is gemaakt om snel te zijn. Dat is goed voor bestanden en slecht voor wachtwoorden, want raden gaat dan ook snel. Een **wachtwoordhash** herhaalt het werk heel vaak, of heeft veel geheugen nodig. Jij wacht bij het inloggen een fractie van een seconde. De dief wacht zo lang bij elke gok." },
    { t: "lab", id: "lab-slow", lab: "slow", title: "Wat kost een gok?", text: "PBKDF2 herhaalt een hash zo vaak als je wilt. Dit wordt echt uitgevoerd, in je browser.", tryThis: ["Meet 1.000 rondes en 600.000 rondes. Hoeveel langer duurt het om 10.000 wachtwoorden te proberen?"] },
    { t: "table", head: ["Methode", "Wat OWASP adviseert"], rows: [
      ["Argon2id", "de eerste keus: minstens 19 MiB geheugen en 2 rondes"],
      ["scrypt", "als Argon2id niet beschikbaar is"],
      ["bcrypt", "voor oudere systemen: work factor 10 of hoger"],
      ["PBKDF2", "als de regels erom vragen: 600.000 rondes of meer, met SHA-256"],
    ] },
    { t: "p", text: "Deze getallen gaan omhoog als computers sneller worden [@owasp]. Ook het Amerikaanse standaardeninstituut NIST eist dat wachtwoorden een salt krijgen en worden gehasht met een methode die voor wachtwoorden is gemaakt [@sp80063b]. Zulke methodes maken de salt voor je, of vragen erom, en bewaren hem samen met de hash." },
    { t: "note", kind: "tip", title: "Voor jou als gebruiker", text: "Je kunt niet zien hoe een website je wachtwoord opslaat. Gebruik dus overal een ander, lang wachtwoord, met een wachtwoordmanager, en zet inloggen in twee stappen aan." },
    { t: "h", id: "practice", text: "Oefenen" },
    { t: "quiz", id: "q-salting", questions: [
      { q: "Een dief steelt een database met hashes **en** salts. Was de salt nutteloos?", options: ["Ja, een salt werkt alleen als hij geheim is", "Nee: de dief kan geen lijst gebruiken die vooraf is gemaakt en moet elke gebruiker apart aanvallen", "Nee: zonder de privésleutel is de salt niet te lezen"], answer: 1, tag: "salt-public", explain: "Een salt mag bekend zijn. Hij neemt het voordeel weg van één keer werk doen voor iedereen." },
      { q: "Een programmeur gebruikt voor alle gebruikers dezelfde salt. Wat gaat er mis?", options: ["Gebruikers kunnen niet meer inloggen", "Niets, een salt is een salt", "Gelijke wachtwoorden hebben weer gelijke hashes, en één lijst werkt voor alle gebruikers"], answer: 2, tag: "salt-public", explain: "De salt moet willekeurig zijn en voor elke gebruiker anders. Anders maakt de dief één nieuwe lijst, met die salt." },
      { q: "Waarom is SHA-256 met een salt nog steeds niet goed genoeg voor wachtwoorden?", options: ["SHA-256 is te snel, dus een dief kan enorm veel gokken doen", "SHA-256 heeft een weg terug", "De hash is te kort"], answer: 0, tag: "fast-hash", explain: "De salt houdt lijsten tegen die vooraf zijn gemaakt, niet het raden. Alleen een trage methode maakt elke gok duur." },
    ] },
    { t: "exercise", id: "ex-salting", lang: "text", title: "Beoordeel het ontwerp", task: ["Een programmeur slaat wachtwoorden zo op: `md5(\"Shop2026!\" + password)`. De tekst `Shop2026!` is voor iedereen hetzelfde en staat in de broncode.", "Noem drie problemen, en beschrijf een betere oplossing."], hints: ["Wat zie je in de database bij twee gebruikers met hetzelfde wachtwoord?", "Hoelang duurt één MD5-berekening?", "Welke methodes staan in de tabel hierboven?"], solution: `1. De salt is voor iedereen hetzelfde: gelijke wachtwoorden hebben
   gelijke hashes, en één lijst werkt voor de hele database.
2. MD5 is snel, dus een dief kan enorm veel gokken doen.
3. MD5 is gekraakt en hoort niet meer in beveiliging thuis.

Beter: Argon2id uit een bekende library, met een willekeurige salt
voor elke gebruiker, opgeslagen naast de hash.`, explainSolution: "Ook goed: verhoog de kosten na verloop van tijd, en hash opnieuw als een gebruiker inlogt." },
  ],
});
