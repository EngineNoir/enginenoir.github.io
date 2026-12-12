/*
 * part1.js: lessons 1–3 of "Python in depth": names and objects, collections, iterators.
 *
 * The format of a lesson (the same in every content file):
 *   {
 *     id, part (see parts.js), title, summary (home page), intro, goals: [...],
 *     ideas: [...]      extra exercises without tests, suggested on the feedback page
 *     blocks: [...]
 *   }
 * Blocks ("id" must be unique within the lesson; questions are remembered by "<lesson>/<id>"):
 *   { t: "h", id, text }                                  a section; every lesson has id "practice"
 *   { t: "p", text } · { t: "h3", text } · { t: "list" | "olist", items }
 *   { t: "note", kind: "tip" | "warn" | "deeper" | "notebook", title?, text }
 *   { t: "table", head, rows }
 *   { t: "code", id, title?, code, after?, run: false?, output?, varies? }
 *        an example; its output is recorded by tools/pydeep-record.js (run: false: show none;
 *        output: a fixed output for programs whose output differs per run, with "varies" as label)
 *   { t: "predict", id, code, options?, explain, tag? }
 *        options: possible outputs (exactly one must be what Python prints; the tool checks this);
 *        without options the student types the output
 *   { t: "quiz", id, questions: [{ q, code?, options, answer (index), explain, why?: {index: text}, tag? }] }
 *   { t: "bug", id, task?, code, line (1-based, or a list), explain, fixed?, tag? }
 *   { t: "order", id, task, code (the right order), also?: [other right orders], explain?, tag? }
 *   { t: "exercise", id, title, task, starter?, tests, hints, solution, ideas? }
 *        tests: a test cell that prints "All tests passed." as its last line when every check passed;
 *        the tool runs the model solution with it and fails when it doesn't
 *   { t: "links", items: [[label, https-url, note]] }
 * Text uses `code`, **bold**, *italic* and [label](url). Code is written with String.raw (C`…`),
 * so a backslash in Python code is written once.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = String.raw;

  /* ================================================================ 1. names and objects */
  Course.lessons.push({
    id: "objects",
    part: "data",
    title: "Names, objects and mutability",
    summary: "What `=` really does, `is` versus `==`, copies, and the mutable default trap.",
    intro: "In Python a variable is not a box that holds a value: it is a **name** attached to an **object** [@pyexecmodel]. Once you see it that way, many surprising bugs suddenly make sense.",
    goals: [
      "explain what assignment does with names and objects",
      "tell `is` and `==` apart, and know when to use each",
      "predict what happens when a mutable object has two names",
      "choose between a shallow and a deep copy",
      "avoid the mutable default argument trap",
    ],
    ideas: [
      "Write `deep_equal_but_separate(a, b)` that returns `True` when two nested lists have the same values but share **no** inner list. Test it on a list and its `copy.copy` and `copy.deepcopy`.",
      "Write a function that takes a list and returns a version with duplicates removed, **without** changing the list it was given. Show with `is` and `==` that the original is untouched.",
      "Make a small *undo* for a list of strings: before each change, store a copy of the list in a history list. Which kind of copy do you need, and why?",
    ],
    blocks: [
      { t: "h", id: "names", text: "Names point to objects" },
      { t: "p", text: "`a = [1, 2, 3]` does two things: Python makes a list object, and attaches the name `a` to it. `b = a` makes **no** new list: it attaches a second name to the same object [@pyexecmodel]." },
      {
        t: "code",
        id: "ex-alias",
        title: "Two names, one list",
        code: C`a = [1, 2, 3]
b = a
b.append(4)
print(a)
print(b)
print(a is b)`,
        after: "`b.append(4)` changes the one list both names point to, so `a` shows the change too. `a is b` is `True`: it is the same object.",
      },
      { t: "p", text: "Every object has an **identity** (`id(x)`, a number that stays the same while the object exists), a **type** and a **value** [@pydatamodel]. Names are just labels in a namespace; one object can have many names, or be an item in several lists at once." },
      {
        t: "predict",
        id: "pr-alias",
        code: C`scores = [7, 8]
backup = scores
scores += [9]
print(backup)`,
        tag: "alias",
        explain: "`backup` is a second name for the same list. For lists, `+=` changes the list *in place* (it calls `extend`), so `backup` sees `[7, 8, 9]`.",
      },
      { t: "h", id: "identity", text: "`is` versus `==`" },
      { t: "p", text: "`==` compares **values** (it calls `__eq__`), `is` compares **identity**: are these two names on the very same object?" },
      {
        t: "code",
        id: "ex-is",
        code: C`a = [1, 2]
b = [1, 2]
print(a == b, a is b)

result = None
if result is None:
    print("no result yet")`,
        after: "Two separate lists with equal values: equal, but not the same object. `None` exists only once, so `is None` is the right test (and faster than `== None`).",
      },
      {
        t: "note",
        kind: "warn",
        text: "Don't use `is` to compare numbers or strings. CPython keeps one copy of small integers and some strings, so `x is 5` sometimes happens to work, and then fails for other values [@pyexpr]. Python 3.8+ even warns: *SyntaxWarning: \"is\" with a literal*.",
      },
      { t: "h", id: "mutable", text: "Mutable and immutable" },
      {
        t: "table",
        head: ["Immutable (can't change)", "Mutable (can change)"],
        rows: [
          ["`int`, `float`, `bool`, `str`, `bytes`, `tuple`, `frozenset`, `None`", "`list`, `dict`, `set`, `bytearray`, most objects of your own classes"],
        ],
      },
      { t: "p", text: "An operation on an immutable object always makes a **new** object. `s = s + '!'` and `s += '!'` attach `s` to a new string; the old string is unchanged, and other names still point to it." },
      {
        t: "code",
        id: "ex-immutable",
        code: C`s = "hi"
t = s
s += "!"
print(s, t)

pair = ([1, 2], "x")
pair[0].append(3)     # the list inside the tuple can change
print(pair)
pair[0] = [9]         # but the tuple itself can't`,
        after: "A tuple can't change *which* objects it holds, but a mutable object inside it can still change.",
      },
      {
        t: "predict",
        id: "pr-func",
        code: C`def add_item(items):
    items.append("new")
    items = ["replaced"]

shopping = ["milk"]
add_item(shopping)
print(shopping)`,
        options: ["['milk']", "['milk', 'new']", "['replaced']", "['replaced', 'new']"],
        tag: "alias",
        explain: "Inside the function, `items` is a second name for the same list, so `append` changes it. `items = [...]` only moves the local name to a new list; `shopping` still points to the old one, which now holds `'milk', 'new'`.",
      },
      { t: "h", id: "copies", text: "Shallow and deep copies" },
      { t: "p", text: "`list(x)`, `x[:]`, `x.copy()` and `copy.copy(x)` make a **shallow copy**: a new outer list whose items are the *same* objects as in the original. For nested data that is often not enough: `copy.deepcopy(x)` copies everything inside too." },
      {
        t: "code",
        id: "ex-copy",
        code: C`import copy

grid = [[1, 2], [3, 4]]
shallow = grid.copy()
deep = copy.deepcopy(grid)

grid[0].append(99)
print(shallow)
print(deep)
print(shallow[0] is grid[0], deep[0] is grid[0])`,
      },
      {
        t: "bug",
        id: "bug-grid",
        task: "This should make a 3 × 3 board of dots and put an `X` in the top-left corner. Instead, a whole column gets an `X`. Which line is the cause?",
        code: C`def make_board(size):
    row = ["."] * size
    return [row] * size

board = make_board(3)
board[0][0] = "X"
for row in board:
    print(" ".join(row))`,
        line: 3,
        tag: "alias",
        explain: "`[row] * size` makes a list with the **same** row object three times. Changing one row changes all of them. Make a new list for every row, for example with a comprehension.",
        fixed: C`def make_board(size):
    return [["."] * size for _ in range(size)]`,
      },
      { t: "h", id: "defaults", text: "The mutable default trap" },
      { t: "p", text: "Default values are made **once**, when the `def` statement runs, and stored on the function. A list or dict as default value is therefore shared by every call that doesn't pass its own." },
      {
        t: "code",
        id: "ex-default",
        code: C`def log(message, history=[]):
    history.append(message)
    return history

print(log("start"))
print(log("stop"))      # the same list as in the first call!

def log_fixed(message, history=None):
    if history is None:
        history = []    # a new list on every call
    history.append(message)
    return history

print(log_fixed("start"))
print(log_fixed("stop"))`,
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "After `a = [1, 2]` and `b = a[:]`, which is true?",
            options: ["`a == b` and `a is b`", "`a == b` but not `a is b`", "`a is b` but not `a == b`", "neither"],
            answer: 1,
            tag: "shallow-copy",
            explain: "Slicing makes a new list with the same values: equal, but a different object.",
          },
          {
            q: "Which of these can change after it was made?",
            options: ["a string", "a tuple", "a `frozenset`", "a `bytearray`"],
            answer: 3,
            tag: "immutable",
            explain: "`bytearray` is the mutable version of `bytes`. The others are immutable.",
          },
          {
            q: "Why is `def f(items=[])` a problem?",
            options: [
              "a default value can't be a list",
              "the same list is used by every call that doesn't pass `items`",
              "the list is emptied after every call",
              "it makes the function slower",
            ],
            answer: 1,
            tag: "mutable-default",
            explain: "The default list is made once, when the `def` runs, and then reused. Use `None` as default and make the list inside the function.",
          },
          {
            q: "What is the right way to test whether `x` has no value yet?",
            options: ["`if x == None:`", "`if x is None:`", "`if x = None:`", "`if not x:`"],
            answer: 1,
            tag: "is-eq",
            explain: "`None` is a single object, so test its identity. `if not x` is also true for `0`, `''` and `[]`, which may be real values.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "merge",
        title: "Merge settings without side effects",
        task: [
          "Write `merge_settings(defaults, overrides)` that returns a **new** dict with all keys of `defaults`, replaced or added by those in `overrides`.",
          "Values that are dicts in both are merged one level deep: `{'colors': {'bg': 'black', 'fg': 'white'}}` merged with `{'colors': {'fg': 'green'}}` gives `{'colors': {'bg': 'black', 'fg': 'green'}}`. Neither argument may change, also not the inner dicts.",
        ],
        starter: C`def merge_settings(defaults, overrides):
    ...`,
        tests: C`defaults = {"size": 12, "colors": {"bg": "black", "fg": "white"}}
overrides = {"colors": {"fg": "green"}, "bold": True}
merged = merge_settings(defaults, overrides)
assert merged == {"size": 12, "colors": {"bg": "black", "fg": "green"}, "bold": True}, merged
assert defaults == {"size": 12, "colors": {"bg": "black", "fg": "white"}}, "defaults changed"
assert overrides == {"colors": {"fg": "green"}, "bold": True}, "overrides changed"
merged["colors"]["bg"] = "red"
assert defaults["colors"]["bg"] == "black", "merged shares an inner dict with defaults"
print("All tests passed.")`,
        hints: [
          "Start with a copy of `defaults`. Which kind of copy keeps the inner dicts separate?",
          "Loop over `overrides.items()`. If both values are dicts, make a new dict: `{**old, **new}` merges two dicts into a new one.",
        ],
        solution: C`import copy

def merge_settings(defaults, overrides):
    result = copy.deepcopy(defaults)
    for key, value in overrides.items():
        if isinstance(value, dict) and isinstance(result.get(key), dict):
            result[key] = {**result[key], **copy.deepcopy(value)}
        else:
            result[key] = copy.deepcopy(value)
    return result`,
        ideas: ["Make the merge work at every depth with recursion.", "Add an argument `inplace=False`; with `True`, change `defaults` itself and return it."],
      },
      {
        t: "exercise",
        id: "history",
        title: "A function with memory, done right",
        task: "This function should collect the words it is given, but every call without a list keeps the words of earlier calls. Fix it so that each call without `seen` starts with a new list, while passing a list still adds to that list.",
        starter: C`def collect(word, seen=[]):
    seen.append(word.lower())
    return seen`,
        tests: C`assert collect("Hi") == ["hi"]
assert collect("There") == ["there"], "the default list is shared between calls"
mine = ["a"]
assert collect("B", mine) is mine and mine == ["a", "b"]
print("All tests passed.")`,
        hints: ["Use `None` as the default value, and test for it with `is None` inside the function."],
        solution: C`def collect(word, seen=None):
    if seen is None:
        seen = []
    seen.append(word.lower())
    return seen`,
      },
      {
        t: "links",
        items: [
          ["Data model: objects, values and types", "https://docs.python.org/3/reference/datamodel.html#objects-values-and-types", "Python documentation"],
          ["copy: shallow and deep copy operations", "https://docs.python.org/3/library/copy.html", "Python documentation"],
          ["Facts and myths about Python names and values", "https://nedbatchelder.com/text/names.html", "Ned Batchelder"],
        ],
      },
    ],
  });

  /* ================================================================ 2. collections and unpacking */
  Course.lessons.push({
    id: "collections",
    part: "data",
    title: "Collections and unpacking",
    summary: "Unpacking, slicing, dict and set comprehensions, and the `collections` module.",
    intro: "Python code reads well when you use the right collection and let the language do the bookkeeping: unpacking instead of indexes, comprehensions instead of loops that fill a list, a `Counter` instead of a counting dict.",
    goals: [
      "unpack sequences, also with a starred name",
      "use slices with steps and negative indexes",
      "write dict and set comprehensions",
      "pick `Counter`, `defaultdict`, `deque` or `namedtuple` for a job",
      "use the walrus operator `:=` where it makes code clearer",
    ],
    ideas: [
      "Read a text and print the 5 most common words with `Counter.most_common`, ignoring case and punctuation.",
      "Group a list of names by their first letter with a `defaultdict(list)`, then print the groups sorted.",
      "Keep the last 5 commands a user typed with a `deque(maxlen=5)` and print them after every input.",
      "Write `invert(d)` that turns `{'a': 1, 'b': 1, 'c': 2}` into `{1: ['a', 'b'], 2: ['c']}`.",
    ],
    blocks: [
      { t: "h", id: "unpacking", text: "Unpacking" },
      { t: "p", text: "Any iterable can be **unpacked** into names, as long as the number of names fits. A name with a `*` collects whatever is left, as a list." },
      {
        t: "code",
        id: "ex-unpack",
        code: C`point = (3, 4)
x, y = point
print(x, y)

x, y = y, x            # swap without a temporary variable
print(x, y)

first, *middle, last = [1, 2, 3, 4, 5]
print(first, middle, last)

for name, (score, rank) in [("ada", (91, 1)), ("bob", (78, 2))]:
    print(f"{rank}. {name}: {score}")`,
      },
      {
        t: "predict",
        id: "pr-star",
        code: C`head, *tail = "ab"
print(head, tail)
a, *b, c = (1, 2)
print(a, b, c)`,
        tag: "star-unpack",
        explain: "A starred name always gets a **list**: `['b']` from the string, and an empty list `[]` when nothing is left over.",
      },
      { t: "p", text: "`*` and `**` also spread values out: `[*a, *b]` joins iterables into a list, `{**d1, **d2}` merges dicts (later keys win), and `print(*items)` passes the items as separate arguments." },
      { t: "h", id: "slicing", text: "Slicing" },
      {
        t: "code",
        id: "ex-slice",
        code: C`letters = "abcdefgh"
print(letters[2:5], letters[:3], letters[-3:])
print(letters[::2], letters[1::2])
print(letters[::-1])

middle = slice(2, 6)    # a slice can be stored and reused
print(letters[middle])

nums = [0, 1, 2, 3, 4, 5]
nums[1:3] = ["a", "b", "c"]   # slice assignment can change the length
print(nums)`,
        after: "`start:stop:step`, where `stop` is not included. A negative step walks backwards; `[::-1]` is the reversed copy.",
      },
      {
        t: "predict",
        id: "pr-slice",
        code: C`n = list(range(10))
print(n[-4:-1], n[8:2:-2])`,
        explain: "`-4:-1` is index 6 up to (not including) 9. `8:2:-2` starts at 8 and walks back by 2 while staying above 2: 8, 6, 4.",
      },
      { t: "h", id: "comprehensions", text: "Dict and set comprehensions" },
      {
        t: "code",
        id: "ex-comp",
        code: C`words = ["apple", "bob", "kayak", "tree", "bob"]

lengths = {w: len(w) for w in words}
print(lengths)

palindromes = {w for w in words if w == w[::-1]}
print(sorted(palindromes))

matrix = [[1, 2, 3], [4, 5, 6]]
flat = [x for row in matrix for x in row]          # loops in the same order as nested for loops
print(flat)
transposed = [[row[i] for row in matrix] for i in range(3)]
print(transposed)`,
      },
      { t: "h", id: "dicts", text: "Dictionaries, more than you think" },
      {
        t: "code",
        id: "ex-dict",
        code: C`stock = {"apples": 3}
print(stock.get("pears", 0))         # no KeyError: a default
stock.setdefault("pears", 0)         # add only if missing
stock["apples"] += 2

stock["kiwis"] = 4
del stock["pears"]
stock["pears"] = 1                   # added again: now at the end
print(stock)
print(list(stock), list(stock.values()))

merged = stock | {"apples": 0}       # Python 3.9+: a new merged dict
print(merged)`,
        after: "Dicts keep the order in which keys were first added. Changing a value keeps its place; deleting a key and adding it again moves it to the end.",
      },
      {
        t: "predict",
        id: "pr-dict",
        code: C`d = {"b": 1, "a": 2}
d["c"] = 3
d["b"] = 10
d.pop("a")
d["a"] = 4
print(d)`,
        tag: "dict-order",
        options: ["{'a': 4, 'b': 10, 'c': 3}", "{'b': 10, 'c': 3, 'a': 4}", "{'b': 10, 'a': 4, 'c': 3}", "{'c': 3, 'b': 10, 'a': 4}"],
        explain: "Changing `b` keeps it in front. `a` was removed and added again, so it comes last.",
      },
      { t: "h", id: "module", text: "The collections module" },
      {
        t: "code",
        id: "ex-collections",
        code: C`from collections import Counter, defaultdict, deque, namedtuple

votes = Counter("abacabad")
print(votes.most_common(2))

by_length = defaultdict(list)        # a missing key gets a new empty list
for word in ["hi", "yo", "hey", "hello"]:
    by_length[len(word)].append(word)
print(dict(by_length))

recent = deque(maxlen=3)             # fast at both ends; drops the oldest when full
for page in ["home", "news", "about", "contact"]:
    recent.append(page)
print(recent)

Point = namedtuple("Point", "x y")
p = Point(2, 5)
print(p.x + p.y, p)`,
      },
      {
        t: "note",
        kind: "deeper",
        title: "The walrus operator",
        text: [
          "`:=` assigns **and** gives the value, so you can use it inside a condition. It shines in loops that read until something runs out:",
          "`while (line := file.readline()):` reads a line, stores it in `line`, and stops at the empty string at the end. In a comprehension: `[y for x in data if (y := clean(x))]` calls `clean` only once per item. Don't use it just to save a line: plain assignments are easier to read.",
        ],
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "What is `middle` after `first, *middle, last = [1, 2]`?",
            options: ["`None`", "`[]`", "`()`", "an error"],
            answer: 1,
            tag: "star-unpack",
            explain: "There is nothing left between first and last, and a starred name always gets a list: the empty list.",
          },
          {
            q: "You count how often each word appears. Which is the best fit?",
            options: ["a `list` of tuples", "a `deque`", "a `Counter`", "a `namedtuple`"],
            answer: 2,
            explain: "`Counter` is a dict made for counting: missing keys count as 0, and `most_common` sorts for you.",
          },
          {
            q: "What does `{**a, **b}` do when both dicts have the key `'x'`?",
            options: ["raises a `KeyError`", "keeps the value of `a`", "keeps the value of `b`", "makes a list of both values"],
            answer: 2,
            explain: "Later keys overwrite earlier ones, so `b` wins. `a | b` does the same.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "wordstats",
        title: "Word statistics",
        task: "Write `word_stats(text)` that returns a dict with three keys: `'count'` (the number of words), `'unique'` (the number of different words, ignoring case) and `'top'` (a list of the 2 most common lowercase words, the most common first; for a tie, the word that appeared first). Words are separated by spaces.",
        tests: C`stats = word_stats("the cat and the hat and THE bat")
assert stats["count"] == 8, stats
assert stats["unique"] == 5, stats
assert stats["top"] == ["the", "and"], stats
assert word_stats("one")["top"] == ["one"]
print("All tests passed.")`,
        hints: ["`text.lower().split()` gives the words.", "`Counter(words).most_common(2)` gives pairs `(word, count)`; ties keep the order in which words were first seen."],
        solution: C`from collections import Counter

def word_stats(text):
    words = text.lower().split()
    counts = Counter(words)
    return {
        "count": len(words),
        "unique": len(counts),
        "top": [word for word, n in counts.most_common(2)],
    }`,
      },
      {
        t: "exercise",
        id: "group",
        title: "Group by a key",
        task: [
          "Write `group_by(items, key)` that returns a dict that maps `key(item)` to a list of the items with that key, in their original order.",
          "`group_by(['apple', 'avocado', 'banana'], lambda w: w[0])` gives `{'a': ['apple', 'avocado'], 'b': ['banana']}`. Return a normal `dict`.",
        ],
        tests: C`assert group_by(["apple", "avocado", "banana"], lambda w: w[0]) == {"a": ["apple", "avocado"], "b": ["banana"]}
assert group_by([1, 2, 3, 4, 5], lambda n: n % 2 == 0) == {False: [1, 3, 5], True: [2, 4]}
assert group_by([], len) == {}
assert type(group_by([1], str)) is dict
print("All tests passed.")`,
        hints: ["A `defaultdict(list)` lets you write `groups[k].append(item)` without checking whether `k` is there.", "Turn it into a normal dict with `dict(groups)` at the end."],
        solution: C`from collections import defaultdict

def group_by(items, key):
    groups = defaultdict(list)
    for item in items:
        groups[key(item)].append(item)
    return dict(groups)`,
      },
      {
        t: "links",
        items: [
          ["collections: container datatypes", "https://docs.python.org/3/library/collections.html", "Python documentation"],
          ["Unpacking (PEP 3132 and PEP 448)", "https://peps.python.org/pep-0448/", "Python Enhancement Proposal"],
        ],
      },
    ],
  });

  /* ================================================================ 3. iterators */
  Course.lessons.push({
    id: "iterators",
    part: "iter",
    title: "Iterables and iterators",
    summary: "What a `for` loop really does: `iter()`, `next()` and `StopIteration`.",
    intro: "A `for` loop works on lists, strings, dicts, files, `range`, `zip` and your own objects. They all follow one small protocol: **iterables** hand out **iterators**, and iterators give one value at a time [@pystdtypes; @pyglossary].",
    goals: [
      "explain the difference between an iterable and an iterator",
      "write out what a `for` loop does with `iter()` and `next()`",
      "predict when an iterator is used up",
      "write a class that can be iterated over",
    ],
    ideas: [
      "Write a class `Countdown(n)` that can be looped over **more than once** (an iterable that makes a new iterator each time).",
      "Write `chunks(iterable, size)` that gives lists of `size` items, using only `iter()` and `next()` (no slicing), so it also works on files and generators.",
      "Use `iter(callable, sentinel)` to read numbers with `input()` until the user types `stop`.",
    ],
    blocks: [
      { t: "h", id: "protocol", text: "The iterator protocol" },
      {
        t: "list",
        items: [
          "An **iterable** is an object you can ask for an iterator: `iter(x)` works (it calls `x.__iter__()`). Lists, tuples, strings, dicts, sets, files and `range` are iterable.",
          "An **iterator** is an object that gives the next value with `next(it)` (which calls `it.__next__()`), and raises `StopIteration` when there are no more [@pystdtypes]. An iterator is also iterable: `iter(it)` returns `it` itself.",
        ],
      },
      {
        t: "code",
        id: "ex-next",
        code: C`colors = ["red", "green"]
it = iter(colors)
print(next(it))
print(next(it))
print(next(it, "done"))   # a default instead of StopIteration
print(next(it))`,
        after: "Without a default, `next()` on an exhausted iterator raises `StopIteration`.",
      },
      { t: "p", text: "That is all a `for` loop does. This loop and the `while` version below behave the same:" },
      {
        t: "code",
        id: "ex-for",
        code: C`for color in ["red", "green"]:
    print(color)

it = iter(["red", "green"])
while True:
    try:
        color = next(it)
    except StopIteration:
        break
    print(color)`,
      },
      {
        t: "predict",
        id: "pr-list-next",
        code: C`numbers = [1, 2, 3]
print(next(numbers))`,
        options: ["1", "[1, 2, 3]", "TypeError: 'list' object is not an iterator", "StopIteration"],
        tag: "iterable-iterator",
        explain: "A list is iterable, not an iterator: it has no `__next__`. `next(iter(numbers))` would give `1`.",
      },
      { t: "h", id: "exhausted", text: "Iterators get used up" },
      { t: "p", text: "A list makes a **new** iterator for every loop, so you can loop over it as often as you like. An iterator remembers where it is, and once it is at the end, it stays there. Generators, `map`, `filter`, `zip`, `enumerate`, `reversed` and open files are all iterators." },
      {
        t: "code",
        id: "ex-exhaust",
        code: C`squares = map(lambda n: n * n, [1, 2, 3])
print(list(squares))
print(list(squares))     # already used up

pairs = zip("ab", [1, 2])
print(dict(pairs), dict(pairs))`,
      },
      {
        t: "predict",
        id: "pr-in",
        code: C`evens = (n for n in range(10) if n % 2 == 0)
print(4 in evens)
print(list(evens))`,
        tag: "exhausted",
        explain: "`in` takes values from the iterator until it finds 4: 0, 2 and 4 are used. The list gets only what is left: `[6, 8]`.",
      },
      {
        t: "bug",
        id: "bug-twice",
        task: "This should print the largest and the smallest temperature, but it crashes on the second line with `ValueError: min() iterable argument is empty`. Which line causes it?",
        code: C`readings = ["21.5", "19.0", "23.25"]
temps = map(float, readings)
print("max:", max(temps))
print("min:", min(temps))`,
        line: 2,
        tag: "exhausted",
        explain: "`map` returns an iterator. `max` uses it up, so `min` gets nothing. Make a list once: `temps = list(map(float, readings))` (or `[float(r) for r in readings]`).",
        fixed: C`temps = [float(r) for r in readings]`,
      },
      { t: "h", id: "own", text: "Making your own iterable" },
      { t: "p", text: "Give a class `__iter__` and it works in `for`, `list()`, `in`, `sum()`, unpacking and everything else. The cleanest design: the iterable's `__iter__` returns a **new** iterator every time, so it can be looped over again (like a list)." },
      {
        t: "code",
        id: "ex-class",
        code: C`class Countdown:
    """Iterable: every loop gets its own iterator."""
    def __init__(self, start):
        self.start = start

    def __iter__(self):
        return CountdownIterator(self.start)


class CountdownIterator:
    def __init__(self, current):
        self.current = current

    def __iter__(self):
        return self

    def __next__(self):
        if self.current <= 0:
            raise StopIteration
        self.current -= 1
        return self.current + 1


c = Countdown(3)
print(list(c), list(c))
print(sum(c), 2 in c)`,
        after: "In the next lesson you'll see that a generator function writes the whole iterator class for you: `__iter__` can simply be a generator.",
      },
      {
        t: "note",
        kind: "deeper",
        title: "iter() with a sentinel",
        text: "`iter(func, sentinel)` calls `func()` again and again and stops when it returns `sentinel` [@pyfunctions]. For example `for block in iter(lambda: f.read(1024), b''):` reads a binary file in blocks of 1024 bytes until the end.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Which of these is an iterator (not only iterable)?",
            options: ["`[1, 2, 3]`", "`range(3)`", "`'abc'`", "`enumerate('abc')`"],
            answer: 3,
            tag: "iterable-iterator",
            explain: "`enumerate` returns an iterator. A list, a range and a string are iterables: each `iter()` call gives a new iterator.",
          },
          {
            q: "What must `__next__` do when there are no values left?",
            options: ["return `None`", "return `False`", "raise `StopIteration`", "start again at the first value"],
            answer: 2,
            explain: "`StopIteration` is the signal a `for` loop catches to end the loop.",
          },
          {
            q: "`it = iter([1, 2, 3])`; `for x in it: break`. What is `list(it)` now?",
            options: ["`[1, 2, 3]`", "`[2, 3]`", "`[3]`", "`[]`"],
            answer: 1,
            tag: "exhausted",
            explain: "The loop took `1` from the iterator before `break`. The iterator remembers that, so `[2, 3]` is left.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "cycle",
        title: "A class that repeats",
        task: "Write a class `Repeat(items, times)` that is iterable and gives the items of the list `items` again and again, `times` rounds in total. `list(Repeat(['a', 'b'], 2))` gives `['a', 'b', 'a', 'b']`. Looping over the same `Repeat` object twice must give the same values twice. Don't build the whole list in memory: give one value at a time.",
        starter: C`class Repeat:
    def __init__(self, items, times):
        ...

    def __iter__(self):
        ...`,
        tests: C`r = Repeat(["a", "b"], 2)
assert list(r) == ["a", "b", "a", "b"]
assert list(r) == ["a", "b", "a", "b"], "the second loop gives something else"
assert list(Repeat([1], 0)) == []
it = iter(Repeat([1, 2], 1))
assert next(it) == 1 and next(it) == 2
try:
    next(it)
    raise AssertionError("no StopIteration at the end")
except StopIteration:
    pass
print("All tests passed.")`,
        hints: [
          "`__iter__` must return a new iterator every time. You can write a second class with `__next__`, keeping a round number and a position.",
          "Shorter: make `__iter__` a generator with two nested loops and `yield` (lesson 4).",
        ],
        solution: C`class RepeatIterator:
    def __init__(self, items, times):
        self.items = items
        self.times = times
        self.round = 0
        self.index = 0

    def __iter__(self):
        return self

    def __next__(self):
        if not self.items or self.round >= self.times:
            raise StopIteration
        value = self.items[self.index]
        self.index += 1
        if self.index == len(self.items):
            self.index = 0
            self.round += 1
        return value


class Repeat:
    def __init__(self, items, times):
        self.items = items
        self.times = times

    def __iter__(self):
        return RepeatIterator(self.items, self.times)`,
      },
      {
        t: "exercise",
        id: "pairwise",
        title: "Neighbours",
        task: "Write `neighbours(iterable)` that returns a list of pairs of neighbouring values: `neighbours([1, 2, 3])` gives `[(1, 2), (2, 3)]`. It must also work on an iterator that can only be read once (such as a generator), so don't use indexes or `len`.",
        tests: C`assert neighbours([1, 2, 3]) == [(1, 2), (2, 3)]
assert neighbours(x for x in "abc") == [("a", "b"), ("b", "c")]
assert neighbours([1]) == []
assert neighbours([]) == []
print("All tests passed.")`,
        hints: ["Get an iterator with `iter()`, take the first value with `next(it, None)`, then loop over the rest of the iterator.", "Or: `zip(a, b)` with two iterators, where `b` is one step ahead (look at `itertools.tee`)."],
        solution: C`def neighbours(iterable):
    it = iter(iterable)
    pairs = []
    try:
        previous = next(it)
    except StopIteration:
        return pairs
    for current in it:
        pairs.append((previous, current))
        previous = current
    return pairs`,
        ideas: ["`itertools.pairwise` (Python 3.10+) does this already: compare your output with it."],
      },
      {
        t: "links",
        items: [
          ["Iterator types", "https://docs.python.org/3/library/stdtypes.html#iterator-types", "Python documentation"],
          ["Glossary: iterable and iterator", "https://docs.python.org/3/glossary.html#term-iterator", "Python documentation"],
        ],
      },
    ],
  });
})();
