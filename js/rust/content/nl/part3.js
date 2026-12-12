/* Dutch version of ../part3.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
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
    title: "Packages, crates en modules",
    summary: "Verdeel een project in modules en bestanden, bepaal wat publiek is, en haal namen binnen met `use`.",
    intro: "Als een programma groeit, groepeer je code die bij elkaar hoort en verberg je details. Het **modulesysteem** van Rust heeft een paar onderdelen: *packages* (een `Cargo.toml`), *crates* (een library of een programma), *modules* (namespaces binnen een crate) en *paden* (hoe je een item aanduidt) [@rb_modules].",
    goals: [
      "een package, een binary crate en een library crate uit elkaar houden",
      "modules inline en in bestanden declareren (`mod x;` → `x.rs`)",
      "items publiek maken met `pub`, en weten wat privé blijft",
      "paden schrijven met `crate::`, `super::` en `self::`",
      "namen binnen bereik halen met `use`, `as`, geneste paden en `pub use`",
    ],
    ideas: [
      "Verdeel een van je eerdere programma's in `main.rs` en een library `lib.rs` met twee modules. Welke items moeten `pub` worden?",
      "Maak een module `geometry` met submodules `shapes` en `units`, en exporteer de meestgebruikte types bovenaan opnieuw met `pub use`.",
      "Schrijf een struct met een privéveld en een publieke `new` die de waarde controleert (bijvoorbeeld een `Percentage` van 0 tot 100).",
    ],
    blocks: [
      { t: "h", id: "crates", text: "Packages en crates" },
      { t: "list", items: [
        "Een **crate** is de eenheid waarmee de compiler werkt: een **binary crate** (een programma met `main`) of een **library crate** (code voor andere crates, zonder `main`).",
        "Een **package** is een map met een `Cargo.toml` die een of meer crates bouwt: hoogstens één library en een willekeurig aantal binaries [@rb_modules].",
        "Volgens afspraak is `src/main.rs` de wortel van de binary crate en `src/lib.rs` de wortel van de library crate, allebei genoemd naar het package. Meer binaries komen in `src/bin/`.",
      ] },
      { t: "code", id: "ex-tree", title: "Een package met een library en een programma", lang: "text", run: false, code: C`restaurant/
├── Cargo.toml
└── src/
    ├── main.rs            binary crate: uses restaurant::...
    ├── lib.rs             library crate root: mod front_of_house; ...
    ├── front_of_house.rs  the module front_of_house
    └── front_of_house/
        └── hosting.rs     its submodule hosting` },
      { t: "p", text: "`mod front_of_house;` (met een puntkomma) in `lib.rs` laat de compiler de module laden uit `src/front_of_house.rs`. Binnen dat bestand laadt `pub mod hosting;` het bestand `src/front_of_house/hosting.rs`. Je declareert elke module **één keer**, in zijn ouder; andere bestanden verwijzen ernaar met een pad, niet met nog een `mod`." },

      { t: "h", id: "privacy", text: "Modules en privacy" },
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
}`, after: "Alles is **standaard privé**: alleen zichtbaar in zijn eigen module en de modules daarbinnen. `pub` maakt een item zichtbaar voor de ouder. Een pad kan **absoluut** zijn (vanaf `crate::`) of **relatief** (vanaf de huidige module). `front_of_house` zelf heeft hier geen `pub` nodig, omdat `eat_at_restaurant` in dezelfde module (de wortel) staat." },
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
        explain: "`clean` is privé voor `kitchen`, dus `main` (daarbuiten) kan hem niet aanroepen: *function `clean` is private*.",
        tag: "privacy",
      },
      { t: "code", id: "ex-struct-privacy", title: "Structs en enums", code: C`mod back_of_house {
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
}`, after: "Een `pub struct` heeft nog steeds **privévelden**, tenzij elk veld `pub` zegt. Dan kan code daarbuiten hem niet bouwen met `Breakfast { … }`: die moet een publieke functie gebruiken, zoals `summer`. Zo houd je de regels over een waarde op één plek. De varianten van een `pub enum` zijn allemaal publiek. `super::` gaat naar de oudermodule." },

      { t: "h", id: "use", text: "use, as en re-exports" },
      { t: "code", id: "ex-use", title: "Paden binnen bereik halen", code: C`use std::collections::HashMap;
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
}`, after: "De gebruikelijke stijl: `use` de **oudermodule** van een functie (`hosting::add_to_waitlist()`, zodat je ziet dat hij niet lokaal is), maar het **volledige pad** van structs, enums en traits (`HashMap`). Twee items met dezelfde naam houd je uit elkaar met `as`. `{max, min}` haalt er meerdere tegelijk binnen. `pub use` *exporteert* een naam *opnieuw*, zodat gebruikers `shapes::circle_area` kunnen schrijven zonder van `round` te weten." },
      { t: "note", kind: "tip", text: "`use std::collections::*;` haalt alles wat publiek is uit een module binnen (de *glob*-operator). Dat wordt vooral gebruikt in tests (`use super::*;`) en in *preludes*; elders maakt het moeilijk te zien waar een naam vandaan komt." },
      {
        t: "quiz",
        id: "q-modules",
        questions: [
          { q: "`src/lib.rs` bevat `mod network;`. Waar zoekt de compiler de code van de module?", options: ["`src/network.rs` (of `src/network/mod.rs`)", "`network/lib.rs`", "In `Cargo.toml`", "Nergens: `mod` zonder body is een fout"], answer: 0, explain: "`mod name;` laadt de module uit `name.rs` naast de ouder (de oudere stijl `name/mod.rs` werkt ook nog)." },
          { q: "Een `pub struct Config { path: String }` staat in een module. Kan `main` `Config { path: … }` schrijven?", options: ["Ja, de struct is publiek", "Nee: het veld `path` is privé, dus alleen code in de module kan hem bouwen", "Alleen met `use`", "Alleen in tests"], answer: 1, explain: "Velden zijn privé tenzij ze `pub` zijn, zelfs in een publieke struct.", tag: "privacy" },
          { q: "Wat roept `super::helper()` aan?", options: ["`helper` in de oudermodule", "`helper` in de standaardbibliotheek", "de methode `helper` van de struct", "`helper` in de wortel van de crate, altijd"], answer: 0, explain: "`super` is de oudermodule, zoals `..` in een bestandspad." },
        ],
      },
      {
        t: "bug",
        id: "bug-mod",
        task: "Dit compileert niet. Welke regel moet veranderen?",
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
        explain: "De module `vegetables` is publiek, maar de functie erin niet. Markeer hem: `pub fn harvest()`. Een module `pub` maken maakt zijn inhoud niet publiek.",
        tag: "privacy",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-percent",
        title: "Een gecontroleerd type in een module",
        task: "Maak een module `score` met een publieke struct `Percent` waarvan het veld **privé** is. Hij heeft `pub fn new(value: u8) -> Option<Percent>` (`None` boven 100) en `pub fn value(&self) -> u8`. Buiten de module mag er geen manier zijn om een `Percent` van 150 te maken.",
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
        hints: ["Beide functies moeten `pub` zijn, anders kan `main` ze niet aanroepen.", "`if value <= 100 { Some(Percent { value }) } else { None }`"],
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
        explainSolution: "Omdat `value` privé is, is `Percent { value: 150 }` buiten de module een compileerfout. Elke `Percent` in het programma ging door `new`, dus elke instantie is geldig: het type zelf draagt de garantie.",
      },
      { t: "links", items: [["Het boek, hoofdstuk 7", "https://doc.rust-lang.org/book/ch07-00-managing-growing-projects-with-packages-crates-and-modules.html", "Packages, crates and modules (Engels)"]] },
    ],
  });

  /* ================================================================ 8. collections */
  Course.lessons.push({
    id: "collections",
    part: "organise",
    book: "8",
    title: "Veelgebruikte collecties: Vec, String en HashMap",
    summary: "Lijsten die groeien, UTF-8-tekst en key-value-maps, en de leenregels die erbij horen.",
    intro: "Arrays en tuples hebben een vaste grootte. De **collecties** van de standaardbibliotheek staan op de heap en kunnen groeien: `Vec<T>` voor lijsten, `String` voor tekst en `HashMap<K, V>` om dingen op te zoeken. Ze worden in bijna elk programma gebruikt.",
    goals: [
      "een `Vec` maken, lezen, veranderen en doorlopen",
      "kiezen tussen indexeren (`v[i]`, kan een panic geven) en `get` (een `Option`)",
      "`String`s bouwen en aan elkaar plakken, en uitleggen waarom je er niet in kunt indexeren",
      "tekst doorlopen als `chars` of `bytes`",
      "`HashMap` gebruiken met `insert`, `get` en de `entry`-API",
    ],
    ideas: [
      "Geef voor een lijst integers de mediaan en de modus terug (de waarde die het vaakst voorkomt; gebruik een `HashMap`).",
      "Zet woorden om in *pig latin*: `first` → `irst-fay`, `apple` → `apple-hay`. Let op UTF-8!",
      "Houd een bedrijfsgids bij: tekstcommando's zoals `Add Sally to Engineering`, en print daarna iedereen per afdeling, gesorteerd.",
    ],
    blocks: [
      { t: "h", id: "vec", text: "Vectors" },
      { t: "code", id: "ex-vec", title: "Basis van Vec", code: C`fn main() {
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
}`, after: "`vec![…]` maakt een vector met items. `&w[2]` geeft een panic als de index te groot is; `w.get(2)` geeft in plaats daarvan een `Option` terug. Doorloop met `&v` om te lezen en met `&mut v` om te veranderen: `*x` is het item achter de mutable referentie." },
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
        explain: "`get` handelt de ontbrekende index af met `None`; `v[5]` geeft een panic met *index out of bounds*. Gebruik indexeren als een foute index een bug is, en `get` als het echt kan voorkomen.",
        tag: "bounds",
      },
      { t: "code", id: "ex-vec-borrow", title: "Een referentie vasthouden tijdens een push", error: "compile", code: C`fn main() {
    let mut v = vec![1, 2, 3];
    let first = &v[0];
    v.push(6);
    println!("The first element is: {first}");
}`, after: "Dezelfde regel als in les 4: `push` moet misschien alle items naar nieuw, groter geheugen verplaatsen, dus een referentie naar het oude geheugen mag dat niet overleven." },
      { t: "code", id: "ex-vec-enum", title: "Verschillende types in één Vec", code: C`#[derive(Debug)]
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
}`, after: "Een `Vec` bevat één type. Een enum is één type met meerdere vormen, dus een vector van enums kan een mengsel bevatten, en `match` zorgt dat je elke vorm afhandelt. (Als je de types niet van tevoren kent, gebruik je trait objects: les 18.)" },

      { t: "h", id: "strings", text: "Strings" },
      { t: "p", text: "`String` is tekst die kan groeien, die je bezit, en die in **UTF-8** is gecodeerd; `&str` is een geleende slice van UTF-8-tekst [@rb_strings; @stdstring]. Veel functies nemen `&str` en geven een `String` terug." },
      { t: "code", id: "ex-string", title: "Strings bouwen", code: C`fn main() {
    let mut s = String::from("foo");
    s.push_str("bar");
    s.push('!');
    let s1 = String::from("Hello, ");
    let s2 = String::from("world");
    let s3 = s1 + &s2;
    let tic = String::from("tic");
    let joined = format!("{tic}-{}-{}", "tac", "toe");
    println!("{s} | {s3} | {s2} | {joined}");
}`, after: "`s1 + &s2` neemt ownership van `s1`, plakt er een kopie van de tekst van `s2` achter, en geeft het resultaat terug: `s1` kan daarna niet meer worden gebruikt, `s2` wel. Voor alles met meer delen is `format!` duidelijker, en dat verplaatst niets." },
      { t: "code", id: "ex-string-index", title: "Geen indexering", error: "compile", code: C`fn main() {
    let s = String::from("hello");
    let h = s[0];
    println!("{h}");
}`, after: "Een byte-index kan midden in een teken uitkomen, en het n-de *teken* kun je niet vinden zonder door de tekst te lopen. Daarom biedt Rust geen `s[0]`; je kiest zelf wat je bedoelt." },
      { t: "code", id: "ex-chars", title: "Bytes, chars en slices", code: C`fn main() {
    let word = "Зд€";
    println!("{} bytes, {} chars", word.len(), word.chars().count());
    for c in word.chars() {
        print!("[{c}]");
    }
    println!();
    println!("{:?}", word.bytes().take(3).collect::<Vec<u8>>());
    println!("{}", &word[0..2]);
    println!("{:?}", word.char_indices().nth(2));
}`, after: "`chars()` geeft Unicode-tekens, `bytes()` kale bytes. Een slice moet op tekengrenzen beginnen en eindigen: `[0..2]` is de hele eerste letter (2 bytes). `char_indices` geeft elk teken met zijn bytepositie, en dat heb je nodig om veilig te slicen. (Wat mensen als één letter zien, kan zelfs uit meerdere `char`s bestaan; daarvoor heb je een crate nodig zoals `unicode-segmentation`.)" },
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
        explain: "`+` neemt `a` by value (de signatuur is `fn add(self, s: &str) -> String`), dus `a` wordt naar `c` verplaatst. `b` werd alleen geleend en blijft bruikbaar. `format!(\"{a}-{b}\")` zou geen van beide verplaatsen.",
        tag: "move",
      },

      { t: "h", id: "hashmap", text: "Hash maps" },
      { t: "code", id: "ex-map", title: "Basis van HashMap", code: C`use std::collections::HashMap;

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
}`, after: "`insert` op een bestaande sleutel vervangt de waarde. `entry(key).or_insert(v)` voegt alleen toe als de sleutel ontbreekt, en geeft in beide gevallen een mutable referentie naar de waarde terug. Een `HashMap` heeft geen volgorde: de volgorde van doorlopen verandert tussen runs, dus sorteer eerst als je print (of gebruik `BTreeMap`, die altijd gesorteerd is)." },
      { t: "code", id: "ex-wordcount", title: "Woorden tellen met entry", code: C`use std::collections::BTreeMap;

fn main() {
    let text = "the cat and the hat and the bat";
    let mut counts = BTreeMap::new();
    for word in text.split_whitespace() {
        let count = counts.entry(word).or_insert(0);
        *count += 1;
    }
    println!("{counts:?}");
}`, after: "`or_insert` geeft een `&mut i32`; `*count += 1` verandert het getal in de map. Dit patroon (*ophalen of beginnen, dan bijwerken*) is het meest voorkomende gebruik van `entry`." },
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
        explain: "`insert` neemt ownership van de `String`-sleutel en -waarde: de map bezit ze nu, en `key` kan daarna niet meer worden gebruikt. Voeg `key.clone()` toe, of gebruik verder de map.",
        tag: "move",
      },
      {
        t: "quiz",
        id: "q-collections",
        questions: [
          { q: "Waarom geeft `\"héllo\".len()` 6?", options: ["Het telt de afsluitende null-byte mee", "`len` telt bytes, en `é` neemt in UTF-8 twee bytes in", "Het is een bug", "Strings bewaren elk teken in 2 bytes"], answer: 1, explain: "Rust-strings zijn UTF-8. `len` is het aantal bytes; gebruik `chars().count()` voor tekens.", tag: "str-bytes" },
          { q: "Wat geeft `map.entry(k).or_insert(0)` terug?", options: ["`Option<i32>`", "`&mut i32`, de waarde die nu in de map staat", "`bool`: of hij iets heeft toegevoegd", "Niets"], answer: 1, explain: "Een mutable referentie naar de waarde, nieuw of bestaand, zodat je hem meteen kunt bijwerken." },
          { q: "In welke volgorde bezoekt `for (k, v) in &hash_map` de items?", options: ["de volgorde van toevoegen", "gesorteerd op sleutel", "een volgorde die niet vastligt en tussen runs kan veranderen", "de omgekeerde volgorde van toevoegen"], answer: 2, explain: "`HashMap` gebruikt een willekeurige hash om aanvallen te weerstaan; vertrouw niet op zijn volgorde. `BTreeMap` houdt de sleutels gesorteerd.", tag: "hash-order" },
        ],
      },
      {
        t: "bug",
        id: "bug-first-char",
        task: "Welke regel compileert niet?",
        code: C`fn shout_first(word: &str) -> String {
    let first = word[0];
    let rest = &word[1..];
    format!("{}{}", first.to_uppercase(), rest)
}`,
        line: 2,
        explain: "Een `str` kun je niet indexeren met één getal. Neem het eerste teken met `word.chars().next()`, en slice de rest vanaf zijn bytelengte (`c.len_utf8()`), zodat letters buiten ASCII ook werken.",
        fixed: C`fn shout_first(word: &str) -> String {
    let mut chars = word.chars();
    match chars.next() {
        Some(first) => format!("{}{}", first.to_uppercase(), chars.as_str()),
        None => String::new(),
    }
}`,
        tag: "str-bytes",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-stats",
        title: "Mediaan en modus",
        task: "Schrijf `median(v: &[i32]) -> Option<f64>` (bij een even aantal het gemiddelde van de twee middelste waarden) en `mode(v: &[i32]) -> Option<i32>` (de waarde die het vaakst voorkomt; bij een gelijkspel de kleinste daarvan). Verander de slice van de aanroeper niet.",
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
        hints: ["Sorteer een kopie: `let mut s = v.to_vec(); s.sort();`", "Tel met `*counts.entry(x).or_insert(0) += 1;`, loop dan door de tellingen en houd het beste `(count, value)` bij: een hogere telling wint, en bij een gelijke telling de kleinere waarde."],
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
        explainSolution: "Omdat de volgorde van een `HashMap` willekeurig is, mag de regel voor een gelijkspel niet afhangen van de volgorde van de loop: de vergelijking kiest de kleinere waarde, wat er ook eerst komt.",
      },
      {
        t: "exercise",
        id: "ex-pig",
        title: "Pig latin",
        task: "Schrijf `pig_latin(word: &str) -> String`: een woord dat met een klinker begint (a, e, i, o, u) krijgt `-hay` erachter (`apple` → `apple-hay`); anders gaat de eerste letter naar het einde, met `ay` (`first` → `irst-fay`). Werk met `chars`, zodat `über` geen panic geeft (`ü` is hier geen klinker). Een leeg woord blijft leeg.",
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
        hints: ["`let mut chars = word.chars();` en dan geeft `chars.next()` het eerste teken en `chars.as_str()` de rest als `&str`.", "`matches!(c, 'a' | 'e' | 'i' | 'o' | 'u')`"],
        solution: C`fn pig_latin(word: &str) -> String {
    let mut chars = word.chars();
    match chars.next() {
        None => String::new(),
        Some(c) if matches!(c, 'a' | 'e' | 'i' | 'o' | 'u') => format!("{word}-hay"),
        Some(c) => format!("{}-{c}ay", chars.as_str()),
    }
}`,
      },
      { t: "links", items: [["Het boek, hoofdstuk 8", "https://doc.rust-lang.org/book/ch08-00-common-collections.html", "Common collections (Engels)"], ["std::collections", "https://doc.rust-lang.org/std/collections/index.html", "welke collectie je kiest, met de kosten (Engels)"]] },
    ],
  });

  /* ================================================================ 9. errors */
  Course.lessons.push({
    id: "errors",
    part: "organise",
    book: "9",
    title: "Fouten afhandelen: panic!, Result en ?",
    summary: "Onherstelbare panics, herstelbare `Result`s, de operator `?`, en wanneer je wat gebruikt.",
    intro: "Rust verdeelt fouten in tweeën [@rb_errors]. Een **panic** betekent een bug: iets wat nooit zou mogen gebeuren, gebeurde toch, en het programma stopt. Een **`Result`** betekent iets wat bij normaal gebruik mis kan gaan (een ontbrekend bestand, foute invoer): de aanroeper beslist wat er moet gebeuren. Er zijn geen exceptions.",
    goals: [
      "uitleggen wat een panic doet en wanneer die de juiste keuze is",
      "een `Result` afhandelen met `match`, `unwrap_or_else`, `expect` en `?`",
      "fouten doorgeven met `?`, ook bij `Option`",
      "een eigen fouttype schrijven en fouten omzetten met `From`",
      "`Result` teruggeven uit `main`",
    ],
    ideas: [
      "Schrijf `read_config(text: &str) -> Result<Config, ConfigError>` voor regels zoals `width=80`, met aparte foutvarianten voor een ontbrekende `=`, een onbekende sleutel en een fout getal.",
      "Maak een type `Guess` waarvan `new` een `Err` teruggeeft voor waarden buiten 1 tot 100, en gebruik het in het raadspel.",
      "Schrijf een programma dat een bestand met getallen leest (één per regel) en de som print, of een duidelijke melding voor een ontbrekend bestand of de eerste foute regel (met het regelnummer).",
    ],
    blocks: [
      { t: "h", id: "panic", text: "Onherstelbare fouten met panic!" },
      { t: "code", id: "ex-panic", title: "Een panic", error: "panic", code: C`fn main() {
    println!("before");
    let v = vec![1, 2, 3];
    if v.len() < 5 {
        panic!("need at least 5 items, got {}", v.len());
    }
    println!("after");
}`, after: "`panic!` print een melding met de plek in de code, *wikkelt de stack af* (en ruimt onderweg elke waarde op) en stopt de thread [@rb_errors]. Zet `RUST_BACKTRACE=1` om de keten van aanroepen te zien die daar leidde. Panics komen ook uit de standaardbibliotheek: een index buiten de grenzen, `unwrap` op `None`, een integer overflow in een debug-build." },
      { t: "note", kind: "deeper", text: "In `Cargo.toml` kun je `panic = 'abort'` kiezen in een sectie `[profile.release]`: het programma stopt dan meteen zonder af te wikkelen, en wordt daardoor iets kleiner [@cargoprofiles]. Dat kom je weer tegen bij WebAssembly." },

      { t: "h", id: "result", text: "Herstelbare fouten met Result" },
      { t: "code", id: "ex-result", title: "Matchen op een Result", code: C`use std::fs::File;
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
}`, after: "`enum Result<T, E> { Ok(T), Err(E) }`. `File::open` geeft `Result<File, std::io::Error>` terug. Door te matchen op de `kind()` van de fout kun je *not found* anders behandelen dan bijvoorbeeld *permission denied*." },
      { t: "code", id: "ex-shortcuts", title: "Snelkoppelingen", code: C`fn main() {
    let good: Result<i32, String> = Ok(3);
    let bad: Result<i32, String> = Err(String::from("broken"));
    println!("{}", good.clone().unwrap());
    println!("{}", bad.clone().unwrap_or(0));
    println!("{}", bad.clone().unwrap_or_else(|e| e.len() as i32));
    println!("{:?}", good.clone().map(|n| n * 2));
    println!("{:?}", bad.clone().map_err(|e| e.to_uppercase()));
    println!("{}", good.is_ok() && bad.is_err());
    println!("{:?}", bad.ok());
}`, after: "`unwrap` en `expect(\"why\")` gaan in panic bij `Err`; kies liever `expect`, omdat de melding zegt waarom je dacht dat het niet kon mislukken. `unwrap_or_else` neemt een closure die de fout omzet in een waarde. `map` en `map_err` veranderen één kant en laten de andere door. `ok()` maakt van een `Result` een `Option`." },

      { t: "h", id: "question", text: "Fouten doorgeven met ?" },
      { t: "code", id: "ex-question", title: "De operator ?", code: C`use std::num::ParseIntError;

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
}`, after: "`expr?` betekent: als het `Ok(v)` is, ga verder met `v`; als het `Err(e)` is, geef dan nu meteen `Err(e)` **terug** uit deze functie. Het mag alleen in een functie die een `Result` teruggeeft (of een `Option`, waarbij `?` vroeg `None` teruggeeft)." },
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
        explain: "`quarter(20)`: de helft is 10, nog eens de helft is 5, dus `Ok(5)`. `quarter(6)`: de helft is 3 (geprint), daarna is `half(3)` een `Err` en `?` geeft die meteen terug.",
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
        explain: "`main` geeft hier `()` terug, dus er is niets waarin `?` een fout kan teruggeven: *the `?` operator can only be used in a function that returns `Result` or `Option`*. Geef `main` een `Result` als returntype (volgende sectie) of handel de fout af.",
        tag: "question",
      },
      { t: "code", id: "ex-question-option", title: "? bij Option", code: C`fn last_char_of_first_line(text: &str) -> Option<char> {
    text.lines().next()?.chars().last()
}

fn main() {
    println!("{:?}", last_char_of_first_line("Hello, world\nHow are you"));
    println!("{:?}", last_char_of_first_line(""));
    println!("{:?}", last_char_of_first_line("\nhi"));
}`, after: "`?` werkt op `Option` in een functie die `Option` teruggeeft. Je kunt ze niet direct mengen met `?`; zet om met `.ok()` of `.ok_or(err)`." },

      { t: "h", id: "custom", text: "Je eigen fouttypes" },
      { t: "code", id: "ex-custom", title: "Een error-enum met From", code: C`use std::fmt;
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
}`, after: "`?` roept `From::from` aan op de fout, dus een `ParseIntError` wordt onderweg naar buiten een `AgeError`. Door `Display` en `std::error::Error` te implementeren wordt het een echte fout die met andere code samenwerkt. (Crates zoals `thiserror` schrijven deze standaardcode voor je.)" },
      { t: "code", id: "ex-main-result", title: "main kan een Result teruggeven", code: C`use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    let n: i32 = "12".parse()?;
    println!("parsed {n}");
    let m: i32 = "twelve".parse()?;
    println!("parsed {m}");
    Ok(())
}`, exit: 1, after: "`Box<dyn Error>` betekent *een fout van welke soort dan ook* (les 18 legt `dyn` uit). Als `main` een `Err` teruggeeft, print Rust die met `Debug` en stopt het programma met exitcode 1." },
      {
        t: "quiz",
        id: "q-errors",
        questions: [
          { q: "Een libraryfunctie krijgt een bestandsnaam van haar aanroeper, en het bestand bestaat niet. Wat moet ze doen?", options: ["`panic!`", "een `Err` teruggeven en de aanroeper laten beslissen", "een fout printen en een standaardwaarde teruggeven", "`std::process::exit(1)` aanroepen"], answer: 1, explain: "Een ontbrekend bestand is een te verwachten situatie, en alleen de aanroeper weet of hij opnieuw moet proberen, de gebruiker moet vragen of moet opgeven. Een panic is voor bugs: gebroken beloftes in je eigen code.", tag: "panic-vs-result" },
          { q: "Wat doet `?` met een `Err(e)`?", options: ["gaat in panic met `e`", "geeft `Err(From::from(e))` terug uit de huidige functie", "negeert hem", "maakt er `None` van"], answer: 1, explain: "Hij stopt vroeg, en zet de fout met `From` om in het fouttype van de functie.", tag: "question" },
          { q: "Wanneer is `unwrap()` redelijk?", options: ["Nooit", "In voorbeelden, prototypes en tests, of als je meer weet dan de compiler (en `expect` zegt waarom)", "Altijd, het is het snelst", "Alleen bij `Option`"], answer: 1, explain: "Als een `Err` een bug in je eigen logica zou zijn, is een panic terecht; `expect(\"reason\")` legt de redenering vast.", tag: "panic-vs-result" },
        ],
      },
      {
        t: "bug",
        id: "bug-question",
        task: "Welke regel compileert niet?",
        code: C`fn first_number(text: &str) -> Option<i32> {
    let word = text.split_whitespace().next()?;
    let n: i32 = word.parse()?;
    Some(n)
}`,
        line: 3,
        explain: "`parse` geeft een `Result` terug, maar de functie geeft een `Option` terug: `?` kan daar niet tussen omzetten. Schrijf `word.parse().ok()?` om het `Result` eerst in een `Option` om te zetten.",
        fixed: C`fn first_number(text: &str) -> Option<i32> {
    let word = text.split_whitespace().next()?;
    let n: i32 = word.parse().ok()?;
    Some(n)
}`,
        tag: "question",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "order",
        id: "ord-question",
        task: "Zet de regels op volgorde, zodat het programma `Ok(30)` print.",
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
        title: "Tel de regels op",
        task: ["Schrijf `sum_lines(text: &str) -> Result<i64, String>`, die één getal per regel optelt. Lege regels worden overgeslagen. Bij een foute regel geeft hij `Err` terug met de melding `line N: 'TEXT' is not a number` (N telt vanaf 1, TEXT is de getrimde regel).", "Gebruik `?` waar het past, en `map_err` om de parse-fout in jouw melding om te zetten."],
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
        hints: ["`for (i, line) in text.lines().enumerate()` — het regelnummer is `i + 1`.", "`let n: i64 = line.parse().map_err(|_| format!(\"line {}: '{line}' is not a number\", i + 1))?;`"],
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
        title: "Een Guess die altijd geldig is",
        task: "Schrijf een struct `Guess` met een privé `value: u32`, `Guess::new(value) -> Result<Guess, GuessError>` en `value(&self)`. `GuessError` is een enum met `TooLow` en `TooHigh(u32)`; geldige waarden zijn 1 tot 100. Implementeer `Display` voor `GuessError`: `\"a guess must be at least 1\"` en `\"150 is more than 100\"`.",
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
        hints: ["`impl fmt::Display for GuessError { fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result { match self { … => write!(f, \"…\"), } } }`", "`to_string()` krijg je er gratis bij met `Display`."],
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
      { t: "links", items: [["Het boek, hoofdstuk 9", "https://doc.rust-lang.org/book/ch09-00-error-handling.html", "Error handling (Engels)"]] },
    ],
  });
})();
