/*
 * errors.js: turns Python's error messages into a friendly explanation, and holds the list
 * of common misconceptions that the progress page tracks.
 *
 *   PY.explainError(error, code) → { title, text, tips: [], tag, suggestion }
 *     error = { type, message, line, traceback } as tools/python/recorder.py records it, or PY.parseTraceback reads it.
 *   PY.MISCONCEPTIONS[tag] = { title, text, lesson }   (shown on the progress page)
 *
 * To add an explanation: add a rule to RULES. The first rule whose type and pattern match wins.
 * A rule may set "tag": the misconception that this error is a sign of.
 */
window.PY = window.PY || {};

PY.MISCONCEPTIONS = {
  "input-is-string": {
    lesson: "input",
    title: { en: "input() always gives text", nl: "input() geeft altijd tekst" },
    text: {
      en: "Whatever the user types arrives as a string, even `17`. Cast it with `int(...)` or `float(...)` before you calculate or compare with numbers.",
      nl: "Wat de gebruiker ook typt, het komt binnen als string, zelfs `17`. Zet het om met `int(...)` of `float(...)` voordat je ermee rekent of het met getallen vergelijkt.",
    },
  },
  "str-plus-int": {
    lesson: "strings",
    title: { en: "Text and numbers don't add up", nl: "Tekst en getallen tel je niet op" },
    text: {
      en: "`\"Age: \" + 12` fails. Turn the number into text with `str(12)`, or use an f-string: `f\"Age: {age}\"`.",
      nl: "`\"Leeftijd: \" + 12` mislukt. Maak van het getal tekst met `str(12)`, of gebruik een f-string: `f\"Leeftijd: {leeftijd}\"`.",
    },
  },
  "assign-vs-compare": {
    lesson: "operators",
    title: { en: "= stores, == compares", nl: "= slaat op, == vergelijkt" },
    text: {
      en: "One `=` puts a value in a variable. Two `==` ask a question: are these equal? The answer is `True` or `False`.",
      nl: "Eén `=` stopt een waarde in een variabele. Twee `==` stellen een vraag: zijn deze gelijk? Het antwoord is `True` of `False`.",
    },
  },
  "missing-colon": {
    lesson: "ifelse",
    title: { en: "Blocks start with a colon", nl: "Blokken beginnen met een dubbele punt" },
    text: {
      en: "Every line that opens a block ends with `:` (`if`, `elif`, `else`, `for`, `while`, `def`, `class`, `try`, `with`).",
      nl: "Elke regel die een blok opent eindigt met `:` (`if`, `elif`, `else`, `for`, `while`, `def`, `class`, `try`, `with`).",
    },
  },
  indentation: {
    lesson: "ifelse",
    title: { en: "Indentation decides what belongs to a block", nl: "Inspringen bepaalt wat bij een blok hoort" },
    text: {
      en: "Lines inside an `if`, loop or function are indented (4 spaces). Lines at the same level belong together.",
      nl: "Regels binnen een `if`, loop of functie springen in (4 spaties). Regels op hetzelfde niveau horen bij elkaar.",
    },
  },
  "string-quotes": {
    lesson: "print",
    title: { en: "Text needs quotes", nl: "Tekst staat tussen aanhalingstekens" },
    text: {
      en: "`\"left\"` is text; `left` without quotes is the name of a variable.",
      nl: "`\"links\"` is tekst; `links` zonder aanhalingstekens is de naam van een variabele.",
    },
  },
  "case-sensitive": {
    lesson: "variables",
    title: { en: "Python is case-sensitive", nl: "Python let op hoofdletters" },
    text: {
      en: "`print`, `Print` and `PRINT` are three different names. Only `print` exists. The same goes for `True`/`true`.",
      nl: "`print`, `Print` en `PRINT` zijn drie verschillende namen. Alleen `print` bestaat. Hetzelfde geldt voor `True`/`true`.",
    },
  },
  "variable-overwrite": {
    lesson: "variables",
    title: { en: "A variable holds one value at a time", nl: "Een variabele bewaart één waarde tegelijk" },
    text: {
      en: "Assigning again replaces the old value. The lines run from top to bottom, so the last assignment wins.",
      nl: "Opnieuw toekennen vervangt de oude waarde. De regels lopen van boven naar beneden, dus de laatste toekenning wint.",
    },
  },
  "shadow-builtin": {
    lesson: "variables",
    title: { en: "Don't reuse Python's own names", nl: "Gebruik de namen van Python zelf niet opnieuw" },
    text: {
      en: "A variable called `list`, `dict`, `str`, `input` or `print` hides Python's function with that name. Pick another name, like `my_list`.",
      nl: "Een variabele die `list`, `dict`, `str`, `input` of `print` heet, verstopt de functie van Python met die naam. Kies een andere naam, zoals `mijn_lijst`.",
    },
  },
  "int-division": {
    lesson: "operators",
    title: { en: "/ versus // versus %", nl: "/ tegenover // tegenover %" },
    text: {
      en: "`7 / 2` is `3.5` (always a float), `7 // 2` is `3` (whole part), `7 % 2` is `1` (the remainder).",
      nl: "`7 / 2` is `3.5` (altijd een float), `7 // 2` is `3` (het gehele deel), `7 % 2` is `1` (de rest).",
    },
  },
  "and-or": {
    lesson: "operators",
    title: { en: "and needs both, or needs one", nl: "and wil beide, or wil er één" },
    text: {
      en: "`A and B` is only `True` when both are `True`. `A or B` is `True` when at least one is `True`.",
      nl: "`A and B` is alleen `True` als beide `True` zijn. `A or B` is `True` als minstens één `True` is.",
    },
  },
  "elif-chain": {
    lesson: "ifelse",
    title: { en: "Only one branch of if-elif-else runs", nl: "Er draait maar één tak van if-elif-else" },
    text: {
      en: "Python checks the conditions from top to bottom and runs the first branch that is `True`. All the others are skipped, even if they are `True` too.",
      nl: "Python controleert de voorwaarden van boven naar beneden en voert de eerste tak uit die `True` is. De rest wordt overgeslagen, ook als die ook `True` is.",
    },
  },
  "off-by-one": {
    lesson: "lists",
    title: { en: "Counting starts at 0", nl: "Tellen begint bij 0" },
    text: {
      en: "The first element has index `0`, the last has index `len(list) - 1`.",
      nl: "Het eerste element heeft index `0`, het laatste index `len(lijst) - 1`.",
    },
  },
  "none-return": {
    lesson: "lists",
    title: { en: "Some methods change the list and return None", nl: "Sommige methodes veranderen de lijst en geven None terug" },
    text: {
      en: "`numbers.sort()` sorts the list itself and gives back `None`. So `x = numbers.sort()` makes `x` equal to `None`.",
      nl: "`getallen.sort()` sorteert de lijst zelf en geeft `None` terug. Dus `x = getallen.sort()` maakt `x` gelijk aan `None`.",
    },
  },
  "list-shift": {
    lesson: "lists",
    title: { en: "insert and remove shift the other elements", nl: "insert en remove schuiven de andere elementen op" },
    text: {
      en: "After an `insert` or `remove`, the elements behind it get a new index.",
      nl: "Na een `insert` of `remove` krijgen de elementen erachter een nieuwe index.",
    },
  },
  "range-end": {
    lesson: "loops",
    title: { en: "range stops before the end", nl: "range stopt vóór het einde" },
    text: {
      en: "`range(1, 5)` gives `1, 2, 3, 4`: the stop value is never included.",
      nl: "`range(1, 5)` geeft `1, 2, 3, 4`: de stopwaarde doet nooit mee.",
    },
  },
  "loop-copy": {
    lesson: "loops",
    title: { en: "The loop variable is a copy", nl: "De loopvariabele is een kopie" },
    text: {
      en: "In `for x in numbers: x += 1` only the copy `x` changes, the list stays the same. Loop over the indexes to change the list.",
      nl: "In `for x in getallen: x += 1` verandert alleen de kopie `x`, de lijst blijft hetzelfde. Loop over de indexen om de lijst aan te passen.",
    },
  },
  "endless-loop": {
    lesson: "loops",
    title: { en: "A while loop needs a way out", nl: "Een while-loop heeft een uitgang nodig" },
    text: {
      en: "Something inside the loop must eventually make the condition `False` (or reach a `break`). Otherwise it never stops.",
      nl: "Iets in de loop moet de voorwaarde uiteindelijk `False` maken (of een `break` bereiken). Anders stopt hij nooit.",
    },
  },
  "string-immutable": {
    lesson: "strings",
    title: { en: "Strings can't be changed in place", nl: "Strings kun je niet ter plekke veranderen" },
    text: {
      en: "`text.upper()` gives a new string; `text` itself stays the same. Store the result: `text = text.upper()`.",
      nl: "`tekst.upper()` geeft een nieuwe string; `tekst` zelf blijft hetzelfde. Bewaar het resultaat: `tekst = tekst.upper()`.",
    },
  },
  "dict-key": {
    lesson: "dicts",
    title: { en: "A dictionary is looked up by key", nl: "Een dictionary zoek je op met een sleutel" },
    text: {
      en: "`grades[\"Anna\"]` finds the value for the key `\"Anna\"`. Keys are exact: `\"anna\"` is a different key. Use `in` to check first.",
      nl: "`cijfers[\"Anna\"]` vindt de waarde bij de sleutel `\"Anna\"`. Sleutels zijn exact: `\"anna\"` is een andere sleutel. Controleer eerst met `in`.",
    },
  },
  "print-not-return": {
    lesson: "functions",
    title: { en: "print shows, return gives back", nl: "print laat zien, return geeft terug" },
    text: {
      en: "`print` only puts text on the screen. `return` hands the value back to the code that called the function, so it can be stored or used.",
      nl: "`print` zet alleen tekst op het scherm. `return` geeft de waarde terug aan de code die de functie aanriep, zodat je hem kunt bewaren of gebruiken.",
    },
  },
  "return-ends": {
    lesson: "functions",
    title: { en: "return ends the function", nl: "return beëindigt de functie" },
    text: {
      en: "As soon as a `return` runs, the function stops. A `return` inside a loop stops the loop too.",
      nl: "Zodra een `return` draait, stopt de functie. Een `return` in een loop stopt ook de loop.",
    },
  },
  "result-ignored": {
    lesson: "functions",
    title: { en: "Use what a function returns", nl: "Gebruik wat een functie teruggeeft" },
    text: {
      en: "Calling `add(a, b)` on its own computes the answer and throws it away. Store it: `total = add(a, b)`.",
      nl: "Alleen `optellen(a, b)` aanroepen rekent het antwoord uit en gooit het weg. Bewaar het: `totaal = optellen(a, b)`.",
    },
  },
  scope: {
    lesson: "functions",
    title: { en: "Variables inside a function are local", nl: "Variabelen in een functie zijn lokaal" },
    text: {
      en: "A variable made inside a function only exists there. Pass values in as parameters and give results back with `return`.",
      nl: "Een variabele die in een functie gemaakt wordt bestaat alleen daar. Geef waardes mee als parameters en geef resultaten terug met `return`.",
    },
  },
  "file-mode": {
    lesson: "files",
    title: { en: "\"w\" wipes, \"a\" adds", nl: "\"w\" wist, \"a\" voegt toe" },
    text: {
      en: "`open(name, \"w\")` empties the file first. `\"a\"` adds to the end. Without a mode the file is only read.",
      nl: "`open(naam, \"w\")` maakt het bestand eerst leeg. `\"a\"` voegt toe aan het einde. Zonder modus wordt het bestand alleen gelezen.",
    },
  },
  "except-else": {
    lesson: "errors",
    title: { en: "else after except runs when nothing went wrong", nl: "else na except draait als er niets misging" },
    text: {
      en: "In `try / except / else` the `else` block runs only when the `try` had no error. To catch every other error use `except Exception:`.",
      nl: "In `try / except / else` draait het `else`-blok alleen als de `try` geen fout had. Om elke andere fout op te vangen gebruik je `except Exception:`.",
    },
  },
  self: {
    lesson: "oop",
    title: { en: "Inside a class, use self.", nl: "Gebruik self. binnen een klasse" },
    text: {
      en: "A method reaches the object's data through `self`: `self.x`, not `x`. Every method has `self` as its first parameter.",
      nl: "Een methode bereikt de gegevens van het object via `self`: `self.x`, niet `x`. Elke methode heeft `self` als eerste parameter.",
    },
  },
  "class-vs-object": {
    lesson: "oop",
    title: { en: "A class is a blueprint, an object is a thing", nl: "Een klasse is een bouwtekening, een object is een ding" },
    text: {
      en: "`Enemy` describes what every enemy has. `rat = Enemy(...)` makes one real enemy with its own values.",
      nl: "`Vijand` beschrijft wat elke vijand heeft. `rat = Vijand(...)` maakt één echte vijand met zijn eigen waardes.",
    },
  },
  "trace-order": {
    lesson: "variables",
    title: { en: "Code runs line by line, top to bottom", nl: "Code draait regel voor regel, van boven naar beneden" },
    text: {
      en: "A line only sees what the lines above it have already done. Trace it step by step with the tracer.",
      nl: "Een regel ziet alleen wat de regels erboven al gedaan hebben. Volg het stap voor stap met de tracer.",
    },
  },
};

