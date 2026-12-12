/*
 * part1.js: lessons 1–3 of "Rust in depth" (chapters 1–3 of the book): getting started, the
 * guessing game, common programming concepts.
 *
 * The format of a lesson (the same in every content file):
 *   {
 *     id, part (see parts.js), title, summary (home page), intro, goals: [...],
 *     book: chapter number(s) of The Rust Programming Language, shown in the lesson
 *     ideas: [...]      extra exercises without tests, suggested on the feedback page
 *     blocks: [...]
 *   }
 * Blocks ("id" must be unique within the lesson; questions are remembered by "<lesson>/<id>"):
 *   { t: "h", id, text }                                  a section; every lesson has id "practice"
 *   { t: "p", text } · { t: "h3", text } · { t: "list" | "olist", items }
 *   { t: "note", kind: "tip" | "warn" | "deeper" | "notebook", title?, text }
 *   { t: "table", head, rows }
 *   { t: "code", id, title?, code, after?, lang?, run: false?, output?, varies?, error?, warn?,
 *        deps?, test?, args?, stdin?, wasm?, host?, crate? }
 *        an example; tools/rust-record.js records its output or compiler message.
 *        lang: "toml" | "shell" | "js" | "text" (not run) · run: false: not run, no output
 *        output + varies: a fixed output for a program whose output differs per run (still compiled)
 *        error: "compile" | "panic" when the example is meant to fail · warn: show the compiler's warnings
 *        deps: crates (rand, trpl) · test: run as `cargo test` · args, stdin: arguments, typed input
 *        wasm: "raw" | "bindgen" with host: the JavaScript that loads it (see part8.js)
 *   { t: "predict", id, code, options?, explain, tag?, (the run fields of "code") }
 *        options: exactly one must match; "It does not compile" matches a refused program, and
 *        "<output>\nthen it panics" one that panics. Without options the student types the output.
 *   { t: "quiz", id, questions: [{ q, code?, options, answer (index), explain, why?: {index: text}, tag? }] }
 *   { t: "bug", id, task?, code, line (1-based, or a list), explain, fixed?, tag?, kind?, lang? }
 *        the tool checks that the code fails to compile or panics (kind: "logic" for a bug that
 *        does neither) and that "fixed" works; lang: "js" for JavaScript (not run)
 *   { t: "order", id, task, code (the right order, a whole program), also?: [other right orders], explain?, tag? }
 *   { t: "exercise", id, title, task, starter?, tests, hints, solution, ideas?, deps? }
 *        tests: a `fn main` that prints "All tests passed." when every check passed; the tool runs
 *        the model solution with it and fails when it doesn't, and checks the starter does not pass
 *   { t: "links", items: [[label, https-url, note]] }
 * Text uses `code`, **bold**, *italic* and [label](url). Code is written with C`…`, String.raw in which
 * \` writes a backtick, so a backslash in Rust code is written once.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = (strings, ...values) => String.raw(strings, ...values).replace(/\\`/g, "`"); // \` writes a backtick

  /* ================================================================ 1. getting started */
  Course.lessons.push({
    id: "start",
    part: "basics",
    book: "1",
    title: "Getting started: rustup, Cargo and hello world",
    summary: "Install Rust, write and compile a first program, and let Cargo manage projects.",
    intro: "Rust is a compiled language: you write source code, the compiler `rustc` turns it into a program, and you run that program. Almost always you let **Cargo**, Rust's build tool and package manager, call the compiler for you [@rb_start].",
    goals: [
      "install Rust with rustup and check the version",
      "explain what `fn main`, `println!` and the `!` of a macro are",
      "create, build, check and run a project with Cargo",
      "read `Cargo.toml` and know where the source and the program end up",
      "format values with `{}` and `{:?}`",
    ],
    ideas: [
      "Make a project `card` that prints a small business card in a box of `*` characters. Put your name in a variable and use `{}` placeholders.",
      "Run `cargo build` and `cargo build --release` in the same project and compare the size and place of the two programs in `target/`.",
      "Break your hello world on purpose in three ways (remove a `;`, a `\"`, the `!`) and read what the compiler says each time.",
    ],
    blocks: [
      { t: "h", id: "install", text: "Installing Rust" },
      { t: "p", text: "The usual way is **rustup**, a small tool that installs and updates the compiler, Cargo and the standard library documentation [@rustup]. On Linux and macOS you run the command from [rustup.rs](https://rustup.rs); on Windows you download `rustup-init.exe` from the same site." },
      { t: "code", id: "ex-install", title: "Install, then check", lang: "shell", run: false, code: C`$ curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
$ rustc --version
rustc 1.97.0 (2d8144b78 2026-07-07)
$ cargo --version
$ rustup update        # later: get the newest stable Rust
$ rustup doc --book    # the book, offline` },
      { t: "note", kind: "tip", text: "Rust releases a new stable version every six weeks, and old code keeps compiling [@rb_nightly]. Big changes come in **editions** (2015, 2018, 2021, 2024): a project chooses its edition in `Cargo.toml`, so it never breaks when a new one comes out [@editions]. This course uses edition 2024." },

      { t: "h", id: "hello", text: "Hello, world" },
      { t: "code", id: "ex-hello", title: "src/main.rs", code: C`fn main() {
    println!("Hello, world!");
}`, after: "`fn main()` is where every program starts. `println!` ends in `!`: it is a **macro**, not a function [@rb_start]. Macros write code for you at compile time; `println!` checks the format string against its arguments before the program ever runs. Statements end with `;`." },
      { t: "p", text: "Without Cargo you could compile this file yourself with `rustc main.rs` and run the program `./main` (`main.exe` on Windows). That is fine for one file; for anything bigger, use Cargo." },
      { t: "code", id: "ex-format", title: "Placeholders", code: C`fn main() {
    let name = "Ferris";
    let legs = 10;
    println!("{} has {} legs", name, legs);
    println!("{name} has {legs} legs");
    println!("{legs:>5}|{name:<8}|");
    println!("{:?}", (name, legs));
}`, after: "`{}` shows a value for people (the `Display` way). A name inside the braces uses the variable directly. After `:` you choose a width and alignment. `{:?}` is the `Debug` way: meant for programmers, it works for many more types, such as this pair (a *tuple*)." },
      {
        t: "predict",
        id: "pr-format",
        code: C`fn main() {
    let x = 7;
    let word = "seven";
    println!("{x} is {word}");
    println!("{:?}", word);
    println!("[{x:3}]");
}`,
        explain: "`{x}` and `{word}` use the variables directly. `{:?}` shows a string *with* quotes: Debug output shows what the value is in code. `{x:3}` pads the number to a width of 3; numbers are aligned to the right by default.",
        tag: "format",
      },

      { t: "h", id: "cargo", text: "Projects with Cargo" },
      { t: "code", id: "ex-cargo", title: "A new project", lang: "shell", run: false, code: C`$ cargo new hello_cargo
    Creating binary (application) \`hello_cargo\` package
$ cd hello_cargo
$ cargo run
   Compiling hello_cargo v0.1.0 (/home/you/hello_cargo)
    Finished \`dev\` profile [unoptimized + debuginfo] target(s) in 0.42s
     Running \`target/debug/hello_cargo\`
Hello, world!` },
      { t: "p", text: "`cargo new` makes a folder with a `Cargo.toml`, a `src/main.rs` with hello world in it, and a new git repository. Your code goes in `src/`; the compiled program goes in `target/`." },
      { t: "code", id: "ex-toml", title: "Cargo.toml", lang: "toml", run: false, code: C`[package]
name = "hello_cargo"
version = "0.1.0"
edition = "2024"

[dependencies]` },
      { t: "table", head: ["Command", "What it does"], rows: [
        ["`cargo build`", "compile into `target/debug/` (fast to compile, slow to run)"],
        ["`cargo run`", "build when something changed, then run the program"],
        ["`cargo check`", "check that the code compiles, without making a program: the fastest feedback while you write"],
        ["`cargo build --release`", "compile with optimisations into `target/release/`: use it to measure speed or to ship"],
        ["`cargo fmt` / `cargo clippy`", "format the code the standard way / find common mistakes and unidiomatic code"],
      ] },
      { t: "note", kind: "notebook", text: "Make one folder for this course and a new project for each exercise: `cargo new practice_1`. Keep `cargo check` (or your editor's rust-analyzer) running while you write: its messages are the fastest teacher you have." },
      {
        t: "quiz",
        id: "q-cargo",
        questions: [
          { q: "You changed one line and want to know as fast as possible whether it still compiles. Which command?", options: ["`cargo run`", "`cargo check`", "`cargo build --release`", "`rustc --version`"], answer: 1, explain: "`cargo check` does all the checks of the compiler but skips making the program, so it is the quickest." },
          { q: "Why does `println!` have an exclamation mark?", options: ["It prints louder (in bold)", "It is a macro: it is expanded into code at compile time", "It can panic", "It returns a value"], answer: 1, explain: "Names that end in `!` are macros. `println!` is expanded into code that formats and prints its arguments, and the format string is checked while compiling.", tag: "macro" },
          { q: "Where does `cargo build --release` put the program?", options: ["`src/release/`", "`target/debug/`", "`target/release/`", "next to `Cargo.toml`"], answer: 2, explain: "Debug builds go to `target/debug/`, optimised release builds to `target/release/`." },
        ],
      },
      {
        t: "bug",
        id: "bug-hello",
        task: "This program does not compile. Which line has the mistake?",
        code: C`fn main() {
    let name = "Rust";
    println("Hello, {name}!");
}`,
        line: 3,
        explain: "`println` is a macro, so it needs the `!`: `println!(\"Hello, {name}!\");`. Without it the compiler looks for a *function* called `println` and finds none.",
        fixed: C`fn main() {
    let name = "Rust";
    println!("Hello, {name}!");
}`,
        tag: "macro",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "order",
        id: "ord-hello",
        task: "Put the lines in the right order so the program prints `Hi, Ada!` and then `Bye.`",
        code: C`fn main() {
    let name = "Ada";
    println!("Hi, {name}!");
    println!("Bye.");
}`,
        explain: "A variable must exist before you use it, and the program runs the lines of `main` from top to bottom.",
      },
      {
        t: "exercise",
        id: "ex-greet",
        title: "A greeting",
        task: ["Write a function `greet(name: &str) -> String` that returns `Hello, <name>!`. The `format!` macro works like `println!` but gives you the text as a `String` instead of printing it.", "You will learn exactly what `&str` and `String` are in the lesson on ownership; for now: `&str` is a piece of text you get, `String` is text you own and can give back."],
        starter: C`fn greet(name: &str) -> String {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(greet("Ada"), "Hello, Ada!");
    assert_eq!(greet("Ferris"), "Hello, Ferris!");
    println!("All tests passed.");
}`,
        hints: ["`format!(\"...\", ...)` takes the same arguments as `println!`.", "The last expression of a function, without `;`, is the value it returns."],
        solution: C`fn greet(name: &str) -> String {
    format!("Hello, {name}!")
}`,
        explainSolution: "`todo!()` compiles but panics when it runs: a handy way to leave a function for later. The solution returns the `String` that `format!` makes; there is no `;` after it, so it is the function's value.",
      },
      { t: "links", items: [
        ["The book, chapter 1", "https://doc.rust-lang.org/book/ch01-00-getting-started.html", "Getting started"],
        ["Rust Playground", "https://play.rust-lang.org", "run Rust in the browser, on Rust's servers"],
      ] },
    ],
  });

  /* ================================================================ 2. guessing game */
  Course.lessons.push({
    id: "guessing",
    part: "basics",
    book: "2",
    title: "A guessing game: input, crates and match",
    summary: "Read input, use the rand crate, compare with `match`, loop until it's right.",
    intro: "The second chapter of the book builds a whole program before explaining the details: the computer picks a secret number and you guess. On the way you meet `let`, `mut`, reading a line, `Result`, crates, `match` and `loop`. Each idea comes back in depth later.",
    goals: [
      "read a line of input with `std::io::stdin().read_line`",
      "explain why `read_line` needs `&mut` and returns a `Result`",
      "add a crate to `Cargo.toml` and use it",
      "turn text into a number with `trim` and `parse`",
      "compare values with `cmp` and a `match` on `Ordering`",
      "repeat with `loop`, leave with `break`, skip with `continue`",
    ],
    ideas: [
      "Count the guesses and print `You got it in 5 guesses!` at the end.",
      "Let the player choose the range first (for example `1 to 1000`) and check that the guess is in it.",
      "Turn it around: you think of a number and the program guesses it, halving the range each time you type `higher` or `lower`.",
    ],
    blocks: [
      { t: "h", id: "input", text: "Reading a line" },
      { t: "code", id: "ex-read", title: "Echo a guess", stdin: "42\n", code: C`use std::io;

fn main() {
    println!("Guess the number!");
    let mut guess = String::new();
    io::stdin()
        .read_line(&mut guess)
        .expect("Failed to read line");
    println!("You guessed: {guess}");
}`, after: "`use std::io;` brings the input/output module into scope. `let mut guess` makes a variable that may change; `String::new()` is an empty, growable string. `read_line` *adds* the typed line (with its newline) to the string, so it needs to change it: `&mut guess` lends it out for changing." },
      { t: "p", text: "`read_line` can fail (the input could be closed, or not be text), so it returns a **`Result`**: either `Ok` with the number of bytes read, or `Err` with the problem. `.expect(\"...\")` says: give me the `Ok` value, and if it is an `Err`, stop the program with this message. Ignoring a `Result` completely gives a warning." },
      {
        t: "quiz",
        id: "q-input",
        questions: [
          { q: "Why is it `&mut guess` and not just `guess`?", options: ["`read_line` must be able to change the string, and `&mut` lends it out for changing", "Because `guess` is a number", "`&mut` makes a copy of the string", "It is only a style choice"], answer: 0, explain: "A reference (`&`) lends a value without giving it away; `&mut` allows the borrower to change it. Lesson 4 explains borrowing in depth.", tag: "mut-borrow" },
          { q: "What does `.expect(\"Failed to read line\")` do when reading works?", options: ["Prints the message", "Gives back the value inside `Ok`", "Nothing: the program stops", "Returns an `Err`"], answer: 1, explain: "On `Ok(value)` it gives `value`; only on `Err` does it stop the program (panic) with the message.", tag: "result-unwrap" },
        ],
      },

      { t: "h", id: "crates", text: "A secret number from a crate" },
      { t: "p", text: "The standard library has no random numbers. A **crate** is a package of Rust code; [crates.io](https://crates.io) holds thousands of them [@rb_guess]. Add `rand` under `[dependencies]` and Cargo downloads and builds it with your project." },
      { t: "code", id: "ex-dep", title: "Cargo.toml", lang: "toml", run: false, code: C`[dependencies]
rand = "0.9"` },
      { t: "p", text: "`\"0.9\"` means *any version compatible with 0.9* (0.9.0, 0.9.1, … but not 0.10) [@cargodeps]. The exact versions Cargo chose are written to `Cargo.lock`, so the project builds the same way next month. `cargo update` moves to newer compatible versions on purpose." },
      { t: "code", id: "ex-rand", title: "Pick a number", deps: ["rand"], code: C`use rand::Rng;

fn main() {
    let secret = rand::rng().random_range(1..=100);
    println!("The secret is between 1 and 100: {}", (1..=100).contains(&secret));
}`, after: "`use rand::Rng;` brings a **trait** into scope: a set of methods (here `random_range`) that the random generator gets. `1..=100` is a range that includes 100. Each run picks another number, so this example only prints whether it is in range." },

      { t: "h", id: "compare", text: "Comparing with match" },
      { t: "code", id: "ex-match", title: "Too small, too big, or right", code: C`use std::cmp::Ordering;

fn main() {
    let secret = 58;
    for guess in [30, 80, 58] {
        match guess.cmp(&secret) {
            Ordering::Less => println!("{guess}: too small"),
            Ordering::Greater => println!("{guess}: too big"),
            Ordering::Equal => println!("{guess}: you win!"),
        }
    }
}`, after: "`cmp` compares two values and returns an `Ordering`: `Less`, `Greater` or `Equal`. A **`match`** looks at a value and runs the first *arm* whose pattern fits. Rust checks that the arms cover every possible value." },
      { t: "p", text: "The typed text is a `String` and the secret is a number: Rust will not compare them. Convert the text first. `trim()` removes the newline and spaces around it; `parse()` turns text into a number. A new variable with the same name **shadows** the old one, so you can keep calling it `guess`." },
      { t: "code", id: "ex-parse", title: "From text to number", stdin: "  58\n", code: C`use std::io;

fn main() {
    let mut guess = String::new();
    io::stdin().read_line(&mut guess).expect("Failed to read line");
    let guess: u32 = guess.trim().parse().expect("Please type a number!");
    println!("{guess} + 1 = {}", guess + 1);
}`, after: "`let guess: u32` says which number type `parse` should make (an unsigned 32-bit integer). Without that annotation Rust can't know what to parse into." },
      {
        t: "predict",
        id: "pr-parse",
        stdin: "ten\n",
        code: C`use std::io;

fn main() {
    let mut guess = String::new();
    io::stdin().read_line(&mut guess).expect("Failed to read line");
    println!("Got it");
    let n: u32 = guess.trim().parse().expect("Please type a number!");
    println!("{}", n * 2);
}`,
        options: ["Got it\n20", "Got it\nthen it panics", "It does not compile", "Got it\n0"],
        explain: "`parse` returns `Err` for `ten`, and `expect` turns that `Err` into a **panic**: the program stops with `Please type a number!` after it already printed `Got it`. Next you will see how `match` handles the error instead.",
        tag: "result-unwrap",
      },

      { t: "h", id: "loop", text: "Looping until it's right" },
      { t: "code", id: "ex-game", title: "The whole game", deps: ["rand"], output: "Guess the number!\nPlease input your guess.\n50\nToo big!\nPlease input your guess.\nabc\nPlease input your guess.\n20\nToo small!\nPlease input your guess.\n37\nYou win!", varies: "One game (your secret number differs)", code: C`use std::cmp::Ordering;
use std::io;
use rand::Rng;

fn main() {
    println!("Guess the number!");
    let secret = rand::rng().random_range(1..=100);
    loop {
        println!("Please input your guess.");
        let mut guess = String::new();
        io::stdin().read_line(&mut guess).expect("Failed to read line");
        let guess: u32 = match guess.trim().parse() {
            Ok(num) => num,
            Err(_) => continue,
        };
        match guess.cmp(&secret) {
            Ordering::Less => println!("Too small!"),
            Ordering::Greater => println!("Too big!"),
            Ordering::Equal => {
                println!("You win!");
                break;
            }
        }
    }
}`, after: "`loop` repeats forever; `break` leaves it. The first `match` handles both results of `parse`: on `Ok(num)` the value becomes the guess, on `Err(_)` (`_` means *any error, I don't need it*) `continue` skips to the next round, so typing `abc` just asks again." },
      {
        t: "predict",
        id: "pr-loop",
        stdin: "x\n9\n5\n",
        code: C`use std::io;

fn main() {
    let secret = 5;
    loop {
        let mut line = String::new();
        io::stdin().read_line(&mut line).expect("read");
        let n: i32 = match line.trim().parse() {
            Ok(n) => n,
            Err(_) => {
                println!("not a number");
                continue;
            }
        };
        if n == secret {
            println!("yes");
            break;
        }
        println!("no");
    }
}`,
        options: ["not a number\nno\nyes", "no\nno\nyes", "not a number\nyes", "no\nyes"],
        explain: "Typed lines: `x` (not a number, `continue`), `9` (no), `5` (yes, `break`).",
        tag: "loop-flow",
      },
      {
        t: "bug",
        id: "bug-compare",
        task: "This does not compile. Which line is the problem?",
        code: C`use std::io;

fn main() {
    let secret: u32 = 42;
    let mut guess = String::new();
    io::stdin().read_line(&mut guess).expect("read");
    if guess == secret {
        println!("You win!");
    }
}`,
        line: 7,
        explain: "`guess` is a `String` and `secret` a `u32`: Rust never converts between them on its own (*mismatched types*). Parse first: `let guess: u32 = guess.trim().parse().expect(\"number\");`.",
        tag: "types-strict",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-hint",
        title: "A hint for a guess",
        task: ["Write `hint(guess: u32, secret: u32) -> &'static str` that returns `\"too small\"`, `\"too big\"` or `\"correct\"`. Use `cmp` and a `match` on `Ordering`.", "(`&'static str` is the type of a text written in the program itself, like `\"correct\"`.)"],
        starter: C`use std::cmp::Ordering;

fn hint(guess: u32, secret: u32) -> &'static str {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(hint(10, 50), "too small");
    assert_eq!(hint(70, 50), "too big");
    assert_eq!(hint(50, 50), "correct");
    println!("All tests passed.");
}`,
        hints: ["`guess.cmp(&secret)` gives an `Ordering`.", "A `match` is an expression: each arm can just be a string, and the match is the value of the function."],
        solution: C`use std::cmp::Ordering;

fn hint(guess: u32, secret: u32) -> &'static str {
    match guess.cmp(&secret) {
        Ordering::Less => "too small",
        Ordering::Greater => "too big",
        Ordering::Equal => "correct",
    }
}`,
      },
      {
        t: "exercise",
        id: "ex-parse-guess",
        title: "Read a guess safely",
        task: "Write `read_guess(line: &str) -> Option<u32>` that returns `Some(number)` when the line (after trimming) is a whole number from 1 to 100, and `None` otherwise. (`Option` is either `Some(value)` or `None`; lesson 6 is about it.)",
        starter: C`fn read_guess(line: &str) -> Option<u32> {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(read_guess("42\n"), Some(42));
    assert_eq!(read_guess("  7 "), Some(7));
    assert_eq!(read_guess("abc"), None);
    assert_eq!(read_guess("0"), None);
    assert_eq!(read_guess("101"), None);
    assert_eq!(read_guess("-5"), None);
    println!("All tests passed.");
}`,
        hints: ["`match line.trim().parse::<u32>() { Ok(n) => ..., Err(_) => None }`", "A match arm can have a condition: `Ok(n) if n >= 1 && n <= 100 => Some(n),`."],
        solution: C`fn read_guess(line: &str) -> Option<u32> {
    match line.trim().parse::<u32>() {
        Ok(n) if (1..=100).contains(&n) => Some(n),
        _ => None,
    }
}`,
        explainSolution: "`parse::<u32>()` (the *turbofish* `::<>`) says what to parse into. `-5` fails to parse as an unsigned number, so it ends up in the `_` arm too.",
      },
      { t: "links", items: [["The book, chapter 2", "https://doc.rust-lang.org/book/ch02-00-guessing-game-tutorial.html", "Programming a guessing game"], ["rand on docs.rs", "https://docs.rs/rand", "the documentation of every crate is on docs.rs"]] },
    ],
  });

  /* ================================================================ 3. common concepts */
  Course.lessons.push({
    id: "concepts",
    part: "basics",
    book: "3",
    title: "Common concepts: variables, types, functions, control flow",
    summary: "Immutability and shadowing, scalar and compound types, expressions, if, loop, while and for.",
    intro: "Most languages have variables, numbers, functions and loops. Rust has them too, with a few twists that matter later: variables are immutable unless you say otherwise, integer types have a fixed size, and almost everything is an **expression** that has a value.",
    goals: [
      "choose between `let`, `let mut`, shadowing and `const`",
      "pick integer and float types and know what happens on overflow",
      "use tuples and arrays, and index them safely",
      "write functions with parameters and a return value",
      "tell statements from expressions (and what a `;` changes)",
      "use `if` as an expression, `loop` with a value, labels, `while` and `for`",
    ],
    ideas: [
      "Write `fahrenheit_to_celsius(f: f64) -> f64` and print a table from 0 °F to 100 °F in steps of 10.",
      "Print the n-th Fibonacci number for n = 0 to 30 with a `for` loop. Which integer type do you need for n = 90?",
      "Print the lyrics of a counting song (*10 green bottles*) with a `for` over a reversed range and `if` for the last verse.",
    ],
    blocks: [
      { t: "h", id: "variables", text: "Variables and mutability" },
      { t: "p", text: "`let x = 5;` makes `x` **immutable**: you can't assign to it again. That is the default because code is easier to follow when values don't change behind your back. Write `let mut` when a variable must change." },
      { t: "code", id: "ex-immut", title: "Assigning twice", error: "compile", code: C`fn main() {
    let x = 5;
    println!("x is {x}");
    x = 6;
    println!("x is {x}");
}`, after: "The compiler explains the problem and even suggests the fix: `let mut x`. Rust's error messages are worth reading in full." },
      { t: "p", text: "**Shadowing** is different: a new `let` with the same name makes a *new* variable that hides the old one. The new one can even have another type. A `const` is a value fixed at compile time, always with a type, written in capitals." },
      { t: "code", id: "ex-shadow", title: "Shadowing and constants", code: C`const SECONDS_PER_HOUR: u32 = 60 * 60;

fn main() {
    let spaces = "   ";
    let spaces = spaces.len();
    let x = 5;
    let x = x + 1;
    {
        let x = x * 2;
        println!("inner x: {x}");
    }
    println!("outer x: {x}, spaces: {spaces}, {SECONDS_PER_HOUR}");
}`, after: "The second `spaces` is a number, the first a text. The `x` inside the braces only lives until `}`; after it, the outer `x` (6) is visible again." },
      {
        t: "predict",
        id: "pr-shadow",
        code: C`fn main() {
    let n = 2;
    let n = n * 10;
    {
        let n = n + 1;
        println!("{n}");
    }
    println!("{n}");
}`,
        explain: "The second `n` is 20. Inside the block a third `n` (21) hides it; after the block it is gone and the outer `n` (20) is printed.",
        tag: "shadow",
      },

      { t: "h", id: "types", text: "Scalar types" },
      { t: "table", head: ["Kind", "Types", "Notes"], rows: [
        ["signed integers", "`i8 i16 i32 i64 i128 isize`", "`i32` is the default; `isize` is as wide as a pointer"],
        ["unsigned integers", "`u8 u16 u32 u64 u128 usize`", "never negative; `usize` is used for indexes and lengths"],
        ["floating point", "`f32 f64`", "`f64` is the default"],
        ["boolean", "`bool`", "`true` or `false`"],
        ["character", "`char`", "one Unicode scalar value, 4 bytes, written `'z'` or `'😻'`"],
      ] },
      { t: "code", id: "ex-literals", title: "Literals", code: C`fn main() {
    let big = 1_000_000;
    let hex = 0xff;
    let bin = 0b1010;
    let byte = b'A';
    let x = 2.0;
    let y: f32 = 3.0;
    let cat = '😻';
    println!("{big} {hex} {bin} {byte} {} {cat}", x / y as f64);
    println!("{} {}", 7 / 2, -7 / 2);
    println!("{} {}", 7 % 3, 7.0 / 2.0);
}`, after: "Integer division rounds towards zero. `as` converts between number types explicitly: Rust never converts on its own, even from `f32` to `f64`." },
      { t: "p", text: "Each integer type has a range: a `u8` holds 0 to 255. What happens at 255 + 1? In a debug build (`cargo run`) the program **panics** with *attempt to add with overflow* [@rb_types; @refoverflow]. In a release build it wraps around to 0 silently. When you want wrapping or a check, say so with methods such as `wrapping_add`, `checked_add` or `saturating_add`." },
      { t: "code", id: "ex-overflow", title: "Choosing what overflow does", code: C`fn main() {
    let x: u8 = 250;
    println!("{:?}", x.checked_add(10));
    println!("{}", x.wrapping_add(10));
    println!("{}", x.saturating_add(10));
    println!("{:?}", x.checked_add(5));
}`, after: "`checked_add` returns an `Option`: `None` when the result doesn't fit, `Some(value)` when it does." },
      {
        t: "predict",
        id: "pr-overflow",
        code: C`fn main() {
    let mut level: u8 = 254;
    for _ in 0..3 {
        level += 1;
        println!("{level}");
    }
}`,
        options: ["255\n0\n1", "255\n256\n257", "255\nthen it panics", "It does not compile"],
        explain: "The recordings on this site use debug builds, like `cargo run`. 254 + 1 = 255 fits; 255 + 1 does not fit in a `u8`, so the program panics with *attempt to add with overflow*. A release build would print 0 instead.",
        tag: "overflow",
      },

      { t: "h", id: "compound", text: "Tuples and arrays" },
      { t: "code", id: "ex-tuple", title: "Grouping values", code: C`fn main() {
    let point: (i32, f64, char) = (500, 6.4, 'x');
    let (a, b, c) = point;
    println!("{a} {b} {c} {}", point.0);
    let months = ["Jan", "Feb", "Mar"];
    let zeros = [0; 5];
    println!("{} {} {:?}", months[1], months.len(), zeros);
}`, after: "A **tuple** groups values of different types; take it apart with a pattern or with `.0`, `.1`. An **array** has a fixed length and one type: `[0; 5]` is five zeros. For a list that grows, use a `Vec` (lesson 8). The empty tuple `()` is called *unit*: the value of things that have no value." },
      {
        t: "predict",
        id: "pr-index",
        code: C`fn main() {
    let a = [10, 20, 30];
    let i = a.len();
    println!("start");
    println!("{}", a[i]);
}`,
        options: ["start\n30", "start\n0", "start\nthen it panics", "It does not compile"],
        explain: "Indexes start at 0, so the last one is `len() - 1`. Rust checks every index while running: `a[3]` panics with *index out of bounds: the len is 3 but the index is 3* instead of reading memory that isn't part of the array [@rb_types]. (With a literal `a[3]` the compiler would even refuse the program.)",
        tag: "bounds",
      },

      { t: "h", id: "functions", text: "Functions, statements and expressions" },
      { t: "code", id: "ex-fn", title: "Parameters and return values", code: C`fn add(a: i32, b: i32) -> i32 {
    a + b
}

fn describe(n: i32) {
    println!("{n} doubled is {}", add(n, n));
}

fn main() {
    describe(21);
    let y = {
        let x = 3;
        x + 1
    };
    println!("y = {y}");
}`, after: "Parameters always have a type. `-> i32` gives the return type. The body's last **expression** (without `;`) is the return value; `return` exists for leaving early. A block `{ … }` is an expression too: its value is its last expression." },
      { t: "p", text: "A **statement** does something and has no value: `let y = 6;` is a statement, so `let x = (let y = 6);` is an error. Putting `;` after an expression turns it into a statement whose value is `()`. That is the most common surprise for newcomers:" },
      { t: "code", id: "ex-semicolon", title: "One semicolon too many", error: "compile", code: C`fn plus_one(x: i32) -> i32 {
    x + 1;
}

fn main() {
    println!("{}", plus_one(5));
}`, after: "The body now ends with a statement, so it returns `()` instead of an `i32`. The compiler points at the `;` and suggests removing it." },
      {
        t: "quiz",
        id: "q-expr",
        questions: [
          { q: "What is the value of this block?", code: C`{
    let a = 4;
    a * 2
}`, options: ["8", "`()`", "4", "it is an error"], answer: 0, explain: "The last line has no `;`, so it is the value of the block: 8.", tag: "expr" },
          { q: "And of this one?", code: C`{
    let a = 4;
    a * 2;
}`, options: ["8", "`()`", "4", "it is an error"], answer: 1, explain: "With the `;` the last line is a statement; a block that ends in a statement has the value `()` (unit).", tag: "expr" },
          { q: "Which declaration does not compile?", options: ["`let x: u8 = 200;`", "`let x: i8 = 200;`", "`let x = -200;`", "`let x: u16 = 200;`"], answer: 1, explain: "An `i8` goes from -128 to 127, so the literal 200 doesn't fit and the compiler refuses it (*literal out of range*).", tag: "overflow" },
        ],
      },

      { t: "h", id: "control", text: "Control flow" },
      { t: "code", id: "ex-if", title: "if is an expression", code: C`fn main() {
    let n = 7;
    if n % 2 == 0 {
        println!("even");
    } else if n % 3 == 0 {
        println!("divisible by 3");
    } else {
        println!("something else");
    }
    let kind = if n > 5 { "big" } else { "small" };
    println!("{kind}");
}`, after: "The condition must be a `bool`: `if n { … }` is an error, Rust doesn't treat numbers as true or false. Because `if` is an expression, both branches must have the same type." },
      { t: "code", id: "ex-loops", title: "loop, while and for", code: C`fn main() {
    let mut counter = 0;
    let result = loop {
        counter += 1;
        if counter == 10 {
            break counter * 2;
        }
    };
    println!("result {result}");

    let mut n = 3;
    while n != 0 {
        print!("{n} ");
        n -= 1;
    }
    println!("liftoff");

    for x in [10, 20, 30] {
        print!("{x} ");
    }
    for i in (1..4).rev() {
        print!("{i} ");
    }
    println!();
}`, after: "`break` can give a value back out of a `loop`. `for` over a collection or a range is the safest and most common loop: no index can go out of bounds. `1..4` is 1, 2, 3; `.rev()` reverses it." },
      { t: "code", id: "ex-labels", title: "Loop labels", code: C`fn main() {
    'outer: for i in 1..=3 {
        for j in 1..=3 {
            if i * j == 4 {
                println!("found {i} x {j}");
                break 'outer;
            }
        }
    }
    println!("done");
}`, after: "A plain `break` leaves the innermost loop. A label (starting with `'`) lets `break` or `continue` act on an outer loop." },
      {
        t: "predict",
        id: "pr-loop-value",
        code: C`fn main() {
    let mut total = 0;
    for i in 1..5 {
        if i == 3 {
            continue;
        }
        total += i;
    }
    let msg = if total > 6 { "high" } else { "low" };
    println!("{total} {msg}");
}`,
        explain: "`1..5` is 1, 2, 3, 4 (5 is not included). 3 is skipped by `continue`, so the total is 1 + 2 + 4 = 7, which is more than 6.",
        tag: "range-end",
      },
      {
        t: "bug",
        id: "bug-if",
        task: "Which line makes this program fail to compile?",
        code: C`fn main() {
    let items = 3;
    let label = if items == 1 { "item" } else { 2 };
    println!("{items} {label}");
}`,
        line: 3,
        explain: "Both branches of an `if` expression must have the same type: one is a `&str`, the other an integer. Write `\"items\"` in the `else`.",
        fixed: C`fn main() {
    let items = 3;
    let label = if items == 1 { "item" } else { "items" };
    println!("{items} {label}");
}`,
        tag: "types-strict",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "order",
        id: "ord-sum",
        task: "Order the lines so the program prints the sum of the even numbers from 1 to 10 (`30`).",
        code: C`fn main() {
    let mut sum = 0;
    for n in 1..=10 {
        if n % 2 == 0 {
            sum += n;
        }
    }
    println!("{sum}");
}`,
      },
      {
        t: "exercise",
        id: "ex-fib",
        title: "Fibonacci",
        task: "Write `fib(n: u32) -> u64` that returns the n-th Fibonacci number, with `fib(0) == 0` and `fib(1) == 1`. Use a loop, not recursion.",
        starter: C`fn fib(n: u32) -> u64 {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(fib(0), 0);
    assert_eq!(fib(1), 1);
    assert_eq!(fib(10), 55);
    assert_eq!(fib(50), 12586269025);
    assert_eq!(fib(90), 2880067194370816120);
    println!("All tests passed.");
}`,
        hints: ["Keep two variables `a` (0) and `b` (1) and update them `n` times.", "In each step: the new `a` is the old `b`, the new `b` is `a + b`. A tuple does it in one line: `(a, b) = (b, a + b);`"],
        solution: C`fn fib(n: u32) -> u64 {
    let (mut a, mut b) = (0u64, 1u64);
    for _ in 0..n {
        (a, b) = (b, a + b);
    }
    a
}`,
        explainSolution: "`fib(90)` still fits in a `u64`; `fib(94)` would overflow, and a debug build would panic.",
      },
      {
        t: "exercise",
        id: "ex-temp",
        title: "Temperatures",
        task: "Write `to_celsius(f: f64) -> f64` and `describe(c: f64) -> &'static str` that returns `\"freezing\"` below 0, `\"cold\"` below 15, `\"mild\"` below 25 and `\"hot\"` otherwise. Use `if` as an expression.",
        starter: C`fn to_celsius(f: f64) -> f64 {
    todo!()
}

fn describe(c: f64) -> &'static str {
    todo!()
}`,
        tests: C`fn main() {
    assert!((to_celsius(212.0) - 100.0).abs() < 1e-9);
    assert!((to_celsius(32.0)).abs() < 1e-9);
    assert_eq!(describe(-3.0), "freezing");
    assert_eq!(describe(10.0), "cold");
    assert_eq!(describe(20.0), "mild");
    assert_eq!(describe(30.0), "hot");
    assert_eq!(describe(to_celsius(50.0)), "cold");
    println!("All tests passed.");
}`,
        hints: ["Celsius = (F − 32) × 5 / 9. Write the numbers as floats: `5.0 / 9.0`.", "An `if … else if … else` chain where every branch is a string literal is one expression."],
        solution: C`fn to_celsius(f: f64) -> f64 {
    (f - 32.0) * 5.0 / 9.0
}

fn describe(c: f64) -> &'static str {
    if c < 0.0 {
        "freezing"
    } else if c < 15.0 {
        "cold"
    } else if c < 25.0 {
        "mild"
    } else {
        "hot"
    }
}`,
        explainSolution: "Floats are compared with a tolerance in the tests: `(a - b).abs() < 1e-9`, because float arithmetic is not always exact.",
      },
      { t: "links", items: [["The book, chapter 3", "https://doc.rust-lang.org/book/ch03-00-common-programming-concepts.html", "Common programming concepts"]] },
    ],
  });
})();
