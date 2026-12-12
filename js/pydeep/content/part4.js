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
    title: "Classes in depth",
    summary: "Special methods, properties, class and static methods, class attributes and dataclasses.",
    intro: "Your own classes can behave like built-in types: be printed nicely, compared, added, looped over, used with `len` and `in`. All of that works through **special methods** (also called *dunder* methods, for the **d**ouble **under**scores).",
    goals: [
      "write `__repr__` and `__str__`, and know which is used when",
      "make objects comparable and hashable (`__eq__`, `__hash__`, `__lt__`)",
      "make a container class with `__len__`, `__getitem__` and `__contains__`",
      "use `@property`, `@classmethod` and `@staticmethod`",
      "tell class attributes from instance attributes",
      "write data classes with `@dataclass`",
    ],
    ideas: [
      "Write a `Vector` class with `+`, `-`, `*` (by a number), `==`, `abs()` (length) and a good `__repr__`.",
      "Write a `Playlist` class that works with `len`, indexing, slicing, `in` and `for`, and stores `Song` dataclasses.",
      "Write a `Temperature` class that stores Celsius, with a property `fahrenheit` that can be read **and** set.",
      "Give a `Fraction`-like class `from_string('3/4')` as a classmethod, and make it sortable with `functools.total_ordering`.",
    ],
    blocks: [
      { t: "h", id: "dunder", text: "Special methods" },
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
        after: "A list shows the `repr` of its items. Returning `NotImplemented` (not raising) lets Python try the other side, and then raise a clear `TypeError` if nothing works.",
      },
      {
        t: "table",
        head: ["You write", "Python calls"],
        rows: [
          ["`str(x)`, `print(x)`, f-string", "`x.__str__()` (falls back to `__repr__`)"],
          ["`repr(x)`, in a list, in the console", "`x.__repr__()`"],
          ["`x == y`, `x < y`", "`x.__eq__(y)`, `x.__lt__(y)`"],
          ["`x + y`, `x * y`", "`x.__add__(y)`, `x.__mul__(y)`; then `y.__radd__(x)` … if that gave `NotImplemented`"],
          ["`len(x)`, `x[i]`, `v in x`", "`x.__len__()`, `x.__getitem__(i)`, `x.__contains__(v)`"],
          ["`for v in x`", "`x.__iter__()` (or `__getitem__` with 0, 1, 2 …)"],
          ["`hash(x)`, `x` in a set or as a dict key", "`x.__hash__()`"],
          ["`if x:`", "`x.__bool__()` (or `__len__`)"],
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
        explain: "Defining `__eq__` sets `__hash__` to `None`: equal objects must have equal hashes, and Python can't guess one for you [@pydatamodel]. Add `def __hash__(self): return hash((self.x, self.y))` (and keep `x` and `y` from changing).",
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
        after: "A property looks like an attribute but runs code. Start with plain attributes; turn one into a property later when you need a check or a computed value, without changing the code that uses it.",
      },
      { t: "h", id: "methods", text: "Class methods and static methods" },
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
        after: "Because a classmethod gets `cls`, `from_string` also makes the right type for subclasses of `Person`.",
      },
      { t: "h", id: "attributes", text: "Class attributes and instance attributes" },
      { t: "p", text: "An attribute assigned in the class body belongs to the **class**: all instances share it. Reading `obj.attr` first looks in the instance, then in the class. Assigning `obj.attr = …` always creates or changes an attribute of the **instance**." },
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
        task: "Each team should have its own list of members, but adding a member to one team adds it to all teams. Which line is the cause?",
        code: C`class Team:
    members = []

    def __init__(self, name):
        self.name = name

    def add(self, person):
        self.members.append(person)`,
        line: 2,
        tag: "class-attr",
        explain: "`members` is a class attribute, so all teams share one list. `self.members.append` finds that list through the class and changes it. Make the list in `__init__`: `self.members = []`.",
        fixed: C`class Team:
    def __init__(self, name):
        self.name = name
        self.members = []`,
      },
      { t: "h", id: "dataclasses", text: "Data classes" },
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
        after: "`@dataclass` writes `__init__`, `__repr__` and `__eq__` from the annotated fields [@pydataclasses]. `order=True` adds `<` and friends (comparing fields in order), `frozen=True` makes instances immutable and hashable.",
      },
      {
        t: "note",
        kind: "deeper",
        title: "__slots__",
        text: "Normally every instance has a dict `__dict__` for its attributes. `__slots__ = ('x', 'y')` in the class replaces it with fixed places: instances take less memory and can't get other attributes by a typo [@pydatamodel]. Worth it when you make millions of small objects; `@dataclass(slots=True)` does it for you.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "`print(obj)` shows `<__main__.Item object at 0x…>`. What should you add for a readable result?",
            options: ["`__init__`", "`__str__` or `__repr__`", "`__print__`", "`__format__` only"],
            answer: 1,
            explain: "`print` uses `__str__`, which falls back to `__repr__`. Writing `__repr__` alone covers both.",
          },
          {
            q: "Which decorator makes an alternative constructor like `Date.from_iso('2024-05-01')`?",
            options: ["`@staticmethod`", "`@property`", "`@classmethod`", "`@dataclass`"],
            answer: 2,
            explain: "A classmethod gets the class as `cls` and can return `cls(...)`, which also works for subclasses.",
          },
          {
            q: "Two `Point` objects are equal (`==`) but you can't put them in a set. Why?",
            options: ["sets can't hold objects", "`__eq__` was defined without `__hash__`", "the points are mutable lists", "`__repr__` is missing"],
            answer: 1,
            tag: "eq-hash",
            explain: "Defining `__eq__` makes the class unhashable until you define `__hash__` (or use `@dataclass(frozen=True)`).",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "vector",
        title: "A vector type",
        task: [
          "Write a class `Vector` for 2D vectors with: `Vector(x, y)`; `repr` gives `Vector(3, 4)`; `+` and `-` between vectors; `*` with a number on either side (`v * 2` and `2 * v`); `abs(v)` is the length; `==` compares coordinates; vectors are hashable.",
          "Return `NotImplemented` for operands that don't fit, so `Vector(1, 2) + 5` raises `TypeError`.",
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
          "`__rmul__` is called for `2 * v` when `int.__mul__` gives up; it can simply return `self * other`.",
          "`__hash__` can return `hash((self.x, self.y))`.",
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
        title: "An inventory container",
        task: [
          "Write a class `Inventory` that stores item counts. `inv.add(name, n=1)` adds; `len(inv)` is the number of **different** items; `inv['apple']` gives the count (0 for unknown items); `'apple' in inv` is true when the count is above 0; looping gives the names in alphabetical order.",
          "Add a read-only property `total` (the sum of all counts) and a classmethod `from_list(names)` that counts a list of names.",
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
        hints: ["Keep a dict (or `Counter`) in `self.counts`, made in `__init__`.", "`__iter__` can `return iter(sorted(self.counts))`; `total` is a `@property` without a setter."],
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
          ["Data model: special method names", "https://docs.python.org/3/reference/datamodel.html#special-method-names", "Python documentation"],
          ["dataclasses", "https://docs.python.org/3/library/dataclasses.html", "Python documentation"],
        ],
      },
    ],
  });

  /* ================================================================ 11. inheritance */
  Course.lessons.push({
    id: "inheritance",
    part: "class",
    title: "Advanced inheritance",
    summary: "`super()`, the method resolution order, multiple inheritance, mixins, abstract classes and protocols.",
    intro: "Inheritance lets a class reuse and extend another one. With more than one base class it gets interesting: which method wins, and what does `super()` really call? And often the best answer is not to inherit at all.",
    goals: [
      "override methods and extend them with `super()`",
      "read the method resolution order (MRO) of a class",
      "explain what `super()` calls with multiple inheritance",
      "write mixins that add one ability",
      "define abstract base classes with `abc`",
      "use duck typing and `typing.Protocol`, and prefer composition where it fits",
    ],
    ideas: [
      "Design `Shape` as an abstract base class with `area()` and `perimeter()`, and write `Circle`, `Rectangle` and `Square(Rectangle)`. Sort a list of shapes by area.",
      "Write a `JsonMixin` with `to_json()` (using `vars(self)`) and a `ComparableMixin` that compares on a `key()` method; combine them in a class.",
      "Take a class hierarchy you wrote before and rewrite one *is-a* relation as *has-a* (composition). Which version is easier to change?",
    ],
    blocks: [
      { t: "h", id: "super", text: "Overriding and super()" },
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
        after: "`describe` is defined in `Animal`, but `self.speak()` finds the method of the actual object: `Dog.speak`. That is what makes overriding useful.",
      },
      { t: "h", id: "mro", text: "The method resolution order" },
      { t: "p", text: "With several base classes, Python puts all classes in one line: the **MRO** (method resolution order), made with the *C3* algorithm [@pymro; @barrett1996]. A child always comes before its parents, and the parents keep the order in which you listed them. An attribute is looked up along that line." },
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
        after: "`super()` in `Left` called `Right`, not `Base`! `super()` means *the next class in the MRO of the object's class*. For a `Left` object on its own, the next one would be `Base`.",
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
        explain: "In the MRO, `A` comes after **both** of its children `B` and `C`. `B` has no `who`, so the next class is `C`, which has one.",
      },
      { t: "h", id: "cooperative", text: "Cooperative multiple inheritance" },
      { t: "p", text: "For `super()` chains to work with multiple inheritance, every class in the chain should call `super()`, and accept the keyword arguments it doesn't know to pass them on with `**kwargs`." },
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
      { t: "p", text: "A **mixin** is a small class that adds one ability and is meant to be combined with others. It has no `__init__` of its own (or a cooperative one) and doesn't stand alone." },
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
      { t: "h", id: "abc", text: "Abstract base classes" },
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
        after: "A class with abstract methods can't be instantiated; a subclass can, once it has implemented all of them. The base class documents (and enforces) what every implementation must have.",
      },
      { t: "h", id: "duck", text: "Duck typing, protocols and composition" },
      { t: "p", text: "*If it walks like a duck and quacks like a duck…* Python code usually doesn't check the type of an object, only that it has the methods it needs. `typing.Protocol` describes such a set of methods for type checkers, without any inheritance [@pep544; @pyglossary]." },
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
        title: "Composition over inheritance",
        text: "Inherit when the child really *is a* kind of parent and can be used everywhere the parent is. When a class only *uses* another one, give it that object as an attribute (*has a*): a `Car` has an `Engine`, it isn't one. Composition keeps classes small and lets you swap parts, for example a `MemoryStorage` for tests and a `FileStorage` in the real program.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "In `class C(A, B)`, where is a method looked up first after `C` itself?",
            options: ["in `B`", "in `A`", "in `object`", "in whichever class was defined first"],
            answer: 1,
            tag: "mro",
            explain: "Base classes are searched in the order you list them (as far as the MRO allows): `A` before `B`.",
          },
          {
            q: "What happens with `Storage()` when `Storage` has an `@abstractmethod`?",
            options: ["it works, the method returns `None`", "`TypeError`: can't instantiate abstract class", "`NotImplementedError` when the method is called", "`AttributeError`"],
            answer: 1,
            explain: "`ABC` refuses to make instances of classes with abstract methods that aren't implemented.",
          },
          {
            q: "Why do the classes in a cooperative `super()` chain take `**kwargs`?",
            options: ["to be faster", "so each class can pass on the arguments meant for the next classes in the MRO", "because `super()` needs a dict", "to allow positional arguments"],
            answer: 1,
            tag: "mro",
            explain: "A class doesn't know which class comes next in the MRO of the final class, so it takes what it needs and passes the rest on.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "shapes",
        title: "Shapes with an abstract base",
        task: [
          "Write an abstract class `Shape` with an abstract method `area()` and a normal method `describe()` that returns e.g. `'Rectangle with area 6'` (the class name and the area rounded to 2 decimals).",
          "Write `Rectangle(width, height)`, `Square(side)` as a subclass of `Rectangle` that uses `super().__init__`, and `Circle(radius)` (use `math.pi`). `Shape()` itself must raise `TypeError`.",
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
        hints: ["`from abc import ABC, abstractmethod`; `class Shape(ABC):`.", "`type(self).__name__` gives the name of the actual class. `round(6, 2)` stays the integer `6`, so a rectangle with whole sides prints without `.0`."],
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
        title: "A comparable mixin",
        task: [
          "Write a mixin `OrderedByKey` that makes objects comparable with `==`, `<`, `<=`, `>` and `>=` by calling a method `key()` that the class itself must provide. Comparing with an object without `key` returns `NotImplemented`.",
          "Use it in a class `Student(name, grade)` whose `key()` returns `(-grade, name)`: higher grades sort first, then by name.",
        ],
        tests: C`students = [Student("cy", 7), Student("ada", 9), Student("bob", 7)]
assert [s.name for s in sorted(students)] == ["ada", "bob", "cy"]
assert Student("x", 8) == Student("x", 8)
assert Student("a", 9) < Student("b", 5) and Student("b", 5) >= Student("a", 9)
assert issubclass(Student, OrderedByKey)
assert (Student("a", 1) == 3) is False
print("All tests passed.")`,
        hints: ["Define `__eq__` and `__lt__` in the mixin, then decorate it with `functools.total_ordering` to get the others.", "`if not hasattr(other, 'key'): return NotImplemented`."],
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
          ["The Python 2.3 Method Resolution Order (C3)", "https://docs.python.org/3/howto/mro.html", "Python documentation"],
          ["Python's super() considered super!", "https://rhettinger.wordpress.com/2011/05/26/super-considered-super/", "Raymond Hettinger"],
          ["abc: abstract base classes", "https://docs.python.org/3/library/abc.html", "Python documentation"],
        ],
      },
    ],
  });

  /* ================================================================ 12. binary and bitwise */
  Course.lessons.push({
    id: "binary",
    part: "bytes",
    title: "Binary and bitwise operations",
    summary: "Numbers in base 2 and 16, `&`, `|`, `^`, `~`, shifts, masks and flags.",
    intro: "Inside the computer every number is a row of bits. Python lets you write numbers in binary and hexadecimal and work on single bits: useful for file formats, network protocols, colours, permissions and puzzles.",
    goals: [
      "write and read numbers in binary, octal and hexadecimal",
      "use `&`, `|`, `^`, `~`, `<<` and `>>`",
      "set, clear, toggle and test bits with masks",
      "explain why `~5` is `-6` in Python",
      "use `enum.Flag` for named flags",
    ],
    ideas: [
      "Write `rgb_to_int(r, g, b)` and `int_to_rgb(n)` for colours like `0xFF8800`, with shifts and masks.",
      "Write a function that tells whether a number is a power of two with one bitwise expression (hint: `n & (n - 1)`).",
      "Print a table of the numbers 0–15 in decimal, binary (4 digits) and hex.",
      "Store the answers to 30 yes/no questions in one integer, with functions to set and read answer `i`.",
    ],
    blocks: [
      { t: "h", id: "bases", text: "Writing numbers in other bases" },
      {
        t: "code",
        id: "ex-bases",
        code: C`n = 0b1011_0110          # binary; _ only makes it easier to read
print(n, 0o17, 0xFF)

print(bin(182), oct(182), hex(182))
print(int("1011", 2), int("ff", 16), int("0x1F", 0))   # base 0: read the prefix

print(f"{182:b} {182:08b} {182:x} {182:#06x} {182:o}")
print((182).bit_length(), (182).bit_count())           # bits needed, bits that are 1`,
        after: "`bin`, `oct` and `hex` give strings with a prefix; the format specs `b`, `o`, `x` (with a width like `08`) give the digits without one, padded with zeros. `bit_count` needs Python 3.10+.",
      },
      {
        t: "predict",
        id: "pr-format",
        code: C`print(f"{10:04b}", hex(255), int("101", 2) + 0b11)`,
        explain: "`{10:04b}` is 10 in binary, padded to 4 digits: `1010`. `hex(255)` is `0xff` (lowercase, with prefix). `0b101` is 5 and `0b11` is 3, so the sum is 8.",
      },
      { t: "h", id: "bitwise", text: "Bitwise operators" },
      {
        t: "table",
        head: ["Operator", "Meaning", "Example (in binary)"],
        rows: [
          ["`a & b`", "AND: 1 where **both** are 1", "`1100 & 1010` = `1000`"],
          ["`a | b`", "OR: 1 where **at least one** is 1", "`1100 | 1010` = `1110`"],
          ["`a ^ b`", "XOR: 1 where they **differ**", "`1100 ^ 1010` = `0110`"],
          ["`~a`", "NOT: every bit flipped (see below)", "`~5` = `-6`"],
          ["`a << n`", "shift left: `n` zeros on the right, so `a * 2**n`", "`0011 << 2` = `1100`"],
          ["`a >> n`", "shift right: drop `n` bits, so `a // 2**n`", "`1100 >> 2` = `0011`"],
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
        after: "Python's integers have no fixed size, so there is no *last bit* for `~` to stop at. It is defined as `~x == -x - 1` (which matches two's complement with endless leading bits) [@pystdtypes]. Mask with `& 0xFF` to see the 8 bits of one byte.",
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
        explain: "`~15` is `-15 - 1 = -16`. Masked to one byte it is `1111_0000` = 240. Shifting left by one doubles (30), right by two divides by 4, rounded down (3).",
      },
      { t: "h", id: "masks", text: "Masks and flags" },
      { t: "p", text: "A **mask** is a number with 1s at the bits you care about. With masks you can store several on/off values (*flags*) in one integer." },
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
        after: "`enum.Flag` gives the bits names and a readable `repr`, while still working with `|`, `&` and `in`.",
      },
      {
        t: "bug",
        id: "bug-clear",
        task: "`clear_bit` should turn bit `i` off and leave the others alone. `clear_bit(0b1111, 1)` should be `0b1101`, but the result is wrong. Which line is wrong?",
        code: C`def clear_bit(n, i):
    mask = 1 << i
    return n & mask

print(bin(clear_bit(0b1111, 1)))`,
        line: 3,
        tag: "bitwise-not",
        explain: "`n & mask` keeps **only** bit `i`. To clear it, AND with the inverted mask: `n & ~mask` keeps every bit except bit `i`.",
        fixed: C`    return n & ~mask`,
      },
      {
        t: "note",
        kind: "deeper",
        title: "XOR tricks",
        text: "`x ^ x == 0` and `x ^ 0 == x`, and XOR is its own inverse: `(a ^ key) ^ key == a`. That is the basis of simple ciphers and checksums, and of finding the one number that appears an odd number of times in a list: XOR them all.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "What is `6 & 3`?",
            options: ["`2`", "`7`", "`5`", "`1`"],
            answer: 0,
            explain: "`110 & 011` = `010` = 2. (`6 | 3` is 7, `6 ^ 3` is 5.)",
          },
          {
            q: "What is `5 << 3`?",
            options: ["`8`", "`15`", "`40`", "`53`"],
            answer: 2,
            tag: "bit-shift",
            explain: "Shifting left by 3 multiplies by 2³ = 8: 40.",
          },
          {
            q: "How do you test whether bit 3 of `n` is set?",
            options: ["`n & 3`", "`n | (1 << 3)`", "`n & (1 << 3) != 0`", "`(n & (1 << 3)) != 0`"],
            answer: 3,
            explain: "The mask `1 << 3` is `1000`. Mind the brackets: `!=` binds more strongly than `&`, so `n & (1 << 3) != 0` means `n & ((1 << 3) != 0)`, which is `n & True`.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "rgb",
        title: "Pack and unpack colours",
        task: "Write `pack(r, g, b)` that puts three values from 0 to 255 into one number `0xRRGGBB` with shifts and `|`, and `unpack(color)` that returns the tuple `(r, g, b)` with shifts and masks. Also write `to_hex(color)` that returns a string like `'#ff8800'` (always 6 hex digits).",
        tests: C`assert pack(255, 136, 0) == 0xFF8800
assert pack(0, 0, 1) == 1
assert unpack(0xFF8800) == (255, 136, 0)
assert unpack(pack(12, 34, 56)) == (12, 34, 56)
assert to_hex(0xFF8800) == "#ff8800" and to_hex(255) == "#0000ff"
print("All tests passed.")`,
        hints: ["Red goes 16 bits to the left: `r << 16`; green 8 bits.", "Unpack green with `(color >> 8) & 0xFF`.", "`f'#{color:06x}'`."],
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
        title: "A set of small numbers in one int",
        task: [
          "Write a class `BitSet` that stores a set of numbers from 0 to 63 in **one integer** `self.bits`. Methods: `add(n)`, `remove(n)` (no error if absent), `__contains__`, `__len__` (use `int.bit_count`) and `__iter__` (the numbers from small to large).",
          "Also `__or__` and `__and__` that return a new `BitSet` (union and intersection).",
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
        hints: ["`add`: `self.bits |= 1 << n`; `remove`: `self.bits &= ~(1 << n)`.", "`__iter__`: loop `for n in range(64)` and yield `n` when its bit is set."],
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
          ["Bitwise operations on integer types", "https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types", "Python documentation"],
          ["enum.Flag", "https://docs.python.org/3/library/enum.html#enum.Flag", "Python documentation"],
          ["Number systems (on this site)", "../numbers/learn.html", "binary, hex and two's complement explained step by step"],
        ],
      },
    ],
  });
})();
