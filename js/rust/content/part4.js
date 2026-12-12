/*
 * part4.js: lessons 10–12 of "Rust in depth" (chapters 10–12 of the book): generics, traits and
 * lifetimes; writing tests; the minigrep command-line program. The block format is described at the
 * top of part1.js.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = (strings, ...values) => String.raw(strings, ...values).replace(/\\`/g, "`"); // \` writes a backtick

  /* ================================================================ 10. generics, traits, lifetimes */
  Course.lessons.push({
    id: "generics",
    part: "abstraction",
    book: "10",
    title: "Generics, traits and lifetimes",
    summary: "Write code once for many types, describe shared behaviour with traits, and tell the compiler how long references live.",
    intro: "Three tools that remove duplication without losing speed or safety. **Generics** are placeholders for types. **Traits** say what a type can do, and limit generics to types that can do it. **Lifetimes** are a kind of generic too: they describe how long references stay valid, so the compiler can check them across functions.",
    goals: [
      "write generic functions, structs, enums and methods",
      "define a trait, implement it, and give it default methods",
      "use trait bounds (`T: Trait`, `impl Trait`, `where`)",
      "explain monomorphization: generics cost nothing at run time",
      "read and write lifetime annotations like `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str`",
      "know the three lifetime elision rules and `'static`",
    ],
    ideas: [
      "Write a generic `Pair<T>` with a method `largest(&self) -> &T` that only exists when `T: PartialOrd`.",
      "Define a trait `Area` for a few shapes and write `fn total_area(shapes: &[&dyn Area]) -> f64`… then a generic version `fn total_area<T: Area>(shapes: &[T])`. What can each one hold?",
      "Write `struct Parser<'a> { input: &'a str, pos: usize }` with a method `next_word(&mut self) -> Option<&'a str>` that returns slices of the input.",
    ],
    blocks: [
      { t: "h", id: "generics", text: "Generic types and functions" },
      { t: "code", id: "ex-largest", title: "One function, many types", code: C`fn largest<T: PartialOrd>(list: &[T]) -> &T {
    let mut largest = &list[0];
    for item in list {
        if item > largest {
            largest = item;
        }
    }
    largest
}

fn main() {
    println!("{}", largest(&[34, 50, 25, 100, 65]));
    println!("{}", largest(&['y', 'm', 'a', 'q']));
    println!("{}", largest(&[1.5, -2.0]));
}`, after: "`<T: PartialOrd>` declares a type parameter `T` that must support comparing with `>`. Without the bound the compiler refuses `item > largest`, because not every type can be compared." },
      { t: "code", id: "ex-point", title: "Generic structs and methods", code: C`#[derive(Debug)]
struct Point<T> {
    x: T,
    y: T,
}

impl<T> Point<T> {
    fn x(&self) -> &T {
        &self.x
    }
}

impl Point<f64> {
    fn distance_from_origin(&self) -> f64 {
        (self.x.powi(2) + self.y.powi(2)).sqrt()
    }
}

fn main() {
    let p = Point { x: 5, y: 10 };
    let q = Point { x: 3.0, y: 4.0 };
    println!("{} {:?}", p.x(), p);
    println!("{}", q.distance_from_origin());
}`, after: "`impl<T> Point<T>` adds methods for every `Point`; `impl Point<f64>` only for points of `f64`. `Option<T>` and `Result<T, E>` are generic enums of the same kind." },
      { t: "note", kind: "deeper", title: "Monomorphization", text: "The compiler makes a separate copy of a generic function for each type it is used with (`largest::<i32>`, `largest::<char>`, …). The program runs as fast as if you had written each version by hand; the price is a bit more compile time and a bigger program." },
      {
        t: "predict",
        id: "pr-point-mixed",
        code: C`struct Point<T> {
    x: T,
    y: T,
}

fn main() {
    let p = Point { x: 5, y: 4.0 };
    println!("{}", p.x);
}`,
        options: ["5", "5.0", "It does not compile", "then it panics"],
        explain: "Both fields have the same type `T`, so `x` and `y` must be the same type. `5` is an integer and `4.0` a float: *mismatched types*. Use `Point<T, U>` with two parameters to allow different types.",
        tag: "generic-same",
      },

      { t: "h", id: "traits", text: "Traits: shared behaviour" },
      { t: "code", id: "ex-trait", title: "Defining and implementing a trait", code: C`trait Summary {
    fn author(&self) -> String;

    fn summarize(&self) -> String {
        format!("(Read more from {}...)", self.author())
    }
}

struct Article {
    title: String,
    writer: String,
}

struct Post {
    user: String,
    text: String,
}

impl Summary for Article {
    fn author(&self) -> String {
        self.writer.clone()
    }
    fn summarize(&self) -> String {
        format!("{}, by {}", self.title, self.writer)
    }
}

impl Summary for Post {
    fn author(&self) -> String {
        format!("@{}", self.user)
    }
}

fn notify(item: &impl Summary) {
    println!("Breaking news! {}", item.summarize());
}

fn main() {
    let a = Article { title: String::from("Rust 2024 is out"), writer: String::from("Ferris") };
    let p = Post { user: String::from("ada"), text: String::from("hello") };
    notify(&a);
    notify(&p);
    println!("{}", p.text);
}`, after: "A trait lists method signatures; a type implements it with `impl Trait for Type`. A method with a body is a **default**: `Post` uses it, `Article` overrides it. `&impl Summary` means *a reference to any type that implements `Summary`*." },
      { t: "p", text: "You may implement a trait for a type only if the trait or the type is defined in your crate (the **orphan rule**) [@rb_traits]. So you can implement `Display` for your `Article`, or `Summary` for `Vec<i32>`, but not `Display` for `Vec<i32>`: two crates could otherwise both do it and clash." },
      { t: "code", id: "ex-bounds", title: "Ways to write a bound", code: C`use std::fmt::{Debug, Display};

fn show_twice<T: Display>(x: T) -> String {
    format!("{x} {x}")
}

fn compare<T, U>(t: &T, u: &U) -> String
where
    T: Display + Clone,
    U: Clone + Debug,
{
    format!("{t} vs {u:?}")
}

fn make_iter() -> impl Iterator<Item = u32> {
    (1..4).map(|x| x * x)
}

fn main() {
    println!("{}", show_twice(7));
    println!("{}", compare(&"a", &vec![1, 2]));
    let v: Vec<u32> = make_iter().collect();
    println!("{v:?}");
}`, after: "`T: A + B` needs both traits; a `where` clause keeps long bounds readable. `impl Trait` in the **return** type means *some one type that implements it, which I won't name*: very useful for iterators and closures, whose real types are long or can't be written at all." },
      { t: "code", id: "ex-conditional", title: "Methods only for some types", code: C`use std::fmt::Display;

struct Pair<T> {
    x: T,
    y: T,
}

impl<T: Display + PartialOrd> Pair<T> {
    fn cmp_display(&self) {
        if self.x >= self.y {
            println!("The largest member is x = {}", self.x);
        } else {
            println!("The largest member is y = {}", self.y);
        }
    }
}

trait Shout {
    fn shout(&self) -> String;
}

impl<T: Display> Shout for T {
    fn shout(&self) -> String {
        self.to_string().to_uppercase() + "!"
    }
}

fn main() {
    Pair { x: 3, y: 9 }.cmp_display();
    println!("{} {}", "hey".shout(), 42.shout());
}`, after: "`impl<T: Display> Shout for T` is a **blanket implementation**: every type that implements `Display` now has `shout`. The standard library does the same to give every `Display` type a `to_string` method." },
      {
        t: "predict",
        id: "pr-bound",
        code: C`fn print_all<T>(items: &[T]) {
    for item in items {
        println!("{item}");
    }
}

fn main() {
    print_all(&[1, 2, 3]);
}`,
        options: ["1\n2\n3", "[1, 2, 3]", "It does not compile", "(nothing is printed)"],
        explain: "Inside `print_all` the compiler only knows what the bounds promise, and there are none: `T` might not implement `Display`. Add the bound `T: std::fmt::Display`. Rust checks a generic function once, on its own, not per call.",
        tag: "trait-bound",
      },

      { t: "h", id: "lifetimes", text: "Lifetimes" },
      { t: "p", text: "Every reference has a **lifetime**: the part of the program where it is valid. Usually the compiler works it out. But when a function takes several references and returns one, it can't tell which input the result borrows from, and so it can't check the caller. You tell it with a lifetime parameter:" },
      { t: "code", id: "ex-longest", title: "longest", code: C`fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() { x } else { y }
}

fn main() {
    let string1 = String::from("long string is long");
    let result;
    {
        let string2 = String::from("xyz");
        result = longest(string1.as_str(), string2.as_str());
        println!("The longest string is {result}");
    }
}`, after: "`'a` is a name for *some region of the program*. The signature says: both inputs live at least as long as `'a`, and so does the result. In practice the result may be used while **both** inputs are still alive. Lifetime annotations describe, they never change how long anything lives." },
      {
        t: "predict",
        id: "pr-lifetime",
        code: C`fn longest<'a>(x: &'a str, y: &'a str) -> &'a str {
    if x.len() > y.len() { x } else { y }
}

fn main() {
    let string1 = String::from("long string is long");
    let result;
    {
        let string2 = String::from("xyz");
        result = longest(string1.as_str(), string2.as_str());
    }
    println!("The longest string is {result}");
}`,
        options: ["The longest string is long string is long", "The longest string is xyz", "It does not compile", "then it panics"],
        explain: "We know `result` is `string1` here, but the compiler only uses the signature: the result may be either input, so it must not outlive `string2`, which is dropped at the `}`. *`string2` does not live long enough*.",
        tag: "lifetime",
      },
      { t: "code", id: "ex-struct-lifetime", title: "A struct that holds a reference", code: C`struct Excerpt<'a> {
    part: &'a str,
}

impl<'a> Excerpt<'a> {
    fn announce(&self, note: &str) -> &'a str {
        println!("Attention please: {note}");
        self.part
    }
}

fn main() {
    let novel = String::from("Call me Ishmael. Some years ago...");
    let first = novel.split('.').next().unwrap();
    let e = Excerpt { part: first };
    println!("{}", e.announce("an excerpt"));
}`, after: "A struct that holds a reference needs a lifetime parameter: an `Excerpt` can't outlive the text it points into." },
      { t: "note", kind: "tip", title: "Lifetime elision", text: ["You don't write lifetimes on most functions because of three rules: (1) each reference parameter gets its own lifetime; (2) if there is exactly one input lifetime, the output gets it; (3) in a method with `&self` or `&mut self`, the output gets the lifetime of `self`.", "Only when the rules leave the output's lifetime open (like in `longest`) must you write it. `'static` means *valid for the whole program*, like string literals. If the compiler suggests `'static`, first check whether you really want to return a reference at all."] },
      {
        t: "quiz",
        id: "q-generics",
        questions: [
          { q: "Why is a generic function as fast as a hand-written one?", options: ["The types are checked at run time", "The compiler makes a separate copy for each concrete type (monomorphization)", "Generics are always inlined", "It isn't: generics are slower"], answer: 1, explain: "Each use becomes ordinary, specialised code: there is no lookup at run time." },
          { q: "Which signature needs an explicit lifetime?", options: ["`fn first(s: &str) -> &str`", "`fn pick(a: &str, b: &str) -> &str`", "`fn len(s: &str) -> usize`", "`fn name(&self) -> &str`"], answer: 1, explain: "Two reference inputs and a reference output: elision can't tell which input the result borrows from. In the others rule 2 or 3 decides.", tag: "lifetime" },
          { q: "What does `fn f(x: impl Display)` mean?", options: ["x is a trait object", "x can be any type that implements `Display`; it is a shorter way to write a generic", "x must be a `String`", "x is displayed"], answer: 1, explain: "`impl Trait` in an argument is the same as `fn f<T: Display>(x: T)`.", tag: "trait-bound" },
          { q: "Can your crate implement the standard `Display` trait for the standard `Vec<T>`?", options: ["Yes", "No: neither the trait nor the type is yours (orphan rule)", "Only in tests", "Only with `unsafe`"], answer: 1, explain: "Wrap the `Vec` in your own type (a *newtype*, lesson 20) and implement `Display` for that." },
        ],
      },
      {
        t: "bug",
        id: "bug-lifetime",
        task: "Which line does the compiler reject?",
        code: C`fn first_word(text: &str) -> &str {
    text.split(' ').next().unwrap_or("")
}

fn main() {
    let word;
    {
        let line = String::from("hello world");
        word = first_word(&line);
    }
    println!("{word}");
}`,
        line: 9,
        explain: "By elision rule 2, `word` borrows from `line`, which is dropped at the `}` on line 10 while `word` is used on line 11 [@rb_lifetimes]. The error points at the borrow `&line`: *`line` does not live long enough*. Move the `println!` inside the block, or make `line` live longer.",
        tag: "lifetime",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-describe",
        title: "A trait with a default method",
        task: "Define a trait `Describe` with a required method `name(&self) -> String` and a default method `describe(&self) -> String` that returns `This is NAME.`. Implement it for a struct `Dog { name: String }` (only `name`) and for `i32` (`name` gives `the number N`, and `describe` is overridden to give `N is even.` or `N is odd.`). Then write a generic `fn describe_all<T: Describe>(items: &[T]) -> Vec<String>`.",
        starter: C`trait Describe {
    // name, and describe with a default
}

struct Dog {
    name: String,
}`,
        starterCompiles: false,
        tests: C`fn main() {
    let d = Dog { name: String::from("Rex") };
    assert_eq!(d.describe(), "This is Rex.");
    assert_eq!(3.name(), "the number 3");
    assert_eq!(4.describe(), "4 is even.");
    assert_eq!(describe_all(&[1, 2]), vec!["1 is odd.", "2 is even."]);
    assert_eq!(describe_all(&[Dog { name: String::from("Bo") }]), vec!["This is Bo."]);
    println!("All tests passed.");
}`,
        hints: ["A default method can call the required one: `format!(\"This is {}.\", self.name())`.", "`impl Describe for i32 { fn name(&self) -> String { … } fn describe(&self) -> String { … } }` — `self` is a `&i32`, so `*self % 2`.", "`items.iter().map(|x| x.describe()).collect()`, or a `for` loop that pushes into a `Vec`."],
        solution: C`trait Describe {
    fn name(&self) -> String;

    fn describe(&self) -> String {
        format!("This is {}.", self.name())
    }
}

struct Dog {
    name: String,
}

impl Describe for Dog {
    fn name(&self) -> String {
        self.name.clone()
    }
}

impl Describe for i32 {
    fn name(&self) -> String {
        format!("the number {self}")
    }
    fn describe(&self) -> String {
        let kind = if *self % 2 == 0 { "even" } else { "odd" };
        format!("{self} is {kind}.")
    }
}

fn describe_all<T: Describe>(items: &[T]) -> Vec<String> {
    let mut out = Vec::new();
    for item in items {
        out.push(item.describe());
    }
    out
}`,
        explainSolution: "Implementing your own trait for a foreign type like `i32` is allowed: the trait is yours.",
      },
      {
        t: "exercise",
        id: "ex-split-pair",
        title: "Slices with a lifetime",
        task: "Write `split_pair<'a>(text: &'a str, sep: char) -> Option<(&'a str, &'a str)>` that splits at the **first** `sep` and returns both parts (trimmed) as slices of the input, and `longest_line(text: &str) -> &str` that returns the longest line (the first one on a tie). No new `String`s.",
        starter: C`fn split_pair<'a>(text: &'a str, sep: char) -> Option<(&'a str, &'a str)> {
    todo!()
}

fn longest_line(text: &str) -> &str {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(split_pair("key = value", '='), Some(("key", "value")));
    assert_eq!(split_pair("a:b:c", ':'), Some(("a", "b:c")));
    assert_eq!(split_pair("none", '='), None);
    let text = String::from("short\na much longer line\nmid line");
    let long = longest_line(&text);
    assert_eq!(long, "a much longer line");
    assert_eq!(longest_line(""), "");
    assert_eq!(longest_line("ab\ncd"), "ab");
    println!("All tests passed.");
}`,
        hints: ["`text.find(sep)?` gives the byte index of the separator; `&text[..i]` and `&text[i + sep.len_utf8()..]` are the parts. (`split_once` exists too!)", "For `longest_line` no annotation is needed: elision gives the output the lifetime of the only input."],
        solution: C`fn split_pair<'a>(text: &'a str, sep: char) -> Option<(&'a str, &'a str)> {
    let (left, right) = text.split_once(sep)?;
    Some((left.trim(), right.trim()))
}

fn longest_line(text: &str) -> &str {
    let mut best = "";
    for line in text.lines() {
        if line.len() > best.len() {
            best = line;
        }
    }
    best
}`,
      },
      { t: "links", items: [["The book, chapter 10", "https://doc.rust-lang.org/book/ch10-00-generics.html", "Generic types, traits and lifetimes"]] },
    ],
  });

  /* ================================================================ 11. testing */
  Course.lessons.push({
    id: "testing",
    part: "abstraction",
    book: "11",
    title: "Writing automated tests",
    summary: "`#[test]`, `assert!` and friends, `should_panic`, `Result` tests, `cargo test` options, unit and integration tests.",
    intro: "Rust's type system catches a lot, but not whether `add(2, 2)` returns 4. Tests check behaviour, and Rust has them built in: functions marked `#[test]` are found, compiled and run by `cargo test` [@rb_tests].",
    goals: [
      "write tests with `#[test]`, `assert!`, `assert_eq!` and `assert_ne!`",
      "add custom failure messages",
      "test for panics with `#[should_panic(expected = …)]`",
      "write tests that return `Result` and use `?`",
      "control `cargo test`: filters, `--test-threads`, `--show-output`, `#[ignore]`",
      "organise unit tests (`#[cfg(test)] mod tests`) and integration tests (`tests/`)",
    ],
    ideas: [
      "Take the `Stack` from lesson 5 and give it a full test module: one test per method, plus one for popping an empty stack.",
      "Write a test that is ignored by default because it is slow (counting primes below 10 million), and run it with `cargo test -- --ignored`.",
      "Write an integration test in `tests/` for a small library crate with one public function. What can the test see, and what not?",
    ],
    blocks: [
      { t: "h", id: "anatomy", text: "The anatomy of a test" },
      { t: "code", id: "ex-test", title: "A test module", test: true, code: C`pub fn add(left: u64, right: u64) -> u64 {
    left + right
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn it_works() {
        assert_eq!(add(2, 2), 4);
    }

    #[test]
    fn bigger() {
        let r = add(100, 23);
        assert!(r > 100, "expected more than 100, got {r}");
    }
}`, after: "`#[cfg(test)]` compiles the module only for `cargo test`. `use super::*;` brings the code under test into the module. Each `#[test]` function runs in its own thread; a test fails when it panics [@rb_tests]. The output above is what `cargo test` prints for the test binary." },
      { t: "code", id: "ex-test-fail", title: "A failing test", test: true, code: C`pub fn greeting(name: &str) -> String {
    format!("Hello {name}!").replace("Hello ", "Hi ")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn greeting_contains_name() {
        let result = greeting("Carol");
        assert!(result.contains("Carol"), "greeting did not contain the name, value was '{result}'");
    }

    #[test]
    fn greeting_says_hello() {
        assert_eq!(greeting("Carol"), "Hello Carol!");
    }
}`, after: "`assert_eq!(left, right)` shows both values when they differ, so you see at once what went wrong. The values must implement `PartialEq` and `Debug`. Messages after the condition are formatted like `format!`." },
      {
        t: "quiz",
        id: "q-test-count",
        questions: [
          {
            q: "`cargo test` runs these three tests. Which one fails?",
            code: C`fn double(x: i32) -> i32 {
    x * 2
}

#[test]
fn a() {
    assert_eq!(double(2), 4);
}

#[test]
fn b() {
    assert_ne!(double(0), 0);
}

#[test]
fn c() {
    assert!(double(-1) < 0);
}`,
            options: ["`a`", "`b`", "`c`", "none of them"],
            answer: 1,
            explain: "`double(0)` is 0, and `assert_ne!` checks that its two values are **not** equal, so `b` fails with *assertion `left != right` failed* and shows both values (0 and 0).",
            tag: "assert-kinds",
          },
        ],
      },

      { t: "h", id: "panics", text: "Testing for panics and returning Result" },
      { t: "code", id: "ex-should-panic", title: "should_panic and Result", test: true, code: C`pub struct Guess {
    value: i32,
}

impl Guess {
    pub fn new(value: i32) -> Guess {
        if value < 1 {
            panic!("Guess value must be at least 1, got {value}.");
        } else if value > 100 {
            panic!("Guess value must be at most 100, got {value}.");
        }
        Guess { value }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    #[should_panic(expected = "at most 100")]
    fn greater_than_100() {
        Guess::new(200);
    }

    #[test]
    fn parse_works() -> Result<(), String> {
        let n: i32 = "42".parse().map_err(|e| format!("{e}"))?;
        if Guess::new(n).value == 42 { Ok(()) } else { Err(String::from("wrong value")) }
    }

    #[test]
    #[ignore = "slow"]
    fn expensive() {
        assert_eq!((1..=1_000_000u64).sum::<u64>(), 500_000_500_000);
    }
}`, after: "`#[should_panic]` passes when the test panics; `expected` makes sure it panics *for the right reason* (the message must contain that text). A test can return `Result<(), E>`: `Err` means failure, and you may use `?`. `#[ignore]` skips a test unless you ask for it." },
      { t: "table", head: ["Command", "What it does"], rows: [
        ["`cargo test`", "build and run all tests (also doc tests in `///` comments)"],
        ["`cargo test add`", "only tests whose name contains `add`"],
        ["`cargo test -- --test-threads=1`", "run the tests one after another (options after `--` go to the test program)"],
        ["`cargo test -- --show-output`", "also show what passing tests printed"],
        ["`cargo test -- --ignored` / `--include-ignored`", "run only the ignored tests / all of them"],
        ["`cargo test --test integration`", "only the integration test file `tests/integration.rs`"],
      ] },
      { t: "note", kind: "warn", text: "Tests run in parallel threads by default. Tests that share something (a file, an environment variable, the current directory) can then get in each other's way. Give each test its own file name, or run with `--test-threads=1`." },

      { t: "h", id: "organisation", text: "Unit tests and integration tests" },
      { t: "p", text: "**Unit tests** sit next to the code in a `#[cfg(test)] mod tests` and may test private functions too (a child module sees everything of its parent). **Integration tests** go in a `tests/` folder next to `src/`; each file there is a separate crate that uses your library like any other user would: only through its public API." },
      { t: "code", id: "ex-integration", title: "tests/integration_test.rs", run: false, code: C`use adder::add_two;

mod common;

#[test]
fn it_adds_two() {
    common::setup();
    assert_eq!(add_two(2), 4);
}` },
      { t: "p", text: "Shared helper code for integration tests goes in `tests/common/mod.rs` (not `tests/common.rs`, which Cargo would run as a test file of its own). A binary-only crate (just `src/main.rs`) can't be tested this way: that is one reason to keep the logic in `src/lib.rs` and only a thin `main.rs`, as the next lesson does." },
      {
        t: "quiz",
        id: "q-testing",
        questions: [
          { q: "What makes a test fail?", options: ["It returns a value", "It panics (or returns `Err`)", "It prints to stderr", "It takes more than a second"], answer: 1, explain: "Every failed assert panics; a test that returns `Result` can also fail with `Err`." },
          { q: "Why is the test module marked `#[cfg(test)]`?", options: ["So tests run faster", "So it is only compiled for `cargo test`, not into the normal program", "It is required for `assert!`", "So tests can see private functions"], answer: 1, explain: "Seeing private items comes from being a child module; `cfg(test)` keeps test code out of normal builds." },
          { q: "A `#[should_panic]` test passes even though the code panics for a different reason than you meant. How do you prevent that?", options: ["Add `expected = \"part of the message\"`", "Use `assert_ne!`", "Add `#[ignore]`", "Return `Result`"], answer: 0, explain: "With `expected`, the panic message must contain the given text.", tag: "assert-kinds" },
        ],
      },
      {
        t: "bug",
        id: "bug-test",
        task: "`cargo test` says `running 0 tests`. Which line is the cause?",
        kind: "logic",
        code: C`pub fn square(x: i32) -> i32 {
    x * x
}

#[cfg(test)]
mod tests {
    use super::*;

    fn square_of_three() {
        assert_eq!(square(3), 9);
    }
}`,
        line: 9,
        explain: "The function has no `#[test]` attribute above it, so the test runner doesn't know it is a test (and the compiler warns that it is never used).",
        fixed: C`pub fn square(x: i32) -> i32 {
    x * x
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn square_of_three() {
        assert_eq!(square(3), 9);
    }
}`,
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-roman",
        title: "Test first: Roman numerals",
        task: ["This time the tests come first. Write `to_roman(n: u32) -> String` for 1 to 3999 (`4` → `IV`, `1994` → `MCMXCIV`).", "When the test program passes, move the checks into a `#[cfg(test)] mod tests` with one `#[test]` per case, run `cargo test`, and add a `#[should_panic]` test for `to_roman(0)` (make the function panic for 0 and for numbers above 3999)."],
        starter: C`fn to_roman(n: u32) -> String {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(to_roman(1), "I");
    assert_eq!(to_roman(4), "IV");
    assert_eq!(to_roman(9), "IX");
    assert_eq!(to_roman(14), "XIV");
    assert_eq!(to_roman(40), "XL");
    assert_eq!(to_roman(1994), "MCMXCIV");
    assert_eq!(to_roman(3999), "MMMCMXCIX");
    assert!(std::panic::catch_unwind(|| to_roman(0)).is_err());
    println!("All tests passed.");
}`,
        hints: ["Use a table of pairs, from big to small, including the subtractive ones: `[(1000, \"M\"), (900, \"CM\"), (500, \"D\"), (400, \"CD\"), (100, \"C\"), …]`.", "For each pair: while `n >= value`, append the letters and subtract the value."],
        solution: C`fn to_roman(mut n: u32) -> String {
    assert!((1..=3999).contains(&n), "{n} can't be written in Roman numerals");
    let table = [
        (1000, "M"), (900, "CM"), (500, "D"), (400, "CD"),
        (100, "C"), (90, "XC"), (50, "L"), (40, "XL"),
        (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I"),
    ];
    let mut out = String::new();
    for (value, letters) in table {
        while n >= value {
            out.push_str(letters);
            n -= value;
        }
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn small() {
        assert_eq!(to_roman(4), "IV");
    }

    #[test]
    #[should_panic(expected = "can't be written")]
    fn zero() {
        to_roman(0);
    }
}`,
        explainSolution: "`std::panic::catch_unwind` in the test program catches a panic so the program can check it happened; in a test module, `#[should_panic]` does that for you. (The test program prints the panic message of `to_roman(0)` before `All tests passed.` — that is expected.)",
      },
      { t: "links", items: [["The book, chapter 11", "https://doc.rust-lang.org/book/ch11-00-testing.html", "Writing automated tests"]] },
    ],
  });

  /* ================================================================ 12. minigrep */
  Course.lessons.push({
    id: "minigrep",
    part: "abstraction",
    book: "12",
    title: "An I/O project: minigrep",
    summary: "Build a small grep: arguments, reading files, splitting into lib and main, tests first, environment variables and stderr.",
    intro: "Time to put the first part of the course together in a real command-line program: `minigrep QUERY FILE` prints the lines of the file that contain the query. The point is not grep itself, but how a Rust program is **structured**: small `main`, logic in a library, errors as values, and tests.",
    goals: [
      "read command-line arguments with `std::env::args`",
      "read a file with `fs::read_to_string`",
      "move the logic out of `main` into a `run` function in `lib.rs` that returns `Result`",
      "parse arguments into a `Config` with a function that returns `Result`",
      "write the search function test-first, including a case-insensitive version",
      "read an environment variable, and print errors to stderr with `eprintln!`",
    ],
    ideas: [
      "Add an option `-n` that prints line numbers before the matching lines.",
      "Add `-c` that only prints how many lines matched, and `-v` that prints the lines that do **not** match.",
      "Let minigrep read from standard input when no file is given, so it works in a pipe: `cat poem.txt | minigrep the`.",
    ],
    blocks: [
      { t: "h", id: "args", text: "Arguments and files" },
      { t: "code", id: "ex-args", title: "Reading the arguments", args: ["frog", "poem.txt"], code: C`use std::env;

fn main() {
    let args: Vec<String> = env::args().collect();
    println!("{} arguments", args.len());
    let query = &args[1];
    let file_path = &args[2];
    println!("Searching for {query}");
    println!("In file {file_path}");
}`, after: "`env::args()` is an iterator over the arguments; `collect()` makes a `Vec` of them (the type annotation tells it which collection). The first item is the program's own path, so the user's arguments start at index 1 [@rb_io]. With too few arguments this panics on an index: we'll fix that." },
      { t: "code", id: "ex-read-file", title: "Reading the file", args: ["the", "poem.txt"], files: { "poem.txt": "I'm nobody! Who are you?\nAre you nobody, too?\nThen there's a pair of us - don't tell!\nThey'd banish us, you know.\n\nHow dreary to be somebody!\nHow public, like a frog\nTo tell your name the livelong day\nTo an admiring bog!\n" }, code: C`use std::env;
use std::fs;

fn main() {
    let args: Vec<String> = env::args().collect();
    let file_path = &args[2];
    let contents = fs::read_to_string(file_path).expect("Should have been able to read the file");
    println!("{} lines, first: {:?}", contents.lines().count(), contents.lines().next());
}` },

      { t: "h", id: "refactor", text: "Refactoring: Config, run and errors" },
      { t: "p", text: "`main` now does everything: parse arguments, read, (soon) search, print, and it panics on any problem. The usual structure for a binary is: **`main.rs`** parses the input, calls `run`, and reports errors; **`lib.rs`** has the logic, returns `Result`s and can be tested." },
      { t: "code", id: "ex-config", title: "Parsing into a Config", args: ["needle"], code: C`use std::env;
use std::process;

struct Config {
    query: String,
    file_path: String,
}

impl Config {
    fn build(args: &[String]) -> Result<Config, &'static str> {
        if args.len() < 3 {
            return Err("not enough arguments");
        }
        let query = args[1].clone();
        let file_path = args[2].clone();
        Ok(Config { query, file_path })
    }
}

fn main() {
    let args: Vec<String> = env::args().collect();
    let config = Config::build(&args).unwrap_or_else(|err| {
        eprintln!("Problem parsing arguments: {err}");
        process::exit(1);
    });
    println!("Searching for {} in {}", config.query, config.file_path);
}`, exit: 1, after: "`build` returns a `Result` instead of panicking, because missing arguments are a user mistake, not a bug. `main` prints a friendly message to **stderr** with `eprintln!` and exits with code 1. The `clone`s are simple and cheap here; lesson 13 removes them with an iterator." },
      { t: "code", id: "ex-run", title: "src/main.rs and src/lib.rs", lang: "rust", run: false, code: C`// src/main.rs
use std::{env, process};
use minigrep::Config;

fn main() {
    let args: Vec<String> = env::args().collect();
    let config = Config::build(&args).unwrap_or_else(|err| {
        eprintln!("Problem parsing arguments: {err}");
        process::exit(1);
    });
    if let Err(e) = minigrep::run(config) {
        eprintln!("Application error: {e}");
        process::exit(1);
    }
}

// src/lib.rs
use std::error::Error;
use std::fs;

pub struct Config {
    pub query: String,
    pub file_path: String,
    pub ignore_case: bool,
}

pub fn run(config: Config) -> Result<(), Box<dyn Error>> {
    let contents = fs::read_to_string(config.file_path)?;
    let results = if config.ignore_case {
        search_case_insensitive(&config.query, &contents)
    } else {
        search(&config.query, &contents)
    };
    for line in results {
        println!("{line}");
    }
    Ok(())
}` },

      { t: "h", id: "search", text: "The search function, test first" },
      { t: "code", id: "ex-search-test", title: "Write the test, then make it pass", test: true, code: C`pub fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    let mut results = Vec::new();
    for line in contents.lines() {
        if line.contains(query) {
            results.push(line);
        }
    }
    results
}

pub fn search_case_insensitive<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    let query = query.to_lowercase();
    let mut results = Vec::new();
    for line in contents.lines() {
        if line.to_lowercase().contains(&query) {
            results.push(line);
        }
    }
    results
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn case_sensitive() {
        let query = "duct";
        let contents = "Rust:\nsafe, fast, productive.\nPick three.\nDuct tape.";
        assert_eq!(vec!["safe, fast, productive."], search(query, contents));
    }

    #[test]
    fn case_insensitive() {
        let query = "rUsT";
        let contents = "Rust:\nsafe, fast, productive.\nPick three.\nTrust me.";
        assert_eq!(vec!["Rust:", "Trust me."], search_case_insensitive(query, contents));
    }
}`, after: "The returned lines are slices of `contents`, so the result borrows from `contents` (not from `query`): that is what `'a` says. *Test-driven development*: write a failing test that describes the behaviour, write just enough code to pass it, then clean up with the test as a safety net." },
      {
        t: "predict",
        id: "pr-search",
        code: C`fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    contents.lines().filter(|line| line.contains(query)).collect()
}

fn main() {
    let text = "to be\nor not\nto be:\nthat is";
    let found = search("to", text);
    println!("{} {:?}", found.len(), found.last());
    println!("{:?}", search("", "a\nb"));
}`,
        explain: "Only `to be` and `to be:` contain `to` (`or not` has the letters, but as `ot`). The empty string is contained in every string, so both lines match the empty query: something to keep in mind when a user passes `\"\"`.",
        tag: "str-search",
      },

      { t: "h", id: "env", text: "Environment variables and stderr" },
      { t: "code", id: "ex-env", title: "IGNORE_CASE", code: C`use std::env;

fn main() {
    let ignore_case = env::var("IGNORE_CASE").is_ok();
    println!("ignore case: {ignore_case}");
    match env::var("MINIGREP_COLOR") {
        Ok(value) => println!("color: {value}"),
        Err(e) => println!("no MINIGREP_COLOR: {e}"),
    }
}`, after: "`env::var` returns a `Result`: `Ok` with the value when the variable is set. Run it as `IGNORE_CASE=1 cargo run -- to poem.txt` (in PowerShell: `$Env:IGNORE_CASE=1; cargo run -- to poem.txt`)." },
      { t: "p", text: "Normal output goes to **stdout** (`println!`), error messages to **stderr** (`eprintln!`) [@rb_io]. Then `cargo run -- to poem.txt > output.txt` puts the results in the file while errors still appear on the screen." },
      {
        t: "quiz",
        id: "q-minigrep",
        questions: [
          { q: "Why does `Config::build` return `Result` instead of calling `panic!`?", options: ["Panics are slow", "Wrong arguments are a normal user mistake: `main` should print a clear message, not a panic with a code location", "`main` can't handle panics", "Results are required for structs"], answer: 1, explain: "Panics are for bugs; user mistakes deserve a friendly message and an exit code.", tag: "panic-vs-result" },
          { q: "Why put the logic in `lib.rs`?", options: ["It compiles faster", "So it can be tested (also from integration tests), and `main` stays small", "Binaries can't have functions", "Cargo requires it"], answer: 1, explain: "A library crate can be used by tests and other programs; `main.rs` only glues input and output to it." },
          { q: "`search` returns `Vec<&'a str>`, tied to `contents`. What would go wrong if it were tied to `query` instead?", options: ["Nothing", "The compiler would refuse it: the lines are slices of `contents`, not of `query`", "It would be slower", "It would return copies"], answer: 1, explain: "The lifetime must describe where the returned references really point.", tag: "lifetime" },
        ],
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-search-n",
        title: "Search with line numbers",
        task: "Write `search_numbered<'a>(query: &str, contents: &'a str, ignore_case: bool) -> Vec<(usize, &'a str)>` that returns the matching lines with their line number (counting from 1).",
        starter: C`fn search_numbered<'a>(query: &str, contents: &'a str, ignore_case: bool) -> Vec<(usize, &'a str)> {
    todo!()
}`,
        tests: C`fn main() {
    let text = "Rust:\nsafe, fast, productive.\nPick three.\nTrust me.";
    assert_eq!(search_numbered("rust", text, false), vec![(4, "Trust me.")]);
    assert_eq!(search_numbered("rust", text, true), vec![(1, "Rust:"), (4, "Trust me.")]);
    assert_eq!(search_numbered("xyz", text, true), vec![]);
    assert_eq!(search_numbered("e", "a\nbe\nc\nde", false), vec![(2, "be"), (4, "de")]);
    println!("All tests passed.");
}`,
        hints: ["`for (i, line) in contents.lines().enumerate()`", "Lowercase the query once before the loop, and each line inside it when `ignore_case` is set."],
        solution: C`fn search_numbered<'a>(query: &str, contents: &'a str, ignore_case: bool) -> Vec<(usize, &'a str)> {
    let query = if ignore_case { query.to_lowercase() } else { query.to_string() };
    let mut results = Vec::new();
    for (i, line) in contents.lines().enumerate() {
        let found = if ignore_case { line.to_lowercase().contains(&query) } else { line.contains(&query) };
        if found {
            results.push((i + 1, line));
        }
    }
    results
}`,
      },
      {
        t: "exercise",
        id: "ex-config-flags",
        title: "Parsing flags",
        task: "Write `Config::build(args: &[String]) -> Result<Config, String>` for `minigrep [-i] [-n] QUERY FILE`: flags may come in any order before the query. Unknown flags give `Err(\"unknown flag -x\")`, and missing parts `Err(\"usage: minigrep [-i] [-n] QUERY FILE\")`.",
        starter: C`#[derive(Debug, PartialEq)]
struct Config {
    query: String,
    file_path: String,
    ignore_case: bool,
    numbers: bool,
}

impl Config {
    fn build(args: &[String]) -> Result<Config, String> {
        todo!()
    }
}`,
        tests: C`fn main() {
    let a = |s: &str| -> Vec<String> { s.split(' ').map(String::from).collect() };
    let c = Config::build(&a("minigrep -n -i to poem.txt")).unwrap();
    assert_eq!(c, Config { query: "to".into(), file_path: "poem.txt".into(), ignore_case: true, numbers: true });
    let c = Config::build(&a("minigrep frog poem.txt")).unwrap();
    assert!(!c.ignore_case && !c.numbers && c.query == "frog");
    assert_eq!(Config::build(&a("minigrep -x to poem.txt")), Err("unknown flag -x".to_string()));
    assert_eq!(Config::build(&a("minigrep -i to")), Err("usage: minigrep [-i] [-n] QUERY FILE".to_string()));
    println!("All tests passed.");
}`,
        hints: ["Skip the program name (`args.iter().skip(1)`), then loop: while the next argument starts with `-`, handle it as a flag.", "Then the next two arguments must exist: `let query = rest.next().ok_or(usage.clone())?;`"],
        solution: C`#[derive(Debug, PartialEq)]
struct Config {
    query: String,
    file_path: String,
    ignore_case: bool,
    numbers: bool,
}

impl Config {
    fn build(args: &[String]) -> Result<Config, String> {
        let usage = String::from("usage: minigrep [-i] [-n] QUERY FILE");
        let mut ignore_case = false;
        let mut numbers = false;
        let mut rest = args.iter().skip(1).peekable();
        while let Some(arg) = rest.next_if(|a| a.starts_with('-')) {
            match arg.as_str() {
                "-i" => ignore_case = true,
                "-n" => numbers = true,
                other => return Err(format!("unknown flag {other}")),
            }
        }
        let query = rest.next().ok_or(usage.clone())?.clone();
        let file_path = rest.next().ok_or(usage)?.clone();
        Ok(Config { query, file_path, ignore_case, numbers })
    }
}`,
        explainSolution: "`peekable` lets you look at the next item without taking it, and `next_if` takes it only when the condition holds. Lesson 13 is all about iterators like this.",
      },
      { t: "links", items: [["The book, chapter 12", "https://doc.rust-lang.org/book/ch12-00-an-io-project.html", "An I/O project: building a command line program"]] },
    ],
  });
})();
