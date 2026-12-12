/*
 * lessons-advanced.js: lessons 13–16 (Advanced), following chapter 11 "Python":
 * list comprehension, files, errors, object-oriented programming.
 * The format is explained at the top of lessons-basics.js.
 */
window.PY = window.PY || {};
PY.lessons = PY.lessons || [];

(function () {
  const L = (en, nl) => ({ en, nl });

  /* ================================================================ 13. list comprehension */
  PY.lessons.push({
    id: "comprehension",
    level: "advanced",
    title: L("List comprehension", "List comprehension"),
    summary: L("Build a list from a loop in one line.", "Een lijst bouwen met een loop, in één regel."),
    intro: L(
      "A **list comprehension** combines a list and a `for` loop into one short line. It doesn't do anything a normal loop can't, but it's shorter and very common in Python code.",
      "Een **list comprehension** combineert een lijst en een `for`-loop tot één korte regel. Hij kan niets wat een gewone loop niet kan, maar hij is korter en komt heel veel voor in Python-code."
    ),
    goals: [
      L("read a list comprehension and write it as a normal loop", "een list comprehension lezen en als gewone loop schrijven"),
      L("transform every element: `[x * 2 for x in ...]`", "elk element omzetten: `[x * 2 for x in ...]`"),
      L("filter with `if`: `[x for x in ... if x > 0]`", "filteren met `if`: `[x for x in ... if x > 0]`"),
    ],
    blocks: [
      { t: "h", id: "syntax", text: L("From loop to one line", "Van loop naar één regel") },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1: the same list, twice", "Voorbeeld 1: twee keer dezelfde lijst"),
        code: L(
          `# with a normal loop
cubes = []
for x in range(11):
    cubes.append(x ** 3)
print(cubes)

# with a list comprehension
cubes = [x ** 3 for x in range(11)]
print(cubes)`,
          `# met een gewone loop
derde_macht = []
for x in range(11):
    derde_macht.append(x ** 3)
print(derde_macht)

# met een list comprehension
derde_macht = [x ** 3 for x in range(11)]
print(derde_macht)`
        ),
        tryThis: [L("Change it to the squares from 1 to 20.", "Verander het in de kwadraten van 1 tot en met 20.")],
      },
      {
        t: "p",
        text: L(
          "Read `[x ** 3 for x in range(11)]` from the middle: *for every `x` in `range(11)`, put `x ** 3` in the list*. The part before `for` says **what** goes in the list [@pydatastructs].",
          "Lees `[x ** 3 for x in range(11)]` vanuit het midden: *voor elke `x` in `range(11)`, zet `x ** 3` in de lijst*. Het deel vóór `for` zegt **wat** er in de lijst komt [@pydatastructs]."
        ),
      },
      { t: "h", id: "filter", text: L("Filtering with if", "Filteren met if") },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2", "Voorbeeld 2"),
        code: L(
          `numbers = [4, -2, 7, 0, -9, 12]
positive = [n for n in numbers if n > 0]
print(positive)

names = ["ada", "linus", "grace"]
print([name.capitalize() for name in names])
print([len(name) for name in names])`,
          `getallen = [4, -2, 7, 0, -9, 12]
positief = [g for g in getallen if g > 0]
print(positief)

namen = ["ada", "linus", "grace"]
print([naam.capitalize() for naam in namen])
print([len(naam) for naam in namen])`
        ),
      },
      {
        t: "predict",
        id: "pr1",
        code: `print([x * 2 for x in range(5) if x != 2])`,
        tag: "range-end",
        explain: L("`range(5)` gives 0–4. The `if` skips 2, and the rest is doubled: 0, 2, 6, 8.", "`range(5)` geeft 0–4. De `if` slaat 2 over, en de rest wordt verdubbeld: 0, 2, 6, 8."),
      },
      {
        t: "exercise",
        id: "evensquares",
        kind: "write",
        title: L("Even squares", "Even kwadraten"),
        task: L("Make `squares`: the squares of all **even** numbers from 1 to 20, with one list comprehension.", "Maak `kwadraten`: de kwadraten van alle **even** getallen van 1 tot en met 20, met één list comprehension."),
        starter: "",
        tests: [
          { label: L("the list is right", "de lijst klopt"), type: "expr", expr: L("squares == [4, 16, 36, 64, 100, 144, 196, 256, 324, 400]", "kwadraten == [4, 16, 36, 64, 100, 144, 196, 256, 324, 400]"), show: L("squares", "kwadraten") },
          { label: L("uses a list comprehension", "gebruikt een list comprehension"), type: "static", require: ["listcomp"] },
        ],
        hints: [L("`[x ** 2 for x in range(1, 21) if ...]`: how do you test that `x` is even?", "`[x ** 2 for x in range(1, 21) if ...]`: hoe test je of `x` even is?")],
        solution: L(`squares = [x ** 2 for x in range(1, 21) if x % 2 == 0]
print(squares)`, `kwadraten = [x ** 2 for x in range(1, 21) if x % 2 == 0]
print(kwadraten)`),
      },
      {
        t: "exercise",
        id: "longwords",
        kind: "write",
        title: L("Long words", "Lange woorden"),
        task: L(
          "Write `long_words(sentence)` that returns a list of the words with more than 3 letters, in capitals. `long_words(\"the quick brown fox\")` gives `['QUICK', 'BROWN']`.",
          "Schrijf `lange_woorden(zin)` die een lijst teruggeeft met de woorden van meer dan 3 letters, in hoofdletters. `lange_woorden(\"de snelle bruine vos\")` geeft `['SNELLE', 'BRUINE']`."
        ),
        starter: L(`def long_words(sentence):
    return `, `def lange_woorden(zin):
    return `),
        tests: [
          { label: L("the quick brown fox", "de snelle bruine vos"), type: "call", call: L("long_words('the quick brown fox')", "lange_woorden('de snelle bruine vos')"), expect: L("['QUICK', 'BROWN']", "['SNELLE', 'BRUINE']") },
          { label: L("no long words", "geen lange woorden"), type: "call", call: L("long_words('a bb ccc')", "lange_woorden('a bb ccc')"), expect: "[]" },
          { label: L("uses a list comprehension", "gebruikt een list comprehension"), type: "static", require: ["listcomp"] },
        ],
        hints: [L("Loop over `sentence.split()`; filter with `if len(word) > 3`; transform with `word.upper()`.", "Loop over `zin.split()`; filter met `if len(woord) > 3`; zet om met `woord.upper()`.")],
        solution: L(`def long_words(sentence):
    return [word.upper() for word in sentence.split() if len(word) > 3]`, `def lange_woorden(zin):
    return [woord.upper() for woord in zin.split() if len(woord) > 3]`),
      },
      {
        t: "quiz",
        questions: [
          {
            id: "lc-q1",
            q: L("Which loop does the same as `[n + 1 for n in numbers]`?", "Welke loop doet hetzelfde als `[g + 1 for g in getallen]`?"),
            options: [
              { code: L("result = []\nfor n in numbers:\n    result.append(n + 1)", "resultaat = []\nfor g in getallen:\n    resultaat.append(g + 1)"), correct: true, why: L("A comprehension always makes a **new** list.", "Een comprehension maakt altijd een **nieuwe** lijst.") },
              { code: L("for n in numbers:\n    n += 1", "for g in getallen:\n    g += 1"), why: L("This only changes copies and makes no list at all.", "Dit verandert alleen kopieën en maakt helemaal geen lijst."), tag: "loop-copy" },
            ],
          },
          {
            id: "lc-q2",
            q: L("What is `[c for c in \"hello\" if c in \"aeiou\"]`?", "Wat is `[c for c in \"hallo\" if c in \"aeiou\"]`?"),
            options: [
              { text: L("`['e', 'o']`", "`['a', 'o']`"), correct: true, why: L("Only the vowels pass the `if`.", "Alleen de klinkers komen door de `if`.") },
              { text: L("`2`", "`2`"), why: L("A comprehension gives a list, not a count. (`len(...)` of it would be 2.)", "Een comprehension geeft een lijst, geen aantal. (`len(...)` ervan zou 2 zijn.)") },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 14. files */
  const sampleFile = L("Line one\nLine two\nLine three\n", "Regel één\nRegel twee\nRegel drie\n");
  PY.lessons.push({
    id: "files",
    level: "advanced",
    title: L("Files", "Bestanden"),
    summary: L("Read and write text files, the safe way with `with`.", "Tekstbestanden lezen en schrijven, op de veilige manier met `with`."),
    intro: L(
      "Programs become really useful when they can read and write files: saved scores, settings, data. On this site every example has its own folder with practice files, just like the folder of your notebook.",
      "Programma's worden echt nuttig als ze bestanden kunnen lezen en schrijven: opgeslagen scores, instellingen, data. Op deze site heeft elk voorbeeld een eigen map met oefenbestanden, net als de map van je notebook."
    ),
    goals: [
      L("open, read and close a file", "een bestand openen, lezen en sluiten"),
      L("use `with` so the file is always closed", "`with` gebruiken zodat het bestand altijd gesloten wordt"),
      L("read a file line by line, and remove the extra newline with `strip()`", "een bestand regel voor regel lezen, en de extra newline weghalen met `strip()`"),
      L("explain the difference between the modes `\"r\"`, `\"a\"` and `\"w\"`", "het verschil uitleggen tussen de modi `\"r\"`, `\"a\"` en `\"w\"`"),
    ],
    blocks: [
      { t: "h", id: "read", text: L("Reading", "Lezen") },
      {
        t: "p",
        text: L(
          "A file must be **opened** first, and **closed** when you're done (otherwise changes may not be saved, and other programs can't use it). The file has to be in the same folder as your code or notebook.",
          "Een bestand moet eerst **geopend** worden, en **gesloten** als je klaar bent (anders worden wijzigingen misschien niet opgeslagen, en kunnen andere programma's er niet bij). Het bestand moet in dezelfde map staan als je code of notebook."
        ),
      },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        files: { "test.txt": sampleFile },
        code: L(`f = open("test.txt")   # opens the file
print(f.read())        # shows the contents
f.close()              # closes the file`, `f = open("test.txt")   # opent het bestand
print(f.read())        # vertoont de inhoud
f.close()              # sluit het bestand`),
      },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2: with, line by line", "Voorbeeld 2: with, regel voor regel"),
        files: { "test.txt": sampleFile },
        code: L(`with open("test.txt") as file:
    for line in file:
        print(line)`, `with open("test.txt") as bestand:
    for regel in bestand:
        print(regel)`),
        tryThis: [
          L("Why is there an empty line between the lines? (Every line ends with a newline `\\n`, and `print` adds another.) Fix it with `print(line.strip())`.", "Waarom staat er een lege regel tussen de regels? (Elke regel eindigt met een newline `\\n`, en `print` voegt er nog één toe.) Los het op met `print(regel.strip())`."),
          L("Count the lines with a counter.", "Tel de regels met een counter."),
        ],
      },
      {
        t: "p",
        text: L(
          "`with` closes the file automatically at the end of the block, even when an error happens [@pyio]. Use it whenever the work with the file fits in one block.",
          "`with` sluit het bestand automatisch aan het eind van het blok, ook als er een fout optreedt [@pyio]. Gebruik het altijd als het werk met het bestand in één blok past."
        ),
      },
      { t: "h", id: "write", text: L("Writing: \"a\" and \"w\"", "Schrijven: \"a\" en \"w\"") },
      {
        t: "table",
        head: [L("Mode", "Modus"), L("Meaning", "Betekenis"), L("If the file doesn't exist", "Als het bestand niet bestaat")],
        rows: [
          [L("`\"r\"` (or nothing)", "`\"r\"` (of niets)"), L("read", "lezen"), "`FileNotFoundError`"],
          ["`\"a\"`", L("append: add at the end", "append: toevoegen aan het einde"), L("it's created", "wordt aangemaakt")],
          ["`\"w\"`", L("write: **empty the file**, then write", "write: **maak het bestand leeg**, schrijf dan"), L("it's created", "wordt aangemaakt")],
        ],
      },
      {
        t: "code",
        id: "ex3",
        title: L("Example 3", "Voorbeeld 3"),
        files: { "test.txt": sampleFile },
        code: L(
          `with open("test.txt", "a") as file:
    file.write("This is added to the file.\\n")

with open("test.txt") as file:
    print(file.read())`,
          `with open("test.txt", "a") as bestand:
    bestand.write("Dit wordt aan het bestand toegevoegd.\\n")

with open("test.txt") as bestand:
    print(bestand.read())`
        ),
        tryThis: [L("`write` doesn't add a newline by itself. Remove the `\\n` and run it: what happens?", "`write` zet zelf geen newline. Haal de `\\n` weg en voer het uit: wat gebeurt er?")],
      },
      {
        t: "predict",
        id: "pr1",
        files: { "test.txt": sampleFile },
        code: L(`with open("test.txt", "w") as file:
    file.write("New!")

with open("test.txt") as file:
    print(file.read())`, `with open("test.txt", "w") as bestand:
    bestand.write("Nieuw!")

with open("test.txt") as bestand:
    print(bestand.read())`),
        tag: "file-mode",
        explain: L(
          "`\"w\"` empties the file before writing. The three old lines are gone. (With `\"w\"` you can also create a new file.)",
          "`\"w\"` maakt het bestand leeg voordat er geschreven wordt. De drie oude regels zijn weg. (Met `\"w\"` kun je ook een nieuw bestand maken.)"
        ),
      },
      {
        t: "exercise",
        id: "countlines",
        kind: "write",
        title: L("How many names?", "Hoeveel namen?"),
        task: L(
          "The file `names.txt` has one name per line. Print how many names there are, and then the names in alphabetical order, one per line, without empty lines.",
          "Het bestand `namen.txt` heeft één naam per regel. Print hoeveel namen het zijn, en daarna de namen op alfabetische volgorde, één per regel, zonder lege regels."
        ),
        files: L({ "names.txt": "Linus\nAda\nGrace\nAlan\n" }, { "namen.txt": "Linus\nAda\nGrace\nAlan\n" }),
        starter: "",
        tests: [
          { label: L("count and names", "aantal en namen"), type: "io", expect: "4\nAda\nAlan\nGrace\nLinus" },
          { label: L("reads the file with `with`", "leest het bestand met `with`"), type: "static", require: ["with"] },
        ],
        hints: [
          L("Collect the names in a list: `names.append(line.strip())`.", "Verzamel de namen in een lijst: `namen.append(regel.strip())`."),
          L("After the `with` block: `len(names)`, `names.sort()` and a loop to print.", "Na het `with`-blok: `len(namen)`, `namen.sort()` en een loop om te printen."),
        ],
        solution: L(`names = []
with open("names.txt") as file:
    for line in file:
        names.append(line.strip())
names.sort()
print(len(names))
for name in names:
    print(name)`, `namen = []
with open("namen.txt") as bestand:
    for regel in bestand:
        namen.append(regel.strip())
namen.sort()
print(len(namen))
for naam in namen:
    print(naam)`),
      },
      {
        t: "exercise",
        id: "log",
        kind: "fix",
        title: L("The score log", "Het scorelogboek"),
        task: L(
          "This program should add three scores to `scores.txt`, so that the file ends with three lines (`10`, `25`, `7`). But only one remains. Fix it.",
          "Dit programma moet drie scores toevoegen aan `scores.txt`, zodat het bestand eindigt met drie regels (`10`, `25`, `7`). Maar er blijft er maar één over. Los het op."
        ),
        starter: `for score in [10, 25, 7]:
    with open("scores.txt", "w") as f:
        f.write(str(score))`,
        tests: [
          { label: L("`scores.txt` holds three lines", "`scores.txt` bevat drie regels"), type: "expr", expr: "open('scores.txt').read().split() == ['10', '25', '7']", show: "open('scores.txt').read()" },
          { label: L("one score per line", "één score per regel"), type: "expr", expr: "open('scores.txt').read() == '10\\n25\\n7\\n'", show: "open('scores.txt').read()" },
        ],
        hints: [
          L("Which mode empties the file every time it's opened?", "Welke modus maakt het bestand leeg elke keer dat het geopend wordt?"),
          L("`write` doesn't add a newline: `f.write(str(score) + \"\\n\")`.", "`write` zet geen newline: `f.write(str(score) + \"\\n\")`."),
        ],
        solution: `for score in [10, 25, 7]:
    with open("scores.txt", "a") as f:
        f.write(str(score) + "\\n")`,
        tags: ["file-mode"],
      },
      {
        t: "quiz",
        questions: [
          {
            id: "file-q1",
            q: L("`data.txt` holds 100 lines. What's in it after `open(\"data.txt\", \"w\").close()`?", "`data.txt` bevat 100 regels. Wat staat erin na `open(\"data.txt\", \"w\").close()`?"),
            tag: "file-mode",
            options: [
              { text: L("nothing: the file is empty", "niets: het bestand is leeg"), correct: true, why: L("Opening with `\"w\"` empties the file right away.", "Openen met `\"w\"` maakt het bestand meteen leeg.") },
              { text: L("still the 100 lines", "nog steeds de 100 regels"), why: L("Nothing was written, but `\"w\"` already wiped the file when opening.", "Er is niets geschreven, maar `\"w\"` heeft het bestand bij het openen al leeggemaakt."), tag: "file-mode" },
            ],
          },
          {
            id: "file-q2",
            q: L("Why use `with open(...) as f:`?", "Waarom `with open(...) as f:` gebruiken?"),
            options: [
              { text: L("the file is closed automatically, even after an error", "het bestand wordt automatisch gesloten, ook na een fout"), correct: true },
              { text: L("it reads faster", "het leest sneller"), why: L("Speed is the same; it's about closing the file safely.", "De snelheid is hetzelfde; het gaat om het veilig sluiten van het bestand.") },
              { text: L("without `with` you can't write", "zonder `with` kun je niet schrijven"), why: L("`open(...)` + `close()` works too, as long as you don't forget `close()`.", "`open(...)` + `close()` werkt ook, als je `close()` maar niet vergeet.") },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 15. errors */
  PY.lessons.push({
    id: "errors",
    level: "advanced",
    title: L("Errors and try/except", "Errors en try/except"),
    summary: L("Read error messages, and catch errors so your program keeps working.", "Foutmeldingen lezen, en fouten opvangen zodat je programma blijft werken."),
    intro: L(
      "A program shouldn't crash just because a user typed a letter instead of a number. With **error handling** (`try` / `except`) your program catches the error and reacts to it, instead of stopping with a red message.",
      "Een programma moet niet crashen alleen omdat een gebruiker een letter typte in plaats van een getal. Met **error handling** (`try` / `except`) vangt je programma de fout op en reageert erop, in plaats van te stoppen met een rode melding."
    ),
    goals: [
      L("read a traceback: the kind of error and the line", "een traceback lezen: de soort fout en de regel"),
      L("name common errors: `ValueError`, `TypeError`, `NameError`, `IndexError`, `KeyError`, `ZeroDivisionError`", "veelvoorkomende fouten noemen: `ValueError`, `TypeError`, `NameError`, `IndexError`, `KeyError`, `ZeroDivisionError`"),
      L("catch errors with `try` / `except`, and know when `else` and `finally` run", "fouten opvangen met `try` / `except`, en weten wanneer `else` en `finally` draaien"),
      L("keep asking for input until it is valid", "blijven vragen om invoer totdat die geldig is"),
    ],
    blocks: [
      { t: "h", id: "read", text: L("Reading an error", "Een fout lezen") },
      {
        t: "p",
        text: L(
          "Read a traceback from the **bottom**: the last line says the *kind* of error and what's wrong. Above it you see the line where it happened (and, if functions were called, how you got there).",
          "Lees een traceback van **onder** naar boven: de laatste regel zegt de *soort* fout en wat er mis is. Daarboven zie je de regel waar het gebeurde (en, als er functies aangeroepen werden, hoe je daar kwam)."
        ),
      },
      {
        t: "table",
        head: [L("Error", "Fout"), L("Typical cause", "Typische oorzaak"), L("Example", "Voorbeeld")],
        rows: [
          ["`SyntaxError`", L("the code can't be read: missing `:`, quote or bracket", "de code is niet te lezen: missende `:`, aanhalingsteken of haakje"), "`if x == 3`"],
          ["`NameError`", L("unknown name: typo or not created yet", "onbekende naam: typfout of nog niet gemaakt"), "`print(scroe)`"],
          ["`TypeError`", L("wrong type for an operation", "verkeerd type voor een bewerking"), "`\"5\" + 3`"],
          ["`ValueError`", L("right type, wrong value", "goed type, verkeerde waarde"), "`int(\"abc\")`"],
          ["`IndexError`", L("index outside the list", "index buiten de lijst"), "`[1, 2][5]`"],
          ["`KeyError`", L("key not in the dictionary", "sleutel niet in de dictionary"), "`{\"a\": 1}[\"b\"]`"],
          ["`ZeroDivisionError`", L("division by zero", "delen door nul"), "`5 / 0`"],
          ["`FileNotFoundError`", L("the file doesn't exist", "het bestand bestaat niet"), "`open(\"nope.txt\")`"],
        ],
      },
      { t: "h", id: "try", text: L("try and except", "try en except") },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        runs: [["8", "2"], ["8", "0"], L(["eight", "2"], ["acht", "2"])],
        code: L(
          `try:
    num1 = int(input("First number: "))
    num2 = int(input("Second number: "))
    x = num1 / num2
    print(x)
except ValueError:
    print("Enter a whole number!")
except ZeroDivisionError:
    print("Dividing by 0 is not allowed.")
except Exception:
    print("Unknown error.")`,
          `try:
    num1 = int(input("Eerste getal: "))
    num2 = int(input("Tweede getal: "))
    x = num1 / num2
    print(x)
except ValueError:
    print("Voer een geheel getal in!")
except ZeroDivisionError:
    print("Delen door 0 is niet toegestaan.")
except Exception:
    print("Onbekende error.")`
        ),
        tryThis: [
          L("Look at all three recorded runs: with `8` and `2`, with `8` and `0`, and with `eight`.", "Bekijk alle drie opgenomen uitvoeringen: met `8` en `2`, met `8` en `0`, en met `acht`."),
          L("Step through it with `8` and `0`: which lines are skipped once the error happens?", "Stap erdoorheen met `8` en `0`: welke regels worden overgeslagen zodra de fout gebeurt?"),
        ],
      },
      {
        t: "p",
        text: L(
          "Python runs the `try` block. As soon as an error happens, the rest of the `try` block is **skipped**, and Python looks for the first `except` that matches the kind of error [@pyerrors]. `except Exception:` catches every other error.",
          "Python voert het `try`-blok uit. Zodra er een fout gebeurt, wordt de rest van het `try`-blok **overgeslagen**, en zoekt Python de eerste `except` die bij de soort fout past [@pyerrors]. `except Exception:` vangt elke andere fout op."
        ),
      },
      { t: "h", id: "else", text: L("else and finally", "else en finally") },
      {
        t: "predict",
        id: "pr1",
        code: L(`try:
    x = 8 / 2
except ZeroDivisionError:
    print("dividing by zero")
else:
    print("it worked:", x)
finally:
    print("done")`, `try:
    x = 8 / 2
except ZeroDivisionError:
    print("delen door nul")
else:
    print("gelukt:", x)
finally:
    print("klaar")`),
        tag: "except-else",
        explain: L(
          "`else` after `except` runs only when the `try` had **no** error. `finally` always runs, error or not, and is used for clean-up [@pyerrors]. So `else` is *not* a catch-all for other errors: use `except Exception:` for that.",
          "`else` na `except` draait alleen als de `try` **geen** fout had. `finally` draait altijd, fout of niet, en wordt gebruikt om op te ruimen [@pyerrors]. `else` is dus *geen* vangnet voor andere fouten: daarvoor gebruik je `except Exception:`."
        ),
      },
      {
        t: "exercise",
        id: "elsebug",
        kind: "fix",
        title: L("Unknown error?", "Onbekende error?"),
        task: L(
          "This version prints `Unknown error.` even when the division works. Fix it so that every case prints exactly one line: the answer, or the right message.",
          "Deze versie print `Onbekende error.` ook als het delen gewoon lukt. Los het op zodat elk geval precies één regel print: het antwoord, of de goede melding."
        ),
        starter: L(`try:
    num1 = int(input("First number: "))
    num2 = int(input("Second number: "))
    x = num1 / num2
    print(x)
except ValueError:
    print("Enter a whole number!")
except ZeroDivisionError:
    print("Dividing by 0 is not allowed.")
else:
    print("Unknown error.")`, `try:
    num1 = int(input("Eerste getal: "))
    num2 = int(input("Tweede getal: "))
    x = num1 / num2
    print(x)
except ValueError:
    print("Voer een geheel getal in!")
except ZeroDivisionError:
    print("Delen door 0 is niet toegestaan.")
else:
    print("Onbekende error.")`),
        tests: [
          { label: L("8 and 2 → only 4.0", "8 en 2 → alleen 4.0"), type: "io", stdin: ["8", "2"], expect: "4.0" },
          { label: L("8 and 0 → the zero message", "8 en 0 → de nul-melding"), type: "io", stdin: ["8", "0"], expect: L("Dividing by 0 is not allowed.", "Delen door 0 is niet toegestaan.") },
          { label: L("letters → the whole-number message", "letters → de geheel-getal-melding"), type: "io", stdin: [L("eight", "acht"), "2"], expect: L("Enter a whole number!", "Voer een geheel getal in!") },
        ],
        hints: [
          L("When does an `else` after `except` run? Check the *Predict* above.", "Wanneer draait een `else` na `except`? Kijk bij de *Voorspel* hierboven."),
          L("To catch all other errors, write `except Exception:` instead of `else:`.", "Om alle andere fouten op te vangen schrijf je `except Exception:` in plaats van `else:`."),
        ],
        solution: L(`try:
    num1 = int(input("First number: "))
    num2 = int(input("Second number: "))
    x = num1 / num2
    print(x)
except ValueError:
    print("Enter a whole number!")
except ZeroDivisionError:
    print("Dividing by 0 is not allowed.")
except Exception:
    print("Unknown error.")`, `try:
    num1 = int(input("Eerste getal: "))
    num2 = int(input("Tweede getal: "))
    x = num1 / num2
    print(x)
except ValueError:
    print("Voer een geheel getal in!")
except ZeroDivisionError:
    print("Delen door 0 is niet toegestaan.")
except Exception:
    print("Onbekende error.")`),
        tags: ["except-else"],
      },
      {
        t: "exercise",
        id: "askagain",
        kind: "write",
        title: L("Keep asking", "Blijf vragen"),
        task: L(
          "Keep asking for a whole number until the user types one. After every wrong try print `That is not a whole number.`; at the end print `You chose 7` (with the number). This is the extension the chapter leaves to you!",
          "Blijf om een geheel getal vragen tot de gebruiker er één intypt. Print na elke foute poging `Dat is geen geheel getal.`; print aan het eind `Je koos 7` (met het getal). Dit is de uitbreiding die het hoofdstuk aan jou overlaat!"
        ),
        starter: "",
        tests: [
          { label: L("abc, 4.5, 7", "abc, 4.5, 7"), type: "io", stdin: ["abc", "4.5", "7"], expect: L("That is not a whole number.\nThat is not a whole number.\nYou chose 7", "Dat is geen geheel getal.\nDat is geen geheel getal.\nJe koos 7") },
          { label: L("right the first time", "in één keer goed"), type: "io", stdin: ["42"], expect: L("You chose 42", "Je koos 42") },
          { label: L("uses `try` and a loop", "gebruikt `try` en een loop"), type: "static", require: ["try", "while"] },
        ],
        hints: [
          L("`while True:` with a `try` inside. Where does the `break` go?", "`while True:` met een `try` erin. Waar komt de `break`?"),
          L("Put `break` right after the `int(input(...))` line: you only get there when it worked.", "Zet `break` direct na de regel met `int(input(...))`: daar kom je alleen als het gelukt is."),
        ],
        solution: L(`while True:
    try:
        number = int(input("Whole number: "))
        break
    except ValueError:
        print("That is not a whole number.")
print(f"You chose {number}")`, `while True:
    try:
        getal = int(input("Geheel getal: "))
        break
    except ValueError:
        print("Dat is geen geheel getal.")
print(f"Je koos {getal}")`),
      },
      {
        t: "quiz",
        questions: [
          {
            id: "err-q1",
            q: L("Which error does `int(\"twelve\")` give?", "Welke fout geeft `int(\"twaalf\")`?"),
            options: [
              { text: "`ValueError`", correct: true, why: L("The type (str) is fine for `int`, but this value can't be converted.", "Het type (str) is prima voor `int`, maar deze waarde kan niet omgezet worden.") },
              { text: "`TypeError`", why: L("`int` accepts strings; only the content is wrong. That makes it a value error.", "`int` accepteert strings; alleen de inhoud klopt niet. Dat maakt het een value error.") },
              { text: "`NameError`", why: L("The quotes make it text, not a name.", "De aanhalingstekens maken er tekst van, geen naam.") },
            ],
          },
          {
            id: "err-q2",
            q: L("When does the `else` of a `try` run?", "Wanneer draait de `else` van een `try`?"),
            tag: "except-else",
            options: [
              { text: L("when there was no error in the `try`", "als er geen fout was in de `try`"), correct: true },
              { text: L("when an error wasn't caught by any `except`", "als een fout door geen enkele `except` werd opgevangen"), why: L("Then the program stops with that error. `else` is the *no-error* branch.", "Dan stopt het programma met die fout. `else` is de *geen-fout*-tak."), tag: "except-else" },
              { text: L("always", "altijd"), why: L("That's `finally`.", "Dat is `finally`.") },
            ],
          },
          {
            id: "err-q3",
            q: L("What is printed?", "Wat wordt er geprint?"),
            code: `try:
    print("A")
    x = [1, 2][3]
    print("B")
except IndexError:
    print("C")`,
            options: [
              { text: L("`A` and `C`", "`A` en `C`"), correct: true, why: L("After the error the rest of the `try` (`print(\"B\")`) is skipped.", "Na de fout wordt de rest van de `try` (`print(\"B\")`) overgeslagen.") },
              { text: L("`A`, `B` and `C`", "`A`, `B` en `C`"), why: L("Python leaves the `try` block at the moment of the error.", "Python verlaat het `try`-blok op het moment van de fout.") },
              { text: L("only `C`", "alleen `C`"), why: L("`print(\"A\")` ran before the error happened.", "`print(\"A\")` was al uitgevoerd voordat de fout gebeurde."), tag: "trace-order" },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 16. OOP */
  PY.lessons.push({
    id: "oop",
    level: "advanced",
    title: L("Object-oriented programming", "Object-georiënteerd programmeren"),
    summary: L("Combine data and functions in classes and objects.", "Gegevens en functies combineren in klassen en objecten."),
    intro: L(
      "Functions organise code, data structures organise data. **Objects** combine the two: data *and* the functions that belong to it. Think of an enemy in a video game: it has data (name, lives, strength) and can do things (move, attack).",
      "Functies ordenen code, datastructuren ordenen gegevens. **Objecten** combineren die twee: gegevens *en* de functies die erbij horen. Denk aan een vijand in een videospel: hij heeft gegevens (naam, levens, kracht) en kan dingen doen (bewegen, aanvallen)."
    ),
    goals: [
      L("explain the difference between a class and an object", "het verschil uitleggen tussen een klasse en een object"),
      L("write a class with `__init__` and attributes", "een klasse schrijven met `__init__` en eigenschappen (attributen)"),
      L("write methods that use and change `self`", "methodes schrijven die `self` gebruiken en veranderen"),
      L("let objects work together (one object attacks another)", "objecten laten samenwerken (het ene object valt het andere aan)"),
    ],
    blocks: [
      { t: "h", id: "class", text: L("Class and object", "Klasse en object") },
      {
        t: "p",
        text: L(
          "A **class** is a blueprint: it describes what *every* enemy has. An **object** is one real enemy made from it, with its own values. `__init__` is called automatically when an object is made, and stores the values on the object with `self.`.",
          "Een **klasse** is een bouwtekening: hij beschrijft wat *elke* vijand heeft. Een **object** is één echte vijand die ermee gemaakt is, met zijn eigen waardes. `__init__` wordt automatisch aangeroepen als een object gemaakt wordt, en bewaart de waardes op het object met `self.`."
        ),
      },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        code: L(
          `class Enemy:
    def __init__(self, name, lives, strength, speed):
        self.name = name
        self.lives = lives
        self.strength = strength
        self.speed = speed

giant_rat = Enemy("Giant Rat", 5, 2, 1)   # here we make an Enemy object
print(giant_rat.name)                      # the name, stored in self.name
print(giant_rat.lives)`,
          `class Vijand:
    def __init__(self, naam, levens, kracht, snelheid):
        self.naam = naam
        self.levens = levens
        self.kracht = kracht
        self.snelheid = snelheid

reuze_rat = Vijand("Reuze Rat", 5, 2, 1)   # hier maken wij een Vijand-object
print(reuze_rat.naam)                       # de naam, opgeslagen in self.naam
print(reuze_rat.levens)`
        ),
        tryThis: [
          L("Make a second enemy and print both names. **Step through** it: the *Variables* panel shows each object with its own values.", "Maak een tweede vijand en print beide namen. **Stap erdoorheen**: het paneel *Variabelen* laat elk object met zijn eigen waardes zien."),
        ],
      },
      {
        t: "predict",
        id: "pr1",
        title: L("Every object has its own data", "Elk object heeft zijn eigen gegevens"),
        code: L(`class Counter:
    def __init__(self):
        self.value = 0

    def increase(self):
        self.value += 1

a = Counter()
b = Counter()
a.increase()
a.increase()
b.increase()
print(a.value, b.value)`, `class Teller:
    def __init__(self):
        self.waarde = 0

    def verhoog(self):
        self.waarde += 1

a = Teller()
b = Teller()
a.verhoog()
a.verhoog()
b.verhoog()
print(a.waarde, b.waarde)`),
        tag: "class-vs-object",
        explain: L(
          "`a` and `b` are two separate objects from the same blueprint. `a.increase()` changes only `a`'s value: inside the method, `self` *is* `a`.",
          "`a` en `b` zijn twee aparte objecten van dezelfde bouwtekening. `a.verhoog()` verandert alleen de waarde van `a`: binnen de methode *is* `self` gewoon `a`."
        ),
      },
      { t: "h", id: "methods", text: L("Methods", "Methodes") },
      {
        t: "p",
        text: L(
          "Functions inside a class are called **methods**. Their first parameter is always `self`: the object the method is called on [@pyclasses]. In `player.attack(vampire)`, `self` is `player` and `target` is `vampire`.",
          "Functies binnen een klasse heten **methodes**. Hun eerste parameter is altijd `self`: het object waarop de methode wordt aangeroepen [@pyclasses]. Bij `speler.aanvallen(vampier)` is `self` de `speler` en `doelwit` de `vampier`."
        ),
      },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2", "Voorbeeld 2"),
        code: L(
          `class Enemy:
    def __init__(self, name, lives, strength, speed):
        self.name = name
        self.lives = lives
        self.strength = strength
        self.speed = speed

class Player:
    def __init__(self, name, x, y, lives, strength, speed):
        self.name = name
        self.x = x
        self.y = y
        self.lives = lives
        self.strength = strength
        self.speed = speed

    def move(self, direction):
        if direction == "up":
            self.y += self.speed
        elif direction == "down":
            self.y -= self.speed
        elif direction == "left":
            self.x -= self.speed
        elif direction == "right":
            self.x += self.speed

    def attack(self, target):
        target.lives -= self.strength

vampire = Enemy("Dracula", 8, 3, 3)
player = Player("Van Helsing", 0, 0, 10, 5, 2)

player.attack(vampire)
player.move("up")
print(vampire.lives, player.x, player.y)`,
          `class Vijand:
    def __init__(self, naam, levens, kracht, snelheid):
        self.naam = naam
        self.levens = levens
        self.kracht = kracht
        self.snelheid = snelheid

class Speler:
    def __init__(self, naam, x, y, levens, kracht, snelheid):
        self.naam = naam
        self.x = x
        self.y = y
        self.levens = levens
        self.kracht = kracht
        self.snelheid = snelheid

    def bewegen(self, richting):
        if richting == "up":
            self.y += self.snelheid
        elif richting == "down":
            self.y -= self.snelheid
        elif richting == "left":
            self.x -= self.snelheid
        elif richting == "right":
            self.x += self.snelheid

    def aanvallen(self, doelwit):
        doelwit.levens -= self.kracht

vampier = Vijand("Dracula", 8, 3, 3)
speler = Speler("Van Helsing", 0, 0, 10, 5, 2)

speler.aanvallen(vampier)
speler.bewegen("up")
print(vampier.levens, speler.x, speler.y)`
        ),
        tryThis: [
          L("Give `Enemy` an `attack` method too, and let the vampire strike back.", "Geef `Vijand` ook een methode `aanvallen`, en laat de vampier terugslaan."),
          L("Add a method `is_alive(self)` that returns `True` while `lives > 0`.", "Voeg een methode `leeft(self)` toe die `True` teruggeeft zolang `levens > 0`."),
        ],
      },
      {
        t: "exercise",
        id: "fixmove",
        kind: "fix",
        title: L("The player won't move", "De speler wil niet bewegen"),
        task: L(
          "Calling `move` gives an error. Read the explanation, then fix the method (only the method).",
          "Het aanroepen van `bewegen` geeft een fout. Lees de uitleg, en los dan de methode op (alleen de methode)."
        ),
        starter: L(`class Player:
    def __init__(self, name, x, y, speed):
        self.name = name
        self.x = x
        self.y = y
        self.speed = speed

    def move(self, direction):
        if direction == "up":
            y += self.speed
        elif direction == "down":
            y -= self.speed
        elif direction == "left":
            x -= self.speed
        elif direction == "right":
            x += self.speed

player = Player("Van Helsing", 0, 0, 2)
player.move("up")
print(player.x, player.y)`, `class Speler:
    def __init__(self, naam, x, y, snelheid):
        self.naam = naam
        self.x = x
        self.y = y
        self.snelheid = snelheid

    def bewegen(self, richting):
        if richting == "up":
            y += self.snelheid
        elif richting == "down":
            y -= self.snelheid
        elif richting == "left":
            x -= self.snelheid
        elif richting == "right":
            x += self.snelheid

speler = Speler("Van Helsing", 0, 0, 2)
speler.bewegen("up")
print(speler.x, speler.y)`),
        tests: [
          { label: L("prints 0 2", "print 0 2"), type: "io", expect: "0 2" },
          {
            label: L("all four directions work", "alle vier richtingen werken"),
            type: "expr",
            expr: L(
              "(lambda p: (p.move('right'), p.move('right'), p.move('down'), p.move('left'), (p.x, p.y))[-1])(Player('T', 0, 0, 3)) == (3, -3)",
              "(lambda p: (p.bewegen('right'), p.bewegen('right'), p.bewegen('down'), p.bewegen('left'), (p.x, p.y))[-1])(Speler('T', 0, 0, 3)) == (3, -3)"
            ),
          },
        ],
        hints: [L("Inside a method, `y` is a new local variable. The player's position is `self.y`.", "Binnen een methode is `y` een nieuwe lokale variabele. De positie van de speler is `self.y`.")],
        solution: L(`class Player:
    def __init__(self, name, x, y, speed):
        self.name = name
        self.x = x
        self.y = y
        self.speed = speed

    def move(self, direction):
        if direction == "up":
            self.y += self.speed
        elif direction == "down":
            self.y -= self.speed
        elif direction == "left":
            self.x -= self.speed
        elif direction == "right":
            self.x += self.speed

player = Player("Van Helsing", 0, 0, 2)
player.move("up")
print(player.x, player.y)`, `class Speler:
    def __init__(self, naam, x, y, snelheid):
        self.naam = naam
        self.x = x
        self.y = y
        self.snelheid = snelheid

    def bewegen(self, richting):
        if richting == "up":
            self.y += self.snelheid
        elif richting == "down":
            self.y -= self.snelheid
        elif richting == "left":
            self.x -= self.snelheid
        elif richting == "right":
            self.x += self.snelheid

speler = Speler("Van Helsing", 0, 0, 2)
speler.bewegen("up")
print(speler.x, speler.y)`),
        tags: ["self"],
      },
      {
        t: "exercise",
        id: "rectangle",
        kind: "fix",
        title: L("Rectangles", "Rechthoeken"),
        task: L(
          "The class `Rectangle` crashes as soon as a rectangle is made. Fix `__init__`. Then check: does `fits_in` give the answers you expect?",
          "De klasse `Rechthoek` crasht zodra er een rechthoek gemaakt wordt. Los `__init__` op. Controleer daarna: geeft `past_in` de antwoorden die je verwacht?"
        ),
        starter: L(`class Rectangle:
    def __init__(self, length, width):
        self.name = name
        self.length = length
        self.width = width

    def fits_in(self, other):
        if self.length <= other.length and self.width <= other.width:
            return True
        elif self.length <= other.width and self.width <= other.length:
            return True
        else:
            return False

    def is_square(self):
        return self.length == self.width

r1 = Rectangle(10, 10)
r2 = Rectangle(12, 5)
r3 = Rectangle(4, 8)

print(r3.fits_in(r2))
print(r1.is_square())
print(r2.is_square())`, `class Rechthoek:
    def __init__(self, lengte, breedte):
        self.naam = naam
        self.lengte = lengte
        self.breedte = breedte

    def past_in(self, rechthoek):
        if self.lengte <= rechthoek.lengte and self.breedte <= rechthoek.breedte:
            return True
        elif self.lengte <= rechthoek.breedte and self.breedte <= rechthoek.lengte:
            return True
        else:
            return False

    def is_vierkant(self):
        return self.lengte == self.breedte

rh1 = Rechthoek(10, 10)
rh2 = Rechthoek(12, 5)
rh3 = Rechthoek(4, 8)

print(rh3.past_in(rh2))
print(rh1.is_vierkant())
print(rh2.is_vierkant())`),
        tests: [
          { label: L("prints True, True, False", "print True, True, False"), type: "io", expect: "True\nTrue\nFalse" },
          { label: L("a 4×8 fits in a 12×5 (turned)", "een 4×8 past in een 12×5 (gedraaid)"), type: "call", call: L("Rectangle(4, 8).fits_in(Rectangle(12, 5))", "Rechthoek(4, 8).past_in(Rechthoek(12, 5))"), expect: "True" },
          { label: L("a 13×1 doesn't fit in a 12×5", "een 13×1 past niet in een 12×5"), type: "call", call: L("Rectangle(13, 1).fits_in(Rectangle(12, 5))", "Rechthoek(13, 1).past_in(Rechthoek(12, 5))"), expect: "False" },
        ],
        hints: [L("`__init__` uses `name`, but `name` is not one of its parameters. Does a rectangle need a name?", "`__init__` gebruikt `naam`, maar `naam` is geen van de parameters. Heeft een rechthoek een naam nodig?")],
        solution: L(`class Rectangle:
    def __init__(self, length, width):
        self.length = length
        self.width = width

    def fits_in(self, other):
        if self.length <= other.length and self.width <= other.width:
            return True
        elif self.length <= other.width and self.width <= other.length:
            return True
        else:
            return False

    def is_square(self):
        return self.length == self.width

r1 = Rectangle(10, 10)
r2 = Rectangle(12, 5)
r3 = Rectangle(4, 8)

print(r3.fits_in(r2))
print(r1.is_square())
print(r2.is_square())`, `class Rechthoek:
    def __init__(self, lengte, breedte):
        self.lengte = lengte
        self.breedte = breedte

    def past_in(self, rechthoek):
        if self.lengte <= rechthoek.lengte and self.breedte <= rechthoek.breedte:
            return True
        elif self.lengte <= rechthoek.breedte and self.breedte <= rechthoek.lengte:
            return True
        else:
            return False

    def is_vierkant(self):
        return self.lengte == self.breedte

rh1 = Rechthoek(10, 10)
rh2 = Rechthoek(12, 5)
rh3 = Rechthoek(4, 8)

print(rh3.past_in(rh2))
print(rh1.is_vierkant())
print(rh2.is_vierkant())`),
      },
      {
        t: "parsons",
        id: "parsons1",
        task: L("Build a class `Dog` whose method `bark` prints `Woof! I am` and the dog's name, and let Rex bark.", "Bouw een klasse `Hond` met een methode `blaf` die `Woef! Ik ben` en de naam van de hond print, en laat Rex blaffen."),
        code: L(`class Dog:
    def __init__(self, name):
        self.name = name
    def bark(self):
        print("Woof! I am", self.name)
rex = Dog("Rex")
rex.bark()`, `class Hond:
    def __init__(self, naam):
        self.naam = naam
    def blaf(self):
        print("Woef! Ik ben", self.naam)
rex = Hond("Rex")
rex.blaf()`),
        distractors: [L("    def bark():", "    def blaf():"), L("        print(\"Woof! I am\", name)", "        print(\"Woef! Ik ben\", naam)"), L("Dog.bark()", "Hond.blaf()")],
      },
      {
        t: "exercise",
        id: "bank",
        kind: "write",
        title: L("Bank account", "Bankrekening"),
        task: [
          L("Write a class `Account` with:", "Schrijf een klasse `Rekening` met:"),
          L(
            "• `__init__(self, owner)`: stores the owner, and a `balance` of 0\n• `deposit(self, amount)`: adds the amount to the balance\n• `withdraw(self, amount)`: takes the amount off and returns `True`, but **only** if there is enough money; otherwise it changes nothing and returns `False`",
            "• `__init__(self, eigenaar)`: bewaart de eigenaar, en een `saldo` van 0\n• `storten(self, bedrag)`: telt het bedrag op bij het saldo\n• `opnemen(self, bedrag)`: haalt het bedrag eraf en geeft `True` terug, maar **alleen** als er genoeg geld is; anders verandert er niets en geeft hij `False` terug"
          ),
        ],
        starter: L(`class Account:
    def __init__(self, owner):
        `, `class Rekening:
    def __init__(self, eigenaar):
        `),
        tests: [
          { label: L("a new account has balance 0", "een nieuwe rekening heeft saldo 0"), type: "call", call: L("Account('Ada').balance", "Rekening('Ada').saldo"), expect: "0" },
          { label: L("it stores the owner", "hij bewaart de eigenaar"), type: "call", call: L("Account('Ada').owner", "Rekening('Ada').eigenaar"), expect: "'Ada'" },
          {
            label: L("deposit 50, withdraw 20 → 30", "50 storten, 20 opnemen → 30"),
            type: "expr",
            expr: L("(lambda r: (r.deposit(50), r.withdraw(20), r.balance)[-1])(Account('A')) == 30", "(lambda r: (r.storten(50), r.opnemen(20), r.saldo)[-1])(Rekening('A')) == 30"),
          },
          {
            label: L("withdrawing too much gives False and changes nothing", "te veel opnemen geeft False en verandert niets"),
            type: "expr",
            expr: L("(lambda r: (r.deposit(10), r.withdraw(25), r.balance)[1:])(Account('A')) == (False, 10)", "(lambda r: (r.storten(10), r.opnemen(25), r.saldo)[1:])(Rekening('A')) == (False, 10)"),
          },
          {
            label: L("a successful withdrawal returns True", "een gelukte opname geeft True"),
            type: "expr",
            expr: L("(lambda r: (r.deposit(10), r.withdraw(10))[1])(Account('A')) is True", "(lambda r: (r.storten(10), r.opnemen(10))[1])(Rekening('A')) is True"),
          },
        ],
        hints: [
          L("In `__init__`: `self.owner = owner` and `self.balance = 0`.", "In `__init__`: `self.eigenaar = eigenaar` en `self.saldo = 0`."),
          L("In `withdraw`: `if amount <= self.balance:` … `return True`, `else:` `return False`.", "In `opnemen`: `if bedrag <= self.saldo:` … `return True`, `else:` `return False`."),
        ],
        solution: L(`class Account:
    def __init__(self, owner):
        self.owner = owner
        self.balance = 0

    def deposit(self, amount):
        self.balance += amount

    def withdraw(self, amount):
        if amount <= self.balance:
            self.balance -= amount
            return True
        return False`, `class Rekening:
    def __init__(self, eigenaar):
        self.eigenaar = eigenaar
        self.saldo = 0

    def storten(self, bedrag):
        self.saldo += bedrag

    def opnemen(self, bedrag):
        if bedrag <= self.saldo:
            self.saldo -= bedrag
            return True
        return False`),
        tags: ["self"],
      },
      {
        t: "quiz",
        questions: [
          {
            id: "oop-q1",
            q: L("`rat = Enemy(\"Rat\", 5, 2, 1)`. What is `rat`?", "`rat = Vijand(\"Rat\", 5, 2, 1)`. Wat is `rat`?"),
            tag: "class-vs-object",
            options: [
              { text: L("an object (instance) of the class", "een object (instantie) van de klasse"), correct: true },
              { text: L("a class", "een klasse"), why: L("`Enemy` is the class (the blueprint); `rat` is one thing made from it.", "`Vijand` is de klasse (de bouwtekening); `rat` is één ding dat ermee gemaakt is."), tag: "class-vs-object" },
              { text: L("a function", "een functie"), why: L("Calling a class looks like calling a function, but gives back a new object.", "Een klasse aanroepen lijkt op een functie aanroepen, maar geeft een nieuw object terug.") },
            ],
          },
          {
            id: "oop-q2",
            q: L("When does `__init__` run?", "Wanneer draait `__init__`?"),
            options: [
              { text: L("automatically, every time an object is made", "automatisch, elke keer dat er een object gemaakt wordt"), correct: true },
              { text: L("when you write `obj.__init__()`", "als je `obj.__init__()` schrijft"), why: L("You never need to call it yourself: `Enemy(...)` does it.", "Je hoeft hem nooit zelf aan te roepen: `Vijand(...)` doet dat.") },
              { text: L("once, when the class is defined", "één keer, als de klasse gedefinieerd wordt"), why: L("Defining a class runs nothing inside the methods yet.", "Een klasse definiëren voert nog niets in de methodes uit.") },
            ],
          },
          {
            id: "oop-q3",
            q: L("In `player.attack(vampire)`, what is `self` inside `attack`?", "Wat is `self` binnen `aanvallen` bij `speler.aanvallen(vampier)`?"),
            tag: "self",
            options: [
              { text: L("`player`", "`speler`"), correct: true, why: L("`self` is the object before the dot.", "`self` is het object vóór de punt.") },
              { text: L("`vampire`", "`vampier`"), why: L("`vampire` is the argument for the `target` parameter.", "`vampier` is het argument voor de parameter `doelwit`."), tag: "self" },
              { text: L("the class `Player`", "de klasse `Speler`"), why: L("`self` is always one specific object, not the class.", "`self` is altijd één specifiek object, niet de klasse."), tag: "class-vs-object" },
            ],
          },
        ],
      },
    ],
  });
})();
