/* Dutch version of ../part4.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/*
 * part4.js: lessons 10–12 of "Python in depth": classes in depth, advanced inheritance,
 * binary and bitwise operations. The format is explained at the top of part1.js.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = String.raw;

  /* ================================================================ 10. classes in depth */
  Course.lessons.push({
    id: "classes",
    part: "class",
    title: "Klassen verdiept",
    summary: "Speciale methoden, properties, class- en static methods, klasse-attributen en dataclasses.",
    intro: "Je eigen klassen kunnen zich gedragen als ingebouwde types: netjes geprint worden, vergeleken, opgeteld, doorlopen in een loop, gebruikt met `len` en `in`. Dat werkt allemaal via **speciale methoden** (ook *dunder*-methoden genoemd, naar de **d**ubbele **under**scores).",
    goals: [
      "`__repr__` en `__str__` schrijven, en weten welke wanneer wordt gebruikt",
      "objecten vergelijkbaar en hashable maken (`__eq__`, `__hash__`, `__lt__`)",
      "een containerklasse maken met `__len__`, `__getitem__` en `__contains__`",
      "`@property`, `@classmethod` en `@staticmethod` gebruiken",
      "klasse-attributen en instantie-attributen uit elkaar houden",
      "dataklassen schrijven met `@dataclass`",
    ],
    ideas: [
      "Schrijf een klasse `Vector` met `+`, `-`, `*` (met een getal), `==`, `abs()` (de lengte) en een goede `__repr__`.",
      "Schrijf een klasse `Playlist` die werkt met `len`, indexen, slicen, `in` en `for`, en `Song`-dataclasses bewaart.",
      "Schrijf een klasse `Temperature` die Celsius bewaart, met een property `fahrenheit` die je kunt lezen **en** instellen.",
      "Geef een klasse die op `Fraction` lijkt een classmethod `from_string('3/4')`, en maak hem sorteerbaar met `functools.total_ordering`.",
    ],
    blocks: [
      { t: "h", id: "dunder", text: "Speciale methoden" },
      {
        t: "code",
        id: "ex-money",
        code: C`class Money:
    def __init__(self, cents, currency="EUR"):
        self.cents = cents
        self.currency = currency

    def __repr__(self):                    # for developers: unambiguous
        return f"Money({self.cents}, {self.currency!r})"

    def __str__(self):                     # for users: print() and str()
        return f"{self.cents / 100:.2f} {self.currency}"

    def __add__(self, other):              # self + other
        if not isinstance(other, Money) or other.currency != self.currency:
            return NotImplemented
        return Money(self.cents + other.cents, self.currency)

    def __eq__(self, other):               # self == other
        if not isinstance(other, Money):
            return NotImplemented
        return (self.cents, self.currency) == (other.cents, other.currency)

    def __bool__(self):                    # if money:
        return self.cents != 0

price = Money(1250)
print(price, repr(price))
print(price + Money(99), [price])
print(price == Money(1250), bool(Money(0)))`,
        after: "Een lijst toont de `repr` van zijn items. `NotImplemented` teruggeven (niet gooien) laat Python de andere kant proberen, en daarna een duidelijke `TypeError` geven als niets werkt.",
      },
      {
        t: "table",
        head: ["Je schrijft", "Python roept aan"],
        rows: [
          ["`str(x)`, `print(x)`, f-string", "`x.__str__()` (valt terug op `__repr__`)"],
          ["`repr(x)`, in een lijst, in de console", "`x.__repr__()`"],
          ["`x == y`, `x < y`", "`x.__eq__(y)`, `x.__lt__(y)`"],
          ["`x + y`, `x * y`", "`x.__add__(y)`, `x.__mul__(y)`; daarna `y.__radd__(x)` … als dat `NotImplemented` gaf"],
          ["`len(x)`, `x[i]`, `v in x`", "`x.__len__()`, `x.__getitem__(i)`, `x.__contains__(v)`"],
          ["`for v in x`", "`x.__iter__()` (of `__getitem__` met 0, 1, 2 …)"],
          ["`hash(x)`, `x` in een set of als dict-sleutel", "`x.__hash__()`"],
          ["`if x:`", "`x.__bool__()` (of `__len__`)"],
        ],
      },
      {
        t: "predict",
        id: "pr-hash",
        code: C`class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __eq__(self, other):
        return (self.x, self.y) == (other.x, other.y)

print(Point(1, 2) == Point(1, 2))
print({Point(1, 2)})`,
        options: ["True\n{<__main__.Point object>}", "True\nTypeError: unhashable type: 'Point'", "False\nTypeError: unhashable type: 'Point'", "True\nset()"],
        tag: "eq-hash",
        explain: "`__eq__` definiëren zet `__hash__` op `None`: gelijke objecten moeten gelijke hashes hebben, en Python kan er niet een voor je raden [@pydatamodel]. Voeg `def __hash__(self): return hash((self.x, self.y))` toe (en zorg dat `x` en `y` niet veranderen).",
      },
      {
        t: "code",
        id: "ex-container",
        code: C`class Deck:
    ranks = "23456789TJQKA"

    def __init__(self):
        self.cards = [r + s for s in "♠♥" for r in self.ranks]

    def __len__(self):
        return len(self.cards)

    def __getitem__(self, index):          # also makes slicing and for loops work
        return self.cards[index]

deck = Deck()
print(len(deck), deck[0], deck[-1])
print(deck[:3], "A♥" in deck)
print([card for card in deck if card.startswith("K")])`,
      },
      { t: "h", id: "properties", text: "Properties" },
      {
        t: "code",
        id: "ex-property",
        code: C`class Circle:
    def __init__(self, radius):
        self.radius = radius               # goes through the setter below

    @property
    def radius(self):
        return self._radius

    @radius.setter
    def radius(self, value):
        if value < 0:
            raise ValueError("radius can't be negative")
        self._radius = value

    @property
    def area(self):                        # computed, read-only
        return round(3.14159 * self._radius ** 2, 2)

c = Circle(2)
print(c.radius, c.area)
c.radius = 3
print(c.area)
c.area = 10`,
        after: "Een property ziet eruit als een attribuut maar voert code uit. Begin met gewone attributen; maak er later een property van als je een controle of een berekende waarde nodig hebt, zonder de code te veranderen die hem gebruikt.",
      },
      { t: "h", id: "methods", text: "Class methods en static methods" },
      {
        t: "code",
        id: "ex-classmethod",
        code: C`from datetime import date

class Person:
    def __init__(self, name, birth_year):
        self.name = name
        self.birth_year = birth_year

    @classmethod
    def from_string(cls, text):            # gets the class: an alternative constructor
        name, year = text.split(",")
        return cls(name.strip(), int(year))

    @staticmethod
    def is_adult_age(age):                 # gets nothing: a plain function in the class
        return age >= 18

    def age_in(self, year):
        return year - self.birth_year

p = Person.from_string("Ada, 1815")
print(p.name, p.age_in(1843), Person.is_adult_age(p.age_in(1843)))`,
        after: "Omdat een classmethod `cls` krijgt, maakt `from_string` ook het goede type voor subklassen van `Person`.",
      },
      { t: "h", id: "attributes", text: "Klasse-attributen en instantie-attributen" },
      { t: "p", text: "Een attribuut dat in de body van de klasse een waarde krijgt, hoort bij de **klasse**: alle instanties delen het. `obj.attr` lezen kijkt eerst in de instantie, en daarna in de klasse. `obj.attr = …` toekennen maakt of verandert altijd een attribuut van de **instantie**." },
      {
        t: "code",
        id: "ex-classattr",
        code: C`class Robot:
    count = 0                 # class attribute: one for all robots

    def __init__(self, name):
        self.name = name      # instance attribute: one per robot
        Robot.count += 1

a, b = Robot("a"), Robot("b")
print(Robot.count, a.count)
a.count = 99                  # makes an instance attribute that hides the class one
print(a.count, b.count, Robot.count)`,
      },
      {
        t: "bug",
        id: "bug-shared",
        task: "Elk team moet zijn eigen lijst leden hebben, maar een lid toevoegen aan één team voegt het toe aan alle teams. Welke regel is de oorzaak?",
        code: C`class Team:
    members = []

    def __init__(self, name):
        self.name = name

    def add(self, person):
        self.members.append(person)`,
        line: 2,
        tag: "class-attr",
        explain: "`members` is een klasse-attribuut, dus alle teams delen één lijst. `self.members.append` vindt die lijst via de klasse en verandert hem. Maak de lijst in `__init__`: `self.members = []`.",
        fixed: C`class Team:
    def __init__(self, name):
        self.name = name
        self.members = []`,
      },
      { t: "h", id: "dataclasses", text: "Dataklassen" },
      {
        t: "code",
        id: "ex-dataclass",
        code: C`from dataclasses import dataclass, field

@dataclass(order=True, frozen=True)
class Version:
    major: int
    minor: int = 0
    patch: int = 0

@dataclass
class Order:
    customer: str
    items: list = field(default_factory=list)    # a new list for every order

v = [Version(1, 10), Version(1, 2, 5), Version(2)]
print(sorted(v))
print(Version(1, 2) == Version(1, 2), len({Version(1), Version(1)}))
o = Order("ada")
o.items.append("tea")
print(o, Order("bob"))`,
        after: "`@dataclass` schrijft `__init__`, `__repr__` en `__eq__` op basis van de geannoteerde velden [@pydataclasses]. `order=True` voegt `<` en verwanten toe (die de velden op volgorde vergelijken), `frozen=True` maakt instanties onveranderlijk en hashable.",
      },
      {
        t: "note",
        kind: "deeper",
        title: "__slots__",
        text: "Normaal heeft elke instantie een dict `__dict__` voor zijn attributen. `__slots__ = ('x', 'y')` in de klasse vervangt die door vaste plekken: instanties nemen minder geheugen in en kunnen door een tikfout geen andere attributen krijgen [@pydatamodel]. Dat loont als je miljoenen kleine objecten maakt; `@dataclass(slots=True)` doet het voor je.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "`print(obj)` toont `<__main__.Item object at 0x…>`. Wat moet je toevoegen voor een leesbaar resultaat?",
            options: ["`__init__`", "`__str__` of `__repr__`", "`__print__`", "alleen `__format__`"],
            answer: 1,
            explain: "`print` gebruikt `__str__`, die terugvalt op `__repr__`. Alleen `__repr__` schrijven dekt beide.",
          },
          {
            q: "Welke decorator maakt een alternatieve constructor zoals `Date.from_iso('2024-05-01')`?",
            options: ["`@staticmethod`", "`@property`", "`@classmethod`", "`@dataclass`"],
            answer: 2,
            explain: "Een classmethod krijgt de klasse als `cls` en kan `cls(...)` teruggeven, wat ook voor subklassen werkt.",
          },
          {
            q: "Twee `Point`-objecten zijn gelijk (`==`), maar je kunt ze niet in een set stoppen. Waarom niet?",
            options: ["sets kunnen geen objecten bevatten", "`__eq__` is gedefinieerd zonder `__hash__`", "de punten zijn veranderlijke lijsten", "`__repr__` ontbreekt"],
            answer: 1,
            tag: "eq-hash",
            explain: "`__eq__` definiëren maakt de klasse unhashable tot je `__hash__` definieert (of `@dataclass(frozen=True)` gebruikt).",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "vector",
        title: "Een vectortype",
        task: [
          "Schrijf een klasse `Vector` voor 2D-vectoren met: `Vector(x, y)`; `repr` geeft `Vector(3, 4)`; `+` en `-` tussen vectoren; `*` met een getal aan beide kanten (`v * 2` en `2 * v`); `abs(v)` is de lengte; `==` vergelijkt de coördinaten; vectoren zijn hashable.",
          "Geef `NotImplemented` terug voor operanden die niet passen, zodat `Vector(1, 2) + 5` een `TypeError` geeft.",
        ],
        tests: C`v, w = Vector(3, 4), Vector(1, -1)
assert repr(v) == "Vector(3, 4)", repr(v)
assert v + w == Vector(4, 3) and v - w == Vector(2, 5)
assert v * 2 == Vector(6, 8) and 2 * v == Vector(6, 8), "add __rmul__"
assert abs(v) == 5.0
assert len({Vector(1, 2), Vector(1, 2)}) == 1, "make Vector hashable"
try:
    v + 5
    raise AssertionError("Vector + int should raise TypeError")
except TypeError:
    pass
print("All tests passed.")`,
        hints: [
          "`__add__`, `__sub__`, `__mul__`, `__rmul__`, `__abs__`, `__eq__`, `__hash__`, `__repr__`.",
          "`__rmul__` wordt voor `2 * v` aangeroepen als `int.__mul__` het opgeeft; hij kan gewoon `self * other` teruggeven.",
          "`__hash__` kan `hash((self.x, self.y))` teruggeven.",
        ],
        solution: C`import math

class Vector:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __repr__(self):
        return f"Vector({self.x!r}, {self.y!r})"

    def __add__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x + other.x, self.y + other.y)

    def __sub__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x - other.x, self.y - other.y)

    def __mul__(self, factor):
        if not isinstance(factor, (int, float)):
            return NotImplemented
        return Vector(self.x * factor, self.y * factor)

    __rmul__ = __mul__

    def __abs__(self):
        return math.hypot(self.x, self.y)

    def __eq__(self, other):
        if not isinstance(other, Vector):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __hash__(self):
        return hash((self.x, self.y))`,
      },
      {
        t: "exercise",
        id: "inventory",
        title: "Een voorraadcontainer",
        task: [
          "Schrijf een klasse `Inventory` die aantallen per item bewaart. `inv.add(name, n=1)` voegt toe; `len(inv)` is het aantal **verschillende** items; `inv['apple']` geeft het aantal (0 voor onbekende items); `'apple' in inv` is waar als het aantal boven 0 is; een loop geeft de namen op alfabetische volgorde.",
          "Voeg een alleen-lezen property `total` toe (de som van alle aantallen) en een classmethod `from_list(names)` die een lijst namen telt.",
        ],
        tests: C`inv = Inventory()
inv.add("pear", 2)
inv.add("apple")
inv.add("apple")
assert len(inv) == 2 and inv["apple"] == 2 and inv["kiwi"] == 0
assert "pear" in inv and "kiwi" not in inv
assert list(inv) == ["apple", "pear"]
assert inv.total == 4
try:
    inv.total = 10
    raise AssertionError("total should be read-only")
except AttributeError:
    pass
inv2 = Inventory.from_list(["a", "b", "a"])
assert isinstance(inv2, Inventory) and inv2["a"] == 2 and inv2.total == 3
print("All tests passed.")`,
        hints: ["Bewaar een dict (of `Counter`) in `self.counts`, gemaakt in `__init__`.", "`__iter__` kan `return iter(sorted(self.counts))` doen; `total` is een `@property` zonder setter."],
        solution: C`class Inventory:
    def __init__(self):
        self.counts = {}

    def add(self, name, n=1):
        self.counts[name] = self.counts.get(name, 0) + n

    def __len__(self):
        return len(self.counts)

    def __getitem__(self, name):
        return self.counts.get(name, 0)

    def __contains__(self, name):
        return self[name] > 0

    def __iter__(self):
        return iter(sorted(self.counts))

    @property
    def total(self):
        return sum(self.counts.values())

    @classmethod
    def from_list(cls, names):
        inventory = cls()
        for name in names:
            inventory.add(name)
        return inventory`,
      },
      {
        t: "links",
        items: [
          ["Data model: special method names", "https://docs.python.org/3/reference/datamodel.html#special-method-names", "Python-documentatie (Engels)"],
          ["dataclasses", "https://docs.python.org/3/library/dataclasses.html", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });

  /* ================================================================ 11. inheritance */
  Course.lessons.push({
    id: "inheritance",
    part: "class",
    title: "Overerving voor gevorderden",
    summary: "`super()`, de method resolution order, meervoudige overerving, mixins, abstracte klassen en protocols.",
    intro: "Met overerving kan een klasse een andere hergebruiken en uitbreiden. Met meer dan één basisklasse wordt het interessant: welke methode wint, en wat roept `super()` echt aan? En vaak is het beste antwoord om helemaal niet over te erven.",
    goals: [
      "methoden overschrijven en uitbreiden met `super()`",
      "de method resolution order (MRO) van een klasse lezen",
      "uitleggen wat `super()` aanroept bij meervoudige overerving",
      "mixins schrijven die één vaardigheid toevoegen",
      "abstracte basisklassen definiëren met `abc`",
      "duck typing en `typing.Protocol` gebruiken, en compositie kiezen waar dat past",
    ],
    ideas: [
      "Ontwerp `Shape` als abstracte basisklasse met `area()` en `perimeter()`, en schrijf `Circle`, `Rectangle` en `Square(Rectangle)`. Sorteer een lijst vormen op oppervlakte.",
      "Schrijf een `JsonMixin` met `to_json()` (met `vars(self)`) en een `ComparableMixin` die vergelijkt op een methode `key()`; combineer ze in een klasse.",
      "Neem een klassenhiërarchie die je eerder schreef en herschrijf één *is-een*-relatie als *heeft-een* (compositie). Welke versie is makkelijker te veranderen?",
    ],
    blocks: [
      { t: "h", id: "super", text: "Overschrijven en super()" },
      {
        t: "code",
        id: "ex-super",
        code: C`class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return f"{self.name} makes a sound"

    def describe(self):
        return f"{type(self).__name__}: {self.speak()}"

class Dog(Animal):
    def __init__(self, name, tricks):
        super().__init__(name)            # let Animal set up its part
        self.tricks = tricks

    def speak(self):                      # override
        return f"{self.name} barks"

d = Dog("Rex", ["sit"])
print(d.describe())                       # Animal.describe calls Dog.speak
print(isinstance(d, Animal), issubclass(Dog, Animal))`,
        after: "`describe` is gedefinieerd in `Animal`, maar `self.speak()` vindt de methode van het echte object: `Dog.speak`. Dat maakt overschrijven nuttig.",
      },
      { t: "h", id: "mro", text: "De method resolution order" },
      { t: "p", text: "Met meerdere basisklassen zet Python alle klassen op één rij: de **MRO** (method resolution order), gemaakt met het *C3*-algoritme [@pymro; @barrett1996]. Een kind komt altijd vóór zijn ouders, en de ouders houden de volgorde waarin je ze opgaf. Een attribuut wordt langs die rij opgezocht." },
      {
        t: "code",
        id: "ex-mro",
        code: C`class Base:
    def hello(self):
        return "Base"

class Left(Base):
    def hello(self):
        return "Left -> " + super().hello()

class Right(Base):
    def hello(self):
        return "Right -> " + super().hello()

class Child(Left, Right):
    def hello(self):
        return "Child -> " + super().hello()

print([c.__name__ for c in Child.__mro__])
print(Child().hello())`,
        after: "`super()` in `Left` riep `Right` aan, niet `Base`! `super()` betekent *de volgende klasse in de MRO van de klasse van het object*. Voor een los `Left`-object zou de volgende `Base` zijn.",
      },
      {
        t: "predict",
        id: "pr-mro",
        code: C`class A:
    def who(self):
        return "A"
class B(A):
    pass
class C(A):
    def who(self):
        return "C"
class D(B, C):
    pass

print(D().who())
print([k.__name__ for k in D.__mro__])`,
        tag: "mro",
        options: [
          "A\n['D', 'B', 'A', 'C', 'object']",
          "C\n['D', 'B', 'C', 'A', 'object']",
          "A\n['D', 'B', 'C', 'A', 'object']",
          "C\n['D', 'C', 'B', 'A', 'object']",
        ],
        explain: "In de MRO komt `A` na **allebei** zijn kinderen `B` en `C`. `B` heeft geen `who`, dus de volgende klasse is `C`, en die heeft er wel een.",
      },
      { t: "h", id: "cooperative", text: "Coöperatieve meervoudige overerving" },
      { t: "p", text: "Om ketens van `super()` te laten werken bij meervoudige overerving, moet elke klasse in de keten `super()` aanroepen, en de keywordargumenten die ze niet kent aannemen om ze door te geven met `**kwargs`." },
      {
        t: "code",
        id: "ex-coop",
        code: C`class Named:
    def __init__(self, name, **kwargs):
        super().__init__(**kwargs)
        self.name = name

class Aged:
    def __init__(self, age, **kwargs):
        super().__init__(**kwargs)
        self.age = age

class Employee(Named, Aged):
    def __init__(self, salary, **kwargs):
        super().__init__(**kwargs)
        self.salary = salary

e = Employee(name="ada", age=36, salary=5000)
print(vars(e))
print([k.__name__ for k in Employee.__mro__])`,
      },
      { t: "h", id: "mixins", text: "Mixins" },
      { t: "p", text: "Een **mixin** is een kleine klasse die één vaardigheid toevoegt en bedoeld is om met andere te combineren. Hij heeft geen eigen `__init__` (of een coöperatieve) en staat niet op zichzelf." },
      {
        t: "code",
        id: "ex-mixin",
        code: C`import json

class ReprMixin:
    def __repr__(self):
        fields = ", ".join(f"{k}={v!r}" for k, v in vars(self).items())
        return f"{type(self).__name__}({fields})"

class JsonMixin:
    def to_json(self):
        return json.dumps(vars(self))

class Book(ReprMixin, JsonMixin):
    def __init__(self, title, year):
        self.title = title
        self.year = year

b = Book("Dune", 1965)
print(b)
print(b.to_json())`,
      },
      { t: "h", id: "abc", text: "Abstracte basisklassen" },
      {
        t: "code",
        id: "ex-abc",
        code: C`from abc import ABC, abstractmethod

class Storage(ABC):
    @abstractmethod
    def save(self, key, value): ...

    @abstractmethod
    def load(self, key): ...

    def copy(self, source, target):          # a normal method built on the abstract ones
        self.save(target, self.load(source))

class MemoryStorage(Storage):
    def __init__(self):
        self.data = {}
    def save(self, key, value):
        self.data[key] = value
    def load(self, key):
        return self.data[key]

m = MemoryStorage()
m.save("a", 1)
m.copy("a", "b")
print(m.data)
Storage()`,
        after: "Van een klasse met abstracte methoden kun je geen instantie maken; van een subklasse wel, zodra die ze allemaal heeft geïmplementeerd. De basisklasse legt vast (en dwingt af) wat elke implementatie moet hebben.",
      },
      { t: "h", id: "duck", text: "Duck typing, protocols en compositie" },
      { t: "p", text: "*Als het loopt als een eend en kwaakt als een eend…* Python-code controleert meestal niet het type van een object, alleen dat het de methoden heeft die nodig zijn. `typing.Protocol` beschrijft zo'n set methoden voor type checkers, zonder enige overerving [@pep544; @pyglossary]." },
      {
        t: "code",
        id: "ex-protocol",
        code: C`from typing import Protocol

class Drawable(Protocol):
    def draw(self) -> str: ...

class Circle:                      # doesn't inherit from Drawable
    def draw(self) -> str:
        return "()"

class Square:
    def draw(self) -> str:
        return "[]"

def render(items: list[Drawable]) -> str:
    return " ".join(item.draw() for item in items)

print(render([Circle(), Square(), Circle()]))`,
      },
      {
        t: "note",
        kind: "tip",
        title: "Compositie boven overerving",
        text: "Erf over als het kind echt *een soort* ouder is en overal kan worden gebruikt waar de ouder kan. Als een klasse een andere alleen *gebruikt*, geef hem dat object dan als attribuut (*heeft een*): een `Car` heeft een `Engine`, hij is er geen. Compositie houdt klassen klein en laat je onderdelen verwisselen, bijvoorbeeld een `MemoryStorage` voor tests en een `FileStorage` in het echte programma.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Waar wordt in `class C(A, B)` een methode als eerste gezocht, na `C` zelf?",
            options: ["in `B`", "in `A`", "in `object`", "in de klasse die het eerst is gedefinieerd"],
            answer: 1,
            tag: "mro",
            explain: "Basisklassen worden doorzocht in de volgorde waarin je ze opgeeft (voor zover de MRO dat toelaat): `A` vóór `B`.",
          },
          {
            q: "Wat gebeurt er met `Storage()` als `Storage` een `@abstractmethod` heeft?",
            options: ["het werkt, de methode geeft `None` terug", "`TypeError`: can't instantiate abstract class", "`NotImplementedError` als de methode wordt aangeroepen", "`AttributeError`"],
            answer: 1,
            explain: "`ABC` weigert instanties te maken van klassen met abstracte methoden die niet zijn geïmplementeerd.",
          },
          {
            q: "Waarom nemen de klassen in een coöperatieve keten van `super()` `**kwargs` aan?",
            options: ["om sneller te zijn", "zodat elke klasse de argumenten kan doorgeven die bedoeld zijn voor de volgende klassen in de MRO", "omdat `super()` een dict nodig heeft", "om positionele argumenten toe te staan"],
            answer: 1,
            tag: "mro",
            explain: "Een klasse weet niet welke klasse in de MRO van de uiteindelijke klasse na haar komt, dus ze neemt wat ze nodig heeft en geeft de rest door.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "shapes",
        title: "Vormen met een abstracte basis",
        task: [
          "Schrijf een abstracte klasse `Shape` met een abstracte methode `area()` en een gewone methode `describe()` die bijvoorbeeld `'Rectangle with area 6'` teruggeeft (de naam van de klasse en de oppervlakte, afgerond op 2 decimalen).",
          "Schrijf `Rectangle(width, height)`, `Square(side)` als subklasse van `Rectangle` die `super().__init__` gebruikt, en `Circle(radius)` (gebruik `math.pi`). `Shape()` zelf moet een `TypeError` geven.",
        ],
        tests: C`import math
assert Rectangle(2, 3).describe() == "Rectangle with area 6"
assert Square(3).describe() == "Square with area 9"
assert isinstance(Square(1), Rectangle) and isinstance(Square(1), Shape)
assert Circle(1).describe() == "Circle with area 3.14"
try:
    Shape()
    raise AssertionError("Shape() should raise TypeError")
except TypeError:
    pass
shapes = sorted([Circle(1), Square(1), Rectangle(1, 2)], key=lambda s: s.area())
assert [type(s).__name__ for s in shapes] == ["Square", "Rectangle", "Circle"]
print("All tests passed.")`,
        hints: ["`from abc import ABC, abstractmethod`; `class Shape(ABC):`.", "`type(self).__name__` geeft de naam van de echte klasse. `round(6, 2)` blijft de integer `6`, dus een rechthoek met hele zijden wordt zonder `.0` geprint."],
        solution: C`import math
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        ...

    def describe(self):
        return f"{type(self).__name__} with area {round(self.area(), 2)}"

class Rectangle(Shape):
    def __init__(self, width, height):
        self.width = width
        self.height = height

    def area(self):
        return self.width * self.height

class Square(Rectangle):
    def __init__(self, side):
        super().__init__(side, side)

class Circle(Shape):
    def __init__(self, radius):
        self.radius = radius

    def area(self):
        return math.pi * self.radius ** 2`,
      },
      {
        t: "exercise",
        id: "mixin",
        title: "Een vergelijkbaar-mixin",
        task: [
          "Schrijf een mixin `OrderedByKey` die objecten vergelijkbaar maakt met `==`, `<`, `<=`, `>` en `>=` door een methode `key()` aan te roepen die de klasse zelf moet leveren. Vergelijken met een object zonder `key` geeft `NotImplemented` terug.",
          "Gebruik hem in een klasse `Student(name, grade)` waarvan `key()` `(-grade, name)` teruggeeft: hogere cijfers komen eerst, dan op naam.",
        ],
        tests: C`students = [Student("cy", 7), Student("ada", 9), Student("bob", 7)]
assert [s.name for s in sorted(students)] == ["ada", "bob", "cy"]
assert Student("x", 8) == Student("x", 8)
assert Student("a", 9) < Student("b", 5) and Student("b", 5) >= Student("a", 9)
assert issubclass(Student, OrderedByKey)
assert (Student("a", 1) == 3) is False
print("All tests passed.")`,
        hints: ["Definieer `__eq__` en `__lt__` in de mixin, en versier hem dan met `functools.total_ordering` om de andere te krijgen.", "`if not hasattr(other, 'key'): return NotImplemented`."],
        solution: C`import functools

@functools.total_ordering
class OrderedByKey:
    def __eq__(self, other):
        if not hasattr(other, "key"):
            return NotImplemented
        return self.key() == other.key()

    def __lt__(self, other):
        if not hasattr(other, "key"):
            return NotImplemented
        return self.key() < other.key()

    __hash__ = None

class Student(OrderedByKey):
    def __init__(self, name, grade):
        self.name = name
        self.grade = grade

    def key(self):
        return (-self.grade, self.name)`,
      },
      {
        t: "links",
        items: [
          ["The Python 2.3 Method Resolution Order (C3)", "https://docs.python.org/3/howto/mro.html", "Python-documentatie (Engels)"],
          ["Python's super() considered super!", "https://rhettinger.wordpress.com/2011/05/26/super-considered-super/", "Raymond Hettinger (Engels)"],
          ["abc: abstract base classes", "https://docs.python.org/3/library/abc.html", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });

  /* ================================================================ 12. binary and bitwise */
  Course.lessons.push({
    id: "binary",
    part: "bytes",
    title: "Binaire en bitsgewijze bewerkingen",
    summary: "Getallen in grondtal 2 en 16, `&`, `|`, `^`, `~`, shifts, maskers en vlaggen.",
    intro: "In de computer is elk getal een rij bits. In Python kun je getallen binair en hexadecimaal schrijven en met losse bits werken: handig voor bestandsformaten, netwerkprotocollen, kleuren, rechten en puzzels.",
    goals: [
      "getallen binair, octaal en hexadecimaal schrijven en lezen",
      "`&`, `|`, `^`, `~`, `<<` en `>>` gebruiken",
      "bits aanzetten, uitzetten, omdraaien en testen met maskers",
      "uitleggen waarom `~5` in Python `-6` is",
      "`enum.Flag` gebruiken voor vlaggen met een naam",
    ],
    ideas: [
      "Schrijf `rgb_to_int(r, g, b)` en `int_to_rgb(n)` voor kleuren zoals `0xFF8800`, met shifts en maskers.",
      "Schrijf een functie die met één bitsgewijze expressie zegt of een getal een macht van twee is (hint: `n & (n - 1)`).",
      "Print een tabel van de getallen 0–15 in decimaal, binair (4 cijfers) en hex.",
      "Bewaar de antwoorden op 30 ja/nee-vragen in één integer, met functies om antwoord `i` in te stellen en te lezen.",
    ],
    blocks: [
      { t: "h", id: "bases", text: "Getallen in andere grondtallen schrijven" },
      {
        t: "code",
        id: "ex-bases",
        code: C`n = 0b1011_0110          # binary; _ only makes it easier to read
print(n, 0o17, 0xFF)

print(bin(182), oct(182), hex(182))
print(int("1011", 2), int("ff", 16), int("0x1F", 0))   # base 0: read the prefix

print(f"{182:b} {182:08b} {182:x} {182:#06x} {182:o}")
print((182).bit_length(), (182).bit_count())           # bits needed, bits that are 1`,
        after: "`bin`, `oct` en `hex` geven strings met een voorvoegsel; de opmaakcodes `b`, `o`, `x` (met een breedte zoals `08`) geven de cijfers zonder voorvoegsel, aangevuld met nullen. `bit_count` heeft Python 3.10+ nodig.",
      },
      {
        t: "predict",
        id: "pr-format",
        code: C`print(f"{10:04b}", hex(255), int("101", 2) + 0b11)`,
        explain: "`{10:04b}` is 10 binair, aangevuld tot 4 cijfers: `1010`. `hex(255)` is `0xff` (kleine letters, met voorvoegsel). `0b101` is 5 en `0b11` is 3, dus de som is 8.",
      },
      { t: "h", id: "bitwise", text: "Bitsgewijze operatoren" },
      {
        t: "table",
        head: ["Operator", "Betekenis", "Voorbeeld (binair)"],
        rows: [
          ["`a & b`", "AND: 1 waar **allebei** 1 zijn", "`1100 & 1010` = `1000`"],
          ["`a | b`", "OR: 1 waar **minstens één** 1 is", "`1100 | 1010` = `1110`"],
          ["`a ^ b`", "XOR: 1 waar ze **verschillen**", "`1100 ^ 1010` = `0110`"],
          ["`~a`", "NOT: elke bit omgedraaid (zie hieronder)", "`~5` = `-6`"],
          ["`a << n`", "shift naar links: `n` nullen rechts erbij, dus `a * 2**n`", "`0011 << 2` = `1100`"],
          ["`a >> n`", "shift naar rechts: `n` bits weg, dus `a // 2**n`", "`1100 >> 2` = `0011`"],
        ],
      },
      {
        t: "code",
        id: "ex-ops",
        code: C`a, b = 0b1100, 0b1010
for name, value in [("&", a & b), ("|", a | b), ("^", a ^ b)]:
    print(f"{a:04b} {name} {b:04b} = {value:04b}")

print(3 << 4, 200 >> 3, -9 >> 1)
print(~5, ~5 & 0xFF, f"{~5 & 0xFF:08b}")`,
        after: "Integers in Python hebben geen vaste grootte, dus er is geen *laatste bit* waar `~` kan stoppen. Het is gedefinieerd als `~x == -x - 1` (wat klopt met two's complement met eindeloos veel voorloopbits) [@pystdtypes]. Maskeer met `& 0xFF` om de 8 bits van één byte te zien.",
      },
      {
        t: "predict",
        id: "pr-not",
        code: C`x = 0b0000_1111
print(~x)
print(~x & 0xFF)
print(x << 1, x >> 2)`,
        tag: "bitwise-not",
        options: ["240\n240\n30 3", "-16\n240\n30 3", "-15\n240\n30 3", "-16\n15\n30 3"],
        explain: "`~15` is `-15 - 1 = -16`. Gemaskeerd tot één byte is het `1111_0000` = 240. Eén plek naar links shiften verdubbelt (30), twee naar rechts deelt door 4, naar beneden afgerond (3).",
      },
      { t: "h", id: "masks", text: "Maskers en vlaggen" },
      { t: "p", text: "Een **masker** is een getal met 1'en op de bits die je interesseren. Met maskers kun je meerdere aan/uit-waarden (*vlaggen*) in één integer bewaren." },
      {
        t: "code",
        id: "ex-masks",
        code: C`READ, WRITE, EXECUTE = 0b100, 0b010, 0b001     # 4, 2, 1 as in chmod

perms = READ | WRITE              # set two bits
print(f"{perms:03b}")
print(bool(perms & WRITE), bool(perms & EXECUTE))   # test a bit
perms |= EXECUTE                  # set
perms &= ~WRITE                   # clear
perms ^= READ                     # toggle
print(f"{perms:03b}")

def bit(n, i):
    return (n >> i) & 1           # bit i, counted from the right, starting at 0
print([bit(0b1011, i) for i in range(4)])`,
      },
      {
        t: "code",
        id: "ex-flag",
        code: C`from enum import Flag, auto

class Perm(Flag):
    READ = auto()
    WRITE = auto()
    EXECUTE = auto()

p = Perm.READ | Perm.WRITE
print(p, Perm.WRITE in p, Perm.EXECUTE in p)
print(p.value, list(p))`,
        after: "`enum.Flag` geeft de bits namen en een leesbare `repr`, en werkt nog steeds met `|`, `&` en `in`.",
      },
      {
        t: "bug",
        id: "bug-clear",
        task: "`clear_bit` moet bit `i` uitzetten en de andere met rust laten. `clear_bit(0b1111, 1)` moet `0b1101` zijn, maar het resultaat klopt niet. Welke regel is fout?",
        code: C`def clear_bit(n, i):
    mask = 1 << i
    return n & mask

print(bin(clear_bit(0b1111, 1)))`,
        line: 3,
        tag: "bitwise-not",
        explain: "`n & mask` houdt **alleen** bit `i`. Om hem uit te zetten, doe je AND met het omgedraaide masker: `n & ~mask` houdt elke bit behalve bit `i`.",
        fixed: C`    return n & ~mask`,
      },
      {
        t: "note",
        kind: "deeper",
        title: "XOR-trucs",
        text: "`x ^ x == 0` en `x ^ 0 == x`, en XOR is zijn eigen inverse: `(a ^ key) ^ key == a`. Dat is de basis van eenvoudige versleuteling en controlegetallen, en van het vinden van het ene getal dat een oneven aantal keer in een lijst staat: XOR ze allemaal.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Wat is `6 & 3`?",
            options: ["`2`", "`7`", "`5`", "`1`"],
            answer: 0,
            explain: "`110 & 011` = `010` = 2. (`6 | 3` is 7, `6 ^ 3` is 5.)",
          },
          {
            q: "Wat is `5 << 3`?",
            options: ["`8`", "`15`", "`40`", "`53`"],
            answer: 2,
            tag: "bit-shift",
            explain: "Drie plekken naar links shiften vermenigvuldigt met 2³ = 8: 40.",
          },
          {
            q: "Hoe test je of bit 3 van `n` aan staat?",
            options: ["`n & 3`", "`n | (1 << 3)`", "`n & (1 << 3) != 0`", "`(n & (1 << 3)) != 0`"],
            answer: 3,
            explain: "Het masker `1 << 3` is `1000`. Let op de haakjes: `!=` bindt sterker dan `&`, dus `n & (1 << 3) != 0` betekent `n & ((1 << 3) != 0)`, en dat is `n & True`.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "rgb",
        title: "Kleuren inpakken en uitpakken",
        task: "Schrijf `pack(r, g, b)` die drie waarden van 0 tot 255 met shifts en `|` in één getal `0xRRGGBB` stopt, en `unpack(color)` die met shifts en maskers de tuple `(r, g, b)` teruggeeft. Schrijf ook `to_hex(color)` die een string zoals `'#ff8800'` teruggeeft (altijd 6 hexcijfers).",
        tests: C`assert pack(255, 136, 0) == 0xFF8800
assert pack(0, 0, 1) == 1
assert unpack(0xFF8800) == (255, 136, 0)
assert unpack(pack(12, 34, 56)) == (12, 34, 56)
assert to_hex(0xFF8800) == "#ff8800" and to_hex(255) == "#0000ff"
print("All tests passed.")`,
        hints: ["Rood gaat 16 bits naar links: `r << 16`; groen 8 bits.", "Pak groen uit met `(color >> 8) & 0xFF`.", "`f'#{color:06x}'`."],
        solution: C`def pack(r, g, b):
    return (r << 16) | (g << 8) | b

def unpack(color):
    return (color >> 16) & 0xFF, (color >> 8) & 0xFF, color & 0xFF

def to_hex(color):
    return f"#{color:06x}"`,
      },
      {
        t: "exercise",
        id: "bitset",
        title: "Een set kleine getallen in één int",
        task: [
          "Schrijf een klasse `BitSet` die een set getallen van 0 tot 63 in **één integer** `self.bits` bewaart. Methoden: `add(n)`, `remove(n)` (geen fout als hij er niet is), `__contains__`, `__len__` (gebruik `int.bit_count`) en `__iter__` (de getallen van klein naar groot).",
          "Ook `__or__` en `__and__` die een nieuwe `BitSet` teruggeven (vereniging en doorsnede).",
        ],
        tests: C`s = BitSet()
for n in [3, 0, 63, 3]:
    s.add(n)
assert 3 in s and 4 not in s and len(s) == 3
assert list(s) == [0, 3, 63]
s.remove(3); s.remove(5)
assert list(s) == [0, 63]
t = BitSet(); t.add(0); t.add(7)
assert list(s | t) == [0, 7, 63] and list(s & t) == [0]
assert isinstance(s.bits, int)
print("All tests passed.")`,
        hints: ["`add`: `self.bits |= 1 << n`; `remove`: `self.bits &= ~(1 << n)`.", "`__iter__`: loop `for n in range(64)` en yield `n` als zijn bit aan staat."],
        solution: C`class BitSet:
    def __init__(self, bits=0):
        self.bits = bits

    def add(self, n):
        self.bits |= 1 << n

    def remove(self, n):
        self.bits &= ~(1 << n)

    def __contains__(self, n):
        return (self.bits >> n) & 1 == 1

    def __len__(self):
        return self.bits.bit_count()

    def __iter__(self):
        for n in range(64):
            if n in self:
                yield n

    def __or__(self, other):
        return BitSet(self.bits | other.bits)

    def __and__(self, other):
        return BitSet(self.bits & other.bits)`,
      },
      {
        t: "links",
        items: [
          ["Bitwise operations on integer types", "https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types", "Python-documentatie (Engels)"],
          ["enum.Flag", "https://docs.python.org/3/library/enum.html#enum.Flag", "Python-documentatie (Engels)"],
          ["Talstelsels (op deze site)", "../numbers/learn_nl.html", "binair, hex en two's complement stap voor stap uitgelegd"],
        ],
      },
    ],
  });
})();
