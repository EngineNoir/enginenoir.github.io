/* Dutch version of ../part7.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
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
    title: "Patronen en matchen",
    summary: "Alle plekken waar patronen voorkomen, refutable en irrefutable patronen, en de volledige syntaxis van patronen.",
    intro: "Je gebruikt patronen al sinds les 2: in `match`, `if let`, `let` en `for`. Deze les verzamelt alle plekken waar ze kunnen staan en alle vormen die ze kunnen aannemen: literals, bereiken, het uit elkaar halen van structs, enums en tuples, delen negeren, guards en `@`-bindings.",
    goals: [
      "opnoemen waar patronen worden gebruikt: `match`, `if let`, `while let`, `let`, `let else`, `for`, functieparameters",
      "refutable en irrefutable patronen uit elkaar houden, en weten waar elk mag",
      "structs, enums, tuples, slices en referenties uit elkaar halen (destructuring)",
      "waarden negeren met `_`, `_name` en `..`",
      "match guards toevoegen en binden met `@`",
    ],
    ideas: [
      "Schrijf een functie die een slice getallen indeelt met slicepatronen: `[]`, `[x]`, `[first, .., last]`, en `[x, rest @ ..]` voor een recursieve som.",
      "Schrijf een piepkleine commandoparser: match op `input.split_whitespace().collect::<Vec<_>>().as_slice()` met patronen zoals `[\"go\", dir]` en `[\"take\", item @ ..]`.",
      "Modelleer JSON-waarden als enum en schrijf `fn describe(v: &Json) -> String`, die geneste patronen, guards en `@`-bindings gebruikt.",
    ],
    blocks: [
      { t: "h", id: "places", text: "Alle plekken waar patronen kunnen staan" },
      { t: "code", id: "ex-places", title: "Overal patronen", code: C`fn print_coordinates(&(x, y): &(i32, i32)) {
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
}`, after: "Een `let`, een `for` en een functieparameter nemen een **irrefutable** patroon: een dat altijd past. `if let`, `while let` en `let … else` nemen **refutable** patronen, die kunnen mislukken. `match`-armen zijn refutable, behalve dat ze samen alles moeten dekken." },
      { t: "code", id: "ex-refutable", title: "Een refutable patroon in let", error: "compile", code: C`fn main() {
    let some_value: Option<i32> = Some(3);
    let Some(x) = some_value;
    println!("{x}");
}`, after: "`let` heeft een patroon nodig dat altijd past, en `None` zou dat niet doen. De compiler stelt `let … else` of `if let` voor." },

      { t: "h", id: "syntax", text: "Syntaxis van patronen" },
      { t: "code", id: "ex-literals", title: "Literals, bereiken en |", code: C`fn main() {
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
      { t: "code", id: "ex-destructure", title: "Uit elkaar halen", code: C`struct Point {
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
}`, after: "`Point { x, y: 0 }` bindt `x` en eist dat `y` 0 is. Patronen nesten zo diep als de data: een enum in een enum, tuples in tuples. `..` negeert de overige velden." },
      { t: "code", id: "ex-ignore", title: "Waarden negeren", code: C`fn main() {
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
}`, after: "`_` matcht alles en **bindt niet**, dus verplaatst de waarde niet: `s` is daarna nog bruikbaar. (`Some(_s)` *zou* de string wel naar `_s` verplaatsen: een underscore vooraan onderdrukt alleen de waarschuwing over een ongebruikte variabele.) `..` slaat een willekeurig aantal waarden over, één keer per patroon." },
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
        explain: "`_s` is een gewone variabele met een stille naam: de `String` wordt erin verplaatst, dus `s` is (gedeeltelijk) verplaatst en kan niet worden geprint. Met `Some(_)` zou het compileren, en met `if let Some(_s) = &s` ook.",
        tag: "pattern-move",
      },
      { t: "code", id: "ex-guards", title: "Guards en @-bindings", code: C`enum Msg {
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
}`, after: "Een guard geldt voor de hele arm: `4 | 5 | 6 if y` betekent *(4 of 5 of 6) en y*. `name @ pattern` test een waarde tegen een patroon **en** bewaart hem in een variabele." },
      { t: "code", id: "ex-slices", title: "Slicepatronen", code: C`fn describe(v: &[i32]) -> String {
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
        explain: "(0, 5) past bij de eerste arm; (3, 3) bij de guard `x == y`; (2, -2) bij de guard `x + y == 0`; (7, 1) bij geen van alle, dus `_`.",
        tag: "match-order",
      },
      {
        t: "quiz",
        id: "q-patterns",
        questions: [
          { q: "Welke hiervan is een **irrefutable** patroon?", options: ["`Some(x)`", "`(a, b)` voor een tuple van twee waarden", "`Ok(v)`", "`3..=5`"], answer: 1, explain: "Een tuplepatroon van de goede lengte met alleen variabelen past altijd. De andere kunnen mislukken.", tag: "pattern-refutable" },
          { q: "Wat is het verschil tussen `_` en `_x` in een patroon?", options: ["Geen", "`_` bindt niet (er wordt niets verplaatst), `_x` bindt de waarde (en kan hem verplaatsen)", "`_x` is niet toegestaan", "`_` werkt alleen in `match`"], answer: 1, explain: "`_x` is een gewone variabele waarvan de naam de compiler zegt er niet voor te waarschuwen.", tag: "pattern-move" },
          { q: "Wat is `n` in `Some(n @ 1..=9) => …`?", options: ["het bereik", "het getal in de `Some`, waarvan bekend is dat het tussen 1 en 9 ligt", "een boolean", "een index"], answer: 1, explain: "`@` bindt de waarde die paste bij het patroon erna." },
        ],
      },
      {
        t: "bug",
        id: "bug-pattern",
        task: "De compiler weigert deze match. Op welke regel zit het probleem?",
        code: C`fn sign(n: i32) -> &'static str {
    match n {
        x if x < 0 => "negative",
        0 => "zero",
        1.. => "positive",
        _ if n > 1000 => "huge",
    }
}`,
        line: [3, 6],
        explain: "De compiler gebruikt guards niet om te bepalen of een match uitputtend is: na de armen met guards ziet hij nog waarden zonder arm (negatieve getallen waarvoor de guard faalt, voor zover hij weet). De laatste arm heeft ook een guard, dus niets is een echt vangnet. Vervang hem door `_ => \"negative\"` (en laat de onmogelijke arm voor *huge* weg, die `1..` al dekt).",
        fixed: C`fn sign(n: i32) -> &'static str {
    match n {
        0 => "zero",
        1.. => "positive",
        _ => "negative",
    }
}`,
        tag: "match-exhaustive",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-commands",
        title: "Een commandoparser",
        task: "Schrijf `fn parse(input: &str) -> Command` met `enum Command { Go(Dir), Take(Vec<String>), Look, Quit, Unknown(String) }` en `enum Dir { North, South, East, West }`. Splits de invoer in woorden en match op de slice: `go north` (ook `n`), `take lamp key`, `look`, `quit` (ook `q`); al het andere (ook `take` zonder iets) geeft `Unknown` met de hele getrimde invoer.",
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
        hints: ["`let words: Vec<&str> = input.split_whitespace().collect();` en dan `match words.as_slice() { … }`.", "Schrijf een hulpfunctie `fn dir(word: &str) -> Option<Dir>` voor `north`/`n`, …; dan een arm zoals `[\"go\", d] => match dir(d) { Some(d) => Command::Go(d), None => unknown }`, en `[d] if dir(d).is_some()` voor de korte vorm.", "`[\"take\", items @ ..] if !items.is_empty() => Command::Take(items.iter().map(|s| s.to_string()).collect())`"],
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
        explainSolution: "`dir(d).map(Command::Go)` gebruikt de variant `Command::Go` als functie: tuplevarianten zijn functies van hun velden naar de enum (les 20).",
      },
      { t: "links", items: [["Het boek, hoofdstuk 19", "https://doc.rust-lang.org/book/ch19-00-patterns.html", "Patterns and matching (Engels)"]] },
    ],
  });

  /* ================================================================ 20. advanced features */
  Course.lessons.push({
    id: "advanced",
    part: "advanced",
    book: "20",
    title: "Geavanceerde features: unsafe, traits, types, functies en macro's",
    summary: "Unsafe Rust en raw pointers, associated types, operator overloading, newtypes, `!`, functiepointers en macro's.",
    intro: "Deze les is een rondleiding langs features die je niet elke dag gebruikt, maar die je in libraries tegenkomt en af en toe nodig hebt: **unsafe** code voor wat de compiler niet kan controleren, geavanceerde trucs met traits en types, functies als waarden, en **macro's** die code schrijven.",
    goals: [
      "zeggen wat `unsafe` toestaat (de vijf superkrachten) en wat het niet uitzet",
      "raw pointers, unsafe functies en `extern \"C\"`-declaraties gebruiken",
      "associated types, standaard-typeparameters en operator overloading gebruiken",
      "het newtype-patroon, type-aliassen en het never-type `!` gebruiken",
      "functies en closures doorgeven en teruggeven (`fn`-pointers tegenover `Fn`-traits)",
      "een declaratieve macro schrijven met `macro_rules!` en de soorten procedurele macro's kennen",
    ],
    ideas: [
      "Implementeer `Add`, `Sub` en `Mul<f64>` voor een `Vector2 { x: f64, y: f64 }`, en `Display` als `(x, y)`.",
      "Schrijf newtypes `Meters(f64)` en `Feet(f64)` met `From`-omzettingen tussen beide, zodat ze verwisselen een compileerfout is.",
      "Schrijf een `macro_rules! hashmap` die een `HashMap` bouwt uit `hashmap!{ \"a\" => 1, \"b\" => 2 }`, met een optionele komma aan het einde.",
    ],
    blocks: [
      { t: "h", id: "unsafe", text: "Unsafe Rust" },
      { t: "p", text: "De compiler is voorzichtig: hij weigert sommige programma's die eigenlijk in orde zijn. En sommige dingen, zoals praten met hardware of C-code, kunnen helemaal niet worden gecontroleerd. Binnen een **`unsafe`**-blok mag je vijf extra dingen doen; al het andere (de borrow checker, types, controles op grenzen) blijft gelden [@rb_advanced]:" },
      { t: "olist", items: [
        "een raw pointer derefereren (`*const T`, `*mut T`)",
        "een `unsafe` functie of methode aanroepen (ook functies uit C)",
        "een mutable `static`-variabele lezen of veranderen",
        "een `unsafe` trait implementeren (zoals `Send` of `Sync`)",
        "de velden van een `union` lezen",
      ] },
      { t: "code", id: "ex-raw", title: "Raw pointers en een veilige abstractie", code: C`use std::slice;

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
}`, after: "Raw pointers maken (`&raw const`, `&raw mut`) is veilig; ze *derefereren* niet. De borrow checker kan niet zien dat de twee helften niet overlappen, dus de standaardbibliotheek gebruikt in haar eigen `split_at_mut` `unsafe` binnen een **veilige** functie, die haar voorwaarde controleert met `assert!`. Dat is het idee: houd `unsafe` klein, leg vast waarom het klopt (een `// SAFETY:`-commentaar), en verpak het in een veilige API." },
      { t: "code", id: "ex-extern", title: "C aanroepen en statische variabelen", code: C`unsafe extern "C" {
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
}`, after: "Een `extern \"C\"`-blok declareert functies uit een andere taal (hier `abs` uit de C-bibliotheek); in editie 2024 moet het blok `unsafe extern` zijn, en je mag functies waarvan je weet dat ze veilig zijn als `safe` markeren. Een `static mut` kan vanuit elke thread worden veranderd, dus elke toegang is `unsafe`; kies in echte code liever atomics of een `Mutex`." },
      { t: "note", kind: "tip", title: "Miri", text: "`cargo +nightly miri test` draait je tests in een interpreter die undefined behaviour in unsafe code opspoort, zoals vrijgegeven geheugen lezen of de aliasingregels breken [@miri]. Gebruik het altijd als je `unsafe` schrijft." },

      { t: "h", id: "traits", text: "Geavanceerde traits" },
      { t: "code", id: "ex-ops", title: "Operator overloading en standaard-typeparameters", code: C`use std::fmt;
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
}`, after: "Operators zijn traits in `std::ops`. `trait Add<Rhs = Self> { type Output; … }` heeft een **standaard-typeparameter**: `impl Add for Point` telt twee punten op, terwijl `impl Add<Meters> for Millimeters` een andere rechterkant kiest. `type Output` is een **associated type**: één per implementatie, anders dan een generieke parameter, die er veel toestaat." },
      { t: "code", id: "ex-assoc", title: "Associated types tegenover generics", code: C`trait Container {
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
}`, after: "`Iterator` werkt op dezelfde manier: `type Item`. Omdat elk type `Container` maar één keer implementeert, hoeven aanroepers nooit te zeggen welk `Item` ze bedoelen." },
      { t: "code", id: "ex-fully", title: "Dezelfde methodenaam in twee traits", code: C`trait Pilot {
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
}`, after: "De eigen methode van het type wint. `Trait::method(&value)` kiest de versie van een trait. Voor associated functions zonder `self` is er geen waarde om ze uit elkaar te houden, dus gebruik je de **volledig gekwalificeerde syntaxis** `<Type as Trait>::function()`." },
      { t: "code", id: "ex-supertrait", title: "Supertraits en het newtype-patroon", code: C`use std::fmt;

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
}`, after: "`trait OutlinePrint: Display` eist dat elke implementatie ook `Display` implementeert (een **supertrait**), dus de standaardmethode mag `to_string` aanroepen. `Wrapper` is een **newtype**: een tuple struct rond één waarde. Daarmee kun je de vreemde trait `Display` implementeren voor (een verpakking van) het vreemde type `Vec<String>`, wat de orphan rule direct verbiedt. Het kost niets tijdens het draaien." },

      { t: "h", id: "types", text: "Geavanceerde types" },
      { t: "code", id: "ex-types", title: "Type-aliassen en het never-type", code: C`type Kilometers = i32;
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
}`, after: "Een **type-alias** is alleen een andere naam: `Kilometers` *is* `i32`, dus ze mengen vrij (gebruik een newtype als dat niet mag). Het **never-type** `!` is het type van expressies die nooit klaar zijn: `continue`, `panic!`, `loop` zonder `break`, `process::exit`. Het past bij elk type; daarom kan een `match`-arm met `continue` naast een arm staan die een `u32` geeft." },
      { t: "p", text: "De meeste types hebben een grootte die tijdens het compileren bekend is (ze zijn `Sized`). `str`, `[T]` en `dyn Trait` niet: dat zijn **dynamically sized types**, en die staan altijd achter een pointer die ook de grootte bewaart (`&str`, `Box<[T]>`, `&dyn Trait`). Generieke parameters zijn standaard `Sized`; `fn f<T: ?Sized>(x: &T)` accepteert ook de andere." },

      { t: "h", id: "functions", text: "Functiepointers en closures teruggeven" },
      { t: "code", id: "ex-fnptr", title: "fn als waarde", code: C`fn add_one(x: i32) -> i32 {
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
}`, after: "`fn(i32) -> i32` (met kleine letters `fn`) is een type **functiepointer**. Functies en closures die niets vangen, kunnen als zo'n pointer worden doorgegeven. Functienamen, methoden (`ToString::to_string`) en constructors van tuplevarianten (`Status::Value`) kun je allemaal gebruiken waar een closure wordt verwacht. Elke closure heeft zijn eigen anonieme type, dus **verschillende** closures teruggeven vraagt `Box<dyn Fn…>`." },

      { t: "h", id: "macros", text: "Macro's" },
      { t: "code", id: "ex-macro", title: "Een declaratieve macro", code: C`macro_rules! my_vec {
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
}`, after: "`macro_rules!` matcht de code die je meegeeft tegen patronen. `$x:expr` vangt een expressie (andere soorten: `ident`, `ty`, `pat`, `tt`, `literal`, …); `$( … ),+` herhaalt één of meer keer, gescheiden door komma's; `$(,)?` staat een komma aan het einde toe. De macro wordt uitgeschreven tot code **vóór** de typecontrole. Macro's kunnen elk aantal argumenten nemen en kunnen worden gebruikt waar functies dat niet kunnen, zoals om variabelen te definiëren bij de aanroeper." },
      { t: "p", text: "**Procedurele macro's** zijn Rust-functies die een stroom tokens nemen en nieuwe tokens teruggeven; ze staan in een eigen crate. Er zijn drie soorten: `#[derive(MyTrait)]` op structs en enums (zoals `Debug`), *attribuutachtige* macro's zoals `#[route(GET, \"/\")]`, en *functieachtige* macro's zoals `sql!(SELECT * FROM posts)`. De crates `syn` en `quote` doen het parsen en het schrijven van code." },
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
        explain: "Met één argument geldt de eerste regel. Met meer neemt de tweede regel de eerste waarde en roept de macro opnieuw aan op de rest: een recursieve macro. `2 * 5` wordt als **één** expressie gevangen, dus het wordt uitgerekend als 10, niet in stukken gehakt.",
        tag: "macro",
      },
      {
        t: "quiz",
        id: "q-advanced",
        questions: [
          { q: "Staat de borrow checker uit binnen een `unsafe`-blok?", options: ["Ja, helemaal", "Nee: `unsafe` staat alleen vijf extra bewerkingen toe; alle andere controles blijven", "Alleen voor referenties", "Alleen in release-builds"], answer: 1, explain: "`unsafe` ontgrendelt het derefereren van raw pointers, unsafe aanroepen, mutable statics, unsafe traits en unions. Verder verandert er niets.", tag: "unsafe" },
          { q: "Wat is het verschil tussen `type Meters = f64;` en `struct Meters(f64);`?", options: ["Geen", "De alias is hetzelfde type als `f64`; de newtype is een nieuw, apart type", "De struct is trager", "De alias kan methoden hebben"], answer: 1, explain: "Alleen een newtype voorkomt dat je meters mengt met andere floats." },
          { q: "Wat is het type van `panic!(\"…\")` en `continue`?", options: ["`()`", "`!`, het never-type, dat past waar een ander type wordt verwacht", "`Result`", "`Option<!>`"], answer: 1, explain: "Expressies die nooit een waarde opleveren, hebben het type `!`." },
          { q: "Wanneer kan een closure worden doorgegeven als `fn(i32) -> i32`?", options: ["Altijd", "Als hij niets vangt uit zijn omgeving", "Als hij `move` is", "Nooit"], answer: 1, explain: "Een closure die iets vangt, heeft zijn data nodig; alleen closures die niets vangen worden omgezet naar gewone functiepointers. Gebruik `impl Fn(i32) -> i32` om beide te accepteren." },
        ],
      },
      {
        t: "bug",
        id: "bug-orphan",
        task: "Welke regel weigert de compiler?",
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
        explain: "`Display` en `Vec` komen allebei uit de standaardbibliotheek, dus deze crate mag de ene niet voor de andere implementeren (orphan rule), ook al is `Celsius` van jou. Verpak het in een newtype: `struct Readings(Vec<Celsius>);` en implementeer `Display` voor `Readings`.",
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

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-vector",
        title: "Een vectortype met operators",
        task: "Schrijf `#[derive(Debug, Clone, Copy, PartialEq)] struct V2 { x: f64, y: f64 }` met `Add`, `Sub`, `Neg`, `Mul<f64>` (schalen) en `Mul<V2>` (het inproduct, dat een `f64` geeft), en `Display` als `(x, y)`.",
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
        hints: ["`impl Mul<f64> for V2 { type Output = V2; fn mul(self, k: f64) -> V2 { … } }` en `impl Mul<V2> for V2 { type Output = f64; … }`: twee implementaties van dezelfde trait met een andere `Rhs`.", "`Neg` heeft `fn neg(self) -> Self::Output`."],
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
        title: "Een macro hashmap!",
        task: "Schrijf `macro_rules! hashmap`, zodat `hashmap!{ \"a\" => 1, \"b\" => 2 }` een `std::collections::HashMap` bouwt. Sta een lege map toe (`hashmap!{}`, met een typeannotatie waar hij wordt gebruikt) en een komma aan het einde.",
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
        hints: ["Eén regel is genoeg als de herhaling `*` is (nul of meer): `( $( $k:expr => $v:expr ),* $(,)? ) => {{ … }}`.", "Binnenin: `let mut map = ::std::collections::HashMap::new(); $( map.insert($k, $v); )* map` — het volledige pad `::std::…` laat de macro werken zonder `use` bij de aanroeper."],
        solution: C`macro_rules! hashmap {
    ( $( $k:expr => $v:expr ),* $(,)? ) => {{
        #[allow(unused_mut)]
        let mut map = ::std::collections::HashMap::new();
        $( map.insert($k, $v); )*
        map
    }};
}`,
      },
      { t: "links", items: [["Het boek, hoofdstuk 20", "https://doc.rust-lang.org/book/ch20-00-advanced-features.html", "Advanced features (Engels)"], ["The Rustonomicon", "https://doc.rust-lang.org/nomicon/", "de zwarte kunsten van unsafe Rust (Engels)"], ["The Little Book of Rust Macros", "https://veykril.github.io/tlborm/", "macro_rules! uitgebreid (Engels)"]] },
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
    title: "Slotproject: een webserver met meerdere threads",
    summary: "Luister naar TCP-verbindingen, parse een HTTP-verzoek, antwoord met HTML, en voeg daarna een threadpool toe die netjes afsluit.",
    intro: "Het boek eindigt met een project dat het meeste van wat eraan voorafging gebruikt: een webserver die hallo zegt [@rb_server]. Hij wordt in drie stappen gebouwd: een server met één thread, een versie die laat zien waarom dat traag is, en een **threadpool** die een vast aantal workers draait en netjes afsluit. Je schrijft hem zonder crates, om te zien hoe de onderdelen werken.",
    goals: [
      "luisteren op een poort met `TcpListener` en verzoeken lezen van een `TcpStream`",
      "de verzoekregel lezen en een HTTP-antwoord schrijven met headers en een body",
      "uitleggen waarom één traag verzoek een server met één thread blokkeert",
      "een `ThreadPool` bouwen uit workers, een channel en `Arc<Mutex<Receiver>>`",
      "de pool netjes afsluiten met `Drop`",
    ],
    ideas: [
      "Bied bestanden uit een map aan: koppel `GET /name` aan `public/name`, met het juiste `Content-Type`, en zorg dat `..` in een pad niet uit de map kan ontsnappen.",
      "Voeg een tellerpagina `/count` toe die laat zien hoeveel verzoeken de server heeft afgehandeld, met een `AtomicUsize` die de workers delen.",
      "Herschrijf de server met async (les 17) en vergelijk: hoe gaat hij om met 1.000 trage verzoeken tegelijk?",
    ],
    blocks: [
      { t: "h", id: "single", text: "Een server met één thread" },
      { t: "p", text: "Het web draait op **HTTP** over **TCP** [@rfc9293; @rfc9110]. TCP levert een stroom bytes tussen twee computers; HTTP zegt wat die bytes betekenen: de browser stuurt een *verzoek* (`GET / HTTP/1.1` en wat headerregels, dan een lege regel), de server antwoordt met een *antwoord* (`HTTP/1.1 200 OK`, headerregels, een lege regel, en de body)." },
      { t: "code", id: "ex-server", title: "src/main.rs: luisteren en antwoorden", run: false, code: C`use std::{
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
      { t: "p", text: "Draai hem met `cargo run`, zet een `hello.html` en een `404.html` naast `Cargo.toml`, en open `http://127.0.0.1:7878` in een browser. `incoming()` geeft één stream per verbinding; poort 7878 spelt *rust* op het toetsenbord van een telefoon. Regels in HTTP eindigen op `\\r\\n`, en `Content-Length` vertelt de browser hoeveel bytes body er volgen." },
      { t: "code", id: "ex-roundtrip", title: "Een server en een client in één programma", code: C`use std::io::{BufRead, BufReader, Read, Write};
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
}`, after: "Poort 0 vraagt het besturingssysteem om een willekeurige vrije poort, zodat het voorbeeld overal kan draaien. De serverthread handelt twee verbindingen af; `main` speelt de browser. Je ziet de exacte bytes van elk antwoord, met `\\r\\n` tussen de regels." },

      { t: "h", id: "slow", text: "Waarom één thread niet genoeg is" },
      { t: "p", text: "Voeg een route `GET /sleep` toe die `thread::sleep(Duration::from_secs(5))` aanroept voordat hij antwoordt. Open `/sleep` in één tabblad en `/` in een ander: het tweede verzoek wacht tot het eerste klaar is, omdat de server één verbinding tegelijk afhandelt. Een thread per verzoek starten zou dat oplossen, maar dan kan een aanvaller je miljoenen threads laten starten. Een **threadpool** houdt een vast aantal threads klaar en geeft elke taak aan een vrije thread." },
      { t: "code", id: "ex-main-pool", title: "main met een pool", run: false, code: C`fn main() {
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
      { t: "p", text: "Ontwerp eerst de interface, zoals je hem zou willen gebruiken: `ThreadPool::new(4)` en `pool.execute(closure)`, die werkt zoals `thread::spawn`. De closure wordt één keer op een of andere thread gedraaid, dus `execute` neemt `F: FnOnce() + Send + 'static`: dezelfde bounds als `thread::spawn`." },

      { t: "h", id: "pool", text: "De threadpool bouwen" },
      { t: "list", items: [
        "De pool bezit een `Vec<Worker>`. Elke `Worker` bezit een thread die op taken wacht.",
        "Taken reizen via een channel: de pool houdt de `Sender`; de workers delen de ene `Receiver`, die daarom in `Arc<Mutex<…>>` is verpakt.",
        "Een taak is een closure in een box: `type Job = Box<dyn FnOnce() + Send + 'static>;`",
        "Een worker loopt: de receiver op slot zetten, een taak ophalen met `recv()`, **de lock loslaten**, de taak draaien.",
      ] },
      { t: "code", id: "ex-pool", title: "src/lib.rs: ThreadPool en Worker", code: POOL + C`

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
}`, after: "`receiver.lock().unwrap().recv()` is één statement, dus de `MutexGuard` is een tijdelijke waarde die bij de `;` wordt opgeruimd, **voordat** de taak draait. Geschreven als `while let Ok(job) = receiver.lock().unwrap().recv() { job() }` zou de guard de hele body van de loop leven, en zouden de workers taken één voor één draaien. `AtomicUsize` is een getal dat threads zonder lock veilig kunnen veranderen." },
      { t: "h", id: "shutdown", text: "Netjes afsluiten" },
      { t: "p", text: "Als de pool wordt opgeruimd, ruimt `Drop` eerst de `Sender` op (die staat in een `Option`, zodat `take()` hem eruit kan halen). Het channel gaat dicht, dus de `recv()` van elke worker geeft `Err` zodra de wachtrij leeg is, en zijn loop eindigt. Daarna wacht `Drop` tot elke thread klaar is. `drain(..)` haalt de workers uit de vector, omdat `join` de `JoinHandle` by value neemt. In het voorbeeld draaiden alle 8 taken voordat het programma verderging, ook al wacht geen code er expliciet op." },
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
        explain: "De vier threads pushen 0, 1, 4 en 9 in een of andere volgorde; sorteren maakt het resultaat voorspelbaar. Na de joins zijn de threads (en hun `Arc`-klonen) weg, dus alleen `log` zelf is over: een strong count van 1.",
        tag: "thread-move",
      },
      {
        t: "quiz",
        id: "q-server",
        questions: [
          { q: "Waarom is het type van een taak `Box<dyn FnOnce() + Send + 'static>`?", options: ["Voor snelheid", "Taken zijn verschillende closures (dus `dyn` in een `Box`), draaien één keer (`FnOnce`), en gaan naar een andere thread (`Send`) die langer kan leven dan de aanroeper (`'static`)", "Omdat channels alleen boxes accepteren", "Om een waarde te kunnen teruggeven"], answer: 1, explain: "Elk deel van het type heeft een reden; samen zijn ze precies wat `thread::spawn` eist." },
          { q: "Wat zou er misgaan met `while let Ok(job) = receiver.lock().unwrap().recv() { job(); }`?", options: ["Het compileert niet", "De lock wordt vastgehouden terwijl de taak draait, dus er werkt maar één worker tegelijk", "Taken draaien twee keer", "Niets"], answer: 1, explain: "In `while let` leven tijdelijke waarden in de voorwaarde tot het einde van de body van de loop. Het statement `let message = …;` ruimt de guard meteen op.", tag: "mutex-guard" },
          { q: "Hoe weten de workers dat ze moeten stoppen?", options: ["Een globale vlag", "`Drop` ruimt de sender op; `recv()` geeft dan `Err` en de loop stopt", "Ze worden afgeschoten", "Ze stoppen na 10 taken"], answer: 1, explain: "Het channel sluiten is het signaal; `join` wacht daarna tot elke worker klaar is." },
          { q: "Waarom niet voor elk verzoek een nieuwe thread starten?", options: ["Threads kunnen geen sockets lezen", "Met onbeperkt veel threads kan een vloed aan verzoeken de machine uitputten; een pool begrenst het aantal", "Dat kan niet in Rust", "Threads zijn voor elk verzoek trager dan een pool"], answer: 1, explain: "Een pool begrenst het gebruik van middelen en hergebruikt threads in plaats van ze steeds opnieuw te maken." },
        ],
      },
      {
        t: "bug",
        id: "bug-pool",
        task: "De pool werkt, maar het programma stopt soms voordat alle taken klaar zijn. Welke regel is de oorzaak?",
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
        explain: "De handle wordt alleen naar `_` verplaatst en opgeruimd, waardoor de thread wordt **losgekoppeld** in plaats van dat erop wordt gewacht. `main` kan dan eindigen terwijl workers nog bezig zijn. Roep `worker.thread.join().unwrap();` aan.",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-route",
        title: "Een verzoek parsen en routeren",
        task: "Schrijf `fn route(request: &str) -> (u16, String)`, die de **eerste regel** van een kaal HTTP-verzoek leest. `GET / HTTP/1.1` geeft `(200, \"home\")`, `GET /hello/NAME HTTP/1.1` geeft `(200, \"Hello, NAME!\")`, elk ander `GET`-pad geeft `(404, \"not found\")`, andere methoden `(405, \"method not allowed\")`, en een misvormde eerste regel (niet drie delen) `(400, \"bad request\")`. Daarna bouwt `fn response(status: u16, body: &str) -> String` de volledige tekst van het antwoord met de juiste statusregel en `Content-Length`.",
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
        hints: ["`let line = request.lines().next().unwrap_or(\"\");` en dan `let parts: Vec<&str> = line.split_whitespace().collect();` en match op `parts.as_slice()`.", "`[\"GET\", path, _] => match path.strip_prefix(\"/hello/\") { … }` — `strip_prefix` geeft `Some(rest)` als het pad ermee begint.", "Statusteksten: 200 `OK`, 400 `BAD REQUEST`, 404 `NOT FOUND`, 405 `METHOD NOT ALLOWED`."],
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
        explainSolution: "`Content-Length` telt **bytes**, en `body.len()` is de lengte in bytes, dus namen met accenten krijgen nog steeds een juiste header.",
      },
      { t: "links", items: [["Het boek, hoofdstuk 21", "https://doc.rust-lang.org/book/ch21-00-final-project-a-web-server.html", "Final project: building a multithreaded web server (Engels)"], ["MDN: een overzicht van HTTP", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Overview", "verzoeken, antwoorden en headers (Engels)"]] },
    ],
  });
})();
