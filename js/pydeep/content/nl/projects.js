/* Dutch version of ../projects.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/*
 * projects.js: project ideas for "Python in depth". The projects page and the feedback page show
 * them; "needs" lists the lessons a project uses, so the feedback page can suggest projects whose
 * lessons are going well.
 *
 *   Course.projects = [{ id, title, summary, needs: [lesson ids], steps: [...], stretch: [...] }]
 */
window.Course = window.Course || {};

Course.projects = [
  {
    id: "logs",
    title: "Logbestand-detective",
    summary: "Analyseer een webserverlog van een miljoen regels zonder hem in het geheugen te laden: de drukste uren, de vaakst opgevraagde pagina's, uitbarstingen van fouten.",
    needs: ["generators", "collections", "itertools", "context", "exceptions"],
    steps: [
      "Schrijf een generator die een nep-logbestand maakt: één regel per verzoek met een tijd, een IP-adres, een pad en een statuscode. Schrijf 1 000 000 regels naar een bestand.",
      "Schrijf een pijplijn van generators: regels lezen → elke regel omzetten naar een dataclass of named tuple → regels overslaan die niet lukken (tel ze).",
      "Gebruik `Counter` voor de 10 vaakst opgevraagde paden en de actiefste IP-adressen, en `groupby` op het uur voor het aantal verzoeken per uur.",
      "Vind *uitbarstingen*: minuten met meer dan 5 fouten (status 500–599). Print ze met de paden die erbij horen.",
      "Meet het geheugen met `tracemalloc` en laat zien dat het klein blijft, hoe groot het bestand ook is.",
    ],
    stretch: ["Lees een `.gz`-bestand rechtstreeks met `gzip.open`.", "Maak van het gereedschap een opdrachtregelprogramma met `argparse` (`python logs.py access.log --top 5`)."],
  },
  {
    id: "inspector",
    title: "Binaire-bestandeninspecteur",
    summary: "Een programma dat aan de bytes ziet wat voor bestand het is, een hexdump toont, en de headers van PNG-, BMP-, WAV- en ZIP-bestanden leest.",
    needs: ["bytes", "binary", "context", "exceptions"],
    steps: [
      "Schrijf `detect(path)` dat de eerste 16 bytes leest en minstens vijf formaten herkent aan hun handtekening (PNG, JPEG, GIF, PDF, ZIP).",
      "Schrijf een hexdump met offsets en een tekstkolom (les 13), met een optie om bij een offset te beginnen en `n` bytes te tonen.",
      "Lees de PNG-header: breedte, hoogte, bitdiepte en kleurtype uit de IHDR-chunk (big-endian, `struct`). Toon daarna alle chunks met hun type en lengte.",
      "Lees een BMP- of WAV-header (little-endian): de grootte, en voor WAV de samplerate, de kanalen en de duur.",
      "Gooi je eigen `FormatError` met een duidelijke melding voor bestanden die afgekapt of beschadigd zijn.",
    ],
    stretch: ["Controleer de CRC van elke PNG-chunk met `zlib.crc32`.", "Toon de bestanden in een ZIP door zelf de central directory te lezen, en vergelijk met de module `zipfile`."],
  },
  {
    id: "bmp",
    title: "Afbeeldingen tekenen vanaf nul",
    summary: "Schrijf BMP-afbeeldingen byte voor byte, en teken er daarna vormen, kleurverlopen en een Mandelbrot-fractal in.",
    needs: ["bytes", "binary", "functions", "classes"],
    steps: [
      "Leer het BMP-formaat: een bestandsheader van 14 bytes en een infoheader van 40 bytes (little-endian), dan rijen bytes in de volgorde blauw-groen-rood, de onderste rij eerst, elke rij aangevuld tot een veelvoud van 4 bytes.",
      "Schrijf een klasse `Canvas(width, height)` met een `bytearray` van pixels, `set(x, y, color)` en `save(path)`. Kleuren zijn samengepakte integers `0xRRGGBB` (les 12).",
      "Voeg tekenfuncties toe: lijnen, rechthoeken, cirkels, een kleurverloop.",
      "Teken de Mandelbrotverzameling: kleur elke pixel naar het aantal stappen dat het punt nodig heeft om te ontsnappen.",
      "Teken de fractal met een `ProcessPoolExecutor`, één rij per taak, en vergelijk de tijd (les 14).",
    ],
    stretch: ["Schrijf dezelfde afbeelding als PNG: handtekening, IHDR, IDAT met `zlib.compress`, IEND.", "Maak een geanimeerde reeks beelden die op de fractal inzoomt."],
  },
  {
    id: "bank",
    title: "Een bank met transacties",
    summary: "Rekeningen van verschillende soorten, overboekingen die helemaal of helemaal niet gebeuren, en een geschiedenis die je opnieuw kunt afspelen.",
    needs: ["classes", "inheritance", "exceptions", "context", "decorators"],
    steps: [
      "Schrijf een abstracte `Account` met een saldo in centen (geen floats voor geld), en subklassen `Checking` (mag tot een limiet onder nul) en `Savings` (rente, niet rood staan).",
      "Geef de module eigen exceptions: `BankError`, met subklassen zoals `InsufficientFunds` en `AccountFrozen`, die nuttige attributen meedragen.",
      "Schrijf een context manager `transaction(bank)` die elke wijziging in het blok terugdraait als er een exception optreedt (les 9).",
      "Schrijf een decorator `@logged` die elke bewerking (naam, argumenten, resultaat of fout) vastlegt in een geschiedenislijst.",
      "Speel de geschiedenis opnieuw af op een lege bank en controleer dat je op dezelfde saldi uitkomt.",
    ],
    stretch: ["Maak overboekingen thread-safe met een lock per rekening (vermijd deadlocks door altijd in dezelfde volgorde te locken).", "Sla de bank op als JSON en laad hem weer, met dataclasses."],
  },
  {
    id: "linkcheck",
    title: "Gelijktijdige linkcontrole",
    summary: "Controleer honderden links tegelijk en meld welke kapot zijn, eerst met threads, daarna met asyncio.",
    needs: ["concurrency", "asyncio", "exceptions", "collections"],
    steps: [
      "Begin met een nep-`fetch(url)` die een willekeurige tijd slaapt en soms een fout gooit, zodat je zonder netwerk kunt testen.",
      "Controleer 200 links één voor één, en daarna met een `ThreadPoolExecutor`. Print de tijd van allebei.",
      "Schrijf hetzelfde met `asyncio`: `gather` met een `Semaphore` die hoogstens 20 controles tegelijk toelaat, en een timeout per link.",
      "Rapport: werkt, kapot (met de fout), te traag. Groepeer de kapotte naar soort fout met een `defaultdict`.",
      "Gebruik daarna het echte netwerk: `urllib.request` in threads, of `httpx`/`aiohttp` met asyncio, op de links van een pagina die je mag controleren.",
    ],
    stretch: ["Volg links op dezelfde site tot een diepte van 2, zonder een pagina twee keer te controleren.", "Probeer mislukte links opnieuw met exponentiële back-off."],
  },
  {
    id: "vm",
    title: "Een piepkleine virtuele machine",
    summary: "Ontwerp een bytecode voor een stackmachine, schrijf een assembler die tekst omzet in bytes, en een interpreter die ze uitvoert.",
    needs: ["bytes", "binary", "decorators", "classes", "exceptions"],
    steps: [
      "Ontwerp instructies zoals `PUSH n`, `ADD`, `SUB`, `MUL`, `JMP addr`, `JZ addr`, `PRINT`, `HALT`, elk één opcodebyte, sommige gevolgd door een operand van 2 bytes.",
      "Schrijf een assembler: tekst erin, `bytes` eruit (met `struct`), met labels voor sprongen.",
      "Schrijf de interpreter als klasse met een stack en een programmateller. Registreer de afhandeling van elke opcode met een decorator `@op(0x01)`.",
      "Gooi eigen exceptions voor een lege stack, onbekende opcodes en sprongen buiten het programma, met het adres erbij.",
      "Schrijf programma's in je assembly: aftellen vanaf 10, een faculteit berekenen, de eerste Fibonacci-getallen printen.",
    ],
    stretch: ["Voeg een disassembler toe die de bytes weer omzet in tekst.", "Voeg `CALL` en `RET` toe met een tweede stack, en schrijf een recursief programma."],
  },
  {
    id: "pipeline",
    title: "Een mini-bibliotheek voor datapijplijnen",
    summary: "Een kleine bibliotheek om stappen van gegevensverwerking te beschrijven met decorators en ze lui uit te voeren, overal met type hints.",
    needs: ["decorators", "generators", "itertools", "typing", "functions"],
    steps: [
      "Een stap is een generatorfunctie die een iterable krijgt en resultaten yieldt. Schrijf een decorator `@step` die stappen op naam registreert in een dict.",
      "Schrijf `Pipeline` die stappen aan elkaar rijgt (`Pipeline(['read', 'clean', 'dedupe'])`) en ze lui uitvoert op elke iterable.",
      "Schrijf nuttige stappen: `batch(n)`, `take(n)`, `unique(key)`, `window(n)` met `itertools`. Stappen met argumenten hebben een decorator factory nodig.",
      "Voeg volledige type hints met generics toe, en draai mypy tot het tevreden is.",
      "Maak er een package van: een map met `__init__.py`, een `pyproject.toml`, en tests in een map `tests/`.",
    ],
    stretch: ["Laat stappen in een threadpool draaien met een optie `@step(parallel=True)`.", "Meet de tijd per stap met een context manager, en print na een run een rapport."],
  },
  {
    id: "adventure",
    title: "Engine voor tekstavonturen",
    summary: "Een engine voor tekstavonturen waarin kamers, voorwerpen en personages data zijn, met opslaan en laden.",
    needs: ["classes", "inheritance", "collections", "typing", "objects"],
    steps: [
      "Modelleer kamers, uitgangen, voorwerpen en de speler met dataclasses en type hints.",
      "Gebruik overerving voor soorten voorwerpen (sleutels openen deuren, eten kun je opeten, containers bevatten voorwerpen) en een mixin voor dingen die je kunt beschrijven.",
      "Schrijf een parser voor commando's: `go north`, `take lamp`, `use key on door`, met een dict die werkwoorden aan methoden koppelt.",
      "Laad de wereld uit een JSON-bestand, en sla de spelstand op en laad hem weer. Let op kopieën: een nieuw spel mag geen objecten delen met een opgeslagen spel.",
      "Schrijf een klein avontuur van minstens 8 kamers met een puzzel.",
    ],
    stretch: ["Voeg een undo-commando toe dat diepe kopieën van eerdere toestanden bewaart (les 1).", "Voeg personages toe die elke beurt bewegen, als generators die hun volgende actie yielden."],
  },
];
