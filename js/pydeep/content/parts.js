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
  { id: "data", title: "Names and data", text: "What a variable really is, and the tools for working with collections." },
  { id: "iter", title: "Iteration", text: "What a `for` loop does under the hood, and how to make values one at a time." },
  { id: "func", title: "Functions", text: "Arguments, scope and closures, and functions that change other functions." },
  { id: "res", title: "Errors and resources", text: "Handling errors well, and cleaning up after yourself every time." },
  { id: "class", title: "Classes", text: "Making your own types behave like built-in ones, and inheritance beyond the basics." },
  { id: "bytes", title: "Bits and bytes", text: "Numbers as bits, text as bytes, and reading binary files." },
  { id: "conc", title: "Concurrency", text: "Doing several things at once: threads, processes and `async`." },
  { id: "big", title: "Bigger programs", text: "Type hints, modules and packages: code that others (and you, later) can read." },
];

Course.tags = {
  alias: {
    title: "`b = a` does not copy",
    text: "Assignment only puts a second name on the same object. Changing the object through one name shows through the other.",
    href: "#/lesson/objects/names",
  },
  "shallow-copy": {
    title: "A copy only copies the outer object",
    text: "`list(x)`, `x[:]`, `x.copy()` and `copy.copy(x)` make a new outer list, but the objects inside are shared. Use `copy.deepcopy` for nested data.",
    href: "#/lesson/objects/copies",
  },
  "is-eq": {
    title: "`is` is not `==`",
    text: "`==` asks *do these have the same value?*, `is` asks *is this the same object?* Use `is` only for `None` (and other singletons).",
    href: "#/lesson/objects/identity",
  },
  "mutable-default": {
    title: "Default values are made once",
    text: "A default value is made when the `def` runs, not on every call. A list or dict as default is shared by every call: use `None` and make a new one inside.",
    href: "#/lesson/objects/defaults",
  },
  immutable: {
    title: "Strings, numbers and tuples never change",
    text: "Operations on immutable objects make a new object. `s += '!'` puts the name `s` on a new string; other names still see the old one.",
    href: "#/lesson/objects/mutable",
  },
  "star-unpack": {
    title: "Starred names collect a list",
    text: "In `first, *rest = values` the starred name always gets a list, even when it gets one value or none.",
    href: "#/lesson/collections/unpacking",
  },
  "dict-order": {
    title: "Dictionaries keep insertion order",
    text: "Since Python 3.7 a dict remembers the order keys were first added. Changing a value keeps its place; deleting and adding again moves it to the end.",
    href: "#/lesson/collections/dicts",
  },
  exhausted: {
    title: "Iterators are used up",
    text: "An iterator (also a generator, `map`, `zip`, a file) gives each value once. A second loop over it gets nothing. A list can be looped over again because each loop asks it for a new iterator.",
    href: "#/lesson/iterators/exhausted",
  },
  "iterable-iterator": {
    title: "An iterable is not an iterator",
    text: "A list is iterable (`iter(lst)` works) but not an iterator (`next(lst)` fails). `iter()` gives an iterator; `next()` asks it for one value.",
    href: "#/lesson/iterators/protocol",
  },
  lazy: {
    title: "Generators are lazy",
    text: "Calling a generator function runs none of its body: it returns a generator. The body runs up to the next `yield` each time a value is asked for.",
    href: "#/lesson/generators/yield",
  },
  "groupby-sort": {
    title: "`groupby` groups neighbours",
    text: "`itertools.groupby` only groups values that are next to each other. Sort by the same key first to get one group per key.",
    href: "#/lesson/itertools/groupby",
  },
  "late-binding": {
    title: "Closures see variables, not values",
    text: "A function defined in a loop looks up the loop variable when it is called, so all of them see its last value. Bind the value with a default argument or `functools.partial`.",
    href: "#/lesson/functions/closures",
  },
  "local-scope": {
    title: "Assigning makes a name local",
    text: "If a function assigns to a name anywhere, that name is local in the whole function. Reading it before the assignment gives `UnboundLocalError`. Use `nonlocal` or `global`, or better: return a value.",
    href: "#/lesson/functions/scope",
  },
  "args-kwargs": {
    title: "`*args` is a tuple, `**kwargs` a dict",
    text: "Extra positional arguments are collected in a tuple, extra keyword arguments in a dict. At a call, `*` and `**` do the opposite: they spread a sequence or a dict out into arguments.",
    href: "#/lesson/functions/args",
  },
  "decorator-time": {
    title: "A decorator runs when the function is defined",
    text: "`@deco` above `def f` means `f = deco(f)`, which runs once, at the `def`. Only the wrapper it returns runs on every call.",
    href: "#/lesson/decorators/syntax",
  },
  "decorator-order": {
    title: "Stacked decorators apply from the bottom up",
    text: "With `@a` above `@b` above `def f`, `f = a(b(f))`: `b` wraps first, `a` wraps the result. When called, `a`'s wrapper runs first.",
    href: "#/lesson/decorators/stacking",
  },
  "finally-runs": {
    title: "`finally` always runs",
    text: "A `finally` block runs whether the `try` ends normally, with an exception, or with `return`, `break` or `continue`. `else` only runs when there was no exception.",
    href: "#/lesson/exceptions/flow",
  },
  "except-order": {
    title: "The first matching `except` wins",
    text: "Python tries the `except` clauses from top to bottom and uses the first one that matches, subclasses included. Put specific exceptions before general ones.",
    href: "#/lesson/exceptions/hierarchy",
  },
  "exit-suppress": {
    title: "`__exit__` can swallow exceptions",
    text: "If `__exit__` returns something true, the exception from the `with` block is suppressed and the program goes on after the `with`. Return `None` (or `False`) to let it through.",
    href: "#/lesson/context/protocol",
  },
  "class-attr": {
    title: "Class attributes are shared",
    text: "An attribute set in the class body belongs to the class, so every instance sees the same object. A list there is one list for all instances: set it in `__init__` instead.",
    href: "#/lesson/classes/attributes",
  },
  "eq-hash": {
    title: "`__eq__` and `__hash__` belong together",
    text: "Objects that are equal must have the same hash. Defining `__eq__` sets `__hash__` to `None`, so the objects can't go in sets or be dict keys until you define `__hash__` too (or use a frozen dataclass).",
    href: "#/lesson/classes/dunder",
  },
  mro: {
    title: "`super()` means *next in the MRO*",
    text: "`super()` does not simply mean *the parent class*: it calls the next class in the method resolution order of the object's class (see `Class.__mro__`). With multiple inheritance that can be a sibling.",
    href: "#/lesson/inheritance/mro",
  },
  "bitwise-not": {
    title: "`~x` is `-x - 1`",
    text: "Python's integers have no fixed width, so `~` can't just flip 8 or 32 bits: `~x` equals `-x - 1`. Use a mask such as `~x & 0xFF` to get the bits of one byte.",
    href: "#/lesson/binary/bitwise",
  },
  "bit-shift": {
    title: "Shifts multiply and divide by powers of 2",
    text: "`x << n` is `x * 2**n`; `x >> n` is `x // 2**n` (rounded down, also for negative numbers).",
    href: "#/lesson/binary/bitwise",
  },
  "bytes-index": {
    title: "One byte of `bytes` is an `int`",
    text: "`data[0]` gives a number from 0 to 255, not a one-letter bytes object. Slicing (`data[0:1]`) gives `bytes`.",
    href: "#/lesson/bytes/bytes",
  },
  "encoding-length": {
    title: "Characters are not bytes",
    text: "`len(text)` counts characters, `len(text.encode())` counts bytes. In UTF-8, letters outside ASCII take 2 to 4 bytes.",
    href: "#/lesson/bytes/encoding",
  },
  endianness: {
    title: "Byte order matters",
    text: "Big-endian puts the most significant byte first, little-endian the least significant byte. `int.to_bytes`, `int.from_bytes` and `struct` need to be told which one the file or protocol uses.",
    href: "#/lesson/bytes/numbers",
  },
  gil: {
    title: "Threads don't speed up pure Python calculations",
    text: "In the standard CPython build, the GIL lets only one thread run Python code at a time. Threads help while waiting (files, network, `sleep`); for calculations use processes.",
    href: "#/lesson/concurrency/gil",
  },
  race: {
    title: "`x += 1` is not one step",
    text: "Reading, adding and writing back are separate steps, and another thread can run in between. Protect shared data with a `Lock`, or give each thread its own data.",
    href: "#/lesson/concurrency/race",
  },
  "async-blocking": {
    title: "Blocking calls stop the event loop",
    text: "`time.sleep`, `requests.get` or a long calculation inside a coroutine block every task. Use `await asyncio.sleep` and async libraries, or move blocking work to a thread with `asyncio.to_thread`.",
    href: "#/lesson/asyncio/blocking",
  },
  "await-missing": {
    title: "A coroutine only runs when awaited",
    text: "Calling an `async def` function gives a coroutine object and runs nothing. `await` it, or schedule it with `asyncio.create_task` or `gather`.",
    href: "#/lesson/asyncio/coroutines",
  },
  "hints-runtime": {
    title: "Type hints are not checked when the program runs",
    text: "Python ignores annotations while running: `def f(x: int)` happily takes a string. A type checker such as mypy or your editor reads them before you run.",
    href: "#/lesson/typing/hints",
  },
};
