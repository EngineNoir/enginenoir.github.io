/* Dutch version of ../part4.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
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
    title: "Generics, traits en lifetimes",
    summary: "Schrijf code één keer voor veel types, beschrijf gedeeld gedrag met traits, en vertel de compiler hoe lang referenties leven.",
    intro: "Drie gereedschappen die herhaling weghalen zonder snelheid of veiligheid te verliezen. **Generics** zijn plekhouders voor types. **Traits** zeggen wat een type kan, en beperken generics tot types die dat kunnen. **Lifetimes** zijn ook een soort generics: ze beschrijven hoe lang referenties geldig blijven, zodat de compiler ze over functies heen kan controleren.",
    goals: [
      "generieke functies, structs, enums en methoden schrijven",
      "een trait definiëren, implementeren en standaardmethoden geven",
      "trait bounds gebruiken (`T: Trait`, `impl Trait`, `where`)",
      "monomorfisatie uitleggen: generics kosten niets tijdens het draaien",
      "lifetime-annotaties lezen en schrijven, zoals `fn longest<'a>(x: &'a str, y: &'a str) -> &'a str`",
      "de drie regels voor het weglaten van lifetimes (elision) kennen, en `'static`",
    ],
    ideas: [
      "Schrijf een generieke `Pair<T>` met een methode `largest(&self) -> &T` die alleen bestaat als `T: PartialOrd`.",
      "Definieer een trait `Area` voor een paar vormen en schrijf `fn total_area(shapes: &[&dyn Area]) -> f64`… en daarna een generieke versie `fn total_area<T: Area>(shapes: &[T])`. Wat kan elk ervan bevatten?",
      "Schrijf `struct Parser<'a> { input: &'a str, pos: usize }` met een methode `next_word(&mut self) -> Option<&'a str>` die slices van de invoer teruggeeft.",
    ],
    blocks: [
      { t: "h", id: "generics", text: "Generieke types en functies" },
      { t: "code", id: "ex-largest", title: "Eén functie, veel types", code: C`fn largest<T: PartialOrd>(list: &[T]) -> &T {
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
}`, after: "`<T: PartialOrd>` declareert een typeparameter `T` die vergelijken met `>` moet ondersteunen. Zonder die bound weigert de compiler `item > largest`, omdat niet elk type kan worden vergeleken." },
      { t: "code", id: "ex-point", title: "Generieke structs en methoden", code: C`#[derive(Debug)]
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
}`, after: "`impl<T> Point<T>` voegt methoden toe voor elke `Point`; `impl Point<f64>` alleen voor punten van `f64`. `Option<T>` en `Result<T, E>` zijn generieke enums van dezelfde soort." },
      { t: "note", kind: "deeper", title: "Monomorfisatie", text: "De compiler maakt een aparte kopie van een generieke functie voor elk type waarmee hij wordt gebruikt (`largest::<i32>`, `largest::<char>`, …). Het programma draait even snel als wanneer je elke versie met de hand had geschreven; de prijs is wat meer compileertijd en een groter programma." },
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
        explain: "Beide velden hebben hetzelfde type `T`, dus `x` en `y` moeten hetzelfde type hebben. `5` is een integer en `4.0` een float: *mismatched types*. Gebruik `Point<T, U>` met twee parameters om verschillende types toe te staan.",
        tag: "generic-same",
      },

      { t: "h", id: "traits", text: "Traits: gedeeld gedrag" },
      { t: "code", id: "ex-trait", title: "Een trait definiëren en implementeren", code: C`trait Summary {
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
}`, after: "Een trait somt methodesignaturen op; een type implementeert hem met `impl Trait for Type`. Een methode met een body is een **standaard**: `Post` gebruikt hem, `Article` overschrijft hem. `&impl Summary` betekent *een referentie naar een type dat `Summary` implementeert*." },
      { t: "p", text: "Je mag een trait alleen voor een type implementeren als de trait of het type in jouw crate is gedefinieerd (de **orphan rule**) [@rb_traits]. Je kunt dus `Display` implementeren voor je `Article`, of `Summary` voor `Vec<i32>`, maar niet `Display` voor `Vec<i32>`: anders zouden twee crates het allebei kunnen doen en botsen." },
      { t: "code", id: "ex-bounds", title: "Manieren om een bound te schrijven", code: C`use std::fmt::{Debug, Display};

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
}`, after: "`T: A + B` vraagt beide traits; een `where`-clausule houdt lange bounds leesbaar. `impl Trait` in het **returntype** betekent *één bepaald type dat hem implementeert, dat ik niet noem*: heel nuttig voor iterators en closures, waarvan de echte types lang zijn of helemaal niet te schrijven." },
      { t: "code", id: "ex-conditional", title: "Methoden voor alleen sommige types", code: C`use std::fmt::Display;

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
}`, after: "`impl<T: Display> Shout for T` is een **blanket implementation**: elk type dat `Display` implementeert, heeft nu `shout`. De standaardbibliotheek doet hetzelfde om elk `Display`-type een methode `to_string` te geven." },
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
        explain: "Binnen `print_all` weet de compiler alleen wat de bounds beloven, en die zijn er niet: `T` implementeert misschien geen `Display`. Voeg de bound `T: std::fmt::Display` toe. Rust controleert een generieke functie één keer, op zichzelf, niet per aanroep.",
        tag: "trait-bound",
      },

      { t: "h", id: "lifetimes", text: "Lifetimes" },
      { t: "p", text: "Elke referentie heeft een **lifetime**: het deel van het programma waarin hij geldig is. Meestal zoekt de compiler dat zelf uit. Maar als een functie meerdere referenties neemt en er één teruggeeft, kan hij niet zien van welke invoer het resultaat leent, en dus kan hij de aanroeper niet controleren. Dat vertel je hem met een lifetime-parameter:" },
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
}`, after: "`'a` is een naam voor *een bepaald stuk van het programma*. De signatuur zegt: beide invoeren leven minstens zo lang als `'a`, en het resultaat ook. In de praktijk mag het resultaat worden gebruikt zolang **beide** invoeren nog leven. Lifetime-annotaties beschrijven; ze veranderen nooit hoe lang iets leeft." },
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
        explain: "Wij weten dat `result` hier `string1` is, maar de compiler gebruikt alleen de signatuur: het resultaat kan elk van beide invoeren zijn, dus het mag niet langer leven dan `string2`, die bij de `}` wordt opgeruimd. *`string2` does not live long enough*.",
        tag: "lifetime",
      },
      { t: "code", id: "ex-struct-lifetime", title: "Een struct die een referentie bevat", code: C`struct Excerpt<'a> {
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
}`, after: "Een struct die een referentie bevat, heeft een lifetime-parameter nodig: een `Excerpt` mag niet langer leven dan de tekst waarin hij wijst." },
      { t: "note", kind: "tip", title: "Lifetimes weglaten (elision)", text: ["Bij de meeste functies schrijf je geen lifetimes, door drie regels: (1) elke referentieparameter krijgt zijn eigen lifetime; (2) als er precies één invoer-lifetime is, krijgt de uitvoer die; (3) in een methode met `&self` of `&mut self` krijgt de uitvoer de lifetime van `self`.", "Alleen als de regels de lifetime van de uitvoer openlaten (zoals bij `longest`), moet je hem schrijven. `'static` betekent *geldig voor het hele programma*, zoals stringliterals. Als de compiler `'static` voorstelt, controleer dan eerst of je echt wel een referentie wilt teruggeven."] },
      {
        t: "quiz",
        id: "q-generics",
        questions: [
          { q: "Waarom is een generieke functie even snel als een met de hand geschreven functie?", options: ["De types worden tijdens het draaien gecontroleerd", "De compiler maakt een aparte kopie voor elk concreet type (monomorfisatie)", "Generics worden altijd ge-inlined", "Dat is niet zo: generics zijn trager"], answer: 1, explain: "Elk gebruik wordt gewone, gespecialiseerde code: er wordt tijdens het draaien niets opgezocht." },
          { q: "Welke signatuur heeft een expliciete lifetime nodig?", options: ["`fn first(s: &str) -> &str`", "`fn pick(a: &str, b: &str) -> &str`", "`fn len(s: &str) -> usize`", "`fn name(&self) -> &str`"], answer: 1, explain: "Twee referenties als invoer en een referentie als uitvoer: elision kan niet zien van welke invoer het resultaat leent. Bij de andere beslist regel 2 of 3.", tag: "lifetime" },
          { q: "Wat betekent `fn f(x: impl Display)`?", options: ["x is een trait object", "x kan elk type zijn dat `Display` implementeert; het is een kortere manier om een generic te schrijven", "x moet een `String` zijn", "x wordt getoond"], answer: 1, explain: "`impl Trait` als argument is hetzelfde als `fn f<T: Display>(x: T)`.", tag: "trait-bound" },
          { q: "Kan jouw crate de standaardtrait `Display` implementeren voor de standaard-`Vec<T>`?", options: ["Ja", "Nee: noch de trait noch het type is van jou (orphan rule)", "Alleen in tests", "Alleen met `unsafe`"], answer: 1, explain: "Verpak de `Vec` in je eigen type (een *newtype*, les 20) en implementeer `Display` daarvoor." },
        ],
      },
      {
        t: "bug",
        id: "bug-lifetime",
        task: "Welke regel weigert de compiler?",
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
        explain: "Volgens elision-regel 2 leent `word` van `line`, die wordt opgeruimd bij de `}` op regel 10, terwijl `word` op regel 11 wordt gebruikt [@rb_lifetimes]. De fout wijst naar de lening `&line`: *`line` does not live long enough*. Zet de `println!` in het blok, of laat `line` langer leven.",
        tag: "lifetime",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-describe",
        title: "Een trait met een standaardmethode",
        task: "Definieer een trait `Describe` met een verplichte methode `name(&self) -> String` en een standaardmethode `describe(&self) -> String` die `This is NAME.` teruggeeft. Implementeer hem voor een struct `Dog { name: String }` (alleen `name`) en voor `i32` (`name` geeft `the number N`, en `describe` wordt overschreven en geeft `N is even.` of `N is odd.`). Schrijf daarna een generieke `fn describe_all<T: Describe>(items: &[T]) -> Vec<String>`.",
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
        hints: ["Een standaardmethode kan de verplichte aanroepen: `format!(\"This is {}.\", self.name())`.", "`impl Describe for i32 { fn name(&self) -> String { … } fn describe(&self) -> String { … } }` — `self` is een `&i32`, dus `*self % 2`.", "`items.iter().map(|x| x.describe()).collect()`, of een `for`-loop die in een `Vec` pusht."],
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
        explainSolution: "Je eigen trait implementeren voor een vreemd type zoals `i32` mag: de trait is van jou.",
      },
      {
        t: "exercise",
        id: "ex-split-pair",
        title: "Slices met een lifetime",
        task: "Schrijf `split_pair<'a>(text: &'a str, sep: char) -> Option<(&'a str, &'a str)>`, die splitst bij de **eerste** `sep` en beide delen (getrimd) teruggeeft als slices van de invoer, en `longest_line(text: &str) -> &str`, die de langste regel teruggeeft (bij een gelijkspel de eerste). Geen nieuwe `String`s.",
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
        hints: ["`text.find(sep)?` geeft de byte-index van het scheidingsteken; `&text[..i]` en `&text[i + sep.len_utf8()..]` zijn de delen. (`split_once` bestaat ook!)", "Voor `longest_line` is geen annotatie nodig: elision geeft de uitvoer de lifetime van de enige invoer."],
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
      { t: "links", items: [["Het boek, hoofdstuk 10", "https://doc.rust-lang.org/book/ch10-00-generics.html", "Generic types, traits and lifetimes (Engels)"]] },
    ],
  });

  /* ================================================================ 11. testing */
  Course.lessons.push({
    id: "testing",
    part: "abstraction",
    book: "11",
    title: "Geautomatiseerde tests schrijven",
    summary: "`#[test]`, `assert!` en verwanten, `should_panic`, tests met `Result`, opties van `cargo test`, unit- en integratietests.",
    intro: "Het typesysteem van Rust vangt veel, maar niet of `add(2, 2)` 4 teruggeeft. Tests controleren gedrag, en Rust heeft ze ingebouwd: functies met `#[test]` worden gevonden, gecompileerd en gedraaid door `cargo test` [@rb_tests].",
    goals: [
      "tests schrijven met `#[test]`, `assert!`, `assert_eq!` en `assert_ne!`",
      "eigen foutmeldingen toevoegen",
      "op panics testen met `#[should_panic(expected = …)]`",
      "tests schrijven die `Result` teruggeven en `?` gebruiken",
      "`cargo test` sturen: filters, `--test-threads`, `--show-output`, `#[ignore]`",
      "unittests (`#[cfg(test)] mod tests`) en integratietests (`tests/`) ordenen",
    ],
    ideas: [
      "Neem de `Stack` uit les 5 en geef hem een volledige testmodule: één test per methode, plus één voor poppen van een lege stack.",
      "Schrijf een test die standaard wordt overgeslagen omdat hij traag is (priemgetallen tellen onder 10 miljoen), en draai hem met `cargo test -- --ignored`.",
      "Schrijf een integratietest in `tests/` voor een kleine library crate met één publieke functie. Wat kan de test zien, en wat niet?",
    ],
    blocks: [
      { t: "h", id: "anatomy", text: "De anatomie van een test" },
      { t: "code", id: "ex-test", title: "Een testmodule", test: true, code: C`pub fn add(left: u64, right: u64) -> u64 {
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
}`, after: "`#[cfg(test)]` compileert de module alleen voor `cargo test`. `use super::*;` haalt de code die getest wordt de module in. Elke `#[test]`-functie draait in zijn eigen thread; een test faalt als hij in panic gaat [@rb_tests]. De uitvoer hierboven is wat `cargo test` print voor het testprogramma." },
      { t: "code", id: "ex-test-fail", title: "Een falende test", test: true, code: C`pub fn greeting(name: &str) -> String {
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
}`, after: "`assert_eq!(left, right)` toont beide waarden als ze verschillen, dus je ziet meteen wat er misging. De waarden moeten `PartialEq` en `Debug` implementeren. Meldingen na de voorwaarde worden opgemaakt zoals bij `format!`." },
      {
        t: "quiz",
        id: "q-test-count",
        questions: [
          {
            q: "`cargo test` draait deze drie tests. Welke faalt?",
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
            options: ["`a`", "`b`", "`c`", "geen van alle"],
            answer: 1,
            explain: "`double(0)` is 0, en `assert_ne!` controleert dat zijn twee waarden **niet** gelijk zijn, dus `b` faalt met *assertion `left != right` failed* en toont beide waarden (0 en 0).",
            tag: "assert-kinds",
          },
        ],
      },

      { t: "h", id: "panics", text: "Op panics testen en Result teruggeven" },
      { t: "code", id: "ex-should-panic", title: "should_panic en Result", test: true, code: C`pub struct Guess {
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
}`, after: "`#[should_panic]` slaagt als de test in panic gaat; `expected` zorgt dat het *om de goede reden* gebeurt (de melding moet die tekst bevatten). Een test kan `Result<(), E>` teruggeven: `Err` betekent falen, en je mag `?` gebruiken. `#[ignore]` slaat een test over, tenzij je erom vraagt." },
      { t: "table", head: ["Commando", "Wat het doet"], rows: [
        ["`cargo test`", "alle tests bouwen en draaien (ook doc tests in `///`-commentaar)"],
        ["`cargo test add`", "alleen tests waarvan de naam `add` bevat"],
        ["`cargo test -- --test-threads=1`", "de tests na elkaar draaien (opties na `--` gaan naar het testprogramma)"],
        ["`cargo test -- --show-output`", "ook tonen wat geslaagde tests printten"],
        ["`cargo test -- --ignored` / `--include-ignored`", "alleen de overgeslagen tests draaien / allemaal"],
        ["`cargo test --test integration`", "alleen het integratietestbestand `tests/integration.rs`"],
      ] },
      { t: "note", kind: "warn", text: "Tests draaien standaard parallel in threads. Tests die iets delen (een bestand, een omgevingsvariabele, de huidige map) kunnen elkaar dan in de weg zitten. Geef elke test zijn eigen bestandsnaam, of draai met `--test-threads=1`." },

      { t: "h", id: "organisation", text: "Unittests en integratietests" },
      { t: "p", text: "**Unittests** staan naast de code in een `#[cfg(test)] mod tests` en mogen ook privéfuncties testen (een kindmodule ziet alles van zijn ouder). **Integratietests** komen in een map `tests/` naast `src/`; elk bestand daarin is een aparte crate die je library gebruikt zoals elke andere gebruiker: alleen via de publieke API." },
      { t: "code", id: "ex-integration", title: "tests/integration_test.rs", run: false, code: C`use adder::add_two;

mod common;

#[test]
fn it_adds_two() {
    common::setup();
    assert_eq!(add_two(2), 4);
}` },
      { t: "p", text: "Gedeelde hulpcode voor integratietests komt in `tests/common/mod.rs` (niet `tests/common.rs`, want dat zou Cargo als eigen testbestand draaien). Een crate met alleen een binary (alleen `src/main.rs`) kun je zo niet testen: dat is een reden om de logica in `src/lib.rs` te zetten en alleen een dunne `main.rs` te houden, zoals de volgende les doet." },
      {
        t: "quiz",
        id: "q-testing",
        questions: [
          { q: "Waardoor faalt een test?", options: ["Hij geeft een waarde terug", "Hij gaat in panic (of geeft `Err` terug)", "Hij print naar stderr", "Hij duurt langer dan een seconde"], answer: 1, explain: "Elke mislukte assert gaat in panic; een test die `Result` teruggeeft, kan ook falen met `Err`." },
          { q: "Waarom heeft de testmodule `#[cfg(test)]`?", options: ["Zodat tests sneller draaien", "Zodat hij alleen voor `cargo test` wordt gecompileerd, niet in het gewone programma", "Het is verplicht voor `assert!`", "Zodat tests privéfuncties kunnen zien"], answer: 1, explain: "Privé-items zien komt doordat het een kindmodule is; `cfg(test)` houdt testcode uit gewone builds." },
          { q: "Een `#[should_panic]`-test slaagt, ook al gaat de code om een andere reden in panic dan je bedoelde. Hoe voorkom je dat?", options: ["Voeg `expected = \"part of the message\"` toe", "Gebruik `assert_ne!`", "Voeg `#[ignore]` toe", "Geef `Result` terug"], answer: 0, explain: "Met `expected` moet de melding van de panic de opgegeven tekst bevatten.", tag: "assert-kinds" },
        ],
      },
      {
        t: "bug",
        id: "bug-test",
        task: "`cargo test` zegt `running 0 tests`. Welke regel is de oorzaak?",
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
        explain: "Boven de functie staat geen attribuut `#[test]`, dus de testrunner weet niet dat het een test is (en de compiler waarschuwt dat hij nooit wordt gebruikt).",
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

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-roman",
        title: "Eerst de test: Romeinse cijfers",
        task: ["Deze keer komen de tests eerst. Schrijf `to_roman(n: u32) -> String` voor 1 tot 3999 (`4` → `IV`, `1994` → `MCMXCIV`).", "Als het testprogramma slaagt, verplaats je de controles naar een `#[cfg(test)] mod tests` met één `#[test]` per geval, draai je `cargo test`, en voeg je een `#[should_panic]`-test toe voor `to_roman(0)` (laat de functie in panic gaan voor 0 en voor getallen boven 3999)."],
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
        hints: ["Gebruik een tabel met paren, van groot naar klein, inclusief de aftrekvormen: `[(1000, \"M\"), (900, \"CM\"), (500, \"D\"), (400, \"CD\"), (100, \"C\"), …]`.", "Voor elk paar: zolang `n >= value`, plak je de letters erachter en trek je de waarde af."],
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
        explainSolution: "`std::panic::catch_unwind` in het testprogramma vangt een panic, zodat het programma kan controleren dat hij gebeurde; in een testmodule doet `#[should_panic]` dat voor je. (Het testprogramma print de melding van de panic van `to_roman(0)` vóór `All tests passed.` — dat is de bedoeling.)",
      },
      { t: "links", items: [["Het boek, hoofdstuk 11", "https://doc.rust-lang.org/book/ch11-00-testing.html", "Writing automated tests (Engels)"]] },
    ],
  });

  /* ================================================================ 12. minigrep */
  Course.lessons.push({
    id: "minigrep",
    part: "abstraction",
    book: "12",
    title: "Een I/O-project: minigrep",
    summary: "Bouw een kleine grep: argumenten, bestanden lezen, verdelen in lib en main, eerst de tests, omgevingsvariabelen en stderr.",
    intro: "Tijd om het eerste deel van de cursus samen te brengen in een echt commandoregelprogramma: `minigrep QUERY FILE` print de regels van het bestand die de zoekterm bevatten. Het gaat niet om grep zelf, maar om hoe een Rust-programma is **opgebouwd**: een kleine `main`, de logica in een library, fouten als waarden, en tests.",
    goals: [
      "argumenten van de commandoregel lezen met `std::env::args`",
      "een bestand lezen met `fs::read_to_string`",
      "de logica uit `main` halen en in een functie `run` in `lib.rs` zetten die `Result` teruggeeft",
      "argumenten parsen tot een `Config` met een functie die `Result` teruggeeft",
      "de zoekfunctie schrijven met de test eerst, inclusief een versie die hoofdletters negeert",
      "een omgevingsvariabele lezen, en fouten naar stderr printen met `eprintln!`",
    ],
    ideas: [
      "Voeg een optie `-n` toe die regelnummers print vóór de gevonden regels.",
      "Voeg `-c` toe, die alleen print hoeveel regels overeenkwamen, en `-v`, die de regels print die **niet** overeenkomen.",
      "Laat minigrep van standaardinvoer lezen als er geen bestand is opgegeven, zodat het in een pipe werkt: `cat poem.txt | minigrep the`.",
    ],
    blocks: [
      { t: "h", id: "args", text: "Argumenten en bestanden" },
      { t: "code", id: "ex-args", title: "De argumenten lezen", args: ["frog", "poem.txt"], code: C`use std::env;

fn main() {
    let args: Vec<String> = env::args().collect();
    println!("{} arguments", args.len());
    let query = &args[1];
    let file_path = &args[2];
    println!("Searching for {query}");
    println!("In file {file_path}");
}`, after: "`env::args()` is een iterator over de argumenten; `collect()` maakt er een `Vec` van (de typeannotatie zegt welke collectie). Het eerste item is het pad van het programma zelf, dus de argumenten van de gebruiker beginnen bij index 1 [@rb_io]. Met te weinig argumenten geeft dit een panic op een index: dat lossen we op." },
      { t: "code", id: "ex-read-file", title: "Het bestand lezen", args: ["the", "poem.txt"], files: { "poem.txt": "I'm nobody! Who are you?\nAre you nobody, too?\nThen there's a pair of us - don't tell!\nThey'd banish us, you know.\n\nHow dreary to be somebody!\nHow public, like a frog\nTo tell your name the livelong day\nTo an admiring bog!\n" }, code: C`use std::env;
use std::fs;

fn main() {
    let args: Vec<String> = env::args().collect();
    let file_path = &args[2];
    let contents = fs::read_to_string(file_path).expect("Should have been able to read the file");
    println!("{} lines, first: {:?}", contents.lines().count(), contents.lines().next());
}` },

      { t: "h", id: "refactor", text: "Herstructureren: Config, run en fouten" },
      { t: "p", text: "`main` doet nu alles: argumenten parsen, lezen, (straks) zoeken, printen, en bij elk probleem in panic gaan. De gebruikelijke opbouw voor een binary is: **`main.rs`** parset de invoer, roept `run` aan en meldt fouten; **`lib.rs`** heeft de logica, geeft `Result`s terug en kan worden getest." },
      { t: "code", id: "ex-config", title: "Parsen tot een Config", args: ["needle"], code: C`use std::env;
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
}`, exit: 1, after: "`build` geeft een `Result` terug in plaats van in panic te gaan, omdat ontbrekende argumenten een vergissing van de gebruiker zijn, geen bug. `main` print een vriendelijke melding naar **stderr** met `eprintln!` en stopt met exitcode 1. De `clone`s zijn hier eenvoudig en goedkoop; les 13 haalt ze weg met een iterator." },
      { t: "code", id: "ex-run", title: "src/main.rs en src/lib.rs", lang: "rust", run: false, code: C`// src/main.rs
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

      { t: "h", id: "search", text: "De zoekfunctie, met de test eerst" },
      { t: "code", id: "ex-search-test", title: "Schrijf de test, en laat hem dan slagen", test: true, code: C`pub fn search<'a>(query: &str, contents: &'a str) -> Vec<&'a str> {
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
}`, after: "De teruggegeven regels zijn slices van `contents`, dus het resultaat leent van `contents` (niet van `query`): dat zegt `'a`. *Test-driven development*: schrijf een falende test die het gedrag beschrijft, schrijf net genoeg code om hem te laten slagen, en ruim daarna op met de test als vangnet." },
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
        explain: "Alleen `to be` en `to be:` bevatten `to` (`or not` heeft de letters, maar als `ot`). De lege string zit in elke string, dus beide regels passen bij de lege zoekterm: iets om te onthouden als een gebruiker `\"\"` meegeeft.",
        tag: "str-search",
      },

      { t: "h", id: "env", text: "Omgevingsvariabelen en stderr" },
      { t: "code", id: "ex-env", title: "IGNORE_CASE", code: C`use std::env;

fn main() {
    let ignore_case = env::var("IGNORE_CASE").is_ok();
    println!("ignore case: {ignore_case}");
    match env::var("MINIGREP_COLOR") {
        Ok(value) => println!("color: {value}"),
        Err(e) => println!("no MINIGREP_COLOR: {e}"),
    }
}`, after: "`env::var` geeft een `Result` terug: `Ok` met de waarde als de variabele is ingesteld. Draai het als `IGNORE_CASE=1 cargo run -- to poem.txt` (in PowerShell: `$Env:IGNORE_CASE=1; cargo run -- to poem.txt`)." },
      { t: "p", text: "Gewone uitvoer gaat naar **stdout** (`println!`), foutmeldingen naar **stderr** (`eprintln!`) [@rb_io]. Dan zet `cargo run -- to poem.txt > output.txt` de resultaten in het bestand, terwijl fouten nog op het scherm verschijnen." },
      {
        t: "quiz",
        id: "q-minigrep",
        questions: [
          { q: "Waarom geeft `Config::build` een `Result` terug in plaats van `panic!` aan te roepen?", options: ["Panics zijn traag", "Verkeerde argumenten zijn een normale vergissing van de gebruiker: `main` moet een duidelijke melding printen, geen panic met een plek in de code", "`main` kan geen panics afhandelen", "Results zijn verplicht voor structs"], answer: 1, explain: "Panics zijn voor bugs; vergissingen van gebruikers verdienen een vriendelijke melding en een exitcode.", tag: "panic-vs-result" },
          { q: "Waarom zet je de logica in `lib.rs`?", options: ["Het compileert sneller", "Zodat hij kan worden getest (ook vanuit integratietests), en `main` klein blijft", "Binaries kunnen geen functies hebben", "Cargo eist het"], answer: 1, explain: "Een library crate kan worden gebruikt door tests en andere programma's; `main.rs` lijmt er alleen invoer en uitvoer aan." },
          { q: "`search` geeft `Vec<&'a str>` terug, gekoppeld aan `contents`. Wat zou er misgaan als het aan `query` was gekoppeld?", options: ["Niets", "De compiler zou het weigeren: de regels zijn slices van `contents`, niet van `query`", "Het zou trager zijn", "Het zou kopieën teruggeven"], answer: 1, explain: "De lifetime moet beschrijven waar de teruggegeven referenties echt naar wijzen.", tag: "lifetime" },
        ],
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-search-n",
        title: "Zoeken met regelnummers",
        task: "Schrijf `search_numbered<'a>(query: &str, contents: &'a str, ignore_case: bool) -> Vec<(usize, &'a str)>`, die de gevonden regels teruggeeft met hun regelnummer (vanaf 1 geteld).",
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
        hints: ["`for (i, line) in contents.lines().enumerate()`", "Zet de zoekterm één keer vóór de loop in kleine letters, en elke regel daarin als `ignore_case` aan staat."],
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
        title: "Vlaggen parsen",
        task: "Schrijf `Config::build(args: &[String]) -> Result<Config, String>` voor `minigrep [-i] [-n] QUERY FILE`: vlaggen mogen in elke volgorde vóór de zoekterm staan. Onbekende vlaggen geven `Err(\"unknown flag -x\")`, en ontbrekende delen `Err(\"usage: minigrep [-i] [-n] QUERY FILE\")`.",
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
        hints: ["Sla de programmanaam over (`args.iter().skip(1)`), en loop dan: zolang het volgende argument met `-` begint, behandel je het als vlag.", "Dan moeten de volgende twee argumenten bestaan: `let query = rest.next().ok_or(usage.clone())?;`"],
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
        explainSolution: "Met `peekable` kun je naar het volgende item kijken zonder het te pakken, en `next_if` pakt het alleen als de voorwaarde klopt. Les 13 gaat helemaal over iterators zoals deze.",
      },
      { t: "links", items: [["Het boek, hoofdstuk 12", "https://doc.rust-lang.org/book/ch12-00-an-io-project.html", "An I/O project: building a command line program (Engels)"]] },
    ],
  });
})();
