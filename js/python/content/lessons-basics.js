/*
 * lessons-basics.js: lessons 1–7 (Basics), following chapter 11 "Python": print, variables,
 * operators, input & casting, if-elif-else, lists, loops.
 *
 * A lesson: { id, level, title, summary, intro, goals: [...], blocks: [...] }
 * Every text can be { en, nl } (made with L(en, nl)). Blocks are drawn by views/lesson.js;
 * their options are described at the top of each widget file in js/python/widgets/.
 * Blocks with progress (predict, parsons, exercise) need an "id" that never changes,
 * otherwise saved progress is lost. Quiz questions need a unique "id" too.
 */
window.PY = window.PY || {};
PY.lessons = PY.lessons || [];

(function () {
  const L = (en, nl) => ({ en, nl });

  /* ================================================================ 1. print */
  PY.lessons.push({
    id: "print",
    level: "basics",
    title: L("Print and comments", "Print en comments"),
    summary: L("Show text and numbers on the screen, and write notes in your code.", "Tekst en getallen op het scherm zetten, en notities in je code schrijven."),
    intro: L(
      "`print(...)` is the first function every programmer learns: it shows a value on the screen. In a Jupyter notebook the result appears under the cell; here it appears under the code.",
      "`print(...)` is de eerste functie die elke programmeur leert: hij zet een waarde op het scherm. In een Jupyter notebook verschijnt het resultaat onder de cel; hier verschijnt het onder de code."
    ),
    goals: [
      L("print text, numbers and several values at once", "tekst, getallen en meerdere waardes tegelijk printen"),
      L("explain the difference between `\"5 + 3\"` and `5 + 3`", "het verschil uitleggen tussen `\"5 + 3\"` en `5 + 3`"),
      L("use comments to explain your code", "comments gebruiken om je code uit te leggen"),
      L("read an error message and find the line it is about", "een foutmelding lezen en de regel vinden waar het om gaat"),
    ],
    blocks: [
      { t: "h", id: "first", text: L("Your first program", "Je eerste programma") },
      {
        t: "p",
        text: L(
          "Between the brackets of `print` you put what you want to show. Text always goes between quotes. Press **Show output** to see what it prints, or run it in a notebook cell with Shift+Enter [@jupyter].",
          "Tussen de haakjes van `print` zet je wat je wilt laten zien. Tekst staat altijd tussen aanhalingstekens. Druk op **Toon uitvoer** om te zien wat het print, of voer het uit in een notebookcel met Shift+Enter [@jupyter]."
        ),
      },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        code: L(
          `print("Hello!") # with the hashtag you can put comments in the code
# comments don't do anything, but they can explain what the code does`,
          `print("Hello!") # met de hashtag kun je comments zetten in de code
# comments doen verder niks, maar kunnen gebruikt worden voor verklaring`
        ),
        tryThis: [
          L("Change the text between the quotes and run again.", "Verander de tekst tussen de aanhalingstekens en voer opnieuw uit."),
          L("Add a second `print` line. In which order do the lines appear?", "Voeg een tweede `print`-regel toe. In welke volgorde verschijnen de regels?"),
          L("Remove one of the quotes. Read the error message: which line does it point to?", "Haal één van de aanhalingstekens weg. Lees de foutmelding: naar welke regel wijst hij?"),
        ],
      },
      {
        t: "p",
        text: L(
          "You can give `print` several values, separated by commas. Python puts a space between them.",
          "Je kunt `print` meerdere waardes geven, gescheiden door komma's. Python zet er een spatie tussen."
        ),
      },
      {
        t: "predict",
        id: "pr1",
        code: `print("Hey", 5, 0xAF)`,
        explain: L(
          "The comma puts a space between the values. `0xAF` is a number written in hexadecimal (base 16): A = 10 and F = 15, so 10 × 16 + 15 = 175 [@pylex]. Python always prints numbers in the normal decimal way [@pyfunctions].",
          "De komma zet een spatie tussen de waardes. `0xAF` is een getal in het hexadecimale stelsel (grondtal 16): A = 10 en F = 15, dus 10 × 16 + 15 = 175 [@pylex]. Python print getallen altijd gewoon decimaal [@pyfunctions]."
        ),
      },
      { t: "h", id: "quotes", text: L("Text or calculation?", "Tekst of berekening?") },
      {
        t: "p",
        text: L(
          "Quotes make the difference. With quotes, Python shows the characters exactly as they are (a **string**). Without quotes, Python first works out the value.",
          "Aanhalingstekens maken het verschil. Met aanhalingstekens laat Python de tekens precies zien zoals ze staan (een **string**). Zonder aanhalingstekens rekent Python eerst de waarde uit."
        ),
      },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2", "Voorbeeld 2"),
        code: `print("5 + 3")
print(5 + 3)
print('single quotes work too')
print("It's", 'a "quote"')`,
        tryThis: [
          L("What happens with `print(\"5\" + \"3\")`? And with `print(\"5\" + 3)`?", "Wat gebeurt er met `print(\"5\" + \"3\")`? En met `print(\"5\" + 3)`?"),
          L("Print the result of 365 × 24 (the hours in a year) using `*`.", "Print de uitkomst van 365 × 24 (de uren in een jaar) met `*`."),
        ],
      },
      {
        t: "note",
        kind: "jupyter",
        text: L(
          "In a notebook (and here) the value of the *last* line of a cell is shown even without `print`. So a cell with only `2 + 2` shows `4`. In a normal `.py` file nothing appears without `print`, so get used to writing it.",
          "In een notebook (en hier) wordt de waarde van de *laatste* regel van een cel getoond, ook zonder `print`. Een cel met alleen `2 + 2` laat dus `4` zien. In een gewoon `.py`-bestand verschijnt er zonder `print` niets, dus wen eraan om het te schrijven."
        ),
      },
      {
        t: "note",
        kind: "deeper",
        text: L(
          "`print` has two handy options: `sep` (what goes between the values, normally a space) and `end` (what comes after, normally a new line). Try `print(\"a\", \"b\", \"c\", sep=\"-\")` and `print(\"no new line\", end=\"!\")`.",
          "`print` heeft twee handige opties: `sep` (wat er tussen de waardes komt, normaal een spatie) en `end` (wat erachter komt, normaal een nieuwe regel). Probeer `print(\"a\", \"b\", \"c\", sep=\"-\")` en `print(\"geen nieuwe regel\", end=\"!\")`."
        ),
      },
      { t: "h", id: "errors", text: L("When it goes wrong", "Als het misgaat") },
      {
        t: "p",
        text: L(
          "Mistakes are normal: every programmer sees error messages all day. Python tells you the **line** and the **kind** of error [@pyerrors]. On this site you also get an explanation, and the line is marked in red.",
          "Fouten zijn normaal: elke programmeur ziet de hele dag foutmeldingen. Python vertelt je de **regel** en de **soort** fout [@pyerrors]. Op deze site krijg je er ook uitleg bij, en de regel wordt rood gemarkeerd."
        ),
      },
      {
        t: "exercise",
        id: "fix1",
        kind: "fix",
        title: L("Three small mistakes", "Drie kleine foutjes"),
        task: L(
          "This program should print three lines, but it has three bugs. Run it, read the error, fix one bug at a time.",
          "Dit programma zou drie regels moeten printen, maar er zitten drie bugs in. Voer het uit, lees de fout, en los ze één voor één op."
        ),
        starter: L(`Print("Good morning!")
print("Today we learn Python)
print(Python is fun)`, `Print("Goedemorgen!")
print("Vandaag leren we Python)
print(Python is leuk)`),
        tests: [
          {
            label: L("prints the three lines", "print de drie regels"),
            type: "io",
            expect: L("Good morning!\nToday we learn Python\nPython is fun", "Goedemorgen!\nVandaag leren we Python\nPython is leuk"),
          },
        ],
        hints: [
          L("Python is case-sensitive: `print` is written with a small p.", "Python let op hoofdletters: `print` schrijf je met een kleine p."),
          L("Every piece of text needs a quote at the start *and* at the end.", "Elk stuk tekst heeft een aanhalingsteken aan het begin *en* aan het eind nodig."),
        ],
        solution: L(`print("Good morning!")
print("Today we learn Python")
print("Python is fun")`, `print("Goedemorgen!")
print("Vandaag leren we Python")
print("Python is leuk")`),
        tags: ["case-sensitive", "string-quotes"],
      },
      {
        t: "exercise",
        id: "card",
        kind: "write",
        title: L("Name card", "Naamkaartje"),
        task: L(
          "Write a program that prints exactly these three lines:\n`##########`\n`# Python #`\n`##########`",
          "Schrijf een programma dat precies deze drie regels print:\n`##########`\n`# Python #`\n`##########`"
        ),
        starter: L("# write your program here\n", "# schrijf hier je programma\n"),
        tests: [{ label: L("prints the card", "print het kaartje"), type: "io", expect: "##########\n# Python #\n##########" }],
        hints: [
          L("You need three `print` lines.", "Je hebt drie `print`-regels nodig."),
          L("Inside quotes a `#` is just a character, not a comment: `print(\"##########\")`.", "Tussen aanhalingstekens is `#` gewoon een teken, geen comment: `print(\"##########\")`."),
        ],
        solution: `print("##########")
print("# Python #")
print("##########")`,
      },
      {
        t: "quiz",
        questions: [
          {
            id: "print-q1",
            q: L("What does this line show?", "Wat laat deze regel zien?"),
            code: `print(5 + 3)`,
            options: [
              { text: "`8`", correct: true, why: L("Without quotes Python calculates first.", "Zonder aanhalingstekens rekent Python eerst.") },
              { text: "`5 + 3`", why: L("That would need quotes: `print(\"5 + 3\")`.", "Daarvoor zijn aanhalingstekens nodig: `print(\"5 + 3\")`.") },
              { text: L("an error", "een fout"), why: L("Adding two numbers is fine.", "Twee getallen optellen is prima.") },
            ],
          },
          {
            id: "print-q2",
            q: L("What does this line show?", "Wat laat deze regel zien?"),
            code: `print("Hi", "there")`,
            options: [
              { text: "`Hi there`", correct: true, why: L("A comma between values becomes a space.", "Een komma tussen waardes wordt een spatie.") },
              { text: "`Hithere`", why: L("The comma adds a space between the values.", "De komma zet een spatie tussen de waardes.") },
              { text: "`Hi, there`", why: L("The comma separates the values; it isn't printed itself.", "De komma scheidt de waardes; hij wordt zelf niet geprint.") },
            ],
          },
          {
            id: "print-q3",
            q: L("Which line gives an error?", "Welke regel geeft een fout?"),
            tag: "string-quotes",
            options: [
              { code: `print(hello)`, correct: true, why: L("Without quotes, `hello` is the name of a variable that doesn't exist: a `NameError`.", "Zonder aanhalingstekens is `hello` de naam van een variabele die niet bestaat: een `NameError`.") },
              { code: `print('hello')`, why: L("Single quotes are fine.", "Enkele aanhalingstekens zijn prima."), tag: "string-quotes" },
              { code: `print("5")`, why: L("This prints the text 5.", "Dit print de tekst 5.") },
              { code: `print(5)`, why: L("Numbers don't need quotes.", "Getallen hebben geen aanhalingstekens nodig.") },
            ],
          },
          {
            id: "print-q4",
            q: L("What does Python do with a line that starts with `#`?", "Wat doet Python met een regel die begint met `#`?"),
            options: [
              { text: L("It skips it: it's a comment for people.", "Hij slaat hem over: het is een comment voor mensen."), correct: true },
              { text: L("It prints it.", "Hij print hem."), why: L("Comments are never printed; only `print` shows something.", "Comments worden nooit geprint; alleen `print` laat iets zien.") },
              { text: L("It gives an error.", "Hij geeft een fout."), why: L("Comments are allowed anywhere.", "Comments mogen overal staan.") },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 2. variables */
  PY.lessons.push({
    id: "variables",
    level: "basics",
    title: L("Variables", "Variabelen"),
    summary: L("Store values under a name, and recognise the roles variables play.", "Waardes onder een naam bewaren, en de rollen van variabelen herkennen."),
    intro: L(
      "A variable is a name for a value. Python stores the value somewhere in the computer's memory and remembers where, so you can use (and change) it later by its name.",
      "Een variabele is een naam voor een waarde. Python slaat de waarde ergens in het geheugen van de computer op en onthoudt waar, zodat je hem later via de naam kunt gebruiken (en veranderen)."
    ),
    goals: [
      L("create (declare) a variable and change its value", "een variabele aanmaken (declareren) en de waarde veranderen"),
      L("trace step by step what the value of a variable is", "stap voor stap bijhouden wat de waarde van een variabele is"),
      L("choose good, valid variable names", "goede, geldige variabelenamen kiezen"),
      L("recognise the roles: fixed value, transformation, flag, most wanted, counter, stepper", "de rollen herkennen: vaste waarde, transformatie, vlag, meest gezocht, counter, stapper"),
    ],
    blocks: [
      { t: "h", id: "assign", text: L("Storing a value", "Een waarde opslaan") },
      {
        t: "p",
        text: L(
          "`a = 5` means: *put the value 5 in the variable `a`*. Read `=` as **becomes**, not as \"is equal to\". Python works out the right side first, then stores the result under the name on the left [@pyassign].",
          "`a = 5` betekent: *stop de waarde 5 in de variabele `a`*. Lees `=` als **wordt**, niet als \"is gelijk aan\". Python rekent eerst de rechterkant uit, en slaat het resultaat dan op onder de naam links [@pyassign]."
        ),
      },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        code: L(
          `a = 5
print(a)
a = "TEST"  # the number 5 is replaced by the text TEST
print(a)`,
          `a = 5
print(a)
a = "TEST"  # hier wordt het getal 5 overgeschreven door de tekst TEST
print(a)`
        ),
        tryThis: [
          L("Press **Step through** and watch the *Variables* panel: when does the value of `a` change?", "Druk op **Stap voor stap** en kijk naar het paneel *Variabelen*: wanneer verandert de waarde van `a`?"),
          L("Add `b = a` at the end and print `b`.", "Voeg `b = a` toe aan het eind en print `b`."),
        ],
      },
      {
        t: "predict",
        id: "pr1",
        code: `x = 3
y = x
x = 10
print(x, y)`,
        tag: "variable-overwrite",
        explain: L(
          "`y = x` copies the value that `x` has *at that moment* (3) into `y`. Changing `x` afterwards doesn't change `y`. Lines run from top to bottom and never look back.",
          "`y = x` kopieert de waarde die `x` *op dat moment* heeft (3) naar `y`. Als `x` daarna verandert, verandert `y` niet mee. Regels draaien van boven naar beneden en kijken nooit terug."
        ),
      },
      { t: "h", id: "names", text: L("Naming rules", "Regels voor namen") },
      {
        t: "table",
        head: [L("Name", "Naam"), L("Allowed?", "Mag het?"), L("Why", "Waarom")],
        rows: [
          ["`score`", L("yes", "ja"), L("letters only", "alleen letters")],
          ["`high_score`", L("yes", "ja"), L("underscore instead of a space", "underscore in plaats van een spatie")],
          ["`player2`", L("yes", "ja"), L("digits are fine, just not at the start", "cijfers mogen, alleen niet vooraan")],
          ["`2player`", L("no", "nee"), L("starts with a digit", "begint met een cijfer")],
          ["`high score`", L("no", "nee"), L("contains a space", "bevat een spatie")],
          ["`print`", L("better not", "liever niet"), L("hides Python's own `print`", "verstopt Python's eigen `print`")],
        ],
      },
      {
        t: "p",
        text: L(
          "Python is **case-sensitive**: `Score` and `score` are two different variables [@pylex]. Choose names that say what's inside (`price` tells more than `p`). You can also create several variables at once:",
          "Python let op **hoofdletters**: `Score` en `score` zijn twee verschillende variabelen [@pylex]. Kies namen die zeggen wat erin zit (`prijs` zegt meer dan `p`). Je kunt ook meerdere variabelen tegelijk maken:"
        ),
      },
      {
        t: "code",
        id: "ex3",
        title: L("Example 2", "Voorbeeld 2"),
        code: L(
          `first_var, second_var, third_var = 5, "TEST", 1_000_000
big_number = 5e9   # scientific notation: 5 × 10⁹
print(first_var, second_var, third_var)
print(big_number)`,
          `eerste_var, tweede_var, derde_var = 5, "TEST", 1_000_000
groot_getal = 5e9   # wetenschappelijke notatie: 5 × 10⁹
print(eerste_var, tweede_var, derde_var)
print(groot_getal)`
        ),
        tryThis: [
          L("Why does the last line print `5000000000.0` with `.0`? (Hint: `5e9` is a *float*, a decimal number.)", "Waarom print de laatste regel `5000000000.0` met `.0`? (Hint: `5e9` is een *float*, een kommagetal.)"),
          L("The underscores in `1_000_000` are only there for you: they aren't printed.", "De underscores in `1_000_000` zijn er alleen voor jou: ze worden niet geprint."),
        ],
      },
      { t: "h", id: "bool", text: L("True and False", "True en False") },
      {
        t: "p",
        text: L(
          "Besides numbers and text, a variable can hold `True` or `False`: a **Boolean**. Write them with a capital letter and without quotes.",
          "Naast getallen en tekst kan een variabele `True` of `False` bevatten: een **Boolean**. Schrijf ze met een hoofdletter en zonder aanhalingstekens."
        ),
      },
      { t: "static", code: L(`book_finished = False`, `boek_uitgelezen = False`) },
      { t: "h", id: "roles", text: L("Roles of variables", "Rollen van variabelen") },
      {
        t: "p",
        text: L(
          "Experienced programmers recognise variables by the **role** they play. Knowing the role helps you read (and write) code faster.",
          "Ervaren programmeurs herkennen variabelen aan de **rol** die ze spelen. Als je de rol kent, lees (en schrijf) je code sneller."
        ),
      },
      {
        t: "table",
        head: [L("Role", "Rol"), L("What it does", "Wat hij doet"), L("Example", "Voorbeeld")],
        rows: [
          [L("**Fixed value**", "**Vaste waarde**"), L("is set once and never changes", "krijgt één keer een waarde en verandert daarna niet"), "`btw = 0.21`"],
          [L("**Transformation**", "**Transformatie**"), L("is calculated from another variable", "wordt uitgerekend uit een andere variabele"), L("`price_incl = price * 1.21`", "`prijs_incl = prijs * 1.21`")],
          [L("**Flag**", "**Vlag**"), L("remembers a state, usually `True`/`False`", "onthoudt een toestand, meestal `True`/`False`"), "`game_over = False`"],
          [L("**Most wanted**", "**Meest gezocht**"), L("keeps the best value found so far", "bewaart de beste waarde tot nu toe"), L("`highest = 0`", "`hoogste = 0`")],
          [L("**Counter**", "**Counter**"), L("counts how often something happens (+1 each time)", "telt hoe vaak iets gebeurt (steeds +1)"), "`i += 1`"],
          [L("**Stepper**", "**Stapper**"), L("walks through a list or range, one value at a time", "loopt door een lijst of reeks, één waarde per keer"), L("`for number in list:`", "`for getal in lijst:`")],
          [L("**Gatherer**", "**Verzamelaar**"), L("collects values, like a running total", "verzamelt waardes, zoals een lopend totaal"), L("`total += price`", "`totaal += prijs`")],
        ],
      },
      {
        t: "code",
        id: "roles",
        title: L("Example 3: spot the roles", "Voorbeeld 3: herken de rollen"),
        code: L(
          `vat = 0.21                     # fixed value
price = 40
price_incl = price * (1 + vat)  # transformation
discount = False                # flag
if price_incl > 45:
    discount = True
print(price_incl, discount)`,
          `btw = 0.21                     # vaste waarde
prijs = 40
prijs_incl = prijs * (1 + btw)  # transformatie
korting = False                 # vlag
if prijs_incl > 45:
    korting = True
print(prijs_incl, korting)`
        ),
        tryThis: [L("Change the price so that the flag stays `False`.", "Verander de prijs zodat de vlag `False` blijft.")],
      },
      {
        t: "parsons",
        id: "parsons1",
        task: L(
          "Put the lines in order so the program prints the total price of 3 tickets of 4 euro.",
          "Zet de regels op volgorde zodat het programma de totaalprijs van 3 kaartjes van 4 euro print."
        ),
        code: L(`price = 4
amount = 3
total = price * amount
print(total)`, `prijs = 4
aantal = 3
totaal = prijs * aantal
print(totaal)`),
        also: [L(`amount = 3
price = 4
total = price * amount
print(total)`, `aantal = 3
prijs = 4
totaal = prijs * aantal
print(totaal)`)],
        distractors: [L("print(Total)", "print(Totaal)"), L("total = price + amount", "totaal = prijs + aantal")],
      },
      {
        t: "exercise",
        id: "swap",
        kind: "fix",
        title: L("Swap", "Wisselen"),
        task: L(
          "This program should swap the values of `a` and `b`, so that `a` becomes 8 and `b` becomes 5. Use **Step through** to see what goes wrong, then fix it.",
          "Dit programma moet de waardes van `a` en `b` omwisselen, zodat `a` 8 wordt en `b` 5. Gebruik **Stap voor stap** om te zien wat er misgaat, en los het dan op."
        ),
        starter: `a = 5
b = 8
a = b
b = a
print(a, b)`,
        tests: [
          { label: L("`a` is 8", "`a` is 8"), type: "expr", expr: "a == 8", show: "a" },
          { label: L("`b` is 5", "`b` is 5"), type: "expr", expr: "b == 5", show: "b" },
          {
            label: L("swaps them (without typing `a = 8` or `b = 5`)", "wisselt ze om (zonder `a = 8` of `b = 5` in te typen)"),
            type: "source",
            must: ["^a = 5", "^b = 8"],
            must_not: ["^\\s*a\\s*=\\s*8", "^\\s*b\\s*=\\s*5"],
          },
        ],
        hints: [
          L("After `a = b` the old value of `a` (5) is gone. Where could you keep it first?", "Na `a = b` is de oude waarde van `a` (5) weg. Waar zou je hem eerst kunnen bewaren?"),
          L("Use a third variable: `temp = a` before you overwrite `a`.", "Gebruik een derde variabele: `tijdelijk = a` voordat je `a` overschrijft."),
        ],
        solution: L(`a = 5
b = 8
temp = a
a = b
b = temp
print(a, b)

# Python can also do it in one line:
# a, b = b, a`, `a = 5
b = 8
tijdelijk = a
a = b
b = tijdelijk
print(a, b)

# Python kan het ook in één regel:
# a, b = b, a`),
        tags: ["variable-overwrite"],
      },
      {
        t: "exercise",
        id: "seconds",
        kind: "write",
        title: L("Seconds in a day", "Seconden in een dag"),
        task: L(
          "Make three variables: `hours` (24), `minutes` (60) and `seconds` (60). Then make a variable `per_day` with the number of seconds in a day, calculated from the other three, and print it.",
          "Maak drie variabelen: `uren` (24), `minuten` (60) en `seconden` (60). Maak dan een variabele `per_dag` met het aantal seconden in een dag, uitgerekend uit de andere drie, en print hem."
        ),
        starter: "",
        tests: [
          { label: L("`per_day` is 86400", "`per_dag` is 86400"), type: "expr", expr: L("per_day == 86400", "per_dag == 86400"), show: L("per_day", "per_dag") },
          { label: L("prints 86400", "print 86400"), type: "io", expect: "86400" },
          { label: L("calculates with the variables (not with 86400 typed in)", "rekent met de variabelen (niet met 86400 ingetypt)"), type: "source", must_not: ["86400"] },
        ],
        hints: [L("Multiply with `*`: `per_day = hours * minutes * seconds`.", "Vermenigvuldig met `*`: `per_dag = uren * minuten * seconden`.")],
        solution: L(`hours = 24
minutes = 60
seconds = 60
per_day = hours * minutes * seconds
print(per_day)`, `uren = 24
minuten = 60
seconden = 60
per_dag = uren * minuten * seconden
print(per_dag)`),
      },
      {
        t: "quiz",
        questions: [
          {
            id: "var-q1",
            q: L("What is the value of `score` at the end?", "Wat is de waarde van `score` aan het eind?"),
            code: `score = 10
score = 4
score = score + 1`,
            tag: "variable-overwrite",
            options: [
              { text: "`5`", correct: true, why: L("`score` becomes 4, then 4 + 1 = 5.", "`score` wordt 4, en daarna 4 + 1 = 5.") },
              { text: "`15`", why: L("The 10 is gone after `score = 4`: a variable holds one value at a time.", "De 10 is weg na `score = 4`: een variabele bewaart één waarde tegelijk."), tag: "variable-overwrite" },
              { text: "`11`", why: L("Lines run from top to bottom; the last assignment before `+ 1` is 4.", "Regels draaien van boven naar beneden; de laatste toekenning vóór `+ 1` is 4."), tag: "trace-order" },
            ],
          },
          {
            id: "var-q2",
            q: L("Which name is **not** a valid variable name?", "Welke naam is **geen** geldige variabelenaam?"),
            options: [
              { code: "3rd_place", correct: true, why: L("Names can't start with a digit.", "Namen kunnen niet met een cijfer beginnen.") },
              { code: "place_3", why: L("Digits are allowed, as long as they're not first.", "Cijfers mogen, zolang ze niet vooraan staan.") },
              { code: "_place", why: L("An underscore at the start is allowed.", "Een underscore vooraan mag.") },
              { code: "Place", why: L("Capitals are allowed (but `Place` ≠ `place`).", "Hoofdletters mogen (maar `Place` ≠ `place`).") },
            ],
          },
          {
            id: "var-q3",
            q: L("In this code, which role does `found` play?", "Welke rol speelt `gevonden` in deze code?"),
            code: L(`found = False
for name in names:
    if name == "Ada":
        found = True`, `gevonden = False
for naam in namen:
    if naam == "Ada":
        gevonden = True`),
            options: [
              { text: L("flag", "vlag"), correct: true, why: L("It remembers a state: has Ada been found yet?", "Hij onthoudt een toestand: is Ada al gevonden?") },
              { text: L("counter", "counter"), why: L("A counter goes up by 1; this one only switches from False to True.", "Een counter gaat steeds 1 omhoog; deze springt alleen van False naar True.") },
              { text: L("stepper", "stapper"), why: L("The stepper here is the loop variable (`name`).", "De stapper is hier de loopvariabele (`naam`).") },
              { text: L("fixed value", "vaste waarde"), why: L("A fixed value never changes, but this one can become True.", "Een vaste waarde verandert nooit, maar deze kan True worden.") },
            ],
          },
          {
            id: "var-q4",
            q: L("What does this print?", "Wat print dit?"),
            code: `Name = "Ada"
name = "Bob"
print(Name)`,
            tag: "case-sensitive",
            options: [
              { text: "`Ada`", correct: true, why: L("`Name` and `name` are two different variables.", "`Name` en `name` zijn twee verschillende variabelen.") },
              { text: "`Bob`", why: L("Python is case-sensitive: `name = \"Bob\"` doesn't touch `Name`.", "Python let op hoofdletters: `name = \"Bob\"` verandert `Name` niet."), tag: "case-sensitive" },
              { text: L("an error", "een fout"), why: L("Both names are valid and both exist.", "Beide namen zijn geldig en bestaan allebei.") },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 3. operators */
  PY.lessons.push({
    id: "operators",
    level: "basics",
    title: L("Operators", "Operatoren"),
    summary: L("Calculate, compare and combine with and, or and not. Plus the tricky modulo.", "Rekenen, vergelijken en combineren met and, or en not. Plus de lastige modulo."),
    intro: L(
      "Operators are the symbols that do something with values: add, multiply, compare. The result of a comparison is always a Boolean: `True` or `False` [@pyexpr].",
      "Operatoren zijn de symbolen die iets doen met waardes: optellen, vermenigvuldigen, vergelijken. De uitkomst van een vergelijking is altijd een Boolean: `True` of `False` [@pyexpr]."
    ),
    goals: [
      L("use `+ - * / // % **` and predict their result", "`+ - * / // % **` gebruiken en hun uitkomst voorspellen"),
      L("change a variable with `+=`, `-=`, `*=`", "een variabele veranderen met `+=`, `-=`, `*=`"),
      L("compare values and combine conditions with `and`, `or`, `not`", "waardes vergelijken en voorwaardes combineren met `and`, `or`, `not`"),
      L("use modulo `%` for remainders, even/odd and clocks", "modulo `%` gebruiken voor restwaardes, even/oneven en klokken"),
    ],
    blocks: [
      { t: "h", id: "math", text: L("Calculating", "Rekenen") },
      {
        t: "table",
        head: [L("Operator", "Operator"), L("Meaning", "Betekenis"), L("Example", "Voorbeeld"), L("Result", "Uitkomst")],
        rows: [
          ["`+`", L("add", "optellen"), "`2 + 2`", "`4`"],
          ["`-`", L("subtract", "aftrekken"), "`8 - 3`", "`5`"],
          ["`*`", L("multiply", "vermenigvuldigen"), "`3 * 4`", "`12`"],
          ["`/`", L("divide (always a float)", "delen (altijd een kommagetal)"), "`8 / 4`", "`2.0`"],
          ["`//`", L("whole division (rounds down)", "gehele deling (rondt naar beneden af)"), "`7 // 3`", "`2`"],
          ["`%`", L("remainder (modulo)", "rest (modulo)"), "`7 % 3`", "`1`"],
          ["`**`", L("power", "tot de macht"), "`7 ** 3`", "`343`"],
        ],
      },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        code: L(
          `print(2 + 2)    # add
print(8 - 3)    # subtract
print(3 * 4)    # multiply
print(8 / 4)    # divide: always gives a float
print(7 // 3)   # whole division: always a whole number
print(7 ** 3)   # 7 to the power 3
print("abc" + "def")  # "adding" text glues it together`,
          `print(2 + 2)    # optellen
print(8 - 3)    # aftrekken
print(3 * 4)    # vermenigvuldigen
print(8 / 4)    # delen, geeft altijd een kommagetal terug
print(7 // 3)   # gehele deling, geeft altijd een geheel getal terug
print(7 ** 3)   # 7 tot de macht 3
print("abc" + "def")  # het "optellen" van tekst plakt het aan elkaar vast`
        ),
        tryThis: [
          L("What does `\"ha\" * 3` give?", "Wat geeft `\"ha\" * 3`?"),
          L("Does `2 + 3 * 4` give 20 or 14? Add brackets to get the other answer.", "Geeft `2 + 3 * 4` nu 20 of 14? Zet haakjes om het andere antwoord te krijgen."),
        ],
      },
      {
        t: "predict",
        id: "pr1",
        code: `print(7 / 2)
print(7 // 2)
print(7 % 2)`,
        tag: "int-division",
        explain: L(
          "`/` is normal division and always gives a float: `3.5` [@pyintro; @pystdtypes]. `//` keeps only the whole part: `3`. `%` gives what is left over: 7 = 3 × 2 + **1**.",
          "`/` is gewoon delen en geeft altijd een float: `3.5` [@pyintro; @pystdtypes]. `//` houdt alleen het gehele deel over: `3`. `%` geeft wat er overblijft: 7 = 3 × 2 + **1**."
        ),
      },
      { t: "h", id: "change", text: L("Changing a variable", "Een variabele aanpassen") },
      {
        t: "p",
        text: L(
          "`x = x + 5` looks impossible in maths, but remember: `=` means *becomes*. Python takes the **old** value of `x`, adds 5, and stores the **new** value back in `x`: x(new) = x(old) + 5. There's a shorter way to write it: `x += 5`.",
          "`x = x + 5` lijkt in de wiskunde onmogelijk, maar onthoud: `=` betekent *wordt*. Python neemt de **oude** waarde van `x`, telt er 5 bij op, en slaat de **nieuwe** waarde weer op in `x`: x(nieuw) = x(oud) + 5. Er is een kortere schrijfwijze: `x += 5`."
        ),
      },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2", "Voorbeeld 2"),
        code: L(
          `x = 2
x = x + 5    # x becomes 7
x += 5       # the same, shorter: x becomes 12
x *= 30      # multiplies x by 30 and stores it as x
x -= 60
print(x)`,
          `x = 2
x = x + 5    # x wordt 7
x += 5       # hetzelfde, korter: x wordt 12
x *= 30      # vermenigvuldigt x met 30 en slaat het op als x
x -= 60
print(x)`
        ),
        tryThis: [L("Predict the final value first, then use **Step through** to check every step.", "Voorspel eerst de eindwaarde, gebruik dan **Stap voor stap** om elke stap te controleren.")],
      },
      {
        t: "note",
        kind: "warn",
        text: L(
          "`x = x + 5` only works when `x` already has a value. On its own it gives a `NameError`: Python can't add 5 to something that doesn't exist yet.",
          "`x = x + 5` werkt alleen als `x` al een waarde heeft. Zonder voorgaande regel krijg je een `NameError`: Python kan geen 5 optellen bij iets dat nog niet bestaat."
        ),
      },
      { t: "h", id: "compare", text: L("Comparing", "Vergelijken") },
      {
        t: "table",
        head: [L("Operator", "Operator"), L("Meaning", "Betekenis"), L("Example", "Voorbeeld")],
        rows: [
          ["`>`", L("greater than", "groter dan"), "`5 > 2` → `True`"],
          ["`>=`", L("greater than or equal", "groter of gelijk"), "`1 >= 1` → `True`"],
          ["`<`", L("less than", "kleiner dan"), "`9 < 1` → `False`"],
          ["`<=`", L("less than or equal", "kleiner of gelijk"), "`2 <= 1` → `False`"],
          ["`==`", L("equal to", "gelijk aan"), "`99 == 99` → `True`"],
          ["`!=`", L("not equal to", "niet gelijk aan"), "`5 != 4` → `True`"],
        ],
      },
      {
        t: "note",
        kind: "warn",
        text: L(
          "`=` stores a value, `==` compares. `x = 3` makes x equal to 3; `x == 3` *asks* whether x is 3 and gives `True` or `False`.",
          "`=` slaat een waarde op, `==` vergelijkt. `x = 3` maakt x gelijk aan 3; `x == 3` *vraagt* of x 3 is en geeft `True` of `False`."
        ),
      },
      {
        t: "predict",
        id: "pr2",
        title: L("A braintwister from the chapter", "Een braintwister uit het hoofdstuk"),
        code: `print(((5 - 3) > 8) == (2**2 != 8))`,
        options: ["True", "False"],
        explain: L(
          "Work from the inside out. Left: `(5 - 3) > 8` → `2 > 8` → `False`. Right: `2**2 != 8` → `4 != 8` → `True`. Then `False == True` → `False`.",
          "Werk van binnen naar buiten. Links: `(5 - 3) > 8` → `2 > 8` → `False`. Rechts: `2**2 != 8` → `4 != 8` → `True`. Dan `False == True` → `False`."
        ),
      },
      { t: "h", id: "logic", text: L("and, or, not", "and, or, not") },
      {
        t: "p",
        text: L(
          "`and` is only `True` when **both** sides are `True` [@pyexpr]. `or` is `True` when **at least one** side is `True`. `not` turns a value around.",
          "`and` is alleen `True` als **beide** kanten `True` zijn [@pyexpr]. `or` is `True` als **minstens één** kant `True` is. `not` draait een waarde om."
        ),
      },
      {
        t: "table",
        head: ["P", "Q", "P and Q", "P or Q", "not P"],
        rows: [
          ["True", "True", "True", "True", "False"],
          ["True", "False", "False", "True", "False"],
          ["False", "True", "False", "True", "True"],
          ["False", "False", "False", "False", "True"],
        ],
      },
      {
        t: "code",
        id: "ex3",
        title: L("Example 3: a ride in the amusement park", "Voorbeeld 3: een attractie in het pretpark"),
        code: L(
          `age = 13
length = 142   # in cm
with_adult = False

may_ride = length >= 140 and (age >= 12 or with_adult)
print(may_ride)`,
          `leeftijd = 13
lengte = 142   # in cm
met_volwassene = False

mag_erin = lengte >= 140 and (leeftijd >= 12 or met_volwassene)
print(mag_erin)`
        ),
        tryThis: [
          L("Find values for which the answer is `False`.", "Zoek waardes waarvoor het antwoord `False` is."),
          L("What changes if you remove the brackets?", "Wat verandert er als je de haakjes weghaalt?"),
        ],
      },
      { t: "h", id: "modulo", text: L("Modulo: the remainder", "Modulo: de rest") },
      {
        t: "p",
        text: L(
          "`a % b` is what's left over when you take as many whole times `b` out of `a` as possible. `14 % 5` is 4, because 14 − 2 × 5 = 4. `25 % 8` is 1, because 25 − 3 × 8 = 1. Modulo is surprisingly useful:",
          "`a % b` is wat er overblijft als je zo vaak mogelijk een hele `b` uit `a` haalt. `14 % 5` is 4, want 14 − 2 × 5 = 4. `25 % 8` is 1, want 25 − 3 × 8 = 1. Modulo is verrassend handig:"
        ),
      },
      {
        t: "list",
        items: [
          L("**even or odd**: `n % 2 == 0` is `True` for even numbers", "**even of oneven**: `n % 2 == 0` is `True` voor even getallen"),
          L("**last digit**: `1234 % 10` is `4`", "**laatste cijfer**: `1234 % 10` is `4`"),
          L("**clocks**: 135 minutes is `135 // 60` hours and `135 % 60` minutes", "**klokken**: 135 minuten is `135 // 60` uur en `135 % 60` minuten"),
          L("**every n-th time**: `if turn % 3 == 0:` happens every third turn", "**elke n-de keer**: `if beurt % 3 == 0:` gebeurt elke derde beurt"),
        ],
      },
      {
        t: "code",
        id: "ex4",
        title: L("Example 4", "Voorbeeld 4"),
        code: L(
          `minutes = 135
print(minutes // 60, "hours and", minutes % 60, "minutes")
print(14 % 5)   # 4 because 14 - 2*5 = 4
print(25 % 8)   # 1 because 25 - 3*8 = 1
print(17 % 2 == 0)  # is 17 even?`,
          `minuten = 135
print(minuten // 60, "uur en", minuten % 60, "minuten")
print(14 % 5)   # 4 want 14 - 2*5 = 4
print(25 % 8)   # 1 want 25 - 3*8 = 1
print(17 % 2 == 0)  # is 17 even?`
        ),
      },
      {
        t: "exercise",
        id: "average",
        kind: "fix",
        title: L("The wrong average", "Het verkeerde gemiddelde"),
        task: L(
          "The average of 6, 7 and 8 is 7.0, but this program says something else. Fix it.",
          "Het gemiddelde van 6, 7 en 8 is 7.0, maar dit programma zegt iets anders. Los het op."
        ),
        starter: L(`a = 6
b = 7
c = 8
average = a + b + c / 3
print(average)`, `a = 6
b = 7
c = 8
gemiddelde = a + b + c / 3
print(gemiddelde)`),
        tests: [
          { label: L("the average is 7.0", "het gemiddelde is 7.0"), type: "expr", expr: L("average == 7.0", "gemiddelde == 7.0"), show: L("average", "gemiddelde") },
          { label: L("prints 7.0", "print 7.0"), type: "io", expect: "7.0" },
        ],
        hints: [
          L("Python does `*` and `/` before `+` and `-`, just like in maths. What is divided by 3 here?", "Python doet `*` en `/` vóór `+` en `-`, net als in de wiskunde. Wat wordt hier door 3 gedeeld?"),
          L("Brackets go first: `(a + b + c) / 3`.", "Haakjes gaan voor: `(a + b + c) / 3`."),
        ],
        solution: L(`a = 6
b = 7
c = 8
average = (a + b + c) / 3
print(average)`, `a = 6
b = 7
c = 8
gemiddelde = (a + b + c) / 3
print(gemiddelde)`),
      },
      {
        t: "exercise",
        id: "clock",
        kind: "write",
        title: L("Seconds to a clock", "Seconden naar een klok"),
        task: L(
          "The variable `total` holds a number of seconds. Calculate the variables `hours`, `minutes` and `seconds` with `//` and `%`, so that 4000 seconds becomes 1 hour, 6 minutes and 40 seconds. Your code must also work when `total` is changed.",
          "De variabele `totaal` bevat een aantal seconden. Reken de variabelen `uren`, `minuten` en `seconden` uit met `//` en `%`, zodat 4000 seconden 1 uur, 6 minuten en 40 seconden wordt. Je code moet ook werken als `totaal` verandert."
        ),
        starter: L(`total = 4000
`, `totaal = 4000
`),
        tests: [
          { label: L("`hours` is 1", "`uren` is 1"), type: "expr", expr: L("hours == 1", "uren == 1"), show: L("hours", "uren") },
          { label: L("`minutes` is 6", "`minuten` is 6"), type: "expr", expr: L("minutes == 6", "minuten == 6"), show: L("minutes", "minuten") },
          { label: L("`seconds` is 40", "`seconden` is 40"), type: "expr", expr: L("seconds == 40", "seconden == 40"), show: L("seconds", "seconden") },
          { label: L("uses `//` and `%`", "gebruikt `//` en `%`"), type: "source", must: ["//", "%"] },
        ],
        hints: [
          L("One hour is 3600 seconds: `hours = total // 3600`.", "Eén uur is 3600 seconden: `uren = totaal // 3600`."),
          L("What's left after the whole hours is `total % 3600`. Split that into minutes and seconds with 60.", "Wat overblijft na de hele uren is `totaal % 3600`. Splits dat in minuten en seconden met 60."),
        ],
        solution: L(`total = 4000
hours = total // 3600
rest = total % 3600
minutes = rest // 60
seconds = rest % 60
print(hours, minutes, seconds)`, `totaal = 4000
uren = totaal // 3600
rest = totaal % 3600
minuten = rest // 60
seconden = rest % 60
print(uren, minuten, seconden)`),
      },
      {
        t: "quiz",
        questions: [
          {
            id: "op-q1",
            q: L("What is `17 % 5`?", "Wat is `17 % 5`?"),
            tag: "int-division",
            options: [
              { text: "`2`", correct: true, why: L("17 = 3 × 5 + 2.", "17 = 3 × 5 + 2.") },
              { text: "`3`", why: L("3 is how many *times* 5 fits in 17 (`17 // 5`). Modulo gives what's left.", "3 is hoe *vaak* 5 in 17 past (`17 // 5`). Modulo geeft wat er overblijft."), tag: "int-division" },
              { text: "`3.4`", why: L("That is `17 / 5`.", "Dat is `17 / 5`."), tag: "int-division" },
            ],
          },
          {
            id: "op-q2",
            q: L("What is `2 ** 3`?", "Wat is `2 ** 3`?"),
            options: [
              { text: "`8`", correct: true, why: L("2 × 2 × 2.", "2 × 2 × 2.") },
              { text: "`6`", why: L("That's `2 * 3`. Two stars means *to the power*.", "Dat is `2 * 3`. Twee sterren betekent *tot de macht*.") },
              { text: "`9`", why: L("That's `3 ** 2`.", "Dat is `3 ** 2`.") },
            ],
          },
          {
            id: "op-q3",
            q: L("What is the result?", "Wat is de uitkomst?"),
            code: `True and not False`,
            tag: "and-or",
            options: [
              { text: "`True`", correct: true, why: L("`not False` is `True`, and `True and True` is `True`.", "`not False` is `True`, en `True and True` is `True`.") },
              { text: "`False`", why: L("`not` turns `False` into `True` first.", "`not` maakt eerst van `False` een `True`."), tag: "and-or" },
            ],
          },
          {
            id: "op-q4",
            q: L("`x = 4`. Which expression is `True`?", "`x = 4`. Welke uitdrukking is `True`?"),
            tag: "and-or",
            options: [
              { code: "x > 5 or x % 2 == 0", correct: true, why: L("The left side is False, but the right side is True (4 is even), and `or` needs only one.", "De linkerkant is False, maar de rechterkant True (4 is even), en `or` heeft er maar één nodig.") },
              { code: "x > 5 and x % 2 == 0", why: L("`and` needs both sides, and 4 > 5 is False.", "`and` wil beide kanten, en 4 > 5 is False."), tag: "and-or" },
              { code: "not x == 4", why: L("`x == 4` is True, so `not` makes it False.", "`x == 4` is True, dus `not` maakt er False van.") },
            ],
          },
          {
            id: "op-q5",
            q: L("What is the value of `x` after these lines?", "Wat is de waarde van `x` na deze regels?"),
            code: `x = 10
x += 3
x *= 2`,
            options: [
              { text: "`26`", correct: true, why: L("10 + 3 = 13, then 13 × 2 = 26.", "10 + 3 = 13, daarna 13 × 2 = 26.") },
              { text: "`16`", why: L("The lines run in order: first `+= 3`, then `*= 2`.", "De regels draaien op volgorde: eerst `+= 3`, dan `*= 2`."), tag: "trace-order" },
              { text: "`10`", why: L("`+=` and `*=` change `x` itself.", "`+=` en `*=` veranderen `x` zelf.") },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 4. input */
  PY.lessons.push({
    id: "input",
    level: "basics",
    title: L("Input and casting", "Input en casting"),
    summary: L("Ask the user for a value, and turn text into numbers.", "De gebruiker om een waarde vragen, en tekst omzetten naar getallen."),
    intro: L(
      "Programs get interesting when the user can type values while the program runs. That is what `input(...)` does. Here, when `input` is waiting, a field appears under the code.",
      "Programma's worden pas echt interessant als de gebruiker waardes kan intypen terwijl het programma draait. Dat doet `input(...)`. Als `input` hier wacht, verschijnt er een invoerveld onder de code."
    ),
    goals: [
      L("ask the user for input with a clear message", "de gebruiker om invoer vragen met een duidelijke boodschap"),
      L("explain why `input` always gives a string", "uitleggen waarom `input` altijd een string geeft"),
      L("cast with `int(...)`, `float(...)` and `str(...)`", "casten met `int(...)`, `float(...)` en `str(...)`"),
    ],
    blocks: [
      { t: "h", id: "input", text: L("Asking for input", "Om invoer vragen") },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        runs: [L(["Ada", "secret123"], ["Ada", "geheim123"])],
        code: L(
          `customer_name = input("Enter your username: ")
customer_password = input("Enter your password: ")
print("Welcome,", customer_name)`,
          `klant_naam = input("Voer uw gebruikersnaam in: ")
klant_wachtwoord = input("Voer hier uw wachtwoord in: ")
print("Welkom,", klant_naam)`
        ),
        tryThis: [L("Leave a space at the end of the message between the quotes. Why is that nicer?", "Laat een spatie staan aan het eind van de boodschap tussen de aanhalingstekens. Waarom is dat netter?")],
      },
      {
        t: "p",
        text: L(
          "Whatever the user types is stored as **text** (a *string*), even when it's a number. Watch what happens here:",
          "Alles wat de gebruiker intypt wordt opgeslagen als **tekst** (een *string*), ook als het een getal is. Kijk wat er hier gebeurt:"
        ),
      },
      {
        t: "predict",
        id: "pr1",
        code: L(`number = input("Number: ")
print(number + number)`, `getal = input("Getal: ")
print(getal + getal)`),
        stdin: ["5"],
        tag: "input-is-string",
        explain: L(
          "`number` is the text `\"5\"`, not the number 5. `+` between two strings glues them together: `\"5\" + \"5\"` is `\"55\"`. (The first line of the output is the question with what the user typed.)",
          "`getal` is de tekst `\"5\"`, niet het getal 5. `+` tussen twee strings plakt ze aan elkaar: `\"5\" + \"5\"` is `\"55\"`. (De eerste regel van de uitvoer is de vraag met wat de gebruiker typte.)"
        ),
      },
      { t: "h", id: "cast", text: L("Casting", "Casting") },
      {
        t: "p",
        text: L(
          "Turning one data type into another is called **casting**. Wrap `int(...)` around the input to get a whole number (*integer*). Think of it as a net that catches what's between the brackets and turns it into a number.",
          "Het omzetten van het ene datatype naar het andere heet **casting**. Zet `int(...)` om de input om een geheel getal (*integer*) te krijgen. Zie het als een vangnet dat alles tussen de haakjes omzet naar een getal."
        ),
      },
      {
        t: "table",
        head: [L("Function", "Functie"), L("Turns into", "Maakt er van"), L("Example", "Voorbeeld")],
        rows: [
          ["`int(...)`", L("a whole number", "een geheel getal"), "`int(\"17\")` → `17`"],
          ["`float(...)`", L("a decimal number", "een kommagetal"), "`float(\"2.5\")` → `2.5`"],
          ["`str(...)`", L("text", "tekst"), "`str(42)` → `\"42\"`"],
        ],
      },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2", "Voorbeeld 2"),
        runs: [["17"], ["30"], L(["seventeen"], ["zeventien"])],
        code: L(
          `age = int(input("Enter your age: "))
print(age >= 18)
print("Next year you will be", age + 1)`,
          `leeftijd = int(input("Voer uw leeftijd in: "))
print(leeftijd >= 18)
print("Volgend jaar word je", leeftijd + 1)`
        ),
        tryThis: [
          L("Remove `int( )` and run again with 17. What error do you get, and why?", "Haal `int( )` weg en voer opnieuw uit met 17. Welke fout krijg je, en waarom?"),
          L("Type `seventeen` instead of a number. What happens? (The lesson *Errors* shows how to handle this.)", "Typ `zeventien` in plaats van een getal. Wat gebeurt er? (De les *Errors* laat zien hoe je dit opvangt.)"),
        ],
      },
      {
        t: "note",
        kind: "warn",
        text: L(
          "Decimal numbers use a **point**: `float(\"2.5\")` works, `float(\"2,5\")` gives a `ValueError` [@pyfunctions]. And `int(\"2.5\")` fails too: use `float` for decimals.",
          "Kommagetallen gebruiken een **punt**: `float(\"2.5\")` werkt, `float(\"2,5\")` geeft een `ValueError` [@pyfunctions]. En `int(\"2.5\")` mislukt ook: gebruik `float` voor kommagetallen."
        ),
      },
      {
        t: "exercise",
        id: "sum",
        kind: "fix",
        title: L("3 + 4 = 34?", "3 + 4 = 34?"),
        task: L(
          "This calculator glues the numbers together instead of adding them. Fix it so that `3` and `4` give `7`.",
          "Deze rekenmachine plakt de getallen aan elkaar in plaats van ze op te tellen. Los het op zodat `3` en `4` samen `7` geven."
        ),
        starter: L(`a = input("First number: ")
b = input("Second number: ")
print(a + b)`, `a = input("Eerste getal: ")
b = input("Tweede getal: ")
print(a + b)`),
        tests: [
          { label: L("3 and 4 give 7", "3 en 4 geven 7"), type: "io", stdin: ["3", "4"], expect: "7" },
          { label: L("10 and 25 give 35", "10 en 25 geven 35"), type: "io", stdin: ["10", "25"], expect: "35" },
        ],
        hints: [L("`input` gives text. Which function turns text into a whole number?", "`input` geeft tekst. Welke functie maakt van tekst een geheel getal?")],
        solution: L(`a = int(input("First number: "))
b = int(input("Second number: "))
print(a + b)`, `a = int(input("Eerste getal: "))
b = int(input("Tweede getal: "))
print(a + b)`),
        tags: ["input-is-string"],
      },
      {
        t: "exercise",
        id: "age",
        kind: "write",
        title: L("How old will you be?", "Hoe oud word je?"),
        task: L(
          "Ask for a name and a year of birth. Then print `Hello` with the name, and on the next line how old the person becomes in 2027. With `Sam` and `2012` the output is:\n`Hello Sam`\n`In 2027 you will be 15`",
          "Vraag om een naam en een geboortejaar. Print dan `Hallo` met de naam, en op de volgende regel hoe oud de persoon wordt in 2027. Met `Sam` en `2012` is de uitvoer:\n`Hallo Sam`\n`In 2027 word je 15`"
        ),
        starter: "",
        tests: [
          { label: L("Sam, 2012", "Sam, 2012"), type: "io", stdin: ["Sam", "2012"], expect: L("Hello Sam\nIn 2027 you will be 15", "Hallo Sam\nIn 2027 word je 15") },
          { label: L("Noor, 2010", "Noor, 2010"), type: "io", stdin: ["Noor", "2010"], expect: L("Hello Noor\nIn 2027 you will be 17", "Hallo Noor\nIn 2027 word je 17") },
        ],
        hints: [
          L("Two `input` calls: the first gives the name (text is fine), the second the year (needs `int`).", "Twee keer `input`: de eerste geeft de naam (tekst is prima), de tweede het jaar (heeft `int` nodig)."),
          L("`print(\"In 2027 you will be\", 2027 - year)`", "`print(\"In 2027 word je\", 2027 - jaar)`"),
        ],
        solution: L(`name = input("What is your name? ")
year = int(input("In which year were you born? "))
print("Hello", name)
print("In 2027 you will be", 2027 - year)`, `naam = input("Wat is je naam? ")
jaar = int(input("In welk jaar ben je geboren? "))
print("Hallo", naam)
print("In 2027 word je", 2027 - jaar)`),
      },
      {
        t: "quiz",
        questions: [
          {
            id: "in-q1",
            q: L("The user types `12`. What is the type of `answer`?", "De gebruiker typt `12`. Wat is het type van `antwoord`?"),
            code: L(`answer = input("How many? ")`, `antwoord = input("Hoeveel? ")`),
            tag: "input-is-string",
            options: [
              { text: L("`str` (text)", "`str` (tekst)"), correct: true, why: L("`input` always gives a string.", "`input` geeft altijd een string.") },
              { text: L("`int` (whole number)", "`int` (geheel getal)"), why: L("Even digits arrive as text. You need `int(...)` to make it a number.", "Ook cijfers komen binnen als tekst. Je hebt `int(...)` nodig om er een getal van te maken."), tag: "input-is-string" },
            ],
          },
          {
            id: "in-q2",
            q: L("What happens with `int(\"2.5\")`?", "Wat gebeurt er met `int(\"2.5\")`?"),
            options: [
              { text: L("a `ValueError`", "een `ValueError`"), correct: true, why: L("`int` only accepts text with whole numbers. Use `float(\"2.5\")`.", "`int` accepteert alleen tekst met hele getallen. Gebruik `float(\"2.5\")`.") },
              { text: "`2`", why: L("`int(2.5)` (a number) gives 2, but the *text* `\"2.5\"` can't be read by `int`.", "`int(2.5)` (een getal) geeft 2, maar de *tekst* `\"2.5\"` kan `int` niet lezen.") },
              { text: "`3`", why: L("`int` never rounds up, and here it can't even read the text.", "`int` rondt nooit naar boven af, en hier kan hij de tekst niet eens lezen.") },
            ],
          },
          {
            id: "in-q3",
            q: L("Which line gives a `TypeError` if the user types 20?", "Welke regel geeft een `TypeError` als de gebruiker 20 typt?"),
            code: L(`age = input("Age: ")`, `leeftijd = input("Leeftijd: ")`),
            tag: "input-is-string",
            options: [
              { code: L("print(age > 18)", "print(leeftijd > 18)"), correct: true, why: L("You can't compare text with a number.", "Je kunt tekst niet met een getal vergelijken.") },
              { code: L("print(age + \"!\")", "print(leeftijd + \"!\")"), why: L("Text + text is fine: `20!`.", "Tekst + tekst is prima: `20!`.") },
              { code: L("print(age * 2)", "print(leeftijd * 2)"), why: L("Text × number repeats the text: `2020`. Surprising, but no error.", "Tekst × getal herhaalt de tekst: `2020`. Verrassend, maar geen fout.") },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 5. if-elif-else */
  PY.lessons.push({
    id: "ifelse",
    level: "basics",
    title: L("Control flow: if, elif, else", "Control flow: if, elif, else"),
    summary: L("Let the program choose: do one thing or another depending on a condition.", "Laat het programma kiezen: het ene of het andere doen afhankelijk van een voorwaarde."),
    intro: L(
      "With **control flow** one program can do different things in different situations. `if` checks a condition; only when it is `True` does the indented code below it run.",
      "Met **control flow** kan één programma verschillende dingen doen in verschillende situaties. `if` controleert een voorwaarde; alleen als die `True` is, draait de ingesprongen code eronder."
    ),
    goals: [
      L("write `if`, `elif` and `else` with a colon and indentation", "`if`, `elif` en `else` schrijven met een dubbele punt en inspringing"),
      L("predict which branch runs (and that only one does)", "voorspellen welke tak draait (en dat dat er maar één is)"),
      L("combine conditions with `and` / `or`", "voorwaardes combineren met `and` / `or`"),
    ],
    blocks: [
      { t: "h", id: "if", text: L("if and else", "if en else") },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1: a text adventure", "Voorbeeld 1: een tekstavontuur"),
        runs: [L(["left"], ["links"]), L(["Left"], ["Links"]), L(["right"], ["rechts"])],
        code: L(
          `direction = input("Choose right or left: ")

if direction == "left":
    print("On the left you see a wooden door. It's locked.")
else:
    print("On the right you see a long corridor lit by candles.")`,
          `richting = input("Kies rechts of links: ")

if richting == "links":
    print("Links zie je een houten deur die op slot zit.")
else:
    print("Rechts zie je een lange gang verlicht door kaarsen.")`
        ),
        tryThis: [
          L("Compare the recorded runs with `left` and `Left`. Why is the answer different?", "Vergelijk de opgenomen uitvoer met `links` en met `Links`. Waarom is het antwoord anders?"),
          L("Use **Step through** to see which lines are skipped.", "Gebruik **Stap voor stap** om te zien welke regels worden overgeslagen."),
        ],
      },
      {
        t: "p",
        text: L(
          "The **indentation** (4 spaces) shows which code belongs to which branch [@pep8; @pycompound]. The line with `if` or `else` always ends with a **colon** `:`. Exactly one of the two branches runs: never both, never neither.",
          "De **inspringing** (4 spaties) laat zien welke code bij welke tak hoort [@pep8; @pycompound]. De regel met `if` of `else` eindigt altijd met een **dubbele punt** `:`. Precies één van de twee takken draait: nooit allebei, nooit geen van beide."
        ),
      },
      { t: "h", id: "elif", text: L("More choices with elif", "Meer keuzes met elif") },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2", "Voorbeeld 2"),
        runs: [L(["north"], ["noord"]), L(["east"], ["oost"]), L(["up"], ["boven"])],
        code: L(
          `direction = input("Choose north, west, south or east: ")

if direction == "north":
    print("To the north is the sea.")
elif direction == "west":
    print("To the west are the sea and the UK.")
elif direction == "south":
    print("To the south is Belgium.")
elif direction == "east":
    print("To the east is Germany.")
else:
    print("Enter a valid direction.")`,
          `richting = input("Kies noord, west, zuid of oost: ")

if richting == "noord":
    print("Noord heb je de zee.")
elif richting == "west":
    print("West heb je de zee en het VK.")
elif richting == "zuid":
    print("Zuid heb je België.")
elif richting == "oost":
    print("Oost heb je Duitsland.")
else:
    print("Voer een geldige richting in.")`
        ),
        tryThis: [
          L("Make the program accept capital letters too, with `direction = direction.lower()` after the input.", "Laat het programma ook hoofdletters accepteren, met `richting = richting.lower()` na de input."),
        ],
      },
      {
        t: "predict",
        id: "pr1",
        code: L(`temperature = 25
if temperature > 10:
    print("nice")
elif temperature > 20:
    print("warm")
else:
    print("cold")`, `temperatuur = 25
if temperatuur > 10:
    print("lekker")
elif temperatuur > 20:
    print("warm")
else:
    print("koud")`),
        tag: "elif-chain",
        explain: L(
          "25 is more than 20, but Python checks from top to bottom and stops at the first condition that is `True`: `25 > 10` [@pycompound]. The `elif` is never checked. To get \"warm\", put the strictest condition first.",
          "25 is meer dan 20, maar Python controleert van boven naar beneden en stopt bij de eerste voorwaarde die `True` is: `25 > 10` [@pycompound]. De `elif` wordt nooit gecontroleerd. Wil je \"warm\", zet dan de strengste voorwaarde bovenaan."
        ),
      },
      {
        t: "note",
        kind: "tip",
        text: L(
          "A line *after* the whole if-block, back at the left margin, always runs, whatever branch was chosen.",
          "Een regel *na* het hele if-blok, weer helemaal links, draait altijd, welke tak er ook gekozen werd."
        ),
      },
      {
        t: "parsons",
        id: "parsons1",
        task: L(
          "Build a program that asks for a grade and prints `Pass` from 5.5 and up, and otherwise `Fail`.",
          "Bouw een programma dat om een cijfer vraagt en vanaf 5.5 `Voldoende` print, en anders `Onvoldoende`."
        ),
        code: L(`grade = float(input("Grade: "))
if grade >= 5.5:
    print("Pass")
else:
    print("Fail")`, `cijfer = float(input("Cijfer: "))
if cijfer >= 5.5:
    print("Voldoende")
else:
    print("Onvoldoende")`),
        distractors: [L("if grade >= 5.5", "if cijfer >= 5.5"), L("else if grade < 5.5:", "else if cijfer < 5.5:"), L("grade = input(\"Grade: \")", "cijfer = input(\"Cijfer: \")")],
      },
      {
        t: "exercise",
        id: "ticket",
        kind: "write",
        title: L("Ticket price", "Kaartjesprijs"),
        task: L(
          "The cinema asks for your age (a whole number). Children under 12 pay 5, people of 65 and older pay 7, everyone else pays 10. Print only the price.",
          "De bioscoop vraagt je leeftijd (een geheel getal). Kinderen onder de 12 betalen 5, mensen van 65 en ouder betalen 7, alle anderen betalen 10. Print alleen de prijs."
        ),
        starter: L(`age = int(input("Age: "))
`, `leeftijd = int(input("Leeftijd: "))
`),
        tests: [
          { label: L("age 8 → 5", "leeftijd 8 → 5"), type: "io", stdin: ["8"], expect: "5" },
          { label: L("age 12 → 10 (12 is not *under* 12)", "leeftijd 12 → 10 (12 is niet *onder* de 12)"), type: "io", stdin: ["12"], expect: "10" },
          { label: L("age 30 → 10", "leeftijd 30 → 10"), type: "io", stdin: ["30"], expect: "10" },
          { label: L("age 64 → 10", "leeftijd 64 → 10"), type: "io", stdin: ["64"], expect: "10" },
          { label: L("age 65 → 7", "leeftijd 65 → 7"), type: "io", stdin: ["65"], expect: "7" },
          { label: L("uses `if`", "gebruikt `if`"), type: "static", require: ["if"] },
        ],
        hints: [
          L("Three possibilities: `if`, `elif`, `else`.", "Drie mogelijkheden: `if`, `elif`, `else`."),
          L("Test the edges: is it `< 12` or `<= 12`? Is it `> 65` or `>= 65`?", "Test de randen: is het `< 12` of `<= 12`? Is het `> 65` of `>= 65`?"),
        ],
        solution: L(`age = int(input("Age: "))
if age < 12:
    print(5)
elif age >= 65:
    print(7)
else:
    print(10)`, `leeftijd = int(input("Leeftijd: "))
if leeftijd < 12:
    print(5)
elif leeftijd >= 65:
    print(7)
else:
    print(10)`),
      },
      {
        t: "exercise",
        id: "password",
        kind: "fix",
        title: L("Password check", "Wachtwoordcontrole"),
        task: L("Fix the bugs: the password `secret` gives `Welcome!`, anything else `Access denied.`", "Los de bugs op: het wachtwoord `geheim` geeft `Welkom!`, al het andere `Toegang geweigerd.`"),
        starter: L(`password = input("Password: ")
if password = "secret":
print("Welcome!")
else
    print("Access denied.")`, `wachtwoord = input("Wachtwoord: ")
if wachtwoord = "geheim":
print("Welkom!")
else
    print("Toegang geweigerd.")`),
        tests: [
          { label: L("the right password", "het goede wachtwoord"), type: "io", stdin: [L("secret", "geheim")], expect: L("Welcome!", "Welkom!") },
          { label: L("a wrong password", "een fout wachtwoord"), type: "io", stdin: ["1234"], expect: L("Access denied.", "Toegang geweigerd.") },
        ],
        hints: [
          L("Comparing needs `==`.", "Vergelijken doe je met `==`."),
          L("Every line that opens a block ends with `:`, and the lines in the block are indented.", "Elke regel die een blok opent eindigt met `:`, en de regels in het blok springen in."),
        ],
        solution: L(`password = input("Password: ")
if password == "secret":
    print("Welcome!")
else:
    print("Access denied.")`, `wachtwoord = input("Wachtwoord: ")
if wachtwoord == "geheim":
    print("Welkom!")
else:
    print("Toegang geweigerd.")`),
        tags: ["assign-vs-compare", "missing-colon", "indentation"],
      },
      {
        t: "quiz",
        questions: [
          {
            id: "if-q1",
            q: L("`x = 7`. What is printed?", "`x = 7`. Wat wordt er geprint?"),
            code: `if x > 5:
    print("A")
elif x > 3:
    print("B")
print("C")`,
            tag: "elif-chain",
            options: [
              { text: L("`A` and `C`", "`A` en `C`"), correct: true, why: L("Only the first true branch runs (A), and `print(\"C\")` is outside the if-block, so it always runs.", "Alleen de eerste ware tak draait (A), en `print(\"C\")` staat buiten het if-blok, dus die draait altijd.") },
              { text: L("`A`, `B` and `C`", "`A`, `B` en `C`"), why: L("After a true `if`, the `elif` is skipped.", "Na een ware `if` wordt de `elif` overgeslagen."), tag: "elif-chain" },
              { text: L("only `A`", "alleen `A`"), why: L("`print(\"C\")` isn't indented, so it isn't part of the if-block.", "`print(\"C\")` springt niet in, dus hoort niet bij het if-blok."), tag: "indentation" },
            ],
          },
          {
            id: "if-q2",
            q: L("When does the `else` branch run?", "Wanneer draait de `else`-tak?"),
            options: [
              { text: L("when all conditions above it are `False`", "als alle voorwaardes erboven `False` zijn"), correct: true },
              { text: L("always, at the end", "altijd, aan het eind"), why: L("`else` is one of the branches; only one branch runs.", "`else` is één van de takken; er draait maar één tak."), tag: "elif-chain" },
              { text: L("when the last `elif` is `False`", "als de laatste `elif` `False` is"), why: L("*All* earlier conditions must be `False`, not just the last.", "*Alle* eerdere voorwaardes moeten `False` zijn, niet alleen de laatste.") },
            ],
          },
          {
            id: "if-q3",
            q: L("What is wrong here?", "Wat is hier fout?"),
            code: `if score > 100
    print("Record!")`,
            tag: "missing-colon",
            options: [
              { text: L("the colon after the condition is missing", "de dubbele punt na de voorwaarde mist"), correct: true },
              { text: L("`>` should be `>=`", "`>` moet `>=` zijn"), why: L("Both are allowed, it depends on what you mean.", "Allebei mogen, het hangt ervan af wat je bedoelt.") },
              { text: L("`print` shouldn't be indented", "`print` moet niet inspringen"), why: L("It *must* be indented to belong to the `if`.", "Hij *moet* inspringen om bij de `if` te horen."), tag: "indentation" },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 6. lists */
  PY.lessons.push({
    id: "lists",
    level: "basics",
    title: L("Lists", "Lists (lijsten)"),
    summary: L("Keep many values in one variable and reach them by index.", "Veel waardes in één variabele bewaren en ze via een index ophalen."),
    intro: L(
      "A list is a **data structure**: one variable that holds several values (elements). Every element has an **index**, its position. Indexes start at **0**.",
      "Een list is een **datastructuur**: één variabele die meerdere waardes (elementen) bevat. Elk element heeft een **index**, zijn positie. Indexen beginnen bij **0**."
    ),
    goals: [
      L("create a list and read or change an element by index", "een lijst maken en een element via de index lezen of veranderen"),
      L("use `append`, `insert`, `remove`, `sort` and `len`", "`append`, `insert`, `remove`, `sort` en `len` gebruiken"),
      L("predict how indexes shift after `insert` and `remove`", "voorspellen hoe indexen verschuiven na `insert` en `remove`"),
    ],
    blocks: [
      { t: "h", id: "index", text: L("Index", "Index") },
      {
        t: "table",
        head: [L("index", "index"), "0", "1", "2", "3", "4"],
        rows: [[L("element", "element"), "3", "1", "2", "5", "4"]],
      },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        code: L(
          `example_list = [3, 1, 2, 5, 4]
print(example_list[3])   # 3 is the index of 5

example_list[0] += 2     # adds 2 to the first element
example_list[4] = 200    # changes the last element to 200
print(example_list)
print(len(example_list)) # the number of elements`,
          `voorbeeld_list = [3, 1, 2, 5, 4]
print(voorbeeld_list[3])   # 3 is de index waarde van 5

voorbeeld_list[0] += 2     # dit telt 2 op bij het eerste element
voorbeeld_list[4] = 200    # dit verandert het laatste element naar 200
print(voorbeeld_list)
print(len(voorbeeld_list)) # het aantal elementen`
        ),
        tryThis: [
          L("Print `example_list[5]`. Read the error: what's the highest index of this list?", "Print `voorbeeld_list[5]`. Lees de fout: wat is de hoogste index van deze lijst?"),
          L("Try `example_list[-1]`. Negative indexes count from the end.", "Probeer `voorbeeld_list[-1]`. Negatieve indexen tellen vanaf het einde."),
        ],
      },
      { t: "h", id: "methods", text: L("Adding, removing, sorting", "Toevoegen, verwijderen, sorteren") },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2: append", "Voorbeeld 2: append"),
        code: L(
          `powers_of_2 = [1, 2, 4, 8, 16]
powers_of_2.append(32)   # adds 32 to the end
powers_of_2.append(64)
print(powers_of_2)`,
          `machten_van_2 = [1, 2, 4, 8, 16]
machten_van_2.append(32)   # dit voegt 32 toe aan het einde van de list
machten_van_2.append(64)
print(machten_van_2)`
        ),
      },
      {
        t: "predict",
        id: "pr1",
        title: L("insert puts an element at an index", "insert zet een element op een index"),
        code: `test_list = [2, 5, 6, 9, 11]
test_list.insert(1, 3)
test_list.insert(4, 8)
print(test_list)`,
        tag: "list-shift",
        explain: L(
          "After the first `insert` the list is `[2, 3, 5, 6, 9, 11]`: everything from index 1 moved one place. The second `insert` uses the **new** indexes: index 4 is now where 9 is, so 8 goes before 9.",
          "Na de eerste `insert` is de lijst `[2, 3, 5, 6, 9, 11]`: alles vanaf index 1 is één plek opgeschoven. De tweede `insert` gebruikt de **nieuwe** indexen: op index 4 staat nu 9, dus 8 komt vóór de 9."
        ),
      },
      {
        t: "code",
        id: "ex3",
        title: L("Example 3: remove and sort", "Voorbeeld 3: remove en sort"),
        code: L(
          `error_list = [1, 2, "ERROR", 4, 5, "ERROR"]
error_list.remove("ERROR")   # removes only the first "ERROR"
print(error_list)
error_list.remove("ERROR")   # and now the second one
print(error_list)

numbers = [3, 1, 2, 5, 4]
numbers.sort()
print(numbers)
print(5 in numbers, 9 in numbers)   # is it in the list?`,
          `error_lijst = [1, 2, "ERROR", 4, 5, "ERROR"]
error_lijst.remove("ERROR")   # dit verwijdert alleen de eerste "ERROR"
print(error_lijst)
error_lijst.remove("ERROR")   # en nu de tweede
print(error_lijst)

getallen = [3, 1, 2, 5, 4]
getallen.sort()
print(getallen)
print(5 in getallen, 9 in getallen)   # staat het in de lijst?`
        ),
        tryThis: [L("Sort from high to low with `numbers.sort(reverse=True)`.", "Sorteer van hoog naar laag met `getallen.sort(reverse=True)`.")],
      },
      {
        t: "note",
        kind: "warn",
        text: L(
          "`sort`, `append`, `insert` and `remove` change the list **itself** and give back `None`. So write `numbers.sort()`, not `numbers = numbers.sort()` (then `numbers` becomes `None`).",
          "`sort`, `append`, `insert` en `remove` veranderen de lijst **zelf** en geven `None` terug. Schrijf dus `getallen.sort()`, niet `getallen = getallen.sort()` (dan wordt `getallen` `None`)."
        ),
      },
      {
        t: "note",
        kind: "deeper",
        text: L(
          "A list can hold different types at the same time, like `[1, \"two\", 3.0, True]`. Usually you keep one kind of value in a list, because that makes it easy to loop over.",
          "Een lijst kan verschillende types tegelijk bevatten, zoals `[1, \"twee\", 3.0, True]`. Meestal bewaar je één soort waarde in een lijst, omdat je er dan makkelijk overheen kunt loopen."
        ),
      },
      {
        t: "exercise",
        id: "fixsort",
        kind: "fix",
        title: L("Sorting doesn't work", "Sorteren werkt niet"),
        task: L("This program should print the sorted list, but it crashes. Read the error message and fix it.", "Dit programma zou de gesorteerde lijst moeten printen, maar het crasht. Lees de foutmelding en los het op."),
        starter: L(`example_list = [3, 1, 2, 5, 4]
example_list.sort()
print(example_lijst)`, `voorbeeld_list = [3, 1, 2, 5, 4]
voorbeeld_list.sort()
print(voorbeeld_lijst)`),
        tests: [{ label: L("prints the sorted list", "print de gesorteerde lijst"), type: "io", expect: "[1, 2, 3, 4, 5]" }],
        hints: [L("Compare the name on the last line letter by letter with the name on the first line.", "Vergelijk de naam op de laatste regel letter voor letter met de naam op de eerste regel.")],
        solution: L(`example_list = [3, 1, 2, 5, 4]
example_list.sort()
print(example_list)`, `voorbeeld_list = [3, 1, 2, 5, 4]
voorbeeld_list.sort()
print(voorbeeld_list)`),
      },
      {
        t: "exercise",
        id: "shopping",
        kind: "write",
        title: L("Shopping list", "Boodschappenlijst"),
        task: L(
          "Start with `shopping = [\"bread\", \"milk\"]`. Then, with list methods: add `\"cheese\"` at the end, put `\"apples\"` at the front, remove `\"milk\"` and sort the list. Print the list at the end.",
          "Begin met `boodschappen = [\"brood\", \"melk\"]`. Doe daarna met list-methodes: voeg `\"kaas\"` toe aan het einde, zet `\"appels\"` vooraan, verwijder `\"melk\"` en sorteer de lijst. Print de lijst aan het eind."
        ),
        starter: L(`shopping = ["bread", "milk"]
`, `boodschappen = ["brood", "melk"]
`),
        tests: [
          {
            label: L("the final list is right", "de eindlijst klopt"),
            type: "expr",
            expr: L("shopping == ['apples', 'bread', 'cheese']", "boodschappen == ['appels', 'brood', 'kaas']"),
            show: L("shopping", "boodschappen"),
          },
          { label: L("uses `append`, `insert`, `remove` and `sort`", "gebruikt `append`, `insert`, `remove` en `sort`"), type: "static", require: ["call:.append", "call:.insert", "call:.remove", "call:.sort"] },
        ],
        hints: [
          L("`insert(0, ...)` puts something at the very front.", "`insert(0, ...)` zet iets helemaal vooraan."),
          L("`sort()` puts text in alphabetical order.", "`sort()` zet tekst op alfabetische volgorde."),
        ],
        solution: L(`shopping = ["bread", "milk"]
shopping.append("cheese")
shopping.insert(0, "apples")
shopping.remove("milk")
shopping.sort()
print(shopping)`, `boodschappen = ["brood", "melk"]
boodschappen.append("kaas")
boodschappen.insert(0, "appels")
boodschappen.remove("melk")
boodschappen.sort()
print(boodschappen)`),
      },
      {
        t: "quiz",
        questions: [
          {
            id: "list-q1",
            q: L("`lst = [3, 1, 2, 5, 4]`. What is `lst[3]`?", "`lijst = [3, 1, 2, 5, 4]`. Wat is `lijst[3]`?"),
            tag: "off-by-one",
            options: [
              { text: "`5`", correct: true, why: L("Index 0 is 3, 1 is 1, 2 is 2, 3 is 5.", "Index 0 is 3, 1 is 1, 2 is 2, 3 is 5.") },
              { text: "`2`", why: L("That's the *third* element, at index 2. Counting starts at 0.", "Dat is het *derde* element, op index 2. Tellen begint bij 0."), tag: "off-by-one" },
              { text: "`3`", why: L("3 is the element at index 0.", "3 is het element op index 0.") },
            ],
          },
          {
            id: "list-q2",
            q: L("A list has 6 elements. What is the index of the last one?", "Een lijst heeft 6 elementen. Wat is de index van de laatste?"),
            tag: "off-by-one",
            options: [
              { text: "`5`", correct: true, why: L("Indexes run from 0 to `len - 1`.", "Indexen lopen van 0 tot `len - 1`.") },
              { text: "`6`", why: L("Index 6 would be the 7th element: an `IndexError`.", "Index 6 zou het 7e element zijn: een `IndexError`."), tag: "off-by-one" },
            ],
          },
          {
            id: "list-q3",
            q: L("What does this print?", "Wat print dit?"),
            code: `x = [4, 7, 4, 1]
x.remove(4)
print(x)`,
            options: [
              { text: "`[7, 4, 1]`", correct: true, why: L("`remove` takes away only the first 4.", "`remove` haalt alleen de eerste 4 weg.") },
              { text: "`[7, 1]`", why: L("`remove` stops after the first match.", "`remove` stopt na de eerste die hij vindt.") },
              { text: "`[4, 7, 4]`", why: L("`remove(4)` removes the *value* 4, not the element at *index* 4.", "`remove(4)` verwijdert de *waarde* 4, niet het element op *index* 4.") },
            ],
          },
          {
            id: "list-q4",
            q: L("What is `result` after this code?", "Wat is `resultaat` na deze code?"),
            code: L(`numbers = [3, 1, 2]
result = numbers.sort()`, `getallen = [3, 1, 2]
resultaat = getallen.sort()`),
            tag: "none-return",
            options: [
              { text: "`None`", correct: true, why: L("`sort()` sorts the list itself and returns nothing.", "`sort()` sorteert de lijst zelf en geeft niets terug.") },
              { text: "`[1, 2, 3]`", why: L("The *list* is now `[1, 2, 3]`, but `sort()` itself gives back `None`.", "De *lijst* is nu `[1, 2, 3]`, maar `sort()` zelf geeft `None` terug."), tag: "none-return" },
            ],
          },
        ],
      },
    ],
  });

  /* ================================================================ 7. loops */
  PY.lessons.push({
    id: "loops",
    level: "basics",
    title: L("Loops: while and for", "Loops: while en for"),
    summary: L("Repeat code: a number of times, for every element, or until something happens.", "Code herhalen: een aantal keer, voor elk element, of totdat er iets gebeurt."),
    intro: L(
      "A loop repeats a piece of code. A `while` loop repeats **as long as** a condition is `True`. A `for` loop goes through a list or `range` **one element at a time**.",
      "Een loop herhaalt een stuk code. Een `while`-loop herhaalt **zolang** een voorwaarde `True` is. Een `for`-loop gaat **element voor element** door een lijst of `range`."
    ),
    goals: [
      L("write a `while` loop with a counter and stop it in time", "een `while`-loop met een counter schrijven en op tijd laten stoppen"),
      L("loop over a list and over `range(start, stop, step)`", "over een lijst en over `range(start, stop, stapgrootte)` loopen"),
      L("explain why `for x in list: x += 1` doesn't change the list", "uitleggen waarom `for x in lijst: x += 1` de lijst niet verandert"),
      L("add up values (gatherer) and find the biggest (most wanted)", "waardes optellen (verzamelaar) en de grootste vinden (meest gezocht)"),
    ],
    blocks: [
      { t: "h", id: "while", text: L("while", "while") },
      {
        t: "code",
        id: "ex1",
        title: L("Example 1", "Voorbeeld 1"),
        code: `i = 0
while i < 10:
    print(i)
    i += 1`,
        tryThis: [
          L("Step through it. How often is the condition `i < 10` checked? (Hint: one more time than the loop runs.)", "Stap erdoorheen. Hoe vaak wordt de voorwaarde `i < 10` gecontroleerd? (Hint: één keer vaker dan de loop draait.)"),
          L("Make it count from 1 to 10. Then make it count down from 10 to 1.", "Laat hem tellen van 1 tot en met 10. Laat hem daarna aftellen van 10 tot 1."),
        ],
      },
      {
        t: "p",
        text: L(
          "`i` is a **counter**: it starts *before* the loop and goes up by 1 inside it. A `while` loop is handy when you don't know beforehand how often it has to repeat.",
          "`i` is een **counter**: hij begint *vóór* de loop en gaat erin steeds 1 omhoog. Een `while`-loop is handig als je van tevoren niet weet hoe vaak hij moet herhalen."
        ),
      },
      {
        t: "note",
        kind: "warn",
        text: L(
          "Forget `i += 1` and the condition stays `True` forever: an **endless loop**. In Jupyter the cell keeps running (you see `[*]`): press the ■ (interrupt) button to stop it [@jupyter].",
          "Vergeet je `i += 1`, dan blijft de voorwaarde voor altijd `True`: een **eindeloze loop**. In Jupyter blijft de cel dan draaien (je ziet `[*]`): druk op de ■-knop (interrupt) om hem te stoppen [@jupyter]."
        ),
      },
      {
        t: "predict",
        id: "pr1",
        code: `n = 1
while n < 20:
    n = n * 3
print(n)`,
        tag: "endless-loop",
        explain: L(
          "n becomes 3, 9, then 27. After 27 the condition `27 < 20` is `False`, so the loop stops. The `print` is outside the loop, so it runs once, with the final value.",
          "n wordt 3, 9 en dan 27. Na 27 is de voorwaarde `27 < 20` `False`, dus de loop stopt. De `print` staat buiten de loop, dus die draait één keer, met de eindwaarde."
        ),
      },
      { t: "h", id: "for", text: L("for", "for") },
      {
        t: "code",
        id: "ex2",
        title: L("Example 2", "Voorbeeld 2"),
        code: L(`numbers = [2, 4, 6, 8, 10, 12, 14]

for number in numbers:
    print(number)`, `lijst = [2, 4, 6, 8, 10, 12, 14]

for getal in lijst:
    print(getal)`),
        tryThis: [L("Print `number * 10` instead.", "Print in plaats daarvan `getal * 10`.")],
      },
      {
        t: "p",
        text: L(
          "The `for` loop makes a temporary variable (here `number`) and gives it a **copy** of each element in turn: first 2, then 4, and so on. This variable is a **stepper**.",
          "De `for`-loop maakt een tijdelijke variabele (hier `getal`) en geeft die om de beurt een **kopie** van elk element: eerst 2, dan 4, enzovoort. Deze variabele is een **stapper**."
        ),
      },
      { t: "h3", text: L("range", "range") },
      {
        t: "p",
        text: L(
          "`range(start, stop, step)` makes a series of numbers. It starts at `start`, goes **up to but not including** `stop`, in steps of `step`. Start and step are optional: they are 0 and 1 if you leave them out.",
          "`range(start, stop, stapgrootte)` maakt een reeks getallen. Hij begint bij `start`, loopt **tot maar niet met** `stop`, in stappen van `stapgrootte`. Start en stapgrootte zijn optioneel: ze zijn 0 en 1 als je ze weglaat."
        ),
      },
      {
        t: "code",
        id: "ex3",
        title: L("Example 3: both loops print test 10 times", "Voorbeeld 3: beide loops printen 10 keer test"),
        code: `for x in range(0, 10, 1):
    print("test", x)

for y in range(10):
    print("test", y)`,
      },
      {
        t: "predict",
        id: "pr2",
        code: `for x in range(2, 10, 3):
    print(x)`,
        tag: "range-end",
        explain: L("Start at 2 and add 3 each time: 2, 5, 8. The next one would be 11, which is past the stop value 10.", "Begin bij 2 en tel er steeds 3 bij op: 2, 5, 8. De volgende zou 11 zijn, en dat is voorbij de stopwaarde 10."),
      },
      { t: "h", id: "copy", text: L("Changing a list in a loop", "Een lijst aanpassen in een loop") },
      {
        t: "predict",
        id: "pr3",
        code: L(`example_list = [1, 3, 5, 7]
for element in example_list:
    element += 1
print(example_list)`, `voorbeeld_list = [1, 3, 5, 7]
for element in voorbeeld_list:
    element += 1
print(voorbeeld_list)`),
        tag: "loop-copy",
        explain: L(
          "`element` is only a copy. `element += 1` changes the copy, not the list. Step through it and watch: `element` changes, the list doesn't.",
          "`element` is maar een kopie. `element += 1` verandert de kopie, niet de lijst. Stap erdoorheen en kijk: `element` verandert, de lijst niet."
        ),
      },
      {
        t: "p",
        text: L(
          "To change the list, loop over the **indexes** instead. `len(...)` gives the length, and `range(len(...))` gives all indexes:",
          "Om de lijst te veranderen loop je over de **indexen**. `len(...)` geeft de lengte, en `range(len(...))` geeft alle indexen:"
        ),
      },
      {
        t: "code",
        id: "ex4",
        title: L("Example 4", "Voorbeeld 4"),
        code: L(
          `example_list = [1, 3, 5, 7]
list_length = len(example_list)   # this is 4

for index in range(list_length):  # 0, 1, 2, 3
    example_list[index] += 1

print(example_list)`,
          `voorbeeld_list = [1, 3, 5, 7]
lengte_list = len(voorbeeld_list)   # dit is gelijk aan 4

for index in range(lengte_list):    # 0, 1, 2, 3
    voorbeeld_list[index] += 1

print(voorbeeld_list)`
        ),
      },
      { t: "h", id: "sum", text: L("Adding up and finding the biggest", "Optellen en de grootste vinden") },
      {
        t: "p",
        text: L(
          "Copies are perfect when you only *read* the elements. A **gatherer** collects them, for example in a sum. A **most wanted** variable remembers the best one so far.",
          "Kopieën zijn perfect als je de elementen alleen *leest*. Een **verzamelaar** verzamelt ze, bijvoorbeeld in een som. Een **meest gezocht**-variabele onthoudt de beste tot nu toe."
        ),
      },
      {
        t: "code",
        id: "ex5",
        title: L("Example 5", "Voorbeeld 5"),
        code: L(
          `numbers = [4, 9, 2, 7]
total = 0             # gatherer
highest = numbers[0]  # most wanted

for number in numbers:
    total += number
    if number > highest:
        highest = number

print("sum:", total)
print("highest:", highest)`,
          `getallen = [4, 9, 2, 7]
som = 0                # verzamelaar
hoogste = getallen[0]  # meest gezocht

for getal in getallen:
    som += getal
    if getal > hoogste:
        hoogste = getal

print("som:", som)
print("hoogste:", hoogste)`
        ),
        tryThis: [L("Also find the lowest number.", "Zoek ook het laagste getal.")],
      },
      { t: "h", id: "break", text: L("while True and break", "while True en break") },
      {
        t: "code",
        id: "ex6",
        title: L("Example 6: keep asking until stop", "Voorbeeld 6: blijf vragen tot stop"),
        runs: [L(["5", "10", "stop"], ["5", "10", "stop"])],
        code: L(
          `total = 0
while True:    # repeats endlessly, unless there's a break
    answer = input("Number (or stop): ")
    if answer == "stop":
        break  # ends the while loop
    total += int(answer)
print("Total:", total)`,
          `totaal = 0
while True:    # dit herhaalt eindeloos tenzij er een break in de loop is
    antwoord = input("Getal (of stop): ")
    if antwoord == "stop":
        break  # dit eindigt de while loop
    totaal += int(antwoord)
print("Totaal:", totaal)`
        ),
      },
      {
        t: "parsons",
        id: "parsons1",
        task: L("Add up all numbers from 1 to 100 and print the result (5050).", "Tel alle getallen van 1 tot en met 100 op en print het resultaat (5050)."),
        code: L(`total = 0
for number in range(1, 101):
    total += number
print(total)`, `totaal = 0
for getal in range(1, 101):
    totaal += getal
print(totaal)`),
        distractors: [L("for number in range(1, 100):", "for getal in range(1, 100):"), L("total = number", "totaal = getal")],
      },
      {
        t: "exercise",
        id: "countdown",
        kind: "write",
        title: L("Countdown", "Aftellen"),
        task: L("Print the numbers 10 down to 1, each on its own line, and then `Lift-off!`.", "Print de getallen 10 tot en met 1, elk op een eigen regel, en daarna `Lancering!`."),
        starter: "",
        tests: [
          { label: L("counts down and launches", "telt af en lanceert"), type: "io", expect: L("10\n9\n8\n7\n6\n5\n4\n3\n2\n1\nLift-off!", "10\n9\n8\n7\n6\n5\n4\n3\n2\n1\nLancering!") },
          { label: L("uses a loop (not 10 prints)", "gebruikt een loop (geen 10 prints)"), type: "source", must: ["\\b(for|while)\\b"] },
        ],
        hints: [
          L("With `while`: start at 10 and do `-= 1` each time. When must it stop?", "Met `while`: begin bij 10 en doe steeds `-= 1`. Wanneer moet hij stoppen?"),
          L("With `for`: `range(10, 0, -1)` counts down. Why 0 and not 1?", "Met `for`: `range(10, 0, -1)` telt af. Waarom 0 en niet 1?"),
        ],
        solution: L(`for i in range(10, 0, -1):
    print(i)
print("Lift-off!")`, `for i in range(10, 0, -1):
    print(i)
print("Lancering!")`),
      },
      {
        t: "exercise",
        id: "endless",
        kind: "fix",
        title: L("The loop that never stops", "De loop die nooit stopt"),
        task: L("This should print 1 to 5, but it never stops. Run it, see what happens, then fix it.", "Dit zou 1 tot en met 5 moeten printen, maar het stopt nooit. Voer het uit, kijk wat er gebeurt, en los het op."),
        starter: `i = 1
while i <= 5:
    print(i)
i += 1`,
        tests: [{ label: L("prints 1 to 5", "print 1 tot en met 5"), type: "io", expect: "1\n2\n3\n4\n5" }],
        hints: [L("Which lines are *inside* the loop? Look at the indentation of `i += 1`.", "Welke regels staan *in* de loop? Kijk naar het inspringen van `i += 1`.")],
        solution: `i = 1
while i <= 5:
    print(i)
    i += 1`,
        tags: ["endless-loop", "indentation"],
      },
      {
        t: "exercise",
        id: "table",
        kind: "write",
        title: L("Times table", "Tafel"),
        task: L(
          "Ask for a number and print its times table from 1 to 10 in this form (for 7):\n`1 x 7 = 7`\n`2 x 7 = 14`\n…\n`10 x 7 = 70`",
          "Vraag om een getal en print de tafel van 1 tot en met 10 in deze vorm (voor 7):\n`1 x 7 = 7`\n`2 x 7 = 14`\n…\n`10 x 7 = 70`"
        ),
        starter: L(`number = int(input("Which table? "))
`, `getal = int(input("Welke tafel? "))
`),
        tests: [
          { label: L("table of 7", "tafel van 7"), type: "io", stdin: ["7"], expect: Array.from({ length: 10 }, (_, i) => `${i + 1} x 7 = ${(i + 1) * 7}`).join("\n") },
          { label: L("table of 3", "tafel van 3"), type: "io", stdin: ["3"], expect: Array.from({ length: 10 }, (_, i) => `${i + 1} x 3 = ${(i + 1) * 3}`).join("\n") },
          { label: L("uses a loop", "gebruikt een loop"), type: "static", require: ["for"], forbid: [] },
        ],
        hints: [
          L("`for i in range(1, 11):` gives 1 to 10.", "`for i in range(1, 11):` geeft 1 tot en met 10."),
          L("`print(i, \"x\", number, \"=\", i * number)`", "`print(i, \"x\", getal, \"=\", i * getal)`"),
        ],
        solution: L(`number = int(input("Which table? "))
for i in range(1, 11):
    print(i, "x", number, "=", i * number)`, `getal = int(input("Welke tafel? "))
for i in range(1, 11):
    print(i, "x", getal, "=", i * getal)`),
      },
      {
        t: "exercise",
        id: "highest",
        kind: "write",
        title: L("The highest score", "De hoogste score"),
        task: L(
          "Find the highest number in `scores` with a loop and store it in `highest`. Don't use `max()`: the point is to do it yourself. (Tip: what if all scores are negative?)",
          "Zoek met een loop het hoogste getal in `scores` en bewaar het in `hoogste`. Gebruik geen `max()`: het gaat erom het zelf te doen. (Tip: wat als alle scores negatief zijn?)"
        ),
        starter: `scores = [12, 47, 3, 47, 19, 30]
`,
        tests: [
          { label: L("`highest` is 47", "`hoogste` is 47"), type: "expr", expr: L("highest == 47", "hoogste == 47"), show: L("highest", "hoogste") },
          { label: L("uses a `for` loop and no `max()`", "gebruikt een `for`-loop en geen `max()`"), type: "static", require: ["for"], forbid: ["call:max", "call:sorted", "call:.sort"] },
        ],
        hints: [
          L("Start with `highest = scores[0]`: the first score is the best one so far.", "Begin met `hoogste = scores[0]`: de eerste score is tot nu toe de beste."),
          L("For every score: if it is bigger than `highest`, it becomes the new `highest`.", "Voor elke score: als die groter is dan `hoogste`, wordt hij de nieuwe `hoogste`."),
        ],
        solution: L(`scores = [12, 47, 3, 47, 19, 30]
highest = scores[0]
for score in scores:
    if score > highest:
        highest = score
print(highest)`, `scores = [12, 47, 3, 47, 19, 30]
hoogste = scores[0]
for score in scores:
    if score > hoogste:
        hoogste = score
print(hoogste)`),
      },
      {
        t: "quiz",
        questions: [
          {
            id: "loop-q1",
            q: L("How many times does this loop run?", "Hoe vaak draait deze loop?"),
            code: `for i in range(1, 10):
    print(i)`,
            tag: "range-end",
            options: [
              { text: "9", correct: true, why: L("1 up to but not including 10: 1, 2, …, 9.", "1 tot maar niet met 10: 1, 2, …, 9.") },
              { text: "10", why: L("The stop value 10 is not included.", "De stopwaarde 10 doet niet mee."), tag: "range-end" },
              { text: "8", why: L("The start value 1 *is* included.", "De startwaarde 1 doet *wel* mee.") },
            ],
          },
          {
            id: "loop-q2",
            q: L("What is printed?", "Wat wordt er geprint?"),
            code: `i = 5
while i > 0:
    i -= 2
print(i)`,
            options: [
              { text: "`-1`", correct: true, why: L("5 → 3 → 1 → -1. Then `-1 > 0` is False and the loop stops.", "5 → 3 → 1 → -1. Dan is `-1 > 0` False en stopt de loop.") },
              { text: "`1`", why: L("At 1 the condition `1 > 0` is still True, so the loop runs once more.", "Bij 1 is `1 > 0` nog True, dus de loop draait nog een keer."), tag: "trace-order" },
              { text: "`0`", why: L("5 is odd, so subtracting 2 never gives exactly 0.", "5 is oneven, dus 2 aftrekken geeft nooit precies 0.") },
            ],
          },
          {
            id: "loop-q3",
            q: L("Why doesn't this change the list?", "Waarom verandert dit de lijst niet?"),
            code: L(`for x in numbers:
    x = x * 2`, `for x in getallen:
    x = x * 2`),
            tag: "loop-copy",
            options: [
              { text: L("`x` is a copy of each element", "`x` is een kopie van elk element"), correct: true, why: L("Changing the copy doesn't touch the list. Use `numbers[i] = numbers[i] * 2` with `for i in range(len(numbers))`.", "De kopie veranderen raakt de lijst niet. Gebruik `getallen[i] = getallen[i] * 2` met `for i in range(len(getallen))`.") },
              { text: L("`*` doesn't work in a loop", "`*` werkt niet in een loop"), why: L("Calculating works fine in a loop.", "Rekenen werkt prima in een loop.") },
              { text: L("you need `x *= 2`", "je hebt `x *= 2` nodig"), why: L("`x *= 2` is the same as `x = x * 2`: it still only changes the copy.", "`x *= 2` is hetzelfde als `x = x * 2`: het verandert nog steeds alleen de kopie."), tag: "loop-copy" },
            ],
          },
          {
            id: "loop-q4",
            q: L("What does `break` do?", "Wat doet `break`?"),
            options: [
              { text: L("it stops the loop immediately", "hij stopt de loop meteen"), correct: true, why: L("The program continues after the loop.", "Het programma gaat verder na de loop.") },
              { text: L("it stops the whole program", "hij stopt het hele programma"), why: L("Only the loop it's in stops; the code after the loop still runs.", "Alleen de loop waarin hij staat stopt; de code na de loop draait nog.") },
              { text: L("it skips one round", "hij slaat één ronde over"), why: L("That's `continue`.", "Dat is `continue`.") },
            ],
          },
        ],
      },
    ],
  });
})();
