/* Dutch version of ../part1.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/*
 * part1.js: lessons 1–3 of "Python in depth": names and objects, collections, iterators.
 *
 * The format of a lesson (the same in every content file):
 *   {
 *     id, part (see parts.js), title, summary (home page), intro, goals: [...],
 *     ideas: [...]      extra exercises without tests, suggested on the feedback page
 *     blocks: [...]
 *   }
 * Blocks ("id" must be unique within the lesson; questions are remembered by "<lesson>/<id>"):
 *   { t: "h", id, text }                                  a section; every lesson has id "practice"
 *   { t: "p", text } · { t: "h3", text } · { t: "list" | "olist", items }
 *   { t: "note", kind: "tip" | "warn" | "deeper" | "notebook", title?, text }
 *   { t: "table", head, rows }
 *   { t: "code", id, title?, code, after?, run: false?, output?, varies? }
 *        an example; its output is recorded by tools/pydeep-record.js (run: false: show none;
 *        output: a fixed output for programs whose output differs per run, with "varies" as label)
 *   { t: "predict", id, code, options?, explain, tag? }
 *        options: possible outputs (exactly one must be what Python prints; the tool checks this);
 *        without options the student types the output
 *   { t: "quiz", id, questions: [{ q, code?, options, answer (index), explain, why?: {index: text}, tag? }] }
 *   { t: "bug", id, task?, code, line (1-based, or a list), explain, fixed?, tag? }
 *   { t: "order", id, task, code (the right order), also?: [other right orders], explain?, tag? }
 *   { t: "exercise", id, title, task, starter?, tests, hints, solution, ideas? }
 *        tests: a test cell that prints "All tests passed." as its last line when every check passed;
 *        the tool runs the model solution with it and fails when it doesn't
 *   { t: "links", items: [[label, https-url, note]] }
 * Text uses `code`, **bold**, *italic* and [label](url). Code is written with String.raw (C`…`),
 * so a backslash in Python code is written once.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = String.raw;

  /* ================================================================ 1. names and objects */
  Course.lessons.push({
    id: "objects",
    part: "data",
    title: "Namen, objecten en veranderlijkheid",
    summary: "Wat `=` echt doet, `is` tegenover `==`, kopieën, en de valkuil van veranderlijke standaardwaarden.",
    intro: "In Python is een variabele geen doos met een waarde erin: het is een **naam** die aan een **object** vastzit [@pyexecmodel]. Zodra je het zo ziet, worden veel verrassende bugs ineens logisch.",
    goals: [
      "uitleggen wat een toekenning doet met namen en objecten",
      "`is` en `==` uit elkaar houden, en weten wanneer je welke gebruikt",
      "voorspellen wat er gebeurt als een veranderlijk object twee namen heeft",
      "kiezen tussen een ondiepe en een diepe kopie",
      "de valkuil van een veranderlijk standaardargument vermijden",
    ],
    ideas: [
      "Schrijf `deep_equal_but_separate(a, b)` die `True` teruggeeft als twee geneste lijsten dezelfde waarden hebben maar **geen** binnenste lijst delen. Test hem op een lijst en zijn `copy.copy` en `copy.deepcopy`.",
      "Schrijf een functie die een lijst krijgt en een versie zonder dubbele waarden teruggeeft, **zonder** de lijst die hij kreeg te veranderen. Laat met `is` en `==` zien dat het origineel onaangeraakt is.",
      "Maak een kleine *undo* voor een lijst strings: bewaar vóór elke wijziging een kopie van de lijst in een geschiedenislijst. Welke soort kopie heb je nodig, en waarom?",
    ],
    blocks: [
      { t: "h", id: "names", text: "Namen wijzen naar objecten" },
      { t: "p", text: "`a = [1, 2, 3]` doet twee dingen: Python maakt een lijstobject, en hangt de naam `a` eraan. `b = a` maakt **geen** nieuwe lijst: het hangt een tweede naam aan hetzelfde object [@pyexecmodel]." },
      {
        t: "code",
        id: "ex-alias",
        title: "Twee namen, één lijst",
        code: C`a = [1, 2, 3]
b = a
b.append(4)
print(a)
print(b)
print(a is b)`,
        after: "`b.append(4)` verandert de ene lijst waar beide namen naar wijzen, dus `a` laat de verandering ook zien. `a is b` is `True`: het is hetzelfde object.",
      },
      { t: "p", text: "Elk object heeft een **identiteit** (`id(x)`, een getal dat hetzelfde blijft zolang het object bestaat), een **type** en een **waarde** [@pydatamodel]. Namen zijn alleen labels in een namespace; één object kan veel namen hebben, of tegelijk in meerdere lijsten zitten." },
      {
        t: "predict",
        id: "pr-alias",
        code: C`scores = [7, 8]
backup = scores
scores += [9]
print(backup)`,
        tag: "alias",
        explain: "`backup` is een tweede naam voor dezelfde lijst. Bij lijsten verandert `+=` de lijst *ter plekke* (het roept `extend` aan), dus `backup` ziet `[7, 8, 9]`.",
      },
      { t: "h", id: "identity", text: "`is` tegenover `==`" },
      { t: "p", text: "`==` vergelijkt **waarden** (het roept `__eq__` aan), `is` vergelijkt **identiteit**: zitten deze twee namen op precies hetzelfde object?" },
      {
        t: "code",
        id: "ex-is",
        code: C`a = [1, 2]
b = [1, 2]
print(a == b, a is b)

result = None
if result is None:
    print("no result yet")`,
        after: "Twee aparte lijsten met gelijke waarden: gelijk, maar niet hetzelfde object. `None` bestaat maar één keer, dus `is None` is de goede test (en sneller dan `== None`).",
      },
      {
        t: "note",
        kind: "warn",
        text: "Gebruik `is` niet om getallen of strings te vergelijken. CPython houdt één exemplaar van kleine integers en sommige strings bij, dus `x is 5` werkt soms toevallig, en faalt dan bij andere waarden [@pyexpr]. Python 3.8+ waarschuwt zelfs: *SyntaxWarning: \"is\" with a literal*.",
      },
      { t: "h", id: "mutable", text: "Veranderlijk en onveranderlijk" },
      {
        t: "table",
        head: ["Onveranderlijk (kan niet veranderen)", "Veranderlijk (kan veranderen)"],
        rows: [
          ["`int`, `float`, `bool`, `str`, `bytes`, `tuple`, `frozenset`, `None`", "`list`, `dict`, `set`, `bytearray`, de meeste objecten van je eigen klassen"],
        ],
      },
      { t: "p", text: "Een bewerking op een onveranderlijk object maakt altijd een **nieuw** object. `s = s + '!'` en `s += '!'` hangen `s` aan een nieuwe string; de oude string is onveranderd, en andere namen wijzen er nog naar." },
      {
        t: "code",
        id: "ex-immutable",
        code: C`s = "hi"
t = s
s += "!"
print(s, t)

pair = ([1, 2], "x")
pair[0].append(3)     # the list inside the tuple can change
print(pair)
pair[0] = [9]         # but the tuple itself can't`,
        after: "Een tuple kan niet veranderen *welke* objecten erin zitten, maar een veranderlijk object erin kan nog steeds veranderen.",
      },
      {
        t: "predict",
        id: "pr-func",
        code: C`def add_item(items):
    items.append("new")
    items = ["replaced"]

shopping = ["milk"]
add_item(shopping)
print(shopping)`,
        options: ["['milk']", "['milk', 'new']", "['replaced']", "['replaced', 'new']"],
        tag: "alias",
        explain: "In de functie is `items` een tweede naam voor dezelfde lijst, dus `append` verandert hem. `items = [...]` verplaatst alleen de lokale naam naar een nieuwe lijst; `shopping` wijst nog naar de oude, waar nu `'milk', 'new'` in zit.",
      },
      { t: "h", id: "copies", text: "Ondiepe en diepe kopieën" },
      { t: "p", text: "`list(x)`, `x[:]`, `x.copy()` en `copy.copy(x)` maken een **ondiepe kopie**: een nieuwe buitenste lijst waarvan de items *dezelfde* objecten zijn als in het origineel. Voor geneste data is dat vaak niet genoeg: `copy.deepcopy(x)` kopieert ook alles wat erin zit." },
      {
        t: "code",
        id: "ex-copy",
        code: C`import copy

grid = [[1, 2], [3, 4]]
shallow = grid.copy()
deep = copy.deepcopy(grid)

grid[0].append(99)
print(shallow)
print(deep)
print(shallow[0] is grid[0], deep[0] is grid[0])`,
      },
      {
        t: "bug",
        id: "bug-grid",
        task: "Dit zou een bord van 3 × 3 puntjes moeten maken en een `X` in de hoek linksboven zetten. In plaats daarvan krijgt een hele kolom een `X`. Welke regel is de oorzaak?",
        code: C`def make_board(size):
    row = ["."] * size
    return [row] * size

board = make_board(3)
board[0][0] = "X"
for row in board:
    print(" ".join(row))`,
        line: 3,
        tag: "alias",
        explain: "`[row] * size` maakt een lijst met drie keer **hetzelfde** rij-object. Verander je één rij, dan veranderen ze allemaal. Maak voor elke rij een nieuwe lijst, bijvoorbeeld met een comprehension.",
        fixed: C`def make_board(size):
    return [["."] * size for _ in range(size)]`,
      },
      { t: "h", id: "defaults", text: "De valkuil van veranderlijke standaardwaarden" },
      { t: "p", text: "Standaardwaarden worden **één keer** gemaakt, als het `def`-statement wordt uitgevoerd, en bij de functie bewaard. Een lijst of dict als standaardwaarde wordt dus gedeeld door elke aanroep die er niet zelf een meegeeft." },
      {
        t: "code",
        id: "ex-default",
        code: C`def log(message, history=[]):
    history.append(message)
    return history

print(log("start"))
print(log("stop"))      # the same list as in the first call!

def log_fixed(message, history=None):
    if history is None:
        history = []    # a new list on every call
    history.append(message)
    return history

print(log_fixed("start"))
print(log_fixed("stop"))`,
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Wat klopt er na `a = [1, 2]` en `b = a[:]`?",
            options: ["`a == b` en `a is b`", "`a == b` maar niet `a is b`", "`a is b` maar niet `a == b`", "geen van beide"],
            answer: 1,
            tag: "shallow-copy",
            explain: "Slicen maakt een nieuwe lijst met dezelfde waarden: gelijk, maar een ander object.",
          },
          {
            q: "Welke van deze kan veranderen nadat hij is gemaakt?",
            options: ["een string", "een tuple", "a `frozenset`", "a `bytearray`"],
            answer: 3,
            tag: "immutable",
            explain: "`bytearray` is de veranderlijke versie van `bytes`. De andere zijn onveranderlijk.",
          },
          {
            q: "Waarom is `def f(items=[])` een probleem?",
            options: [
              "een standaardwaarde kan geen lijst zijn",
              "elke aanroep die geen `items` meegeeft, gebruikt dezelfde lijst",
              "de lijst wordt na elke aanroep leeggemaakt",
              "het maakt de functie trager",
            ],
            answer: 1,
            tag: "mutable-default",
            explain: "De standaardlijst wordt één keer gemaakt, als de `def` wordt uitgevoerd, en daarna hergebruikt. Gebruik `None` als standaardwaarde en maak de lijst binnen de functie.",
          },
          {
            q: "Wat is de goede manier om te testen of `x` nog geen waarde heeft?",
            options: ["`if x == None:`", "`if x is None:`", "`if x = None:`", "`if not x:`"],
            answer: 1,
            tag: "is-eq",
            explain: "`None` is één enkel object, dus test je zijn identiteit. `if not x` is ook waar voor `0`, `''` en `[]`, en dat kunnen echte waarden zijn.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "merge",
        title: "Instellingen samenvoegen zonder bijwerkingen",
        task: [
          "Schrijf `merge_settings(defaults, overrides)` die een **nieuwe** dict teruggeeft met alle sleutels van `defaults`, vervangen of aangevuld door die in `overrides`.",
          "Waarden die in allebei een dict zijn, worden één niveau diep samengevoegd: `{'colors': {'bg': 'black', 'fg': 'white'}}` samengevoegd met `{'colors': {'fg': 'green'}}` geeft `{'colors': {'bg': 'black', 'fg': 'green'}}`. Geen van beide argumenten mag veranderen, ook de binnenste dicts niet.",
        ],
        starter: C`def merge_settings(defaults, overrides):
    ...`,
        tests: C`defaults = {"size": 12, "colors": {"bg": "black", "fg": "white"}}
overrides = {"colors": {"fg": "green"}, "bold": True}
merged = merge_settings(defaults, overrides)
assert merged == {"size": 12, "colors": {"bg": "black", "fg": "green"}, "bold": True}, merged
assert defaults == {"size": 12, "colors": {"bg": "black", "fg": "white"}}, "defaults changed"
assert overrides == {"colors": {"fg": "green"}, "bold": True}, "overrides changed"
merged["colors"]["bg"] = "red"
assert defaults["colors"]["bg"] == "black", "merged shares an inner dict with defaults"
print("All tests passed.")`,
        hints: [
          "Begin met een kopie van `defaults`. Welke soort kopie houdt de binnenste dicts gescheiden?",
          "Loop over `overrides.items()`. Als beide waarden dicts zijn, maak dan een nieuwe dict: `{**old, **new}` voegt twee dicts samen tot een nieuwe.",
        ],
        solution: C`import copy

def merge_settings(defaults, overrides):
    result = copy.deepcopy(defaults)
    for key, value in overrides.items():
        if isinstance(value, dict) and isinstance(result.get(key), dict):
            result[key] = {**result[key], **copy.deepcopy(value)}
        else:
            result[key] = copy.deepcopy(value)
    return result`,
        ideas: ["Laat het samenvoegen op elke diepte werken met recursie.", "Voeg een argument `inplace=False` toe; met `True` verander je `defaults` zelf en geef je die terug."],
      },
      {
        t: "exercise",
        id: "history",
        title: "Een functie met geheugen, goed gedaan",
        task: "Deze functie moet de woorden verzamelen die hij krijgt, maar elke aanroep zonder lijst houdt de woorden van eerdere aanroepen. Verbeter hem zodat elke aanroep zonder `seen` met een nieuwe lijst begint, terwijl het meegeven van een lijst nog steeds aan die lijst toevoegt.",
        starter: C`def collect(word, seen=[]):
    seen.append(word.lower())
    return seen`,
        tests: C`assert collect("Hi") == ["hi"]
assert collect("There") == ["there"], "the default list is shared between calls"
mine = ["a"]
assert collect("B", mine) is mine and mine == ["a", "b"]
print("All tests passed.")`,
        hints: ["Gebruik `None` als standaardwaarde, en test erop met `is None` in de functie."],
        solution: C`def collect(word, seen=None):
    if seen is None:
        seen = []
    seen.append(word.lower())
    return seen`,
      },
      {
        t: "links",
        items: [
          ["Data model: objects, values and types", "https://docs.python.org/3/reference/datamodel.html#objects-values-and-types", "Python-documentatie (Engels)"],
          ["copy: shallow and deep copy operations", "https://docs.python.org/3/library/copy.html", "Python-documentatie (Engels)"],
          ["Facts and myths about Python names and values", "https://nedbatchelder.com/text/names.html", "Ned Batchelder (Engels)"],
        ],
      },
    ],
  });

  /* ================================================================ 2. collections and unpacking */
  Course.lessons.push({
    id: "collections",
    part: "data",
    title: "Verzamelingen en uitpakken",
    summary: "Uitpakken, slicen, dict- en set-comprehensions, en de module `collections`.",
    intro: "Python-code leest prettig als je de juiste verzameling gebruikt en de taal de boekhouding laat doen: uitpakken in plaats van indexen, comprehensions in plaats van loops die een lijst vullen, een `Counter` in plaats van een telwoordenboek.",
    goals: [
      "reeksen uitpakken, ook met een naam met een sterretje",
      "slices gebruiken met stappen en negatieve indexen",
      "dict- en set-comprehensions schrijven",
      "`Counter`, `defaultdict`, `deque` of `namedtuple` kiezen voor een klus",
      "de walrus-operator `:=` gebruiken waar hij code duidelijker maakt",
    ],
    ideas: [
      "Lees een tekst en print de 5 vaakste woorden met `Counter.most_common`, zonder op hoofdletters en leestekens te letten.",
      "Groepeer een lijst namen op hun eerste letter met een `defaultdict(list)`, en print de groepen gesorteerd.",
      "Bewaar de laatste 5 commando's die een gebruiker typte met een `deque(maxlen=5)` en print ze na elke invoer.",
      "Schrijf `invert(d)` die `{'a': 1, 'b': 1, 'c': 2}` omzet in `{1: ['a', 'b'], 2: ['c']}`.",
    ],
    blocks: [
      { t: "h", id: "unpacking", text: "Uitpakken" },
      { t: "p", text: "Elke iterable kan worden **uitgepakt** in namen, zolang het aantal namen klopt. Een naam met een `*` verzamelt wat er overblijft, als lijst." },
      {
        t: "code",
        id: "ex-unpack",
        code: C`point = (3, 4)
x, y = point
print(x, y)

x, y = y, x            # swap without a temporary variable
print(x, y)

first, *middle, last = [1, 2, 3, 4, 5]
print(first, middle, last)

for name, (score, rank) in [("ada", (91, 1)), ("bob", (78, 2))]:
    print(f"{rank}. {name}: {score}")`,
      },
      {
        t: "predict",
        id: "pr-star",
        code: C`head, *tail = "ab"
print(head, tail)
a, *b, c = (1, 2)
print(a, b, c)`,
        tag: "star-unpack",
        explain: "Een naam met een sterretje krijgt altijd een **lijst**: `['b']` uit de string, en een lege lijst `[]` als er niets overblijft.",
      },
      { t: "p", text: "`*` en `**` spreiden waarden ook uit: `[*a, *b]` voegt iterables samen tot een lijst, `{**d1, **d2}` voegt dicts samen (latere sleutels winnen), en `print(*items)` geeft de items als losse argumenten mee." },
      { t: "h", id: "slicing", text: "Slicen" },
      {
        t: "code",
        id: "ex-slice",
        code: C`letters = "abcdefgh"
print(letters[2:5], letters[:3], letters[-3:])
print(letters[::2], letters[1::2])
print(letters[::-1])

middle = slice(2, 6)    # a slice can be stored and reused
print(letters[middle])

nums = [0, 1, 2, 3, 4, 5]
nums[1:3] = ["a", "b", "c"]   # slice assignment can change the length
print(nums)`,
        after: "`start:stop:step`, waarbij `stop` er niet bij hoort. Een negatieve stap loopt achteruit; `[::-1]` is de omgekeerde kopie.",
      },
      {
        t: "predict",
        id: "pr-slice",
        code: C`n = list(range(10))
print(n[-4:-1], n[8:2:-2])`,
        explain: "`-4:-1` is index 6 tot (niet met) 9. `8:2:-2` begint bij 8 en loopt in stappen van 2 terug zolang het boven 2 blijft: 8, 6, 4.",
      },
      { t: "h", id: "comprehensions", text: "Dict- en set-comprehensions" },
      {
        t: "code",
        id: "ex-comp",
        code: C`words = ["apple", "bob", "kayak", "tree", "bob"]

lengths = {w: len(w) for w in words}
print(lengths)

palindromes = {w for w in words if w == w[::-1]}
print(sorted(palindromes))

matrix = [[1, 2, 3], [4, 5, 6]]
flat = [x for row in matrix for x in row]          # loops in the same order as nested for loops
print(flat)
transposed = [[row[i] for row in matrix] for i in range(3)]
print(transposed)`,
      },
      { t: "h", id: "dicts", text: "Dictionaries, meer dan je denkt" },
      {
        t: "code",
        id: "ex-dict",
        code: C`stock = {"apples": 3}
print(stock.get("pears", 0))         # no KeyError: a default
stock.setdefault("pears", 0)         # add only if missing
stock["apples"] += 2

stock["kiwis"] = 4
del stock["pears"]
stock["pears"] = 1                   # added again: now at the end
print(stock)
print(list(stock), list(stock.values()))

merged = stock | {"apples": 0}       # Python 3.9+: a new merged dict
print(merged)`,
        after: "Dicts onthouden in welke volgorde sleutels voor het eerst zijn toegevoegd. Een waarde veranderen houdt de plek; een sleutel verwijderen en opnieuw toevoegen zet hem achteraan.",
      },
      {
        t: "predict",
        id: "pr-dict",
        code: C`d = {"b": 1, "a": 2}
d["c"] = 3
d["b"] = 10
d.pop("a")
d["a"] = 4
print(d)`,
        tag: "dict-order",
        options: ["{'a': 4, 'b': 10, 'c': 3}", "{'b': 10, 'c': 3, 'a': 4}", "{'b': 10, 'a': 4, 'c': 3}", "{'c': 3, 'b': 10, 'a': 4}"],
        explain: "`b` veranderen houdt hem vooraan. `a` werd verwijderd en opnieuw toegevoegd, dus die komt als laatste.",
      },
      { t: "h", id: "module", text: "De module collections" },
      {
        t: "code",
        id: "ex-collections",
        code: C`from collections import Counter, defaultdict, deque, namedtuple

votes = Counter("abacabad")
print(votes.most_common(2))

by_length = defaultdict(list)        # a missing key gets a new empty list
for word in ["hi", "yo", "hey", "hello"]:
    by_length[len(word)].append(word)
print(dict(by_length))

recent = deque(maxlen=3)             # fast at both ends; drops the oldest when full
for page in ["home", "news", "about", "contact"]:
    recent.append(page)
print(recent)

Point = namedtuple("Point", "x y")
p = Point(2, 5)
print(p.x + p.y, p)`,
      },
      {
        t: "note",
        kind: "deeper",
        title: "De walrus-operator",
        text: [
          "`:=` kent toe **en** geeft de waarde, dus je kunt hem in een voorwaarde gebruiken. Hij komt het best tot zijn recht in loops die lezen tot er iets op is:",
          "`while (line := file.readline()):` leest een regel, bewaart die in `line`, en stopt bij de lege string aan het eind. In een comprehension: `[y for x in data if (y := clean(x))]` roept `clean` maar één keer per item aan. Gebruik hem niet alleen om een regel te besparen: gewone toekenningen zijn makkelijker te lezen.",
        ],
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Wat is `middle` na `first, *middle, last = [1, 2]`?",
            options: ["`None`", "`[]`", "`()`", "een fout"],
            answer: 1,
            tag: "star-unpack",
            explain: "Er blijft niets over tussen first en last, en een naam met een sterretje krijgt altijd een lijst: de lege lijst.",
          },
          {
            q: "Je telt hoe vaak elk woord voorkomt. Wat past het best?",
            options: ["een `list` van tuples", "a `deque`", "a `Counter`", "a `namedtuple`"],
            answer: 2,
            explain: "`Counter` is een dict die gemaakt is om te tellen: ontbrekende sleutels tellen als 0, en `most_common` sorteert voor je.",
          },
          {
            q: "Wat doet `{**a, **b}` als beide dicts de sleutel `'x'` hebben?",
            options: ["geeft een `KeyError`", "houdt de waarde van `a`", "houdt de waarde van `b`", "maakt een lijst van beide waarden"],
            answer: 2,
            explain: "Latere sleutels overschrijven eerdere, dus `b` wint. `a | b` doet hetzelfde.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "wordstats",
        title: "Woordstatistiek",
        task: "Schrijf `word_stats(text)` die een dict teruggeeft met drie sleutels: `'count'` (het aantal woorden), `'unique'` (het aantal verschillende woorden, zonder op hoofdletters te letten) en `'top'` (een lijst van de 2 vaakste woorden in kleine letters, het vaakste eerst; bij een gelijkspel het woord dat het eerst voorkwam). Woorden worden gescheiden door spaties.",
        tests: C`stats = word_stats("the cat and the hat and THE bat")
assert stats["count"] == 8, stats
assert stats["unique"] == 5, stats
assert stats["top"] == ["the", "and"], stats
assert word_stats("one")["top"] == ["one"]
print("All tests passed.")`,
        hints: ["`text.lower().split()` geeft de woorden.", "`Counter(words).most_common(2)` geeft paren `(word, count)`; bij een gelijkspel blijft de volgorde waarin de woorden voor het eerst voorkwamen."],
        solution: C`from collections import Counter

def word_stats(text):
    words = text.lower().split()
    counts = Counter(words)
    return {
        "count": len(words),
        "unique": len(counts),
        "top": [word for word, n in counts.most_common(2)],
    }`,
      },
      {
        t: "exercise",
        id: "group",
        title: "Groeperen op een sleutel",
        task: [
          "Schrijf `group_by(items, key)` die een dict teruggeeft die `key(item)` koppelt aan een lijst van de items met die sleutel, in hun oorspronkelijke volgorde.",
          "`group_by(['apple', 'avocado', 'banana'], lambda w: w[0])` geeft `{'a': ['apple', 'avocado'], 'b': ['banana']}`. Geef een gewone `dict` terug.",
        ],
        tests: C`assert group_by(["apple", "avocado", "banana"], lambda w: w[0]) == {"a": ["apple", "avocado"], "b": ["banana"]}
assert group_by([1, 2, 3, 4, 5], lambda n: n % 2 == 0) == {False: [1, 3, 5], True: [2, 4]}
assert group_by([], len) == {}
assert type(group_by([1], str)) is dict
print("All tests passed.")`,
        hints: ["Met een `defaultdict(list)` kun je `groups[k].append(item)` schrijven zonder te controleren of `k` er al is.", "Maak er aan het eind een gewone dict van met `dict(groups)`."],
        solution: C`from collections import defaultdict

def group_by(items, key):
    groups = defaultdict(list)
    for item in items:
        groups[key(item)].append(item)
    return dict(groups)`,
      },
      {
        t: "links",
        items: [
          ["collections: container datatypes", "https://docs.python.org/3/library/collections.html", "Python-documentatie (Engels)"],
          ["Unpacking (PEP 3132 and PEP 448)", "https://peps.python.org/pep-0448/", "Python Enhancement Proposal (Engels)"],
        ],
      },
    ],
  });

  /* ================================================================ 3. iterators */
  Course.lessons.push({
    id: "iterators",
    part: "iter",
    title: "Iterables en iterators",
    summary: "Wat een `for`-loop echt doet: `iter()`, `next()` en `StopIteration`.",
    intro: "Een `for`-loop werkt op lijsten, strings, dicts, bestanden, `range`, `zip` en je eigen objecten. Ze volgen allemaal één klein protocol: **iterables** geven **iterators**, en iterators geven één waarde tegelijk [@pystdtypes; @pyglossary].",
    goals: [
      "het verschil tussen een iterable en een iterator uitleggen",
      "uitschrijven wat een `for`-loop doet met `iter()` en `next()`",
      "voorspellen wanneer een iterator op is",
      "een klasse schrijven waar je overheen kunt itereren",
    ],
    ideas: [
      "Schrijf een klasse `Countdown(n)` waar je **meer dan eens** overheen kunt loopen (een iterable die elke keer een nieuwe iterator maakt).",
      "Schrijf `chunks(iterable, size)` die lijsten van `size` items geeft, met alleen `iter()` en `next()` (geen slices), zodat hij ook werkt op bestanden en generators.",
      "Gebruik `iter(callable, sentinel)` om getallen te lezen met `input()` tot de gebruiker `stop` typt.",
    ],
    blocks: [
      { t: "h", id: "protocol", text: "Het iteratorprotocol" },
      {
        t: "list",
        items: [
          "Een **iterable** is een object waaraan je een iterator kunt vragen: `iter(x)` werkt (het roept `x.__iter__()` aan). Lijsten, tuples, strings, dicts, sets, bestanden en `range` zijn iterable.",
          "Een **iterator** is een object dat de volgende waarde geeft met `next(it)` (dat `it.__next__()` aanroept), en `StopIteration` geeft als er geen meer zijn [@pystdtypes]. Een iterator is ook iterable: `iter(it)` geeft `it` zelf terug.",
        ],
      },
      {
        t: "code",
        id: "ex-next",
        code: C`colors = ["red", "green"]
it = iter(colors)
print(next(it))
print(next(it))
print(next(it, "done"))   # a default instead of StopIteration
print(next(it))`,
        after: "Zonder standaardwaarde geeft `next()` op een lege iterator `StopIteration`.",
      },
      { t: "p", text: "Meer doet een `for`-loop niet. Deze loop en de `while`-versie hieronder werken hetzelfde:" },
      {
        t: "code",
        id: "ex-for",
        code: C`for color in ["red", "green"]:
    print(color)

it = iter(["red", "green"])
while True:
    try:
        color = next(it)
    except StopIteration:
        break
    print(color)`,
      },
      {
        t: "predict",
        id: "pr-list-next",
        code: C`numbers = [1, 2, 3]
print(next(numbers))`,
        options: ["1", "[1, 2, 3]", "TypeError: 'list' object is not an iterator", "StopIteration"],
        tag: "iterable-iterator",
        explain: "Een lijst is iterable, geen iterator: hij heeft geen `__next__`. `next(iter(numbers))` zou `1` geven.",
      },
      { t: "h", id: "exhausted", text: "Iterators raken op" },
      { t: "p", text: "Een lijst maakt voor elke loop een **nieuwe** iterator, dus je kunt er zo vaak overheen loopen als je wilt. Een iterator onthoudt waar hij is, en als hij aan het eind is, blijft hij daar. Generators, `map`, `filter`, `zip`, `enumerate`, `reversed` en open bestanden zijn allemaal iterators." },
      {
        t: "code",
        id: "ex-exhaust",
        code: C`squares = map(lambda n: n * n, [1, 2, 3])
print(list(squares))
print(list(squares))     # already used up

pairs = zip("ab", [1, 2])
print(dict(pairs), dict(pairs))`,
      },
      {
        t: "predict",
        id: "pr-in",
        code: C`evens = (n for n in range(10) if n % 2 == 0)
print(4 in evens)
print(list(evens))`,
        tag: "exhausted",
        explain: "`in` neemt waarden uit de iterator tot hij 4 vindt: 0, 2 en 4 zijn verbruikt. De lijst krijgt alleen wat over is: `[6, 8]`.",
      },
      {
        t: "bug",
        id: "bug-twice",
        task: "Dit zou de hoogste en de laagste temperatuur moeten printen, maar het crasht op de tweede regel met `ValueError: min() iterable argument is empty`. Welke regel veroorzaakt dat?",
        code: C`readings = ["21.5", "19.0", "23.25"]
temps = map(float, readings)
print("max:", max(temps))
print("min:", min(temps))`,
        line: 2,
        tag: "exhausted",
        explain: "`map` geeft een iterator terug. `max` maakt hem op, dus `min` krijgt niets. Maak één keer een lijst: `temps = list(map(float, readings))` (of `[float(r) for r in readings]`).",
        fixed: C`temps = [float(r) for r in readings]`,
      },
      { t: "h", id: "own", text: "Je eigen iterable maken" },
      { t: "p", text: "Geef een klasse `__iter__` en hij werkt in `for`, `list()`, `in`, `sum()`, uitpakken en al het andere. Het netste ontwerp: de `__iter__` van de iterable geeft elke keer een **nieuwe** iterator terug, zodat je er opnieuw overheen kunt loopen (zoals bij een lijst)." },
      {
        t: "code",
        id: "ex-class",
        code: C`class Countdown:
    """Iterable: every loop gets its own iterator."""
    def __init__(self, start):
        self.start = start

    def __iter__(self):
        return CountdownIterator(self.start)


class CountdownIterator:
    def __init__(self, current):
        self.current = current

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        self.current -= 1
        return self.current + 1


c = Countdown(3)
print(list(c), list(c))
print(sum(c), 2 in c)`,
        after: "In de volgende les zie je dat een generatorfunctie de hele iteratorklasse voor je schrijft: `__iter__` kan gewoon een generator zijn.",
      },
      {
        t: "note",
        kind: "deeper",
        title: "iter() met een sentinel",
        text: "`iter(func, sentinel)` roept `func()` steeds opnieuw aan en stopt als die `sentinel` teruggeeft [@pyfunctions]. Zo leest `for block in iter(lambda: f.read(1024), b''):` een binair bestand in blokken van 1024 bytes tot het eind.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Welke van deze is een iterator (en niet alleen iterable)?",
            options: ["`[1, 2, 3]`", "`range(3)`", "`'abc'`", "`enumerate('abc')`"],
            answer: 3,
            tag: "iterable-iterator",
            explain: "`enumerate` geeft een iterator terug. Een lijst, een range en een string zijn iterables: elke aanroep van `iter()` geeft een nieuwe iterator.",
          },
          {
            q: "Wat moet `__next__` doen als er geen waarden meer over zijn?",
            options: ["`None` teruggeven", "`False` teruggeven", "`StopIteration` geven", "opnieuw beginnen bij de eerste waarde"],
            answer: 2,
            explain: "`StopIteration` is het signaal dat een `for`-loop opvangt om de loop te beëindigen.",
          },
          {
            q: "`it = iter([1, 2, 3])`; `for x in it: break`. Wat is `list(it)` nu?",
            options: ["`[1, 2, 3]`", "`[2, 3]`", "`[3]`", "`[]`"],
            answer: 1,
            tag: "exhausted",
            explain: "De loop nam `1` uit de iterator vóór de `break`. De iterator onthoudt dat, dus `[2, 3]` blijft over.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "cycle",
        title: "Een klasse die herhaalt",
        task: "Schrijf een klasse `Repeat(items, times)` die iterable is en de items van de lijst `items` steeds opnieuw geeft, in totaal `times` rondes. `list(Repeat(['a', 'b'], 2))` geeft `['a', 'b', 'a', 'b']`. Twee keer over hetzelfde `Repeat`-object loopen moet twee keer dezelfde waarden geven. Bouw niet de hele lijst in het geheugen op: geef één waarde tegelijk.",
        starter: C`class Repeat:
    def __init__(self, items, times):
        ...

    def __iter__(self):
        ...`,
        tests: C`r = Repeat(["a", "b"], 2)
assert list(r) == ["a", "b", "a", "b"]
assert list(r) == ["a", "b", "a", "b"], "the second loop gives something else"
assert list(Repeat([1], 0)) == []
it = iter(Repeat([1, 2], 1))
assert next(it) == 1 and next(it) == 2
try:
    next(it)
    raise AssertionError("no StopIteration at the end")
except StopIteration:
    pass
print("All tests passed.")`,
        hints: [
          "`__iter__` moet elke keer een nieuwe iterator teruggeven. Je kunt een tweede klasse met `__next__` schrijven, die een rondenummer en een positie bijhoudt.",
          "Korter: maak van `__iter__` een generator met twee geneste loops en `yield` (les 4).",
        ],
        solution: C`class RepeatIterator:
    def __init__(self, items, times):
        self.items = items
        self.times = times
        self.round = 0
        self.index = 0

    def __iter__(self):
        return self

    def __next__(self):
        if not self.items or self.round >= self.times:
            raise StopIteration
        value = self.items[self.index]
        self.index += 1
        if self.index == len(self.items):
            self.index = 0
            self.round += 1
        return value


class Repeat:
    def __init__(self, items, times):
        self.items = items
        self.times = times

    def __iter__(self):
        return RepeatIterator(self.items, self.times)`,
      },
      {
        t: "exercise",
        id: "pairwise",
        title: "Buren",
        task: "Schrijf `neighbours(iterable)` die een lijst geeft van paren naast elkaar staande waarden: `neighbours([1, 2, 3])` geeft `[(1, 2), (2, 3)]`. Hij moet ook werken op een iterator die maar één keer gelezen kan worden (zoals een generator), dus gebruik geen indexen of `len`.",
        tests: C`assert neighbours([1, 2, 3]) == [(1, 2), (2, 3)]
assert neighbours(x for x in "abc") == [("a", "b"), ("b", "c")]
assert neighbours([1]) == []
assert neighbours([]) == []
print("All tests passed.")`,
        hints: ["Haal een iterator op met `iter()`, neem de eerste waarde met `next(it, None)`, en loop dan over de rest van de iterator.", "Of: `zip(a, b)` met twee iterators, waarbij `b` één stap voorloopt (kijk naar `itertools.tee`)."],
        solution: C`def neighbours(iterable):
    it = iter(iterable)
    pairs = []
    try:
        previous = next(it)
    except StopIteration:
        return pairs
    for current in it:
        pairs.append((previous, current))
        previous = current
    return pairs`,
        ideas: ["`itertools.pairwise` (Python 3.10+) doet dit al: vergelijk je uitvoer ermee."],
      },
      {
        t: "links",
        items: [
          ["Iterator types", "https://docs.python.org/3/library/stdtypes.html#iterator-types", "Python-documentatie (Engels)"],
          ["Glossary: iterable and iterator", "https://docs.python.org/3/glossary.html#term-iterator", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });
})();
