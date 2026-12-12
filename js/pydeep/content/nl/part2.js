/* Dutch version of ../part2.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/*
 * part2.js: lessons 4–6 of "Python in depth": generators, itertools and functional tools,
 * functions in depth. The format is explained at the top of part1.js.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = String.raw;

  /* ================================================================ 4. generators */
  Course.lessons.push({
    id: "generators",
    part: "iter",
    title: "Generators",
    summary: "`yield`, luie waarden, generator expressions, pijplijnen en `yield from`.",
    intro: "Een **generatorfunctie** is de makkelijkste manier om een iterator te maken: schrijf een gewone functie, en gebruik `yield` waar je een waarde wilt afgeven [@pep255]. Python onthoudt waar de functie was, en gaat daar verder als de volgende waarde wordt gevraagd.",
    goals: [
      "een generatorfunctie schrijven met `yield`",
      "uitleggen wanneer de body van een generator wordt uitgevoerd (luie evaluatie)",
      "generator expressions gebruiken in plaats van lijsten als je maar één keer loopt",
      "generators aan elkaar rijgen tot een pijplijn die data item voor item verwerkt",
      "doorgeven aan een andere generator met `yield from`",
    ],
    ideas: [
      "Schrijf een generator `fibonacci()` die nooit stopt, en print de eerste 15 getallen met `itertools.islice`.",
      "Schrijf een pijplijn van generators die een (groot) logbestand regel voor regel leest, alleen regels met `ERROR` houdt, en van elke regel het tijdstip yieldt. Maak een testbestand van 100 000 regels en controleer dat het geheugengebruik laag blijft.",
      "Schrijf `flatten(nested)` die alle getallen yieldt uit een lijst die op elke diepte lijsten kan bevatten, met `yield from` en recursie.",
    ],
    blocks: [
      { t: "h", id: "yield", text: "yield" },
      {
        t: "code",
        id: "ex-gen",
        code: C`def countdown(n):
    print("starting")
    while n > 0:
        yield n
        n -= 1
    print("done")

gen = countdown(3)
print(type(gen))
print(next(gen))
print(next(gen))
print(list(gen))`,
        after: "`countdown(3)` aanroepen printte niets: het maakte alleen een generator-object. De eerste `next` voerde de body uit tot de eerste `yield`. `list` vroeg om de rest, en toen de functie klaar was, gaf de generator voor ons `StopIteration`.",
      },
      {
        t: "predict",
        id: "pr-lazy",
        code: C`def greet():
    print("A")
    yield 1
    print("B")
    yield 2

g = greet()
print("C")
for x in g:
    print(x)`,
        tag: "lazy",
        explain: "`greet()` aanroepen voert niets uit, dus `C` komt eerst. Daarna voert de loop de body stukje voor stukje uit: `A`, dan wordt 1 geyield en geprint, dan `B`, en 2.",
      },
      { t: "p", text: "Een generator is een iterator, dus hij raakt op net als een iterator (les 3). De grote winst: waarden worden gemaakt **op het moment dat ze nodig zijn**. Een generator over een miljard getallen neemt niet meer geheugen in dan een over tien." },
      {
        t: "code",
        id: "ex-memory",
        code: C`import sys

squares_list = [n * n for n in range(1_000_000)]
squares_gen = (n * n for n in range(1_000_000))     # a generator expression: ( ) instead of [ ]
print(sys.getsizeof(squares_list) > 1_000_000, sys.getsizeof(squares_gen) < 1_000)
print(sum(n * n for n in range(1_000_000)))          # the brackets of the call are enough`,
      },
      { t: "h", id: "infinite", text: "Eindeloze generators" },
      { t: "p", text: "Omdat er niets gebeurt tot er een waarde wordt gevraagd, kan een generator eeuwig doorgaan. De code die hem gebruikt, bepaalt wanneer hij stopt." },
      {
        t: "code",
        id: "ex-infinite",
        code: C`from itertools import islice

def ids(prefix):
    number = 1
    while True:
        yield f"{prefix}-{number:03}"
        number += 1

make_id = ids("order")
print(next(make_id), next(make_id))
print(list(islice(make_id, 3)))`,
      },
      { t: "h", id: "pipelines", text: "Pijplijnen" },
      { t: "p", text: "Generators die een iterable krijgen en iets anders yielden, kun je aan elkaar rijgen zoals de pipes van een shell. Elk item gaat door de hele keten voordat het volgende wordt gelezen, dus zelfs een enorm bestand wordt regel voor regel verwerkt." },
      {
        t: "code",
        id: "ex-pipeline",
        code: C`lines = ["# config", "width = 80", "", "height=24", "  # comment", "title = My app "]

def stripped(lines):
    for line in lines:
        yield line.strip()

def meaningful(lines):
    for line in lines:
        if line and not line.startswith("#"):
            yield line

def pairs(lines):
    for line in lines:
        key, value = line.split("=", 1)
        yield key.strip(), value.strip()

settings = dict(pairs(meaningful(stripped(lines))))
print(settings)`,
      },
      {
        t: "order",
        id: "order-evens",
        task: "Zet de regels op volgorde: een generator die de even getallen onder `limit` yieldt, en een loop die die onder 7 print.",
        code: C`def evens(limit):
    n = 0
    while n < limit:
        yield n
        n += 2
for number in evens(7):
    print(number)`,
        explain: "`n` moet vóór de loop op 0 beginnen, `yield n` komt vóór `n += 2` zodat 0 de eerste waarde is, en de `for`-loop staat buiten de functie.",
      },
      { t: "h", id: "yieldfrom", text: "yield from en return" },
      {
        t: "code",
        id: "ex-yieldfrom",
        code: C`def walk(tree):
    """Yield every leaf of nested lists, depth first."""
    for item in tree:
        if isinstance(item, list):
            yield from walk(item)      # hand out everything the inner generator yields
        else:
            yield item

print(list(walk([1, [2, [3, 4]], [], 5])))`,
        after: "`yield from it` is kort voor `for x in it: yield x` (en het geeft ook `send` en `throw` door).",
      },
      {
        t: "note",
        kind: "deeper",
        title: "Generators die waarden ontvangen",
        text: [
          "`value = yield x` geeft `x` af én ontvangt een waarde: `gen.send(v)` laat de generator verdergaan en maakt `v` het resultaat van die `yield` [@pep342]. Een `return value` in een generator beëindigt hem; de waarde reist mee in de `StopIteration`, en `result = yield from gen` vangt hem op.",
          "Zo werkten coroutines vóór `async`/`await` (les 15). In gewone code heb je `send` zelden nodig, maar het verklaart waarom `async`-code er zo op lijkt.",
        ],
      },
      {
        t: "bug",
        id: "bug-return",
        task: "`read_numbers` moet elk getal uit de lijst strings yielden en woorden overslaan. Hij yieldt alleen het eerste getal. Welke regel is fout?",
        code: C`def read_numbers(words):
    for word in words:
        if word.isdigit():
            return int(word)

print(list(read_numbers(["3", "x", "7"])))`,
        line: 4,
        explain: "Er staat geen `yield` in de functie, dus het is geen generator: hij geeft het eerste getal terug, en `list(3)` mislukt. Met `yield int(word)` geeft hij `[3, 7]`.",
        fixed: C`            yield int(word)`,
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Wat geeft het aanroepen van een generatorfunctie terug?",
            options: ["de eerste geyielde waarde", "een lijst van alle geyielde waarden", "een generator-object, zonder de body uit te voeren", "`None`"],
            answer: 2,
            tag: "lazy",
            explain: "De body begint te lopen bij de eerste `next()` (of de eerste ronde van een loop).",
          },
          {
            q: "Wat is de beste keuze om de kwadraten van de getallen in een enorm bestand op te tellen?",
            options: ["`sum([int(l) ** 2 for l in f])`", "`sum(int(l) ** 2 for l in f)`", "`sum(list(map(int, f)))`", "eerst het bestand lezen met `f.readlines()`"],
            answer: 1,
            explain: "Een generator expression verwerkt één regel tegelijk; de versies met een lijst houden eerst alles in het geheugen.",
          },
          {
            q: "`g = (x for x in range(3))`. Wat geeft `list(g) + list(g)`?",
            options: ["`[0, 1, 2, 0, 1, 2]`", "`[0, 1, 2]`", "`[]`", "een fout"],
            answer: 1,
            tag: "exhausted",
            explain: "De eerste `list` maakt de generator op; de tweede krijgt niets. `[0, 1, 2] + []` is `[0, 1, 2]`.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "running",
        title: "Lopend gemiddelde",
        task: "Schrijf een generator `running_average(numbers)` die na elk getal het gemiddelde van alle getallen tot dan toe yieldt. `list(running_average([2, 4, 9]))` geeft `[2.0, 3.0, 5.0]`. Hij moet ook op een eindeloze iterator werken, dus maak geen lijst van de invoer.",
        tests: C`assert list(running_average([2, 4, 9])) == [2.0, 3.0, 5.0]
assert list(running_average([])) == []
import itertools, types
assert isinstance(running_average([1]), types.GeneratorType), "use yield"
first = list(itertools.islice(running_average(itertools.count(1)), 4))
assert first == [1.0, 1.5, 2.0, 2.5], first
print("All tests passed.")`,
        hints: ["Houd in de functie een lopende `total` en `count` bij.", "Werk ze bij, en doe dan `yield total / count`."],
        solution: C`def running_average(numbers):
    total = 0
    count = 0
    for n in numbers:
        total += n
        count += 1
        yield total / count`,
      },
      {
        t: "exercise",
        id: "batches",
        title: "Groepjes",
        task: "Schrijf een generator `batched_lists(iterable, size)` die lijsten van hoogstens `size` items yieldt: `list(batched_lists(range(7), 3))` geeft `[[0, 1, 2], [3, 4, 5], [6]]`. Hij mag de invoer maar zo ver lezen als nodig (die kan eindeloos zijn).",
        tests: C`assert list(batched_lists(range(7), 3)) == [[0, 1, 2], [3, 4, 5], [6]]
assert list(batched_lists([], 2)) == []
assert list(batched_lists("abcd", 2)) == [["a", "b"], ["c", "d"]]
import itertools
gen = batched_lists(itertools.count(), 2)
assert next(gen) == [0, 1] and next(gen) == [2, 3]
print("All tests passed.")`,
        hints: ["Verzamel items in een lijst; als die `size` items heeft, yield hem en begin een nieuwe lijst.", "Vergeet na de loop het laatste, kortere groepje niet (alleen als het niet leeg is)."],
        solution: C`def batched_lists(iterable, size):
    batch = []
    for item in iterable:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch`,
        ideas: ["Python 3.12 heeft `itertools.batched` erbij gekregen, die tuples yieldt. Vergelijk hem met die van jou."],
      },
      {
        t: "links",
        items: [
          ["Generators (functional programming HOWTO)", "https://docs.python.org/3/howto/functional.html#generators", "Python-documentatie (Engels)"],
          ["Generator Tricks for Systems Programmers", "https://www.dabeaz.com/generators/", "David Beazley (Engels)"],
        ],
      },
    ],
  });

  /* ================================================================ 5. itertools */
  Course.lessons.push({
    id: "itertools",
    part: "iter",
    title: "itertools en functionele gereedschappen",
    summary: "`map`, `filter`, `sorted` met een key, `zip`, en de gereedschapskist van `itertools` en `functools`.",
    intro: "Python komt met een kist kleine, snelle gereedschappen die op elke iterable werken. Als je ze kent, hoef je geen loops te schrijven die al bestaan, en ze combineren goed met de generators van de vorige les.",
    goals: [
      "sorteren en kiezen met een `key`-functie",
      "`zip`, `enumerate`, `any` en `all` vlot gebruiken",
      "`islice`, `chain`, `count`, `accumulate`, `product` en `combinations` gebruiken",
      "data groeperen met `groupby` (en weten waarom je eerst sorteert)",
      "een reeks samenvouwen met `functools.reduce`",
    ],
    ideas: [
      "Print alle manieren om 3 toppings uit 6 te kiezen met `combinations`, en hoeveel het er zijn.",
      "Lees een lijst paren (datum, bedrag) en print een lopend saldo met `accumulate`.",
      "Groepeer leerlingen op cijfer met `groupby` en print elk cijfer met de leerlingen op naam gesorteerd.",
      "Vind alle paren getallen in een lijst die samen een doelgetal zijn, met `combinations`.",
    ],
    blocks: [
      { t: "h", id: "key", text: "Functies als argument: key, map en filter" },
      {
        t: "code",
        id: "ex-key",
        code: C`people = [("ada", 36), ("linus", 28), ("grace", 45), ("bob", 28)]

print(sorted(people, key=lambda p: p[1]))               # by age; equal ages keep their order
print(sorted(people, key=lambda p: (-p[1], p[0])))      # oldest first, then by name
print(max(people, key=lambda p: len(p[0])))

from operator import itemgetter
print(min(people, key=itemgetter(1)))                   # the same as lambda p: p[1]

print(list(map(str.upper, ["a", "b"])), list(filter(str.isdigit, ["1", "x", "22"])))`,
        after: "Sorteren in Python is **stabiel**: items met dezelfde sleutel houden hun volgorde. Daarom werkt sorteren op een tuple als sleutel, of twee keer sorteren.",
      },
      {
        t: "predict",
        id: "pr-sort",
        code: C`words = ["kiwi", "Fig", "apple", "date"]
print(sorted(words))
print(sorted(words, key=str.lower))
print(sorted(words, key=len, reverse=True))`,
        options: [
          "['Fig', 'apple', 'date', 'kiwi']\n['apple', 'date', 'Fig', 'kiwi']\n['apple', 'kiwi', 'date', 'Fig']",
          "['apple', 'date', 'Fig', 'kiwi']\n['apple', 'date', 'Fig', 'kiwi']\n['apple', 'kiwi', 'date', 'Fig']",
          "['Fig', 'apple', 'date', 'kiwi']\n['apple', 'date', 'Fig', 'kiwi']\n['apple', 'date', 'kiwi', 'Fig']",
          "['Fig', 'apple', 'date', 'kiwi']\n['apple', 'date', 'Fig', 'kiwi']\n['Fig', 'kiwi', 'date', 'apple']",
        ],
        explain: "Hoofdletters komen in Unicode vóór kleine letters, dus `'Fig'` staat bij gewoon sorteren voorop. Met `reverse=True` blijft het sorteren stabiel: `kiwi` en `date` (allebei 4 letters) houden hun oorspronkelijke volgorde.",
      },
      { t: "h", id: "builtins", text: "zip, enumerate, any en all" },
      {
        t: "code",
        id: "ex-zip",
        code: C`names = ["ada", "bob", "cy"]
scores = [91, 78, 85]

for rank, (name, score) in enumerate(zip(names, scores), start=1):
    print(rank, name, score)

print(dict(zip(names, scores)))
print(list(zip("abc", [1, 2])))                 # stops at the shortest
print(any(s > 90 for s in scores), all(s > 80 for s in scores))
print(list(zip(*[(1, "a"), (2, "b")])))          # zip(*pairs) "unzips"`,
      },
      { t: "h", id: "tools", text: "De gereedschapskist van itertools" },
      {
        t: "table",
        head: ["Gereedschap", "Wat het geeft", "Voorbeeld"],
        rows: [
          ["`count(start, step)`", "eindeloos veel getallen", "`count(10, 5)` → 10, 15, 20, …"],
          ["`cycle(it)`", "de items steeds opnieuw", "`cycle('ab')` → a, b, a, b, …"],
          ["`islice(it, stop)` / `(it, start, stop, step)`", "een stuk van een willekeurige iterator", "`islice(count(), 3)` → 0, 1, 2"],
          ["`chain(a, b, …)`", "de ene iterable na de andere", "`chain('ab', [1])` → a, b, 1"],
          ["`accumulate(it, func)`", "lopende totalen (of een andere functie)", "`accumulate([1, 2, 3])` → 1, 3, 6"],
          ["`takewhile` / `dropwhile`", "items zolang een test klopt / nadat hij faalt", "`takewhile(lambda x: x < 3, [1, 4, 2])` → 1"],
          ["`product(a, b)`", "elke combinatie van één item uit elk", "`product('ab', [0, 1])` → (a,0), (a,1), (b,0), (b,1)"],
          ["`permutations(it, r)`", "elke volgorde van `r` items", "`permutations('abc', 2)` → ab, ac, ba, …"],
          ["`combinations(it, r)`", "elke keuze van `r` items, volgorde doet er niet toe", "`combinations('abc', 2)` → ab, ac, bc"],
          ["`groupby(it, key)`", "reeksen naast elkaar staande items met dezelfde sleutel", "zie hieronder"],
        ],
      },
      {
        t: "code",
        id: "ex-itertools",
        code: C`from itertools import accumulate, chain, combinations, islice, product, cycle

print(list(accumulate([5, -2, 10, -4])))
print(list(accumulate([3, 1, 4, 1, 5], max)))     # the highest so far
print(list(chain(range(2), "xy")))
print(["".join(p) for p in product("HT", repeat=2)])
print(len(list(combinations(range(10), 3))))
print(list(islice(cycle("RGB"), 7)))`,
      },
      {
        t: "predict",
        id: "pr-takewhile",
        code: C`from itertools import takewhile, dropwhile
data = [1, 3, 6, 2, 8]
print(list(takewhile(lambda x: x < 5, data)))
print(list(dropwhile(lambda x: x < 5, data)))`,
        explain: "`takewhile` stopt voorgoed bij de eerste waarde die de test niet haalt (6), ook al zou 2 hem wel halen. `dropwhile` slaat waarden over tot de test voor het eerst faalt, en geeft vanaf daar **alles**.",
      },
      { t: "h", id: "groupby", text: "groupby" },
      { t: "p", text: "`groupby` yieldt paren `(key, group)` voor elke **reeks** naast elkaar staande items met dezelfde sleutel [@pyitertools]. Hij kijkt niet vooruit en verzamelt niets: sorteer eerst op dezelfde sleutel om één groep per sleutel te krijgen." },
      {
        t: "code",
        id: "ex-groupby",
        code: C`from itertools import groupby

words = ["apple", "bean", "avocado", "banana", "cherry"]
print([(k, list(g)) for k, g in groupby(words, key=lambda w: w[0])])

words.sort(key=lambda w: w[0])
for letter, group in groupby(words, key=lambda w: w[0]):
    print(letter, list(group))

print(["".join(g) for _, g in groupby("aaabccdd")])`,
      },
      {
        t: "bug",
        id: "bug-groupby",
        task: "Dit moet tellen hoeveel bestellingen elke klant plaatste, maar `ada` wordt twee keer geteld. Welke regel moet veranderen (of heeft een extra regel ervoor nodig)?",
        code: C`from itertools import groupby
orders = [("ada", 12), ("bob", 5), ("ada", 7)]
for name, group in groupby(orders, key=lambda o: o[0]):
    print(name, len(list(group)))`,
        line: 3,
        tag: "groupby-sort",
        explain: "De bestellingen van `ada` staan niet naast elkaar, dus `groupby` maakt twee groepen voor haar. Sorteer eerst: `groupby(sorted(orders), key=…)`. (Alleen om te tellen is `Counter(name for name, _ in orders)` eenvoudiger.)",
        fixed: C`for name, group in groupby(sorted(orders), key=lambda o: o[0]):`,
      },
      { t: "h", id: "reduce", text: "functools.reduce en verwanten" },
      {
        t: "code",
        id: "ex-reduce",
        code: C`from functools import reduce
from operator import mul

print(reduce(mul, [1, 2, 3, 4, 5]))                    # ((((1*2)*3)*4)*5)
print(reduce(lambda acc, d: acc * 10 + d, [4, 0, 2], 0))
print(reduce(lambda a, b: a | b, [{1}, {2, 3}, {3, 4}]))

import math
print(math.prod([1, 2, 3, 4, 5]), sum([[1], [2, 3]], []))`,
        after: "`reduce(f, items, start)` houdt één lopende waarde bij: `f(f(f(start, a), b), c)`. Als een ingebouwde functie het al doet (`sum`, `math.prod`, `max`, `str.join`), gebruik die dan: die zegt wat je bedoelt.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Hoeveel groepen geeft `groupby([1, 1, 2, 1])`?",
            options: ["2", "3", "4", "1"],
            answer: 1,
            tag: "groupby-sort",
            explain: "Reeksen: `1, 1`, dan `2`, dan weer `1`: drie groepen.",
          },
          {
            q: "Hoeveel items geeft `product('abc', repeat=2)`?",
            options: ["3", "6", "9", "8"],
            answer: 2,
            explain: "Elk paar van één letter per positie: 3 × 3 = 9 (`aa`, `ab`, … `cc`).",
          },
          {
            q: "Welke aanroep sorteert een lijst dicts `people` op de sleutel `'age'`, de oudste eerst?",
            options: [
              "`sorted(people, 'age', reverse=True)`",
              "`sorted(people, key=lambda p: p['age'], reverse=True)`",
              "`people.sort(lambda p: -p['age'])`",
              "`sorted(people.age, reverse=True)`",
            ],
            answer: 1,
            explain: "`key` moet een functie zijn die één item krijgt en teruggeeft waarop gesorteerd wordt. `sort` en `sorted` nemen `key` en `reverse` alleen aan als keywordargumenten.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "rle",
        title: "Run-length encoding",
        task: "Schrijf `encode(text)` die reeksen van hetzelfde teken comprimeert: `encode('aaabccdddd')` geeft `'a3bc2d4'` (een reeks van één teken krijgt geen getal). Schrijf daarna `decode(code)` die het terugdraait: `decode('a3bc2d4')` geeft `'aaabccdddd'`. Je mag aannemen dat de tekst geen cijfers bevat.",
        tests: C`assert encode("aaabccdddd") == "a3bc2d4"
assert encode("") == ""
assert encode("abc") == "abc"
assert decode("a3bc2d4") == "aaabccdddd"
assert decode("x12") == "x" * 12
assert decode(encode("hello  world!!!")) == "hello  world!!!"
print("All tests passed.")`,
        hints: [
          "`groupby(text)` geeft paren `(char, run)`; `len(list(run))` is de lengte van de reeks.",
          "Loop voor `decode` door de tekens: verzamel cijfers in een getal-string, en schrijf, als je een letter tegenkomt, de vorige letter zo vaak uit.",
        ],
        solution: C`from itertools import groupby

def encode(text):
    parts = []
    for char, run in groupby(text):
        n = len(list(run))
        parts.append(char if n == 1 else f"{char}{n}")
    return "".join(parts)

def decode(code):
    result = []
    char, digits = None, ""
    for c in code + "\0":          # a sentinel at the end writes out the last run
        if c.isdigit():
            digits += c
            continue
        if char is not None:
            result.append(char * int(digits or "1"))
        char, digits = c, ""
    return "".join(result)`,
      },
      {
        t: "exercise",
        id: "leaderboard",
        title: "Ranglijst",
        task: "`results` is een lijst tuples `(name, points)`, één per spel; spelers komen meerdere keren voor. Schrijf `leaderboard(results, n)` die de `n` beste spelers teruggeeft als tuples `(name, total)`, het hoogste totaal eerst; bij gelijke totalen alfabetisch op naam.",
        tests: C`games = [("bob", 3), ("ada", 5), ("cy", 4), ("bob", 4), ("ada", 2), ("dee", 7)]
assert leaderboard(games, 2) == [("ada", 7), ("bob", 7)], leaderboard(games, 2)
assert leaderboard(games, 10) == [("ada", 7), ("bob", 7), ("dee", 7), ("cy", 4)]
assert leaderboard([], 3) == []
print("All tests passed.")`,
        hints: ["Tel eerst de punten per naam op (een `Counter` of `defaultdict(int)`).", "Sorteer de items `(name, total)` met `key=lambda item: (-item[1], item[0])` en neem met een slice de eerste `n`."],
        solution: C`from collections import Counter

def leaderboard(results, n):
    totals = Counter()
    for name, points in results:
        totals[name] += points
    ranked = sorted(totals.items(), key=lambda item: (-item[1], item[0]))
    return ranked[:n]`,
      },
      {
        t: "links",
        items: [
          ["itertools: functions creating iterators", "https://docs.python.org/3/library/itertools.html", "Python-documentatie (Engels; zie de recepten aan het eind)"],
          ["Sorting HOWTO", "https://docs.python.org/3/howto/sorting.html", "Python-documentatie (Engels)"],
          ["functools", "https://docs.python.org/3/library/functools.html", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });

  /* ================================================================ 6. functions in depth */
  Course.lessons.push({
    id: "functions",
    part: "func",
    title: "Functies verdiept",
    summary: "`*args`, `**kwargs`, keyword-only argumenten, scope, closures en `nonlocal`.",
    intro: "Functies zijn objecten zoals alle andere: je kunt ze doorgeven, bewaren en binnen andere functies maken. Deze les loopt alle manieren langs om argumenten mee te geven, en hoe Python een naam vindt.",
    goals: [
      "positionele, keyword-, standaard-, `*args`- en `**kwargs`-parameters gebruiken",
      "afdwingen dat argumenten alleen met naam of alleen op positie worden meegegeven",
      "een lijst of dict in een aanroep uitspreiden met `*` en `**`",
      "de LEGB-regel en `UnboundLocalError` uitleggen",
      "closures schrijven, en de valkuil van late binding vermijden",
    ],
    ideas: [
      "Schrijf `make_counter()` die een functie teruggeeft; elke aanroep van die functie geeft het volgende getal (1, 2, 3 …). Maak twee tellers en laat zien dat ze onafhankelijk zijn.",
      "Schrijf `log(*messages, sep=' ', level='INFO')` die `[INFO] ` print, gevolgd door de berichten. Waarom moeten `sep` en `level` na `*messages` komen?",
      "Schrijf `call_with(func, args_dict)` die `func` aanroept met de keywordargumenten uit de dict, en sleutels negeert die de functie niet accepteert (gebruik `inspect.signature`).",
    ],
    blocks: [
      { t: "h", id: "args", text: "Alle manieren om argumenten mee te geven" },
      {
        t: "code",
        id: "ex-args",
        code: C`def describe(name, *args, greeting="Hi", **kwargs):
    print(greeting, name)
    print("  args:", args)
    print("  kwargs:", kwargs)

describe("ada")
describe("ada", 1, 2, greeting="Hello", city="London", year=1843)`,
        after: "Extra positionele argumenten worden verzameld in de **tuple** `args`, extra keywordargumenten in de **dict** `kwargs`. De namen `args` en `kwargs` zijn alleen een gewoonte; de `*` en `**` doen het werk.",
      },
      {
        t: "code",
        id: "ex-only",
        code: C`def connect(host, port=80, /, *, timeout=10, secure=False):
    #       positional-only  /  keyword-only after *
    return f"{host}:{port} timeout={timeout} secure={secure}"

print(connect("example.org", 443, secure=True))
print(connect("example.org", timeout=3))
connect("example.org", 443, 5)`,
        after: "Parameters vóór `/` kun je niet met naam meegeven; die na `*` (of na `*args`) kun je **alleen** met naam meegeven. Keyword-only argumenten maken aanroepen leesbaar: `secure=True` zegt meer dan een kale `True`.",
      },
      {
        t: "predict",
        id: "pr-spread",
        code: C`def f(a, b, *rest, **opts):
    print(a, b, rest, opts)

nums = [1, 2, 3, 4]
settings = {"x": 5}
f(*nums, **settings)
f(0, *nums[:1], y=6)`,
        tag: "args-kwargs",
        explain: "Bij een aanroep spreidt `*nums` de lijst uit over 4 positionele argumenten: `a=1, b=2`, en `rest` verzamelt `(3, 4)`; `**settings` geeft `x=5` mee. Bij de tweede aanroep is `a=0`, `b=1` en is `rest` een lege tuple.",
      },
      { t: "h", id: "scope", text: "Scope: hoe Python een naam vindt" },
      { t: "p", text: "Python zoekt een naam op vier plekken, in deze volgorde (**LEGB**): **L**ocal (de huidige functie), **E**nclosing (functies eromheen), **G**lobal (de module), **B**uilt-in (`len`, `print` …) [@pyexecmodel]. De eerste plek die de naam heeft, wint." },
      { t: "p", text: "Bij welke scope een naam hoort, wordt besloten als de functie wordt **gecompileerd**: als een functie ergens in haar body iets aan een naam toekent, is die naam lokaal in de hele functie." },
      {
        t: "code",
        id: "ex-unbound",
        code: C`count = 0

def show():
    print(count)          # only reads: the global count

def increase():
    count += 1            # assigns, so count is local in all of increase()

show()
increase()`,
      },
      {
        t: "code",
        id: "ex-nonlocal",
        code: C`total = 0

def add_global(n):
    global total          # assign to the module's name
    total += n

def make_accumulator():
    total = 0
    def add(n):
        nonlocal total    # assign to the name in the enclosing function
        total += n
        return total
    return add

add_global(5)
acc = make_accumulator()
acc(10)
print(total, acc(1))`,
        after: "`global` en `nonlocal` werken, maar ze maken code moeilijker te volgen. Een waarde teruggeven, of toestand in een object bewaren, is meestal duidelijker.",
      },
      { t: "h", id: "closures", text: "Closures" },
      { t: "p", text: "Een binnenfunctie die namen gebruikt van de functie eromheen, houdt die **variabelen** in leven nadat de buitenste functie al is teruggekeerd. Zo'n functie heet een **closure** [@pyexecmodel]." },
      {
        t: "code",
        id: "ex-closure",
        code: C`def make_multiplier(factor):
    def multiply(x):
        return x * factor     # factor comes from the enclosing scope
    return multiply

double = make_multiplier(2)
triple = make_multiplier(3)
print(double(5), triple(5))
print(double.__closure__[0].cell_contents)`,
      },
      {
        t: "predict",
        id: "pr-late",
        code: C`funcs = []
for i in range(3):
    funcs.append(lambda: i * 10)
print([f() for f in funcs])`,
        options: ["[0, 10, 20]", "[20, 20, 20]", "[0, 0, 0]", "[30, 30, 30]"],
        tag: "late-binding",
        explain: "De lambda's bewaren de waarde van `i` niet: ze zoeken `i` op als ze worden **aangeroepen**. Dan is de loop al klaar en is `i` gelijk aan 2, dus elke functie geeft 20. Oplossing: `lambda i=i: i * 10` bewaart de huidige waarde als standaardwaarde.",
      },
      {
        t: "bug",
        id: "bug-buttons",
        task: "Elke handler moet zijn eigen label printen, maar alle drie printen `Quit`. Welke regel moet veranderen?",
        code: C`handlers = {}
for label in ["Open", "Save", "Quit"]:
    handlers[label] = lambda: print("clicked", label)

handlers["Open"]()`,
        line: 3,
        tag: "late-binding",
        explain: "De lambda zoekt `label` op als hij wordt aangeroepen, na de loop. Leg de huidige waarde vast: `lambda label=label: …`, of gebruik `functools.partial(print, 'clicked', label)`.",
        fixed: C`    handlers[label] = lambda label=label: print("clicked", label)`,
      },
      { t: "h", id: "objects", text: "Functies zijn objecten" },
      {
        t: "code",
        id: "ex-funcobj",
        code: C`from functools import partial

def power(base, exponent):
    """Raise base to exponent."""
    return base ** exponent

square = partial(power, exponent=2)       # a new function with some arguments filled in
print(square(7))
print(power.__name__, "-", power.__doc__)

operations = {"+": lambda a, b: a + b, "*": lambda a, b: a * b}
print(operations["*"](6, 7))`,
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Welk type heeft `kwargs` in `def f(*args, **kwargs)`?",
            options: ["een list", "een tuple", "een dict", "een set"],
            answer: 2,
            tag: "args-kwargs",
            explain: "Extra keywordargumenten worden verzameld in een dict die namen aan waarden koppelt. `args` is een tuple.",
          },
          {
            q: "Gegeven `def g(a, *, b)`: welke aanroep werkt?",
            options: ["`g(1, 2)`", "`g(a=1, 2)`", "`g(1, b=2)`", "`g(1)`"],
            answer: 2,
            explain: "`b` komt na `*`, dus hij is keyword-only en heeft geen standaardwaarde: hij moet worden meegegeven als `b=…`.",
          },
          {
            q: "Een functie leest `x` op haar eerste regel en doet `x = 5` op haar laatste regel. Er bestaat een globale `x`. Wat gebeurt er op de eerste regel?",
            options: ["hij leest de globale `x`", "hij leest `5`", "`UnboundLocalError`", "`NameError`"],
            answer: 2,
            tag: "local-scope",
            explain: "Omdat ergens in de functie iets aan `x` wordt toegekend, is hij overal in de functie lokaal, en heeft hij op de eerste regel nog geen waarde.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "counter",
        title: "Een teller met een closure",
        task: "Schrijf `make_counter(start=0, step=1)` die een functie teruggeeft. Elke aanroep van die functie geeft het volgende getal: de eerste aanroep geeft `start`, daarna `start + step`, enzovoort. Tellers moeten onafhankelijk zijn. Gebruik een closure (geen klasse, geen globale variabele).",
        tests: C`c = make_counter()
assert [c(), c(), c()] == [0, 1, 2]
d = make_counter(10, step=5)
assert [d(), d()] == [10, 15]
assert c() == 3, "the counters share state"
try:
    make_counter(1, 2, 3)
    raise AssertionError("step should be the only optional extra")
except TypeError:
    pass
print("All tests passed.")`,
        hints: ["Houd in `make_counter` de volgende waarde bij in een variabele en definieer een binnenfunctie die hem teruggeeft.", "De binnenfunctie verandert de variabele, dus die heeft `nonlocal` nodig."],
        solution: C`def make_counter(start=0, step=1):
    current = start
    def counter():
        nonlocal current
        value = current
        current += step
        return value
    return counter`,
      },
      {
        t: "exercise",
        id: "fmt",
        title: "Een flexibele opmaakfunctie",
        task: [
          "Schrijf `format_row(*values, sep=' | ', width=None)` die de waarden als strings teruggeeft, aan elkaar gezet met `sep`. Als `width` is gegeven, wordt elke waarde rechts aangevuld tot die breedte (gebruik `str.ljust`).",
          "`sep` en `width` moeten keyword-only zijn, en de functie moet elk aantal waarden accepteren: `format_row(1, 'ab', width=3)` geeft `'1   | ab '`.",
        ],
        tests: C`assert format_row(1, "ab", 3.5) == "1 | ab | 3.5"
assert format_row(1, "ab", width=3) == "1   | ab "
assert format_row("x", "y", sep=",") == "x,y"
assert format_row() == ""
assert format_row(1, 2, 3) == "1 | 2 | 3", "sep and width must be keyword-only"
print("All tests passed.")`,
        hints: ["`*values` verzamelt elk aantal positionele argumenten; parameters erna zijn vanzelf keyword-only."],
        solution: C`def format_row(*values, sep=" | ", width=None):
    texts = [str(v) for v in values]
    if width is not None:
        texts = [t.ljust(width) for t in texts]
    return sep.join(texts)`,
      },
      {
        t: "links",
        items: [
          ["Defining functions (the tutorial, all argument kinds)", "https://docs.python.org/3/tutorial/controlflow.html#more-on-defining-functions", "Python-documentatie (Engels)"],
          ["Naming and binding (scopes)", "https://docs.python.org/3/reference/executionmodel.html#naming-and-binding", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });
})();
