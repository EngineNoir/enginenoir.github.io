/*
 * part5.js: lessons 13–15 of "Rust in depth" (chapters 13–15 of the book): closures and iterators;
 * more about Cargo and crates.io; smart pointers. The block format is described at the top of part1.js.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = (strings, ...values) => String.raw(strings, ...values).replace(/\\`/g, "`"); // \` writes a backtick

  /* ================================================================ 13. closures and iterators */
  Course.lessons.push({
    id: "closures",
    part: "functional",
    book: "13",
    title: "Closures and iterators",
    summary: "Anonymous functions that capture their surroundings, `Fn`/`FnMut`/`FnOnce`, and lazy iterator chains.",
    intro: "Rust borrows two ideas from functional programming. **Closures** are functions without a name that can use the variables around them. **Iterators** produce a sequence of values one at a time, and adapters like `map` and `filter` combine them into pipelines that compile to code as fast as a hand-written loop.",
    goals: [
      "write closures, with and without type annotations",
      "explain how a closure captures: by reference, by mutable reference, or by move",
      "tell `FnOnce`, `FnMut` and `Fn` apart",
      "use the `Iterator` trait and `next`",
      "chain adapters (`map`, `filter`, `enumerate`, `zip`, …) and finish with a consumer (`collect`, `sum`, `fold`, …)",
      "explain why iterators are lazy and zero-cost",
    ],
    ideas: [
      "Write `fn compose<A, B, C>(f: impl Fn(A) -> B, g: impl Fn(B) -> C) -> impl Fn(A) -> C`.",
      "Implement `Iterator` for a `Fibonacci` struct and print the first 20 even Fibonacci numbers with adapters only.",
      "Rewrite three loops from earlier lessons as iterator chains. Which ones get clearer, and which don't?",
    ],
    blocks: [
      { t: "h", id: "closures", text: "Closures" },
      { t: "code", id: "ex-closure", title: "Closures capture their environment", code: C`#[derive(Debug, Clone, Copy)]
enum Shirt {
    Red,
    Blue,
}

fn giveaway(preference: Option<Shirt>, most_stocked: Shirt) -> Shirt {
    preference.unwrap_or_else(|| most_stocked)
}

fn main() {
    let add_one = |x: i32| x + 1;
    let add_two = |x| x + 2;
    let offset = 10;
    let add_offset = |x| x + offset;
    println!("{} {} {}", add_one(1), add_two(1), add_offset(1));
    println!("{:?} {:?}", giveaway(Some(Shirt::Red), Shirt::Blue), giveaway(None, Shirt::Blue));
}`, after: "A closure is written `|parameters| body`. Types are usually inferred from the first use. Unlike a function, a closure can use variables from where it was made (`offset`, `most_stocked`): it **captures** them." },
      { t: "code", id: "ex-capture", title: "Three ways to capture", code: C`use std::thread;

fn main() {
    let list = vec![1, 2, 3];
    let only_borrows = || println!("borrowed: {list:?}");
    only_borrows();
    println!("still usable: {list:?}");

    let mut list2 = vec![1, 2, 3];
    let mut borrows_mutably = || list2.push(7);
    borrows_mutably();
    println!("changed: {list2:?}");

    let list3 = vec![1, 2, 3];
    thread::spawn(move || println!("from a thread: {list3:?}"))
        .join()
        .unwrap();
}`, after: "A closure captures each variable in the weakest way its body needs: a shared borrow, a mutable borrow, or by taking ownership [@rb_closures]. `move` forces taking ownership: needed when the closure may outlive the current function, as with a new thread (lesson 16). While `borrows_mutably` exists, nothing else may use `list2`." },
      { t: "table", head: ["Trait", "The closure…", "Can be called"], rows: [
        ["`FnOnce`", "moves a captured value out of its body", "once"],
        ["`FnMut`", "changes a captured value", "many times, but not at the same time"],
        ["`Fn`", "only reads (or captures nothing)", "many times, even at the same time"],
      ] },
      { t: "p", text: "Every closure implements `FnOnce`; those that don't move out also implement `FnMut`; those that don't change anything also implement `Fn`. Functions that take closures say which they need: `unwrap_or_else` takes an `FnOnce` (it calls it at most once), `sort_by_key` an `FnMut` (it calls it for every item)." },
      {
        t: "predict",
        id: "pr-fnmut",
        code: C`fn main() {
    let mut count = 0;
    let mut tick = || {
        count += 1;
        count
    };
    tick();
    tick();
    println!("{}", tick());
    println!("{count}");
}`,
        explain: "The closure borrows `count` mutably and adds 1 each call: the third call returns 3. After the last use of `tick` the borrow ends, so `count` can be printed: 3.",
        tag: "closure-capture",
      },
      {
        t: "predict",
        id: "pr-fnonce",
        code: C`fn main() {
    let name = String::from("Ferris");
    let consume = move || {
        let owned = name;
        println!("took {owned}");
    };
    consume();
    consume();
}`,
        options: ["took Ferris\ntook Ferris", "took Ferris", "It does not compile", "took Ferris\nthen it panics"],
        explain: "The body moves `name` out of the closure, so the closure is only `FnOnce`: after the first call there is nothing left to move. Calling it twice is a compile error (*closure cannot be invoked more than once*).",
        tag: "closure-capture",
      },
      { t: "code", id: "ex-sort-key", title: "Closures as arguments", code: C`#[derive(Debug)]
struct Rect {
    width: u32,
    height: u32,
}

fn main() {
    let mut list = [
        Rect { width: 10, height: 1 },
        Rect { width: 3, height: 5 },
        Rect { width: 7, height: 12 },
    ];
    let mut calls = 0;
    list.sort_by_key(|r| {
        calls += 1;
        r.width
    });
    println!("{:?}", list.iter().map(|r| r.width).collect::<Vec<_>>());
    println!("sorted with {calls} calls");
}` },

      { t: "h", id: "iterators", text: "Iterators" },
      { t: "code", id: "ex-next", title: "The Iterator trait", code: C`fn main() {
    let v = vec![1, 2, 3];
    let mut it = v.iter();
    println!("{:?}", it.next());
    println!("{:?}", it.next());
    println!("{:?}", it.next());
    println!("{:?}", it.next());
    let names = vec![String::from("a"), String::from("b")];
    let owned: Vec<String> = names.into_iter().collect();
    println!("{owned:?}");
}`, after: "The `Iterator` trait needs one method: `fn next(&mut self) -> Option<Self::Item>`, giving `None` at the end. `iter()` gives references, `iter_mut()` mutable references, `into_iter()` the values themselves (it consumes the collection). A `for` loop calls `into_iter` and `next` for you." },
      { t: "code", id: "ex-chain", title: "Adapters and consumers", code: C`fn main() {
    let v = vec![3, 8, 1, 9, 4];
    let doubled: Vec<i32> = v.iter().map(|x| x * 2).collect();
    let big: Vec<&i32> = v.iter().filter(|&&x| x > 3).collect();
    let total: i32 = v.iter().sum();
    let product = v.iter().fold(1, |acc, x| acc * x);
    let firsts: Vec<(usize, char)> = "rust".chars().enumerate().take(2).collect();
    let pairs: Vec<(i32, char)> = v.iter().copied().zip("abc".chars()).collect();
    println!("{doubled:?} {big:?} {total} {product}");
    println!("{firsts:?} {pairs:?}");
    println!("{:?} {:?}", v.iter().max(), v.iter().position(|&x| x == 9));
    println!("{}", v.iter().any(|&x| x > 8) && v.iter().all(|&x| x > 0));
}`, after: "**Adapters** (`map`, `filter`, `enumerate`, `zip`, `take`, `skip`, `rev`, `chain`, `flat_map`, …) turn an iterator into another iterator. **Consumers** (`collect`, `sum`, `count`, `fold`, `max`, `find`, `any`, …) run it. `filter` gets a reference to each item, so over `iter()` it sees `&&i32`; the pattern `|&&x|` takes both references off." },
      {
        t: "predict",
        id: "pr-lazy",
        code: C`fn main() {
    let v = vec![1, 2, 3];
    let it = v.iter().map(|x| {
        println!("visiting {x}");
        x * 10
    });
    println!("before");
    let out: Vec<i32> = it.filter(|x| *x > 10).collect();
    println!("{out:?}");
}`,
        explain: "Iterator adapters are **lazy**: making the `map` does nothing. Only `collect` pulls the items through, one at a time, so `before` comes first and then `visiting 1`, `visiting 2`, `visiting 3`. (The compiler even warns about unused iterators: *iterators are lazy and do nothing unless consumed*.)",
        tag: "iter-lazy",
      },
      { t: "code", id: "ex-own-iter", title: "Your own iterator", code: C`struct Countdown {
    n: u32,
}

impl Iterator for Countdown {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        if self.n == 0 {
            None
        } else {
            self.n -= 1;
            Some(self.n + 1)
        }
    }
}

fn main() {
    let c = Countdown { n: 5 };
    let v: Vec<u32> = c.filter(|x| x % 2 == 1).map(|x| x * x).collect();
    println!("{v:?}");
    let sum: u32 = Countdown { n: 3 }.zip(Countdown { n: 10 }.skip(1)).map(|(a, b)| a * b).sum();
    println!("{sum}");
}`, after: "Implement `next`, and every adapter and consumer of the standard library works on your type. `type Item = u32;` is an *associated type*: the type of the items (lesson 20)." },
      { t: "note", kind: "deeper", title: "Zero-cost", text: "An iterator chain is compiled into the same machine code as a well-written loop, sometimes better (bounds checks disappear, loops get unrolled) [@rb_perf]. The book compares the two versions of a search in minigrep: they run equally fast. So choose whichever reads better." },
      { t: "code", id: "ex-minigrep-iter", title: "minigrep with iterators", code: C`fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
    contents.lines().filter(|line| line.contains(query)).collect()
}

struct Config {
    query: String,
    file_path: String,
}

impl Config {
    fn build(mut args: impl Iterator<Item = String>) -> Result<Config, &'static str> {
        args.next();
        let query = args.next().ok_or("Didn't get a query string")?;
        let file_path = args.next().ok_or("Didn't get a file path")?;
        Ok(Config { query, file_path })
    }
}

fn main() {
    let args = ["minigrep", "fast", "poem.txt"].map(String::from).into_iter();
    let c = Config::build(args).unwrap();
    println!("{} in {}: {:?}", c.query, c.file_path, search(&c.query, "fast\nslow\nbreakfast"));
}`, after: "`Config::build` now takes ownership of the argument iterator (`env::args()` in the real program) and moves each `String` out: no more `clone`. `search` became one line without a mutable vector." },
      {
        t: "quiz",
        id: "q-iter",
        questions: [
          { q: "What does `v.iter().map(|x| x + 1);` (alone, as a statement) do?", options: ["Adds 1 to each item of `v`", "Nothing: the iterator is never consumed", "Returns a new vector", "Panics"], answer: 1, explain: "Adapters are lazy. You need a consumer such as `collect`, `sum` or a `for` loop.", tag: "iter-lazy" },
          { q: "`let r: Vec<_> = names.into_iter().collect();` What happens to `names`?", options: ["It is borrowed", "It is moved: `into_iter` consumes it", "It is cloned", "It becomes empty but usable"], answer: 1, explain: "`into_iter()` on a `Vec` takes ownership and yields the items by value.", tag: "move" },
          { q: "A function takes `f: impl Fn(i32) -> i32`. Can you pass a closure that does `count += 1`?", options: ["Yes", "No: it changes a capture, so it is only `FnMut`", "Only with `move`", "Only if `count` is a `u32`"], answer: 1, explain: "`Fn` closures may only read their captures; changing one makes it `FnMut`.", tag: "closure-capture" },
        ],
      },
      {
        t: "bug",
        id: "bug-iter",
        task: "This doesn't compile. Which line is wrong?",
        code: C`fn main() {
    let words = vec!["apple", "bob", "kayak", "rust"];
    let lengths = words.iter().map(|w| w.len());
    let total: usize = lengths.sum();
    let longest = lengths.max();
    println!("{total} {longest:?}");
}`,
        line: 5,
        explain: "`sum` takes the iterator **by value** and uses it up: an iterator can be walked through only once. `lengths` was moved on line 4, so line 5 fails with *use of moved value*. Make a new iterator for the second question.",
        fixed: C`fn main() {
    let words = vec!["apple", "bob", "kayak", "rust"];
    let total: usize = words.iter().map(|w| w.len()).sum();
    let longest = words.iter().map(|w| w.len()).max();
    println!("{total} {longest:?}");
}`,
        tag: "move",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-chains",
        title: "Iterator chains",
        task: "Write each function as **one** iterator chain, without `for` loops or `mut`: `sum_of_squares_of_odds(v: &[i64]) -> i64`, `capitalized(words: &[&str]) -> Vec<String>` (first letter upper case), and `word_lengths(text: &str) -> Vec<(String, usize)>` (each word in lower case with its length, skipping words shorter than 3).",
        starter: C`fn sum_of_squares_of_odds(v: &[i64]) -> i64 {
    todo!()
}

fn capitalized(words: &[&str]) -> Vec<String> {
    todo!()
}

fn word_lengths(text: &str) -> Vec<(String, usize)> {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(sum_of_squares_of_odds(&[1, 2, 3, 4, 5]), 35);
    assert_eq!(sum_of_squares_of_odds(&[]), 0);
    assert_eq!(capitalized(&["hello", "rust", ""]), vec!["Hello", "Rust", ""]);
    assert_eq!(word_lengths("The Rust Book is fun"), vec![("the".to_string(), 3), ("rust".to_string(), 4), ("book".to_string(), 4), ("fun".to_string(), 3)]);
    println!("All tests passed.");
}`,
        hints: ["`v.iter().filter(|&&x| x % 2 != 0).map(|x| x * x).sum()` — mind negative odd numbers: `x % 2 != 0` works for them, `x % 2 == 1` does not.", "For capitalizing: `let mut c = w.chars(); match c.next() { Some(f) => f.to_uppercase().chain(c).collect(), None => String::new() }`."],
        solution: C`fn sum_of_squares_of_odds(v: &[i64]) -> i64 {
    v.iter().filter(|&&x| x % 2 != 0).map(|x| x * x).sum()
}

fn capitalized(words: &[&str]) -> Vec<String> {
    words
        .iter()
        .map(|w| {
            let mut c = w.chars();
            match c.next() {
                Some(f) => f.to_uppercase().chain(c).collect(),
                None => String::new(),
            }
        })
        .collect()
}

fn word_lengths(text: &str) -> Vec<(String, usize)> {
    text.split_whitespace()
        .filter(|w| w.chars().count() >= 3)
        .map(|w| (w.to_lowercase(), w.chars().count()))
        .collect()
}`,
        explainSolution: "`to_uppercase` on a `char` returns an iterator (some letters become two, like `ß` → `SS`), which is why it is chained with the rest instead of pushed.",
      },
      {
        t: "exercise",
        id: "ex-counter",
        title: "Make a counter with a closure",
        task: "Write `make_counter(step: i32) -> impl FnMut() -> i32` that returns a closure; each call returns the next value: `step`, `2 * step`, `3 * step`, … And `apply_n(f: impl Fn(i32) -> i32, n: usize, x: i32) -> i32` that applies `f` to `x` `n` times.",
        starter: C`fn make_counter(step: i32) -> impl FnMut() -> i32 {
    move || todo!()
}

fn apply_n(f: impl Fn(i32) -> i32, n: usize, x: i32) -> i32 {
    todo!()
}`,
        tests: C`fn main() {
    let mut by3 = make_counter(3);
    assert_eq!(by3(), 3);
    assert_eq!(by3(), 6);
    let mut by1 = make_counter(1);
    assert_eq!(by1(), 1);
    assert_eq!(by3(), 9);
    assert_eq!(apply_n(|x| x * 2, 5, 1), 32);
    assert_eq!(apply_n(|x| x + 1, 0, 7), 7);
    println!("All tests passed.");
}`,
        hints: ["The closure needs its own state: `let mut current = 0;` before it, and `move` so the closure owns that variable.", "`(0..n).fold(x, |acc, _| f(acc))`"],
        solution: C`fn make_counter(step: i32) -> impl FnMut() -> i32 {
    let mut current = 0;
    move || {
        current += step;
        current
    }
}

fn apply_n(f: impl Fn(i32) -> i32, n: usize, x: i32) -> i32 {
    (0..n).fold(x, |acc, _| f(acc))
}`,
        explainSolution: "Each call of `make_counter` makes a new closure with its own `current`, so `by3` and `by1` don't share state.",
      },
      { t: "links", items: [["The book, chapter 13", "https://doc.rust-lang.org/book/ch13-00-functional-features.html", "Iterators and closures"], ["std::iter::Iterator", "https://doc.rust-lang.org/std/iter/trait.Iterator.html", "every adapter and consumer"]] },
    ],
  });

  /* ================================================================ 14. cargo and crates.io */
  Course.lessons.push({
    id: "cargo",
    part: "functional",
    book: "14",
    title: "More about Cargo and crates.io",
    summary: "Release profiles, documentation comments and doc tests, publishing, workspaces and `cargo install`.",
    intro: "Cargo does more than build and run. This lesson covers the parts you need when a project grows or when you share it: build profiles, documentation that is tested, publishing a crate, and **workspaces** for projects with several crates.",
    goals: [
      "change optimisation settings in `[profile.dev]` and `[profile.release]`",
      "write documentation comments (`///`, `//!`) with examples that run as tests",
      "shape a public API with `pub use`",
      "describe what publishing to crates.io involves and that it is permanent",
      "organise several crates in a workspace",
      "install binaries with `cargo install` and extend Cargo with subcommands",
    ],
    ideas: [
      "Turn one of your earlier exercises into a library crate with full documentation, and look at it with `cargo doc --open`.",
      "Make a workspace with a library `core` and two binaries that use it. Check that there is only one `Cargo.lock` and one `target/`.",
      "Write a doc example that is supposed to panic (with ```` ```should_panic ````) and one that is only compiled (```` ```no_run ````).",
    ],
    blocks: [
      { t: "h", id: "profiles", text: "Release profiles" },
      { t: "code", id: "ex-profile", title: "Cargo.toml", lang: "toml", run: false, code: C`[profile.dev]
opt-level = 1      # a little optimisation, even while developing

[profile.release]
opt-level = 3      # the default for release
lto = true         # optimise across crates: slower to build, faster program
codegen-units = 1
panic = "abort"    # no unwinding: smaller program` },
      { t: "p", text: "`cargo build` uses the `dev` profile (`opt-level = 0`: quick to compile), `cargo build --release` the `release` profile [@cargoprofiles]. You only write the settings you want to change. Remember that integer overflow checks are on in `dev` and off in `release`." },

      { t: "h", id: "docs", text: "Documentation comments" },
      { t: "code", id: "ex-doc", title: "src/lib.rs of a crate my_crate", run: false, code: C`//! # My Crate
//!
//! \`my_crate\` is a collection of utilities to make some calculations easier.

/// Adds one to the number given.
///
/// # Examples
///
/// \`\`\`
/// let answer = my_crate::add_one(5);
///
/// assert_eq!(6, answer);
/// \`\`\`
pub fn add_one(x: i32) -> i32 {
    x + 1
}` },
      { t: "p", text: "`///` documents the item after it, `//!` the item it is in (here the whole crate). The text is Markdown. `cargo doc --open` builds HTML documentation for your crate and all its dependencies. Common sections are **Examples**, **Panics**, **Errors** and **Safety** (for `unsafe` functions)." },
      { t: "note", kind: "tip", title: "Doc tests", text: "`cargo test` also compiles and runs the code blocks in your documentation (*doc tests*) [@rustdoctests]. So the examples in your docs can't silently go out of date: when the API changes, the doc test fails." },
      { t: "code", id: "ex-reexport", title: "A convenient public API with pub use", code: C`pub mod kinds {
    #[derive(Debug)]
    pub enum PrimaryColor {
        Red,
        Yellow,
        Blue,
    }
}

pub mod utils {
    use crate::kinds::PrimaryColor;

    pub fn mix(a: PrimaryColor, b: PrimaryColor) -> String {
        format!("a mix of {a:?} and {b:?}")
    }
}

pub use self::kinds::PrimaryColor;
pub use self::utils::mix;

fn main() {
    println!("{}", mix(PrimaryColor::Red, PrimaryColor::Yellow));
}`, after: "Inside the crate the code can be organised however suits *you*. `pub use` at the top re-exports the important items, so users write `art::mix` instead of `art::utils::mix`, and the front page of the documentation lists them." },

      { t: "h", id: "publish", text: "Publishing to crates.io" },
      { t: "olist", items: [
        "Make an account on crates.io (with GitHub) and run `cargo login` with your API token.",
        "Give the package a unique `name`, a `description` and a `license` (such as `\"MIT OR Apache-2.0\"`) in `Cargo.toml`.",
        "Run `cargo publish`. Every version is **permanent**: it can never be deleted or overwritten, so that builds that depend on it keep working [@cargopublish].",
        "For a new version, change `version` following [semantic versioning](https://semver.org) and publish again. `cargo yank --vers 1.0.1` stops new projects from choosing a broken version, without breaking projects that already use it.",
      ] },
      { t: "note", kind: "warn", text: "Never put secrets in a published crate: everything in the package folder that isn't excluded is uploaded and public forever. `cargo package --list` shows what would be included." },

      { t: "h", id: "workspaces", text: "Workspaces" },
      { t: "code", id: "ex-workspace", title: "A workspace", lang: "toml", run: false, code: C`# add/Cargo.toml (the workspace root)
[workspace]
resolver = "3"
members = ["adder", "add_one"]

# add/adder/Cargo.toml
[package]
name = "adder"
version = "0.1.0"
edition = "2024"

[dependencies]
add_one = { path = "../add_one" }` },
      { t: "p", text: "A **workspace** is a set of packages that share one `Cargo.lock` (so all use the same versions of dependencies) and one `target/` folder (so nothing is compiled twice) [@cargoworkspaces]. Run a member with `cargo run -p adder` and test one with `cargo test -p add_one`. Each member still lists its own dependencies." },

      { t: "h", id: "install", text: "cargo install and extensions" },
      { t: "p", text: "`cargo install ripgrep` downloads, builds and installs a binary crate into `~/.cargo/bin` (it should be on your `PATH`). Any program called `cargo-something` on your `PATH` can be run as `cargo something`: that's how tools like `cargo-watch` or `wasm-pack` (see the last two lessons) plug into Cargo." },
      {
        t: "quiz",
        id: "q-cargo",
        questions: [
          { q: "Where do doc tests come from?", options: ["the `tests/` folder", "code blocks in `///` documentation comments", "`#[test]` functions", "the README only"], answer: 1, explain: "`cargo test` compiles and runs the examples in documentation comments, so they stay correct." },
          { q: "You published version 1.0.1 with a serious bug. What can you do?", options: ["Delete it from crates.io", "Overwrite it with a fixed 1.0.1", "Publish 1.0.2 and `cargo yank` 1.0.1", "Nothing at all"], answer: 2, explain: "Published versions are permanent. Yanking stops new projects from picking it; existing `Cargo.lock` files keep working." },
          { q: "What do the members of a workspace share?", options: ["Their source code", "One `Cargo.lock` and one `target/` folder", "One version number", "Their dependencies, automatically"], answer: 1, explain: "Members share the lock file and build folder; each still declares its own dependencies." },
          { q: "What does `//!` document?", options: ["The next item", "The item that contains the comment (for example the whole crate at the top of `lib.rs`)", "Only private items", "Nothing: it is an ordinary comment"], answer: 1, explain: "`//!` is an inner doc comment, used at the top of a crate or module." },
        ],
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-doc-crate",
        title: "A documented mini library",
        task: ["Write a module `temperature` with `pub fn c_to_f(c: f64) -> f64` and `pub fn f_to_c(f: f64) -> f64`, each with a `///` comment that has an **Examples** section, and re-export both at the top with `pub use`.", "In a real library crate, `cargo test` would run your examples; here the test program checks the functions and the re-export."],
        starter: C`pub mod temperature {
    // documented functions here
}

// pub use ...`,
        starterCompiles: false,
        tests: C`fn main() {
    assert!((c_to_f(100.0) - 212.0).abs() < 1e-9);
    assert!((f_to_c(32.0) - 0.0).abs() < 1e-9);
    assert!((temperature::f_to_c(c_to_f(37.0)) - 37.0).abs() < 1e-9);
    println!("All tests passed.");
}`,
        hints: ["`pub use temperature::{c_to_f, f_to_c};`", "In an example in a doc comment you would write `my_crate::c_to_f(100.0)`, because doc tests use your crate from the outside."],
        solution: C`pub mod temperature {
    /// Converts degrees Celsius to degrees Fahrenheit.
    ///
    /// # Examples
    ///
    /// \`\`\`
    /// assert_eq!(my_crate::c_to_f(100.0), 212.0);
    /// \`\`\`
    pub fn c_to_f(c: f64) -> f64 {
        c * 9.0 / 5.0 + 32.0
    }

    /// Converts degrees Fahrenheit to degrees Celsius.
    ///
    /// # Examples
    ///
    /// \`\`\`
    /// assert_eq!(my_crate::f_to_c(212.0), 100.0);
    /// \`\`\`
    pub fn f_to_c(f: f64) -> f64 {
        (f - 32.0) * 5.0 / 9.0
    }
}

pub use temperature::{c_to_f, f_to_c};`,
      },
      { t: "links", items: [["The book, chapter 14", "https://doc.rust-lang.org/book/ch14-00-more-about-cargo.html", "More about Cargo and crates.io"], ["The Cargo Book", "https://doc.rust-lang.org/cargo/", "every setting of Cargo.toml"]] },
    ],
  });

  /* ================================================================ 15. smart pointers */
  Course.lessons.push({
    id: "smart",
    part: "functional",
    book: "15",
    title: "Smart pointers: Box, Rc, RefCell and Weak",
    summary: "Heap allocation with `Box`, `Deref` and `Drop`, shared ownership with `Rc`, interior mutability with `RefCell`, and reference cycles.",
    intro: "A **smart pointer** is a struct that acts like a reference but owns its data and adds a feature [@rb_smart]. `String` and `Vec` are smart pointers already. This lesson covers `Box<T>` (one owner, data on the heap), `Rc<T>` (several owners), `RefCell<T>` (borrow rules checked while running) and `Weak<T>` (a reference that doesn't keep its data alive).",
    goals: [
      "store data on the heap with `Box`, and make recursive types possible",
      "implement `Deref` and explain deref coercion",
      "use `Drop` to run code when a value goes away, and `drop()` to do it early",
      "share ownership with `Rc` and count references",
      "change data behind a shared reference with `RefCell`, and know when it panics",
      "avoid memory leaks from reference cycles with `Weak`",
    ],
    ideas: [
      "Build a binary search tree with `Option<Box<Node>>` children: `insert`, `contains` and an in-order traversal.",
      "Model a family tree where children have `Rc` to parents? Or parents to children? Decide which links should be `Weak` and test that nothing leaks with `Rc::strong_count`.",
      "Write a `MockMessenger` that records messages in a `RefCell<Vec<String>>` and use it to test code that only gets a `&dyn Messenger`.",
    ],
    blocks: [
      { t: "h", id: "box", text: "Box<T>" },
      { t: "code", id: "ex-box", title: "A recursive type needs a Box", code: C`#[derive(Debug)]
enum List {
    Cons(i32, Box<List>),
    Nil,
}

use List::{Cons, Nil};

fn sum(list: &List) -> i32 {
    match list {
        Cons(value, rest) => value + sum(rest),
        Nil => 0,
    }
}

fn main() {
    let b = Box::new(5);
    println!("b = {b}");
    let list = Cons(1, Box::new(Cons(2, Box::new(Cons(3, Box::new(Nil))))));
    println!("{list:?}");
    println!("sum {}", sum(&list));
}`, after: "`Box::new(5)` puts the 5 on the heap; the box (a pointer) is on the stack. A type that contains itself directly would have infinite size, so the compiler refuses `Cons(i32, List)`. A `Box` has a known size (one pointer), which breaks the chain." },
      { t: "code", id: "ex-recursive-error", title: "Without the Box", error: "compile", code: C`enum List {
    Cons(i32, List),
    Nil,
}

fn main() {}`, after: "The compiler explains the problem *and* suggests the fix: *insert some indirection (e.g., a `Box`, `Rc`, or `&`)*." },

      { t: "h", id: "deref", text: "Deref and Drop" },
      { t: "code", id: "ex-deref", title: "Your own smart pointer", code: C`use std::ops::Deref;

struct MyBox<T>(T);

impl<T> Deref for MyBox<T> {
    type Target = T;
    fn deref(&self) -> &T {
        &self.0
    }
}

fn hello(name: &str) {
    println!("Hello, {name}!");
}

struct Noisy(&'static str);

impl Drop for Noisy {
    fn drop(&mut self) {
        println!("dropping {}", self.0);
    }
}

fn main() {
    let x = 5;
    let y = MyBox(x);
    println!("{}", *y == 5);
    let m = MyBox(String::from("Rust"));
    hello(&m);
    let _a = Noisy("a");
    let b = Noisy("b");
    {
        let _c = Noisy("c");
    }
    drop(b);
    println!("end of main");
}`, after: "`Deref` makes `*y` work. **Deref coercion**: `&MyBox<String>` becomes `&String` and then `&str` automatically when a function wants a `&str`. `Drop` runs code when a value goes out of scope; values are dropped in reverse order of creation. You can't call `.drop()` yourself, but `std::mem::drop(value)` (in the prelude as `drop`) drops it early." },
      {
        t: "predict",
        id: "pr-drop",
        code: C`struct D(u8);

impl Drop for D {
    fn drop(&mut self) {
        println!("drop {}", self.0);
    }
}

fn main() {
    let _x = D(1);
    let _y = D(2);
    let _ = D(3);
    println!("main ends");
}`,
        explain: "`let _ = D(3);` doesn't bind the value to anything, so it is dropped at once, before `main ends`. (`let _y` *does* bind: a name starting with `_` only silences the unused warning.) At the end, `_y` and `_x` are dropped in reverse order: 2, then 1.",
        tag: "drop-order",
      },

      { t: "h", id: "rc", text: "Rc<T>: shared ownership" },
      { t: "code", id: "ex-rc", title: "Two lists share a tail", code: C`use std::rc::Rc;

#[derive(Debug)]
enum List {
    Cons(i32, Rc<List>),
    Nil,
}

use List::{Cons, Nil};

fn main() {
    let a = Rc::new(Cons(5, Rc::new(Cons(10, Rc::new(Nil)))));
    println!("count after creating a = {}", Rc::strong_count(&a));
    let _b = Cons(3, Rc::clone(&a));
    println!("count after creating b = {}", Rc::strong_count(&a));
    {
        let _c = Cons(4, Rc::clone(&a));
        println!("count after creating c = {}", Rc::strong_count(&a));
    }
    println!("count after c goes out of scope = {}", Rc::strong_count(&a));
}`, after: "`Rc` (*reference counted*) keeps a count of owners; the data is dropped when the count reaches 0. `Rc::clone(&a)` doesn't copy the data, it only adds 1 to the count. `Rc` gives only shared (read) access, and it is for one thread only; lesson 16 has `Arc` for threads." },

      { t: "h", id: "refcell", text: "RefCell<T>: interior mutability" },
      { t: "p", text: "Sometimes you know a change is safe, but the compiler can't prove it: a value has several owners, or a method takes `&self` but must update a cache. **`RefCell<T>`** moves the borrow rules from compile time to run time: `borrow()` and `borrow_mut()` hand out references and keep count; breaking the rules **panics** instead of failing to compile." },
      { t: "code", id: "ex-refcell", title: "A mock that records messages", code: C`use std::cell::RefCell;

trait Messenger {
    fn send(&self, msg: &str);
}

struct MockMessenger {
    sent: RefCell<Vec<String>>,
}

impl Messenger for MockMessenger {
    fn send(&self, msg: &str) {
        self.sent.borrow_mut().push(String::from(msg));
    }
}

fn check_quota(m: &dyn Messenger, used: u32, max: u32) {
    if used * 100 / max >= 90 {
        m.send("Urgent: over 90% of your quota");
    } else if used * 100 / max >= 75 {
        m.send("Warning: over 75% of your quota");
    }
}

fn main() {
    let mock = MockMessenger { sent: RefCell::new(vec![]) };
    check_quota(&mock, 80, 100);
    check_quota(&mock, 95, 100);
    check_quota(&mock, 10, 100);
    println!("{:?}", mock.sent.borrow());
}`, after: "`send` takes `&self` (the trait says so), yet the mock must change its list. The `RefCell` makes that possible. `borrow_mut()` returns a guard that counts as a mutable borrow until it is dropped." },
      {
        t: "predict",
        id: "pr-refcell",
        code: C`use std::cell::RefCell;

fn main() {
    let cell = RefCell::new(vec![1]);
    let reader = cell.borrow();
    println!("len {}", reader.len());
    cell.borrow_mut().push(2);
    println!("len {}", reader.len());
}`,
        options: ["len 1\nlen 2", "len 1\nlen 1", "len 1\nthen it panics", "It does not compile"],
        explain: "It compiles: `RefCell` checks borrows only while running. `reader` is still alive when `borrow_mut` is called, so the second borrow fails with *already borrowed: BorrowMutError* and the program panics.",
        tag: "refcell-panic",
      },
      { t: "code", id: "ex-rc-refcell", title: "Rc<RefCell<T>>: shared and changeable", code: C`use std::cell::RefCell;
use std::rc::Rc;

#[derive(Debug)]
struct Account {
    owner: String,
    balance: i64,
}

fn main() {
    let shared = Rc::new(RefCell::new(Account { owner: String::from("Ada"), balance: 100 }));
    let handle_a = Rc::clone(&shared);
    let handle_b = Rc::clone(&shared);
    handle_a.borrow_mut().balance += 50;
    handle_b.borrow_mut().balance -= 30;
    println!("{:?}", shared.borrow());
    println!("{} owners", Rc::strong_count(&shared));
}`, after: "`Rc` gives several owners, `RefCell` lets any of them change the value. This combination is common in single-threaded code such as graphs and GUIs; the threaded version is `Arc<Mutex<T>>`." },

      { t: "h", id: "weak", text: "Reference cycles and Weak<T>" },
      { t: "p", text: "Two `Rc`s that point at each other keep each other's count above 0 for ever: a **memory leak**. Rust's safety guarantees don't include *no leaks* [@rb_cycles; @refbehavior]. The fix is to make one direction **`Weak`**: a `Weak` doesn't own, and `upgrade()` gives an `Option<Rc<T>>` that is `None` once the data is gone." },
      { t: "code", id: "ex-weak", title: "A tree with parent links", code: C`use std::cell::RefCell;
use std::rc::{Rc, Weak};

#[derive(Debug)]
struct Node {
    value: i32,
    parent: RefCell<Weak<Node>>,
    children: RefCell<Vec<Rc<Node>>>,
}

fn main() {
    let leaf = Rc::new(Node { value: 3, parent: RefCell::new(Weak::new()), children: RefCell::new(vec![]) });
    println!("leaf parent = {:?}", leaf.parent.borrow().upgrade().map(|p| p.value));
    {
        let branch = Rc::new(Node { value: 5, parent: RefCell::new(Weak::new()), children: RefCell::new(vec![Rc::clone(&leaf)]) });
        *leaf.parent.borrow_mut() = Rc::downgrade(&branch);
        println!("leaf parent = {:?}", leaf.parent.borrow().upgrade().map(|p| p.value));
        println!("branch strong = {}, weak = {}", Rc::strong_count(&branch), Rc::weak_count(&branch));
        println!("leaf strong = {}, weak = {}", Rc::strong_count(&leaf), Rc::weak_count(&leaf));
    }
    println!("leaf parent = {:?}", leaf.parent.borrow().upgrade().map(|p| p.value));
    println!("leaf strong = {}", Rc::strong_count(&leaf));
}`, after: "Parents own their children (`Rc`), children only point back (`Weak`). When `branch` goes out of scope its strong count reaches 0, it is dropped, and the leaf's `upgrade()` returns `None`." },
      {
        t: "quiz",
        id: "q-smart",
        questions: [
          { q: "Which type lets several parts of a single-threaded program own the same value?", options: ["`Box<T>`", "`Rc<T>`", "`RefCell<T>`", "`&mut T`"], answer: 1, explain: "`Rc` counts owners. `Box` has exactly one owner; `RefCell` is about mutability, not ownership.", tag: "rc-refcell" },
          { q: "What happens when you break the borrowing rules with a `RefCell`?", options: ["A compile error", "A panic while running", "Undefined behaviour", "Nothing, `RefCell` has no rules"], answer: 1, explain: "The same rules apply, but they are checked at run time.", tag: "refcell-panic" },
          { q: "What does `Rc::clone(&a)` copy?", options: ["The whole value", "Nothing but the pointer: it adds 1 to the reference count", "Only the first level", "It moves `a`"], answer: 1, explain: "That's why the book prefers `Rc::clone(&a)` over `a.clone()`: it makes clear that this clone is cheap.", tag: "rc-refcell" },
          { q: "Why can't you write `enum Tree { Node(i32, Tree, Tree), Leaf }`?", options: ["Enums can't hold themselves", "The type would have infinite size; a `Box` (or another pointer) gives it a known size", "Two fields of the same type are not allowed", "It needs `#[derive(Debug)]`"], answer: 1, explain: "Use `Node(i32, Box<Tree>, Box<Tree>)`." },
        ],
      },
      {
        t: "bug",
        id: "bug-rc-mut",
        task: "Which line doesn't compile?",
        code: C`use std::rc::Rc;

fn main() {
    let scores = Rc::new(vec![10, 20]);
    let other = Rc::clone(&scores);
    other.push(30);
    println!("{:?}", scores);
}`,
        line: 6,
        explain: "`Rc` only gives shared access, so its contents can't be changed: *cannot borrow data in an `Rc` as mutable*. Wrap the value: `Rc::new(RefCell::new(vec![10, 20]))` and `other.borrow_mut().push(30)`.",
        fixed: C`use std::cell::RefCell;
use std::rc::Rc;

fn main() {
    let scores = Rc::new(RefCell::new(vec![10, 20]));
    let other = Rc::clone(&scores);
    other.borrow_mut().push(30);
    println!("{:?}", scores.borrow());
}`,
        tag: "rc-refcell",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-bst",
        title: "A binary search tree",
        task: "Complete the tree: `insert` (ignore duplicates), `contains`, `len` and `in_order` (the values sorted, as a `Vec<i32>`). Children are `Option<Box<Node>>`.",
        starter: C`#[derive(Debug, Default)]
struct Tree {
    root: Option<Box<Node>>,
}

#[derive(Debug)]
struct Node {
    value: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

impl Tree {
    fn insert(&mut self, value: i32) {
        todo!()
    }
    fn contains(&self, value: i32) -> bool {
        todo!()
    }
    fn len(&self) -> usize {
        todo!()
    }
    fn in_order(&self) -> Vec<i32> {
        todo!()
    }
}`,
        tests: C`fn main() {
    let mut t = Tree::default();
    for v in [8, 3, 10, 1, 6, 14, 4, 7, 13, 6] {
        t.insert(v);
    }
    assert_eq!(t.len(), 9);
    assert!(t.contains(13) && t.contains(1) && !t.contains(5));
    assert_eq!(t.in_order(), vec![1, 3, 4, 6, 7, 8, 10, 13, 14]);
    assert_eq!(Tree::default().in_order(), Vec::<i32>::new());
    println!("All tests passed.");
}`,
        hints: ["For `insert`, walk down with a mutable reference to an `Option<Box<Node>>`: `let mut slot = &mut self.root; while let Some(node) = slot { slot = if value < node.value { &mut node.left } else { … }; }` and finally `*slot = Some(Box::new(Node { … }))`.", "`len` and `in_order` are easiest as recursive helper functions on `&Option<Box<Node>>`."],
        solution: C`#[derive(Debug, Default)]
struct Tree {
    root: Option<Box<Node>>,
}

#[derive(Debug)]
struct Node {
    value: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

impl Tree {
    fn insert(&mut self, value: i32) {
        let mut slot = &mut self.root;
        while let Some(node) = slot {
            if value == node.value {
                return;
            }
            slot = if value < node.value { &mut node.left } else { &mut node.right };
        }
        *slot = Some(Box::new(Node { value, left: None, right: None }));
    }

    fn contains(&self, value: i32) -> bool {
        let mut current = &self.root;
        while let Some(node) = current {
            if value == node.value {
                return true;
            }
            current = if value < node.value { &node.left } else { &node.right };
        }
        false
    }

    fn len(&self) -> usize {
        fn count(n: &Option<Box<Node>>) -> usize {
            match n {
                Some(node) => 1 + count(&node.left) + count(&node.right),
                None => 0,
            }
        }
        count(&self.root)
    }

    fn in_order(&self) -> Vec<i32> {
        fn walk(n: &Option<Box<Node>>, out: &mut Vec<i32>) {
            if let Some(node) = n {
                walk(&node.left, out);
                out.push(node.value);
                walk(&node.right, out);
            }
        }
        let mut out = Vec::new();
        walk(&self.root, &mut out);
        out
    }
}`,
        explainSolution: "The `insert` loop is a classic of the borrow checker: `slot` is re-borrowed one level deeper each round, and at the end it points at the empty place where the new node belongs.",
      },
      {
        t: "exercise",
        id: "ex-shared-log",
        title: "A shared log",
        task: "Write a struct `Logger { lines: Rc<RefCell<Vec<String>>> }` with `new()`, `log(&self, msg: &str)` (note: `&self`!), `handle(&self) -> Logger` that returns a second logger writing to the **same** lines, and `lines(&self) -> Vec<String>`.",
        starter: C`use std::cell::RefCell;
use std::rc::Rc;

struct Logger {
    lines: Rc<RefCell<Vec<String>>>,
}

impl Logger {
    fn new() -> Logger {
        todo!()
    }
    fn log(&self, msg: &str) {
        todo!()
    }
    fn handle(&self) -> Logger {
        todo!()
    }
    fn lines(&self) -> Vec<String> {
        todo!()
    }
}`,
        tests: C`fn main() {
    let main_log = Logger::new();
    let db_log = main_log.handle();
    main_log.log("start");
    db_log.log("connected");
    main_log.log("stop");
    assert_eq!(main_log.lines(), vec!["start", "connected", "stop"]);
    assert_eq!(db_log.lines().len(), 3);
    assert_eq!(Rc::strong_count(&main_log.lines), 2);
    drop(db_log);
    assert_eq!(Rc::strong_count(&main_log.lines), 1);
    println!("All tests passed.");
}`,
        hints: ["`new`: `Logger { lines: Rc::new(RefCell::new(Vec::new())) }`", "`handle`: `Logger { lines: Rc::clone(&self.lines) }`; `lines`: `self.lines.borrow().clone()`."],
        solution: C`use std::cell::RefCell;
use std::rc::Rc;

struct Logger {
    lines: Rc<RefCell<Vec<String>>>,
}

impl Logger {
    fn new() -> Logger {
        Logger { lines: Rc::new(RefCell::new(Vec::new())) }
    }
    fn log(&self, msg: &str) {
        self.lines.borrow_mut().push(msg.to_string());
    }
    fn handle(&self) -> Logger {
        Logger { lines: Rc::clone(&self.lines) }
    }
    fn lines(&self) -> Vec<String> {
        self.lines.borrow().clone()
    }
}`,
      },
      { t: "links", items: [["The book, chapter 15", "https://doc.rust-lang.org/book/ch15-00-smart-pointers.html", "Smart pointers"]] },
    ],
  });
})();
