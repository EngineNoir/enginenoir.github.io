/* Dutch version of ../parts.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/*
 * parts.js: the parts of "Python in depth" (groups of lessons in the menu and on the home page)
 * and the misconceptions that wrong answers can point to.
 *
 *   Course.parts = [{ id, title, text }]                  lessons say which part they are in (lesson.part)
 *   Course.tags  = { id: { title, text, href } }          a block or question with tag: "id" notes it
 *                                                     when it is answered wrongly; the feedback page
 *                                                     lists the ones that came up most
 */
window.Course = window.Course || {};

Course.parts = [
  { id: "data", title: "Namen en data", text: "Wat een variabele echt is, en het gereedschap om met verzamelingen te werken." },
  { id: "iter", title: "Itereren", text: "Wat een `for`-loop onder de motorkap doet, en hoe je waarden één voor één maakt." },
  { id: "func", title: "Functies", text: "Argumenten, scope en closures, en functies die andere functies veranderen." },
  { id: "res", title: "Fouten en hulpbronnen", text: "Fouten goed afhandelen, en elke keer netjes achter jezelf opruimen." },
  { id: "class", title: "Klassen", text: "Je eigen types laten werken als de ingebouwde, en overerving voorbij de basis." },
  { id: "bytes", title: "Bits en bytes", text: "Getallen als bits, tekst als bytes, en binaire bestanden lezen." },
  { id: "conc", title: "Gelijktijdigheid", text: "Meerdere dingen tegelijk doen: threads, processen en `async`." },
  { id: "big", title: "Grotere programma's", text: "Type hints, modules en packages: code die anderen (en jij later) kunnen lezen." },
];

