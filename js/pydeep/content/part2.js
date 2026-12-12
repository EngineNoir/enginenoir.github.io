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
    summary: "`yield`, lazy values, generator expressions, pipelines and `yield from`.",
    intro: "A **generator function** is the easiest way to make an iterator: write a normal function, and use `yield` where you want to hand out a value [@pep255]. Python remembers where the function was, and continues there when the next value is asked for.",
    goals: [
      "write a generator function with `yield`",
      "explain when the body of a generator runs (lazy evaluation)",
      "use generator expressions instead of lists when you only loop once",
      "chain generators into a pipeline that handles data one item at a time",
      "delegate to another generator with `yield from`",
    ],
    ideas: [
      "Write a generator `fibonacci()` that never ends, and print the first 15 numbers with `itertools.islice`.",
      "Write a pipeline of generators that reads a (big) log file line by line, keeps only lines with `ERROR`, and yields the time stamp of each one. Make a test file of 100 000 lines and check that memory stays low.",
      "Write `flatten(nested)` that yields all numbers from a list that can contain lists at any depth, using `yield from` and recursion.",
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
        after: "Calling `countdown(3)` printed nothing: it only made a generator object. The first `next` ran the body up to the first `yield`. `list` asked for the rest, and when the function ended, the generator raised `StopIteration` for us.",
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
        explain: "Calling `greet()` runs nothing, so `C` comes first. Then the loop runs the body bit by bit: `A`, then 1 is yielded and printed, then `B`, and 2.",
      },
      { t: "p", text: "A generator is an iterator, so it gets used up just like one (lesson 3). The big win: values are made **when they are needed**. A generator over a billion numbers takes no more memory than one over ten." },
      {
        t: "code",
        id: "ex-memory",
        code: C`import sys

squares_list = [n * n for n in range(1_000_000)]
squares_gen = (n * n for n in range(1_000_000))     # a generator expression: ( ) instead of [ ]
print(sys.getsizeof(squares_list) > 1_000_000, sys.getsizeof(squares_gen) < 1_000)
print(sum(n * n for n in range(1_000_000)))          # the brackets of the call are enough`,
      },
      { t: "h", id: "infinite", text: "Endless generators" },
      { t: "p", text: "Because nothing happens until a value is asked for, a generator can go on for ever. The code that uses it decides when to stop." },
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
      { t: "h", id: "pipelines", text: "Pipelines" },
      { t: "p", text: "Generators that take an iterable and yield something else can be chained like the pipes of a shell. Each item travels through the whole chain before the next one is read, so even a huge file is handled one line at a time." },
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
        task: "Put the lines in order: a generator that yields the even numbers below `limit`, and a loop that prints those below 7.",
        code: C`def evens(limit):
    n = 0
    while n < limit:
        yield n
        n += 2
for number in evens(7):
    print(number)`,
        explain: "`n` must start at 0 before the loop, `yield n` comes before `n += 2` so that 0 is the first value, and the `for` loop is outside the function.",
      },
      { t: "h", id: "yieldfrom", text: "yield from and return" },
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
        after: "`yield from it` is short for `for x in it: yield x` (and it also passes on `send` and `throw`).",
      },
      {
        t: "note",
        kind: "deeper",
        title: "Generators that receive values",
        text: [
          "`value = yield x` both hands out `x` and receives a value: `gen.send(v)` resumes the generator and makes `v` the result of that `yield` [@pep342]. A `return value` in a generator ends it; the value travels in the `StopIteration`, and `result = yield from gen` receives it.",
          "This is how coroutines worked before `async`/`await` (lesson 15). You rarely need `send` in everyday code, but it explains why `async` code feels similar.",
        ],
      },
      {
        t: "bug",
        id: "bug-return",
        task: "`read_numbers` should yield every number in the list of strings, skipping words. It yields only the first number. Which line is wrong?",
        code: C`def read_numbers(words):
    for word in words:
        if word.isdigit():
            return int(word)

print(list(read_numbers(["3", "x", "7"])))`,
        line: 4,
        explain: "There is no `yield` in the function, so it isn't a generator: it returns the first number, and `list(3)` fails. With `yield int(word)` it gives `[3, 7]`.",
        fixed: C`            yield int(word)`,
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "What does calling a generator function return?",
            options: ["the first yielded value", "a list of all yielded values", "a generator object, without running the body", "`None`"],
            answer: 2,
            tag: "lazy",
            explain: "The body starts running at the first `next()` (or the first loop round).",
          },
          {
            q: "Which is the best choice to add up the squares of the numbers in a huge file?",
            options: ["`sum([int(l) ** 2 for l in f])`", "`sum(int(l) ** 2 for l in f)`", "`sum(list(map(int, f)))`", "read the file with `f.readlines()` first"],
            answer: 1,
            explain: "A generator expression handles one line at a time; the list versions keep everything in memory first.",
          },
          {
            q: "`g = (x for x in range(3))`. What does `list(g) + list(g)` give?",
            options: ["`[0, 1, 2, 0, 1, 2]`", "`[0, 1, 2]`", "`[]`", "an error"],
            answer: 1,
            tag: "exhausted",
            explain: "The first `list` uses the generator up; the second gets nothing. `[0, 1, 2] + []` is `[0, 1, 2]`.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "running",
        title: "Running average",
        task: "Write a generator `running_average(numbers)` that yields, after each number, the average of all numbers so far. `list(running_average([2, 4, 9]))` gives `[2.0, 3.0, 5.0]`. It must work on an endless iterator too, so don't make a list of the input.",
        tests: C`assert list(running_average([2, 4, 9])) == [2.0, 3.0, 5.0]
assert list(running_average([])) == []
import itertools, types
assert isinstance(running_average([1]), types.GeneratorType), "use yield"
first = list(itertools.islice(running_average(itertools.count(1)), 4))
assert first == [1.0, 1.5, 2.0, 2.5], first
print("All tests passed.")`,
        hints: ["Keep a running `total` and `count` in the function.", "After updating them, `yield total / count`."],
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
        title: "Batches",
        task: "Write a generator `batched_lists(iterable, size)` that yields lists of at most `size` items: `list(batched_lists(range(7), 3))` gives `[[0, 1, 2], [3, 4, 5], [6]]`. It must read the input only as far as needed (it can be endless).",
        tests: C`assert list(batched_lists(range(7), 3)) == [[0, 1, 2], [3, 4, 5], [6]]
assert list(batched_lists([], 2)) == []
assert list(batched_lists("abcd", 2)) == [["a", "b"], ["c", "d"]]
import itertools
gen = batched_lists(itertools.count(), 2)
assert next(gen) == [0, 1] and next(gen) == [2, 3]
print("All tests passed.")`,
        hints: ["Collect items in a list; when it has `size` items, yield it and start a new list.", "Don't forget the last, shorter batch after the loop (only if it isn't empty)."],
        solution: C`def batched_lists(iterable, size):
    batch = []
    for item in iterable:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch`,
        ideas: ["Python 3.12 added `itertools.batched`, which yields tuples. Compare it with yours."],
      },
      {
        t: "links",
        items: [
          ["Generators (functional programming HOWTO)", "https://docs.python.org/3/howto/functional.html#generators", "Python documentation"],
          ["Generator Tricks for Systems Programmers", "https://www.dabeaz.com/generators/", "David Beazley"],
        ],
      },
    ],
  });

  /* ================================================================ 5. itertools */
  Course.lessons.push({
    id: "itertools",
    part: "iter",
    title: "itertools and functional tools",
    summary: "`map`, `filter`, `sorted` with a key, `zip`, and the toolbox of `itertools` and `functools`.",
    intro: "Python ships with a box of small, fast tools that work on any iterable. Knowing them saves you from writing loops that already exist, and they combine well with the generators of the last lesson.",
    goals: [
      "sort and pick with a `key` function",
      "use `zip`, `enumerate`, `any` and `all` fluently",
      "use `islice`, `chain`, `count`, `accumulate`, `product` and `combinations`",
      "group data with `groupby` (and know why you sort first)",
      "fold a sequence with `functools.reduce`",
    ],
    ideas: [
      "Print all ways to pick 3 toppings out of 6 with `combinations`, and the number of them.",
      "Read a list of (date, amount) pairs and print a running balance with `accumulate`.",
      "Group students by grade with `groupby` and print each grade with its students sorted by name.",
      "Find all pairs of numbers in a list that add up to a target, using `combinations`.",
    ],
    blocks: [
      { t: "h", id: "key", text: "Functions as arguments: key, map and filter" },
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
        after: "Sorting in Python is **stable**: items with the same key stay in the order they had. That is why sorting by a tuple key, or sorting twice, works.",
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
        explain: "Capital letters come before lowercase ones in Unicode, so `'Fig'` is first in a plain sort. With `reverse=True` the sort is still stable: `kiwi` and `date` (both 4 letters) keep their original order.",
      },
      { t: "h", id: "builtins", text: "zip, enumerate, any and all" },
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
      { t: "h", id: "tools", text: "The itertools toolbox" },
      {
        t: "table",
        head: ["Tool", "What it gives", "Example"],
        rows: [
          ["`count(start, step)`", "endless numbers", "`count(10, 5)` → 10, 15, 20, …"],
          ["`cycle(it)`", "the items again and again", "`cycle('ab')` → a, b, a, b, …"],
          ["`islice(it, stop)` / `(it, start, stop, step)`", "a slice of any iterator", "`islice(count(), 3)` → 0, 1, 2"],
          ["`chain(a, b, …)`", "one iterable after the other", "`chain('ab', [1])` → a, b, 1"],
          ["`accumulate(it, func)`", "running totals (or another function)", "`accumulate([1, 2, 3])` → 1, 3, 6"],
          ["`takewhile` / `dropwhile`", "items while a test holds / after it fails", "`takewhile(lambda x: x < 3, [1, 4, 2])` → 1"],
          ["`product(a, b)`", "every combination of one item of each", "`product('ab', [0, 1])` → (a,0), (a,1), (b,0), (b,1)"],
          ["`permutations(it, r)`", "every ordering of `r` items", "`permutations('abc', 2)` → ab, ac, ba, …"],
          ["`combinations(it, r)`", "every choice of `r` items, order doesn't matter", "`combinations('abc', 2)` → ab, ac, bc"],
          ["`groupby(it, key)`", "runs of neighbouring items with the same key", "see below"],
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
        explain: "`takewhile` stops for good at the first value that fails the test (6), even though 2 would pass. `dropwhile` skips values until the test first fails, then gives **everything** from there.",
      },
      { t: "h", id: "groupby", text: "groupby" },
      { t: "p", text: "`groupby` yields `(key, group)` pairs for each **run** of neighbouring items with the same key [@pyitertools]. It doesn't look ahead or collect: to get one group per key, sort by the same key first." },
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
        task: "This should count how many orders each customer placed, but `ada` is counted twice. Which line needs a change (or an extra line before it)?",
        code: C`from itertools import groupby
orders = [("ada", 12), ("bob", 5), ("ada", 7)]
for name, group in groupby(orders, key=lambda o: o[0]):
    print(name, len(list(group)))`,
        line: 3,
        tag: "groupby-sort",
        explain: "The orders of `ada` are not next to each other, so `groupby` makes two groups for her. Sort first: `groupby(sorted(orders), key=…)`. (For counting alone, `Counter(name for name, _ in orders)` is simpler.)",
        fixed: C`for name, group in groupby(sorted(orders), key=lambda o: o[0]):`,
      },
      { t: "h", id: "reduce", text: "functools.reduce and friends" },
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
        after: "`reduce(f, items, start)` keeps one running value: `f(f(f(start, a), b), c)`. If a built-in already does it (`sum`, `math.prod`, `max`, `str.join`), use that: it says what you mean.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "`groupby([1, 1, 2, 1])` gives how many groups?",
            options: ["2", "3", "4", "1"],
            answer: 1,
            tag: "groupby-sort",
            explain: "Runs: `1, 1`, then `2`, then `1` again: three groups.",
          },
          {
            q: "How many items does `product('abc', repeat=2)` give?",
            options: ["3", "6", "9", "8"],
            answer: 2,
            explain: "Every pair of one letter for each position: 3 × 3 = 9 (`aa`, `ab`, … `cc`).",
          },
          {
            q: "Which call sorts a list of dicts `people` by the key `'age'`, oldest first?",
            options: [
              "`sorted(people, 'age', reverse=True)`",
              "`sorted(people, key=lambda p: p['age'], reverse=True)`",
              "`people.sort(lambda p: -p['age'])`",
              "`sorted(people.age, reverse=True)`",
            ],
            answer: 1,
            explain: "`key` must be a function that gets one item and returns what to sort on. `sort` and `sorted` only take `key` and `reverse` as keyword arguments.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "rle",
        title: "Run-length encoding",
        task: "Write `encode(text)` that compresses runs of the same character: `encode('aaabccdddd')` gives `'a3bc2d4'` (a run of one character has no number). Then write `decode(code)` that turns it back: `decode('a3bc2d4')` gives `'aaabccdddd'`. You may assume the text has no digits.",
        tests: C`assert encode("aaabccdddd") == "a3bc2d4"
assert encode("") == ""
assert encode("abc") == "abc"
assert decode("a3bc2d4") == "aaabccdddd"
assert decode("x12") == "x" * 12
assert decode(encode("hello  world!!!")) == "hello  world!!!"
print("All tests passed.")`,
        hints: [
          "`groupby(text)` gives `(char, run)` pairs; `len(list(run))` is the length of the run.",
          "For `decode`, walk through the characters: collect digits into a number string, and when you meet a letter, write out the previous letter that many times.",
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
        title: "Leaderboard",
        task: "`results` is a list of `(name, points)` tuples, one per game; players appear several times. Write `leaderboard(results, n)` that returns the `n` best players as `(name, total)` tuples, the highest total first; for equal totals, alphabetically by name.",
        tests: C`games = [("bob", 3), ("ada", 5), ("cy", 4), ("bob", 4), ("ada", 2), ("dee", 7)]
assert leaderboard(games, 2) == [("ada", 7), ("bob", 7)], leaderboard(games, 2)
assert leaderboard(games, 10) == [("ada", 7), ("bob", 7), ("dee", 7), ("cy", 4)]
assert leaderboard([], 3) == []
print("All tests passed.")`,
        hints: ["Add up the points per name first (a `Counter` or `defaultdict(int)`).", "Sort the `(name, total)` items with `key=lambda item: (-item[1], item[0])` and slice the first `n`."],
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
          ["itertools: functions creating iterators", "https://docs.python.org/3/library/itertools.html", "Python documentation (see the recipes at the end)"],
          ["Sorting HOWTO", "https://docs.python.org/3/howto/sorting.html", "Python documentation"],
          ["functools", "https://docs.python.org/3/library/functools.html", "Python documentation"],
        ],
      },
    ],
  });

  /* ================================================================ 6. functions in depth */
  Course.lessons.push({
    id: "functions",
    part: "func",
    title: "Functions in depth",
    summary: "`*args`, `**kwargs`, keyword-only arguments, scope, closures and `nonlocal`.",
    intro: "Functions are objects like any other: you can pass them around, store them, and make them inside other functions. This lesson goes through all the ways of passing arguments, and how Python finds a name.",
    goals: [
      "use positional, keyword, default, `*args` and `**kwargs` parameters",
      "force arguments to be keyword-only or positional-only",
      "spread a list or dict into a call with `*` and `**`",
      "explain the LEGB rule and `UnboundLocalError`",
      "write closures, and avoid the late binding trap",
    ],
    ideas: [
      "Write `make_counter()` that returns a function; every call of that function returns the next number (1, 2, 3 …). Make two counters and show they are independent.",
      "Write `log(*messages, sep=' ', level='INFO')` that prints `[INFO] ` followed by the messages. Why must `sep` and `level` come after `*messages`?",
      "Write `call_with(func, args_dict)` that calls `func` with the keyword arguments in the dict, and ignores keys the function doesn't accept (use `inspect.signature`).",
    ],
    blocks: [
      { t: "h", id: "args", text: "All the ways to pass arguments" },
      {
        t: "code",
        id: "ex-args",
        code: C`def describe(name, *args, greeting="Hi", **kwargs):
    print(greeting, name)
    print("  args:", args)
    print("  kwargs:", kwargs)

describe("ada")
describe("ada", 1, 2, greeting="Hello", city="London", year=1843)`,
        after: "Extra positional arguments are collected in the **tuple** `args`, extra keyword arguments in the **dict** `kwargs`. The names `args` and `kwargs` are only a habit; the `*` and `**` do the work.",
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
        after: "Parameters before `/` can't be passed by name; those after `*` (or after `*args`) can **only** be passed by name. Keyword-only arguments make calls readable: `secure=True` says more than a bare `True`.",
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
        explain: "At a call, `*nums` spreads the list into 4 positional arguments: `a=1, b=2`, and `rest` collects `(3, 4)`; `**settings` passes `x=5`. In the second call `a=0`, `b=1`, `rest` is an empty tuple.",
      },
      { t: "h", id: "scope", text: "Scope: how Python finds a name" },
      { t: "p", text: "Python looks a name up in four places, in this order (**LEGB**): **L**ocal (the current function), **E**nclosing (functions around it), **G**lobal (the module), **B**uilt-in (`len`, `print` …) [@pyexecmodel]. The first place that has the name wins." },
      { t: "p", text: "Which scope a name belongs to is decided when the function is **compiled**: if a function assigns to a name anywhere in its body, that name is local in the whole function." },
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
        after: "`global` and `nonlocal` work, but they make code harder to follow. Returning a value, or keeping state in an object, is usually clearer.",
      },
      { t: "h", id: "closures", text: "Closures" },
      { t: "p", text: "An inner function that uses names of the function around it keeps those **variables** alive after the outer function has returned. Such a function is a **closure** [@pyexecmodel]." },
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
        explain: "The lambdas don't store the value of `i`: they look `i` up when they are **called**. By then the loop is done and `i` is 2, so every function gives 20. Fix: `lambda i=i: i * 10` stores the current value as a default.",
      },
      {
        t: "bug",
        id: "bug-buttons",
        task: "Each handler should print its own label, but all three print `Quit`. Which line should change?",
        code: C`handlers = {}
for label in ["Open", "Save", "Quit"]:
    handlers[label] = lambda: print("clicked", label)

handlers["Open"]()`,
        line: 3,
        tag: "late-binding",
        explain: "The lambda looks `label` up when it is called, after the loop. Bind the current value: `lambda label=label: …`, or use `functools.partial(print, 'clicked', label)`.",
        fixed: C`    handlers[label] = lambda label=label: print("clicked", label)`,
      },
      { t: "h", id: "objects", text: "Functions are objects" },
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
            q: "In `def f(*args, **kwargs)`, what type is `kwargs`?",
            options: ["a list", "a tuple", "a dict", "a set"],
            answer: 2,
            tag: "args-kwargs",
            explain: "Extra keyword arguments are collected in a dict that maps names to values. `args` is a tuple.",
          },
          {
            q: "Given `def g(a, *, b)`, which call works?",
            options: ["`g(1, 2)`", "`g(a=1, 2)`", "`g(1, b=2)`", "`g(1)`"],
            answer: 2,
            explain: "`b` comes after `*`, so it is keyword-only and has no default: it must be passed as `b=…`.",
          },
          {
            q: "A function reads `x` on its first line and does `x = 5` on its last line. A global `x` exists. What happens on the first line?",
            options: ["it reads the global `x`", "it reads `5`", "`UnboundLocalError`", "`NameError`"],
            answer: 2,
            tag: "local-scope",
            explain: "Because `x` is assigned somewhere in the function, it is local everywhere in it, and it has no value yet on the first line.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "counter",
        title: "A counter with a closure",
        task: "Write `make_counter(start=0, step=1)` that returns a function. Each call of that function returns the next number: the first call returns `start`, then `start + step`, and so on. Counters must be independent. Use a closure (no class, no global variable).",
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
        hints: ["Inside `make_counter`, keep the next value in a variable and define an inner function that returns it.", "The inner function changes the variable, so it needs `nonlocal`."],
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
        title: "A flexible formatter",
        task: [
          "Write `format_row(*values, sep=' | ', width=None)` that returns the values as strings joined with `sep`. When `width` is given, every value is padded on the right to that width (use `str.ljust`).",
          "`sep` and `width` must be keyword-only, and the function must accept any number of values: `format_row(1, 'ab', width=3)` gives `'1   | ab '`.",
        ],
        tests: C`assert format_row(1, "ab", 3.5) == "1 | ab | 3.5"
assert format_row(1, "ab", width=3) == "1   | ab "
assert format_row("x", "y", sep=",") == "x,y"
assert format_row() == ""
assert format_row(1, 2, 3) == "1 | 2 | 3", "sep and width must be keyword-only"
print("All tests passed.")`,
        hints: ["`*values` collects any number of positional arguments; parameters after it are keyword-only automatically."],
        solution: C`def format_row(*values, sep=" | ", width=None):
    texts = [str(v) for v in values]
    if width is not None:
        texts = [t.ljust(width) for t in texts]
    return sep.join(texts)`,
      },
      {
        t: "links",
        items: [
          ["Defining functions (the tutorial, all argument kinds)", "https://docs.python.org/3/tutorial/controlflow.html#more-on-defining-functions", "Python documentation"],
          ["Naming and binding (scopes)", "https://docs.python.org/3/reference/executionmodel.html#naming-and-binding", "Python documentation"],
        ],
      },
    ],
  });
})();
