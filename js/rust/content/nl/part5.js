/* Dutch version of ../part5.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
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
    title: "Closures en iterators",
    summary: "Anonieme functies die hun omgeving vangen, `Fn`/`FnMut`/`FnOnce`, en luie ketens van iterators.",
    intro: "Rust leent twee ideeën uit functioneel programmeren. **Closures** zijn functies zonder naam die de variabelen om zich heen kunnen gebruiken. **Iterators** maken één voor één een reeks waarden, en adapters zoals `map` en `filter` combineren ze tot pijplijnen die compileren tot code die even snel is als een met de hand geschreven loop.",
    goals: [
      "closures schrijven, met en zonder typeannotaties",
      "uitleggen hoe een closure vangt: via een referentie, via een mutable referentie of via een move",
      "`FnOnce`, `FnMut` en `Fn` uit elkaar houden",
      "de trait `Iterator` en `next` gebruiken",
      "adapters aan elkaar ketenen (`map`, `filter`, `enumerate`, `zip`, …) en afsluiten met een consumer (`collect`, `sum`, `fold`, …)",
      "uitleggen waarom iterators lui zijn en niets kosten",
    ],
    ideas: [
      "Schrijf `fn compose<A, B, C>(f: impl Fn(A) -> B, g: impl Fn(B) -> C) -> impl Fn(A) -> C`.",
      "Implementeer `Iterator` voor een struct `Fibonacci` en print de eerste 20 even Fibonacci-getallen met alleen adapters.",
      "Herschrijf drie loops uit eerdere lessen als ketens van iterators. Welke worden duidelijker, en welke niet?",
    ],
    blocks: [
      { t: "h", id: "closures", text: "Closures" },
      { t: "code", id: "ex-closure", title: "Closures vangen hun omgeving", code: C`#[derive(Debug, Clone, Copy)]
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
}`, after: "Een closure schrijf je als `|parameters| body`. De types worden meestal afgeleid uit het eerste gebruik. Anders dan een functie kan een closure variabelen gebruiken van de plek waar hij werd gemaakt (`offset`, `most_stocked`): hij **vangt** ze." },
      { t: "code", id: "ex-capture", title: "Drie manieren van vangen", code: C`use std::thread;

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
}`, after: "Een closure vangt elke variabele op de zwakste manier die zijn body nodig heeft: een gedeelde lening, een mutable lening, of door ownership te nemen [@rb_closures]. `move` dwingt ownership af: nodig als de closure langer kan leven dan de huidige functie, zoals bij een nieuwe thread (les 16). Zolang `borrows_mutably` bestaat, mag niets anders `list2` gebruiken." },
      { t: "table", head: ["Trait", "De closure…", "Kan worden aangeroepen"], rows: [
        ["`FnOnce`", "verplaatst een gevangen waarde uit zijn body", "één keer"],
        ["`FnMut`", "verandert een gevangen waarde", "vaak, maar niet tegelijk"],
        ["`Fn`", "leest alleen (of vangt niets)", "vaak, zelfs tegelijk"],
      ] },
      { t: "p", text: "Elke closure implementeert `FnOnce`; closures die niets eruit verplaatsen implementeren ook `FnMut`; closures die niets veranderen implementeren ook `Fn`. Functies die closures nemen, zeggen welke ze nodig hebben: `unwrap_or_else` neemt een `FnOnce` (hij roept hem hoogstens één keer aan), `sort_by_key` een `FnMut` (hij roept hem voor elk item aan)." },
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
        explain: "De closure leent `count` mutable en telt er bij elke aanroep 1 bij op: de derde aanroep geeft 3. Na het laatste gebruik van `tick` eindigt de lening, dus `count` kan worden geprint: 3.",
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
        explain: "De body verplaatst `name` uit de closure, dus de closure is alleen `FnOnce`: na de eerste aanroep is er niets meer om te verplaatsen. Hem twee keer aanroepen is een compileerfout (*closure cannot be invoked more than once*).",
        tag: "closure-capture",
      },
      { t: "code", id: "ex-sort-key", title: "Closures als argumenten", code: C`#[derive(Debug)]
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
      { t: "code", id: "ex-next", title: "De trait Iterator", code: C`fn main() {
    let v = vec![1, 2, 3];
    let mut it = v.iter();
    println!("{:?}", it.next());
    println!("{:?}", it.next());
    println!("{:?}", it.next());
    println!("{:?}", it.next());
    let names = vec![String::from("a"), String::from("b")];
    let owned: Vec<String> = names.into_iter().collect();
    println!("{owned:?}");
}`, after: "De trait `Iterator` vraagt één methode: `fn next(&mut self) -> Option<Self::Item>`, die aan het einde `None` geeft. `iter()` geeft referenties, `iter_mut()` mutable referenties, `into_iter()` de waarden zelf (die verbruikt de collectie). Een `for`-loop roept `into_iter` en `next` voor je aan." },
      { t: "code", id: "ex-chain", title: "Adapters en consumers", code: C`fn main() {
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
}`, after: "**Adapters** (`map`, `filter`, `enumerate`, `zip`, `take`, `skip`, `rev`, `chain`, `flat_map`, …) maken van een iterator een andere iterator. **Consumers** (`collect`, `sum`, `count`, `fold`, `max`, `find`, `any`, …) laten hem lopen. `filter` krijgt een referentie naar elk item, dus over `iter()` ziet hij `&&i32`; het patroon `|&&x|` haalt beide referenties eraf." },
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
        explain: "Iterator-adapters zijn **lui**: de `map` maken doet niets. Pas `collect` trekt de items erdoor, één voor één, dus eerst komt `before` en dan `visiting 1`, `visiting 2`, `visiting 3`. (De compiler waarschuwt zelfs voor ongebruikte iterators: *iterators are lazy and do nothing unless consumed*.)",
        tag: "iter-lazy",
      },
      { t: "code", id: "ex-own-iter", title: "Je eigen iterator", code: C`struct Countdown {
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
}`, after: "Implementeer `next`, en elke adapter en consumer van de standaardbibliotheek werkt op je type. `type Item = u32;` is een *associated type*: het type van de items (les 20)." },
      { t: "note", kind: "deeper", title: "Zonder kosten", text: "Een keten van iterators wordt gecompileerd tot dezelfde machinecode als een goed geschreven loop, soms zelfs betere (controles op grenzen verdwijnen, loops worden uitgerold) [@rb_perf]. Het boek vergelijkt de twee versies van een zoekfunctie in minigrep: ze zijn even snel. Kies dus wat het best leest." },
      { t: "code", id: "ex-minigrep-iter", title: "minigrep met iterators", code: C`fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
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
}`, after: "`Config::build` neemt nu ownership van de iterator met argumenten (`env::args()` in het echte programma) en verplaatst elke `String` eruit: geen `clone` meer. `search` is één regel geworden, zonder mutable vector." },
      {
        t: "quiz",
        id: "q-iter",
        questions: [
          { q: "Wat doet `v.iter().map(|x| x + 1);` (alleen, als statement)?", options: ["Het telt 1 op bij elk item van `v`", "Niets: de iterator wordt nooit verbruikt", "Het geeft een nieuwe vector terug", "Het gaat in panic"], answer: 1, explain: "Adapters zijn lui. Je hebt een consumer nodig, zoals `collect`, `sum` of een `for`-loop.", tag: "iter-lazy" },
          { q: "`let r: Vec<_> = names.into_iter().collect();` Wat gebeurt er met `names`?", options: ["Hij wordt geleend", "Hij wordt verplaatst: `into_iter` verbruikt hem", "Hij wordt gekloond", "Hij wordt leeg, maar blijft bruikbaar"], answer: 1, explain: "`into_iter()` op een `Vec` neemt ownership en geeft de items by value.", tag: "move" },
          { q: "Een functie neemt `f: impl Fn(i32) -> i32`. Kun je een closure meegeven die `count += 1` doet?", options: ["Ja", "Nee: hij verandert een gevangen waarde, dus hij is alleen `FnMut`", "Alleen met `move`", "Alleen als `count` een `u32` is"], answer: 1, explain: "`Fn`-closures mogen hun gevangen waarden alleen lezen; er een veranderen maakt hem `FnMut`.", tag: "closure-capture" },
        ],
      },
      {
        t: "bug",
        id: "bug-iter",
        task: "Dit compileert niet. Welke regel is fout?",
        code: C`fn main() {
    let words = vec!["apple", "bob", "kayak", "rust"];
    let lengths = words.iter().map(|w| w.len());
    let total: usize = lengths.sum();
    let longest = lengths.max();
    println!("{total} {longest:?}");
}`,
        line: 5,
        explain: "`sum` neemt de iterator **by value** en verbruikt hem: een iterator kun je maar één keer doorlopen. `lengths` is op regel 4 verplaatst, dus regel 5 faalt met *use of moved value*. Maak een nieuwe iterator voor de tweede vraag.",
        fixed: C`fn main() {
    let words = vec!["apple", "bob", "kayak", "rust"];
    let total: usize = words.iter().map(|w| w.len()).sum();
    let longest = words.iter().map(|w| w.len()).max();
    println!("{total} {longest:?}");
}`,
        tag: "move",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-chains",
        title: "Ketens van iterators",
        task: "Schrijf elke functie als **één** keten van iterators, zonder `for`-loops of `mut`: `sum_of_squares_of_odds(v: &[i64]) -> i64`, `capitalized(words: &[&str]) -> Vec<String>` (eerste letter als hoofdletter) en `word_lengths(text: &str) -> Vec<(String, usize)>` (elk woord in kleine letters met zijn lengte, zonder woorden korter dan 3).",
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
        hints: ["`v.iter().filter(|&&x| x % 2 != 0).map(|x| x * x).sum()` — let op negatieve oneven getallen: `x % 2 != 0` werkt voor die getallen, `x % 2 == 1` niet.", "Voor de hoofdletter: `let mut c = w.chars(); match c.next() { Some(f) => f.to_uppercase().chain(c).collect(), None => String::new() }`."],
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
        explainSolution: "`to_uppercase` op een `char` geeft een iterator terug (sommige letters worden er twee, zoals `ß` → `SS`); daarom wordt hij met de rest geketend in plaats van gepusht.",
      },
      {
        t: "exercise",
        id: "ex-counter",
        title: "Maak een teller met een closure",
        task: "Schrijf `make_counter(step: i32) -> impl FnMut() -> i32`, die een closure teruggeeft; elke aanroep geeft de volgende waarde: `step`, `2 * step`, `3 * step`, … En `apply_n(f: impl Fn(i32) -> i32, n: usize, x: i32) -> i32`, die `f` `n` keer op `x` toepast.",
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
        hints: ["De closure heeft zijn eigen toestand nodig: `let mut current = 0;` ervoor, en `move` zodat de closure die variabele bezit.", "`(0..n).fold(x, |acc, _| f(acc))`"],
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
        explainSolution: "Elke aanroep van `make_counter` maakt een nieuwe closure met zijn eigen `current`, dus `by3` en `by1` delen geen toestand.",
      },
      { t: "links", items: [["Het boek, hoofdstuk 13", "https://doc.rust-lang.org/book/ch13-00-functional-features.html", "Iterators and closures (Engels)"], ["std::iter::Iterator", "https://doc.rust-lang.org/std/iter/trait.Iterator.html", "elke adapter en consumer (Engels)"]] },
    ],
  });

  /* ================================================================ 14. cargo and crates.io */
  Course.lessons.push({
    id: "cargo",
    part: "functional",
    book: "14",
    title: "Meer over Cargo en crates.io",
    summary: "Release-profielen, documentatiecommentaar en doc tests, publiceren, workspaces en `cargo install`.",
    intro: "Cargo doet meer dan bouwen en draaien. Deze les behandelt wat je nodig hebt als een project groeit of als je het deelt: buildprofielen, documentatie die wordt getest, een crate publiceren, en **workspaces** voor projecten met meerdere crates.",
    goals: [
      "optimalisatie-instellingen veranderen in `[profile.dev]` en `[profile.release]`",
      "documentatiecommentaar schrijven (`///`, `//!`) met voorbeelden die als tests draaien",
      "een publieke API vormgeven met `pub use`",
      "beschrijven wat publiceren op crates.io inhoudt, en dat het permanent is",
      "meerdere crates ordenen in een workspace",
      "binaries installeren met `cargo install` en Cargo uitbreiden met subcommando's",
    ],
    ideas: [
      "Maak van een van je eerdere oefeningen een library crate met volledige documentatie, en bekijk die met `cargo doc --open`.",
      "Maak een workspace met een library `core` en twee binaries die hem gebruiken. Controleer dat er maar één `Cargo.lock` en één `target/` is.",
      "Schrijf een doc-voorbeeld dat in panic hoort te gaan (met ```` ```should_panic ````) en een dat alleen wordt gecompileerd (```` ```no_run ````).",
    ],
    blocks: [
      { t: "h", id: "profiles", text: "Release-profielen" },
      { t: "code", id: "ex-profile", title: "Cargo.toml", lang: "toml", run: false, code: C`[profile.dev]
opt-level = 1      # a little optimisation, even while developing

[profile.release]
opt-level = 3      # the default for release
lto = true         # optimise across crates: slower to build, faster program
codegen-units = 1
panic = "abort"    # no unwinding: smaller program` },
      { t: "p", text: "`cargo build` gebruikt het profiel `dev` (`opt-level = 0`: snel te compileren), `cargo build --release` het profiel `release` [@cargoprofiles]. Je schrijft alleen de instellingen op die je wilt veranderen. Onthoud dat controles op integer overflow aan staan in `dev` en uit in `release`." },

      { t: "h", id: "docs", text: "Documentatiecommentaar" },
      { t: "code", id: "ex-doc", title: "src/lib.rs van een crate my_crate", run: false, code: C`//! # My Crate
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
      { t: "p", text: "`///` documenteert het item erna, `//!` het item waarin het staat (hier de hele crate). De tekst is Markdown. `cargo doc --open` bouwt HTML-documentatie voor je crate en al zijn dependencies. Gebruikelijke secties zijn **Examples**, **Panics**, **Errors** en **Safety** (voor `unsafe`-functies)." },
      { t: "note", kind: "tip", title: "Doc tests", text: "`cargo test` compileert en draait ook de codeblokken in je documentatie (*doc tests*) [@rustdoctests]. De voorbeelden in je documentatie kunnen dus niet ongemerkt verouderen: als de API verandert, faalt de doc test." },
      { t: "code", id: "ex-reexport", title: "Een handige publieke API met pub use", code: C`pub mod kinds {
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
}`, after: "Binnen de crate kan de code worden geordend zoals het *jou* uitkomt. `pub use` bovenaan exporteert de belangrijke items opnieuw, zodat gebruikers `art::mix` schrijven in plaats van `art::utils::mix`, en de voorpagina van de documentatie ze opsomt." },

      { t: "h", id: "publish", text: "Publiceren op crates.io" },
      { t: "olist", items: [
        "Maak een account op crates.io (met GitHub) en draai `cargo login` met je API-token.",
        "Geef het package een unieke `name`, een `description` en een `license` (zoals `\"MIT OR Apache-2.0\"`) in `Cargo.toml`.",
        "Draai `cargo publish`. Elke versie is **permanent**: ze kan nooit worden verwijderd of overschreven, zodat builds die ervan afhangen blijven werken [@cargopublish].",
        "Verander voor een nieuwe versie `version` volgens [semantic versioning](https://semver.org) en publiceer opnieuw. `cargo yank --vers 1.0.1` voorkomt dat nieuwe projecten een kapotte versie kiezen, zonder projecten die hem al gebruiken kapot te maken.",
      ] },
      { t: "note", kind: "warn", text: "Zet nooit geheimen in een gepubliceerde crate: alles in de packagemap dat niet is uitgesloten, wordt geüpload en is voor altijd openbaar. `cargo package --list` toont wat er mee zou gaan." },

      { t: "h", id: "workspaces", text: "Workspaces" },
      { t: "code", id: "ex-workspace", title: "Een workspace", lang: "toml", run: false, code: C`# add/Cargo.toml (the workspace root)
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
      { t: "p", text: "Een **workspace** is een set packages die één `Cargo.lock` delen (zodat ze allemaal dezelfde versies van dependencies gebruiken) en één map `target/` (zodat niets twee keer wordt gecompileerd) [@cargoworkspaces]. Draai een lid met `cargo run -p adder` en test er een met `cargo test -p add_one`. Elk lid noemt nog steeds zijn eigen dependencies." },

      { t: "h", id: "install", text: "cargo install en uitbreidingen" },
      { t: "p", text: "`cargo install ripgrep` downloadt, bouwt en installeert een binary crate in `~/.cargo/bin` (die moet in je `PATH` staan). Elk programma dat `cargo-something` heet en in je `PATH` staat, kun je draaien als `cargo something`: zo haken gereedschappen zoals `cargo-watch` of `wasm-pack` (zie de laatste twee lessen) in op Cargo." },
      {
        t: "quiz",
        id: "q-cargo",
        questions: [
          { q: "Waar komen doc tests vandaan?", options: ["de map `tests/`", "codeblokken in `///`-documentatiecommentaar", "`#[test]`-functies", "alleen de README"], answer: 1, explain: "`cargo test` compileert en draait de voorbeelden in documentatiecommentaar, zodat ze kloppen." },
          { q: "Je hebt versie 1.0.1 gepubliceerd met een ernstige bug. Wat kun je doen?", options: ["Hem verwijderen van crates.io", "Hem overschrijven met een gerepareerde 1.0.1", "1.0.2 publiceren en 1.0.1 `cargo yank`en", "Helemaal niets"], answer: 2, explain: "Gepubliceerde versies zijn permanent. Yanken voorkomt dat nieuwe projecten hem kiezen; bestaande `Cargo.lock`-bestanden blijven werken." },
          { q: "Wat delen de leden van een workspace?", options: ["Hun broncode", "Eén `Cargo.lock` en één map `target/`", "Eén versienummer", "Hun dependencies, automatisch"], answer: 1, explain: "Leden delen het lockbestand en de buildmap; elk declareert nog zijn eigen dependencies." },
          { q: "Wat documenteert `//!`?", options: ["Het volgende item", "Het item dat het commentaar bevat (bijvoorbeeld de hele crate, bovenaan `lib.rs`)", "Alleen privé-items", "Niets: het is gewoon commentaar"], answer: 1, explain: "`//!` is een inner doc comment, gebruikt bovenaan een crate of module." },
        ],
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-doc-crate",
        title: "Een gedocumenteerde minilibrary",
        task: ["Schrijf een module `temperature` met `pub fn c_to_f(c: f64) -> f64` en `pub fn f_to_c(f: f64) -> f64`, elk met een `///`-commentaar met een sectie **Examples**, en exporteer beide bovenaan opnieuw met `pub use`.", "In een echte library crate zou `cargo test` je voorbeelden draaien; hier controleert het testprogramma de functies en de re-export."],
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
        hints: ["`pub use temperature::{c_to_f, f_to_c};`", "In een voorbeeld in een doc comment zou je `my_crate::c_to_f(100.0)` schrijven, omdat doc tests je crate van buitenaf gebruiken."],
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
      { t: "links", items: [["Het boek, hoofdstuk 14", "https://doc.rust-lang.org/book/ch14-00-more-about-cargo.html", "More about Cargo and crates.io (Engels)"], ["The Cargo Book", "https://doc.rust-lang.org/cargo/", "elke instelling van Cargo.toml (Engels)"]] },
    ],
  });

  /* ================================================================ 15. smart pointers */
  Course.lessons.push({
    id: "smart",
    part: "functional",
    book: "15",
    title: "Smart pointers: Box, Rc, RefCell en Weak",
    summary: "Heap-allocatie met `Box`, `Deref` en `Drop`, gedeelde ownership met `Rc`, interior mutability met `RefCell`, en cycli van referenties.",
    intro: "Een **smart pointer** is een struct die zich gedraagt als een referentie, maar zijn data bezit en er een functie aan toevoegt [@rb_smart]. `String` en `Vec` zijn al smart pointers. Deze les behandelt `Box<T>` (één eigenaar, data op de heap), `Rc<T>` (meerdere eigenaren), `RefCell<T>` (leenregels gecontroleerd tijdens het draaien) en `Weak<T>` (een referentie die zijn data niet in leven houdt).",
    goals: [
      "data op de heap zetten met `Box`, en recursieve types mogelijk maken",
      "`Deref` implementeren en deref coercion uitleggen",
      "`Drop` gebruiken om code te draaien als een waarde verdwijnt, en `drop()` om dat eerder te doen",
      "ownership delen met `Rc` en referenties tellen",
      "data achter een gedeelde referentie veranderen met `RefCell`, en weten wanneer die in panic gaat",
      "geheugenlekken door cycli van referenties voorkomen met `Weak`",
    ],
    ideas: [
      "Bouw een binaire zoekboom met kinderen van het type `Option<Box<Node>>`: `insert`, `contains` en een in-order-doorloop.",
      "Modelleer een stamboom: hebben kinderen een `Rc` naar ouders? Of ouders naar kinderen? Bepaal welke koppelingen `Weak` moeten zijn, en test met `Rc::strong_count` dat er niets lekt.",
      "Schrijf een `MockMessenger` die berichten opslaat in een `RefCell<Vec<String>>`, en gebruik hem om code te testen die alleen een `&dyn Messenger` krijgt.",
    ],
    blocks: [
      { t: "h", id: "box", text: "Box<T>" },
      { t: "code", id: "ex-box", title: "Een recursief type heeft een Box nodig", code: C`#[derive(Debug)]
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
}`, after: "`Box::new(5)` zet de 5 op de heap; de box (een pointer) staat op de stack. Een type dat zichzelf direct bevat, zou oneindig groot zijn, dus de compiler weigert `Cons(i32, List)`. Een `Box` heeft een bekende grootte (één pointer), en dat doorbreekt de keten." },
      { t: "code", id: "ex-recursive-error", title: "Zonder de Box", error: "compile", code: C`enum List {
    Cons(i32, List),
    Nil,
}

fn main() {}`, after: "De compiler legt het probleem uit *en* stelt de oplossing voor: *insert some indirection (e.g., a `Box`, `Rc`, or `&`)*." },

      { t: "h", id: "deref", text: "Deref en Drop" },
      { t: "code", id: "ex-deref", title: "Je eigen smart pointer", code: C`use std::ops::Deref;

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
}`, after: "`Deref` laat `*y` werken. **Deref coercion**: `&MyBox<String>` wordt automatisch `&String` en daarna `&str` als een functie een `&str` wil. `Drop` draait code als een waarde buiten bereik raakt; waarden worden opgeruimd in omgekeerde volgorde van aanmaken. Je kunt `.drop()` niet zelf aanroepen, maar `std::mem::drop(value)` (in de prelude als `drop`) ruimt hem eerder op." },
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
        explain: "`let _ = D(3);` bindt de waarde nergens aan, dus hij wordt meteen opgeruimd, vóór `main ends`. (`let _y` bindt *wel*: een naam die met `_` begint, onderdrukt alleen de waarschuwing over ongebruikte variabelen.) Aan het einde worden `_y` en `_x` in omgekeerde volgorde opgeruimd: 2, en dan 1.",
        tag: "drop-order",
      },

      { t: "h", id: "rc", text: "Rc<T>: gedeelde ownership" },
      { t: "code", id: "ex-rc", title: "Twee lijsten delen een staart", code: C`use std::rc::Rc;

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
}`, after: "`Rc` (*reference counted*) houdt bij hoeveel eigenaren er zijn; de data wordt opgeruimd als de telling 0 bereikt. `Rc::clone(&a)` kopieert de data niet, maar telt alleen 1 bij de telling op. `Rc` geeft alleen gedeelde (lees)toegang, en is voor één thread; les 16 heeft `Arc` voor threads." },

      { t: "h", id: "refcell", text: "RefCell<T>: interior mutability" },
      { t: "p", text: "Soms weet je dat een verandering veilig is, maar kan de compiler het niet bewijzen: een waarde heeft meerdere eigenaren, of een methode neemt `&self` maar moet een cache bijwerken. **`RefCell<T>`** verplaatst de leenregels van compileertijd naar looptijd: `borrow()` en `borrow_mut()` geven referenties uit en houden de telling bij; de regels breken geeft een **panic** in plaats van een compileerfout." },
      { t: "code", id: "ex-refcell", title: "Een mock die berichten opslaat", code: C`use std::cell::RefCell;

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
}`, after: "`send` neemt `&self` (dat zegt de trait), maar de mock moet zijn lijst veranderen. De `RefCell` maakt dat mogelijk. `borrow_mut()` geeft een guard terug die als mutable lening telt tot hij wordt opgeruimd." },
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
        explain: "Het compileert: `RefCell` controleert leningen pas tijdens het draaien. `reader` leeft nog als `borrow_mut` wordt aangeroepen, dus de tweede lening mislukt met *already borrowed: BorrowMutError* en het programma gaat in panic.",
        tag: "refcell-panic",
      },
      { t: "code", id: "ex-rc-refcell", title: "Rc<RefCell<T>>: gedeeld en veranderbaar", code: C`use std::cell::RefCell;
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
}`, after: "`Rc` geeft meerdere eigenaren, `RefCell` laat elk van hen de waarde veranderen. Deze combinatie is gewoon in code met één thread, zoals grafen en GUI's; de versie voor threads is `Arc<Mutex<T>>`." },

      { t: "h", id: "weak", text: "Cycli van referenties en Weak<T>" },
      { t: "p", text: "Twee `Rc`s die naar elkaar wijzen, houden elkaars telling voor altijd boven 0: een **geheugenlek**. De veiligheidsgaranties van Rust omvatten niet *geen lekken* [@rb_cycles; @refbehavior]. De oplossing is één richting **`Weak`** te maken: een `Weak` bezit niets, en `upgrade()` geeft een `Option<Rc<T>>` die `None` is zodra de data weg is." },
      { t: "code", id: "ex-weak", title: "Een boom met koppelingen naar de ouder", code: C`use std::cell::RefCell;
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
}`, after: "Ouders bezitten hun kinderen (`Rc`), kinderen wijzen alleen terug (`Weak`). Als `branch` buiten bereik raakt, bereikt zijn strong count 0, wordt hij opgeruimd, en geeft `upgrade()` van het blad `None`." },
      {
        t: "quiz",
        id: "q-smart",
        questions: [
          { q: "Met welk type kunnen meerdere delen van een programma met één thread dezelfde waarde bezitten?", options: ["`Box<T>`", "`Rc<T>`", "`RefCell<T>`", "`&mut T`"], answer: 1, explain: "`Rc` telt eigenaren. `Box` heeft precies één eigenaar; `RefCell` gaat over veranderbaarheid, niet over ownership.", tag: "rc-refcell" },
          { q: "Wat gebeurt er als je de leenregels breekt met een `RefCell`?", options: ["Een compileerfout", "Een panic tijdens het draaien", "Undefined behaviour", "Niets, `RefCell` heeft geen regels"], answer: 1, explain: "Dezelfde regels gelden, maar ze worden tijdens het draaien gecontroleerd.", tag: "refcell-panic" },
          { q: "Wat kopieert `Rc::clone(&a)`?", options: ["De hele waarde", "Niets dan de pointer: hij telt 1 op bij de referentietelling", "Alleen het eerste niveau", "Hij verplaatst `a`"], answer: 1, explain: "Daarom geeft het boek de voorkeur aan `Rc::clone(&a)` boven `a.clone()`: zo is duidelijk dat deze kloon goedkoop is.", tag: "rc-refcell" },
          { q: "Waarom kun je niet `enum Tree { Node(i32, Tree, Tree), Leaf }` schrijven?", options: ["Enums kunnen zichzelf niet bevatten", "Het type zou oneindig groot zijn; een `Box` (of een andere pointer) geeft het een bekende grootte", "Twee velden van hetzelfde type mogen niet", "Het heeft `#[derive(Debug)]` nodig"], answer: 1, explain: "Gebruik `Node(i32, Box<Tree>, Box<Tree>)`." },
        ],
      },
      {
        t: "bug",
        id: "bug-rc-mut",
        task: "Welke regel compileert niet?",
        code: C`use std::rc::Rc;

fn main() {
    let scores = Rc::new(vec![10, 20]);
    let other = Rc::clone(&scores);
    other.push(30);
    println!("{:?}", scores);
}`,
        line: 6,
        explain: "`Rc` geeft alleen gedeelde toegang, dus de inhoud kan niet worden veranderd: *cannot borrow data in an `Rc` as mutable*. Verpak de waarde: `Rc::new(RefCell::new(vec![10, 20]))` en `other.borrow_mut().push(30)`.",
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

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-bst",
        title: "Een binaire zoekboom",
        task: "Maak de boom af: `insert` (negeer dubbele waarden), `contains`, `len` en `in_order` (de waarden gesorteerd, als `Vec<i32>`). Kinderen zijn `Option<Box<Node>>`.",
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
        hints: ["Loop voor `insert` naar beneden met een mutable referentie naar een `Option<Box<Node>>`: `let mut slot = &mut self.root; while let Some(node) = slot { slot = if value < node.value { &mut node.left } else { … }; }` en ten slotte `*slot = Some(Box::new(Node { … }))`.", "`len` en `in_order` zijn het makkelijkst als recursieve hulpfuncties op `&Option<Box<Node>>`."],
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
        explainSolution: "De loop van `insert` is een klassieker voor de borrow checker: `slot` wordt elke ronde een niveau dieper opnieuw geleend, en aan het einde wijst hij naar de lege plek waar de nieuwe knoop hoort.",
      },
      {
        t: "exercise",
        id: "ex-shared-log",
        title: "Een gedeelde log",
        task: "Schrijf een struct `Logger { lines: Rc<RefCell<Vec<String>>> }` met `new()`, `log(&self, msg: &str)` (let op: `&self`!), `handle(&self) -> Logger`, die een tweede logger teruggeeft die naar **dezelfde** regels schrijft, en `lines(&self) -> Vec<String>`.",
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
      { t: "links", items: [["Het boek, hoofdstuk 15", "https://doc.rust-lang.org/book/ch15-00-smart-pointers.html", "Smart pointers (Engels)"]] },
    ],
  });
})();
