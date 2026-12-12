/*
 * part3.js: lessons 7–9 of "Rust in depth" (chapters 7–9 of the book): packages, crates and modules;
 * common collections; error handling. The block format is described at the top of part1.js.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = (strings, ...values) => String.raw(strings, ...values).replace(/\\`/g, "`"); // \` writes a backtick

  /* ================================================================ 7. modules */
  Course.lessons.push({
    id: "modules",
    part: "organise",
    book: "7",
    title: "Packages, crates and modules",
    summary: "Split a project into modules and files, control what is public, and bring names in with `use`.",
    intro: "As a program grows, you group related code and hide details. Rust's **module system** has a few parts: *packages* (a `Cargo.toml`), *crates* (a library or a program), *modules* (namespaces inside a crate) and *paths* (how you name an item) [@rb_modules].",
    goals: [
      "tell a package, a binary crate and a library crate apart",
      "declare modules inline and in files (`mod x;` → `x.rs`)",
      "make items public with `pub`, and know what stays private",
      "write paths with `crate::`, `super::` and `self::`",
      "bring names into scope with `use`, `as`, nested paths and `pub use`",
    ],
    ideas: [
      "Split one of your earlier programs into `main.rs` and a library `lib.rs` with two modules. Which items must become `pub`?",
      "Make a module `geometry` with submodules `shapes` and `units`, and re-export the most used types at the top with `pub use`.",
      "Write a struct with a private field and a public `new` that checks the value (for example a `Percentage` from 0 to 100).",
    ],
    blocks: [
      { t: "h", id: "crates", text: "Packages and crates" },
      { t: "list", items: [
        "A **crate** is the unit the compiler works on: either a **binary crate** (a program with `main`) or a **library crate** (code for other crates, no `main`).",
        "A **package** is a folder with a `Cargo.toml` that builds one or more crates: at most one library and any number of binaries [@rb_modules].",
        "By convention `src/main.rs` is the root of the binary crate and `src/lib.rs` the root of the library crate, both named after the package. More binaries go in `src/bin/`.",
      ] },
      { t: "code", id: "ex-tree", title: "A package with a library and a program", lang: "text", run: false, code: C`restaurant/
├── Cargo.toml
└── src/
    ├── main.rs            binary crate: uses restaurant::...
    ├── lib.rs             library crate root: mod front_of_house; ...
    ├── front_of_house.rs  the module front_of_house
    └── front_of_house/
        └── hosting.rs     its submodule hosting` },
      { t: "p", text: "`mod front_of_house;` (with a semicolon) in `lib.rs` tells the compiler to load the module from `src/front_of_house.rs`. Inside that file, `pub mod hosting;` loads `src/front_of_house/hosting.rs`. You declare each module **once**, in its parent; other files refer to it with a path, not with another `mod`." },

      { t: "h", id: "privacy", text: "Modules and privacy" },
      { t: "code", id: "ex-mod", title: "Modules inline", code: C`mod front_of_house {
    pub mod hosting {
        pub fn add_to_waitlist(name: &str) {
            println!("{name} is on the list");
            seat_later();
        }

        fn seat_later() {
            println!("(seating later)");
        }
    }
}

pub fn eat_at_restaurant() {
    crate::front_of_house::hosting::add_to_waitlist("Ada");
    front_of_house::hosting::add_to_waitlist("Bob");
}

fn main() {
    eat_at_restaurant();
}`, after: "Everything is **private by default**: visible only in its own module and the modules inside it. `pub` makes an item visible to the parent. A path can be **absolute** (from `crate::`) or **relative** (from the current module). `front_of_house` itself needs no `pub` here, because `eat_at_restaurant` is in the same (root) module." },
      {
        t: "predict",
        id: "pr-private",
        code: C`mod kitchen {
    pub fn cook() {
        println!("cooking");
    }
    fn clean() {
        println!("cleaning");
    }
}

fn main() {
    kitchen::cook();
    kitchen::clean();
}`,
        options: ["cooking\ncleaning", "cooking", "It does not compile", "cooking\nthen it panics"],
        explain: "`clean` is private to `kitchen`, so `main` (outside it) can't call it: *function `clean` is private*.",
        tag: "privacy",
      },
      { t: "code", id: "ex-struct-privacy", title: "Structs and enums", code: C`mod back_of_house {
    pub struct Breakfast {
        pub toast: String,
        fruit: String,
    }

    impl Breakfast {
        pub fn summer(toast: &str) -> Breakfast {
            Breakfast { toast: String::from(toast), fruit: String::from("peaches") }
        }
        pub fn fruit(&self) -> &str {
            &self.fruit
        }
    }

    pub enum Appetizer {
        Soup,
        Salad,
    }

    pub fn order_again() -> String {
        super::greeting()
    }
}

fn greeting() -> String {
    String::from("welcome back")
}

fn main() {
    let mut meal = back_of_house::Breakfast::summer("rye");
    meal.toast = String::from("wheat");
    println!("{} toast with {}", meal.toast, meal.fruit());
    let _a = back_of_house::Appetizer::Soup;
    println!("{}", back_of_house::order_again());
}`, after: "A `pub struct` still has **private fields** unless each one says `pub`. Then code outside can't build it with `Breakfast { … }`: it must use a public function like `summer`. That is how you keep rules about a value in one place. The variants of a `pub enum` are all public. `super::` goes to the parent module." },

      { t: "h", id: "use", text: "use, as and re-exports" },
      { t: "code", id: "ex-use", title: "Bringing paths into scope", code: C`use std::collections::HashMap;
use std::fmt::Result;
use std::io::Result as IoResult;
use std::cmp::{max, min};

mod shapes {
    pub mod round {
        pub fn circle_area(r: f64) -> f64 {
            std::f64::consts::PI * r * r
        }
    }
    pub use self::round::circle_area;
}

use shapes::circle_area;

fn main() {
    let mut map = HashMap::new();
    map.insert("a", 1);
    println!("{:?} {} {}", map.get("a"), max(3, 7), min(3, 7));
    println!("{:.2}", circle_area(1.0));
    let _ok: Result = Ok(());
    let _io: IoResult<()> = Ok(());
}`, after: "The usual style: `use` the **parent module** of a function (`hosting::add_to_waitlist()`, so you see it's not local), but the **full path** of structs, enums and traits (`HashMap`). Two items with the same name can be told apart with `as`. `{max, min}` brings in several at once. `pub use` *re-exports* a name, so users can write `shapes::circle_area` without knowing about `round`." },
      { t: "note", kind: "tip", text: "`use std::collections::*;` brings in everything public from a module (the *glob* operator). It is mostly used in tests (`use super::*;`) and in *preludes*; elsewhere it makes it hard to see where a name comes from." },
      {
        t: "quiz",
        id: "q-modules",
        questions: [
          { q: "`src/lib.rs` contains `mod network;`. Where does the compiler look for the module's code?", options: ["`src/network.rs` (or `src/network/mod.rs`)", "`network/lib.rs`", "In `Cargo.toml`", "Nowhere: `mod` without a body is an error"], answer: 0, explain: "`mod name;` loads the module from `name.rs` next to the parent (the older style `name/mod.rs` still works)." },
          { q: "A `pub struct Config { path: String }` lives in a module. Can `main` write `Config { path: … }`?", options: ["Yes, the struct is public", "No: the field `path` is private, so only code in the module can build it", "Only with `use`", "Only in tests"], answer: 1, explain: "Fields are private unless marked `pub`, even in a public struct.", tag: "privacy" },
          { q: "What does `super::helper()` call?", options: ["`helper` in the parent module", "`helper` in the standard library", "the method `helper` of the struct", "`helper` in the crate root, always"], answer: 0, explain: "`super` is the parent module, like `..` in a file path." },
        ],
      },
      {
        t: "bug",
        id: "bug-mod",
        task: "This does not compile. Which line needs to change?",
        code: C`mod garden {
    pub mod vegetables {
        fn harvest() -> u32 {
            42
        }
    }
}

fn main() {
    println!("{}", garden::vegetables::harvest());
}`,
        line: 3,
        explain: "The module `vegetables` is public, but the function inside it is not. Mark it: `pub fn harvest()`. Making a module `pub` does not make its contents public.",
        tag: "privacy",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-percent",
        title: "A checked type in a module",
        task: "Make a module `score` with a public struct `Percent` whose field is **private**. It has `pub fn new(value: u8) -> Option<Percent>` (`None` above 100) and `pub fn value(&self) -> u8`. Outside the module there must be no way to make a `Percent` of 150.",
        starter: C`mod score {
    pub struct Percent {
        value: u8,
    }

    impl Percent {
        // new and value
    }
}`,
        starterCompiles: false,
        tests: C`use score::Percent;

fn main() {
    assert_eq!(Percent::new(50).map(|p| p.value()), Some(50));
    assert_eq!(Percent::new(100).map(|p| p.value()), Some(100));
    assert!(Percent::new(101).is_none());
    assert!(Percent::new(255).is_none());
    println!("All tests passed.");
}`,
        hints: ["Both functions must be `pub`, or `main` can't call them.", "`if value <= 100 { Some(Percent { value }) } else { None }`"],
        solution: C`mod score {
    pub struct Percent {
        value: u8,
    }

    impl Percent {
        pub fn new(value: u8) -> Option<Percent> {
            if value <= 100 { Some(Percent { value }) } else { None }
        }

        pub fn value(&self) -> u8 {
            self.value
        }
    }
}`,
        explainSolution: "Because `value` is private, `Percent { value: 150 }` outside the module is a compile error. Every `Percent` in the program went through `new`, so every one is valid: the type itself carries the guarantee.",
      },
      { t: "links", items: [["The book, chapter 7", "https://doc.rust-lang.org/book/ch07-00-managing-growing-projects-with-packages-crates-and-modules.html", "Packages, crates and modules"]] },
    ],
  });

  /* ================================================================ 8. collections */
  Course.lessons.push({
    id: "collections",
    part: "organise",
    book: "8",
    title: "Common collections: Vec, String and HashMap",
    summary: "Growable lists, UTF-8 text and key–value maps, and the borrow rules that come with them.",
    intro: "Arrays and tuples have a fixed size. The standard library's **collections** live on the heap and can grow: `Vec<T>` for lists, `String` for text and `HashMap<K, V>` for lookups. They are used in almost every program.",
    goals: [
      "create, read, change and iterate over a `Vec`",
      "choose between indexing (`v[i]`, may panic) and `get` (an `Option`)",
      "build and concatenate `String`s, and explain why you can't index them",
      "iterate over text as `chars` or `bytes`",
      "use `HashMap` with `insert`, `get` and the `entry` API",
    ],
    ideas: [
      "Given a list of integers, return the median and the mode (the most common value; use a `HashMap`).",
      "Convert words to *pig latin*: `first` → `irst-fay`, `apple` → `apple-hay`. Mind UTF-8!",
      "Keep a company directory: text commands like `Add Sally to Engineering`, then print everyone per department, sorted.",
    ],
    blocks: [
      { t: "h", id: "vec", text: "Vectors" },
      { t: "code", id: "ex-vec", title: "Vec basics", code: C`fn main() {
    let mut v: Vec<i32> = Vec::new();
    v.push(5);
    v.push(6);
    let w = vec![1, 2, 3, 4, 5];
    let third: &i32 = &w[2];
    println!("{third} {:?} {:?}", w.get(2), w.get(100));
    for x in &mut v {
        *x += 50;
    }
    for (i, x) in w.iter().enumerate().skip(3) {
        println!("w[{i}] = {x}");
    }
    println!("{v:?} {} {:?}", v.len(), v.pop());
}`, after: "`vec![…]` makes a vector with items. `&w[2]` panics when the index is too big; `w.get(2)` returns an `Option` instead. Iterate with `&v` to read and `&mut v` to change: `*x` is the item behind the mutable reference." },
      {
        t: "predict",
        id: "pr-vec-get",
        code: C`fn main() {
    let v = vec![10, 20, 30];
    match v.get(5) {
        Some(x) => println!("got {x}"),
        None => println!("nothing at 5"),
    }
    let y = v[5];
    println!("{y}");
}`,
        options: ["nothing at 5\n0", "nothing at 5\nthen it panics", "It does not compile", "got 0\n0"],
        explain: "`get` handles the missing index with `None`; `v[5]` panics with *index out of bounds*. Use indexing when a wrong index is a bug, and `get` when it can really happen.",
        tag: "bounds",
      },
      { t: "code", id: "ex-vec-borrow", title: "Holding a reference while pushing", error: "compile", code: C`fn main() {
    let mut v = vec![1, 2, 3];
    let first = &v[0];
    v.push(6);
    println!("The first element is: {first}");
}`, after: "The same rule as in lesson 4: `push` may need to move all items to new, bigger memory, so a reference into the old memory must not survive it." },
      { t: "code", id: "ex-vec-enum", title: "Different types in one Vec", code: C`#[derive(Debug)]
enum Cell {
    Int(i32),
    Float(f64),
    Text(String),
}

fn main() {
    let row = vec![Cell::Int(3), Cell::Text(String::from("blue")), Cell::Float(10.12)];
    for cell in &row {
        match cell {
            Cell::Int(n) => println!("int {n}"),
            Cell::Float(f) => println!("float {f}"),
            Cell::Text(s) => println!("text {s}"),
        }
    }
}`, after: "A `Vec` holds one type. An enum is one type with several shapes, so a vector of enums can hold a mix, and `match` makes sure you handle each shape. (When you don't know the types in advance, use trait objects: lesson 18.)" },

      { t: "h", id: "strings", text: "Strings" },
      { t: "p", text: "`String` is a growable, owned, **UTF-8** encoded text; `&str` is a borrowed slice of UTF-8 text [@rb_strings; @stdstring]. Many functions take `&str` and give back `String`." },
      { t: "code", id: "ex-string", title: "Building strings", code: C`fn main() {
    let mut s = String::from("foo");
    s.push_str("bar");
    s.push('!');
    let s1 = String::from("Hello, ");
    let s2 = String::from("world");
    let s3 = s1 + &s2;
    let tic = String::from("tic");
    let joined = format!("{tic}-{}-{}", "tac", "toe");
    println!("{s} | {s3} | {s2} | {joined}");
}`, after: "`s1 + &s2` takes ownership of `s1`, appends a copy of `s2`'s text, and returns the result: `s1` can't be used afterwards, `s2` can. For anything with more parts, `format!` is clearer and moves nothing." },
      { t: "code", id: "ex-string-index", title: "No indexing", error: "compile", code: C`fn main() {
    let s = String::from("hello");
    let h = s[0];
    println!("{h}");
}`, after: "A byte index could land in the middle of a character, and the n-th *character* can't be found without walking through the text. So Rust offers no `s[0]`; you choose what you mean." },
      { t: "code", id: "ex-chars", title: "Bytes, chars, and slices", code: C`fn main() {
    let word = "Зд€";
    println!("{} bytes, {} chars", word.len(), word.chars().count());
    for c in word.chars() {
        print!("[{c}]");
    }
    println!();
    println!("{:?}", word.bytes().take(3).collect::<Vec<u8>>());
    println!("{}", &word[0..2]);
    println!("{:?}", word.char_indices().nth(2));
}`, after: "`chars()` gives Unicode characters, `bytes()` raw bytes. A slice must start and end on character boundaries: `[0..2]` is the whole first letter (2 bytes). `char_indices` gives each character with its byte position, which is what you need to slice safely. (What people see as one letter can even be several `char`s; for that you need a crate such as `unicode-segmentation`.)" },
      {
        t: "predict",
        id: "pr-plus",
        code: C`fn main() {
    let a = String::from("tic");
    let b = String::from("tac");
    let c = a + "-" + &b;
    println!("{c} {b}");
    println!("{a}");
}`,
        options: ["tic-tac tac\ntic", "It does not compile", "tic-tac tac\n(an empty line)", "tic-tac tac\nthen it panics"],
        explain: "`+` takes `a` by value (its signature is `fn add(self, s: &str) -> String`), so `a` is moved into `c`. `b` was only borrowed and stays usable. `format!(\"{a}-{b}\")` would move neither.",
        tag: "move",
      },

      { t: "h", id: "hashmap", text: "Hash maps" },
      { t: "code", id: "ex-map", title: "HashMap basics", code: C`use std::collections::HashMap;

fn main() {
    let mut scores = HashMap::new();
    scores.insert(String::from("Blue"), 10);
    scores.insert(String::from("Yellow"), 50);
    scores.insert(String::from("Blue"), 25);
    let blue = scores.get("Blue").copied().unwrap_or(0);
    println!("Blue: {blue}, Red: {:?}", scores.get("Red"));
    scores.entry(String::from("Red")).or_insert(0);
    scores.entry(String::from("Blue")).or_insert(99);
    let mut pairs: Vec<_> = scores.iter().collect();
    pairs.sort();
    println!("{pairs:?}");
}`, after: "`insert` on an existing key replaces the value. `entry(key).or_insert(v)` inserts only when the key is missing, and returns a mutable reference to the value either way. A `HashMap` has no order: the order of iteration changes between runs, so sort first when you print (or use `BTreeMap`, which is always sorted)." },
      { t: "code", id: "ex-wordcount", title: "Counting words with entry", code: C`use std::collections::BTreeMap;

fn main() {
    let text = "the cat and the hat and the bat";
    let mut counts = BTreeMap::new();
    for word in text.split_whitespace() {
        let count = counts.entry(word).or_insert(0);
        *count += 1;
    }
    println!("{counts:?}");
}`, after: "`or_insert` gives a `&mut i32`; `*count += 1` changes the number in the map. This pattern (*get or start, then update*) is the most common use of `entry`." },
      {
        t: "predict",
        id: "pr-map-move",
        code: C`use std::collections::HashMap;

fn main() {
    let key = String::from("color");
    let value = String::from("blue");
    let mut map = HashMap::new();
    map.insert(key, value);
    println!("{}", map["color"]);
    println!("{key}");
}`,
        options: ["blue\ncolor", "It does not compile", "blue\n(an empty line)", "blue\nthen it panics"],
        explain: "`insert` takes ownership of the `String` key and value: the map owns them now, and `key` can't be used afterwards. Insert `key.clone()`, or keep using the map.",
        tag: "move",
      },
      {
        t: "quiz",
        id: "q-collections",
        questions: [
          { q: "Why does `\"héllo\".len()` give 6?", options: ["It counts the final null byte", "`len` counts bytes, and `é` takes two bytes in UTF-8", "It is a bug", "Strings store each character in 2 bytes"], answer: 1, explain: "Rust strings are UTF-8. `len` is the number of bytes; use `chars().count()` for characters.", tag: "str-bytes" },
          { q: "What does `map.entry(k).or_insert(0)` return?", options: ["`Option<i32>`", "`&mut i32`, the value now in the map", "`bool`: whether it inserted", "Nothing"], answer: 1, explain: "A mutable reference to the value, new or existing, so you can update it right away." },
          { q: "In which order does `for (k, v) in &hash_map` visit the entries?", options: ["insertion order", "sorted by key", "an order that is not specified and can change between runs", "reverse insertion order"], answer: 2, explain: "`HashMap` uses a randomised hash to resist attacks; don't rely on its order. `BTreeMap` keeps keys sorted.", tag: "hash-order" },
        ],
      },
      {
        t: "bug",
        id: "bug-first-char",
        task: "Which line does not compile?",
        code: C`fn shout_first(word: &str) -> String {
    let first = word[0];
    let rest = &word[1..];
    format!("{}{}", first.to_uppercase(), rest)
}`,
        line: 2,
        explain: "A `str` can't be indexed with a single number. Take the first character with `word.chars().next()`, and slice the rest from its byte length (`c.len_utf8()`), so non-ASCII letters work too.",
        fixed: C`fn shout_first(word: &str) -> String {
    let mut chars = word.chars();
    match chars.next() {
        Some(first) => format!("{}{}", first.to_uppercase(), chars.as_str()),
        None => String::new(),
    }
}`,
        tag: "str-bytes",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-stats",
        title: "Median and mode",
        task: "Write `median(v: &[i32]) -> Option<f64>` (for an even count, the average of the two middle values) and `mode(v: &[i32]) -> Option<i32>` (the most common value; on a tie, the smallest of them). Don't change the caller's slice.",
        starter: C`use std::collections::HashMap;

fn median(v: &[i32]) -> Option<f64> {
    todo!()
}

fn mode(v: &[i32]) -> Option<i32> {
    todo!()
}`,
        tests: C`fn main() {
    let data = vec![5, 1, 4, 1, 3];
    assert_eq!(median(&data), Some(3.0));
    assert_eq!(median(&[4, 1, 3, 2]), Some(2.5));
    assert_eq!(median(&[]), None);
    assert_eq!(mode(&data), Some(1));
    assert_eq!(mode(&[2, 2, 3, 3, 1]), Some(2));
    assert_eq!(mode(&[]), None);
    assert_eq!(data, vec![5, 1, 4, 1, 3]);
    println!("All tests passed.");
}`,
        hints: ["Sort a copy: `let mut s = v.to_vec(); s.sort();`", "Count with `*counts.entry(x).or_insert(0) += 1;`, then go through the counts and keep the best `(count, value)`: a higher count wins, and on an equal count the smaller value."],
        solution: C`use std::collections::HashMap;

fn median(v: &[i32]) -> Option<f64> {
    if v.is_empty() {
        return None;
    }
    let mut s = v.to_vec();
    s.sort();
    let mid = s.len() / 2;
    if s.len() % 2 == 0 {
        Some((s[mid - 1] as f64 + s[mid] as f64) / 2.0)
    } else {
        Some(s[mid] as f64)
    }
}

fn mode(v: &[i32]) -> Option<i32> {
    let mut counts = HashMap::new();
    for &x in v {
        *counts.entry(x).or_insert(0) += 1;
    }
    let mut best: Option<(i32, i32)> = None;
    for (&value, &count) in &counts {
        best = match best {
            Some((c, val)) if c > count || (c == count && val < value) => Some((c, val)),
            _ => Some((count, value)),
        };
    }
    best.map(|(_, value)| value)
}`,
        explainSolution: "Because a `HashMap`'s order is random, the tie rule must not depend on the order of the loop: the comparison picks the smaller value whatever comes first.",
      },
      {
        t: "exercise",
        id: "ex-pig",
        title: "Pig latin",
        task: "Write `pig_latin(word: &str) -> String`: a word starting with a vowel (a, e, i, o, u) gets `-hay` added (`apple` → `apple-hay`); otherwise the first letter moves to the end with `ay` (`first` → `irst-fay`). Work with `chars`, so `über` doesn't panic (`ü` is not a vowel here). An empty word stays empty.",
        starter: C`fn pig_latin(word: &str) -> String {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(pig_latin("apple"), "apple-hay");
    assert_eq!(pig_latin("first"), "irst-fay");
    assert_eq!(pig_latin("über"), "ber-üay");
    assert_eq!(pig_latin("x"), "-xay");
    assert_eq!(pig_latin(""), "");
    println!("All tests passed.");
}`,
        hints: ["`let mut chars = word.chars();` then `chars.next()` gives the first char and `chars.as_str()` the rest as a `&str`.", "`matches!(c, 'a' | 'e' | 'i' | 'o' | 'u')`"],
        solution: C`fn pig_latin(word: &str) -> String {
    let mut chars = word.chars();
    match chars.next() {
        None => String::new(),
        Some(c) if matches!(c, 'a' | 'e' | 'i' | 'o' | 'u') => format!("{word}-hay"),
        Some(c) => format!("{}-{c}ay", chars.as_str()),
    }
}`,
      },
      { t: "links", items: [["The book, chapter 8", "https://doc.rust-lang.org/book/ch08-00-common-collections.html", "Common collections"], ["std::collections", "https://doc.rust-lang.org/std/collections/index.html", "which collection to choose, with costs"]] },
    ],
  });

  /* ================================================================ 9. errors */
  Course.lessons.push({
    id: "errors",
    part: "organise",
    book: "9",
    title: "Error handling: panic!, Result and ?",
    summary: "Unrecoverable panics, recoverable `Result`s, the `?` operator, and when to use which.",
    intro: "Rust splits errors in two [@rb_errors]. A **panic** means a bug: something that should never happen did, and the program stops. A **`Result`** means something that can go wrong in normal use (a missing file, bad input): the caller gets to decide what to do. There are no exceptions.",
    goals: [
      "explain what a panic does and when it is the right choice",
      "handle a `Result` with `match`, `unwrap_or_else`, `expect` and `?`",
      "propagate errors with `?`, also on `Option`",
      "write your own error type and convert errors with `From`",
      "return `Result` from `main`",
    ],
    ideas: [
      "Write `read_config(text: &str) -> Result<Config, ConfigError>` for lines like `width=80`, with separate error variants for a missing `=`, an unknown key and a bad number.",
      "Make a `Guess` type whose `new` returns `Err` for values outside 1 to 100, and use it in the guessing game.",
      "Write a program that reads a file of numbers (one per line) and prints the sum, or a clear message for a missing file or the first bad line (with its line number).",
    ],
    blocks: [
      { t: "h", id: "panic", text: "Unrecoverable errors with panic!" },
      { t: "code", id: "ex-panic", title: "A panic", error: "panic", code: C`fn main() {
    println!("before");
    let v = vec![1, 2, 3];
    if v.len() < 5 {
        panic!("need at least 5 items, got {}", v.len());
    }
    println!("after");
}`, after: "`panic!` prints a message with the place in the code, *unwinds* the stack (dropping every value on the way) and stops the thread [@rb_errors]. Set `RUST_BACKTRACE=1` to see the chain of calls that led there. Panics also come from the standard library: an index out of bounds, `unwrap` on `None`, an integer overflow in a debug build." },
      { t: "note", kind: "deeper", text: "In `Cargo.toml` you can choose `panic = 'abort'` in a `[profile.release]` section: the program then stops at once without unwinding, which makes it a bit smaller [@cargoprofiles]. You'll see this again with WebAssembly." },

      { t: "h", id: "result", text: "Recoverable errors with Result" },
      { t: "code", id: "ex-result", title: "Matching on a Result", code: C`use std::fs::File;
use std::io::ErrorKind;

fn main() {
    let result = File::open("hello.txt");
    let _file = match result {
        Ok(file) => file,
        Err(error) => match error.kind() {
            ErrorKind::NotFound => {
                println!("no hello.txt: creating it");
                File::create("hello.txt").expect("can't create the file")
            }
            other => panic!("problem opening the file: {other:?}"),
        },
    };
    println!("{:?}", std::fs::read_to_string("hello.txt"));
}`, after: "`enum Result<T, E> { Ok(T), Err(E) }`. `File::open` returns `Result<File, std::io::Error>`. Matching on the error's `kind()` lets you treat *not found* differently from, say, *permission denied*." },
      { t: "code", id: "ex-shortcuts", title: "Shortcuts", code: C`fn main() {
    let good: Result<i32, String> = Ok(3);
    let bad: Result<i32, String> = Err(String::from("broken"));
    println!("{}", good.clone().unwrap());
    println!("{}", bad.clone().unwrap_or(0));
    println!("{}", bad.clone().unwrap_or_else(|e| e.len() as i32));
    println!("{:?}", good.clone().map(|n| n * 2));
    println!("{:?}", bad.clone().map_err(|e| e.to_uppercase()));
    println!("{}", good.is_ok() && bad.is_err());
    println!("{:?}", bad.ok());
}`, after: "`unwrap` and `expect(\"why\")` panic on `Err`; prefer `expect`, since its message says why you thought it couldn't fail. `unwrap_or_else` takes a closure that turns the error into a value. `map` and `map_err` change one side and pass the other through. `ok()` turns a `Result` into an `Option`." },

      { t: "h", id: "question", text: "Propagating errors with ?" },
      { t: "code", id: "ex-question", title: "The ? operator", code: C`use std::num::ParseIntError;

fn add_strings(a: &str, b: &str) -> Result<i32, ParseIntError> {
    let x: i32 = a.trim().parse()?;
    let y: i32 = b.trim().parse()?;
    Ok(x + y)
}

fn main() {
    println!("{:?}", add_strings("2", " 40 "));
    println!("{:?}", add_strings("2", "forty"));
    match add_strings("x", "1") {
        Ok(n) => println!("sum {n}"),
        Err(e) => println!("error: {e}"),
    }
}`, after: "`expr?` means: if it is `Ok(v)`, continue with `v`; if it is `Err(e)`, **return** `Err(e)` from this function right now. It is only allowed in a function that returns a `Result` (or an `Option`, where `?` returns `None` early)." },
      {
        t: "predict",
        id: "pr-question",
        code: C`fn half(n: i32) -> Result<i32, String> {
    if n % 2 == 0 { Ok(n / 2) } else { Err(format!("{n} is odd")) }
}

fn quarter(n: i32) -> Result<i32, String> {
    let h = half(n)?;
    println!("half is {h}");
    let q = half(h)?;
    Ok(q)
}

fn main() {
    println!("{:?}", quarter(20));
    println!("{:?}", quarter(6));
}`,
        explain: "`quarter(20)`: half is 10, half again is 5, so `Ok(5)`. `quarter(6)`: half is 3 (printed), then `half(3)` is an `Err` and `?` returns it at once.",
        tag: "question",
      },
      {
        t: "predict",
        id: "pr-question-main",
        code: C`fn main() {
    let n: i32 = "12".parse()?;
    println!("{n}");
}`,
        options: ["12", "It does not compile", "Ok(12)", "then it panics"],
        explain: "`main` returns `()` here, so there is nothing `?` could return an error into: *the `?` operator can only be used in a function that returns `Result` or `Option`*. Give `main` a `Result` return type (next section) or handle the error.",
        tag: "question",
      },
      { t: "code", id: "ex-question-option", title: "? on Option", code: C`fn last_char_of_first_line(text: &str) -> Option<char> {
    text.lines().next()?.chars().last()
}

fn main() {
    println!("{:?}", last_char_of_first_line("Hello, world\nHow are you"));
    println!("{:?}", last_char_of_first_line(""));
    println!("{:?}", last_char_of_first_line("\nhi"));
}`, after: "`?` works on `Option` in a function that returns `Option`. You can't mix them with `?` directly; convert with `.ok()` or `.ok_or(err)`." },

      { t: "h", id: "custom", text: "Your own error types" },
      { t: "code", id: "ex-custom", title: "An error enum with From", code: C`use std::fmt;
use std::num::ParseIntError;

#[derive(Debug)]
enum AgeError {
    NotANumber(ParseIntError),
    TooOld(u32),
}

impl fmt::Display for AgeError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            AgeError::NotANumber(e) => write!(f, "not a number ({e})"),
            AgeError::TooOld(n) => write!(f, "{n} is too old"),
        }
    }
}

impl std::error::Error for AgeError {}

impl From<ParseIntError> for AgeError {
    fn from(e: ParseIntError) -> Self {
        AgeError::NotANumber(e)
    }
}

fn parse_age(s: &str) -> Result<u32, AgeError> {
    let n: u32 = s.parse()?;
    if n > 130 {
        return Err(AgeError::TooOld(n));
    }
    Ok(n)
}

fn main() {
    for s in ["42", "abc", "200"] {
        match parse_age(s) {
            Ok(n) => println!("age {n}"),
            Err(e) => println!("error: {e}"),
        }
    }
}`, after: "`?` calls `From::from` on the error, so a `ParseIntError` becomes an `AgeError` on its way out. Implementing `Display` and `std::error::Error` makes it a proper error that works with other code. (Crates such as `thiserror` write this boilerplate for you.)" },
      { t: "code", id: "ex-main-result", title: "main can return a Result", code: C`use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let n: i32 = "12".parse()?;
    println!("parsed {n}");
    let m: i32 = "twelve".parse()?;
    println!("parsed {m}");
    Ok(())
}`, exit: 1, after: "`Box<dyn Error>` means *any kind of error* (lesson 18 explains `dyn`). When `main` returns `Err`, Rust prints it with `Debug` and the program exits with code 1." },
      {
        t: "quiz",
        id: "q-errors",
        questions: [
          { q: "A library function gets a file name from its caller, and the file doesn't exist. What should it do?", options: ["`panic!`", "return an `Err` and let the caller decide", "print an error and return a default", "call `std::process::exit(1)`"], answer: 1, explain: "A missing file is an expected situation, and only the caller knows whether to retry, ask the user or give up. Panic is for bugs, broken promises in your own code.", tag: "panic-vs-result" },
          { q: "What does `?` do with an `Err(e)`?", options: ["panics with `e`", "returns `Err(From::from(e))` from the current function", "ignores it", "turns it into `None`"], answer: 1, explain: "It returns early, converting the error with `From` into the function's error type.", tag: "question" },
          { q: "When is `unwrap()` reasonable?", options: ["Never", "In examples, prototypes and tests, or when you know more than the compiler (and `expect` says why)", "Always, it is the fastest", "Only on `Option`"], answer: 1, explain: "If an `Err` would be a bug in your own logic, a panic is right; `expect(\"reason\")` documents the reasoning.", tag: "panic-vs-result" },
        ],
      },
      {
        t: "bug",
        id: "bug-question",
        task: "Which line does not compile?",
        code: C`fn first_number(text: &str) -> Option<i32> {
    let word = text.split_whitespace().next()?;
    let n: i32 = word.parse()?;
    Some(n)
}`,
        line: 3,
        explain: "`parse` returns a `Result`, but the function returns an `Option`: `?` can't convert between them. Write `word.parse().ok()?` to turn the `Result` into an `Option` first.",
        fixed: C`fn first_number(text: &str) -> Option<i32> {
    let word = text.split_whitespace().next()?;
    let n: i32 = word.parse().ok()?;
    Some(n)
}`,
        tag: "question",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "order",
        id: "ord-question",
        task: "Order the lines so the program prints `Ok(30)`.",
        code: C`fn total(a: &str, b: &str) -> Result<i32, std::num::ParseIntError> {
    let x: i32 = a.parse()?;
    let y: i32 = b.parse()?;
    Ok(x + y)
}
fn main() {
    println!("{:?}", total("10", "20"));
}`,
        also: [C`fn total(a: &str, b: &str) -> Result<i32, std::num::ParseIntError> {
    let y: i32 = b.parse()?;
    let x: i32 = a.parse()?;
    Ok(x + y)
}
fn main() {
    println!("{:?}", total("10", "20"));
}`],
      },
      {
        t: "exercise",
        id: "ex-sum-lines",
        title: "Sum the lines",
        task: ["Write `sum_lines(text: &str) -> Result<i64, String>` that adds up one number per line. Empty lines are skipped. On a bad line it returns `Err` with the message `line N: 'TEXT' is not a number` (N counts from 1, TEXT is the trimmed line).", "Use `?` where it fits, and `map_err` to turn the parse error into your message."],
        starter: C`fn sum_lines(text: &str) -> Result<i64, String> {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(sum_lines("1\n2\n3\n"), Ok(6));
    assert_eq!(sum_lines("10\n\n  -4 \n"), Ok(6));
    assert_eq!(sum_lines(""), Ok(0));
    assert_eq!(sum_lines("5\nfive\n7"), Err(String::from("line 2: 'five' is not a number")));
    assert_eq!(sum_lines("1\n2\n\n x "), Err(String::from("line 4: 'x' is not a number")));
    println!("All tests passed.");
}`,
        hints: ["`for (i, line) in text.lines().enumerate()` — the line number is `i + 1`.", "`let n: i64 = line.parse().map_err(|_| format!(\"line {}: '{line}' is not a number\", i + 1))?;`"],
        solution: C`fn sum_lines(text: &str) -> Result<i64, String> {
    let mut total = 0;
    for (i, line) in text.lines().enumerate() {
        let line = line.trim();
        if line.is_empty() {
            continue;
        }
        let n: i64 = line.parse().map_err(|_| format!("line {}: '{line}' is not a number", i + 1))?;
        total += n;
    }
    Ok(total)
}`,
      },
      {
        t: "exercise",
        id: "ex-guess-type",
        title: "A Guess that is always valid",
        task: "Write a struct `Guess` with a private `value: u32`, `Guess::new(value) -> Result<Guess, GuessError>` and `value(&self)`. `GuessError` is an enum with `TooLow` and `TooHigh(u32)`; valid values are 1 to 100. Implement `Display` for `GuessError`: `\"a guess must be at least 1\"` and `\"150 is more than 100\"`.",
        starter: C`use std::fmt;

#[derive(Debug, PartialEq)]
enum GuessError {
    TooLow,
    TooHigh(u32),
}

struct Guess {
    value: u32,
}

// impl Guess, and impl fmt::Display for GuessError`,
        starterCompiles: false,
        tests: C`fn main() {
    assert_eq!(Guess::new(50).map(|g| g.value()), Ok(50));
    assert_eq!(Guess::new(0).err(), Some(GuessError::TooLow));
    assert_eq!(Guess::new(150).err(), Some(GuessError::TooHigh(150)));
    assert_eq!(GuessError::TooLow.to_string(), "a guess must be at least 1");
    assert_eq!(GuessError::TooHigh(150).to_string(), "150 is more than 100");
    println!("All tests passed.");
}`,
        hints: ["`impl fmt::Display for GuessError { fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result { match self { … => write!(f, \"…\"), } } }`", "`to_string()` comes for free with `Display`."],
        solution: C`use std::fmt;

#[derive(Debug, PartialEq)]
enum GuessError {
    TooLow,
    TooHigh(u32),
}

struct Guess {
    value: u32,
}

impl Guess {
    fn new(value: u32) -> Result<Guess, GuessError> {
        match value {
            0 => Err(GuessError::TooLow),
            1..=100 => Ok(Guess { value }),
            _ => Err(GuessError::TooHigh(value)),
        }
    }

    fn value(&self) -> u32 {
        self.value
    }
}

impl fmt::Display for GuessError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            GuessError::TooLow => write!(f, "a guess must be at least 1"),
            GuessError::TooHigh(n) => write!(f, "{n} is more than 100"),
        }
    }
}`,
      },
      { t: "links", items: [["The book, chapter 9", "https://doc.rust-lang.org/book/ch09-00-error-handling.html", "Error handling"]] },
    ],
  });
})();
