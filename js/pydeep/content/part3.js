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
    summary: "Functions that wrap functions: `@`, `functools.wraps`, arguments, stacking and caching.",
    intro: "A **decorator** takes a function and returns a new function that does something extra: timing, logging, checking arguments, caching results. The `@` syntax is just a short way to write that.",
    goals: [
      "explain what `@decorator` above a `def` does",
      "write a decorator with a wrapper that passes on all arguments",
      "keep the name and docstring with `functools.wraps`",
      "write a decorator that takes arguments",
      "predict the order of stacked decorators",
      "use `functools.cache` and `lru_cache`",
    ],
    ideas: [
      "Write a decorator `@timer` that prints how long each call took with `time.perf_counter()`.",
      "Write `@retry(times=3, exceptions=(ValueError,))` that calls the function again when it raises one of those exceptions, and re-raises after the last try.",
      "Write `@count_calls` that adds an attribute `calls` to the wrapper, so `f.calls` tells how often `f` was called.",
      "Compare the speed of a recursive Fibonacci function with and without `@cache` for `n = 30`.",
    ],
    blocks: [
      { t: "h", id: "syntax", text: "What @ does" },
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
        after: "`wrapper` takes `*args, **kwargs` and passes them on, so the decorator works for functions with any arguments.",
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
        explain: "The decorator runs **once**, when the `def` is executed: before anything else is printed. It returns the function itself, so the calls only print `running a`.",
      },
      { t: "h", id: "wraps", text: "Keep the name: functools.wraps" },
      { t: "p", text: "The function you get back is the **wrapper**, so its name and docstring are those of the wrapper. That confuses error messages, `help()` and testing tools. `@functools.wraps(func)` copies them over [@pyfunctools]." },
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
        varies: "Output (the address in the last line differs per run)",
        output: "wrapper None\nvolume Volume of a box.\n<function volume at 0x7f3c2a1b4040>",
      },
      { t: "h", id: "useful", text: "Useful decorators" },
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
        after: "Without `@cache` this would take billions of calls. `cache` remembers the result for every argument it has seen (the arguments must be hashable) [@pyfunctools]. `lru_cache(maxsize=128)` keeps only the most recently used results.",
      },
      { t: "h", id: "arguments", text: "Decorators with arguments" },
      { t: "p", text: "`@repeat(3)` first **calls** `repeat(3)`, which must return the real decorator. So a decorator with arguments has three levels: the arguments, the function, the wrapper." },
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
        task: "Put the lines in order: a decorator `require_positive` that raises `ValueError` when the first argument is negative, used on `sqrt`.",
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
        explain: "The decorator returns `wrapper` only after defining it, and `@require_positive` goes directly above the `def` it decorates.",
      },
      { t: "h", id: "stacking", text: "Stacking decorators" },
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
        after: "The decorator closest to the `def` wraps first; the top one wraps the result [@pep318; @pycompound]. When called, the outermost wrapper runs first.",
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
        explain: "`work = A(B(work))`. Calling it runs A's wrapper first, which calls B's wrapper, which calls the real function. Then they return in the opposite order, like nested boxes.",
      },
      {
        t: "note",
        kind: "deeper",
        title: "Decorators you already know",
        text: "`@property`, `@staticmethod`, `@classmethod` (lesson 10), `@dataclass` and `@functools.total_ordering` are decorators too. A decorator doesn't have to wrap: it can register a function in a list, add attributes, or (on a class) add methods. `@app.route('/')` in web frameworks registers the function as the handler of an address.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "What is `@d` above `def f(): …` short for?",
            options: ["`f = d()`", "`f = d(f)`", "`d = f(d)`", "`f = d(f())`"],
            answer: 1,
            tag: "decorator-time",
            explain: "The decorator gets the function object and its result replaces the name `f`.",
          },
          {
            q: "Why does a wrapper usually take `*args, **kwargs`?",
            options: ["it's required by Python", "so it can pass on any arguments to the wrapped function", "it makes the function faster", "to copy the docstring"],
            answer: 1,
            explain: "The decorator doesn't know the parameters of every function it may wrap; `*args, **kwargs` accepts and passes on anything.",
          },
          {
            q: "With `@x` on top of `@y` on top of `def f`, which wrapper runs first when you call `f()`?",
            options: ["the wrapper of `x`", "the wrapper of `y`", "the original `f`", "it depends on the arguments"],
            answer: 0,
            tag: "decorator-order",
            explain: "`f = x(y(f))`: the outermost wrapper, from `x`, is what the name `f` refers to.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "validate",
        title: "Check the types of arguments",
        task: [
          "Write a decorator `check_types(*types)` that checks the positional arguments of every call: argument `i` must be an instance of `types[i]`, otherwise it raises `TypeError`.",
          "The decorated function must keep its `__name__`. `@check_types(int, str)` above `def label(n, unit)` makes `label(3, 'kg')` work and `label('3', 'kg')` raise `TypeError`.",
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
          "Three levels: `check_types(*types)` returns `decorator(func)`, which returns `wrapper(*args, **kwargs)`.",
          "In the wrapper: `for value, kind in zip(args, types): if not isinstance(value, kind): raise TypeError(...)`.",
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
        title: "Your own cache",
        task: "Write a decorator `memoize` (without `functools.cache`) that remembers the result for each combination of positional arguments, and adds an attribute `hits` to the decorated function: how often a result came from the cache.",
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
        hints: ["Keep a dict `results` in the decorator; the key is the tuple `args`.", "A function is an object, so you can set `wrapper.hits = 0` and increase it inside the wrapper."],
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
          ["PEP 318: decorators for functions and methods", "https://peps.python.org/pep-0318/", "Python Enhancement Proposal"],
          ["functools.wraps, cache and lru_cache", "https://docs.python.org/3/library/functools.html", "Python documentation"],
        ],
      },
    ],
  });

  /* ================================================================ 8. exceptions */
  Course.lessons.push({
    id: "exceptions",
    part: "res",
    title: "Exceptions in depth",
    summary: "The exception hierarchy, `else` and `finally`, your own exceptions, chaining, and EAFP.",
    intro: "You know `try` and `except`. This lesson is about using them well: catching exactly what you expect, cleaning up, raising errors that explain themselves, and keeping the original cause.",
    goals: [
      "use the exception hierarchy to catch the right errors",
      "predict the order of `try`, `except`, `else` and `finally`",
      "define your own exception classes",
      "chain exceptions with `raise … from …`",
      "choose between *ask permission* and *ask forgiveness* (LBYL and EAFP)",
    ],
    ideas: [
      "Write `parse_config(text)` that raises your own `ConfigError` with the line number when a line is not `key = value`. Keep the original `ValueError` as the cause.",
      "Write a function that reads a number with `input()` until it is valid, and that counts and prints the failed attempts in a `finally`.",
      "Look up the tree of built-in exceptions in the documentation and draw the part under `LookupError` and `ArithmeticError`.",
    ],
    blocks: [
      { t: "h", id: "hierarchy", text: "The exception hierarchy" },
      { t: "p", text: "Exceptions are classes, and they form a tree. `except LookupError` also catches its subclasses `KeyError` and `IndexError`. Almost everything comes from `Exception`; `KeyboardInterrupt` and `SystemExit` don't, so that Ctrl+C and `sys.exit()` still work through an `except Exception`." },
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
        task: "A missing file should print `no such file`, but it prints `something went wrong`. Which line causes it?",
        code: C`try:
    open("missing.txt")
except Exception:
    print("something went wrong")
except FileNotFoundError:
    print("no such file")`,
        line: 3,
        tag: "except-order",
        explain: "The first matching `except` wins, and `FileNotFoundError` is a subclass of `Exception`. Put the specific clause first (and think twice before catching all of `Exception`).",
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
        text: "A bare `except:` or `except Exception: pass` hides every bug in the `try` block, typing errors included. Catch the exceptions you expect and can handle; let the others crash with a clear message.",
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
        after: "Put only the line that can fail in `try`; code that should run when it worked goes in `else`. That way an error in that code isn't caught by mistake.",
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
        explain: "`finally` runs on the way out, also when the `try` block returns: `try`, `finally`, then the returned `early` is printed. With `False` the function goes on after the `try` and returns `late`.",
      },
      { t: "h", id: "custom", text: "Your own exceptions" },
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
        after: "One base class per module or package lets callers catch all of your errors at once, or a single kind. Extra attributes let them react without parsing the message.",
      },
      { t: "h", id: "chaining", text: "Chaining: raise … from …" },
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
        after: "The traceback shows both errors (*The above exception was the direct cause of the following exception*) [@pyexceptions]. `raise … from None` hides the original when it would only confuse.",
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
      { t: "h", id: "eafp", text: "EAFP versus LBYL" },
      { t: "p", text: "*Look before you leap* (LBYL) checks first: `if key in d:`. *Easier to ask forgiveness than permission* (EAFP) just tries and handles the exception. Python code often prefers EAFP: it avoids checking twice, and avoids races where the situation changes between the check and the action (a file deleted just after `os.path.exists`)." },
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
        text: "When several things fail at once (for example in concurrent tasks, lesson 15), Python can raise an `ExceptionGroup` that holds them all [@pep654]. `except* ValueError:` handles the `ValueError`s inside a group and lets the rest go on. `error.add_note('…')` adds a line to the traceback.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "When does the `else` block of a `try` statement run?",
            options: ["always", "when an exception was caught", "when the `try` block raised no exception", "only when there is no `finally`"],
            answer: 2,
            tag: "finally-runs",
            explain: "`else` runs when the `try` block finished without an exception; `finally` runs in every case.",
          },
          {
            q: "Which `except` catches both `KeyError` and `IndexError`?",
            options: ["`except ArithmeticError`", "`except LookupError`", "`except ValueError`", "`except KeyError or IndexError`"],
            answer: 1,
            tag: "except-order",
            explain: "Both are subclasses of `LookupError`. (`except (KeyError, IndexError)` also works; `KeyError or IndexError` is just `KeyError`.)",
          },
          {
            q: "What does `raise ConfigError('…') from error` add?",
            options: ["it hides `error`", "it stores `error` as `__cause__`, shown in the traceback", "it retries the failed code", "it converts `error` into a warning"],
            answer: 1,
            explain: "The new exception remembers the original as its direct cause, so no information is lost.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "parse",
        title: "Parse with clear errors",
        task: [
          "Define an exception `ParseError` with an attribute `line` (the line number, from 1). Write `parse_scores(text)` that turns lines like `ada: 91` into a dict `{'ada': 91}`. Empty lines are skipped.",
          "A line without `:` or with a score that isn't a whole number raises `ParseError` with the line number, chained (`from`) to the original error where there is one.",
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
          "`class ParseError(Exception):` with an `__init__(self, line, message)` that calls `super().__init__(message)` and stores `self.line`.",
          "`for number, line in enumerate(text.splitlines(), start=1):`; use `line.partition(':')` and check whether the separator was found.",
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
        title: "Try every item",
        task: "Write `convert_all(texts)` that converts every string to a `float` and returns a tuple `(numbers, errors)`: the list of numbers that worked, and a dict that maps the **index** of every string that failed to the error message. Catch only `ValueError`.",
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
        hints: ["Loop with `enumerate`; put `float(text)` in a `try`, append in `else`.", "`str(error)` gives the message."],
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
          ["Errors and exceptions (tutorial)", "https://docs.python.org/3/tutorial/errors.html", "Python documentation"],
          ["Built-in exceptions and their hierarchy", "https://docs.python.org/3/library/exceptions.html#exception-hierarchy", "Python documentation"],
        ],
      },
    ],
  });

  /* ================================================================ 9. context managers */
  Course.lessons.push({
    id: "context",
    part: "res",
    title: "Context managers",
    summary: "`with`, `__enter__` and `__exit__`, `contextlib.contextmanager`, `suppress` and `ExitStack`.",
    intro: "Files must be closed, locks released, temporary changes undone, also when something goes wrong halfway. A **context manager** puts the setup and the cleanup in one place, and `with` makes sure the cleanup always runs.",
    goals: [
      "explain what `with` does, also when an exception happens",
      "write a context manager class with `__enter__` and `__exit__`",
      "write one as a generator with `@contextmanager`",
      "know when `__exit__` suppresses an exception",
      "use `suppress`, `redirect_stdout` and `ExitStack`",
    ],
    ideas: [
      "Write a context manager `cd(path)` that changes the working directory with `os.chdir` and changes it back afterwards, also after an error.",
      "Write `timer(label)` with `@contextmanager` that prints how long the block took.",
      "Use `ExitStack` to open a list of file names at once and write the same line to all of them.",
      "Write a context manager that temporarily changes an item of a dict (such as settings) and restores the old value, or removes the key if it wasn't there.",
    ],
    blocks: [
      { t: "h", id: "with", text: "What with does" },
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
        after: "The file is closed when the block ends, normally or by an exception. Without `with` you would need a `try`/`finally` around every use.",
      },
      { t: "h", id: "protocol", text: "The protocol: __enter__ and __exit__" },
      { t: "p", text: "`with expr as name:` calls `expr.__enter__()` and binds its result to `name` [@pycompound; @pydatamodel]. When the block ends, Python calls `__exit__(exc_type, exc_value, traceback)`: three `None`s after a normal end, the exception's details otherwise. If `__exit__` returns something true, the exception is **suppressed**." },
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
        explain: "`1 / 0` ends the block at once, so `never` is skipped. `__exit__` gets the `ZeroDivisionError` and returns `True`, which swallows it: the program goes on after the `with`.",
      },
      {
        t: "bug",
        id: "bug-exit",
        task: "This lock should be released after the block and let errors through. But an error inside the block disappears without a trace. Which line causes that?",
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
        explain: "`__exit__` returns `True` exactly when there was an exception, so every exception is suppressed. Return nothing (`None`), and exceptions go on after the lock is released.",
        fixed: C`    def __exit__(self, exc_type, exc, tb):
        self.lock.release()`,
      },
      { t: "h", id: "generator", text: "@contextmanager" },
      { t: "p", text: "For most context managers a class is more than needed. With `contextlib.contextmanager`, write a generator: the code before `yield` is the setup, the yielded value goes to `as`, and the code after `yield` is the cleanup [@pycontextlib]. Put the `yield` in `try`/`finally` so the cleanup also runs after an error." },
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
        task: "Put the lines in order: a context manager that temporarily changes `settings['debug']` and always restores the old value.",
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
        explain: "Save the old value before changing it, `yield` inside `try`, and restore in `finally` so it also happens after an exception.",
      },
      { t: "h", id: "contextlib", text: "More from contextlib" },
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
        text: "One `with` can hold several context managers: `with open('in.txt') as src, open('out.txt', 'w') as dst:`. They are closed in reverse order. Since Python 3.10 you can put them in brackets over several lines.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "What decides the value of `x` in `with thing as x:`?",
            options: ["`thing` itself", "what `thing.__enter__()` returns", "what `thing.__exit__()` returns", "`x` is always `None`"],
            answer: 1,
            explain: "`as` binds the return value of `__enter__`. For files that happens to be the file itself (`open` returns a file whose `__enter__` returns `self`).",
          },
          {
            q: "An exception happens inside a `with` block and `__exit__` returns `None`. What happens?",
            options: ["the exception is suppressed", "the exception goes on after `__exit__` ran", "`__exit__` is not called", "the block runs again"],
            answer: 1,
            tag: "exit-suppress",
            explain: "`None` is false, so the exception propagates, after the cleanup.",
          },
          {
            q: "In a `@contextmanager` generator, why put `yield` inside `try`/`finally`?",
            options: ["Python requires it", "so the cleanup after `yield` also runs when the block raises an exception", "to return a value", "to suppress all exceptions"],
            answer: 1,
            explain: "An exception in the `with` block is raised at the `yield`; without `finally` the cleanup code after it would be skipped.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "temp",
        title: "Temporarily change an attribute",
        task: "Write a context manager `changed(obj, name, value)` (as a class **or** with `@contextmanager`) that sets attribute `name` of `obj` to `value` during the block, and restores the old value afterwards, also when the block raises an exception (which must not be suppressed). The `as` value is the old value.",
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
        hints: ["Use `getattr(obj, name)` and `setattr(obj, name, value)`.", "With `@contextmanager`: save the old value, set the new one, then `try: yield old` and `finally: setattr(...)`."],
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
        title: "A transaction for a list",
        task: [
          "Write a class `Transaction(items)` to use with `with`: inside the block you change the list it gives you (`as`). If the block ends normally, `items` gets the changes; if it raises an exception, `items` stays exactly as it was. The exception is not suppressed.",
          "Change `items` itself (in place, with slice assignment), so other names for the list see the result.",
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
        hints: ["`__enter__` returns a copy of the list to work on.", "In `__exit__`: if `exc_type is None`, do `self.items[:] = self.work`. Return nothing."],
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
          ["The with statement", "https://docs.python.org/3/reference/compound_stmts.html#the-with-statement", "Python documentation"],
          ["contextlib", "https://docs.python.org/3/library/contextlib.html", "Python documentation"],
        ],
      },
    ],
  });
})();
