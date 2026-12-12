/*
 * lessons-intermediate.js: lessons 8–12 (Intermediate), following chapter 11 "Python":
 * data types, strings, data structures & dictionaries, functions, modules.
 * The format is explained at the top of lessons-basics.js.
 */
window.PY = window.PY || {};
PY.lessons = PY.lessons || [];

(function () {
  const L = (en, nl) => ({ en, nl });

  /* ================================================================ 8. data types */
  PY.lessons.push({
    id: "datatypes",
    level: "intermediate",
    title: L("Data types", "Datatypes"),
    summary: L("int, float, str, bool: what kind of value is it, and why does that matter?", "int, float, str, bool: wat voor soort waarde is het, en waarom maakt dat uit?"),
    intro: L(
      "A computer stores a whole number differently from text. That's why every value in Python has a **data type** [@pydatamodel]. The type decides what you can do with the value: `+` adds numbers but glues strings.",
      "Een computer slaat een geheel getal anders op dan tekst. Daarom heeft elke waarde in Python een **datatype** [@pydatamodel]. Het type bepaalt wat je met de waarde kunt doen: `+` telt getallen op maar plakt strings aan elkaar."
    ),
    goals: [
      L("name the type of a value and check it with `type(...)`", "het type van een waarde noemen en controleren met `type(...)`"),
      L("explain why `\"3\" * 4` and `3 * 4` give different results", "uitleggen waarom `\"3\" * 4` en `3 * 4` iets anders geven"),
      L("explain the difference between dynamic and static typing", "het verschil uitleggen tussen dynamic en static typing"),
    ],
    blocks: [
      { t: "h", id: "types", text: L("The most common types", "De meest voorkomende types") },
      {
        t: "table",
        head: [L("Type", "Type"), L("What", "Wat"), L("Examples", "Voorbeelden")],
        rows: [
          ["`int`", L("whole number (*integer*)", "geheel getal (*integer*)"), "`100`, `-3`, `0`"],
          ["`float`", L("decimal number", "kommagetal"), "`2.5`, `-0.1`, `5e9`"],
          ["`str`", L("text (*string*)", "tekst (*string*)"), "`\"hello\"`, `'42'`"],
          ["`bool`", L("Boolean: true or false", "Boolean: waar of niet waar"), "`True`, `False`"],
          ["`list`", L("list of values", "lijst met waardes"), "`[1, 2, 3]`"],
          ["`dict`", L("dictionary: keys with values", "dictionary: sleutels met waardes"), "`{\"a\": 1}`"],
          ["`NoneType`", L("\"nothing\"", "\"niets\""), "`None`"],
        ],
      },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        code: L(
          `print(type(100))      # int   -> whole number
print(type(2.5))      # float -> decimal number
print(type("text"))   # str   -> short for string
print(type(True))     # bool  -> short for Boolean
print(type("100"))    # what will this be?`,
          `print(type(100))      # int   -> geheel getal
print(type(2.5))      # float -> kommagetal
print(type("tekst"))  # str   -> afgekort van string, tekst
print(type(True))     # bool  -> afgekort van Boolean, waar/niet waar
print(type("100"))    # wat wordt dit?`
        ),
        tryThis: [L("What is the type of `10 / 2`? And of `10 // 2`?", "Wat is het type van `10 / 2`? En van `10 // 2`?")],
      },
      {
        t: "predict",
        id: "pr1",
        code: `print(3 * 4)
print("3" * 4)
print(3.0 * 4)`,
        tag: "input-is-string",
        explain: L(
          "Same operator, three types: `int * int` multiplies (`12`), `str * int` repeats the text (`3333`), and as soon as a float is involved the answer is a float (`12.0`).",
          "Dezelfde operator, drie types: `int * int` vermenigvuldigt (`12`), `str * int` herhaalt de tekst (`3333`), en zodra er een float meedoet is het antwoord een float (`12.0`)."
        ),
      },
      { t: "h", id: "dynamic", text: L("Dynamic and static typing", "Dynamic en static typing") },
      {
        t: "p",
        text: L(
          "Python uses **dynamic typing**: you never say what type a variable has, and the same variable can hold an `int` now and a `str` later [@pydatamodel]. Languages like C, C++ and Rust use **static typing**: every variable gets a fixed type beforehand that can't change [@rustbook_types]. That's more typing work, but the computer can catch type mistakes before the program even runs.",
          "Python gebruikt **dynamic typing**: je zegt nooit welk type een variabele heeft, en dezelfde variabele kan nu een `int` en later een `str` bevatten [@pydatamodel]. Talen zoals C, C++ en Rust gebruiken **static typing**: elke variabele krijgt van tevoren een vast type dat niet kan veranderen [@rustbook_types]. Dat is meer typewerk, maar de computer kan typefouten al vinden voordat het programma draait."
        ),
      },
      {
        t: "static",
        lang: "rust",
        title: L("The same idea in Rust (not runnable here)", "Hetzelfde idee in Rust (kan hier niet draaien)"),
        code: L(
          `let x: i32 = 20;    // x is a 32-bit integer (whole number)
let y: u8 = 10;     // y is an 8-bit unsigned integer (never negative)
let z: bool = true; // z is a Boolean`,
          `let x: i32 = 20;    // x is een 32-bit integer (geheel getal)
let y: u8 = 10;     // y is een 8-bit unsigned integer (nooit negatief)
let z: bool = true; // z is een boolean`
        ),
      },
      {
        t: "note",
        kind: "deeper",
        text: L(
          "Floats are stored in binary, and most decimals can't be stored exactly. Try `print(0.1 + 0.2)` [@pyfloat; @goldberg1991]. That's why you should never compare floats with `==`; use `round(...)` or check that the difference is very small.",
          "Floats worden binair opgeslagen, en de meeste kommagetallen kunnen niet exact opgeslagen worden. Probeer `print(0.1 + 0.2)` [@pyfloat; @goldberg1991]. Daarom vergelijk je floats nooit met `==`; gebruik `round(...)` of kijk of het verschil heel klein is."
        ),
      },
      {
        t: "exercise",
        id: "price",
        kind: "fix",
        title: L("121212 euro?", "121212 euro?"),
        task: L("Three tickets of 12 euro should cost 36, not 121212. Fix the type, without changing the line with `*`.", "Drie kaartjes van 12 euro horen 36 te kosten, niet 121212. Los het type op, zonder de regel met `*` te veranderen."),
        starter: L(`price = "12"
amount = 3
total = price * amount
print(total)`, `prijs = "12"
aantal = 3
totaal = prijs * aantal
print(totaal)`),
        tests: [
          { label: L("`total` is the number 36", "`totaal` is het getal 36"), type: "expr", expr: L("total == 36 and type(total) is int", "totaal == 36 and type(totaal) is int"), show: L("total", "totaal") },
          { label: L("the `*` line is unchanged", "de regel met `*` is niet veranderd"), type: "source", must: [L("^total = price \\* amount$", "^totaal = prijs \\* aantal$")] },
        ],
        hints: [L("Look at the quotes around 12: what type does that make it?", "Kijk naar de aanhalingstekens om 12: welk type maakt dat?")],
        solution: L(`price = 12
amount = 3
total = price * amount
print(total)`, `prijs = 12
aantal = 3
totaal = prijs * aantal
print(totaal)`),
        tags: ["input-is-string"],
      },
      {
        t: "exercise",
        id: "convert",
        kind: "write",
        title: L("Text to numbers", "Tekst naar getallen"),
        task: L(
          "`texts` holds numbers as strings. Make a new list `numbers` with the same values as `int`, using a loop and `append`, and store their sum in `total`.",
          "`teksten` bevat getallen als strings. Maak een nieuwe lijst `getallen` met dezelfde waardes als `int`, met een loop en `append`, en bewaar hun som in `totaal`."
        ),
        starter: L(`texts = ["4", "8", "15", "16", "23", "42"]
numbers = []
`, `teksten = ["4", "8", "15", "16", "23", "42"]
getallen = []
`),
        tests: [
          { label: L("`numbers` holds ints", "`getallen` bevat ints"), type: "expr", expr: L("numbers == [4, 8, 15, 16, 23, 42]", "getallen == [4, 8, 15, 16, 23, 42]"), show: L("numbers", "getallen") },
          { label: L("`total` is 108", "`totaal` is 108"), type: "expr", expr: L("total == 108", "totaal == 108"), show: L("total", "totaal") },
          { label: L("uses a `for` loop and `append`", "gebruikt een `for`-loop en `append`"), type: "static", require: ["for", "call:.append", "call:int"] },
        ],
        hints: [
          L("`for text in texts:` and then `numbers.append(int(text))`.", "`for tekst in teksten:` en dan `getallen.append(int(tekst))`."),
          L("For the total: `sum(numbers)` or a gatherer variable.", "Voor het totaal: `sum(getallen)` of een verzamelaar-variabele."),
        ],
        solution: L(`texts = ["4", "8", "15", "16", "23", "42"]
numbers = []
for text in texts:
    numbers.append(int(text))
total = sum(numbers)
print(numbers, total)`, `teksten = ["4", "8", "15", "16", "23", "42"]
getallen = []
for tekst in teksten:
    getallen.append(int(tekst))
totaal = sum(getallen)
print(getallen, totaal)`),
      },
      {
        t: "quiz",
        questions: [
          {
            id: "type-q1",
            q: L("What is `type(10 / 2)`?", "Wat is `type(10 / 2)`?"),
            tag: "int-division",
            options: [
              { text: "`float`", correct: true, why: L("`/` always gives a float, even when it divides evenly: `5.0`.", "`/` geeft altijd een float, ook als het precies uitkomt: `5.0`.") },
              { text: "`int`", why: L("`10 // 2` would be an int. `/` always makes a float.", "`10 // 2` zou een int zijn. `/` maakt altijd een float."), tag: "int-division" },
            ],
          },
          {
            id: "type-q2",
            q: L("What is `type(\"False\")`?", "Wat is `type(\"False\")`?"),
            options: [
              { text: "`str`", correct: true, why: L("The quotes make it text.", "De aanhalingstekens maken er tekst van.") },
              { text: "`bool`", why: L("`False` without quotes is a bool; with quotes it's just five letters.", "`False` zonder aanhalingstekens is een bool; met aanhalingstekens zijn het gewoon vijf letters."), tag: "string-quotes" },
            ],
          },
          {
            id: "type-q3",
            q: L("What does *dynamic typing* mean?", "Wat betekent *dynamic typing*?"),
            options: [
              { text: L("a variable's type is decided by the value it holds, and can change", "het type van een variabele hangt af van de waarde erin, en kan veranderen"), correct: true },
              { text: L("you must write the type before every variable", "je moet het type voor elke variabele schrijven"), why: L("That's static typing (like Rust's `let x: i32`).", "Dat is static typing (zoals `let x: i32` in Rust).") },
              { text: L("Python can change `\"5\"` into `5` automatically", "Python kan `\"5\"` automatisch omzetten naar `5`"), why: L("Python never converts text to numbers by itself: you cast with `int(...)`.", "Python zet tekst nooit uit zichzelf om naar getallen: je cast met `int(...)`."), tag: "input-is-string" },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 9. strings */
  PY.lessons.push({
    id: "strings",
    level: "intermediate",
    title: L("Strings", "Strings"),
    summary: L("Work with text: indexes, methods like upper and split, and f-strings.", "Werken met tekst: indexen, methodes zoals upper en split, en f-strings."),
    intro: L(
      "A string is a sequence of characters, so it's also a data structure: like a list, every character has an index. Python has many built-in methods to work with text.",
      "Een string is een reeks tekens, en dus ook een datastructuur: net als bij een lijst heeft elk teken een index. Python heeft veel ingebouwde methodes om met tekst te werken."
    ),
    goals: [
      L("get characters by index and slice (`[0]`, `[-1]`, `[1:4]`)", "tekens ophalen via index en slice (`[0]`, `[-1]`, `[1:4]`)"),
      L("use `lower`, `upper`, `split`, `replace`, `strip` and `in`", "`lower`, `upper`, `split`, `replace`, `strip` en `in` gebruiken"),
      L("build text with f-strings", "tekst bouwen met f-strings"),
      L("explain why `text.upper()` doesn't change `text`", "uitleggen waarom `tekst.upper()` `tekst` niet verandert"),
    ],
    blocks: [
      { t: "h", id: "index", text: L("Characters and slices", "Tekens en slices") },
      {
        t: "predict",
        id: "pr1",
        code: `word = "Python"
print(word[0], word[-1], len(word))
print(word[1:4])`,
        tag: "off-by-one",
        explain: L(
          "`word[0]` is the first character, `word[-1]` the last. A slice `[1:4]` takes index 1 up to but not including 4 (just like `range`): `yth`.",
          "`word[0]` is het eerste teken, `word[-1]` het laatste. Een slice `[1:4]` neemt index 1 tot maar niet met 4 (net als `range`): `yth`."
        ),
      },
      {
        t: "code",
        id: "loop",
        title: L("Looping over a string", "Over een string loopen"),
        code: L(
          `word = "banana"
count = 0
for letter in word:
    if letter == "a":
        count += 1
print(count, "times a")`,
          `woord = "banaan"
aantal = 0
for letter in woord:
    if letter == "a":
        aantal += 1
print(aantal, "keer een a")`
        ),
      },
      { t: "h", id: "methods", text: L("String methods", "String-methodes") },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        code: L(
          `example = "This is an example text."

print(example.lower())    # everything in small letters
print(example.upper())    # everything in capitals
print(example.split())    # a list of the words (the full stop stays with "text.")

new = example.replace("example", "new")   # replaces text
print(new)
print("example" in example)   # is it in there?`,
          `voorbeeld = "Dit is een voorbeeld tekst."

print(voorbeeld.lower())    # de variabele voorbeeld in kleine letters
print(voorbeeld.upper())    # de variabele voorbeeld in hoofdletters
print(voorbeeld.split())    # een lijst met de woorden (de punt blijft bij "tekst.")

nieuw = voorbeeld.replace("voorbeeld", "nieuwe")   # vervangt tekst
print(nieuw)
print("voorbeeld" in voorbeeld)   # staat het erin?`
        ),
        tryThis: [
          L("`split` can split on something else: try `\"a,b,c\".split(\",\")`.", "`split` kan ook op iets anders splitsen: probeer `\"a,b,c\".split(\",\")`."),
          L("`\"  hi  \".strip()` removes spaces at the start and end. Very handy for input!", "`\"  hoi  \".strip()` haalt spaties aan het begin en eind weg. Heel handig bij input!"),
        ],
      },
      {
        t: "predict",
        id: "pr2",
        code: L(`text = "hello"
text.upper()
print(text)`, `tekst = "hallo"
tekst.upper()
print(tekst)`),
        tag: "string-immutable",
        explain: L(
          "Strings can't be changed. `text.upper()` makes a *new* string `\"HELLO\"`, but nobody stores it, so it's lost. Write `text = text.upper()` to keep it.",
          "Strings kunnen niet veranderd worden. `tekst.upper()` maakt een *nieuwe* string `\"HALLO\"`, maar niemand bewaart hem, dus hij gaat verloren. Schrijf `tekst = tekst.upper()` om hem te houden."
        ),
      },
      { t: "h", id: "fstrings", text: L("f-strings", "f-strings") },
      {
        t: "p",
        text: L(
          "Put an `f` before the quotes, and everything between curly brackets `{ }` is calculated and turned into text. No more `str(...)` and `+`.",
          "Zet een `f` voor de aanhalingstekens, en alles tussen accolades `{ }` wordt uitgerekend en omgezet naar tekst. Geen gedoe meer met `str(...)` en `+`."
        ),
      },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2", "Voorbeeld 2"),
        code: L(
          `x = 20
y = 30
z = x + y
print(f"Example sum: {x} + {y} = {z}")
print(f"Example: {2 + 3*5}")
price = 7.5
print(f"Price: {price:.2f} euro")   # :.2f = two decimals`,
          `x = 20
y = 30
z = x + y
print(f"Voorbeeldsom: {x} + {y} = {z}")
print(f"Voorbeeld: {2 + 3*5}")
prijs = 7.5
print(f"Prijs: {prijs:.2f} euro")   # :.2f = twee decimalen`
        ),
      },
      {
        t: "exercise",
        id: "concat",
        kind: "fix",
        title: L("Text + number", "Tekst + getal"),
        task: L("Fix this program with an f-string. With the input `14` it must print `Next year you will be 15.`", "Los dit programma op met een f-string. Met de invoer `14` moet het `Volgend jaar word je 15.` printen."),
        starter: L(`age = int(input("Age: "))
print("Next year you will be " + age + 1 + ".")`, `leeftijd = int(input("Leeftijd: "))
print("Volgend jaar word je " + leeftijd + 1 + ".")`),
        tests: [
          { label: "14", type: "io", stdin: ["14"], expect: L("Next year you will be 15.", "Volgend jaar word je 15.") },
          { label: "40", type: "io", stdin: ["40"], expect: L("Next year you will be 41.", "Volgend jaar word je 41.") },
          { label: L("uses an f-string", "gebruikt een f-string"), type: "static", require: ["fstring"] },
        ],
        hints: [L("`print(f\"Next year you will be {age + 1}.\")`", "`print(f\"Volgend jaar word je {leeftijd + 1}.\")`")],
        solution: L(`age = int(input("Age: "))
print(f"Next year you will be {age + 1}.")`, `leeftijd = int(input("Leeftijd: "))
print(f"Volgend jaar word je {leeftijd + 1}.")`),
        tags: ["str-plus-int"],
      },
      {
        t: "exercise",
        id: "initials",
        kind: "write",
        title: L("Initials", "Initialen"),
        task: L(
          "Ask for a full name and print the initials with a dot after each one, in capitals. `ada lovelace` gives `A.L.` and `Grace Brewster Hopper` gives `G.B.H.`",
          "Vraag om een volledige naam en print de initialen met een punt na elke letter, in hoofdletters. `ada lovelace` geeft `A.L.` en `Grace Brewster Hopper` geeft `G.B.H.`"
        ),
        starter: L(`name = input("Name: ")
`, `naam = input("Naam: ")
`),
        tests: [
          { label: "ada lovelace", type: "io", stdin: ["ada lovelace"], expect: "A.L." },
          { label: "Grace Brewster Hopper", type: "io", stdin: ["Grace Brewster Hopper"], expect: "G.B.H." },
          { label: "Linus", type: "io", stdin: ["Linus"], expect: "L." },
        ],
        hints: [
          L("`name.split()` gives a list of the words.", "`naam.split()` geeft een lijst met de woorden."),
          L("Build the answer in a gatherer: `initials += word[0].upper() + \".\"`, and print it after the loop.", "Bouw het antwoord in een verzamelaar: `initialen += woord[0].upper() + \".\"`, en print het na de loop."),
        ],
        solution: L(`name = input("Name: ")
initials = ""
for word in name.split():
    initials += word[0].upper() + "."
print(initials)`, `naam = input("Naam: ")
initialen = ""
for woord in naam.split():
    initialen += woord[0].upper() + "."
print(initialen)`),
      },
      {
        t: "exercise",
        id: "vowels",
        kind: "write",
        title: L("Count the vowels", "Klinkers tellen"),
        task: L(
          "Ask for a sentence and print how many vowels (a, e, i, o, u) it contains. Capitals count too: `Hello World` has 3.",
          "Vraag om een zin en print hoeveel klinkers (a, e, i, o, u) erin zitten. Hoofdletters tellen ook: `Hallo Wereld` heeft er 4."
        ),
        starter: "",
        tests: [
          { label: L("Hello World → 3", "Hallo Wereld → 4"), type: "io", stdin: [L("Hello World", "Hallo Wereld")], expect: L("3", "4") },
          { label: "AEIOU aeiou → 10", type: "io", stdin: ["AEIOU aeiou"], expect: "10" },
          { label: "rhythm → 0", type: "io", stdin: ["rhythm"], expect: "0" },
        ],
        hints: [
          L("Make the sentence lower case first with `.lower()`.", "Maak de zin eerst klein met `.lower()`."),
          L("`if letter in \"aeiou\":` checks whether a letter is a vowel.", "`if letter in \"aeiou\":` kijkt of een letter een klinker is."),
        ],
        solution: L(`sentence = input("Sentence: ").lower()
count = 0
for letter in sentence:
    if letter in "aeiou":
        count += 1
print(count)`, `zin = input("Zin: ").lower()
aantal = 0
for letter in zin:
    if letter in "aeiou":
        aantal += 1
print(aantal)`),
      },
      {
        t: "quiz",
        questions: [
          {
            id: "str-q1",
            q: L("What is `\"computer\"[3]`?", "Wat is `\"computer\"[3]`?"),
            tag: "off-by-one",
            options: [
              { text: "`p`", correct: true, why: L("c=0, o=1, m=2, p=3.", "c=0, o=1, m=2, p=3.") },
              { text: "`m`", why: L("`m` is at index 2: counting starts at 0.", "`m` staat op index 2: tellen begint bij 0."), tag: "off-by-one" },
            ],
          },
          {
            id: "str-q2",
            q: L("What does this print?", "Wat print dit?"),
            code: `name = "Ada"
print(f"{name} has {len(name)} letters")`,
            options: [
              { text: "`Ada has 3 letters`", correct: true },
              { text: "`{name} has {len(name)} letters`", why: L("The `f` before the quotes makes Python fill in the brackets.", "De `f` voor de aanhalingstekens laat Python de accolades invullen.") },
              { text: L("an error", "een fout"), why: L("You can put any expression in the brackets, also `len(name)`.", "Je kunt elke uitdrukking tussen de accolades zetten, ook `len(name)`.") },
            ],
          },
          {
            id: "str-q3",
            q: L("What does `\"a-b-c\".split(\"-\")` give?", "Wat geeft `\"a-b-c\".split(\"-\")`?"),
            options: [
              { text: "`['a', 'b', 'c']`", correct: true },
              { text: "`'abc'`", why: L("`split` always gives a list.", "`split` geeft altijd een lijst.") },
              { text: "`['a-b-c']`", why: L("That would happen with `split()` (on spaces): there are none.", "Dat gebeurt bij `split()` (op spaties): die zijn er niet.") },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 10. dictionaries */
  PY.lessons.push({
    id: "dicts",
    level: "intermediate",
    title: L("Data structures and dictionaries", "Datastructuren en dictionaries"),
    summary: L("Lists, tuples, sets and dictionaries, and when to use which.", "Lists, tuples, sets en dictionaries, en wanneer je welke gebruikt."),
    intro: L(
      "A **data structure** is a collection of data. You know lists (by index) and strings (characters). A **dictionary** links **values** to **keys**, so you look things up by key instead of by position, like a word in a real dictionary.",
      "Een **datastructuur** is een verzameling gegevens. Je kent lists (via index) en strings (tekens). Een **dictionary** koppelt **waardes** (values) aan **sleutels** (keys), zodat je iets opzoekt via een sleutel in plaats van een positie, net als een woord in een echt woordenboek."
    ),
    goals: [
      L("choose between list, tuple, set and dict", "kiezen tussen list, tuple, set en dict"),
      L("read, change and add key-value pairs", "sleutel-waardeparen lezen, veranderen en toevoegen"),
      L("loop over a dictionary with `.items()`", "over een dictionary loopen met `.items()`"),
      L("avoid a `KeyError` with `in` or `.get()`", "een `KeyError` voorkomen met `in` of `.get()`"),
    ],
    blocks: [
      { t: "h", id: "overview", text: L("Four data structures", "Vier datastructuren") },
      {
        t: "table",
        head: [L("Structure", "Structuur"), L("Looks like", "Ziet eruit als"), L("Properties", "Eigenschappen")],
        rows: [
          ["list", "`[1, 2, 2]`", L("ordered, by index, can change", "op volgorde, via index, kan veranderen")],
          ["tuple", "`(52.1, 4.3)`", L("ordered, by index, can't change (e.g. coordinates)", "op volgorde, via index, kan niet veranderen (bijv. coördinaten)")],
          ["set", "`{1, 2, 3}`", L("no order, every value only once", "geen volgorde, elke waarde maar één keer")],
          ["dict", "`{\"Ada\": 8.5}`", L("key → value, look up by key", "sleutel → waarde, opzoeken via sleutel")],
        ],
      },
      { t: "h", id: "dict", text: L("Dictionaries", "Dictionaries") },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        code: L(
          `dictionary = {
    "key 1": "value 1",
    "key 2": "value 2",
}

print(dictionary["key 1"])          # this is how you look up a value

dictionary["key 1"] = "new value"   # changes the value of "key 1"
dictionary["key 3"] = "value 3"     # adds a new key-value pair
print(dictionary)
print(len(dictionary), "pairs")`,
          `woordenboek = {
    "sleutel 1": "waarde 1",
    "sleutel 2": "waarde 2",
}

print(woordenboek["sleutel 1"])           # zo lees en haal je waardes op

woordenboek["sleutel 1"] = "nieuwe waarde"  # dit past de waarde aan bij "sleutel 1"
woordenboek["sleutel 3"] = "waarde 3"       # dit voegt een nieuw sleutel-waardepaar toe
print(woordenboek)
print(len(woordenboek), "paren")`
        ),
        tryThis: [
          L("Look up a key that doesn't exist. Which error do you get?", "Zoek een sleutel op die niet bestaat. Welke fout krijg je?"),
          L("Try `dictionary.get(\"key 9\", \"unknown\")`: no error, but a default value.", "Probeer `woordenboek.get(\"sleutel 9\", \"onbekend\")`: geen fout, maar een standaardwaarde."),
        ],
      },
      {
        t: "note",
        kind: "warn",
        text: L(
          "Don't call a variable `dict` (or `list`, `str`, ...): that hides Python's own `dict()` function, and later code using it breaks in confusing ways [@pyfunctions].",
          "Noem een variabele niet `dict` (of `list`, `str`, ...): dat verstopt de eigen `dict()`-functie van Python, en code die die later gebruikt gaat op verwarrende manieren stuk [@pyfunctions]."
        ),
      },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2: looping with items()", "Voorbeeld 2: loopen met items()"),
        code: L(
          `grades = {"Ada": 8.5, "Linus": 6.0, "Grace": 9.1}

for key, value in grades.items():
    print(f"{key} has a {value}")

if "Ada" in grades:          # checks the keys
    print("Ada is in the list")`,
          `cijfers = {"Ada": 8.5, "Linus": 6.0, "Grace": 9.1}

for key, value in cijfers.items():
    print(f"Bij {key} hoort {value}")

if "Ada" in cijfers:          # kijkt naar de sleutels
    print("Ada staat in de lijst")`
        ),
      },
      {
        t: "predict",
        id: "pr1",
        title: L("Counting with a dictionary", "Tellen met een dictionary"),
        code: L(`counts = {}
for fruit in ["apple", "pear", "apple", "kiwi", "apple"]:
    if fruit in counts:
        counts[fruit] += 1
    else:
        counts[fruit] = 1
print(counts)`, `telling = {}
for fruit in ["appel", "peer", "appel", "kiwi", "appel"]:
    if fruit in telling:
        telling[fruit] += 1
    else:
        telling[fruit] = 1
print(telling)`),
        explain: L(
          "The first time a fruit is seen it gets the value 1; after that its value goes up by one. Keys keep the order in which they were first added [@pystdtypes].",
          "De eerste keer dat een fruit voorkomt krijgt hij de waarde 1; daarna gaat zijn waarde steeds één omhoog. Sleutels houden de volgorde waarin ze voor het eerst zijn toegevoegd [@pystdtypes]."
        ),
      },
      {
        t: "exercise",
        id: "phonebook",
        kind: "write",
        title: L("Phone book", "Telefoonboek"),
        task: L(
          "Ask for a name. Print the number from `phone_book`, or `Unknown` if the name isn't in it.",
          "Vraag om een naam. Print het nummer uit `telefoonboek`, of `Onbekend` als de naam er niet in staat."
        ),
        starter: L(`phone_book = {"Ada": "0612345678", "Linus": "0687654321", "Grace": "0611223344"}
`, `telefoonboek = {"Ada": "0612345678", "Linus": "0687654321", "Grace": "0611223344"}
`),
        tests: [
          { label: "Linus", type: "io", stdin: ["Linus"], expect: "0687654321" },
          { label: "Grace", type: "io", stdin: ["Grace"], expect: "0611223344" },
          { label: L("a name that isn't in it", "een naam die er niet in staat"), type: "io", stdin: ["Alan"], expect: L("Unknown", "Onbekend") },
        ],
        hints: [L("`if name in phone_book:` checks the keys.", "`if naam in telefoonboek:` kijkt naar de sleutels.")],
        solution: L(`phone_book = {"Ada": "0612345678", "Linus": "0687654321", "Grace": "0611223344"}
name = input("Name: ")
if name in phone_book:
    print(phone_book[name])
else:
    print("Unknown")`, `telefoonboek = {"Ada": "0612345678", "Linus": "0687654321", "Grace": "0611223344"}
naam = input("Naam: ")
if naam in telefoonboek:
    print(telefoonboek[naam])
else:
    print("Onbekend")`),
        tags: ["dict-key"],
      },
      {
        t: "exercise",
        id: "wordcount",
        kind: "write",
        title: L("Word counter", "Woordenteller"),
        task: L(
          "Ask for a sentence, count how often every word occurs (ignore capitals), and print one line per word, in order of first appearance: `the: 2`.",
          "Vraag om een zin, tel hoe vaak elk woord voorkomt (hoofdletters maken niet uit), en print één regel per woord, in de volgorde waarin ze voor het eerst voorkomen: `de: 2`."
        ),
        starter: "",
        tests: [
          { label: L("the cat and the hat", "de kat en de hoed"), type: "io", stdin: [L("the cat and the hat", "de kat en de hoed")], expect: L("the: 2\ncat: 1\nand: 1\nhat: 1", "de: 2\nkat: 1\nen: 1\nhoed: 1") },
          { label: L("capitals count as the same word", "hoofdletters tellen als hetzelfde woord"), type: "io", stdin: ["Echo echo ECHO"], expect: "echo: 3" },
          { label: L("uses a dictionary", "gebruikt een dictionary"), type: "source", must: ["\\{"] },
        ],
        hints: [
          L("Make the sentence lower case and `split()` it.", "Maak de zin klein en `split()` hem."),
          L("Use the counting pattern from the *Predict* above, then loop with `.items()`.", "Gebruik het tel-patroon uit de *Voorspel* hierboven, en loop daarna met `.items()`."),
        ],
        solution: L(`sentence = input("Sentence: ").lower()
counts = {}
for word in sentence.split():
    if word in counts:
        counts[word] += 1
    else:
        counts[word] = 1
for word, count in counts.items():
    print(f"{word}: {count}")`, `zin = input("Zin: ").lower()
telling = {}
for woord in zin.split():
    if woord in telling:
        telling[woord] += 1
    else:
        telling[woord] = 1
for woord, aantal in telling.items():
    print(f"{woord}: {aantal}")`),
      },
      {
        t: "exercise",
        id: "keyerror",
        kind: "fix",
        title: L("KeyError", "KeyError"),
        task: L("This program crashes. Make it print Anna's grade, without changing the dictionary.", "Dit programma crasht. Laat het het cijfer van Anna printen, zonder de dictionary te veranderen."),
        starter: L(`grades = {"Anna": 7.5, "Bram": 6.8}
print(grades["anna"])`, `cijfers = {"Anna": 7.5, "Bram": 6.8}
print(cijfers["anna"])`),
        tests: [{ label: L("prints 7.5", "print 7.5"), type: "io", expect: "7.5" }],
        hints: [L("Keys must match exactly, including capitals.", "Sleutels moeten precies kloppen, ook de hoofdletters.")],
        solution: L(`grades = {"Anna": 7.5, "Bram": 6.8}
print(grades["Anna"])`, `cijfers = {"Anna": 7.5, "Bram": 6.8}
print(cijfers["Anna"])`),
        tags: ["dict-key"],
      },
      {
        t: "quiz",
        questions: [
          {
            id: "dict-q1",
            q: L("Which data structure fits best for the stock of every product in a shop, looked up by product name?", "Welke datastructuur past het best bij de voorraad van elk product in een winkel, opgezocht via de productnaam?"),
            options: [
              { text: "dict", correct: true, why: L("Product name (key) → stock (value).", "Productnaam (sleutel) → voorraad (waarde).") },
              { text: "list", why: L("A list is looked up by position, not by name.", "Een lijst zoek je op via positie, niet via naam.") },
              { text: "set", why: L("A set only stores values once, without anything attached to them.", "Een set bewaart alleen waardes, zonder iets dat eraan gekoppeld is.") },
            ],
          },
          {
            id: "dict-q2",
            q: L("What does `print(d[\"b\"])` print?", "Wat print `print(d[\"b\"])`?"),
            code: `d = {"a": 1, "b": 2}
d["b"] = 5
d["c"] = 3`,
            options: [
              { text: "`5`", correct: true, why: L("Assigning to an existing key replaces its value.", "Toekennen aan een bestaande sleutel vervangt de waarde.") },
              { text: "`2`", why: L("`d[\"b\"] = 5` replaced the 2.", "`d[\"b\"] = 5` heeft de 2 vervangen."), tag: "variable-overwrite" },
              { text: "`[2, 5]`", why: L("A key has exactly one value.", "Een sleutel heeft precies één waarde.") },
            ],
          },
          {
            id: "dict-q3",
            q: L("What does `\"Ada\" in grades` check?", "Wat controleert `\"Ada\" in cijfers`?"),
            tag: "dict-key",
            options: [
              { text: L("whether `\"Ada\"` is one of the keys", "of `\"Ada\"` één van de sleutels is"), correct: true },
              { text: L("whether `\"Ada\"` is one of the values", "of `\"Ada\"` één van de waardes is"), why: L("`in` on a dictionary only looks at the keys. Use `in grades.values()` for values.", "`in` op een dictionary kijkt alleen naar de sleutels. Gebruik `in cijfers.values()` voor waardes."), tag: "dict-key" },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 11. functions */
  PY.lessons.push({
    id: "functions",
    level: "intermediate",
    title: L("Functions", "Functies"),
    summary: L("Write code once, use it often: def, parameters and return.", "Code één keer schrijven en vaak gebruiken: def, parameters en return."),
    intro: L(
      "Big programs repeat a lot. To keep them clear, repeated code becomes a **function**: you define it once and call it as often as you need. **Parameters** say what goes in, `return` says what comes out.",
      "Grote programma's bevatten veel herhalende code. Om ze overzichtelijk te houden wordt herhaalde code een **functie**: je definieert hem één keer en roept hem zo vaak aan als nodig is. **Parameters** zeggen wat erin gaat, `return` zegt wat eruit komt."
    ),
    goals: [
      L("define a function with parameters and call it with arguments", "een functie met parameters definiëren en aanroepen met argumenten"),
      L("explain the difference between `print` and `return`", "het verschil uitleggen tussen `print` en `return`"),
      L("use the value a function returns", "de waarde gebruiken die een functie teruggeeft"),
      L("trace a function that calls another function", "een functie volgen die een andere functie aanroept"),
    ],
    blocks: [
      { t: "h", id: "def", text: L("Defining and calling", "Definiëren en aanroepen") },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        code: L(
          `def add(a, b):
    c = a + b
    return c

# below we call the function twice with different values
# and store the answers in answer_1 and answer_2
answer_1 = add(9, 21)   # answer_1 becomes 30
answer_2 = add(1, 1)    # answer_2 becomes 2
print(answer_1, answer_2)`,
          `def optellen(a, b):
    c = a + b
    return c

# hieronder roepen wij de functie 2 keer aan met verschillende waardes
# en slaan wij de antwoorden op in antwoord_1 en antwoord_2
antwoord_1 = optellen(9, 21)   # antwoord_1 wordt 30
antwoord_2 = optellen(1, 1)    # antwoord_2 wordt 2
print(antwoord_1, antwoord_2)`
        ),
        tryThis: [
          L("**Step through** it and watch the *Variables* panel: a new box appears when the function is called, and disappears when it returns.", "**Stap er doorheen** en kijk naar het paneel *Variabelen*: er verschijnt een nieuw vakje als de functie wordt aangeroepen, dat verdwijnt bij de `return`."),
        ],
      },
      {
        t: "list",
        items: [
          L("`def` says that a function is defined", "`def` geeft aan dat er een functie gedefinieerd wordt"),
          L("`add` is the name of the function", "`optellen` is de naam van de functie"),
          L("`a` and `b` are the **parameters**; `9` and `21` are the **arguments** you pass in", "`a` en `b` zijn de **parameters**; `9` en `21` zijn de **argumenten** die je meegeeft"),
          L("`c` is a temporary (local) variable that only exists inside the function", "`c` is een tijdelijke (lokale) variabele die alleen in de functie bestaat"),
          L("`return` says what the output is, and ends the function", "`return` geeft aan wat de output is, en beëindigt de functie"),
        ],
      },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2: no parameters, no return", "Voorbeeld 2: geen parameters, geen return"),
        code: L(`def ten_times_hi():
    for i in range(10):   # a for loop inside the function
        print("Hi!")

ten_times_hi()   # here the function is called`, `def tien_keer_hoi():
    for i in range(10):   # een for loop in de functie voor 10 herhalingen
        print("Hoi!")

tien_keer_hoi()   # hier wordt de functie aangeroepen`),
      },
      { t: "h", id: "return", text: L("print or return?", "print of return?") },
      {
        t: "predict",
        id: "pr1",
        code: L(`def double_print(x):
    print(x * 2)

def double_return(x):
    return x * 2

a = double_print(5)
b = double_return(5)
print(a, b)`, `def dubbel_print(x):
    print(x * 2)

def dubbel_return(x):
    return x * 2

a = dubbel_print(5)
b = dubbel_return(5)
print(a, b)`),
        tag: "print-not-return",
        explain: L(
          "`double_print(5)` puts 10 on the screen straight away, but gives back nothing: `None`. `double_return(5)` prints nothing, but gives 10 back, so `b` becomes 10. Use `return` when the rest of the program needs the answer.",
          "`dubbel_print(5)` zet meteen 10 op het scherm, maar geeft niets terug: `None`. `dubbel_return(5)` print niets, maar geeft 10 terug, dus `b` wordt 10. Gebruik `return` als de rest van het programma het antwoord nodig heeft."
        ),
      },
      { t: "h", id: "calling", text: L("Functions calling functions", "Functies die functies aanroepen") },
      {
        t: "p",
        text: L(
          "A function can call another function. The chapter has a braintwister about this: `multiply` should multiply by adding `y` to the result `x` times... but it gives the wrong answer. Can you spot why before you look at the exercise?",
          "Een functie kan een andere functie aanroepen. Het hoofdstuk heeft hier een braintwister over: `vermenigvuldigen` moet vermenigvuldigen door `x` keer `y` bij het resultaat op te tellen... maar het geeft het verkeerde antwoord. Zie je al waarom, voordat je naar de opdracht kijkt?"
        ),
      },
      {
        t: "exercise",
        id: "multiply",
        kind: "fix",
        title: L("The braintwister", "De braintwister"),
        task: L(
          "`multiply(100, 33)` should give 3300, but gives 0. Press **What happens** to see the broken program run, add `print(multiply(3, 4))` at the bottom in your notebook and follow it with extra prints to find out why, then fix it. Keep using `add`.",
          "`vermenigvuldigen(100, 33)` zou 3300 moeten geven, maar geeft 0. Druk op **Wat gebeurt er** om het kapotte programma te zien draaien, zet in je notebook `print(vermenigvuldigen(3, 4))` onderaan en volg het met extra prints om uit te zoeken waarom, en los het dan op. Blijf `optellen` gebruiken."
        ),
        starter: L(`def add(a, b):
    c = a + b
    return c

def multiply(x, y):
    result = 0
    for i in range(x):
        add(result, y)
    return result

print(multiply(100, 33))`, `def optellen(a, b):
    c = a + b
    return c

def vermenigvuldigen(x, y):
    resultaat = 0
    for i in range(x):
        optellen(resultaat, y)
    return resultaat

print(vermenigvuldigen(100, 33))`),
        tests: [
          { label: "100 × 33 = 3300", type: "call", call: L("multiply(100, 33)", "vermenigvuldigen(100, 33)"), expect: "3300" },
          { label: "3 × 4 = 12", type: "call", call: L("multiply(3, 4)", "vermenigvuldigen(3, 4)"), expect: "12" },
          { label: "0 × 5 = 0", type: "call", call: L("multiply(0, 5)", "vermenigvuldigen(0, 5)"), expect: "0" },
          { label: L("still uses `add`", "gebruikt nog steeds `optellen`"), type: "static", require: [L("call:add", "call:optellen")] },
        ],
        hints: [
          L("`add(result, y)` calculates the right sum. But where does that answer go?", "`optellen(resultaat, y)` rekent de goede som uit. Maar waar gaat dat antwoord heen?"),
          L("A returned value has to be stored: `result = add(result, y)`.", "Een teruggegeven waarde moet je bewaren: `resultaat = optellen(resultaat, y)`."),
        ],
        solution: L(`def add(a, b):
    c = a + b
    return c

def multiply(x, y):
    result = 0
    for i in range(x):
        result = add(result, y)
    return result

print(multiply(100, 33))`, `def optellen(a, b):
    c = a + b
    return c

def vermenigvuldigen(x, y):
    resultaat = 0
    for i in range(x):
        resultaat = optellen(resultaat, y)
    return resultaat

print(vermenigvuldigen(100, 33))`),
        tags: ["result-ignored"],
      },
      {
        t: "parsons",
        id: "parsons1",
        task: L("Build a function `area` that returns length × width, and print the area of a 4 by 5 rectangle.", "Bouw een functie `oppervlakte` die lengte × breedte teruggeeft, en print de oppervlakte van een rechthoek van 4 bij 5."),
        code: L(`def area(length, width):
    return length * width
print(area(4, 5))`, `def oppervlakte(lengte, breedte):
    return lengte * breedte
print(oppervlakte(4, 5))`),
        distractors: [L("    print(length * width)", "    print(lengte * breedte)"), L("def area(4, 5):", "def oppervlakte(4, 5):")],
      },
      {
        t: "exercise",
        id: "even",
        kind: "write",
        title: L("is_even", "is_even"),
        task: L("Write a function `is_even(number)` that **returns** `True` for even numbers and `False` for odd numbers.", "Schrijf een functie `is_even(getal)` die `True` **teruggeeft** voor even getallen en `False` voor oneven getallen."),
        starter: L(`def is_even(number):
    `, `def is_even(getal):
    `),
        tests: [
          { label: "is_even(4) → True", type: "call", call: "is_even(4)", expect: "True" },
          { label: "is_even(7) → False", type: "call", call: "is_even(7)", expect: "False" },
          { label: "is_even(0) → True", type: "call", call: "is_even(0)", expect: "True" },
          { label: "is_even(-3) → False", type: "call", call: "is_even(-3)", expect: "False" },
        ],
        hints: [
          L("Remember modulo: a number is even when `number % 2 == 0`.", "Denk aan modulo: een getal is even als `getal % 2 == 0`."),
          L("That comparison already *is* `True` or `False`, so you can `return` it straight away.", "Die vergelijking *is* al `True` of `False`, dus je kunt hem meteen `return`en."),
        ],
        solution: L(`def is_even(number):
    return number % 2 == 0`, `def is_even(getal):
    return getal % 2 == 0`),
        tags: ["print-not-return"],
      },
      {
        t: "exercise",
        id: "largest",
        kind: "write",
        title: L("largest", "grootste"),
        task: L(
          "Write a function `largest(numbers)` that returns the largest number of a list, without `max()`. Then write `average(numbers)` that returns the average.",
          "Schrijf een functie `grootste(getallen)` die het grootste getal van een lijst teruggeeft, zonder `max()`. Schrijf daarna `gemiddelde(getallen)` die het gemiddelde teruggeeft."
        ),
        starter: L(`def largest(numbers):


def average(numbers):
    `, `def grootste(getallen):


def gemiddelde(getallen):
    `),
        tests: [
          { label: "largest([3, 9, 2]) → 9", type: "call", call: L("largest([3, 9, 2])", "grootste([3, 9, 2])"), expect: "9" },
          { label: "largest([-5, -2, -8]) → -2", type: "call", call: L("largest([-5, -2, -8])", "grootste([-5, -2, -8])"), expect: "-2" },
          { label: "average([2, 4, 9]) → 5.0", type: "call", call: L("average([2, 4, 9])", "gemiddelde([2, 4, 9])"), expect: "5.0" },
          { label: L("no `max()`", "geen `max()`"), type: "static", require: ["for"], forbid: ["call:max", "call:sorted", "call:.sort"] },
        ],
        hints: [
          L("`largest` is the *most wanted* pattern from the Loops lesson, inside a function, with `return` at the end.", "`grootste` is het *meest gezocht*-patroon uit de les Loops, in een functie, met `return` aan het eind."),
          L("Average: `sum(numbers) / len(numbers)`.", "Gemiddelde: `sum(getallen) / len(getallen)`."),
        ],
        solution: L(`def largest(numbers):
    best = numbers[0]
    for number in numbers:
        if number > best:
            best = number
    return best

def average(numbers):
    return sum(numbers) / len(numbers)`, `def grootste(getallen):
    beste = getallen[0]
    for getal in getallen:
        if getal > beste:
            beste = getal
    return beste

def gemiddelde(getallen):
    return sum(getallen) / len(getallen)`),
      },
      {
        t: "quiz",
        questions: [
          {
            id: "fn-q1",
            q: L("What does this print?", "Wat print dit?"),
            code: `def f(x):
    return x + 1
    print("hi")

print(f(1))`,
            tag: "return-ends",
            options: [
              { text: "`2`", correct: true, why: L("`return` ends the function, so `print(\"hi\")` never runs.", "`return` beëindigt de functie, dus `print(\"hi\")` draait nooit.") },
              { text: L("`hi` and `2`", "`hi` en `2`"), why: L("Code after `return` in the same function is never reached.", "Code na `return` in dezelfde functie wordt nooit bereikt."), tag: "return-ends" },
              { text: "`1`", why: L("The function returns `x + 1`.", "De functie geeft `x + 1` terug.") },
            ],
          },
          {
            id: "fn-q2",
            q: L("In `def greet(name):`, what is `name`?", "Wat is `naam` in `def groet(naam):`?"),
            options: [
              { text: L("a parameter", "een parameter"), correct: true, why: L("It receives the argument when the function is called: `greet(\"Ada\")`.", "Hij krijgt het argument als de functie wordt aangeroepen: `groet(\"Ada\")`.") },
              { text: L("a return value", "een returnwaarde"), why: L("What comes back is decided by `return`.", "Wat terugkomt bepaalt `return`.") },
              { text: L("a global variable", "een globale variabele"), why: L("Parameters only exist inside the function.", "Parameters bestaan alleen binnen de functie."), tag: "scope" },
            ],
          },
          {
            id: "fn-q3",
            q: L("What does this print?", "Wat print dit?"),
            code: `def greet():
    message = "hello"

greet()
print(message)`,
            tag: "scope",
            options: [
              { text: L("a `NameError`", "een `NameError`"), correct: true, why: L("`message` is local: it only exists while `greet` runs.", "`message` is lokaal: hij bestaat alleen zolang `greet` draait.") },
              { text: "`hello`", why: L("Variables made inside a function disappear when it ends. Return it instead.", "Variabelen die binnen een functie gemaakt worden verdwijnen als hij klaar is. Geef hem terug met `return`."), tag: "scope" },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 12. modules */
  PY.lessons.push({
    id: "modules",
    level: "intermediate",
    title: L("Modules: random and math", "Modules: random en math"),
    summary: L("Use code others wrote: random numbers, maths and more.", "Code gebruiken die anderen schreven: willekeurige getallen, wiskunde en meer."),
    intro: L(
      "Python comes with many **modules**: collections of ready-made functions for common jobs, like random numbers (`random`), maths (`math`) or time (`time`) [@pymodules; @pystdlib]. You load a module with `import`.",
      "Python komt met veel **modules**: verzamelingen kant-en-klare functies voor veelvoorkomende taken, zoals willekeurige getallen (`random`), wiskunde (`math`) of tijd (`time`) [@pymodules; @pystdlib]. Je laadt een module met `import`."
    ),
    goals: [
      L("import a module and use its functions", "een module importeren en de functies ervan gebruiken"),
      L("make random choices with `randint`, `choice` and `shuffle`", "willekeurige keuzes maken met `randint`, `choice` en `shuffle`"),
      L("use `math.sqrt`, `math.pi` and rounding", "`math.sqrt`, `math.pi` en afronden gebruiken"),
    ],
    blocks: [
      { t: "h", id: "random", text: "random" },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        code: L(
          `import random

x = random.randint(1, 100)   # a random int from 1 to 100 (both included!)
dice = random.randint(1, 6)
print(x, dice)

colours = ["red", "green", "blue"]
print(random.choice(colours))   # one random element
random.shuffle(colours)          # shuffles the list itself
print(colours)`,
          `import random

x = random.randint(1, 100)   # een willekeurige int van 1 tot en met 100
dobbel = random.randint(1, 6)
print(x, dobbel)

kleuren = ["rood", "groen", "blauw"]
print(random.choice(kleuren))   # één willekeurig element
random.shuffle(kleuren)          # husselt de lijst zelf
print(kleuren)`
        ),
        tryThis: [L("Run it a few times in your notebook. What changes?", "Voer het een paar keer uit in je notebook. Wat verandert er?")],
      },
      {
        t: "note",
        kind: "warn",
        text: L(
          "`random.randint(1, 6)` **includes** 6, but `range(1, 6)` stops at 5. Two functions, two rules: check the documentation when you're not sure.",
          "`random.randint(1, 6)` doet 6 **wel** mee, maar `range(1, 6)` stopt bij 5. Twee functies, twee regels: kijk in de documentatie als je het niet zeker weet."
        ),
      },
      { t: "h", id: "math", text: "math" },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2", "Voorbeeld 2"),
        code: L(
          `import math

print(math.sqrt(16))      # square root
print(math.pi)
print(math.floor(2.7), math.ceil(2.1))   # round down / up
print(round(2.567, 1))    # round is built in, no import needed

from math import sqrt     # only import what you need...
print(sqrt(2))            # ...then you don't need "math."`,
          `import math

print(math.sqrt(16))      # wortel
print(math.pi)
print(math.floor(2.7), math.ceil(2.1))   # naar beneden / boven afronden
print(round(2.567, 1))    # round is ingebouwd, geen import nodig

from math import sqrt     # importeer alleen wat je nodig hebt...
print(sqrt(2))            # ...dan hoef je geen "math." te schrijven`
        ),
      },
      {
        t: "note",
        kind: "jupyter",
        text: L(
          "Modules like `numpy` and `matplotlib` don't come with Python: you install them with `pip install numpy matplotlib` (preferably in a *venv*, see the chapter) [@pyvenv]. Google Colab has them already installed.",
          "Modules zoals `numpy` en `matplotlib` zitten niet standaard in Python: je installeert ze met `pip install numpy matplotlib` (het liefst in een *venv*, zie het hoofdstuk) [@pyvenv]. In Google Colab zijn ze al geïnstalleerd."
        ),
      },
      {
        t: "code",
        id: "game",
        title: L("Example 3: guess the number", "Voorbeeld 3: raad het getal"),
        runs: [["10", "3", "5"]],
        code: L(
          `import random

secret = random.randint(1, 20)
tries = 0
while True:
    guess = int(input("Guess (1-20): "))
    tries += 1
    if guess < secret:
        print("Higher!")
    elif guess > secret:
        print("Lower!")
    else:
        print(f"Correct in {tries} tries!")
        break`,
          `import random

geheim = random.randint(1, 20)
pogingen = 0
while True:
    gok = int(input("Gok (1-20): "))
    pogingen += 1
    if gok < geheim:
        print("Hoger!")
    elif gok > geheim:
        print("Lager!")
    else:
        print(f"Goed in {pogingen} pogingen!")
        break`
        ),
        tryThis: [L("What is the smartest first guess? How many guesses do you need at most?", "Wat is de slimste eerste gok? Hoeveel gokken heb je maximaal nodig?")],
      },
      {
        t: "exercise",
        id: "dice",
        kind: "write",
        title: L("Dice", "Dobbelstenen"),
        task: L(
          "Write a function `throw()` that returns a random number from 1 to 6, and a function `throw_two()` that returns the sum of two throws.",
          "Schrijf een functie `gooi()` die een willekeurig getal van 1 tot en met 6 teruggeeft, en een functie `gooi_twee()` die de som van twee worpen teruggeeft."
        ),
        starter: `import random

`,
        tests: [
          { label: L("`throw()` always gives 1 to 6", "`gooi()` geeft altijd 1 tot en met 6"), type: "expr", expr: L("all(1 <= throw() <= 6 for _ in range(300))", "all(1 <= gooi() <= 6 for _ in range(300))") },
          { label: L("`throw()` gives every number 1 to 6", "`gooi()` geeft elk getal van 1 tot en met 6"), type: "expr", expr: L("set(throw() for _ in range(300)) == {1, 2, 3, 4, 5, 6}", "set(gooi() for _ in range(300)) == {1, 2, 3, 4, 5, 6}") },
          { label: L("`throw_two()` gives 2 to 12", "`gooi_twee()` geeft 2 tot en met 12"), type: "expr", expr: L("set(throw_two() for _ in range(2000)) == set(range(2, 13))", "set(gooi_twee() for _ in range(2000)) == set(range(2, 13))") },
          { label: L("`throw_two()` uses `throw()`", "`gooi_twee()` gebruikt `gooi()`"), type: "static", require: [L("call:throw", "call:gooi")] },
        ],
        hints: [
          L("`return random.randint(1, 6)`", "`return random.randint(1, 6)`"),
          L("Two throws: `return throw() + throw()`. (Why is that different from `random.randint(2, 12)`?)", "Twee worpen: `return gooi() + gooi()`. (Waarom is dat iets anders dan `random.randint(2, 12)`?)"),
        ],
        solution: L(`import random

def throw():
    return random.randint(1, 6)

def throw_two():
    return throw() + throw()`, `import random

def gooi():
    return random.randint(1, 6)

def gooi_twee():
    return gooi() + gooi()`),
      },
      {
        t: "exercise",
        id: "distance",
        kind: "write",
        title: L("Distance", "Afstand"),
        task: L(
          "Write `distance(x1, y1, x2, y2)` that returns the distance between two points with Pythagoras: the square root of (x2 − x1)² + (y2 − y1)².",
          "Schrijf `afstand(x1, y1, x2, y2)` die de afstand tussen twee punten teruggeeft met Pythagoras: de wortel van (x2 − x1)² + (y2 − y1)²."
        ),
        starter: `import math

`,
        tests: [
          { label: L("from (0, 0) to (3, 4) is 5", "van (0, 0) naar (3, 4) is 5"), type: "call", call: L("distance(0, 0, 3, 4)", "afstand(0, 0, 3, 4)"), expect: "5.0" },
          { label: L("from (1, 1) to (1, 1) is 0", "van (1, 1) naar (1, 1) is 0"), type: "call", call: L("distance(1, 1, 1, 1)", "afstand(1, 1, 1, 1)"), expect: "0.0" },
          { label: L("from (-2, 3) to (4, -5) is 10", "van (-2, 3) naar (4, -5) is 10"), type: "call", call: L("distance(-2, 3, 4, -5)", "afstand(-2, 3, 4, -5)"), expect: "10.0" },
        ],
        hints: [L("`math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)`", "`math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)`")],
        solution: L(`import math

def distance(x1, y1, x2, y2):
    return math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)`, `import math

def afstand(x1, y1, x2, y2):
    return math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)`),
      },
      {
        t: "quiz",
        questions: [
          {
            id: "mod-q1",
            q: L("Which numbers can `random.randint(1, 3)` give?", "Welke getallen kan `random.randint(1, 3)` geven?"),
            tag: "range-end",
            options: [
              { text: "1, 2, 3", correct: true, why: L("`randint` includes both ends.", "`randint` doet beide grenzen mee.") },
              { text: "1, 2", why: L("That's how `range` works, but `randint` includes the end.", "Zo werkt `range`, maar `randint` doet het einde wel mee.") },
              { text: "0, 1, 2, 3", why: L("It starts at the first number you give.", "Hij begint bij het eerste getal dat je geeft.") },
            ],
          },
          {
            id: "mod-q2",
            q: L("`import math` is at the top. Which line works?", "Bovenaan staat `import math`. Welke regel werkt?"),
            options: [
              { code: "print(math.sqrt(9))", correct: true },
              { code: "print(sqrt(9))", why: L("After `import math` you have to write `math.sqrt`. Only `from math import sqrt` lets you write `sqrt` alone.", "Na `import math` moet je `math.sqrt` schrijven. Alleen `from math import sqrt` laat je `sqrt` los schrijven.") },
              { code: "print(Math.sqrt(9))", why: L("Module names are case-sensitive: `math`.", "Modulenamen letten op hoofdletters: `math`."), tag: "case-sensitive" },
            ],
          },
        ],
      },
    ],
  });
})();
