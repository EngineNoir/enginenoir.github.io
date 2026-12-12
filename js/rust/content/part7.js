/*
 * part7.js: lessons 19–21 of "Rust in depth" (chapters 19–21 of the book): patterns and matching;
 * advanced features (unsafe, advanced traits and types, function pointers, macros); the final
 * project, a multithreaded web server. The block format is described at the top of part1.js.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = (strings, ...values) => String.raw(strings, ...values).replace(/\\`/g, "`"); // \` writes a backtick

  /* ================================================================ 19. patterns */
  Course.lessons.push({
    id: "patterns",
    part: "advanced",
    book: "19",
    title: "Patterns and matching",
    summary: "Every place patterns appear, refutable and irrefutable patterns, and the full pattern syntax.",
    intro: "You have used patterns since lesson 2: in `match`, `if let`, `let` and `for`. This lesson collects all the places they can appear and all the shapes they can take: literals, ranges, destructuring of structs, enums and tuples, ignoring parts, guards and `@` bindings.",
    goals: [
      "list where patterns are used: `match`, `if let`, `while let`, `let`, `let else`, `for`, function parameters",
      "tell refutable from irrefutable patterns, and where each is allowed",
      "destructure structs, enums, tuples, slices and references",
      "ignore values with `_`, `_name` and `..`",
      "add match guards and bind with `@`",
    ],
    ideas: [
      "Write a function that classifies a slice of numbers with slice patterns: `[]`, `[x]`, `[first, .., last]`, and `[x, rest @ ..]` for a recursive sum.",
      "Write a tiny command parser: match on `input.split_whitespace().collect::<Vec<_>>().as_slice()` with patterns like `[\"go\", dir]` and `[\"take\", item @ ..]`.",
      "Model JSON values as an enum and write `fn describe(v: &Json) -> String` that uses nested patterns, guards and `@` bindings.",
    ],
    blocks: [
      { t: "h", id: "places", text: "All the places patterns can be used" },
      { t: "code", id: "ex-places", title: "Patterns everywhere", code: C`fn print_coordinates(&(x, y): &(i32, i32)) {
    println!("Current location: ({x}, {y})");
}

fn main() {
    let (a, b, c) = (1, 2, 3);
    println!("{a} {b} {c}");

    let mut stack = vec![1, 2, 3];
    while let Some(top) = stack.pop() {
        print!("{top} ");
    }
    println!();

    for (index, value) in ['a', 'b'].iter().enumerate() {
        println!("{value} is at index {index}");
    }

    print_coordinates(&(3, 5));

    let favorite: Option<&str> = None;
    let is_tuesday = false;
    let age: Result<u8, _> = "34".parse();
    if let Some(color) = favorite {
        println!("Using your favorite color, {color}");
    } else if is_tuesday {
        println!("Tuesday is green day!");
    } else if let Ok(age) = age {
        println!("{}", if age > 30 { "Using purple" } else { "Using orange" });
    }
}`, after: "A `let`, a `for` and a function parameter take an **irrefutable** pattern: one that always matches. `if let`, `while let` and `let … else` take **refutable** ones, which may fail. `match` arms are refutable, except that together they must cover everything." },
      { t: "code", id: "ex-refutable", title: "A refutable pattern in let", error: "compile", code: C`fn main() {
    let some_value: Option<i32> = Some(3);
    let Some(x) = some_value;
    println!("{x}");
}`, after: "`let` needs a pattern that always matches, and `None` would not. The compiler suggests `let … else` or `if let`." },

      { t: "h", id: "syntax", text: "Pattern syntax" },
      { t: "code", id: "ex-literals", title: "Literals, ranges and |", code: C`fn main() {
    for x in [1, 3, 5, 9] {
        let s = match x {
            1 | 2 => "one or two",
            3..=5 => "three to five",
            _ => "anything",
        };
        println!("{x}: {s}");
    }
    let c = 'k';
    match c {
        'a'..='j' => println!("early ASCII letter"),
        'k'..='z' => println!("late ASCII letter"),
        _ => println!("something else"),
    }
}` },
      { t: "code", id: "ex-destructure", title: "Destructuring", code: C`struct Point {
    x: i32,
    y: i32,
}

enum Color {
    Rgb(u8, u8, u8),
    Hsv(u16, u8, u8),
}

enum Message {
    Quit,
    Move { x: i32, y: i32 },
    ChangeColor(Color),
}

fn main() {
    let p = Point { x: 0, y: 7 };
    let Point { x: a, y: b } = p;
    println!("{a} {b}");
    match p {
        Point { x, y: 0 } => println!("On the x axis at {x}"),
        Point { x: 0, y } => println!("On the y axis at {y}"),
        Point { x, y } => println!("On neither axis: ({x}, {y})"),
    }
    let msgs = [Message::ChangeColor(Color::Hsv(0, 160, 255)), Message::Move { x: 1, y: 2 }, Message::Quit];
    for msg in msgs {
        match msg {
            Message::ChangeColor(Color::Rgb(r, g, b)) => println!("rgb {r} {g} {b}"),
            Message::ChangeColor(Color::Hsv(h, s, v)) => println!("hsv {h} {s} {v}"),
            Message::Move { x, .. } => println!("move, x = {x}"),
            Message::Quit => println!("quit"),
        }
    }
    let ((feet, inches), Point { x, y }) = ((3, 10), Point { x: 3, y: -10 });
    println!("{feet}'{inches}\" at {x},{y}");
}`, after: "`Point { x, y: 0 }` binds `x` and requires `y` to be 0. Patterns nest as deep as the data: an enum in an enum, tuples in tuples. `..` ignores the remaining fields." },
      { t: "code", id: "ex-ignore", title: "Ignoring values", code: C`fn main() {
    let mut setting = Some(5);
    let new_setting = Some(10);
    match (setting, new_setting) {
        (Some(_), Some(_)) => println!("Can't overwrite an existing customized value"),
        _ => setting = new_setting,
    }
    println!("setting is {setting:?}");

    let numbers = (2, 4, 8, 16, 32);
    let (first, .., last) = numbers;
    let (_, second, _, fourth, _) = numbers;
    println!("{first} {last} {second} {fourth}");

    let s = Some(String::from("Hello!"));
    if let Some(_) = s {
        println!("found a string");
    }
    println!("{s:?}");
}`, after: "`_` matches anything and **doesn't bind**, so it doesn't move the value: `s` is still usable afterwards. (`Some(_s)` *would* move the string into `_s`: a leading underscore only silences the unused-variable warning.) `..` skips any number of values, once per pattern." },
      {
        t: "predict",
        id: "pr-underscore",
        code: C`fn main() {
    let s = Some(String::from("Hello!"));
    if let Some(_s) = s {
        println!("found a string");
    }
    println!("{s:?}");
}`,
        options: ["found a string\nSome(\"Hello!\")", "found a string\nNone", "It does not compile", "found a string"],
        explain: "`_s` is an ordinary variable with a quiet name: the `String` is moved into it, so `s` is (partially) moved and can't be printed. With `Some(_)` it would compile, and with `if let Some(_s) = &s` too.",
        tag: "pattern-move",
      },
      { t: "code", id: "ex-guards", title: "Guards and @ bindings", code: C`enum Msg {
    Hello { id: i32 },
}

fn main() {
    let num = Some(4);
    match num {
        Some(x) if x % 2 == 0 => println!("The number {x} is even"),
        Some(x) => println!("The number {x} is odd"),
        None => (),
    }
    let y = false;
    match 4 {
        4 | 5 | 6 if y => println!("yes"),
        _ => println!("no"),
    }
    for msg in [Msg::Hello { id: 5 }, Msg::Hello { id: 11 }, Msg::Hello { id: 42 }] {
        match msg {
            Msg::Hello { id: id @ 3..=7 } => println!("Found an id in range: {id}"),
            Msg::Hello { id: 10..=12 } => println!("Found an id in another range"),
            Msg::Hello { id } => println!("Found some other id: {id}"),
        }
    }
}`, after: "A guard applies to the whole arm: `4 | 5 | 6 if y` means *(4 or 5 or 6) and y*. `name @ pattern` tests a value against a pattern **and** keeps it in a variable." },
      { t: "code", id: "ex-slices", title: "Slice patterns", code: C`fn describe(v: &[i32]) -> String {
    match v {
        [] => String::from("empty"),
        [x] => format!("just {x}"),
        [first, .., last] if first == last => format!("starts and ends with {first}"),
        [first, rest @ ..] => format!("{first} and {} more", rest.len()),
    }
}

fn sum(v: &[i32]) -> i32 {
    match v {
        [] => 0,
        [head, tail @ ..] => head + sum(tail),
    }
}

fn main() {
    for v in [&[][..], &[7], &[1, 2, 1], &[4, 5, 6, 7]] {
        println!("{}", describe(v));
    }
    println!("{}", sum(&[1, 2, 3, 4]));
}` },
      {
        t: "predict",
        id: "pr-guard",
        code: C`fn main() {
    let pairs = [(0, 5), (3, 3), (2, -2), (7, 1)];
    for p in pairs {
        let s = match p {
            (0, y) => format!("y={y}"),
            (x, y) if x == y => String::from("same"),
            (x, y) if x + y == 0 => String::from("opposite"),
            _ => String::from("other"),
        };
        print!("{s} ");
    }
    println!();
}`,
        explain: "(0, 5) matches the first arm; (3, 3) the guard `x == y`; (2, -2) the guard `x + y == 0`; (7, 1) none of them, so `_`.",
        tag: "match-order",
      },
      {
        t: "quiz",
        id: "q-patterns",
        questions: [
          { q: "Which of these is an **irrefutable** pattern?", options: ["`Some(x)`", "`(a, b)` for a tuple of two values", "`Ok(v)`", "`3..=5`"], answer: 1, explain: "A tuple pattern of the right length with only variables always matches. The others can fail.", tag: "pattern-refutable" },
          { q: "What is the difference between `_` and `_x` in a pattern?", options: ["None", "`_` doesn't bind (nothing is moved), `_x` binds the value (and may move it)", "`_x` is not allowed", "`_` only works in `match`"], answer: 1, explain: "`_x` is a normal variable whose name tells the compiler not to warn about it.", tag: "pattern-move" },
          { q: "In `Some(n @ 1..=9) => …`, what is `n`?", options: ["the range", "the number inside the `Some`, known to be between 1 and 9", "a boolean", "an index"], answer: 1, explain: "`@` binds the value that matched the pattern after it." },
        ],
      },
      {
        t: "bug",
        id: "bug-pattern",
        task: "The compiler refuses this match. Which line has the problem?",
        code: C`fn sign(n: i32) -> &'static str {
    match n {
        x if x < 0 => "negative",
        0 => "zero",
        1.. => "positive",
        _ if n > 1000 => "huge",
    }
}`,
        line: [3, 6],
        explain: "The compiler doesn't use guards to decide exhaustiveness: after the guarded arms it still sees values without an arm (negative numbers whose guard fails, as far as it knows). The last arm has a guard too, so nothing is a real catch-all. Replace it by `_ => \"negative\"` (and drop the impossible *huge* arm, which `1..` already covers).",
        fixed: C`fn sign(n: i32) -> &'static str {
    match n {
        0 => "zero",
        1.. => "positive",
        _ => "negative",
    }
}`,
        tag: "match-exhaustive",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-commands",
        title: "A command parser",
        task: "Write `fn parse(input: &str) -> Command` with `enum Command { Go(Dir), Take(Vec<String>), Look, Quit, Unknown(String) }` and `enum Dir { North, South, East, West }`. Split the input into words and match on the slice: `go north` (also `n`), `take lamp key`, `look`, `quit` (also `q`); anything else (including `take` with nothing) gives `Unknown` with the whole trimmed input.",
        starter: C`#[derive(Debug, PartialEq)]
enum Dir {
    North,
    South,
    East,
    West,
}

#[derive(Debug, PartialEq)]
enum Command {
    Go(Dir),
    Take(Vec<String>),
    Look,
    Quit,
    Unknown(String),
}

fn parse(input: &str) -> Command {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(parse("go north"), Command::Go(Dir::North));
    assert_eq!(parse("  go   w "), Command::Go(Dir::West));
    assert_eq!(parse("n"), Command::Go(Dir::North));
    assert_eq!(parse("take lamp key"), Command::Take(vec!["lamp".into(), "key".into()]));
    assert_eq!(parse("take"), Command::Unknown("take".into()));
    assert_eq!(parse("look"), Command::Look);
    assert_eq!(parse("q"), Command::Quit);
    assert_eq!(parse("dance wildly"), Command::Unknown("dance wildly".into()));
    assert_eq!(parse("go up"), Command::Unknown("go up".into()));
    println!("All tests passed.");
}`,
        hints: ["`let words: Vec<&str> = input.split_whitespace().collect();` then `match words.as_slice() { … }`.", "Write a helper `fn dir(word: &str) -> Option<Dir>` for `north`/`n`, …; then an arm like `[\"go\", d] => match dir(d) { Some(d) => Command::Go(d), None => unknown }`, and `[d] if dir(d).is_some()` for the short form.", "`[\"take\", items @ ..] if !items.is_empty() => Command::Take(items.iter().map(|s| s.to_string()).collect())`"],
        solution: C`#[derive(Debug, PartialEq)]
enum Dir {
    North,
    South,
    East,
    West,
}

#[derive(Debug, PartialEq)]
enum Command {
    Go(Dir),
    Take(Vec<String>),
    Look,
    Quit,
    Unknown(String),
}

fn dir(word: &str) -> Option<Dir> {
    match word {
        "north" | "n" => Some(Dir::North),
        "south" | "s" => Some(Dir::South),
        "east" | "e" => Some(Dir::East),
        "west" | "w" => Some(Dir::West),
        _ => None,
    }
}

fn parse(input: &str) -> Command {
    let words: Vec<&str> = input.split_whitespace().collect();
    let unknown = || Command::Unknown(input.trim().to_string());
    match words.as_slice() {
        ["go", d] => dir(d).map(Command::Go).unwrap_or_else(unknown),
        [d] if dir(d).is_some() => Command::Go(dir(d).unwrap()),
        ["take", items @ ..] if !items.is_empty() => Command::Take(items.iter().map(|s| s.to_string()).collect()),
        ["look"] => Command::Look,
        ["quit"] | ["q"] => Command::Quit,
        _ => unknown(),
    }
}`,
        explainSolution: "`dir(d).map(Command::Go)` uses the variant `Command::Go` as a function: tuple variants are functions from their fields to the enum (lesson 20).",
      },
      { t: "links", items: [["The book, chapter 19", "https://doc.rust-lang.org/book/ch19-00-patterns.html", "Patterns and matching"]] },
    ],
  });

  /* ================================================================ 20. advanced features */
  Course.lessons.push({
    id: "advanced",
    part: "advanced",
    book: "20",
    title: "Advanced features: unsafe, traits, types, functions and macros",
    summary: "Unsafe Rust and raw pointers, associated types, operator overloading, newtypes, `!`, function pointers and macros.",
    intro: "This lesson is a tour of features you won't use every day, but will meet in libraries and need now and then: **unsafe** code for what the compiler can't check, advanced trait and type tricks, functions as values, and **macros** that write code.",
    goals: [
      "say what `unsafe` allows (the five superpowers) and what it doesn't switch off",
      "use raw pointers, unsafe functions and `extern \"C\"` declarations",
      "use associated types, default type parameters and operator overloading",
      "use the newtype pattern, type aliases and the never type `!`",
      "pass and return functions and closures (`fn` pointers versus `Fn` traits)",
      "write a declarative macro with `macro_rules!` and know the kinds of procedural macros",
    ],
    ideas: [
      "Implement `Add`, `Sub` and `Mul<f64>` for a `Vector2 { x: f64, y: f64 }` and `Display` as `(x, y)`.",
      "Write a newtype `Meters(f64)` and `Feet(f64)` with `From` conversions between them, so mixing them up is a compile error.",
      "Write a `macro_rules! hashmap` that builds a `HashMap` from `hashmap!{ \"a\" => 1, \"b\" => 2 }`, with an optional trailing comma.",
    ],
    blocks: [
      { t: "h", id: "unsafe", text: "Unsafe Rust" },
      { t: "p", text: "The compiler is conservative: it rejects some programs that are actually fine. And some things, such as talking to hardware or C code, can't be checked at all. Inside an **`unsafe`** block you may do five extra things; everything else (the borrow checker, types, bounds checks) still applies [@rb_advanced]:" },
      { t: "olist", items: [
        "dereference a raw pointer (`*const T`, `*mut T`)",
        "call an `unsafe` function or method (including functions from C)",
        "access or change a mutable `static` variable",
        "implement an `unsafe` trait (like `Send` or `Sync`)",
        "access the fields of a `union`",
      ] },
      { t: "code", id: "ex-raw", title: "Raw pointers and a safe abstraction", code: C`use std::slice;

fn split_at_mut(values: &mut [i32], mid: usize) -> (&mut [i32], &mut [i32]) {
    let len = values.len();
    let ptr = values.as_mut_ptr();
    assert!(mid <= len);
    // SAFETY: mid <= len, so both parts are inside the slice, and they don't overlap.
    unsafe { (slice::from_raw_parts_mut(ptr, mid), slice::from_raw_parts_mut(ptr.add(mid), len - mid)) }
}

fn main() {
    let mut num = 5;
    let r1 = &raw const num;
    let r2 = &raw mut num;
    unsafe {
        *r2 += 1;
        println!("r1 is: {}", *r1);
    }
    let mut v = vec![1, 2, 3, 4, 5, 6];
    let (a, b) = split_at_mut(&mut v, 3);
    a[0] = 10;
    b[0] = 40;
    println!("{v:?}");
}`, after: "Making raw pointers (`&raw const`, `&raw mut`) is safe; *dereferencing* them is not. The borrow checker can't see that the two halves don't overlap, so the standard library's own `split_at_mut` uses `unsafe` inside a **safe** function that checks its condition with `assert!`. That is the idea: keep `unsafe` small, document why it is sound (a `// SAFETY:` comment), and wrap it in a safe API." },
      { t: "code", id: "ex-extern", title: "Calling C and static variables", code: C`unsafe extern "C" {
    safe fn abs(input: i32) -> i32;
}

static HELLO_WORLD: &str = "Hello, world!";
static mut COUNTER: u32 = 0;

/// SAFETY: only call this from one thread at a time.
unsafe fn add_to_count(inc: u32) {
    unsafe {
        COUNTER += inc;
    }
}

fn main() {
    println!("Absolute value of -3 according to C: {}", abs(-3));
    println!("{HELLO_WORLD}");
    unsafe {
        add_to_count(3);
        add_to_count(4);
        println!("COUNTER: {}", *(&raw const COUNTER));
    }
}`, after: "An `extern \"C\"` block declares functions from another language (here `abs` from the C library); in edition 2024 the block must be `unsafe extern`, and you may mark functions you know are safe to call as `safe`. A `static mut` can be changed from any thread, so every access is `unsafe`; in real code, prefer atomics or a `Mutex`." },
      { t: "note", kind: "tip", title: "Miri", text: "`cargo +nightly miri test` runs your tests in an interpreter that detects undefined behaviour in unsafe code, such as reading freed memory or breaking the aliasing rules [@miri]. Use it whenever you write `unsafe`." },

      { t: "h", id: "traits", text: "Advanced traits" },
      { t: "code", id: "ex-ops", title: "Operator overloading and default type parameters", code: C`use std::fmt;
use std::ops::{Add, Mul};

#[derive(Debug, Copy, Clone, PartialEq)]
struct Point {
    x: i32,
    y: i32,
}

impl Add for Point {
    type Output = Point;
    fn add(self, other: Point) -> Point {
        Point { x: self.x + other.x, y: self.y + other.y }
    }
}

impl Mul<i32> for Point {
    type Output = Point;
    fn mul(self, k: i32) -> Point {
        Point { x: self.x * k, y: self.y * k }
    }
}

impl fmt::Display for Point {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "({}, {})", self.x, self.y)
    }
}

struct Millimeters(u32);
struct Meters(u32);

impl Add<Meters> for Millimeters {
    type Output = Millimeters;
    fn add(self, other: Meters) -> Millimeters {
        Millimeters(self.0 + other.0 * 1000)
    }
}

fn main() {
    let p = Point { x: 1, y: 0 } + Point { x: 2, y: 3 };
    println!("{p} {}", p * 2);
    println!("{}", (Millimeters(5) + Meters(2)).0);
}`, after: "Operators are traits in `std::ops`. `trait Add<Rhs = Self> { type Output; … }` has a **default type parameter**: `impl Add for Point` adds two points, while `impl Add<Meters> for Millimeters` picks another right-hand side. `type Output` is an **associated type**: one per implementation, unlike a generic parameter, which allows many." },
      { t: "code", id: "ex-assoc", title: "Associated types versus generics", code: C`trait Container {
    type Item;
    fn get(&self, i: usize) -> Option<&Self::Item>;
    fn first(&self) -> Option<&Self::Item> {
        self.get(0)
    }
}

struct Names(Vec<String>);

impl Container for Names {
    type Item = String;
    fn get(&self, i: usize) -> Option<&String> {
        self.0.get(i)
    }
}

fn show<C: Container>(c: &C) -> String
where
    C::Item: std::fmt::Debug,
{
    format!("{:?}", c.first())
}

fn main() {
    let n = Names(vec![String::from("Ada"), String::from("Grace")]);
    println!("{}", show(&n));
}`, after: "`Iterator` works the same way: `type Item`. Because each type implements `Container` only once, callers never have to say which `Item` they mean." },
      { t: "code", id: "ex-fully", title: "Same method name in two traits", code: C`trait Pilot {
    fn fly(&self) -> &'static str;
    fn baby_name() -> String;
}

trait Wizard {
    fn fly(&self) -> &'static str;
}

struct Human;

impl Pilot for Human {
    fn fly(&self) -> &'static str {
        "This is your captain speaking."
    }
    fn baby_name() -> String {
        String::from("puppy")
    }
}

impl Wizard for Human {
    fn fly(&self) -> &'static str {
        "Up!"
    }
}

impl Human {
    fn fly(&self) -> &'static str {
        "*waving arms furiously*"
    }
}

fn main() {
    let person = Human;
    println!("{}", person.fly());
    println!("{}", Pilot::fly(&person));
    println!("{}", Wizard::fly(&person));
    println!("{}", <Human as Pilot>::baby_name());
}`, after: "The type's own method wins. `Trait::method(&value)` picks a trait's version. For associated functions without `self` there is no value to tell them apart, so you use the **fully qualified syntax** `<Type as Trait>::function()`." },
      { t: "code", id: "ex-supertrait", title: "Supertraits and the newtype pattern", code: C`use std::fmt;

trait OutlinePrint: fmt::Display {
    fn outline_print(&self) {
        let output = self.to_string();
        let len = output.len();
        println!("{}", "*".repeat(len + 4));
        println!("* {output} *");
        println!("{}", "*".repeat(len + 4));
    }
}

struct Wrapper(Vec<String>);

impl fmt::Display for Wrapper {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "[{}]", self.0.join(", "))
    }
}

impl OutlinePrint for Wrapper {}

fn main() {
    let w = Wrapper(vec![String::from("hello"), String::from("world")]);
    w.outline_print();
}`, after: "`trait OutlinePrint: Display` requires every implementor to implement `Display` too (a **supertrait**), so the default method may call `to_string`. `Wrapper` is a **newtype**: a tuple struct around one value. It lets you implement the foreign trait `Display` for (a wrapper of) the foreign type `Vec<String>`, which the orphan rule forbids directly. It costs nothing at run time." },

      { t: "h", id: "types", text: "Advanced types" },
      { t: "code", id: "ex-types", title: "Type aliases and the never type", code: C`type Kilometers = i32;
type Thunk = Box<dyn Fn() -> String>;

fn parse_or_quit(s: &str) -> u32 {
    match s.trim().parse::<u32>() {
        Ok(n) => n,
        Err(_) => panic!("not a number: {s}"),
    }
}

fn main() {
    let x: i32 = 5;
    let y: Kilometers = 5;
    println!("x + y = {}", x + y);
    let f: Thunk = Box::new(|| String::from("hi"));
    println!("{}", f());
    let mut total = 0;
    for s in ["3", "skip", "4"] {
        let n: u32 = match s.parse() {
            Ok(n) => n,
            Err(_) => continue,
        };
        total += n;
    }
    println!("{total} {}", parse_or_quit(" 7 "));
}`, after: "A **type alias** is only another name: `Kilometers` *is* `i32`, so they mix freely (use a newtype when they shouldn't). The **never type** `!` is the type of expressions that never finish: `continue`, `panic!`, `loop` without `break`, `process::exit`. It fits any type, which is why a `match` arm with `continue` can sit next to an arm that gives a `u32`." },
      { t: "p", text: "Most types have a size known at compile time (they are `Sized`). `str`, `[T]` and `dyn Trait` don't: they are **dynamically sized types** and always live behind a pointer that also stores the size (`&str`, `Box<[T]>`, `&dyn Trait`). Generic parameters are `Sized` by default; `fn f<T: ?Sized>(x: &T)` also accepts them." },

      { t: "h", id: "functions", text: "Function pointers and returning closures" },
      { t: "code", id: "ex-fnptr", title: "fn as a value", code: C`fn add_one(x: i32) -> i32 {
    x + 1
}

fn do_twice(f: fn(i32) -> i32, arg: i32) -> i32 {
    f(arg) + f(arg)
}

#[derive(Debug)]
enum Status {
    Value(u32),
}

fn make_adder(n: i32) -> impl Fn(i32) -> i32 {
    move |x| x + n
}

fn make_ops() -> Vec<Box<dyn Fn(i32) -> i32>> {
    vec![Box::new(|x| x * 2), Box::new(make_adder(100)), Box::new(add_one)]
}

fn main() {
    println!("{}", do_twice(add_one, 5));
    let strings: Vec<String> = [1, 2, 3].iter().map(ToString::to_string).collect();
    let statuses: Vec<Status> = (0u32..3).map(Status::Value).collect();
    println!("{strings:?} {statuses:?}");
    println!("{:?}", make_ops().iter().map(|f| f(1)).collect::<Vec<_>>());
}`, after: "`fn(i32) -> i32` (lower-case `fn`) is a **function pointer** type. Functions and closures that capture nothing can be passed as one. Function names, methods (`ToString::to_string`) and tuple-variant constructors (`Status::Value`) can all be used where a closure is expected. Every closure has its own anonymous type, so returning **different** closures needs `Box<dyn Fn…>`." },

      { t: "h", id: "macros", text: "Macros" },
      { t: "code", id: "ex-macro", title: "A declarative macro", code: C`macro_rules! my_vec {
    () => { Vec::new() };
    ( $( $x:expr ),+ $(,)? ) => {{
        let mut v = Vec::new();
        $( v.push($x); )+
        v
    }};
}

macro_rules! square_all {
    ( $( $name:ident = $value:expr );* ) => {
        $( let $name = $value * $value; )*
    };
}

fn main() {
    let empty: Vec<i32> = my_vec![];
    let v = my_vec![1, 2 + 3, 4,];
    println!("{empty:?} {v:?}");
    square_all!(a = 3; b = 1 + 1);
    println!("{a} {b}");
}`, after: "`macro_rules!` matches the code you pass in against patterns. `$x:expr` captures an expression (other kinds: `ident`, `ty`, `pat`, `tt`, `literal`, …); `$( … ),+` repeats one or more times, separated by commas; `$(,)?` allows a trailing comma. The macro expands into code **before** type checking. Macros can take any number of arguments and can be used where functions can't, like defining variables in the caller." },
      { t: "p", text: "**Procedural macros** are Rust functions that take a stream of tokens and return new tokens; they live in their own crate. There are three kinds: `#[derive(MyTrait)]` on structs and enums (like `Debug`), *attribute-like* macros such as `#[route(GET, \"/\")]`, and *function-like* macros such as `sql!(SELECT * FROM posts)`. The crates `syn` and `quote` do the parsing and code writing." },
      {
        t: "predict",
        id: "pr-macro",
        code: C`macro_rules! maximum {
    ($x:expr) => { $x };
    ($x:expr, $($rest:expr),+) => {{
        let a = $x;
        let b = maximum!($($rest),+);
        if a > b { a } else { b }
    }};
}

fn main() {
    println!("{}", maximum!(3));
    println!("{}", maximum!(4, 9, 2));
    println!("{}", maximum!(2 * 5, 7 + 1));
}`,
        explain: "With one argument the first rule applies. With more, the second rule takes the first value and calls the macro again on the rest: a recursive macro. `2 * 5` is captured as **one** expression, so it is evaluated as 10, not cut up.",
        tag: "macro",
      },
      {
        t: "quiz",
        id: "q-advanced",
        questions: [
          { q: "Inside an `unsafe` block, is the borrow checker switched off?", options: ["Yes, completely", "No: `unsafe` only allows five extra operations; all other checks stay", "Only for references", "Only in release builds"], answer: 1, explain: "`unsafe` unlocks raw pointer dereferences, unsafe calls, mutable statics, unsafe traits and unions. Nothing else changes.", tag: "unsafe" },
          { q: "What is the difference between `type Meters = f64;` and `struct Meters(f64);`?", options: ["None", "The alias is the same type as `f64`; the newtype is a new, distinct type", "The struct is slower", "The alias can have methods"], answer: 1, explain: "Only a newtype stops you from mixing meters with other floats." },
          { q: "What is the type of `panic!(\"…\")` and `continue`?", options: ["`()`", "`!`, the never type, which fits wherever another type is expected", "`Result`", "`Option<!>`"], answer: 1, explain: "Expressions that never produce a value have type `!`." },
          { q: "When can a closure be passed as `fn(i32) -> i32`?", options: ["Always", "When it captures nothing from its environment", "When it is `move`", "Never"], answer: 1, explain: "A capturing closure needs its data; only non-capturing ones coerce to plain function pointers. Use `impl Fn(i32) -> i32` to accept both." },
        ],
      },
      {
        t: "bug",
        id: "bug-orphan",
        task: "Which line is refused by the compiler?",
        code: C`use std::fmt;

struct Celsius(f64);

impl fmt::Display for Celsius {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} °C", self.0)
    }
}

impl fmt::Display for Vec<Celsius> {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} readings", self.len())
    }
}

fn main() {
    println!("{}", Celsius(21.5));
}`,
        line: 11,
        explain: "`Display` and `Vec` both come from the standard library, so this crate may not implement one for the other (orphan rule), even though `Celsius` is yours. Wrap it in a newtype: `struct Readings(Vec<Celsius>);` and implement `Display` for `Readings`.",
        fixed: C`use std::fmt;

struct Celsius(f64);
struct Readings(Vec<Celsius>);

impl fmt::Display for Celsius {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} °C", self.0)
    }
}

impl fmt::Display for Readings {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "{} readings", self.0.len())
    }
}

fn main() {
    println!("{} {}", Celsius(21.5), Readings(vec![Celsius(1.0)]));
}`,
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-vector",
        title: "A vector type with operators",
        task: "Write `#[derive(Debug, Clone, Copy, PartialEq)] struct V2 { x: f64, y: f64 }` with `Add`, `Sub`, `Neg`, `Mul<f64>` (scale) and `Mul<V2>` (the dot product, giving an `f64`), and `Display` as `(x, y)`.",
        starter: C`use std::fmt;
use std::ops::{Add, Mul, Neg, Sub};

#[derive(Debug, Clone, Copy, PartialEq)]
struct V2 {
    x: f64,
    y: f64,
}

// impl blocks here`,
        starterCompiles: false,
        tests: C`fn main() {
    let a = V2 { x: 1.0, y: 2.0 };
    let b = V2 { x: 3.0, y: -1.0 };
    assert_eq!(a + b, V2 { x: 4.0, y: 1.0 });
    assert_eq!(a - b, V2 { x: -2.0, y: 3.0 });
    assert_eq!(-a, V2 { x: -1.0, y: -2.0 });
    assert_eq!(a * 2.0, V2 { x: 2.0, y: 4.0 });
    assert_eq!(a * b, 1.0);
    assert_eq!(a.to_string(), "(1, 2)");
    println!("All tests passed.");
}`,
        hints: ["`impl Mul<f64> for V2 { type Output = V2; fn mul(self, k: f64) -> V2 { … } }` and `impl Mul<V2> for V2 { type Output = f64; … }`: two implementations of the same trait with different `Rhs`.", "`Neg` has `fn neg(self) -> Self::Output`."],
        solution: C`use std::fmt;
use std::ops::{Add, Mul, Neg, Sub};

#[derive(Debug, Clone, Copy, PartialEq)]
struct V2 {
    x: f64,
    y: f64,
}

impl Add for V2 {
    type Output = V2;
    fn add(self, o: V2) -> V2 {
        V2 { x: self.x + o.x, y: self.y + o.y }
    }
}

impl Sub for V2 {
    type Output = V2;
    fn sub(self, o: V2) -> V2 {
        V2 { x: self.x - o.x, y: self.y - o.y }
    }
}

impl Neg for V2 {
    type Output = V2;
    fn neg(self) -> V2 {
        V2 { x: -self.x, y: -self.y }
    }
}

impl Mul<f64> for V2 {
    type Output = V2;
    fn mul(self, k: f64) -> V2 {
        V2 { x: self.x * k, y: self.y * k }
    }
}

impl Mul<V2> for V2 {
    type Output = f64;
    fn mul(self, o: V2) -> f64 {
        self.x * o.x + self.y * o.y
    }
}

impl fmt::Display for V2 {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "({}, {})", self.x, self.y)
    }
}`,
      },
      {
        t: "exercise",
        id: "ex-hashmap-macro",
        title: "A hashmap! macro",
        task: "Write `macro_rules! hashmap` so that `hashmap!{ \"a\" => 1, \"b\" => 2 }` builds a `std::collections::HashMap`. Allow an empty map (`hashmap!{}`, with a type annotation at the use) and a trailing comma.",
        starter: C`macro_rules! hashmap {
    // your rules here
}`,
        starterCompiles: false,
        tests: C`fn main() {
    let m = hashmap! { "a" => 1, "b" => 2 + 3, };
    assert_eq!(m.len(), 2);
    assert_eq!(m["b"], 5);
    let empty: std::collections::HashMap<String, i32> = hashmap! {};
    assert!(empty.is_empty());
    let n = hashmap! { 1 => 'x' };
    assert_eq!(n.get(&1), Some(&'x'));
    println!("All tests passed.");
}`,
        hints: ["One rule is enough if the repetition is `*` (zero or more): `( $( $k:expr => $v:expr ),* $(,)? ) => {{ … }}`.", "Inside: `let mut map = ::std::collections::HashMap::new(); $( map.insert($k, $v); )* map` — the full path `::std::…` makes the macro work without a `use` at the caller."],
        solution: C`macro_rules! hashmap {
    ( $( $k:expr => $v:expr ),* $(,)? ) => {{
        #[allow(unused_mut)]
        let mut map = ::std::collections::HashMap::new();
        $( map.insert($k, $v); )*
        map
    }};
}`,
      },
      { t: "links", items: [["The book, chapter 20", "https://doc.rust-lang.org/book/ch20-00-advanced-features.html", "Advanced features"], ["The Rustonomicon", "https://doc.rust-lang.org/nomicon/", "the dark arts of unsafe Rust"], ["The Little Book of Rust Macros", "https://veykril.github.io/tlborm/", "macro_rules! in depth"]] },
    ],
  });

  /* ================================================================ 21. web server */
  const POOL = C`use std::sync::{mpsc, Arc, Mutex};
use std::thread;

type Job = Box<dyn FnOnce() + Send + 'static>;

pub struct ThreadPool {
    workers: Vec<Worker>,
    sender: Option<mpsc::Sender<Job>>,
}

impl ThreadPool {
    /// Create a new ThreadPool with \`size\` threads.
    ///
    /// # Panics
    ///
    /// Panics if the size is zero.
    pub fn new(size: usize) -> ThreadPool {
        assert!(size > 0);
        let (sender, receiver) = mpsc::channel();
        let receiver = Arc::new(Mutex::new(receiver));
        let workers = (0..size).map(|id| Worker::new(id, Arc::clone(&receiver))).collect();
        ThreadPool { workers, sender: Some(sender) }
    }

    pub fn execute<F>(&self, f: F)
    where
        F: FnOnce() + Send + 'static,
    {
        self.sender.as_ref().unwrap().send(Box::new(f)).unwrap();
    }
}

impl Drop for ThreadPool {
    fn drop(&mut self) {
        drop(self.sender.take());
        for worker in self.workers.drain(..) {
            worker.thread.join().unwrap();
        }
    }
}

struct Worker {
    id: usize,
    thread: thread::JoinHandle<()>,
}

impl Worker {
    fn new(id: usize, receiver: Arc<Mutex<mpsc::Receiver<Job>>>) -> Worker {
        let thread = thread::spawn(move || loop {
            let message = receiver.lock().unwrap().recv();
            match message {
                Ok(job) => job(),
                Err(_) => break, // the channel is closed: shut down
            }
        });
        Worker { id, thread }
    }
}`;

  Course.lessons.push({
    id: "webserver",
    part: "advanced",
    book: "21",
    title: "Final project: a multithreaded web server",
    summary: "Listen for TCP connections, parse an HTTP request, answer with HTML, then add a thread pool with graceful shutdown.",
    intro: "The book ends with a project that uses most of what came before: a web server that says hello [@rb_server]. It is built in three steps: a single-threaded server, a version that shows why that is slow, and a **thread pool** that runs a fixed number of workers and shuts down cleanly. You'll write it without any crates, to see how the parts work.",
    goals: [
      "listen on a port with `TcpListener` and read requests from a `TcpStream`",
      "read the request line and write an HTTP response with headers and a body",
      "explain why one slow request blocks a single-threaded server",
      "build a `ThreadPool` from workers, a channel and `Arc<Mutex<Receiver>>`",
      "shut the pool down gracefully with `Drop`",
    ],
    ideas: [
      "Serve files from a folder: map `GET /name` to `public/name`, with the right `Content-Type`, and make sure `..` in a path can't escape the folder.",
      "Add a counter page `/count` that shows how many requests the server has handled, using an `AtomicUsize` shared by the workers.",
      "Rewrite the server with async (lesson 17) and compare: how does it handle 1,000 slow requests at once?",
    ],
    blocks: [
      { t: "h", id: "single", text: "A single-threaded server" },
      { t: "p", text: "The web runs on **HTTP** over **TCP** [@rfc9293; @rfc9110]. TCP delivers a stream of bytes between two computers; HTTP says what those bytes mean: the browser sends a *request* (`GET / HTTP/1.1` and some header lines, then an empty line), the server answers with a *response* (`HTTP/1.1 200 OK`, header lines, an empty line, and the body)." },
      { t: "code", id: "ex-server", title: "src/main.rs: listen and answer", run: false, code: C`use std::{
    fs,
    io::{BufReader, prelude::*},
    net::{TcpListener, TcpStream},
};

fn main() {
    let listener = TcpListener::bind("127.0.0.1:7878").unwrap();
    for stream in listener.incoming() {
        let stream = stream.unwrap();
        handle_connection(stream);
    }
}

fn handle_connection(mut stream: TcpStream) {
    let buf_reader = BufReader::new(&stream);
    let request_line = buf_reader.lines().next().unwrap().unwrap();
    let (status_line, filename) = if request_line == "GET / HTTP/1.1" {
        ("HTTP/1.1 200 OK", "hello.html")
    } else {
        ("HTTP/1.1 404 NOT FOUND", "404.html")
    };
    let contents = fs::read_to_string(filename).unwrap();
    let length = contents.len();
    let response = format!("{status_line}\r\nContent-Length: {length}\r\n\r\n{contents}");
    stream.write_all(response.as_bytes()).unwrap();
}` },
      { t: "p", text: "Run it with `cargo run`, put a `hello.html` and a `404.html` next to `Cargo.toml`, and open `http://127.0.0.1:7878` in a browser. `incoming()` gives one stream per connection; port 7878 spells *rust* on a phone keypad. Lines in HTTP end with `\\r\\n`, and `Content-Length` tells the browser how many bytes of body follow." },
      { t: "code", id: "ex-roundtrip", title: "A server and a client in one program", code: C`use std::io::{BufRead, BufReader, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::thread;

fn handle_connection(mut stream: TcpStream) {
    let mut reader = BufReader::new(&stream);
    let mut request_line = String::new();
    reader.read_line(&mut request_line).unwrap();
    let (status, body) = match request_line.trim_end() {
        "GET / HTTP/1.1" => ("HTTP/1.1 200 OK", "<h1>Hello!</h1>"),
        _ => ("HTTP/1.1 404 NOT FOUND", "<h1>Oops!</h1>"),
    };
    let response = format!("{status}\r\nContent-Length: {}\r\n\r\n{body}", body.len());
    stream.write_all(response.as_bytes()).unwrap();
}

fn get(port: u16, path: &str) -> String {
    let mut client = TcpStream::connect(("127.0.0.1", port)).unwrap();
    write!(client, "GET {path} HTTP/1.1\r\nHost: localhost\r\n\r\n").unwrap();
    let mut answer = String::new();
    client.read_to_string(&mut answer).unwrap();
    answer
}

fn main() {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let port = listener.local_addr().unwrap().port();
    let server = thread::spawn(move || {
        for stream in listener.incoming().take(2) {
            handle_connection(stream.unwrap());
        }
    });
    for path in ["/", "/missing"] {
        println!("{:?}", get(port, path));
    }
    server.join().unwrap();
}`, after: "Port 0 asks the operating system for any free port, so the example can run anywhere. The server thread handles two connections; `main` plays the browser. You can see the exact bytes of each response, with `\\r\\n` between the lines." },

      { t: "h", id: "slow", text: "Why one thread is not enough" },
      { t: "p", text: "Add a route `GET /sleep` that calls `thread::sleep(Duration::from_secs(5))` before answering. Open `/sleep` in one tab and `/` in another: the second request waits until the first is done, because the server handles one connection at a time. Spawning a thread per request would fix that, but an attacker could then make you start millions of threads. A **thread pool** keeps a fixed number of threads ready and hands each job to a free one." },
      { t: "code", id: "ex-main-pool", title: "main with a pool", run: false, code: C`fn main() {
    let listener = TcpListener::bind("127.0.0.1:7878").unwrap();
    let pool = ThreadPool::new(4);
    for stream in listener.incoming().take(2) {
        let stream = stream.unwrap();
        pool.execute(|| {
            handle_connection(stream);
        });
    }
    println!("Shutting down.");
}` },
      { t: "p", text: "Design the interface first, the way you'd like to use it: `ThreadPool::new(4)` and `pool.execute(closure)`, which works like `thread::spawn`. The closure is run once on some thread, so `execute` takes `F: FnOnce() + Send + 'static`: the same bounds as `thread::spawn`." },

      { t: "h", id: "pool", text: "Building the thread pool" },
      { t: "list", items: [
        "The pool owns a `Vec<Worker>`. Each `Worker` owns a thread that waits for jobs.",
        "Jobs travel over a channel: the pool keeps the `Sender`; the workers share the one `Receiver`, so it is wrapped in `Arc<Mutex<…>>`.",
        "A job is a boxed closure: `type Job = Box<dyn FnOnce() + Send + 'static>;`",
        "A worker loops: lock the receiver, `recv()` a job, **release the lock**, run the job.",
      ] },
      { t: "code", id: "ex-pool", title: "src/lib.rs: ThreadPool and Worker", code: POOL + C`

fn main() {
    use std::sync::atomic::{AtomicUsize, Ordering};
    let done = Arc::new(AtomicUsize::new(0));
    {
        let pool = ThreadPool::new(3);
        for _ in 0..8 {
            let done = Arc::clone(&done);
            pool.execute(move || {
                thread::sleep(std::time::Duration::from_millis(5));
                done.fetch_add(1, Ordering::SeqCst);
            });
        }
        let ids: Vec<usize> = pool.workers.iter().map(|w| w.id).collect();
        println!("8 jobs sent to workers {ids:?}");
    }
    println!("jobs done after the pool was dropped: {}", done.load(Ordering::SeqCst));
}`, after: "`receiver.lock().unwrap().recv()` is one statement, so the `MutexGuard` is a temporary that is dropped at the `;`, **before** the job runs. Written as `while let Ok(job) = receiver.lock().unwrap().recv() { job() }`, the guard would live for the whole loop body and the workers would run jobs one at a time. `AtomicUsize` is a number that threads can change safely without a lock." },
      { t: "h", id: "shutdown", text: "Graceful shutdown" },
      { t: "p", text: "When the pool is dropped, `Drop` first drops the `Sender` (it is in an `Option` so that `take()` can move it out). The channel closes, so every worker's `recv()` returns `Err` once the queue is empty, and its loop ends. Then `Drop` joins each thread, waiting until it is finished. `drain(..)` moves the workers out of the vector, because `join` takes the `JoinHandle` by value. In the example all 8 jobs ran before the program went on, even though no code waits for them explicitly." },
      {
        t: "predict",
        id: "pr-pool-order",
        code: C`use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let log = Arc::new(Mutex::new(Vec::new()));
    let handles: Vec<_> = (0..4)
        .map(|i| {
            let log = Arc::clone(&log);
            thread::spawn(move || log.lock().unwrap().push(i * i))
        })
        .collect();
    for h in handles {
        h.join().unwrap();
    }
    let mut v = log.lock().unwrap().clone();
    v.sort();
    println!("{v:?} {}", Arc::strong_count(&log));
}`,
        explain: "The four threads push 0, 1, 4 and 9 in some order; sorting makes the result predictable. After the joins the threads (and their `Arc` clones) are gone, so only `log` itself is left: a strong count of 1.",
        tag: "thread-move",
      },
      {
        t: "quiz",
        id: "q-server",
        questions: [
          { q: "Why is the job type `Box<dyn FnOnce() + Send + 'static>`?", options: ["For speed", "Jobs are different closures (so `dyn` in a `Box`), run once (`FnOnce`), sent to another thread (`Send`) that may outlive the caller (`'static`)", "Because channels only accept boxes", "To allow returning a value"], answer: 1, explain: "Each part of the type has a reason; together they are exactly what `thread::spawn` requires." },
          { q: "What would go wrong with `while let Ok(job) = receiver.lock().unwrap().recv() { job(); }`?", options: ["It doesn't compile", "The lock is held while the job runs, so only one worker works at a time", "Jobs run twice", "Nothing"], answer: 1, explain: "In `while let`, temporaries in the condition live until the end of the loop body. The `let message = …;` statement drops the guard at once.", tag: "mutex-guard" },
          { q: "How do the workers learn that they should stop?", options: ["A global flag", "`Drop` drops the sender; `recv()` then returns `Err` and the loop breaks", "They are killed", "They stop after 10 jobs"], answer: 1, explain: "Closing the channel is the signal; `join` then waits for every worker to finish." },
          { q: "Why not spawn a new thread for every request?", options: ["Threads can't read sockets", "Unlimited threads let a flood of requests exhaust the machine; a pool caps the number", "It isn't possible in Rust", "Threads are slower than a pool for every request"], answer: 1, explain: "A pool limits resource use and reuses threads instead of creating them again and again." },
        ],
      },
      {
        t: "bug",
        id: "bug-pool",
        task: "The pool works, but the program sometimes exits before all jobs are finished. Which line is the cause?",
        kind: "logic",
        code: C`impl Drop for ThreadPool {
    fn drop(&mut self) {
        drop(self.sender.take());
        for worker in self.workers.drain(..) {
            let _ = worker.thread;
        }
    }
}`,
        line: 5,
        explain: "The handle is only moved into `_` and dropped, which **detaches** the thread instead of waiting for it. `main` can then end while workers are still busy. Call `worker.thread.join().unwrap();`.",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-route",
        title: "Parse a request and route it",
        task: "Write `fn route(request: &str) -> (u16, String)` that reads the **first line** of a raw HTTP request. `GET / HTTP/1.1` gives `(200, \"home\")`, `GET /hello/NAME HTTP/1.1` gives `(200, \"Hello, NAME!\")`, any other `GET` path gives `(404, \"not found\")`, other methods `(405, \"method not allowed\")`, and a malformed first line (not three parts) `(400, \"bad request\")`. Then `fn response(status: u16, body: &str) -> String` builds the full response text with the right status line and `Content-Length`.",
        starter: C`fn route(request: &str) -> (u16, String) {
    todo!()
}

fn response(status: u16, body: &str) -> String {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(route("GET / HTTP/1.1\r\nHost: x\r\n\r\n"), (200, "home".to_string()));
    assert_eq!(route("GET /hello/Ferris HTTP/1.1\r\n\r\n"), (200, "Hello, Ferris!".to_string()));
    assert_eq!(route("GET /nope HTTP/1.1\r\n\r\n"), (404, "not found".to_string()));
    assert_eq!(route("POST / HTTP/1.1\r\n\r\n"), (405, "method not allowed".to_string()));
    assert_eq!(route("garbage\r\n\r\n"), (400, "bad request".to_string()));
    assert_eq!(route(""), (400, "bad request".to_string()));
    assert_eq!(response(200, "hi"), "HTTP/1.1 200 OK\r\nContent-Length: 2\r\n\r\nhi");
    assert_eq!(response(404, "nope"), "HTTP/1.1 404 NOT FOUND\r\nContent-Length: 4\r\n\r\nnope");
    println!("All tests passed.");
}`,
        hints: ["`let line = request.lines().next().unwrap_or(\"\");` then `let parts: Vec<&str> = line.split_whitespace().collect();` and match on `parts.as_slice()`.", "`[\"GET\", path, _] => match path.strip_prefix(\"/hello/\") { … }` — `strip_prefix` gives `Some(rest)` when the path starts with it.", "Status texts: 200 `OK`, 400 `BAD REQUEST`, 404 `NOT FOUND`, 405 `METHOD NOT ALLOWED`."],
        solution: C`fn route(request: &str) -> (u16, String) {
    let line = request.lines().next().unwrap_or("");
    let parts: Vec<&str> = line.split_whitespace().collect();
    match parts.as_slice() {
        ["GET", "/", _] => (200, "home".to_string()),
        ["GET", path, _] => match path.strip_prefix("/hello/") {
            Some(name) if !name.is_empty() => (200, format!("Hello, {name}!")),
            _ => (404, "not found".to_string()),
        },
        [_, _, _] => (405, "method not allowed".to_string()),
        _ => (400, "bad request".to_string()),
    }
}

fn response(status: u16, body: &str) -> String {
    let text = match status {
        200 => "OK",
        400 => "BAD REQUEST",
        404 => "NOT FOUND",
        405 => "METHOD NOT ALLOWED",
        _ => "UNKNOWN",
    };
    format!("HTTP/1.1 {status} {text}\r\nContent-Length: {}\r\n\r\n{body}", body.len())
}`,
        explainSolution: "`Content-Length` counts **bytes**, and `body.len()` is the length in bytes, so names with accents still get a correct header.",
      },
      { t: "links", items: [["The book, chapter 21", "https://doc.rust-lang.org/book/ch21-00-final-project-a-web-server.html", "Final project: building a multithreaded web server"], ["MDN: an overview of HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview", "requests, responses and headers"]] },
    ],
  });
})();