Course.tags = {
  alias: {
    title: "`b = a` maakt geen kopie",
    text: "Een toekenning zet alleen een tweede naam op hetzelfde object. Verander je het object via de ene naam, dan zie je dat via de andere.",
    href: "#/lesson/objects/names",
  },
  "shallow-copy": {
    title: "Een kopie kopieert alleen het buitenste object",
    text: "`list(x)`, `x[:]`, `x.copy()` en `copy.copy(x)` maken een nieuwe buitenste lijst, maar de objecten erin worden gedeeld. Gebruik `copy.deepcopy` voor geneste data.",
    href: "#/lesson/objects/copies",
  },
  "is-eq": {
    title: "`is` is niet `==`",
    text: "`==` vraagt *hebben deze dezelfde waarde?*, `is` vraagt *is dit hetzelfde object?* Gebruik `is` alleen voor `None` (en andere singletons).",
    href: "#/lesson/objects/identity",
  },
  "mutable-default": {
    title: "Standaardwaarden worden één keer gemaakt",
    text: "Een standaardwaarde wordt gemaakt als de `def` wordt uitgevoerd, niet bij elke aanroep. Een lijst of dict als standaardwaarde wordt door elke aanroep gedeeld: gebruik `None` en maak binnenin een nieuwe.",
    href: "#/lesson/objects/defaults",
  },
  immutable: {
    title: "Strings, getallen en tuples veranderen nooit",
    text: "Bewerkingen op onveranderlijke objecten maken een nieuw object. `s += '!'` zet de naam `s` op een nieuwe string; andere namen zien nog de oude.",
    href: "#/lesson/objects/mutable",
  },
  "star-unpack": {
    title: "Namen met een sterretje verzamelen een lijst",
    text: "In `first, *rest = values` krijgt de naam met het sterretje altijd een lijst, ook als die één waarde of geen enkele krijgt.",
    href: "#/lesson/collections/unpacking",
  },
  "dict-order": {
    title: "Dictionaries onthouden de volgorde van toevoegen",
    text: "Sinds Python 3.7 onthoudt een dict in welke volgorde de sleutels zijn toegevoegd. Een waarde veranderen houdt de plek; verwijderen en opnieuw toevoegen zet hem achteraan.",
    href: "#/lesson/collections/dicts",
  },
  exhausted: {
    title: "Iterators raken op",
    text: "Een iterator (ook een generator, `map`, `zip`, een bestand) geeft elke waarde één keer. Een tweede loop erover krijgt niets. Over een lijst kun je opnieuw loopen, omdat elke loop er een nieuwe iterator aan vraagt.",
    href: "#/lesson/iterators/exhausted",
  },
  "iterable-iterator": {
    title: "Een iterable is geen iterator",
    text: "Een lijst is iterable (`iter(lst)` werkt) maar geen iterator (`next(lst)` mislukt). `iter()` geeft een iterator; `next()` vraagt die om één waarde.",
    href: "#/lesson/iterators/protocol",
  },
  lazy: {
    title: "Generators zijn lui",
    text: "Een generatorfunctie aanroepen voert niets van de body uit: je krijgt een generator terug. De body loopt tot de volgende `yield`, elke keer dat er een waarde wordt gevraagd.",
    href: "#/lesson/generators/yield",
  },
  "groupby-sort": {
    title: "`groupby` groepeert buren",
    text: "`itertools.groupby` groepeert alleen waarden die naast elkaar staan. Sorteer eerst op dezelfde sleutel om één groep per sleutel te krijgen.",
    href: "#/lesson/itertools/groupby",
  },
  "late-binding": {
    title: "Closures zien variabelen, geen waarden",
    text: "Een functie die in een loop wordt gemaakt, zoekt de loopvariabele op als ze wordt aangeroepen, dus ze zien allemaal de laatste waarde. Leg de waarde vast met een standaardargument of `functools.partial`.",
    href: "#/lesson/functions/closures",
  },
  "local-scope": {
    title: "Toekennen maakt een naam lokaal",
    text: "Als een functie ergens iets aan een naam toekent, is die naam lokaal in de hele functie. Hem lezen vóór de toekenning geeft `UnboundLocalError`. Gebruik `nonlocal` of `global`, of beter: geef een waarde terug.",
    href: "#/lesson/functions/scope",
  },
  "args-kwargs": {
    title: "`*args` is een tuple, `**kwargs` een dict",
    text: "Extra positionele argumenten worden verzameld in een tuple, extra keywordargumenten in een dict. Bij een aanroep doen `*` en `**` het omgekeerde: ze spreiden een reeks of een dict uit over de argumenten.",
    href: "#/lesson/functions/args",
  },
  "decorator-time": {
    title: "Een decorator draait als de functie wordt gedefinieerd",
    text: "`@deco` boven `def f` betekent `f = deco(f)`, en dat gebeurt één keer, bij de `def`. Alleen de wrapper die hij teruggeeft draait bij elke aanroep.",
    href: "#/lesson/decorators/syntax",
  },
  "decorator-order": {
    title: "Gestapelde decorators werken van onder naar boven",
    text: "Met `@a` boven `@b` boven `def f` geldt `f = a(b(f))`: `b` wikkelt eerst, `a` wikkelt het resultaat. Bij een aanroep draait de wrapper van `a` eerst.",
    href: "#/lesson/decorators/stacking",
  },
  "finally-runs": {
    title: "`finally` draait altijd",
    text: "Een `finally`-blok draait of de `try` nu normaal eindigt, met een exception, of met `return`, `break` of `continue`. `else` draait alleen als er geen exception was.",
    href: "#/lesson/exceptions/flow",
  },
  "except-order": {
    title: "De eerste passende `except` wint",
    text: "Python probeert de `except`-clausules van boven naar beneden en gebruikt de eerste die past, subklassen meegerekend. Zet specifieke exceptions vóór algemene.",
    href: "#/lesson/exceptions/hierarchy",
  },
  "exit-suppress": {
    title: "`__exit__` kan exceptions inslikken",
    text: "Als `__exit__` iets waars teruggeeft, wordt de exception uit het `with`-blok onderdrukt en gaat het programma verder na de `with`. Geef `None` (of `False`) terug om hem door te laten.",
    href: "#/lesson/context/protocol",
  },
  "class-attr": {
    title: "Klasse-attributen worden gedeeld",
    text: "Een attribuut dat in de body van de klasse staat, hoort bij de klasse, dus elke instantie ziet hetzelfde object. Een lijst daar is één lijst voor alle instanties: maak hem liever in `__init__`.",
    href: "#/lesson/classes/attributes",
  },
  "eq-hash": {
    title: "`__eq__` en `__hash__` horen bij elkaar",
    text: "Objecten die gelijk zijn, moeten dezelfde hash hebben. `__eq__` definiëren zet `__hash__` op `None`, dus de objecten kunnen niet in sets of als dict-sleutel tot je ook `__hash__` definieert (of een frozen dataclass gebruikt).",
    href: "#/lesson/classes/dunder",
  },
  mro: {
    title: "`super()` betekent *de volgende in de MRO*",
    text: "`super()` betekent niet gewoon *de ouderklasse*: het roept de volgende klasse aan in de method resolution order van de klasse van het object (zie `Class.__mro__`). Bij meervoudige overerving kan dat een zusterklasse zijn.",
    href: "#/lesson/inheritance/mro",
  },
  "bitwise-not": {
    title: "`~x` is `-x - 1`",
    text: "Integers in Python hebben geen vaste breedte, dus `~` kan niet gewoon 8 of 32 bits omdraaien: `~x` is gelijk aan `-x - 1`. Gebruik een masker zoals `~x & 0xFF` om de bits van één byte te krijgen.",
    href: "#/lesson/binary/bitwise",
  },
  "bit-shift": {
    title: "Shifts vermenigvuldigen en delen met machten van 2",
    text: "`x << n` is `x * 2**n`; `x >> n` is `x // 2**n` (naar beneden afgerond, ook voor negatieve getallen).",
    href: "#/lesson/binary/bitwise",
  },
  "bytes-index": {
    title: "Eén byte uit `bytes` is een `int`",
    text: "`data[0]` geeft een getal van 0 tot 255, geen bytes-object van één letter. Slicen (`data[0:1]`) geeft `bytes`.",
    href: "#/lesson/bytes/bytes",
  },
  "encoding-length": {
    title: "Tekens zijn geen bytes",
    text: "`len(text)` telt tekens, `len(text.encode())` telt bytes. In UTF-8 nemen letters buiten ASCII 2 tot 4 bytes in beslag.",
    href: "#/lesson/bytes/encoding",
  },
  endianness: {
    title: "De bytevolgorde doet ertoe",
    text: "Big-endian zet de meest significante byte voorop, little-endian de minst significante. `int.to_bytes`, `int.from_bytes` en `struct` moet je vertellen welke het bestand of protocol gebruikt.",
    href: "#/lesson/bytes/numbers",
  },
  gil: {
    title: "Threads maken pure Python-berekeningen niet sneller",
    text: "In de standaardversie van CPython laat de GIL maar één thread tegelijk Python-code uitvoeren. Threads helpen tijdens het wachten (bestanden, netwerk, `sleep`); gebruik voor berekeningen processen.",
    href: "#/lesson/concurrency/gil",
  },
  race: {
    title: "`x += 1` is niet één stap",
    text: "Lezen, optellen en terugschrijven zijn aparte stappen, en een andere thread kan ertussen draaien. Bescherm gedeelde data met een `Lock`, of geef elke thread zijn eigen data.",
    href: "#/lesson/concurrency/race",
  },
  "async-blocking": {
    title: "Blokkerende aanroepen houden de event loop stil",
    text: "`time.sleep`, `requests.get` of een lange berekening in een coroutine blokkeren elke taak. Gebruik `await asyncio.sleep` en async-bibliotheken, of verplaats blokkerend werk naar een thread met `asyncio.to_thread`.",
    href: "#/lesson/asyncio/blocking",
  },
  "await-missing": {
    title: "Een coroutine draait alleen als je hem await",
    text: "Een `async def`-functie aanroepen geeft een coroutine-object en voert niets uit. Gebruik `await` erop, of plan hem in met `asyncio.create_task` of `gather`.",
    href: "#/lesson/asyncio/coroutines",
  },
  "hints-runtime": {
    title: "Type hints worden niet gecontroleerd als het programma draait",
    text: "Python negeert annotaties tijdens het draaien: `def f(x: int)` neemt zonder morren een string aan. Een type checker zoals mypy of je editor leest ze voordat je het programma draait.",
    href: "#/lesson/typing/hints",
  },
};
