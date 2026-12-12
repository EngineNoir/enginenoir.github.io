/* Dutch version of ../part3.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/*
 * part3.js: lessons 7–9 of "Python in depth": decorators, exceptions in depth, context managers.
 * The format is explained at the top of part1.js.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = String.raw;

  /* ================================================================ 7. decorators */
  Course.lessons.push({
    id: "decorators",
    part: "func",
    title: "Decorators",
    summary: "Functies die functies inpakken: `@`, `functools.wraps`, argumenten, stapelen en cachen.",
    intro: "Een **decorator** krijgt een functie en geeft een nieuwe functie terug die iets extra's doet: tijd meten, loggen, argumenten controleren, resultaten onthouden. De `@`-syntax is gewoon een korte manier om dat te schrijven.",
    goals: [
      "uitleggen wat `@decorator` boven een `def` doet",
      "een decorator schrijven met een wrapper die alle argumenten doorgeeft",
      "de naam en de docstring bewaren met `functools.wraps`",
      "een decorator schrijven die argumenten krijgt",
      "de volgorde van gestapelde decorators voorspellen",
      "`functools.cache` en `lru_cache` gebruiken",
    ],
    ideas: [
      "Schrijf een decorator `@timer` die met `time.perf_counter()` print hoe lang elke aanroep duurde.",
      "Schrijf `@retry(times=3, exceptions=(ValueError,))` die de functie opnieuw aanroept als die een van die exceptions geeft, en na de laatste poging de exception opnieuw gooit.",
      "Schrijf `@count_calls` die een attribuut `calls` aan de wrapper toevoegt, zodat `f.calls` vertelt hoe vaak `f` is aangeroepen.",
      "Vergelijk de snelheid van een recursieve Fibonacci-functie met en zonder `@cache` voor `n = 30`.",
    ],
    blocks: [
      { t: "h", id: "syntax", text: "Wat @ doet" },
      {
        t: "code",
        id: "ex-basic",
        code: C`def shout(func):
    def wrapper(*args, **kwargs):
        result = func(*args, **kwargs)
        return result.upper() + "!"
    return wrapper

@shout
def greet(name):
    return f"hello {name}"

# @shout above the def means exactly this:  greet = shout(greet)
print(greet("ada"))`,
        after: "`wrapper` krijgt `*args, **kwargs` en geeft ze door, dus de decorator werkt voor functies met alle mogelijke argumenten.",
      },
      {
        t: "predict",
        id: "pr-when",
        code: C`def announce(func):
    print("decorating", func.__name__)
    return func

@announce
def a():
    print("running a")

print("before the calls")
a()
a()`,
        tag: "decorator-time",
        explain: "De decorator draait **één keer**, als de `def` wordt uitgevoerd: vóór er iets anders wordt geprint. Hij geeft de functie zelf terug, dus de aanroepen printen alleen `running a`.",
      },
      { t: "h", id: "wraps", text: "De naam bewaren: functools.wraps" },
      { t: "p", text: "De functie die je terugkrijgt is de **wrapper**, dus naam en docstring zijn die van de wrapper. Dat verwart foutmeldingen, `help()` en testgereedschap. `@functools.wraps(func)` kopieert ze over [@pyfunctools]." },
      {
        t: "code",
        id: "ex-wraps",
        code: C`import functools

def plain(func):
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

def careful(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

@plain
def area(w, h):
    """Area of a rectangle."""
    return w * h

@careful
def volume(w, h, d):
    """Volume of a box."""
    return w * h * d

print(area.__name__, area.__doc__)
print(volume.__name__, volume.__doc__)
print(volume.__wrapped__)`,
        varies: "Uitvoer (het adres op de laatste regel verschilt per run)",
        output: "wrapper None\nvolume Volume of a box.\n<function volume at 0x7f3c2a1b4040>",
      },
      { t: "h", id: "useful", text: "Nuttige decorators" },
      {
        t: "code",
        id: "ex-log",
        code: C`import functools

def log_calls(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        parts = [repr(a) for a in args] + [f"{k}={v!r}" for k, v in kwargs.items()]
        result = func(*args, **kwargs)
        print(f"{func.__name__}({', '.join(parts)}) -> {result!r}")
        return result
    return wrapper

@log_calls
def add(a, b=0):
    return a + b

add(2, b=3)
add("x", "y")`,
      },
      {
        t: "code",
        id: "ex-cache",
        code: C`from functools import cache

calls = 0

@cache
def fib(n):
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)

print(fib(80), calls)
print(fib.cache_info())`,
        after: "Zonder `@cache` zou dit miljarden aanroepen kosten. `cache` onthoudt het resultaat voor elk argument dat hij heeft gezien (de argumenten moeten hashable zijn) [@pyfunctools]. `lru_cache(maxsize=128)` houdt alleen de meest recent gebruikte resultaten.",
      },
      { t: "h", id: "arguments", text: "Decorators met argumenten" },
      { t: "p", text: "`@repeat(3)` **roept** eerst `repeat(3)` **aan**, en dat moet de echte decorator teruggeven. Een decorator met argumenten heeft dus drie lagen: de argumenten, de functie, de wrapper." },
      {
        t: "code",
        id: "ex-repeat",
        code: C`import functools

def repeat(times):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            return [func(*args, **kwargs) for _ in range(times)]
        return wrapper
    return decorator

@repeat(3)                 # greet = repeat(3)(greet)
def greet(name):
    return f"hi {name}"

print(greet("bob"))`,
      },
      {
        t: "order",
        id: "order-deco",
        task: "Zet de regels op volgorde: een decorator `require_positive` die `ValueError` geeft als het eerste argument negatief is, gebruikt op `sqrt`.",
        code: C`import functools
def require_positive(func):
    @functools.wraps(func)
    def wrapper(x):
        if x < 0:
            raise ValueError("negative")
        return func(x)
    return wrapper
@require_positive
def sqrt(x):
    return x ** 0.5`,
        explain: "De decorator geeft `wrapper` pas terug nadat hij hem heeft gedefinieerd, en `@require_positive` staat direct boven de `def` die hij versiert.",
      },
      { t: "h", id: "stacking", text: "Decorators stapelen" },
      {
        t: "code",
        id: "ex-stack",
        code: C`def bold(func):
    def wrapper():
        return "<b>" + func() + "</b>"
    return wrapper

def italic(func):
    def wrapper():
        return "<i>" + func() + "</i>"
    return wrapper

@bold
@italic
def text():           # text = bold(italic(text))
    return "hi"

print(text())`,
        after: "De decorator die het dichtst bij de `def` staat, pakt als eerste in; de bovenste pakt het resultaat in [@pep318; @pycompound]. Bij een aanroep draait de buitenste wrapper eerst.",
      },
      {
        t: "predict",
        id: "pr-stack",
        code: C`def tag(label):
    def decorator(func):
        def wrapper():
            print("enter", label)
            func()
            print("leave", label)
        return wrapper
    return decorator

@tag("A")
@tag("B")
def work():
    print("work")

work()`,
        tag: "decorator-order",
        explain: "`work = A(B(work))`. Aanroepen voert eerst de wrapper van A uit, die de wrapper van B aanroept, die de echte functie aanroept. Daarna keren ze in omgekeerde volgorde terug, als dozen in dozen.",
      },
      {
        t: "note",
        kind: "deeper",
        title: "Decorators die je al kent",
        text: "`@property`, `@staticmethod`, `@classmethod` (les 10), `@dataclass` en `@functools.total_ordering` zijn ook decorators. Een decorator hoeft niet in te pakken: hij kan een functie in een lijst registreren, attributen toevoegen, of (bij een klasse) methoden toevoegen. `@app.route('/')` in webframeworks registreert de functie als afhandeling van een adres.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Waar is `@d` boven `def f(): …` een afkorting van?",
            options: ["`f = d()`", "`f = d(f)`", "`d = f(d)`", "`f = d(f())`"],
            answer: 1,
            tag: "decorator-time",
            explain: "De decorator krijgt het functie-object en zijn resultaat vervangt de naam `f`.",
          },
          {
            q: "Waarom krijgt een wrapper meestal `*args, **kwargs`?",
            options: ["Python eist het", "zodat hij alle argumenten aan de ingepakte functie kan doorgeven", "het maakt de functie sneller", "om de docstring te kopiëren"],
            answer: 1,
            explain: "De decorator kent de parameters niet van elke functie die hij kan inpakken; `*args, **kwargs` accepteert alles en geeft het door.",
          },
          {
            q: "Met `@x` boven `@y` boven `def f`: welke wrapper draait eerst als je `f()` aanroept?",
            options: ["de wrapper van `x`", "de wrapper van `y`", "de oorspronkelijke `f`", "dat hangt van de argumenten af"],
            answer: 0,
            tag: "decorator-order",
            explain: "`f = x(y(f))`: de buitenste wrapper, van `x`, is waar de naam `f` naar verwijst.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "validate",
        title: "De types van argumenten controleren",
        task: [
          "Schrijf een decorator `check_types(*types)` die bij elke aanroep de positionele argumenten controleert: argument `i` moet een instantie zijn van `types[i]`, anders geeft hij `TypeError`.",
          "De versierde functie moet haar `__name__` houden. `@check_types(int, str)` boven `def label(n, unit)` laat `label(3, 'kg')` werken en `label('3', 'kg')` een `TypeError` geven.",
        ],
        tests: C`@check_types(int, str)
def label(n, unit):
    """Make a label."""
    return f"{n} {unit}"

assert label(3, "kg") == "3 kg"
assert label.__name__ == "label" and label.__doc__ == "Make a label.", "use functools.wraps"
try:
    label("3", "kg")
    raise AssertionError("no TypeError for a str where an int is needed")
except TypeError:
    pass
@check_types(float)
def half(x):
    return x / 2
assert half(3.0) == 1.5
print("All tests passed.")`,
        hints: [
          "Drie lagen: `check_types(*types)` geeft `decorator(func)` terug, die `wrapper(*args, **kwargs)` teruggeeft.",
          "In de wrapper: `for value, kind in zip(args, types): if not isinstance(value, kind): raise TypeError(...)`.",
        ],
        solution: C`import functools

def check_types(*types):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for i, (value, kind) in enumerate(zip(args, types)):
                if not isinstance(value, kind):
                    raise TypeError(f"argument {i} of {func.__name__} must be {kind.__name__}")
            return func(*args, **kwargs)
        return wrapper
    return decorator`,
      },
      {
        t: "exercise",
        id: "memo",
        title: "Je eigen cache",
        task: "Schrijf een decorator `memoize` (zonder `functools.cache`) die het resultaat onthoudt voor elke combinatie van positionele argumenten, en een attribuut `hits` aan de versierde functie toevoegt: hoe vaak een resultaat uit de cache kwam.",
        tests: C`@memoize
def slow_square(n):
    return n * n

assert slow_square(4) == 16
assert slow_square(4) == 16
assert slow_square(5) == 25
assert slow_square.hits == 1, slow_square.hits

@memoize
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
assert fib(60) == 1548008755920
print("All tests passed.")`,
        hints: ["Houd in de decorator een dict `results` bij; de sleutel is de tuple `args`.", "Een functie is een object, dus je kunt `wrapper.hits = 0` zetten en hem in de wrapper ophogen."],
        solution: C`import functools

def memoize(func):
    results = {}
    @functools.wraps(func)
    def wrapper(*args):
        if args in results:
            wrapper.hits += 1
            return results[args]
        value = func(*args)
        results[args] = value
        return value
    wrapper.hits = 0
    return wrapper`,
      },
      {
        t: "links",
        items: [
          ["PEP 318: decorators for functions and methods", "https://peps.python.org/pep-0318/", "Python Enhancement Proposal (Engels)"],
          ["functools.wraps, cache and lru_cache", "https://docs.python.org/3/library/functools.html", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });

  /* ================================================================ 8. exceptions */
  Course.lessons.push({
    id: "exceptions",
    part: "res",
    title: "Exceptions verdiept",
    summary: "De hiërarchie van exceptions, `else` en `finally`, je eigen exceptions, ketenen, en EAFP.",
    intro: "Je kent `try` en `except`. Deze les gaat over ze goed gebruiken: precies vangen wat je verwacht, opruimen, fouten geven die zichzelf uitleggen, en de oorspronkelijke oorzaak bewaren.",
    goals: [
      "de hiërarchie van exceptions gebruiken om de juiste fouten te vangen",
      "de volgorde van `try`, `except`, `else` en `finally` voorspellen",
      "je eigen exception-klassen definiëren",
      "exceptions ketenen met `raise … from …`",
      "kiezen tussen *toestemming vragen* en *vergeving vragen* (LBYL en EAFP)",
    ],
    ideas: [
      "Schrijf `parse_config(text)` die je eigen `ConfigError` met het regelnummer geeft als een regel niet de vorm `key = value` heeft. Bewaar de oorspronkelijke `ValueError` als oorzaak.",
      "Schrijf een functie die met `input()` een getal leest tot het geldig is, en die in een `finally` de mislukte pogingen telt en print.",
      "Zoek in de documentatie de boom van ingebouwde exceptions op en teken het deel onder `LookupError` en `ArithmeticError`.",
    ],
    blocks: [
      { t: "h", id: "hierarchy", text: "De hiërarchie van exceptions" },
      { t: "p", text: "Exceptions zijn klassen, en ze vormen een boom. `except LookupError` vangt ook de subklassen `KeyError` en `IndexError`. Bijna alles stamt af van `Exception`; `KeyboardInterrupt` en `SystemExit` niet, zodat Ctrl+C en `sys.exit()` nog door een `except Exception` heen werken." },
      {
        t: "code",
        id: "ex-tree",
        code: C`print(KeyError.__mro__)
print(issubclass(ZeroDivisionError, ArithmeticError), issubclass(KeyboardInterrupt, Exception))

for data, key in [({"a": 1}, "b"), ([1, 2], 5)]:
    try:
        data[key]
    except LookupError as error:
        print(type(error).__name__, error)`,
      },
      {
        t: "bug",
        id: "bug-order",
        task: "Een ontbrekend bestand moet `no such file` printen, maar het print `something went wrong`. Welke regel veroorzaakt dat?",
        code: C`try:
    open("missing.txt")
except Exception:
    print("something went wrong")
except FileNotFoundError:
    print("no such file")`,
        line: 3,
        tag: "except-order",
        explain: "De eerste passende `except` wint, en `FileNotFoundError` is een subklasse van `Exception`. Zet de specifieke clausule eerst (en denk twee keer na voordat je alle `Exception`s vangt).",
        fixed: C`try:
    open("missing.txt")
except FileNotFoundError:
    print("no such file")
except OSError as error:
    print("could not open it:", error)`,
      },
      {
        t: "note",
        kind: "warn",
        text: "Een kale `except:` of `except Exception: pass` verbergt elke bug in het `try`-blok, tikfouten inbegrepen. Vang de exceptions die je verwacht en kunt afhandelen; laat de rest crashen met een duidelijke melding.",
      },
      { t: "h", id: "flow", text: "try, except, else, finally" },
      {
        t: "code",
        id: "ex-flow",
        code: C`def divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        print("  can't divide by zero")
        return None
    else:
        print("  no exception")       # only when the try block raised nothing
        return result
    finally:
        print("  finally runs")        # always, even after return

print(divide(6, 3))
print(divide(1, 0))`,
        after: "Zet alleen de regel die kan mislukken in `try`; code die moet draaien als het gelukt is, hoort in `else`. Zo wordt een fout in die code niet per ongeluk gevangen.",
      },
      {
        t: "predict",
        id: "pr-finally",
        code: C`def check(value):
    try:
        print("try")
        if value:
            return "early"
    finally:
        print("finally")
    return "late"

print(check(True))
print(check(False))`,
        tag: "finally-runs",
        explain: "`finally` draait op weg naar buiten, ook als het `try`-blok een waarde teruggeeft: `try`, `finally`, en daarna wordt de teruggegeven `early` geprint. Met `False` gaat de functie verder na de `try` en geeft `late` terug.",
      },
      { t: "h", id: "custom", text: "Je eigen exceptions" },
      {
        t: "code",
        id: "ex-custom",
        code: C`class BankError(Exception):
    """Base class for the errors of this module."""

class InsufficientFunds(BankError):
    def __init__(self, balance, amount):
        super().__init__(f"balance {balance}, tried to take {amount}")
        self.balance = balance
        self.amount = amount

def withdraw(balance, amount):
    if amount > balance:
        raise InsufficientFunds(balance, amount)
    return balance - amount

try:
    withdraw(50, 80)
except BankError as error:
    print(type(error).__name__ + ":", error)
    print("short by", error.amount - error.balance)`,
        after: "Eén basisklasse per module of package laat aanroepers al jouw fouten tegelijk vangen, of één soort. Extra attributen laten ze reageren zonder de melding te ontleden.",
      },
      { t: "h", id: "chaining", text: "Ketenen: raise … from …" },
      {
        t: "code",
        id: "ex-chain",
        code: C`class ConfigError(Exception):
    pass

def read_port(settings):
    try:
        return int(settings["port"])
    except (KeyError, ValueError) as error:
        raise ConfigError("port must be a whole number") from error

try:
    read_port({"port": "eighty"})
except ConfigError as error:
    print(error)
    print("caused by:", repr(error.__cause__))`,
        after: "De traceback toont beide fouten (*The above exception was the direct cause of the following exception*) [@pyexceptions]. `raise … from None` verbergt het origineel als dat alleen zou verwarren.",
      },
      {
        t: "code",
        id: "ex-reraise",
        code: C`def risky():
    raise ValueError("bad input")

try:
    try:
        risky()
    except ValueError:
        print("logging the error, then passing it on")
        raise                 # re-raises the same exception, traceback intact
except ValueError as error:
    print("caught again:", error)`,
      },
      { t: "h", id: "eafp", text: "EAFP tegenover LBYL" },
      { t: "p", text: "*Look before you leap* (LBYL) controleert eerst: `if key in d:`. *Easier to ask forgiveness than permission* (EAFP) probeert het gewoon en handelt de exception af. Python-code geeft vaak de voorkeur aan EAFP: je controleert niet twee keer, en je vermijdt races waarbij de situatie verandert tussen de controle en de actie (een bestand dat net na `os.path.exists` wordt verwijderd)." },
      {
        t: "code",
        id: "ex-eafp",
        code: C`prices = {"apple": 0.5}

# LBYL
if "pear" in prices:
    print(prices["pear"])
else:
    print("no price")

# EAFP
try:
    print(prices["pear"])
except KeyError:
    print("no price")

# often best: a method made for it
print(prices.get("pear", "no price"))`,
      },
      {
        t: "note",
        kind: "deeper",
        title: "Exception groups (Python 3.11+)",
        text: "Als er meerdere dingen tegelijk misgaan (bijvoorbeeld in gelijktijdige taken, les 15), kan Python een `ExceptionGroup` geven die ze allemaal bevat [@pep654]. `except* ValueError:` handelt de `ValueError`s in een groep af en laat de rest doorgaan. `error.add_note('…')` voegt een regel toe aan de traceback.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Wanneer draait het `else`-blok van een `try`-statement?",
            options: ["altijd", "als er een exception is gevangen", "als het `try`-blok geen exception gaf", "alleen als er geen `finally` is"],
            answer: 2,
            tag: "finally-runs",
            explain: "`else` draait als het `try`-blok zonder exception klaar is; `finally` draait in elk geval.",
          },
          {
            q: "Welke `except` vangt zowel `KeyError` als `IndexError`?",
            options: ["`except ArithmeticError`", "`except LookupError`", "`except ValueError`", "`except KeyError or IndexError`"],
            answer: 1,
            tag: "except-order",
            explain: "Allebei zijn subklassen van `LookupError`. (`except (KeyError, IndexError)` werkt ook; `KeyError or IndexError` is gewoon `KeyError`.)",
          },
          {
            q: "Wat voegt `raise ConfigError('…') from error` toe?",
            options: ["het verbergt `error`", "het bewaart `error` als `__cause__`, die in de traceback wordt getoond", "het probeert de mislukte code opnieuw", "het maakt van `error` een waarschuwing"],
            answer: 1,
            explain: "De nieuwe exception onthoudt het origineel als directe oorzaak, dus er gaat geen informatie verloren.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "parse",
        title: "Ontleden met duidelijke fouten",
        task: [
          "Definieer een exception `ParseError` met een attribuut `line` (het regelnummer, vanaf 1). Schrijf `parse_scores(text)` die regels zoals `ada: 91` omzet in een dict `{'ada': 91}`. Lege regels worden overgeslagen.",
          "Een regel zonder `:` of met een score die geen geheel getal is, geeft `ParseError` met het regelnummer, gekoppeld (`from`) aan de oorspronkelijke fout als die er is.",
        ],
        tests: C`assert parse_scores("ada: 91\n\nbob:78") == {"ada": 91, "bob": 78}
try:
    parse_scores("ada: 91\nbob 78")
    raise AssertionError("no ParseError for a line without ':'")
except ParseError as error:
    assert error.line == 2, error.line
try:
    parse_scores("ada: 9x1")
    raise AssertionError("no ParseError for a bad number")
except ParseError as error:
    assert error.line == 1
    assert isinstance(error.__cause__, ValueError), "chain the ValueError with 'from'"
assert issubclass(ParseError, Exception)
print("All tests passed.")`,
        hints: [
          "`class ParseError(Exception):` met een `__init__(self, line, message)` die `super().__init__(message)` aanroept en `self.line` bewaart.",
          "`for number, line in enumerate(text.splitlines(), start=1):`; gebruik `line.partition(':')` en controleer of het scheidingsteken is gevonden.",
        ],
        solution: C`class ParseError(Exception):
    def __init__(self, line, message):
        super().__init__(f"line {line}: {message}")
        self.line = line

def parse_scores(text):
    scores = {}
    for number, line in enumerate(text.splitlines(), start=1):
        if not line.strip():
            continue
        name, sep, score = line.partition(":")
        if not sep:
            raise ParseError(number, "expected 'name: score'")
        try:
            scores[name.strip()] = int(score)
        except ValueError as error:
            raise ParseError(number, f"{score.strip()!r} is not a whole number") from error
    return scores`,
      },
      {
        t: "exercise",
        id: "safe",
        title: "Elk item proberen",
        task: "Schrijf `convert_all(texts)` die elke string omzet in een `float` en een tuple `(numbers, errors)` teruggeeft: de lijst getallen die lukten, en een dict die de **index** van elke string die mislukte koppelt aan de foutmelding. Vang alleen `ValueError`.",
        tests: C`numbers, errors = convert_all(["1.5", "x", "3", "", "2e3"])
assert numbers == [1.5, 3.0, 2000.0], numbers
assert sorted(errors) == [1, 3], errors
assert "could not convert" in errors[1]
try:
    convert_all([None])
    raise AssertionError("a TypeError should not be caught")
except TypeError:
    pass
print("All tests passed.")`,
        hints: ["Loop met `enumerate`; zet `float(text)` in een `try`, en voeg toe in `else`.", "`str(error)` geeft de melding."],
        solution: C`def convert_all(texts):
    numbers, errors = [], {}
    for i, text in enumerate(texts):
        try:
            value = float(text)
        except ValueError as error:
            errors[i] = str(error)
        else:
            numbers.append(value)
    return numbers, errors`,
      },
      {
        t: "links",
        items: [
          ["Errors and exceptions (tutorial)", "https://docs.python.org/3/tutorial/errors.html", "Python-documentatie (Engels)"],
          ["Built-in exceptions and their hierarchy", "https://docs.python.org/3/library/exceptions.html#exception-hierarchy", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });

  /* ================================================================ 9. context managers */
  Course.lessons.push({
    id: "context",
    part: "res",
    title: "Context managers",
    summary: "`with`, `__enter__` en `__exit__`, `contextlib.contextmanager`, `suppress` en `ExitStack`.",
    intro: "Bestanden moeten worden gesloten, locks vrijgegeven, tijdelijke wijzigingen teruggedraaid, ook als er halverwege iets misgaat. Een **context manager** zet het klaarzetten en het opruimen op één plek, en `with` zorgt dat het opruimen altijd gebeurt.",
    goals: [
      "uitleggen wat `with` doet, ook als er een exception optreedt",
      "een context manager schrijven als klasse met `__enter__` en `__exit__`",
      "er een schrijven als generator met `@contextmanager`",
      "weten wanneer `__exit__` een exception onderdrukt",
      "`suppress`, `redirect_stdout` en `ExitStack` gebruiken",
    ],
    ideas: [
      "Schrijf een context manager `cd(path)` die de werkmap verandert met `os.chdir` en hem daarna terugzet, ook na een fout.",
      "Schrijf `timer(label)` met `@contextmanager` die print hoe lang het blok duurde.",
      "Gebruik `ExitStack` om een lijst bestandsnamen tegelijk te openen en dezelfde regel naar allemaal te schrijven.",
      "Schrijf een context manager die tijdelijk een item van een dict (zoals instellingen) verandert en de oude waarde terugzet, of de sleutel verwijdert als die er niet was.",
    ],
    blocks: [
      { t: "h", id: "with", text: "Wat with doet" },
      {
        t: "code",
        id: "ex-file",
        code: C`with open("notes.txt", "w") as f:
    f.write("first line\n")
print(f.closed)

try:
    with open("notes.txt") as f:
        print(f.readline().strip())
        raise RuntimeError("something failed while reading")
except RuntimeError as error:
    print("error:", error, "| closed:", f.closed)`,
        after: "Het bestand wordt gesloten als het blok eindigt, normaal of door een exception. Zonder `with` zou je om elk gebruik een `try`/`finally` nodig hebben.",
      },
      { t: "h", id: "protocol", text: "Het protocol: __enter__ en __exit__" },
      { t: "p", text: "`with expr as name:` roept `expr.__enter__()` aan en koppelt het resultaat aan `name` [@pycompound; @pydatamodel]. Als het blok eindigt, roept Python `__exit__(exc_type, exc_value, traceback)` aan: drie keer `None` na een normaal einde, anders de gegevens van de exception. Als `__exit__` iets waars teruggeeft, wordt de exception **onderdrukt**." },
      {
        t: "code",
        id: "ex-class",
        code: C`class Indented:
    level = 0

    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("  " * Indented.level + f"<{self.name}>")
        Indented.level += 1
        return self

    def __exit__(self, exc_type, exc, tb):
        Indented.level -= 1
        print("  " * Indented.level + f"</{self.name}>")
        return False          # don't suppress exceptions

with Indented("html"):
    with Indented("body"):
        print("    hello")`,
      },
      {
        t: "predict",
        id: "pr-suppress",
        code: C`class Ignore:
    def __enter__(self):
        return self
    def __exit__(self, exc_type, exc, tb):
        print("exit:", exc_type.__name__ if exc_type else None)
        return True

with Ignore():
    print("start")
    1 / 0
    print("never")
print("after")`,
        tag: "exit-suppress",
        explain: "`1 / 0` beëindigt het blok meteen, dus `never` wordt overgeslagen. `__exit__` krijgt de `ZeroDivisionError` en geeft `True` terug, wat hem inslikt: het programma gaat verder na de `with`.",
      },
      {
        t: "bug",
        id: "bug-exit",
        task: "Deze lock moet na het blok worden vrijgegeven en fouten doorlaten. Maar een fout in het blok verdwijnt spoorloos. Welke regel veroorzaakt dat?",
        code: C`class Guard:
    def __init__(self, lock):
        self.lock = lock
    def __enter__(self):
        self.lock.acquire()
        return self.lock
    def __exit__(self, exc_type, exc, tb):
        self.lock.release()
        return exc_type is not None`,
        line: 9,
        tag: "exit-suppress",
        explain: "`__exit__` geeft precies `True` terug als er een exception was, dus elke exception wordt onderdrukt. Geef niets terug (`None`), dan gaan exceptions door nadat de lock is vrijgegeven.",
        fixed: C`    def __exit__(self, exc_type, exc, tb):
        self.lock.release()`,
      },
      { t: "h", id: "generator", text: "@contextmanager" },
      { t: "p", text: "Voor de meeste context managers is een klasse meer dan nodig. Met `contextlib.contextmanager` schrijf je een generator: de code vóór `yield` is het klaarzetten, de geyielde waarde gaat naar `as`, en de code na `yield` is het opruimen [@pycontextlib]. Zet de `yield` in `try`/`finally`, zodat het opruimen ook na een fout gebeurt." },
      {
        t: "code",
        id: "ex-cm",
        code: C`from contextlib import contextmanager

@contextmanager
def tag(name):
    print(f"<{name}>")
    try:
        yield name.upper()
    finally:
        print(f"</{name}>")

with tag("p") as t:
    print("  inside", t)

try:
    with tag("div"):
        raise ValueError("oops")
except ValueError as error:
    print("caught:", error)`,
      },
      {
        t: "order",
        id: "order-cm",
        task: "Zet de regels op volgorde: een context manager die tijdelijk `settings['debug']` verandert en altijd de oude waarde terugzet.",
        code: C`from contextlib import contextmanager
settings = {"debug": False}
@contextmanager
def debugging():
    old = settings["debug"]
    settings["debug"] = True
    try:
        yield
    finally:
        settings["debug"] = old`,
        explain: "Bewaar de oude waarde voordat je hem verandert, doe `yield` binnen `try`, en zet terug in `finally`, zodat het ook na een exception gebeurt.",
      },
      { t: "h", id: "contextlib", text: "Meer uit contextlib" },
      {
        t: "code",
        id: "ex-suppress",
        code: C`import io, os
from contextlib import suppress, redirect_stdout, ExitStack

with suppress(FileNotFoundError):          # the same as try/except FileNotFoundError: pass
    os.remove("does-not-exist.txt")

buffer = io.StringIO()
with redirect_stdout(buffer):               # print() writes to the buffer for a while
    print("captured")
print("got:", buffer.getvalue().strip())

names = ["a.txt", "b.txt", "c.txt"]
with ExitStack() as stack:                  # any number of context managers
    files = [stack.enter_context(open(n, "w")) for n in names]
    for f in files:
        f.write("hello\n")
print(all(f.closed for f in files))`,
      },
      {
        t: "note",
        kind: "tip",
        text: "Eén `with` kan meerdere context managers bevatten: `with open('in.txt') as src, open('out.txt', 'w') as dst:`. Ze worden in omgekeerde volgorde gesloten. Sinds Python 3.10 kun je ze tussen haakjes over meerdere regels zetten.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Wat bepaalt de waarde van `x` in `with thing as x:`?",
            options: ["`thing` zelf", "wat `thing.__enter__()` teruggeeft", "wat `thing.__exit__()` teruggeeft", "`x` is altijd `None`"],
            answer: 1,
            explain: "`as` koppelt de teruggegeven waarde van `__enter__`. Bij bestanden is dat toevallig het bestand zelf (`open` geeft een bestand terug waarvan `__enter__` `self` teruggeeft).",
          },
          {
            q: "Er treedt een exception op in een `with`-blok en `__exit__` geeft `None` terug. Wat gebeurt er?",
            options: ["de exception wordt onderdrukt", "de exception gaat door nadat `__exit__` heeft gedraaid", "`__exit__` wordt niet aangeroepen", "het blok draait opnieuw"],
            answer: 1,
            tag: "exit-suppress",
            explain: "`None` is onwaar, dus de exception gaat door, na het opruimen.",
          },
          {
            q: "Waarom zet je in een `@contextmanager`-generator de `yield` binnen `try`/`finally`?",
            options: ["Python eist het", "zodat het opruimen na `yield` ook gebeurt als het blok een exception geeft", "om een waarde terug te geven", "om alle exceptions te onderdrukken"],
            answer: 1,
            explain: "Een exception in het `with`-blok komt naar boven bij de `yield`; zonder `finally` zou de opruimcode erna worden overgeslagen.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "temp",
        title: "Een attribuut tijdelijk veranderen",
        task: "Schrijf een context manager `changed(obj, name, value)` (als klasse **of** met `@contextmanager`) die attribuut `name` van `obj` tijdens het blok op `value` zet, en daarna de oude waarde terugzet, ook als het blok een exception geeft (die niet mag worden onderdrukt). De waarde bij `as` is de oude waarde.",
        tests: C`class Config:
    color = "black"

cfg = Config()
with changed(cfg, "color", "red") as old:
    assert cfg.color == "red" and old == "black"
assert cfg.color == "black"
try:
    with changed(cfg, "color", "blue"):
        raise KeyError("oops")
    raise AssertionError("the KeyError was suppressed")
except KeyError:
    pass
assert cfg.color == "black", "not restored after an exception"
print("All tests passed.")`,
        hints: ["Gebruik `getattr(obj, name)` en `setattr(obj, name, value)`.", "Met `@contextmanager`: bewaar de oude waarde, zet de nieuwe, en dan `try: yield old` en `finally: setattr(...)`."],
        solution: C`from contextlib import contextmanager

@contextmanager
def changed(obj, name, value):
    old = getattr(obj, name)
    setattr(obj, name, value)
    try:
        yield old
    finally:
        setattr(obj, name, old)`,
      },
      {
        t: "exercise",
        id: "transaction",
        title: "Een transactie voor een lijst",
        task: [
          "Schrijf een klasse `Transaction(items)` om met `with` te gebruiken: in het blok verander je de lijst die hij je geeft (`as`). Eindigt het blok normaal, dan krijgt `items` de wijzigingen; geeft het een exception, dan blijft `items` precies zoals hij was. De exception wordt niet onderdrukt.",
          "Verander `items` zelf (ter plekke, met slice-toekenning), zodat andere namen voor de lijst het resultaat zien.",
        ],
        tests: C`data = [1, 2, 3]
alias = data
with Transaction(data) as work:
    work.append(4)
    work.remove(1)
assert data == [2, 3, 4] and alias is data, data
try:
    with Transaction(data) as work:
        work.clear()
        raise ValueError("abort")
except ValueError:
    pass
assert data == [2, 3, 4], "changes were kept after an exception"
print("All tests passed.")`,
        hints: ["`__enter__` geeft een kopie van de lijst terug om mee te werken.", "In `__exit__`: als `exc_type is None`, doe `self.items[:] = self.work`. Geef niets terug."],
        solution: C`class Transaction:
    def __init__(self, items):
        self.items = items

    def __enter__(self):
        self.work = list(self.items)
        return self.work

    def __exit__(self, exc_type, exc, tb):
        if exc_type is None:
            self.items[:] = self.work`,
      },
      {
        t: "links",
        items: [
          ["The with statement", "https://docs.python.org/3/reference/compound_stmts.html#the-with-statement", "Python-documentatie (Engels)"],
          ["contextlib", "https://docs.python.org/3/library/contextlib.html", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });
})();
