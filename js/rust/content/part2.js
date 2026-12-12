/*
 * part2.js: lessons 4–6 of "Rust in depth" (chapters 4–6 of the book): ownership, structs, enums
 * and pattern matching. The block format is described at the top of part1.js.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = (strings, ...values) => String.raw(strings, ...values).replace(/\\`/g, "`"); // \` writes a backtick

  /* ================================================================ 4. ownership */
  Course.lessons.push({
    id: "ownership",
    part: "ownership",
    book: "4",
    title: "Ownership, borrowing and slices",
    summary: "The idea that makes Rust Rust: who owns a value, moves, references and the borrow rules.",
    intro: "Rust has no garbage collector, and you never call `free` [@rb_own]. Instead every value has one **owner**, and the value is cleaned up when its owner goes out of scope. The compiler checks a few simple rules about owners and references, and with them it prevents use-after-free, double frees and data races before your program runs.",
    goals: [
      "state the three ownership rules",
      "explain stack and heap, and why `String` moves but `i32` is copied",
      "predict when a value is moved, and fix it with a reference or `clone`",
      "apply the borrowing rules: many `&T` or one `&mut T`",
      "recognise a dangling reference and why Rust refuses it",
      "use string slices `&str` and array slices `&[T]`",
    ],
    ideas: [
      "Write `longest_word(text: &str) -> &str` that returns the longest word of a sentence as a slice of it (no new `String`).",
      "Write `fn shout(s: &mut String)` that changes the string to capitals and adds `!`. Call it twice on the same string.",
      "Take a program that fails with *borrow of moved value* and fix it in three different ways: a reference, a `clone`, and by giving the value back from the function.",
    ],
    blocks: [
      { t: "h", id: "rules", text: "The rules of ownership" },
      { t: "list", items: [
        "Each value in Rust has an **owner** (a variable, a field, …).",
        "There can only be **one owner at a time**.",
        "When the owner goes **out of scope**, the value is dropped (its memory is freed).",
      ] },
      { t: "p", text: "Fixed-size values such as numbers live on the **stack**: fast, and copying them is cheap. Data that can grow, such as the text of a `String`, lives on the **heap**; the `String` itself is a small value on the stack with a pointer to the heap, a length and a capacity. Copying that small value would give two owners of the same heap memory, and both would free it at the end." },
      { t: "code", id: "ex-move", title: "A move", error: "compile", code: C`fn main() {
    let s1 = String::from("hello");
    let s2 = s1;
    println!("{s1}, world!");
}`, after: "`let s2 = s1;` **moves** the string: the pointer, length and capacity are copied, and `s1` is no longer valid. Only `s2` will free the memory. Using `s1` afterwards is an error, and the compiler says exactly where the move happened." },
      { t: "code", id: "ex-copy", title: "Copy types and clone", code: C`fn main() {
    let x = 5;
    let y = x;
    println!("x = {x}, y = {y}");
    let s1 = String::from("hello");
    let s2 = s1.clone();
    println!("s1 = {s1}, s2 = {s2}");
}`, after: "Integers, floats, `bool`, `char` and tuples of those are **`Copy`**: assigning them makes a real copy and the old variable stays valid. For heap data you ask for a deep copy with `.clone()`; seeing `clone` in code is a sign that something (maybe expensive) is copied." },
      { t: "p", text: "Passing a value to a function works the same as assigning it: a `String` argument is moved into the function, and dropped at its end unless the function gives it back." },
      {
        t: "predict",
        id: "pr-move-fn",
        code: C`fn takes(s: String) {
    println!("got {s}");
}

fn main() {
    let name = String::from("Ferris");
    takes(name);
    println!("still have {name}");
}`,
        options: ["got Ferris\nstill have Ferris", "got Ferris\nstill have", "It does not compile", "got Ferris\nthen it panics"],
        explain: "`takes(name)` moves the `String` into the function. After that `name` can't be used: *borrow of moved value: `name`*. Rust finds this at compile time, so the program never runs.",
        tag: "move",
      },
      {
        t: "predict",
        id: "pr-copy",
        code: C`fn double(n: i32) -> i32 {
    n * 2
}

fn main() {
    let n = 21;
    let d = double(n);
    println!("{n} {d}");
}`,
        options: ["21 42", "It does not compile", "42 42", "0 42"],
        explain: "`i32` is `Copy`: the function gets a copy and `n` stays usable.",
        tag: "copy",
      },

      { t: "h", id: "references", text: "References and borrowing" },
      { t: "p", text: "Moving values in and out of every function would be tiring. A **reference** `&s` lets a function *borrow* the value: it can read it, but it doesn't own it, so nothing is dropped when the function ends [@rb_borrow]." },
      { t: "code", id: "ex-borrow", title: "Borrowing", code: C`fn length(s: &String) -> usize {
    s.len()
}

fn add_world(s: &mut String) {
    s.push_str(", world");
}

fn main() {
    let mut s = String::from("hello");
    let n = length(&s);
    add_world(&mut s);
    println!("{s} ({n} before)");
}`, after: "`&String` is a shared reference: read only. `&mut String` is a mutable reference: the function may change the string. Both the variable (`let mut`) and the reference (`&mut s`) must say *mut*." },
      { t: "note", kind: "warn", title: "The borrowing rules", text: ["At any time you can have **either** one mutable reference **or** any number of shared references to a value.", "References must always be **valid**: a reference can't outlive the value it points to."] },
      { t: "code", id: "ex-two-mut", title: "Two mutable borrows", error: "compile", code: C`fn main() {
    let mut s = String::from("hi");
    let r1 = &mut s;
    let r2 = &mut s;
    println!("{r1}, {r2}");
}`, after: "Two mutable references to the same data at once could be used to change it from two places: in threaded code that is a *data race*. Rust refuses it at compile time [@rb_borrow]." },
      { t: "p", text: "A reference's borrow lasts until its **last use**, not until the end of the block (this is called *non-lexical lifetimes*). So the next program is fine: the shared borrows end before the mutable one starts." },
      { t: "code", id: "ex-nll", title: "Borrows end at their last use", code: C`fn main() {
    let mut s = String::from("hi");
    let r1 = &s;
    let r2 = &s;
    println!("{r1} and {r2}");
    let r3 = &mut s;
    r3.push('!');
    println!("{r3}");
}` },
      {
        t: "predict",
        id: "pr-borrow",
        code: C`fn main() {
    let mut list = vec![1, 2, 3];
    let first = &list[0];
    list.push(4);
    println!("first is {first}");
}`,
        options: ["first is 1", "It does not compile", "first is 4", "first is 1\nthen it panics"],
        explain: "`first` borrows the vector, and is used after `push`. `push` needs a mutable borrow, and might move the items to a bigger piece of memory, which would leave `first` pointing at freed memory. So the compiler refuses: *cannot borrow `list` as mutable because it is also borrowed as immutable*.",
        tag: "borrow-rules",
      },
      { t: "code", id: "ex-dangle", title: "A dangling reference", error: "compile", code: C`fn dangle() -> &String {
    let s = String::from("hello");
    &s
}

fn main() {
    let r = dangle();
    println!("{r}");
}`, after: "`s` is dropped at the end of `dangle`, so a reference to it would point at freed memory. The compiler says a lifetime is missing (lesson 10) and that there is no value to borrow from. The fix is to return the `String` itself, which moves ownership out." },
      {
        t: "quiz",
        id: "q-borrow",
        questions: [
          { q: "Which of these can exist at the same time for one value?", options: ["two `&mut`", "one `&mut` and one `&`", "three `&`", "one `&mut` and three `&`"], answer: 2, explain: "Any number of shared references, *or* exactly one mutable reference.", tag: "borrow-rules" },
          { q: "`let a = String::from(\"x\"); let b = a;` What happens to `a`?", options: ["It is a copy of `b`", "It is moved: it can't be used any more", "It becomes an empty string", "It is a reference to `b`"], answer: 1, explain: "`String` is not `Copy`, so assignment moves it. `a` is not empty, it is simply unusable: the compiler rejects every later use.", tag: "move" },
          { q: "Which type is **not** `Copy`?", options: ["`(i32, bool)`", "`char`", "`[u8; 4]`", "`Vec<i32>`"], answer: 3, explain: "A `Vec` owns heap memory, so copying it bit by bit would give two owners. Tuples and arrays of `Copy` types are `Copy` themselves.", tag: "copy" },
        ],
      },

      { t: "h", id: "slices", text: "Slices" },
      { t: "p", text: "A **slice** is a reference to part of a collection: a pointer and a length. `&s[0..5]` is the first five bytes of a string, as a `&str`. String literals are slices too: `\"hello\"` has type `&'static str`, a slice of text stored in the program." },
      { t: "code", id: "ex-slice", title: "First word", code: C`fn first_word(s: &str) -> &str {
    for (i, &b) in s.as_bytes().iter().enumerate() {
        if b == b' ' {
            return &s[..i];
        }
    }
    s
}

fn main() {
    let text = String::from("hello wide world");
    let w = first_word(&text);
    println!("{w}");
    println!("{}", first_word("one"));
    let a = [1, 2, 3, 4, 5];
    let part: &[i32] = &a[1..3];
    println!("{part:?}");
}`, after: "Take `&str` as a parameter, not `&String`: then the function works for a `String` (through `&text`, which converts automatically) *and* for literals. `[..i]` starts at 0, `[i..]` runs to the end. Array slices have the type `&[T]`." },
      {
        t: "predict",
        id: "pr-slice-clear",
        code: C`fn first_word(s: &str) -> &str {
    s.split(' ').next().unwrap_or("")
}

fn main() {
    let mut s = String::from("hello world");
    let word = first_word(&s);
    s.clear();
    println!("{word}");
}`,
        options: ["hello", "(an empty line)", "It does not compile", "then it panics"],
        explain: "`word` borrows from `s`, and `clear` needs a mutable borrow while `word` is still used afterwards. In C this would print garbage; Rust refuses to compile it.",
        tag: "borrow-rules",
      },
      {
        t: "predict",
        id: "pr-utf8",
        code: C`fn main() {
    let s = String::from("héllo");
    println!("{}", s.len());
    println!("{}", &s[0..1]);
    println!("{}", &s[0..2]);
}`,
        options: ["5\nh\nhé", "6\nh\nhé", "6\nh\nthen it panics", "It does not compile"],
        explain: "Slice ranges count **bytes**, and `é` takes two bytes in UTF-8: the string has 6 bytes [@rb_strings]. `[0..1]` is `h`, but `[0..2]` would cut `é` in half, so it panics: *byte index 2 is not a char boundary*.",
        tag: "str-bytes",
      },
      {
        t: "bug",
        id: "bug-dangle",
        task: "Which line makes this fail to compile?",
        code: C`fn make_greeting(name: &str) -> &str {
    let s = format!("Hi, {name}");
    &s
}

fn main() {
    println!("{}", make_greeting("Ada"));
}`,
        line: 3,
        explain: "`s` is a `String` owned by the function, dropped at its end; a reference to it would dangle. Return the `String` itself: `fn make_greeting(name: &str) -> String { format!(\"Hi, {name}\") }`.",
        fixed: C`fn make_greeting(name: &str) -> String {
    format!("Hi, {name}")
}

fn main() {
    println!("{}", make_greeting("Ada"));
}`,
        tag: "dangling",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-initials",
        title: "Initials",
        task: "Write `initials(name: &str) -> String` that returns the first letter of every word, in capitals, each followed by a dot: `\"ada lovelace\"` → `\"A.L.\"`. Borrow the input; build a new `String` for the result.",
        starter: C`fn initials(name: &str) -> String {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(initials("ada lovelace"), "A.L.");
    assert_eq!(initials("Grace Brewster Hopper"), "G.B.H.");
    assert_eq!(initials("  linus   torvalds "), "L.T.");
    assert_eq!(initials(""), "");
    let owned = String::from("alan turing");
    assert_eq!(initials(&owned), "A.T.");
    assert_eq!(owned, "alan turing");
    println!("All tests passed.");
}`,
        hints: ["`name.split_whitespace()` gives the words and skips extra spaces.", "`word.chars().next()` is an `Option<char>`; `c.to_ascii_uppercase()` makes a capital. `result.push(c)` adds a char, `push('.')` the dot."],
        solution: C`fn initials(name: &str) -> String {
    let mut result = String::new();
    for word in name.split_whitespace() {
        if let Some(c) = word.chars().next() {
            result.push(c.to_ascii_uppercase());
            result.push('.');
        }
    }
    result
}`,
        explainSolution: "`if let Some(c) = …` runs the block only when there is a first character (lesson 6 explains `if let`).",
      },
      {
        t: "exercise",
        id: "ex-largest",
        title: "Largest in a slice",
        task: "Write `largest(items: &[i32]) -> Option<i32>` that returns the largest number, or `None` for an empty slice, and `bump_all(items: &mut [i32], by: i32)` that adds `by` to every item in place.",
        starter: C`fn largest(items: &[i32]) -> Option<i32> {
    todo!()
}

fn bump_all(items: &mut [i32], by: i32) {
    todo!()
}`,
        tests: C`fn main() {
    let mut v = vec![3, 9, -2, 7];
    assert_eq!(largest(&v), Some(9));
    assert_eq!(largest(&v[2..]), Some(7));
    assert_eq!(largest(&[]), None);
    bump_all(&mut v, 10);
    assert_eq!(v, [13, 19, 8, 17]);
    bump_all(&mut v[..1], 1);
    assert_eq!(v, [14, 19, 8, 17]);
    println!("All tests passed.");
}`,
        hints: ["Start with `let mut best = *items.first()?;` — `?` returns `None` early when there is no first item. Or check `items.is_empty()` first.", "`for x in items.iter_mut() { *x += by; }` — `*x` is the item the mutable reference points to."],
        solution: C`fn largest(items: &[i32]) -> Option<i32> {
    let mut best = *items.first()?;
    for &x in items {
        if x > best {
            best = x;
        }
    }
    Some(best)
}

fn bump_all(items: &mut [i32], by: i32) {
    for x in items.iter_mut() {
        *x += by;
    }
}`,
        explainSolution: "`for &x in items` takes each `&i32` apart with a pattern, so `x` is an `i32`. In practice `items.iter().max().copied()` does the first function in one line.",
      },
      { t: "links", items: [["The book, chapter 4", "https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html", "Understanding ownership"]] },
    ],
  });

  /* ================================================================ 5. structs */
  Course.lessons.push({
    id: "structs",
    part: "ownership",
    book: "5",
    title: "Structs and methods",
    summary: "Group data in structs, print them with Debug, and give them methods and associated functions.",
    intro: "A **struct** gives a name to a group of values, and an `impl` block gives that group behaviour. Together they are how you model your own data in Rust.",
    goals: [
      "define and create structs, with the field init shorthand and update syntax",
      "use tuple structs and unit-like structs",
      "derive `Debug` and print with `{:?}`, `{:#?}` and `dbg!`",
      "write methods with `&self`, `&mut self` and `self`",
      "write associated functions such as `new`",
    ],
    ideas: [
      "Make a `Temperature` struct with a method `to_fahrenheit` and an associated function `from_fahrenheit`.",
      "Make a `BankAccount` with `deposit(&mut self, …)`, `withdraw(&mut self, …) -> bool` and `balance(&self)`. What should `withdraw` do when there isn't enough money?",
      "Make a `Point` tuple struct and a `Line { start: Point, end: Point }` with a `length` method.",
    ],
    blocks: [
      { t: "h", id: "define", text: "Defining and creating structs" },
      { t: "code", id: "ex-user", title: "A struct", code: C`struct User {
    active: bool,
    username: String,
    email: String,
    sign_in_count: u64,
}

fn build_user(email: String, username: String) -> User {
    User { active: true, username, email, sign_in_count: 1 }
}

fn main() {
    let mut user1 = build_user(String::from("ada@example.com"), String::from("ada"));
    user1.email = String::from("ada@example.org");
    let user2 = User { email: String::from("bob@example.com"), ..user1 };
    println!("{} {} {}", user2.username, user2.email, user2.sign_in_count);
}`, after: "`username` alone is the *field init shorthand* for `username: username`. `..user1` takes the remaining fields from `user1`. The whole instance is mutable or not: there are no mutable fields." },
      {
        t: "predict",
        id: "pr-update",
        code: C`struct User {
    name: String,
    email: String,
    logins: u32,
}

fn main() {
    let a = User { name: String::from("ada"), email: String::from("a@x.org"), logins: 3 };
    let b = User { email: String::from("b@x.org"), ..a };
    println!("{} {}", b.name, b.logins);
    println!("{}", a.name);
}`,
        options: ["ada 3\nada", "It does not compile", "ada 3\n(an empty line)", "ada 0\nada"],
        explain: "`..a` **moves** `a.name` (a `String`) into `b`. `logins` is `Copy`, but the name is not, so `a.name` can't be used afterwards. `a.email` would still be usable: it was not moved.",
        tag: "move",
      },
      { t: "code", id: "ex-tuple-struct", title: "Tuple structs and unit-like structs", code: C`struct Color(u8, u8, u8);
struct Meters(f64);
struct AlwaysEqual;

fn main() {
    let black = Color(0, 0, 0);
    let height = Meters(1.8);
    let _subject = AlwaysEqual;
    println!("{} {}", black.0, height.0 * 2.0);
}`, after: "A tuple struct has fields without names. It is handy to give a type a meaning: a function that takes `Meters` can't get a plain `f64` or some other `f64` wrapper by mistake. A unit-like struct has no fields at all; it is useful with traits (lesson 10)." },

      { t: "h", id: "debug", text: "Printing structs" },
      { t: "code", id: "ex-debug", title: "#[derive(Debug)]", code: C`#[derive(Debug)]
struct Rectangle {
    width: u32,
    height: u32,
}

fn main() {
    let scale = 2;
    let rect = Rectangle { width: dbg!(30 * scale), height: 50 };
    println!("{rect:?}");
    println!("{rect:#?}");
    dbg!(&rect);
}`, after: "`{}` needs the `Display` trait, which you write yourself; `{:?}` needs `Debug`, which the compiler writes for you with `#[derive(Debug)]`. `{:#?}` prints it over several lines. `dbg!` prints file, line, the expression and its value to **stderr**, and returns the value (that is why the output above shows its lines in red)." },

      { t: "h", id: "methods", text: "Methods" },
      { t: "code", id: "ex-methods", title: "impl blocks", code: C`#[derive(Debug)]
struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    fn square(size: u32) -> Self {
        Self { width: size, height: size }
    }

    fn area(&self) -> u32 {
        self.width * self.height
    }

    fn can_hold(&self, other: &Rectangle) -> bool {
        self.width > other.width && self.height > other.height
    }

    fn grow(&mut self, by: u32) {
        self.width += by;
        self.height += by;
    }
}

fn main() {
    let mut r = Rectangle { width: 30, height: 50 };
    let s = Rectangle::square(10);
    println!("{} {}", r.area(), r.can_hold(&s));
    r.grow(5);
    println!("{r:?}");
}`, after: "A **method** has `self` as its first parameter: `&self` reads, `&mut self` changes, and plain `self` takes ownership (used for methods that turn the value into something else) [@rb_methods]. A function in `impl` without `self` is an **associated function**, called with `::`; `new` and `square` are typical. `Self` is the type the `impl` is for." },
      { t: "p", text: "When you call `r.area()`, Rust adds the `&`, `&mut` or `*` that the method needs (*automatic referencing*). That is why there is no `->` operator in Rust." },
      {
        t: "predict",
        id: "pr-method-mut",
        code: C`struct Counter {
    n: u32,
}

impl Counter {
    fn tick(&mut self) {
        self.n += 1;
    }
}

fn main() {
    let c = Counter { n: 0 };
    c.tick();
    println!("{}", c.n);
}`,
        options: ["1", "0", "It does not compile", "then it panics"],
        explain: "`tick` needs `&mut self`, but `c` was declared without `mut`, so it can't be borrowed mutably: *cannot borrow `c` as mutable*. Write `let mut c`.",
        tag: "mut-borrow",
      },
      {
        t: "quiz",
        id: "q-methods",
        questions: [
          { q: "How do you call an associated function `new` of `Point`?", options: ["`Point.new()`", "`Point::new()`", "`new Point()`", "`point->new()`"], answer: 1, explain: "Associated functions belong to the type and are called with `::`." },
          { q: "A method `fn into_parts(self) -> (u32, u32)`. What happens to the value you call it on?", options: ["It is borrowed", "It is moved into the method and can't be used afterwards (unless it is `Copy`)", "It is copied", "It is changed"], answer: 1, explain: "`self` without `&` takes ownership. That is right for methods that turn a value into something else.", tag: "move" },
          { q: "What does `#[derive(Debug)]` give you?", options: ["`{}` printing", "`{:?}` printing", "a `new` function", "a test"], answer: 1, explain: "It makes the compiler implement the `Debug` trait, used by `{:?}`, `{:#?}` and `dbg!`." },
        ],
      },
      {
        t: "bug",
        id: "bug-self",
        task: "One method can't be compiled. Which line?",
        code: C`struct Account {
    balance: i64,
}

impl Account {
    fn deposit(&self, amount: i64) {
        self.balance += amount;
    }

    fn balance(&self) -> i64 {
        self.balance
    }
}`,
        line: 7,
        explain: "`deposit` changes a field, but it only borrowed `&self`, which is read only. The error points at line 7; the fix is in line 6: `fn deposit(&mut self, amount: i64)`.",
        tag: "mut-borrow",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "order",
        id: "ord-impl",
        task: "Order the lines so the program prints `12`. Write the struct first, then its `impl` block, then `main`.",
        code: C`struct Rect {
    w: u32,
    h: u32,
}
impl Rect {
    fn area(&self) -> u32 {
        self.w * self.h
    }
}
fn main() {
    let r = Rect { w: 3, h: 4 };
    println!("{}", r.area());
}`,
        explain: "Items such as structs, `impl` blocks and functions may be in any order in a file (the compiler reads the whole file first); only the lines inside each item have a fixed order.",
      },
      {
        t: "exercise",
        id: "ex-rect",
        title: "Rectangles",
        task: "Give `Rectangle` an associated function `new(width, height)`, and methods `area`, `perimeter`, `is_square` and `scale(&mut self, factor: u32)`.",
        starter: C`#[derive(Debug, PartialEq)]
struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    // your functions here
}`,
        starterCompiles: false,
        tests: C`fn main() {
    let mut r = Rectangle::new(3, 4);
    assert_eq!(r.area(), 12);
    assert_eq!(r.perimeter(), 14);
    assert!(!r.is_square());
    r.scale(2);
    assert_eq!(r, Rectangle { width: 6, height: 8 });
    assert!(Rectangle::new(5, 5).is_square());
    println!("All tests passed.");
}`,
        hints: ["`fn new(width: u32, height: u32) -> Self { Self { width, height } }`", "`scale` changes the fields, so it takes `&mut self`; the others only read, so `&self`."],
        solution: C`#[derive(Debug, PartialEq)]
struct Rectangle {
    width: u32,
    height: u32,
}

impl Rectangle {
    fn new(width: u32, height: u32) -> Self {
        Self { width, height }
    }

    fn area(&self) -> u32 {
        self.width * self.height
    }

    fn perimeter(&self) -> u32 {
        2 * (self.width + self.height)
    }

    fn is_square(&self) -> bool {
        self.width == self.height
    }

    fn scale(&mut self, factor: u32) {
        self.width *= factor;
        self.height *= factor;
    }
}`,
        explainSolution: "`PartialEq` is derived so that `assert_eq!` can compare two rectangles, and `Debug` so it can print them when they differ.",
      },
      {
        t: "exercise",
        id: "ex-stack",
        title: "A small stack",
        task: "Write a struct `Stack` that holds `Vec<i32>` items, with `new()`, `push(&mut self, x)`, `pop(&mut self) -> Option<i32>`, `peek(&self) -> Option<&i32>`, `len(&self)` and `is_empty(&self)`.",
        starter: C`struct Stack {
    items: Vec<i32>,
}

impl Stack {
    fn new() -> Self {
        todo!()
    }
    fn push(&mut self, x: i32) {
        todo!()
    }
    fn pop(&mut self) -> Option<i32> {
        todo!()
    }
    fn peek(&self) -> Option<&i32> {
        todo!()
    }
    fn len(&self) -> usize {
        todo!()
    }
    fn is_empty(&self) -> bool {
        todo!()
    }
}`,
        tests: C`fn main() {
    let mut s = Stack::new();
    assert!(s.is_empty());
    s.push(1);
    s.push(2);
    assert_eq!(s.peek(), Some(&2));
    assert_eq!(s.len(), 2);
    assert_eq!(s.pop(), Some(2));
    assert_eq!(s.pop(), Some(1));
    assert_eq!(s.pop(), None);
    assert_eq!(s.peek(), None);
    println!("All tests passed.");
}`,
        hints: ["`Vec` already has `push`, `pop`, `last`, `len` and `is_empty`: your methods can pass the work on to `self.items`."],
        solution: C`struct Stack {
    items: Vec<i32>,
}

impl Stack {
    fn new() -> Self {
        Self { items: Vec::new() }
    }
    fn push(&mut self, x: i32) {
        self.items.push(x);
    }
    fn pop(&mut self) -> Option<i32> {
        self.items.pop()
    }
    fn peek(&self) -> Option<&i32> {
        self.items.last()
    }
    fn len(&self) -> usize {
        self.items.len()
    }
    fn is_empty(&self) -> bool {
        self.items.is_empty()
    }
}`,
      },
      { t: "links", items: [["The book, chapter 5", "https://doc.rust-lang.org/book/ch05-00-structs.html", "Using structs to structure related data"]] },
    ],
  });

  /* ================================================================ 6. enums */
  Course.lessons.push({
    id: "enums",
    part: "ownership",
    book: "6",
    title: "Enums, Option and match",
    summary: "Types with variants that carry data, no null but `Option`, exhaustive `match`, `if let` and `let else`.",
    intro: "A struct says *this and that*; an **enum** says *this or that*. Rust's enums can carry data in each variant, and together with `match` they replace null, error codes and many class hierarchies of other languages.",
    goals: [
      "define enums whose variants carry different data",
      "explain why Rust has `Option<T>` instead of null",
      "write exhaustive `match` expressions with bindings, `_` and guards",
      "use `if let`, `let … else` and `matches!` for one interesting case",
    ],
    ideas: [
      "Model playing cards: `enum Suit` and `enum Rank` (with `Number(u8)`, `Jack`, …), and a function that gives the value of a card in blackjack.",
      "Write `enum Shape { Circle { r: f64 }, Rect { w: f64, h: f64 }, Triangle(f64, f64, f64) }` with an `area` method (Heron's formula for the triangle).",
      "Write a tiny calculator: `enum Op { Add, Sub, Mul, Div }` and `fn apply(op: Op, a: i64, b: i64) -> Option<i64>` that returns `None` on division by zero.",
    ],
    blocks: [
      { t: "h", id: "define", text: "Enums with data" },
      { t: "code", id: "ex-enum", title: "Variants with different data", code: C`#[derive(Debug)]
enum Message {
    Quit,
    Move { x: i32, y: i32 },
    Write(String),
    ChangeColor(u8, u8, u8),
}

impl Message {
    fn describe(&self) -> String {
        match self {
            Message::Quit => String::from("quit"),
            Message::Move { x, y } => format!("move to {x},{y}"),
            Message::Write(text) => format!("write {text:?}"),
            Message::ChangeColor(r, g, b) => format!("color #{r:02x}{g:02x}{b:02x}"),
        }
    }
}

fn main() {
    let msgs = [Message::Move { x: 3, y: -1 }, Message::Write(String::from("hi")), Message::ChangeColor(255, 128, 0), Message::Quit];
    for m in &msgs {
        println!("{}", m.describe());
    }
    println!("{:?}", msgs[0]);
}`, after: "Each variant can hold nothing, named fields, or unnamed fields. All of them are values of one type, `Message`, so they fit in one array and one function can take any of them. Enums can have methods, just like structs." },

      { t: "h", id: "option", text: "Option instead of null" },
      { t: "p", text: "Rust has no `null` [@rb_enums]. A value that might be missing has the type **`Option<T>`**: either `Some(value)` or `None`. Because `Option<i32>` and `i32` are different types, you can't forget the missing case: the compiler makes you handle it before you get the number out." },
      { t: "code", id: "ex-option", title: "Working with Option", code: C`fn find(names: &[&str], wanted: &str) -> Option<usize> {
    for (i, name) in names.iter().enumerate() {
        if *name == wanted {
            return Some(i);
        }
    }
    None
}

fn main() {
    let names = ["ada", "grace", "linus"];
    let a = find(&names, "grace");
    let b = find(&names, "bob");
    println!("{a:?} {b:?}");
    println!("{}", b.unwrap_or(999));
    println!("{:?}", a.map(|i| i * 10));
    if let Some(i) = a {
        println!("found at {i}");
    }
}`, after: "`unwrap_or` gives the value or a default. `map` changes the value inside a `Some` and leaves `None` alone. `unwrap()` gives the value but **panics** on `None`: use it only when `None` is truly impossible, or in quick experiments." },
      {
        t: "predict",
        id: "pr-option",
        code: C`fn main() {
    let x: Option<i32> = Some(5);
    let y: i32 = 10;
    println!("{}", x + y);
}`,
        options: ["15", "Some(15)", "It does not compile", "then it panics"],
        explain: "`Option<i32>` and `i32` are different types: there is no `+` for them (*cannot add `i32` to `Option<i32>`*). Take the value out first, for example `x.unwrap_or(0) + y`. This is exactly the point of `Option`.",
        tag: "option",
      },

      { t: "h", id: "match", text: "match" },
      { t: "code", id: "ex-match-coin", title: "Arms, bindings, guards and catch-all", code: C`#[derive(Debug)]
enum State {
    Alabama,
    Alaska,
}

enum Coin {
    Penny,
    Nickel,
    Dime,
    Quarter(State),
}

fn cents(coin: &Coin) -> u8 {
    match coin {
        Coin::Penny => 1,
        Coin::Nickel => 5,
        Coin::Dime => 10,
        Coin::Quarter(state) => {
            println!("A quarter from {state:?}!");
            25
        }
    }
}

fn roll(n: u8) -> &'static str {
    match n {
        1 => "fail",
        6 => "great",
        x if x % 2 == 0 => "even",
        _ => "odd",
    }
}

fn main() {
    let coins = [Coin::Penny, Coin::Quarter(State::Alaska), Coin::Dime, Coin::Quarter(State::Alabama)];
    let total: u32 = coins.iter().map(|c| cents(c) as u32).sum();
    println!("{total}");
    println!("{} {} {}", roll(1), roll(4), roll(5));
}`, after: "A pattern can **bind** the data inside a variant (`state`). `x if …` is a **guard**: an extra condition. `_` matches anything and binds nothing; `other =>` would also match anything but give the value a name. Arms are tried from top to bottom." },
      { t: "code", id: "ex-nonexhaustive", title: "A forgotten case", error: "compile", code: C`fn plus_one(x: Option<i32>) -> Option<i32> {
    match x {
        Some(i) => Some(i + 1),
    }
}

fn main() {
    println!("{:?}", plus_one(Some(1)));
}`, after: "`match` must be **exhaustive**: every possible value must have an arm. The compiler even names the missing pattern, `None`." },
      {
        t: "predict",
        id: "pr-match-order",
        code: C`fn kind(n: i32) -> &'static str {
    match n {
        _ if n < 0 => "negative",
        0 => "zero",
        1..=9 => "digit",
        _ => "big",
    }
}

fn main() {
    println!("{} {} {} {}", kind(-4), kind(0), kind(7), kind(42));
}`,
        explain: "Arms are tried in order: -4 hits the guard, 0 the literal, 7 the range `1..=9`, and 42 falls through to the last `_`.",
        tag: "match-order",
      },

      { t: "h", id: "iflet", text: "if let, let else and matches!" },
      { t: "code", id: "ex-iflet", title: "One case is enough", code: C`fn parse_age(text: &str) -> Option<u8> {
    let Ok(age) = text.trim().parse::<u8>() else {
        return None;
    };
    if age > 130 { None } else { Some(age) }
}

fn main() {
    let config_max = Some(3u8);
    if let Some(max) = config_max {
        println!("The maximum is {max}");
    } else {
        println!("No maximum");
    }
    println!("{:?} {:?} {:?}", parse_age("42"), parse_age("x"), parse_age("200"));
    let c = 'q';
    println!("{}", matches!(c, 'a'..='z'));
}`, after: "`if let PATTERN = value { … }` is a `match` with one arm (and an optional `else`). `let PATTERN = value else { … };` binds the variables for the rest of the function, and the `else` block must leave (with `return`, `break`, `continue` or a panic): the *happy path* stays unindented. `matches!` gives a `bool`." },
      {
        t: "quiz",
        id: "q-enums",
        questions: [
          { q: "Why can't you forget to handle a missing value of type `Option<String>`?", options: ["Rust checks for null at run time", "You can't use it as a `String` until you take the value out, and taking it out makes you handle `None`", "The compiler adds a default value", "`Option` is always `Some`"], answer: 1, explain: "`Option<String>` is not a `String`. `match`, `if let`, `unwrap_or` and friends are the only ways in, and each of them deals with `None`.", tag: "option" },
          { q: "What is wrong with this match on a `u8`?", code: C`match n {
    0 => "zero",
    1..=100 => "small",
}`, options: ["Nothing", "Ranges are not allowed in patterns", "It is not exhaustive: 101 to 255 have no arm", "`0` must come last"], answer: 2, explain: "Every value of the type must be covered. Add `_ => \"big\"` (or `101..=255`).", tag: "match-exhaustive" },
          { q: "In `let Some(x) = opt else { … };`, what must the `else` block do?", options: ["Return a default for `x`", "Diverge: `return`, `break`, `continue` or panic", "Nothing special", "Print an error"], answer: 1, explain: "After the statement `x` must exist, so the `else` branch is not allowed to continue normally." },
        ],
      },
      {
        t: "bug",
        id: "bug-unwrap",
        task: "This program compiles, but it panics when it runs. Which line panics?",
        code: C`fn main() {
    let words = ["apple", "", "cherry"];
    for w in words {
        let first = w.chars().next().unwrap();
        println!("{first}");
    }
}`,
        line: 4,
        explain: "For the empty string, `chars().next()` is `None`, and `unwrap()` panics on `None`. Handle it: `if let Some(first) = w.chars().next() { … }`.",
        fixed: C`fn main() {
    let words = ["apple", "", "cherry"];
    for w in words {
        if let Some(first) = w.chars().next() {
            println!("{first}");
        }
    }
}`,
        tag: "option",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-light",
        title: "Traffic lights",
        task: "Write `enum Light { Red, Yellow, Green }` with a method `next(&self) -> Light` (red → green → yellow → red) and `seconds(&self) -> u32` (red 30, yellow 5, green 25). Derive `Debug` and `PartialEq` so the tests can compare lights.",
        starter: C`#[derive(Debug, PartialEq)]
enum Light {
    Red,
    Yellow,
    Green,
}

impl Light {
    fn next(&self) -> Light {
        todo!()
    }
    fn seconds(&self) -> u32 {
        todo!()
    }
}`,
        tests: C`fn main() {
    assert_eq!(Light::Red.next(), Light::Green);
    assert_eq!(Light::Green.next(), Light::Yellow);
    assert_eq!(Light::Yellow.next(), Light::Red);
    let mut light = Light::Red;
    let mut total = 0;
    for _ in 0..3 {
        total += light.seconds();
        light = light.next();
    }
    assert_eq!(total, 60);
    assert_eq!(light, Light::Red);
    println!("All tests passed.");
}`,
        hints: ["`match self { Light::Red => Light::Green, … }` — inside `impl Light` you can write `Self::Red` too."],
        solution: C`#[derive(Debug, PartialEq)]
enum Light {
    Red,
    Yellow,
    Green,
}

impl Light {
    fn next(&self) -> Light {
        match self {
            Light::Red => Light::Green,
            Light::Green => Light::Yellow,
            Light::Yellow => Light::Red,
        }
    }
    fn seconds(&self) -> u32 {
        match self {
            Light::Red => 30,
            Light::Yellow => 5,
            Light::Green => 25,
        }
    }
}`,
      },
      {
        t: "exercise",
        id: "ex-calc",
        title: "A safe calculator",
        task: "Write `enum Op { Add, Sub, Mul, Div }` and `fn apply(op: &Op, a: i64, b: i64) -> Option<i64>` that returns `None` for a division by zero **and** when the result doesn't fit in an `i64`. Also write `fn parse_op(s: &str) -> Option<Op>` for `+ - * /`.",
        starter: C`enum Op {
    Add,
    Sub,
    Mul,
    Div,
}

fn parse_op(s: &str) -> Option<Op> {
    todo!()
}

fn apply(op: &Op, a: i64, b: i64) -> Option<i64> {
    todo!()
}`,
        tests: C`fn main() {
    let calc = |s: &str, a, b| parse_op(s).and_then(|op| apply(&op, a, b));
    assert_eq!(calc("+", 2, 3), Some(5));
    assert_eq!(calc("-", 2, 3), Some(-1));
    assert_eq!(calc("*", 4, 5), Some(20));
    assert_eq!(calc("/", 7, 2), Some(3));
    assert_eq!(calc("/", 7, 0), None);
    assert_eq!(calc("%", 7, 2), None);
    assert_eq!(calc("*", i64::MAX, 2), None);
    assert_eq!(calc("+", i64::MAX, 1), None);
    println!("All tests passed.");
}`,
        hints: ["`parse_op`: `match s { \"+\" => Some(Op::Add), …, _ => None }`.", "`a.checked_add(b)` already returns an `Option`; so do `checked_sub`, `checked_mul` and `checked_div` (which also gives `None` for a zero divisor)."],
        solution: C`enum Op {
    Add,
    Sub,
    Mul,
    Div,
}

fn parse_op(s: &str) -> Option<Op> {
    match s {
        "+" => Some(Op::Add),
        "-" => Some(Op::Sub),
        "*" => Some(Op::Mul),
        "/" => Some(Op::Div),
        _ => None,
    }
}

fn apply(op: &Op, a: i64, b: i64) -> Option<i64> {
    match op {
        Op::Add => a.checked_add(b),
        Op::Sub => a.checked_sub(b),
        Op::Mul => a.checked_mul(b),
        Op::Div => a.checked_div(b),
    }
}`,
        explainSolution: "The test uses `and_then`: it runs the next step only when the first gave `Some`. You'll meet closures like `|s: &str, a, b| …` in lesson 13.",
      },
      { t: "links", items: [["The book, chapter 6", "https://doc.rust-lang.org/book/ch06-00-enums.html", "Enums and pattern matching"]] },
    ],
  });
})();