(function () {
  const L = (en, nl) => ({ en, nl });

  /* Each rule: type (string or regex), match (regex on the message, optional), test(error, line, code) (optional),
     title, text, tips, tag. Text may use {name}, {value} from the regex groups. */
  const RULES = [
    {
      type: "SyntaxError",
      match: /Maybe you meant '==' or ':=' instead of '='/,
      tag: "assign-vs-compare",
      title: L("= where == was meant", "= waar == bedoeld werd"),
      text: L("To compare two values use `==`. A single `=` stores a value and can't be used inside an `if` or `while`.", "Om twee waardes te vergelijken gebruik je `==`. Eén `=` slaat een waarde op en kan niet in een `if` of `while`."),
    },
    {
      type: "SyntaxError",
      match: /expected ':'/,
      tag: "missing-colon",
      title: L("A colon is missing", "Er mist een dubbele punt"),
      text: L("Lines that start a block (`if`, `elif`, `else`, `for`, `while`, `def`, `class`, `try`, `except`, `with`) end with `:`.", "Regels die een blok beginnen (`if`, `elif`, `else`, `for`, `while`, `def`, `class`, `try`, `except`, `with`) eindigen met `:`."),
    },
    {
      type: "SyntaxError",
      test: (e, line) => /\belse\s+if\b/.test(line),
      tag: "elif-chain",
      title: L("Python writes elif", "Python schrijft elif"),
      text: L("Use `elif condition:` instead of `else if`.", "Gebruik `elif voorwaarde:` in plaats van `else if`."),
    },
    {
      type: "SyntaxError",
      match: /unterminated (triple-quoted )?string literal/,
      tag: "string-quotes",
      title: L("A string isn't closed", "Een string is niet afgesloten"),
      text: L("Text starts and ends with the same quote: `\"like this\"` or `'like this'`.", "Tekst begint en eindigt met hetzelfde aanhalingsteken: `\"zo\"` of `'zo'`."),
    },
    {
      type: "SyntaxError",
      match: /'(.)' was never closed/,
      title: L("A bracket isn't closed", "Een haakje is niet gesloten"),
      text: L("Every `{0}` needs a partner that closes it. Count the brackets on this line (or the line above).", "Elk `{0}` heeft een partner nodig die het sluit. Tel de haakjes op deze regel (of de regel erboven)."),
    },
    {
      type: "SyntaxError",
      match: /unmatched '(.)'|closing parenthesis '(.)' does not match/,
      title: L("Brackets don't match", "Haakjes kloppen niet"),
      text: L("There is a closing bracket without an opening one, or `(` is closed with `]`.", "Er staat een sluitend haakje zonder openend haakje, of `(` wordt gesloten met `]`."),
    },
    {
      type: "SyntaxError",
      match: /invalid character '(.)' \(U\+(2013|2014|201C|201D|2018|2019)\)/,
      title: L("A typographic character slipped in", "Er is een opmaak-teken ingeslopen"),
      text: L("`{0}` looks like a normal character but isn't. Word processors and slides replace `-` with `–` and `\"` with `“ ”`. Type the plain character again.", "`{0}` lijkt op een normaal teken maar is het niet. Tekstverwerkers en dia's vervangen `-` door `–` en `\"` door `“ ”`. Typ het gewone teken opnieuw."),
    },
    {
      type: "SyntaxError",
      match: /invalid character/,
      title: L("A character Python doesn't know", "Een teken dat Python niet kent"),
      text: L("Python code only uses plain letters, digits and symbols outside of strings. Retype this character.", "Python-code gebruikt buiten strings alleen gewone letters, cijfers en symbolen. Typ dit teken opnieuw."),
    },
    {
      type: "SyntaxError",
      match: /Missing parentheses in call to '(\w+)'/,
      title: L("{0} needs brackets", "{0} heeft haakjes nodig"),
      text: L("In Python 3 you write `{0}(...)`.", "In Python 3 schrijf je `{0}(...)`."),
    },
    {
      type: "SyntaxError",
      match: /invalid decimal literal/,
      title: L("A name can't start with a digit", "Een naam kan niet met een cijfer beginnen"),
      text: L("Variable names start with a letter or `_`. Or a number is directly followed by letters (`5x` should be `5 * x`).", "Variabelenamen beginnen met een letter of `_`. Of er staan letters direct achter een getal (`5x` moet `5 * x` zijn)."),
    },
    {
      type: "SyntaxError",
      match: /cannot assign to (literal|expression|function call)/,
      tag: "assign-vs-compare",
      title: L("The left side of = must be a name", "Links van = moet een naam staan"),
      text: L("`=` stores the value on the right into the name on the left: `total = 5`, not `5 = total`. Did you mean `==`?", "`=` stopt de waarde rechts in de naam links: `totaal = 5`, niet `5 = totaal`. Bedoelde je `==`?"),
    },
    {
      type: "SyntaxError",
      match: /'return' outside function/,
      tag: "indentation",
      title: L("return outside a function", "return buiten een functie"),
      text: L("`return` only works inside a `def`. Check the indentation of this line.", "`return` werkt alleen binnen een `def`. Controleer hoe ver deze regel inspringt."),
    },
    {
      type: "SyntaxError",
      match: /'break' outside loop|'continue' not properly in loop/,
      tag: "indentation",
      title: L("break outside a loop", "break buiten een loop"),
      text: L("`break` and `continue` only work inside a `for` or `while`. Check the indentation.", "`break` en `continue` werken alleen binnen een `for` of `while`. Controleer het inspringen."),
    },
    {
      type: /IndentationError|TabError/,
      match: /expected an indented block(?: after '?(\w+)'? statement on line (\d+))?/,
      tag: "indentation",
      title: L("The block is empty or not indented", "Het blok is leeg of springt niet in"),
      text: L("After a line ending in `:` the next lines must be indented (4 spaces) to belong to that block.", "Na een regel die eindigt op `:` moeten de volgende regels inspringen (4 spaties) om bij dat blok te horen."),
    },
    {
      type: /IndentationError|TabError/,
      match: /unexpected indent/,
      tag: "indentation",
      title: L("This line is indented too far", "Deze regel springt te ver in"),
      text: L("Only lines inside a block are indented. Move this line back to the same level as the lines around it.", "Alleen regels binnen een blok springen in. Zet deze regel terug op hetzelfde niveau als de regels eromheen."),
    },
    {
      type: /IndentationError|TabError/,
      tag: "indentation",
      title: L("The indentation doesn't line up", "Het inspringen klopt niet"),
      text: L("Lines in the same block must start at exactly the same column. Use 4 spaces per level (the Tab key does this here).", "Regels in hetzelfde blok moeten precies in dezelfde kolom beginnen. Gebruik 4 spaties per niveau (de Tab-toets doet dat hier)."),
    },
    {
      type: "SyntaxError",
      title: L("Python can't read this line", "Python kan deze regel niet lezen"),
      text: L("Something in the spelling of the code is off: look for a missing `:`, bracket, quote or comma, around the marked spot or on the line before it.", "Er klopt iets niet in de schrijfwijze: zoek naar een missende `:`, haakje, aanhalingsteken of komma, rond de gemarkeerde plek of op de regel ervoor."),
    },
    {
      type: "NameError",
      test: (e) => /name '(Print|Input|Int|Str|Len|Range|true|false|none|TRUE|FALSE)' is not defined/.test(e.message),
      tag: "case-sensitive",
      title: L("Watch the capital letters", "Let op de hoofdletters"),
      text: L("Python is case-sensitive: it's `print`, `input`, `int`, `len`, `range`, `True`, `False` and `None`.", "Python let op hoofdletters: het is `print`, `input`, `int`, `len`, `range`, `True`, `False` en `None`."),
    },
    {
      type: "NameError",
      match: /name '(\w+)' is not defined/,
      test: (e, line, code, m) => m && new RegExp(`(==|!=|print\\(|\\+)\\s*${m[1]}\\b`).test(line) && !new RegExp(`^\\s*${m[1]}\\s*=`, "m").test(code),
      tag: "string-quotes",
      title: L("Is `{0}` meant as text?", "Is `{0}` als tekst bedoeld?"),
      text: L("Without quotes Python looks for a variable named `{0}`. If you mean the word itself, write `\"{0}\"`.", "Zonder aanhalingstekens zoekt Python een variabele met de naam `{0}`. Bedoel je het woord zelf, schrijf dan `\"{0}\"`."),
    },
    {
      type: "NameError",
      match: /name '(\w+)' is not defined/,
      title: L("Python doesn't know `{0}` (yet)", "Python kent `{0}` (nog) niet"),
      text: L("Either `{0}` is misspelled, or it is used before the line that creates it. Code runs from top to bottom.", "Of `{0}` is verkeerd gespeld, of het wordt gebruikt vóór de regel die het maakt. Code draait van boven naar beneden."),
      tip: L("Python's suggestion is often right: check the message for \"Did you mean\".", "De suggestie van Python klopt vaak: kijk in de melding naar \"Did you mean\"."),
    },
    {
      type: "UnboundLocalError",
      test: (e, line, code) => /\bclass\b/.test(code),
      match: /local variable '(\w+)'/,
      tag: "self",
      title: L("Use self.{0} inside a method", "Gebruik self.{0} binnen een methode"),
      text: L("Inside a method `{0}` is a new, empty local variable. The object's value is `self.{0}`.", "Binnen een methode is `{0}` een nieuwe, lege lokale variabele. De waarde van het object is `self.{0}`."),
    },
    {
      type: "UnboundLocalError",
      match: /local variable '(\w+)'/,
      tag: "scope",
      title: L("`{0}` belongs to the function", "`{0}` hoort bij de functie"),
      text: L("Because the function changes `{0}`, Python treats it as a new local variable that has no value yet. Pass it in as a parameter and `return` the new value.", "Omdat de functie `{0}` verandert, ziet Python het als een nieuwe lokale variabele die nog geen waarde heeft. Geef hem mee als parameter en `return` de nieuwe waarde."),
    },
    {
      type: "TypeError",
      match: /can only concatenate str \(not "(\w+)"\) to str/,
      tag: "str-plus-int",
      title: L("Text + {0} doesn't work", "Tekst + {0} werkt niet"),
      text: L("`+` between two strings glues them together, but Python won't glue text to a `{0}`. Use `str(...)` around the number, or an f-string: `f\"Score: {score}\"`.", "`+` tussen twee strings plakt ze aan elkaar, maar Python plakt geen tekst aan een `{0}`. Zet `str(...)` om het getal, of gebruik een f-string: `f\"Score: {score}\"`."),
    },
    {
      type: "TypeError",
      match: /unsupported operand type\(s\) for [^:]+: '(int|float)' and 'str'|unsupported operand type\(s\) for [^:]+: 'str' and '(int|float)'|not supported between instances of '(str|int|float)' and '(str|int|float)'|can't multiply sequence by non-int of type '(str|float)'/,
      tag: "input-is-string",
      title: L("A number and a string are mixed", "Een getal en een string worden gemengd"),
      text: L("One of the values is text, the other a number. Very often the text comes from `input()`: wrap it in `int(...)` or `float(...)` first.", "Eén van de waardes is tekst, de andere een getal. Heel vaak komt de tekst van `input()`: zet er eerst `int(...)` of `float(...)` omheen."),
    },
    {
      type: "TypeError",
      match: /'(int|float)' object is not iterable/,
      tag: "range-end",
      title: L("You can't loop over a single number", "Je kunt niet over één getal loopen"),
      text: L("`for i in 5:` doesn't work. Loop over `range(5)` to repeat 5 times.", "`for i in 5:` werkt niet. Loop over `range(5)` om 5 keer te herhalen."),
    },
    {
      type: "TypeError",
      match: /'NoneType' object/,
      tag: "none-return",
      title: L("A value is None", "Een waarde is None"),
      text: L("`None` means \"nothing\". You probably stored the result of something that returns nothing: a function without `return`, or `list.sort()` / `list.append()` (they change the list itself).", "`None` betekent \"niets\". Je hebt waarschijnlijk het resultaat bewaard van iets dat niets teruggeeft: een functie zonder `return`, of `lijst.sort()` / `lijst.append()` (die veranderen de lijst zelf)."),
    },
    {
      type: "TypeError",
      match: /'(str|int|float|list|dict)' object is not callable/,
      tag: "shadow-builtin",
      title: L("A {0} is used like a function", "Een {0} wordt gebruikt als functie"),
      text: L("Round brackets after a name call a function. Did a variable get the same name as a function (like `list = [...]` or `input = ...`)? Or did you mean square brackets `[...]`?", "Ronde haakjes achter een naam roepen een functie aan. Heeft een variabele dezelfde naam gekregen als een functie (zoals `list = [...]` of `input = ...`)? Of bedoelde je vierkante haakjes `[...]`?"),
    },
    {
      type: "TypeError",
      match: /takes (\d+) positional arguments? but (\d+) (?:was|were) given/,
      test: (e, line, code) => /\bclass\b/.test(code) && /takes 0 positional/.test(e.message),
      tag: "self",
      title: L("The method has no self", "De methode heeft geen self"),
      text: L("Python passes the object itself as the first argument to every method. Add `self` as the first parameter: `def move(self, ...)`.", "Python geeft het object zelf mee als eerste argument van elke methode. Voeg `self` toe als eerste parameter: `def bewegen(self, ...)`."),
    },
    {
      type: "TypeError",
      match: /takes (\d+) positional arguments? but (\d+) (?:was|were) given|missing (\d+) required positional arguments?: (.+)/,
      title: L("The number of arguments doesn't match", "Het aantal argumenten klopt niet"),
      text: L("Count the parameters in the `def` line (or in `__init__` for a class) and the values you pass between the brackets: they must match.", "Tel de parameters in de `def`-regel (of in `__init__` bij een klasse) en de waardes die je tussen de haakjes meegeeft: die moeten gelijk zijn."),
    },
    {
      type: "TypeError",
      match: /'str' object does not support item assignment/,
      tag: "string-immutable",
      title: L("A string can't be changed letter by letter", "Een string kun je niet letter voor letter veranderen"),
      text: L("Build a new string instead, for example with `.replace(...)` or `+`.", "Maak in plaats daarvan een nieuwe string, bijvoorbeeld met `.replace(...)` of `+`."),
    },
    {
      type: "TypeError",
      match: /(list|string) indices must be integers/,
      title: L("An index must be a whole number", "Een index moet een geheel getal zijn"),
      text: L("`lst[2]` works, `lst[\"2\"]` and `lst[2.0]` don't. Use `int(...)`, or use a dictionary if you want to look things up by text.", "`lijst[2]` werkt, `lijst[\"2\"]` en `lijst[2.0]` niet. Gebruik `int(...)`, of een dictionary als je op tekst wilt opzoeken."),
    },
    {
      type: "TypeError",
      title: L("A value has the wrong type", "Een waarde heeft het verkeerde type"),
      text: L("An operation got a type it can't handle. Check with `type(...)` what each value really is.", "Een bewerking kreeg een type dat hij niet aankan. Controleer met `type(...)` wat elke waarde echt is."),
    },
    {
      type: "ValueError",
      match: /invalid literal for int\(\) with base 10: (.*)/,
      title: L("{0} is not a whole number", "{0} is geen geheel getal"),
      text: L("`int(...)` can only turn text with digits into a number. Letters, spaces in the middle or a decimal point (`2.5`) make it fail. Use `float(...)` for decimals, or `try/except` to catch wrong input.", "`int(...)` kan alleen tekst met cijfers omzetten naar een getal. Letters, spaties in het midden of een decimale punt (`2.5`) laten het mislukken. Gebruik `float(...)` voor kommagetallen, of `try/except` om verkeerde invoer op te vangen."),
    },
    {
      type: "ValueError",
      match: /could not convert string to float: (.*)/,
      title: L("{0} is not a number", "{0} is geen getal"),
      text: L("`float(...)` needs digits with a decimal *point*: `2.5`, not `2,5`.", "`float(...)` wil cijfers met een decimale *punt*: `2.5`, niet `2,5`."),
    },
    {
      type: "ValueError",
      match: /list\.remove\(x\): x not in list|is not in list/,
      title: L("That element isn't in the list", "Dat element staat niet in de lijst"),
      text: L("`remove` and `index` need an element that is really in the list (exactly, including capital letters). Check first with `if x in my_list:`.", "`remove` en `index` hebben een element nodig dat echt in de lijst staat (precies, ook de hoofdletters). Controleer eerst met `if x in mijn_lijst:`."),
    },
    {
      type: "ValueError",
      match: /too many values to unpack|not enough values to unpack/,
      title: L("The number of names and values differ", "Het aantal namen en waardes verschilt"),
      text: L("In `a, b = ...` there must be exactly as many values on the right as names on the left.", "Bij `a, b = ...` moeten er rechts precies evenveel waardes staan als er namen links staan."),
    },
    {
      type: "ZeroDivisionError",
      tag: "int-division",
      title: L("Dividing by zero", "Delen door nul"),
      text: L("Nothing can be divided by 0, also not `%` or `//`. Check the divisor first with an `if`, or catch the error with `try/except ZeroDivisionError`.", "Niets kan gedeeld worden door 0, ook niet met `%` of `//`. Controleer de deler eerst met een `if`, of vang de fout op met `try/except ZeroDivisionError`."),
    },
    {
      type: "IndexError",
      tag: "off-by-one",
      title: L("That index doesn't exist", "Die index bestaat niet"),
      text: L("A list with 5 elements has indexes `0` to `4`. The last index is always `len(list) - 1`. In a loop, use `range(len(my_list))`.", "Een lijst met 5 elementen heeft de indexen `0` tot en met `4`. De laatste index is altijd `len(lijst) - 1`. Gebruik in een loop `range(len(mijn_lijst))`."),
    },
    {
      type: "KeyError",
      tag: "dict-key",
      title: L("The key {value} isn't in the dictionary", "De sleutel {value} staat niet in de dictionary"),
      text: L("Keys must match exactly, including capitals and spaces. Check with `if key in my_dict:` first, or print the dictionary to see its keys.", "Sleutels moeten exact kloppen, ook hoofdletters en spaties. Controleer eerst met `if sleutel in mijn_dict:`, of print de dictionary om de sleutels te zien."),
    },
    {
      type: "AttributeError",
      match: /'list' object has no attribute '(push|add|length|size|len)'/,
      title: L("Lists don't have .{0}", "Lijsten hebben geen .{0}"),
      text: L("Use `.append(x)` to add, and `len(my_list)` for the length.", "Gebruik `.append(x)` om toe te voegen, en `len(mijn_lijst)` voor de lengte."),
    },
    {
      type: "AttributeError",
      match: /'NoneType' object has no attribute '(\w+)'/,
      tag: "none-return",
      title: L("The value is None", "De waarde is None"),
      text: L("You tried `.{0}` on `None`. The variable probably got its value from something that returns nothing (a function without `return`, or `.sort()`).", "Je probeerde `.{0}` op `None`. De variabele kreeg waarschijnlijk zijn waarde van iets dat niets teruggeeft (een functie zonder `return`, of `.sort()`)."),
    },
    {
      type: "AttributeError",
      match: /'(\w+)' object has no attribute '(\w+)'/,
      test: (e, line, code, m) => m && new RegExp(`class\\s+${m[1]}\\b`).test(code),
      tag: "self",
      title: L("The object has no {1}", "Het object heeft geen {1}"),
      text: L("Objects of class `{0}` only have the attributes set as `self.something = ...` (usually in `__init__`). Check the spelling, and that `__init__` stores `self.{1}`.", "Objecten van klasse `{0}` hebben alleen de eigenschappen die als `self.iets = ...` gezet zijn (meestal in `__init__`). Controleer de spelling, en of `__init__` wel `self.{1}` opslaat."),
    },
    {
      type: "AttributeError",
      match: /'(\w+)' object has no attribute '(\w+)'/,
      title: L("A {0} has no .{1}", "Een {0} heeft geen .{1}"),
      text: L("This method or attribute doesn't exist for this type. Check the spelling, and with `type(...)` whether the value is the type you think it is.", "Deze methode of eigenschap bestaat niet voor dit type. Controleer de spelling, en met `type(...)` of de waarde wel het type is dat je denkt."),
    },
    {
      type: "FileNotFoundError",
      title: L("The file can't be found", "Het bestand is niet te vinden"),
      text: L("The file must be in the same folder as the program (here: the files listed under *Files*). Check the exact name, including `.txt`.", "Het bestand moet in dezelfde map staan als het programma (hier: de bestanden onder *Bestanden*). Controleer de precieze naam, inclusief `.txt`."),
    },
    {
      type: "EOFError",
      title: L("The program wants more input", "Het programma wil meer invoer"),
      text: L("`input()` was called more often than there are lines of input.", "`input()` werd vaker aangeroepen dan er regels invoer zijn."),
    },
    {
      type: "ModuleNotFoundError",
      title: L("That module isn't installed", "Die module is niet geïnstalleerd"),
      text: L("Python's standard library (`random`, `math`, `time`, ...) is always there, but modules like `numpy` and `matplotlib` have to be installed first: in a notebook cell, run `%pip install numpy` and restart the kernel. Also check the spelling of the name.", "De standaardbibliotheek van Python (`random`, `math`, `time`, ...) is er altijd, maar modules zoals `numpy` en `matplotlib` moet je eerst installeren: voer in een notebookcel `%pip install numpy` uit en herstart de kernel. Controleer ook de spelling van de naam."),
    },
    {
      type: "RecursionError",
      title: L("A function keeps calling itself", "Een functie blijft zichzelf aanroepen"),
      text: L("Somewhere a function calls itself (or two functions call each other) without ever stopping.", "Ergens roept een functie zichzelf aan (of roepen twee functies elkaar aan) zonder ooit te stoppen."),
    },
  ];

  function format(text, groups, error) {
    return PY.L(text)
      .replace(/\{(\d)\}/g, (m, i) => (groups && groups[Number(i)] != null ? groups[Number(i)] : m))
      .replace(/\{value\}/g, error.message);
  }

  PY.explainError = function (error, code) {
    const lines = String(code || "").split("\n");
    const line = error.line ? lines[error.line - 1] || "" : "";
    for (const rule of RULES) {
      const typeOk = rule.type instanceof RegExp ? rule.type.test(error.type) : rule.type === error.type;
      if (!typeOk) continue;
      const m = rule.match ? rule.match.exec(error.message) : null;
      if (rule.match && !m) continue;
      if (rule.test && !rule.test(error, line, code, m)) continue;
      const groups = m ? m.slice(1).filter((g) => g != null) : [];
      const suggestion = /Did you mean:? '?([^'?]+)'?\?/.exec(error.message);
      return {
        title: format(rule.title, groups, error),
        text: format(rule.text, groups, error),
        tip: rule.tip ? PY.L(rule.tip) : null,
        tag: rule.tag || null,
        suggestion: suggestion ? suggestion[1] : null,
      };
    }
    return {
      title: error.type,
      text: PY.t("errorGeneric"),
      tip: null,
      tag: null,
      suggestion: null,
    };
  };
})();
