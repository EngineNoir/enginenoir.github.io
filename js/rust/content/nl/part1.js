/* Dutch version of ../part1.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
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
    title: "Aan de slag: rustup, Cargo en hello world",
    summary: "Installeer Rust, schrijf en compileer een eerste programma, en laat Cargo je projecten beheren.",
    intro: "Rust is een gecompileerde taal: je schrijft broncode, de compiler `rustc` maakt er een programma van, en dat programma draai je. Bijna altijd laat je **Cargo**, het buildgereedschap en de pakketbeheerder van Rust, de compiler voor je aanroepen [@rb_start].",
    goals: [
      "Rust installeren met rustup en de versie controleren",
      "uitleggen wat `fn main`, `println!` en de `!` van een macro zijn",
      "een project maken, bouwen, controleren en draaien met Cargo",
      "`Cargo.toml` lezen en weten waar de broncode en het programma terechtkomen",
      "waarden opmaken met `{}` en `{:?}`",
    ],
    ideas: [
      "Maak een project `card` dat een klein visitekaartje print in een kader van `*`-tekens. Zet je naam in een variabele en gebruik `{}`-plekhouders.",
      "Draai `cargo build` en `cargo build --release` in hetzelfde project en vergelijk de grootte en de plek van de twee programma's in `target/`.",
      "Maak je hello world op drie manieren expres kapot (haal een `;`, een `\"` of de `!` weg) en lees elke keer wat de compiler zegt.",
    ],
    blocks: [
      { t: "h", id: "install", text: "Rust installeren" },
      { t: "p", text: "De gebruikelijke manier is **rustup**, een klein programma dat de compiler, Cargo en de documentatie van de standaardbibliotheek installeert en bijwerkt [@rustup]. Op Linux en macOS draai je het commando van [rustup.rs](https://rustup.rs); op Windows download je `rustup-init.exe` van dezelfde site." },
      { t: "code", id: "ex-install", title: "Installeren, dan controleren", lang: "shell", run: false, code: C`$ curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
$ rustc --version
rustc 1.97.0 (2d8144b78 2026-07-07)
$ cargo --version
$ rustup update        # later: get the newest stable Rust
$ rustup doc --book    # the book, offline` },
      { t: "note", kind: "tip", text: "Rust brengt elke zes weken een nieuwe stabiele versie uit, en oude code blijft compileren [@rb_nightly]. Grote veranderingen komen in **edities** (2015, 2018, 2021, 2024): een project kiest zijn editie in `Cargo.toml`, dus het gaat nooit kapot als er een nieuwe uitkomt [@editions]. Deze cursus gebruikt editie 2024." },

      { t: "h", id: "hello", text: "Hello, world" },
      { t: "code", id: "ex-hello", title: "src/main.rs", code: C`fn main() {
    println!("Hello, world!");
}`, after: "`fn main()` is waar elk programma begint. `println!` eindigt op `!`: het is een **macro**, geen functie [@rb_start]. Macro's schrijven tijdens het compileren code voor je; `println!` controleert de opmaakstring tegen zijn argumenten nog voordat het programma draait. Statements eindigen op `;`." },
      { t: "p", text: "Zonder Cargo zou je dit bestand zelf kunnen compileren met `rustc main.rs` en het programma `./main` draaien (`main.exe` op Windows). Voor één bestand is dat prima; gebruik voor alles wat groter is Cargo." },
      { t: "code", id: "ex-format", title: "Plekhouders", code: C`fn main() {
    let name = "Ferris";
    let legs = 10;
    println!("{} has {} legs", name, legs);
    println!("{name} has {legs} legs");
    println!("{legs:>5}|{name:<8}|");
    println!("{:?}", (name, legs));
}`, after: "`{}` toont een waarde voor mensen (de `Display`-manier). Een naam tussen de accolades gebruikt de variabele direct. Na `:` kies je een breedte en uitlijning. `{:?}` is de `Debug`-manier: bedoeld voor programmeurs, en werkt voor veel meer types, zoals dit paar (een *tuple*)." },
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
        explain: "`{x}` en `{word}` gebruiken de variabelen direct. `{:?}` toont een string *met* aanhalingstekens: Debug-uitvoer laat zien hoe de waarde er in code uitziet. `{x:3}` vult het getal aan tot een breedte van 3; getallen worden standaard rechts uitgelijnd.",
        tag: "format",
      },

      { t: "h", id: "cargo", text: "Projecten met Cargo" },
      { t: "code", id: "ex-cargo", title: "Een nieuw project", lang: "shell", run: false, code: C`$ cargo new hello_cargo
    Creating binary (application) \`hello_cargo\` package
$ cd hello_cargo
$ cargo run
   Compiling hello_cargo v0.1.0 (/home/you/hello_cargo)
    Finished \`dev\` profile [unoptimized + debuginfo] target(s) in 0.42s
     Running \`target/debug/hello_cargo\`
Hello, world!` },
      { t: "p", text: "`cargo new` maakt een map met een `Cargo.toml`, een `src/main.rs` met hello world erin, en een nieuwe git-repository. Je code komt in `src/`; het gecompileerde programma komt in `target/`." },
      { t: "code", id: "ex-toml", title: "Cargo.toml", lang: "toml", run: false, code: C`[package]
name = "hello_cargo"
version = "0.1.0"
edition = "2024"

[dependencies]` },
      { t: "table", head: ["Commando", "Wat het doet"], rows: [
        ["`cargo build`", "compileren naar `target/debug/` (snel te compileren, traag in gebruik)"],
        ["`cargo run`", "bouwen als er iets veranderd is, en dan het programma draaien"],
        ["`cargo check`", "controleren of de code compileert, zonder een programma te maken: de snelste feedback tijdens het schrijven"],
        ["`cargo build --release`", "compileren met optimalisaties naar `target/release/`: gebruik dit om snelheid te meten of om te verspreiden"],
        ["`cargo fmt` / `cargo clippy`", "de code op de standaardmanier opmaken / veelgemaakte fouten en niet-idiomatische code vinden"],
      ] },
      { t: "note", kind: "notebook", text: "Maak één map voor deze cursus en een nieuw project voor elke oefening: `cargo new practice_1`. Laat `cargo check` (of de rust-analyzer van je editor) draaien terwijl je schrijft: zijn meldingen zijn de snelste leraar die je hebt." },
      {
        t: "quiz",
        id: "q-cargo",
        questions: [
          { q: "Je hebt één regel veranderd en wilt zo snel mogelijk weten of het nog compileert. Welk commando?", options: ["`cargo run`", "`cargo check`", "`cargo build --release`", "`rustc --version`"], answer: 1, explain: "`cargo check` doet alle controles van de compiler maar slaat het maken van het programma over, dus het is het snelst." },
          { q: "Waarom heeft `println!` een uitroepteken?", options: ["Het print harder (vetgedrukt)", "Het is een macro: die wordt tijdens het compileren uitgeschreven tot code", "Het kan in paniek gaan", "Het geeft een waarde terug"], answer: 1, explain: "Namen die op `!` eindigen zijn macro's. `println!` wordt uitgeschreven tot code die zijn argumenten opmaakt en print, en de opmaakstring wordt tijdens het compileren gecontroleerd.", tag: "macro" },
          { q: "Waar zet `cargo build --release` het programma?", options: ["`src/release/`", "`target/debug/`", "`target/release/`", "naast `Cargo.toml`"], answer: 2, explain: "Debug-builds gaan naar `target/debug/`, geoptimaliseerde release-builds naar `target/release/`." },
        ],
      },
      {
        t: "bug",
        id: "bug-hello",
        task: "Dit programma compileert niet. Op welke regel zit de fout?",
        code: C`fn main() {
    let name = "Rust";
    println("Hello, {name}!");
}`,
        line: 3,
        explain: "`println` is een macro, dus hij heeft de `!` nodig: `println!(\"Hello, {name}!\");`. Zonder uitroepteken zoekt de compiler een *functie* die `println` heet, en vindt die niet.",
        fixed: C`fn main() {
    let name = "Rust";
    println!("Hello, {name}!");
}`,
        tag: "macro",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "order",
        id: "ord-hello",
        task: "Zet de regels in de goede volgorde, zodat het programma `Hi, Ada!` print en daarna `Bye.`",
        code: C`fn main() {
    let name = "Ada";
    println!("Hi, {name}!");
    println!("Bye.");
}`,
        explain: "Een variabele moet bestaan voordat je hem gebruikt, en het programma voert de regels van `main` van boven naar beneden uit.",
      },
      {
        t: "exercise",
        id: "ex-greet",
        title: "Een begroeting",
        task: ["Schrijf een functie `greet(name: &str) -> String` die `Hello, <name>!` teruggeeft. De macro `format!` werkt als `println!`, maar geeft je de tekst als `String` in plaats van hem te printen.", "Wat `&str` en `String` precies zijn, leer je in de les over ownership; voor nu: `&str` is een stuk tekst dat je krijgt, `String` is tekst die je bezit en kunt teruggeven."],
        starter: C`fn greet(name: &str) -> String {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(greet("Ada"), "Hello, Ada!");
    assert_eq!(greet("Ferris"), "Hello, Ferris!");
    println!("All tests passed.");
}`,
        hints: ["`format!(\"...\", ...)` neemt dezelfde argumenten als `println!`.", "De laatste expressie van een functie, zonder `;`, is de waarde die ze teruggeeft."],
        solution: C`fn greet(name: &str) -> String {
    format!("Hello, {name}!")
}`,
        explainSolution: "`todo!()` compileert, maar geeft een panic als het draait: handig om een functie voor later te laten liggen. De uitwerking geeft de `String` terug die `format!` maakt; er staat geen `;` achter, dus dat is de waarde van de functie.",
      },
      { t: "links", items: [
        ["Het boek, hoofdstuk 1", "https://doc.rust-lang.org/book/ch01-00-getting-started.html", "Getting started (Engels)"],
        ["Rust Playground", "https://play.rust-lang.org", "draai Rust in de browser, op de servers van Rust"],
      ] },
    ],
  });

  /* ================================================================ 2. guessing game */
  Course.lessons.push({
    id: "guessing",
    part: "basics",
    book: "2",
    title: "Een raadspel: invoer, crates en match",
    summary: "Invoer lezen, de crate rand gebruiken, vergelijken met `match`, en herhalen tot het goed is.",
    intro: "Het tweede hoofdstuk van het boek bouwt een heel programma voordat het de details uitlegt: de computer kiest een geheim getal en jij raadt. Onderweg kom je `let`, `mut`, een regel inlezen, `Result`, crates, `match` en `loop` tegen. Elk idee komt later uitgebreid terug.",
    goals: [
      "een regel invoer lezen met `std::io::stdin().read_line`",
      "uitleggen waarom `read_line` `&mut` nodig heeft en een `Result` teruggeeft",
      "een crate aan `Cargo.toml` toevoegen en gebruiken",
      "tekst omzetten in een getal met `trim` en `parse`",
      "waarden vergelijken met `cmp` en een `match` op `Ordering`",
      "herhalen met `loop`, eruit gaan met `break`, overslaan met `continue`",
    ],
    ideas: [
      "Tel de pogingen en print aan het einde `You got it in 5 guesses!`.",
      "Laat de speler eerst het bereik kiezen (bijvoorbeeld `1 to 1000`) en controleer of de gok erbinnen valt.",
      "Draai het om: jij denkt aan een getal en het programma raadt het, en halveert het bereik elke keer dat je `higher` of `lower` typt.",
    ],
    blocks: [
      { t: "h", id: "input", text: "Een regel lezen" },
      { t: "code", id: "ex-read", title: "Een gok terugzeggen", stdin: "42\n", code: C`use std::io;

fn main() {
    println!("Guess the number!");
    let mut guess = String::new();
    io::stdin()
        .read_line(&mut guess)
        .expect("Failed to read line");
    println!("You guessed: {guess}");
}`, after: "`use std::io;` haalt de invoer/uitvoer-module binnen bereik. `let mut guess` maakt een variabele die mag veranderen; `String::new()` is een lege string die kan groeien. `read_line` *voegt* de getypte regel (met newline) toe aan de string, dus hij moet hem kunnen veranderen: `&mut guess` leent hem uit om te veranderen." },
      { t: "p", text: "`read_line` kan mislukken (de invoer kan gesloten zijn, of geen tekst), dus hij geeft een **`Result`** terug: `Ok` met het aantal gelezen bytes, of `Err` met het probleem. `.expect(\"...\")` zegt: geef me de waarde in `Ok`, en stop het programma met deze melding als het een `Err` is. Een `Result` helemaal negeren geeft een waarschuwing." },
      {
        t: "quiz",
        id: "q-input",
        questions: [
          { q: "Waarom is het `&mut guess` en niet gewoon `guess`?", options: ["`read_line` moet de string kunnen veranderen, en `&mut` leent hem uit om te veranderen", "Omdat `guess` een getal is", "`&mut` maakt een kopie van de string", "Het is alleen een kwestie van stijl"], answer: 0, explain: "Een referentie (`&`) leent een waarde uit zonder hem weg te geven; `&mut` laat de lener hem ook veranderen. Les 4 legt lenen uitgebreid uit.", tag: "mut-borrow" },
          { q: "Wat doet `.expect(\"Failed to read line\")` als het lezen lukt?", options: ["Het print de melding", "Het geeft de waarde in `Ok` terug", "Niets: het programma stopt", "Het geeft een `Err` terug"], answer: 1, explain: "Bij `Ok(value)` geeft het `value`; alleen bij `Err` stopt het het programma (panic) met de melding.", tag: "result-unwrap" },
        ],
      },

      { t: "h", id: "crates", text: "Een geheim getal uit een crate" },
      { t: "p", text: "De standaardbibliotheek heeft geen willekeurige getallen. Een **crate** is een pakket Rust-code; op [crates.io](https://crates.io) staan er duizenden [@rb_guess]. Zet `rand` onder `[dependencies]`, en Cargo downloadt en bouwt hem met je project mee." },
      { t: "code", id: "ex-dep", title: "Cargo.toml", lang: "toml", run: false, code: C`[dependencies]
rand = "0.9"` },
      { t: "p", text: "`\"0.9\"` betekent *elke versie die compatibel is met 0.9* (0.9.0, 0.9.1, … maar niet 0.10) [@cargodeps]. De exacte versies die Cargo koos, worden in `Cargo.lock` geschreven, zodat het project volgende maand op dezelfde manier bouwt. `cargo update` stapt bewust over op nieuwere compatibele versies." },
      { t: "code", id: "ex-rand", title: "Een getal kiezen", deps: ["rand"], code: C`use rand::Rng;

fn main() {
    let secret = rand::rng().random_range(1..=100);
    println!("The secret is between 1 and 100: {}", (1..=100).contains(&secret));
}`, after: "`use rand::Rng;` haalt een **trait** binnen bereik: een set methoden (hier `random_range`) die de generator van willekeurige getallen krijgt. `1..=100` is een bereik waar 100 bij hoort. Elke run kiest een ander getal, dus dit voorbeeld print alleen of het binnen het bereik valt." },

      { t: "h", id: "compare", text: "Vergelijken met match" },
      { t: "code", id: "ex-match", title: "Te klein, te groot, of goed", code: C`use std::cmp::Ordering;

fn main() {
    let secret = 58;
    for guess in [30, 80, 58] {
        match guess.cmp(&secret) {
            Ordering::Less => println!("{guess}: too small"),
            Ordering::Greater => println!("{guess}: too big"),
            Ordering::Equal => println!("{guess}: you win!"),
        }
    }
}`, after: "`cmp` vergelijkt twee waarden en geeft een `Ordering` terug: `Less`, `Greater` of `Equal`. Een **`match`** bekijkt een waarde en voert de eerste *arm* uit waarvan het patroon past. Rust controleert dat de armen elke mogelijke waarde dekken." },
      { t: "p", text: "De getypte tekst is een `String` en het geheim is een getal: Rust vergelijkt die niet. Zet de tekst eerst om. `trim()` haalt de newline en de spaties eromheen weg; `parse()` maakt van tekst een getal. Een nieuwe variabele met dezelfde naam **shadowt** de oude, dus je kunt hem `guess` blijven noemen." },
      { t: "code", id: "ex-parse", title: "Van tekst naar getal", stdin: "  58\n", code: C`use std::io;

fn main() {
    let mut guess = String::new();
    io::stdin().read_line(&mut guess).expect("Failed to read line");
    let guess: u32 = guess.trim().parse().expect("Please type a number!");
    println!("{guess} + 1 = {}", guess + 1);
}`, after: "`let guess: u32` zegt welk getaltype `parse` moet maken (een unsigned 32-bits integer). Zonder die annotatie kan Rust niet weten waarnaar het moet parsen." },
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
        explain: "`parse` geeft `Err` voor `ten`, en `expect` maakt van die `Err` een **panic**: het programma stopt met `Please type a number!`, nadat het al `Got it` had geprint. Hierna zie je hoe `match` de fout in plaats daarvan afhandelt.",
        tag: "result-unwrap",
      },

      { t: "h", id: "loop", text: "Herhalen tot het goed is" },
      { t: "code", id: "ex-game", title: "Het hele spel", deps: ["rand"], output: "Guess the number!\nPlease input your guess.\n50\nToo big!\nPlease input your guess.\nabc\nPlease input your guess.\n20\nToo small!\nPlease input your guess.\n37\nYou win!", varies: "Eén spel (jouw geheime getal is anders)", code: C`use std::cmp::Ordering;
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
}`, after: "`loop` herhaalt eindeloos; `break` gaat eruit. De eerste `match` handelt beide resultaten van `parse` af: bij `Ok(num)` wordt de waarde de gok, bij `Err(_)` (`_` betekent *een fout, maakt niet uit welke*) springt `continue` naar de volgende ronde, dus `abc` typen vraagt gewoon opnieuw." },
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
        explain: "Getypte regels: `x` (geen getal, `continue`), `9` (nee), `5` (ja, `break`).",
        tag: "loop-flow",
      },
      {
        t: "bug",
        id: "bug-compare",
        task: "Dit compileert niet. Welke regel is het probleem?",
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
        explain: "`guess` is een `String` en `secret` een `u32`: Rust zet die nooit uit zichzelf om (*mismatched types*). Parse eerst: `let guess: u32 = guess.trim().parse().expect(\"number\");`.",
        tag: "types-strict",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-hint",
        title: "Een hint bij een gok",
        task: ["Schrijf `hint(guess: u32, secret: u32) -> &'static str`, die `\"too small\"`, `\"too big\"` of `\"correct\"` teruggeeft. Gebruik `cmp` en een `match` op `Ordering`.", "(`&'static str` is het type van een tekst die in het programma zelf staat, zoals `\"correct\"`.)"],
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
        hints: ["`guess.cmp(&secret)` geeft een `Ordering`.", "Een `match` is een expressie: elke arm kan gewoon een string zijn, en de match is de waarde van de functie."],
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
        title: "Een gok veilig lezen",
        task: "Schrijf `read_guess(line: &str) -> Option<u32>`, die `Some(number)` teruggeeft als de regel (na trimmen) een heel getal van 1 tot 100 is, en anders `None`. (`Option` is `Some(value)` of `None`; les 6 gaat erover.)",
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
        hints: ["`match line.trim().parse::<u32>() { Ok(n) => ..., Err(_) => None }`", "Een match-arm kan een voorwaarde hebben: `Ok(n) if n >= 1 && n <= 100 => Some(n),`."],
        solution: C`fn read_guess(line: &str) -> Option<u32> {
    match line.trim().parse::<u32>() {
        Ok(n) if (1..=100).contains(&n) => Some(n),
        _ => None,
    }
}`,
        explainSolution: "`parse::<u32>()` (de *turbofish* `::<>`) zegt waarnaar geparst moet worden. `-5` lukt niet als unsigned getal, dus dat komt ook in de `_`-arm terecht.",
      },
      { t: "links", items: [["Het boek, hoofdstuk 2", "https://doc.rust-lang.org/book/ch02-00-guessing-game-tutorial.html", "Programming a guessing game (Engels)"], ["rand op docs.rs", "https://docs.rs/rand", "de documentatie van elke crate staat op docs.rs"]] },
    ],
  });

  /* ================================================================ 3. common concepts */
  Course.lessons.push({
    id: "concepts",
    part: "basics",
    book: "3",
    title: "Algemene begrippen: variabelen, types, functies, besturing",
    summary: "Onveranderlijkheid en shadowing, scalaire en samengestelde types, expressies, if, loop, while en for.",
    intro: "De meeste talen hebben variabelen, getallen, functies en loops. Rust ook, met een paar draaien die later belangrijk worden: variabelen zijn onveranderlijk tenzij je iets anders zegt, integertypes hebben een vaste grootte, en bijna alles is een **expressie** die een waarde heeft.",
    goals: [
      "kiezen tussen `let`, `let mut`, shadowing en `const`",
      "integer- en floattypes kiezen en weten wat er bij overflow gebeurt",
      "tuples en arrays gebruiken, en er veilig in indexeren",
      "functies schrijven met parameters en een returnwaarde",
      "statements en expressies uit elkaar houden (en weten wat een `;` verandert)",
      "`if` als expressie gebruiken, `loop` met een waarde, labels, `while` en `for`",
    ],
    ideas: [
      "Schrijf `fahrenheit_to_celsius(f: f64) -> f64` en print een tabel van 0 °F tot 100 °F in stappen van 10.",
      "Print het n-de Fibonacci-getal voor n = 0 tot 30 met een `for`-loop. Welk integertype heb je nodig voor n = 90?",
      "Print de tekst van een aftelliedje (*10 green bottles*) met een `for` over een omgekeerd bereik en een `if` voor het laatste couplet.",
    ],
    blocks: [
      { t: "h", id: "variables", text: "Variabelen en veranderlijkheid" },
      { t: "p", text: "`let x = 5;` maakt `x` **onveranderlijk**: je kunt er niet opnieuw iets aan toekennen. Dat is de standaard, omdat code makkelijker te volgen is als waarden niet achter je rug veranderen. Schrijf `let mut` als een variabele moet veranderen." },
      { t: "code", id: "ex-immut", title: "Twee keer toekennen", error: "compile", code: C`fn main() {
    let x = 5;
    println!("x is {x}");
    x = 6;
    println!("x is {x}");
}`, after: "De compiler legt het probleem uit en stelt zelfs de oplossing voor: `let mut x`. De foutmeldingen van Rust zijn het waard om helemaal te lezen." },
      { t: "p", text: "**Shadowing** is iets anders: een nieuwe `let` met dezelfde naam maakt een *nieuwe* variabele die de oude verbergt. De nieuwe kan zelfs een ander type hebben. Een `const` is een waarde die vastligt tijdens het compileren, altijd met een type, en in hoofdletters geschreven." },
      { t: "code", id: "ex-shadow", title: "Shadowing en constanten", code: C`const SECONDS_PER_HOUR: u32 = 60 * 60;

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
}`, after: "De tweede `spaces` is een getal, de eerste een tekst. De `x` binnen de accolades leeft maar tot `}`; daarna is de buitenste `x` (6) weer zichtbaar." },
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
        explain: "De tweede `n` is 20. Binnen het blok verbergt een derde `n` (21) hem; na het blok is die weg en wordt de buitenste `n` (20) geprint.",
        tag: "shadow",
      },

      { t: "h", id: "types", text: "Scalaire types" },
      { t: "table", head: ["Soort", "Types", "Opmerkingen"], rows: [
        ["signed integers", "`i8 i16 i32 i64 i128 isize`", "`i32` is de standaard; `isize` is zo breed als een pointer"],
        ["unsigned integers", "`u8 u16 u32 u64 u128 usize`", "nooit negatief; `usize` wordt gebruikt voor indexen en lengtes"],
        ["kommagetallen (floating point)", "`f32 f64`", "`f64` is de standaard"],
        ["boolean", "`bool`", "`true` of `false`"],
        ["teken", "`char`", "één Unicode scalar value, 4 bytes, geschreven als `'z'` of `'😻'`"],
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
}`, after: "Integerdeling rondt af richting nul. `as` zet expliciet om tussen getaltypes: Rust zet nooit uit zichzelf om, zelfs niet van `f32` naar `f64`." },
      { t: "p", text: "Elk integertype heeft een bereik: een `u8` bevat 0 tot 255. Wat gebeurt er bij 255 + 1? In een debug-build (`cargo run`) gaat het programma in **panic** met *attempt to add with overflow* [@rb_types; @refoverflow]. In een release-build loopt het stilletjes rond naar 0. Als je rondlopen of een controle wilt, zeg dat dan met methoden zoals `wrapping_add`, `checked_add` of `saturating_add`." },
      { t: "code", id: "ex-overflow", title: "Kiezen wat overflow doet", code: C`fn main() {
    let x: u8 = 250;
    println!("{:?}", x.checked_add(10));
    println!("{}", x.wrapping_add(10));
    println!("{}", x.saturating_add(10));
    println!("{:?}", x.checked_add(5));
}`, after: "`checked_add` geeft een `Option` terug: `None` als het resultaat niet past, `Some(value)` als het wel past." },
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
        explain: "De opnames op deze site gebruiken debug-builds, zoals `cargo run`. 254 + 1 = 255 past; 255 + 1 past niet in een `u8`, dus het programma gaat in panic met *attempt to add with overflow*. Een release-build zou in plaats daarvan 0 printen.",
        tag: "overflow",
      },

      { t: "h", id: "compound", text: "Tuples en arrays" },
      { t: "code", id: "ex-tuple", title: "Waarden groeperen", code: C`fn main() {
    let point: (i32, f64, char) = (500, 6.4, 'x');
    let (a, b, c) = point;
    println!("{a} {b} {c} {}", point.0);
    let months = ["Jan", "Feb", "Mar"];
    let zeros = [0; 5];
    println!("{} {} {:?}", months[1], months.len(), zeros);
}`, after: "Een **tuple** groepeert waarden van verschillende types; haal hem uit elkaar met een patroon of met `.0`, `.1`. Een **array** heeft een vaste lengte en één type: `[0; 5]` is vijf nullen. Gebruik voor een lijst die groeit een `Vec` (les 8). De lege tuple `()` heet *unit*: de waarde van dingen die geen waarde hebben." },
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
        explain: "Indexen beginnen bij 0, dus de laatste is `len() - 1`. Rust controleert elke index tijdens het draaien: `a[3]` geeft een panic met *index out of bounds: the len is 3 but the index is 3*, in plaats van geheugen te lezen dat niet bij de array hoort [@rb_types]. (Met een letterlijke `a[3]` zou de compiler het programma zelfs weigeren.)",
        tag: "bounds",
      },

      { t: "h", id: "functions", text: "Functies, statements en expressies" },
      { t: "code", id: "ex-fn", title: "Parameters en returnwaarden", code: C`fn add(a: i32, b: i32) -> i32 {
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
}`, after: "Parameters hebben altijd een type. `-> i32` geeft het returntype. De laatste **expressie** van de body (zonder `;`) is de returnwaarde; `return` bestaat om eerder te stoppen. Een blok `{ … }` is ook een expressie: zijn waarde is zijn laatste expressie." },
      { t: "p", text: "Een **statement** doet iets en heeft geen waarde: `let y = 6;` is een statement, dus `let x = (let y = 6);` is een fout. Een `;` achter een expressie maakt er een statement van, met waarde `()`. Dat is de meest voorkomende verrassing voor beginners:" },
      { t: "code", id: "ex-semicolon", title: "Eén puntkomma te veel", error: "compile", code: C`fn plus_one(x: i32) -> i32 {
    x + 1;
}

fn main() {
    println!("{}", plus_one(5));
}`, after: "De body eindigt nu met een statement, dus hij geeft `()` terug in plaats van een `i32`. De compiler wijst naar de `;` en stelt voor hem weg te halen." },
      {
        t: "quiz",
        id: "q-expr",
        questions: [
          { q: "Wat is de waarde van dit blok?", code: C`{
    let a = 4;
    a * 2
}`, options: ["8", "`()`", "4", "het is een fout"], answer: 0, explain: "De laatste regel heeft geen `;`, dus dat is de waarde van het blok: 8.", tag: "expr" },
          { q: "En van dit blok?", code: C`{
    let a = 4;
    a * 2;
}`, options: ["8", "`()`", "4", "het is een fout"], answer: 1, explain: "Met de `;` is de laatste regel een statement; een blok dat eindigt met een statement heeft de waarde `()` (unit).", tag: "expr" },
          { q: "Welke declaratie compileert niet?", options: ["`let x: u8 = 200;`", "`let x: i8 = 200;`", "`let x = -200;`", "`let x: u16 = 200;`"], answer: 1, explain: "Een `i8` gaat van -128 tot 127, dus de literal 200 past niet en de compiler weigert hem (*literal out of range*).", tag: "overflow" },
        ],
      },

      { t: "h", id: "control", text: "Besturing" },
      { t: "code", id: "ex-if", title: "if is een expressie", code: C`fn main() {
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
}`, after: "De voorwaarde moet een `bool` zijn: `if n { … }` is een fout, Rust behandelt getallen niet als waar of onwaar. Omdat `if` een expressie is, moeten beide takken hetzelfde type hebben." },
      { t: "code", id: "ex-loops", title: "loop, while en for", code: C`fn main() {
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
}`, after: "`break` kan een waarde teruggeven uit een `loop`. `for` over een collectie of een bereik is de veiligste en meest gebruikte loop: geen index kan buiten de grenzen gaan. `1..4` is 1, 2, 3; `.rev()` draait het om." },
      { t: "code", id: "ex-labels", title: "Loop-labels", code: C`fn main() {
    'outer: for i in 1..=3 {
        for j in 1..=3 {
            if i * j == 4 {
                println!("found {i} x {j}");
                break 'outer;
            }
        }
    }
    println!("done");
}`, after: "Een gewone `break` verlaat de binnenste loop. Met een label (dat begint met `'`) werken `break` en `continue` op een buitenste loop." },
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
        explain: "`1..5` is 1, 2, 3, 4 (5 hoort er niet bij). 3 wordt overgeslagen door `continue`, dus het totaal is 1 + 2 + 4 = 7, en dat is meer dan 6.",
        tag: "range-end",
      },
      {
        t: "bug",
        id: "bug-if",
        task: "Door welke regel compileert dit programma niet?",
        code: C`fn main() {
    let items = 3;
    let label = if items == 1 { "item" } else { 2 };
    println!("{items} {label}");
}`,
        line: 3,
        explain: "Beide takken van een `if`-expressie moeten hetzelfde type hebben: de ene is een `&str`, de andere een integer. Schrijf `\"items\"` in de `else`.",
        fixed: C`fn main() {
    let items = 3;
    let label = if items == 1 { "item" } else { "items" };
    println!("{items} {label}");
}`,
        tag: "types-strict",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "order",
        id: "ord-sum",
        task: "Zet de regels op volgorde, zodat het programma de som van de even getallen van 1 tot 10 print (`30`).",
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
        task: "Schrijf `fib(n: u32) -> u64`, die het n-de Fibonacci-getal teruggeeft, met `fib(0) == 0` en `fib(1) == 1`. Gebruik een loop, geen recursie.",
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
        hints: ["Houd twee variabelen bij, `a` (0) en `b` (1), en werk ze `n` keer bij.", "In elke stap: de nieuwe `a` is de oude `b`, de nieuwe `b` is `a + b`. Een tuple doet het in één regel: `(a, b) = (b, a + b);`"],
        solution: C`fn fib(n: u32) -> u64 {
    let (mut a, mut b) = (0u64, 1u64);
    for _ in 0..n {
        (a, b) = (b, a + b);
    }
    a
}`,
        explainSolution: "`fib(90)` past nog in een `u64`; `fib(94)` zou overflowen, en een debug-build zou in panic gaan.",
      },
      {
        t: "exercise",
        id: "ex-temp",
        title: "Temperaturen",
        task: "Schrijf `to_celsius(f: f64) -> f64` en `describe(c: f64) -> &'static str`, die `\"freezing\"` teruggeeft onder 0, `\"cold\"` onder 15, `\"mild\"` onder 25 en anders `\"hot\"`. Gebruik `if` als expressie.",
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
        hints: ["Celsius = (F − 32) × 5 / 9. Schrijf de getallen als floats: `5.0 / 9.0`.", "Een keten `if … else if … else` waarin elke tak een stringliteral is, is één expressie."],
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
        explainSolution: "In de tests worden floats vergeleken met een marge: `(a - b).abs() < 1e-9`, omdat rekenen met floats niet altijd exact is.",
      },
      { t: "links", items: [["Het boek, hoofdstuk 3", "https://doc.rust-lang.org/book/ch03-00-common-programming-concepts.html", "Common programming concepts (Engels)"]] },
    ],
  });
})();
