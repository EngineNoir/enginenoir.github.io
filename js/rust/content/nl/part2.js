/* Dutch version of ../part2.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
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
    title: "Ownership, lenen en slices",
    summary: "Het idee dat Rust tot Rust maakt: wie een waarde bezit, moves, referenties en de leenregels.",
    intro: "Rust heeft geen garbage collector, en je roept nooit `free` aan [@rb_own]. In plaats daarvan heeft elke waarde één **eigenaar** (*owner*), en de waarde wordt opgeruimd als die eigenaar buiten bereik raakt. De compiler controleert een paar eenvoudige regels over eigenaren en referenties, en voorkomt daarmee use-after-free, dubbele frees en data races voordat je programma draait.",
    goals: [
      "de drie regels van ownership noemen",
      "stack en heap uitleggen, en waarom een `String` wordt verplaatst maar een `i32` gekopieerd",
      "voorspellen wanneer een waarde wordt verplaatst, en dat oplossen met een referentie of `clone`",
      "de leenregels toepassen: veel `&T` of één `&mut T`",
      "een hangende referentie herkennen, en weten waarom Rust die weigert",
      "string-slices `&str` en array-slices `&[T]` gebruiken",
    ],
    ideas: [
      "Schrijf `longest_word(text: &str) -> &str`, die het langste woord van een zin teruggeeft als slice ervan (geen nieuwe `String`).",
      "Schrijf `fn shout(s: &mut String)`, die de string in hoofdletters zet en een `!` toevoegt. Roep hem twee keer aan op dezelfde string.",
      "Neem een programma dat faalt met *borrow of moved value* en los het op drie manieren op: met een referentie, met een `clone`, en door de waarde terug te geven uit de functie.",
    ],
    blocks: [
      { t: "h", id: "rules", text: "De regels van ownership" },
      { t: "list", items: [
        "Elke waarde in Rust heeft een **eigenaar** (een variabele, een veld, …).",
        "Er kan maar **één eigenaar tegelijk** zijn.",
        "Als de eigenaar **buiten bereik** raakt, wordt de waarde opgeruimd (*dropped*: het geheugen wordt vrijgegeven).",
      ] },
      { t: "p", text: "Waarden met een vaste grootte, zoals getallen, staan op de **stack**: snel, en goedkoop te kopiëren. Data die kan groeien, zoals de tekst van een `String`, staat op de **heap**; de `String` zelf is een kleine waarde op de stack met een pointer naar de heap, een lengte en een capaciteit. Die kleine waarde kopiëren zou twee eigenaren van hetzelfde heap-geheugen geven, en die zouden het aan het einde allebei vrijgeven." },
      { t: "code", id: "ex-move", title: "Een move", error: "compile", code: C`fn main() {
    let s1 = String::from("hello");
    let s2 = s1;
    println!("{s1}, world!");
}`, after: "`let s2 = s1;` **verplaatst** (*moves*) de string: de pointer, lengte en capaciteit worden gekopieerd, en `s1` is niet meer geldig. Alleen `s2` geeft het geheugen vrij. `s1` daarna gebruiken is een fout, en de compiler zegt precies waar de move gebeurde." },
      { t: "code", id: "ex-copy", title: "Copy-types en clone", code: C`fn main() {
    let x = 5;
    let y = x;
    println!("x = {x}, y = {y}");
    let s1 = String::from("hello");
    let s2 = s1.clone();
    println!("s1 = {s1}, s2 = {s2}");
}`, after: "Integers, floats, `bool`, `char` en tuples daarvan zijn **`Copy`**: toekennen maakt een echte kopie en de oude variabele blijft geldig. Voor heap-data vraag je om een diepe kopie met `.clone()`; `clone` in code is een teken dat er iets (misschien duurs) wordt gekopieerd." },
      { t: "p", text: "Een waarde aan een functie doorgeven werkt hetzelfde als toekennen: een `String`-argument wordt de functie in verplaatst, en aan het einde ervan opgeruimd, tenzij de functie hem teruggeeft." },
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
        explain: "`takes(name)` verplaatst de `String` de functie in. Daarna kan `name` niet meer worden gebruikt: *borrow of moved value: `name`*. Rust vindt dit tijdens het compileren, dus het programma draait nooit.",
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
        explain: "`i32` is `Copy`: de functie krijgt een kopie en `n` blijft bruikbaar.",
        tag: "copy",
      },

      { t: "h", id: "references", text: "Referenties en lenen" },
      { t: "p", text: "Waarden elke functie in en uit verplaatsen zou vermoeiend zijn. Met een **referentie** `&s` kan een functie de waarde *lenen*: ze kan hem lezen, maar bezit hem niet, dus er wordt niets opgeruimd als de functie eindigt [@rb_borrow]." },
      { t: "code", id: "ex-borrow", title: "Lenen", code: C`fn length(s: &String) -> usize {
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
}`, after: "`&String` is een gedeelde referentie: alleen lezen. `&mut String` is een mutable referentie: de functie mag de string veranderen. Zowel de variabele (`let mut`) als de referentie (`&mut s`) moeten *mut* zeggen." },
      { t: "note", kind: "warn", title: "De leenregels", text: ["Op elk moment kun je **óf** één mutable referentie **óf** een willekeurig aantal gedeelde referenties naar een waarde hebben.", "Referenties moeten altijd **geldig** zijn: een referentie mag niet langer leven dan de waarde waarnaar hij wijst."] },
      { t: "code", id: "ex-two-mut", title: "Twee mutable leningen", error: "compile", code: C`fn main() {
    let mut s = String::from("hi");
    let r1 = &mut s;
    let r2 = &mut s;
    println!("{r1}, {r2}");
}`, after: "Met twee mutable referenties tegelijk naar dezelfde data zou je die vanaf twee plekken kunnen veranderen: in code met threads is dat een *data race*. Rust weigert het tijdens het compileren [@rb_borrow]." },
      { t: "p", text: "De lening van een referentie duurt tot het **laatste gebruik**, niet tot het einde van het blok (dat heet *non-lexical lifetimes*). Het volgende programma is dus in orde: de gedeelde leningen eindigen voordat de mutable lening begint." },
      { t: "code", id: "ex-nll", title: "Leningen eindigen bij het laatste gebruik", code: C`fn main() {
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
        explain: "`first` leent de vector en wordt na `push` gebruikt. `push` heeft een mutable lening nodig, en kan de items naar een groter stuk geheugen verplaatsen, waardoor `first` naar vrijgegeven geheugen zou wijzen. Dus de compiler weigert: *cannot borrow `list` as mutable because it is also borrowed as immutable*.",
        tag: "borrow-rules",
      },
      { t: "code", id: "ex-dangle", title: "Een hangende referentie", error: "compile", code: C`fn dangle() -> &String {
    let s = String::from("hello");
    &s
}

fn main() {
    let r = dangle();
    println!("{r}");
}`, after: "`s` wordt aan het einde van `dangle` opgeruimd, dus een referentie ernaar zou naar vrijgegeven geheugen wijzen. De compiler zegt dat er een lifetime ontbreekt (les 10) en dat er geen waarde is om van te lenen. De oplossing is de `String` zelf teruggeven, waarmee de ownership naar buiten gaat." },
      {
        t: "quiz",
        id: "q-borrow",
        questions: [
          { q: "Welke hiervan kunnen tegelijk bestaan voor één waarde?", options: ["twee `&mut`", "één `&mut` en één `&`", "drie `&`", "één `&mut` en drie `&`"], answer: 2, explain: "Een willekeurig aantal gedeelde referenties, *óf* precies één mutable referentie.", tag: "borrow-rules" },
          { q: "`let a = String::from(\"x\"); let b = a;` Wat gebeurt er met `a`?", options: ["Het is een kopie van `b`", "Hij is verplaatst: hij kan niet meer worden gebruikt", "Hij wordt een lege string", "Het is een referentie naar `b`"], answer: 1, explain: "`String` is niet `Copy`, dus toekennen verplaatst hem. `a` is niet leeg, maar gewoon onbruikbaar: de compiler weigert elk later gebruik.", tag: "move" },
          { q: "Welk type is **niet** `Copy`?", options: ["`(i32, bool)`", "`char`", "`[u8; 4]`", "`Vec<i32>`"], answer: 3, explain: "Een `Vec` bezit heap-geheugen, dus hem bit voor bit kopiëren zou twee eigenaren geven. Tuples en arrays van `Copy`-types zijn zelf ook `Copy`.", tag: "copy" },
        ],
      },

      { t: "h", id: "slices", text: "Slices" },
      { t: "p", text: "Een **slice** is een referentie naar een deel van een collectie: een pointer en een lengte. `&s[0..5]` is de eerste vijf bytes van een string, als `&str`. Stringliterals zijn ook slices: `\"hello\"` heeft het type `&'static str`, een slice van tekst die in het programma is opgeslagen." },
      { t: "code", id: "ex-slice", title: "Het eerste woord", code: C`fn first_word(s: &str) -> &str {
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
}`, after: "Neem `&str` als parameter, niet `&String`: dan werkt de functie voor een `String` (via `&text`, dat automatisch wordt omgezet) *en* voor literals. `[..i]` begint bij 0, `[i..]` loopt tot het einde. Array-slices hebben het type `&[T]`." },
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
        explain: "`word` leent van `s`, en `clear` heeft een mutable lening nodig terwijl `word` daarna nog wordt gebruikt. In C zou dit onzin printen; Rust weigert het te compileren.",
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
        explain: "Slice-bereiken tellen **bytes**, en `é` neemt in UTF-8 twee bytes in: de string heeft 6 bytes [@rb_strings]. `[0..1]` is `h`, maar `[0..2]` zou `é` doormidden knippen, dus dat geeft een panic: *byte index 2 is not a char boundary*.",
        tag: "str-bytes",
      },
      {
        t: "bug",
        id: "bug-dangle",
        task: "Door welke regel compileert dit niet?",
        code: C`fn make_greeting(name: &str) -> &str {
    let s = format!("Hi, {name}");
    &s
}

fn main() {
    println!("{}", make_greeting("Ada"));
}`,
        line: 3,
        explain: "`s` is een `String` die de functie bezit en aan het einde ervan wordt opgeruimd; een referentie ernaar zou blijven hangen. Geef de `String` zelf terug: `fn make_greeting(name: &str) -> String { format!(\"Hi, {name}\") }`.",
        fixed: C`fn make_greeting(name: &str) -> String {
    format!("Hi, {name}")
}

fn main() {
    println!("{}", make_greeting("Ada"));
}`,
        tag: "dangling",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-initials",
        title: "Initialen",
        task: "Schrijf `initials(name: &str) -> String`, die de eerste letter van elk woord teruggeeft, als hoofdletter, elk gevolgd door een punt: `\"ada lovelace\"` → `\"A.L.\"`. Leen de invoer; bouw een nieuwe `String` voor het resultaat.",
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
        hints: ["`name.split_whitespace()` geeft de woorden en slaat extra spaties over.", "`word.chars().next()` is een `Option<char>`; `c.to_ascii_uppercase()` maakt een hoofdletter. `result.push(c)` voegt een char toe, `push('.')` de punt."],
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
        explainSolution: "`if let Some(c) = …` voert het blok alleen uit als er een eerste teken is (les 6 legt `if let` uit).",
      },
      {
        t: "exercise",
        id: "ex-largest",
        title: "Het grootste in een slice",
        task: "Schrijf `largest(items: &[i32]) -> Option<i32>`, die het grootste getal teruggeeft, of `None` voor een lege slice, en `bump_all(items: &mut [i32], by: i32)`, die `by` ter plekke bij elk item optelt.",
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
        hints: ["Begin met `let mut best = *items.first()?;` — `?` geeft meteen `None` terug als er geen eerste item is. Of controleer eerst `items.is_empty()`.", "`for x in items.iter_mut() { *x += by; }` — `*x` is het item waarnaar de mutable referentie wijst."],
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
        explainSolution: "`for &x in items` haalt elke `&i32` uit elkaar met een patroon, dus `x` is een `i32`. In de praktijk doet `items.iter().max().copied()` de eerste functie in één regel.",
      },
      { t: "links", items: [["Het boek, hoofdstuk 4", "https://doc.rust-lang.org/book/ch04-00-understanding-ownership.html", "Understanding ownership (Engels)"]] },
    ],
  });

  /* ================================================================ 5. structs */
  Course.lessons.push({
    id: "structs",
    part: "ownership",
    book: "5",
    title: "Structs en methoden",
    summary: "Groepeer data in structs, print ze met Debug, en geef ze methoden en associated functions.",
    intro: "Een **struct** geeft een naam aan een groep waarden, en een `impl`-blok geeft die groep gedrag. Samen zijn ze de manier om je eigen data te modelleren in Rust.",
    goals: [
      "structs definiëren en maken, met de field init shorthand en de update-syntaxis",
      "tuple structs en unit-like structs gebruiken",
      "`Debug` afleiden (derive) en printen met `{:?}`, `{:#?}` en `dbg!`",
      "methoden schrijven met `&self`, `&mut self` en `self`",
      "associated functions schrijven, zoals `new`",
    ],
    ideas: [
      "Maak een struct `Temperature` met een methode `to_fahrenheit` en een associated function `from_fahrenheit`.",
      "Maak een `BankAccount` met `deposit(&mut self, …)`, `withdraw(&mut self, …) -> bool` en `balance(&self)`. Wat moet `withdraw` doen als er niet genoeg geld is?",
      "Maak een tuple struct `Point` en een `Line { start: Point, end: Point }` met een methode `length`.",
    ],
    blocks: [
      { t: "h", id: "define", text: "Structs definiëren en maken" },
      { t: "code", id: "ex-user", title: "Een struct", code: C`struct User {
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
}`, after: "`username` alleen is de *field init shorthand* voor `username: username`. `..user1` neemt de overige velden over van `user1`. De hele instantie is mutable of niet: er bestaan geen mutable velden." },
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
        explain: "`..a` **verplaatst** `a.name` (een `String`) naar `b`. `logins` is `Copy`, maar de naam niet, dus `a.name` kan daarna niet meer worden gebruikt. `a.email` zou nog bruikbaar zijn: die is niet verplaatst.",
        tag: "move",
      },
      { t: "code", id: "ex-tuple-struct", title: "Tuple structs en unit-like structs", code: C`struct Color(u8, u8, u8);
struct Meters(f64);
struct AlwaysEqual;

fn main() {
    let black = Color(0, 0, 0);
    let height = Meters(1.8);
    let _subject = AlwaysEqual;
    println!("{} {}", black.0, height.0 * 2.0);
}`, after: "Een tuple struct heeft velden zonder namen. Dat is handig om een type een betekenis te geven: een functie die `Meters` neemt, kan niet per ongeluk een gewone `f64` of een andere `f64`-verpakking krijgen. Een unit-like struct heeft helemaal geen velden; die is nuttig bij traits (les 10)." },

      { t: "h", id: "debug", text: "Structs printen" },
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
}`, after: "`{}` heeft de trait `Display` nodig, die je zelf schrijft; `{:?}` heeft `Debug` nodig, die de compiler voor je schrijft met `#[derive(Debug)]`. `{:#?}` print hem verdeeld over meerdere regels. `dbg!` print bestand, regel, de expressie en de waarde ervan naar **stderr**, en geeft de waarde terug (daarom zijn de regels ervan in de uitvoer hierboven rood)." },

      { t: "h", id: "methods", text: "Methoden" },
      { t: "code", id: "ex-methods", title: "impl-blokken", code: C`#[derive(Debug)]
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
}`, after: "Een **methode** heeft `self` als eerste parameter: `&self` leest, `&mut self` verandert, en gewone `self` neemt ownership (gebruikt voor methoden die de waarde in iets anders omzetten) [@rb_methods]. Een functie in `impl` zonder `self` is een **associated function**, die je aanroept met `::`; `new` en `square` zijn typische voorbeelden. `Self` is het type waarvoor de `impl` is." },
      { t: "p", text: "Als je `r.area()` aanroept, voegt Rust de `&`, `&mut` of `*` toe die de methode nodig heeft (*automatic referencing*). Daarom bestaat er geen operator `->` in Rust." },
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
        explain: "`tick` heeft `&mut self` nodig, maar `c` is zonder `mut` gedeclareerd, dus hij kan niet mutable worden geleend: *cannot borrow `c` as mutable*. Schrijf `let mut c`.",
        tag: "mut-borrow",
      },
      {
        t: "quiz",
        id: "q-methods",
        questions: [
          { q: "Hoe roep je een associated function `new` van `Point` aan?", options: ["`Point.new()`", "`Point::new()`", "`new Point()`", "`point->new()`"], answer: 1, explain: "Associated functions horen bij het type en worden aangeroepen met `::`." },
          { q: "Een methode `fn into_parts(self) -> (u32, u32)`. Wat gebeurt er met de waarde waarop je hem aanroept?", options: ["Hij wordt geleend", "Hij wordt de methode in verplaatst en kan daarna niet meer worden gebruikt (tenzij hij `Copy` is)", "Hij wordt gekopieerd", "Hij wordt veranderd"], answer: 1, explain: "`self` zonder `&` neemt ownership. Dat past bij methoden die een waarde in iets anders omzetten.", tag: "move" },
          { q: "Wat geeft `#[derive(Debug)]` je?", options: ["printen met `{}`", "printen met `{:?}`", "een functie `new`", "een test"], answer: 1, explain: "Het laat de compiler de trait `Debug` implementeren, die wordt gebruikt door `{:?}`, `{:#?}` en `dbg!`." },
        ],
      },
      {
        t: "bug",
        id: "bug-self",
        task: "Eén methode kan niet worden gecompileerd. Welke regel?",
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
        explain: "`deposit` verandert een veld, maar leent alleen `&self`, en dat is alleen lezen. De fout wijst naar regel 7; de oplossing zit in regel 6: `fn deposit(&mut self, amount: i64)`.",
        tag: "mut-borrow",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "order",
        id: "ord-impl",
        task: "Zet de regels op volgorde, zodat het programma `12` print. Schrijf eerst de struct, dan zijn `impl`-blok, dan `main`.",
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
        explain: "Items zoals structs, `impl`-blokken en functies mogen in elke volgorde in een bestand staan (de compiler leest eerst het hele bestand); alleen de regels binnen elk item hebben een vaste volgorde.",
      },
      {
        t: "exercise",
        id: "ex-rect",
        title: "Rechthoeken",
        task: "Geef `Rectangle` een associated function `new(width, height)`, en methoden `area`, `perimeter`, `is_square` en `scale(&mut self, factor: u32)`.",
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
        hints: ["`fn new(width: u32, height: u32) -> Self { Self { width, height } }`", "`scale` verandert de velden, dus hij neemt `&mut self`; de andere lezen alleen, dus `&self`."],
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
        explainSolution: "`PartialEq` wordt afgeleid zodat `assert_eq!` twee rechthoeken kan vergelijken, en `Debug` zodat hij ze kan printen als ze verschillen.",
      },
      {
        t: "exercise",
        id: "ex-stack",
        title: "Een kleine stack",
        task: "Schrijf een struct `Stack` die `Vec<i32>`-items bevat, met `new()`, `push(&mut self, x)`, `pop(&mut self) -> Option<i32>`, `peek(&self) -> Option<&i32>`, `len(&self)` en `is_empty(&self)`.",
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
        hints: ["`Vec` heeft al `push`, `pop`, `last`, `len` en `is_empty`: je methoden kunnen het werk doorgeven aan `self.items`."],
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
      { t: "links", items: [["Het boek, hoofdstuk 5", "https://doc.rust-lang.org/book/ch05-00-structs.html", "Using structs to structure related data (Engels)"]] },
    ],
  });

  /* ================================================================ 6. enums */
  Course.lessons.push({
    id: "enums",
    part: "ownership",
    book: "6",
    title: "Enums, Option en match",
    summary: "Types met varianten die data dragen, geen null maar `Option`, uitputtende `match`, `if let` en `let else`.",
    intro: "Een struct zegt *dit en dat*; een **enum** zegt *dit of dat*. De enums van Rust kunnen in elke variant data dragen, en samen met `match` vervangen ze null, foutcodes en veel klassenhiërarchieën uit andere talen.",
    goals: [
      "enums definiëren waarvan de varianten verschillende data dragen",
      "uitleggen waarom Rust `Option<T>` heeft in plaats van null",
      "uitputtende `match`-expressies schrijven met bindings, `_` en guards",
      "`if let`, `let … else` en `matches!` gebruiken voor één interessant geval",
    ],
    ideas: [
      "Modelleer speelkaarten: `enum Suit` en `enum Rank` (met `Number(u8)`, `Jack`, …), en een functie die de waarde van een kaart bij blackjack geeft.",
      "Schrijf `enum Shape { Circle { r: f64 }, Rect { w: f64, h: f64 }, Triangle(f64, f64, f64) }` met een methode `area` (de formule van Heron voor de driehoek).",
      "Schrijf een piepkleine rekenmachine: `enum Op { Add, Sub, Mul, Div }` en `fn apply(op: Op, a: i64, b: i64) -> Option<i64>`, die `None` teruggeeft bij delen door nul.",
    ],
    blocks: [
      { t: "h", id: "define", text: "Enums met data" },
      { t: "code", id: "ex-enum", title: "Varianten met verschillende data", code: C`#[derive(Debug)]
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
}`, after: "Elke variant kan niets bevatten, velden met een naam, of velden zonder naam. Het zijn allemaal waarden van één type, `Message`, dus ze passen in één array en één functie kan ze allemaal aannemen. Enums kunnen methoden hebben, net als structs." },

      { t: "h", id: "option", text: "Option in plaats van null" },
      { t: "p", text: "Rust heeft geen `null` [@rb_enums]. Een waarde die kan ontbreken heeft het type **`Option<T>`**: `Some(value)` of `None`. Omdat `Option<i32>` en `i32` verschillende types zijn, kun je het ontbrekende geval niet vergeten: de compiler dwingt je het af te handelen voordat je het getal eruit krijgt." },
      { t: "code", id: "ex-option", title: "Werken met Option", code: C`fn find(names: &[&str], wanted: &str) -> Option<usize> {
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
}`, after: "`unwrap_or` geeft de waarde of een standaardwaarde. `map` verandert de waarde in een `Some` en laat `None` met rust. `unwrap()` geeft de waarde maar gaat in **panic** bij `None`: gebruik hem alleen als `None` echt onmogelijk is, of in snelle experimenten." },
      {
        t: "predict",
        id: "pr-option",
        code: C`fn main() {
    let x: Option<i32> = Some(5);
    let y: i32 = 10;
    println!("{}", x + y);
}`,
        options: ["15", "Some(15)", "It does not compile", "then it panics"],
        explain: "`Option<i32>` en `i32` zijn verschillende types: er is geen `+` voor die combinatie (*cannot add `i32` to `Option<i32>`*). Haal de waarde er eerst uit, bijvoorbeeld `x.unwrap_or(0) + y`. Dat is precies het punt van `Option`.",
        tag: "option",
      },

      { t: "h", id: "match", text: "match" },
      { t: "code", id: "ex-match-coin", title: "Armen, bindings, guards en vangnet", code: C`#[derive(Debug)]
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
}`, after: "Een patroon kan de data in een variant **binden** (`state`). `x if …` is een **guard**: een extra voorwaarde. `_` matcht alles en bindt niets; `other =>` zou ook alles matchen, maar de waarde een naam geven. Armen worden van boven naar beneden geprobeerd." },
      { t: "code", id: "ex-nonexhaustive", title: "Een vergeten geval", error: "compile", code: C`fn plus_one(x: Option<i32>) -> Option<i32> {
    match x {
        Some(i) => Some(i + 1),
    }
}

fn main() {
    println!("{:?}", plus_one(Some(1)));
}`, after: "`match` moet **uitputtend** (*exhaustive*) zijn: elke mogelijke waarde moet een arm hebben. De compiler noemt zelfs het ontbrekende patroon, `None`." },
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
        explain: "Armen worden op volgorde geprobeerd: -4 raakt de guard, 0 de literal, 7 het bereik `1..=9`, en 42 valt door naar de laatste `_`.",
        tag: "match-order",
      },

      { t: "h", id: "iflet", text: "if let, let else en matches!" },
      { t: "code", id: "ex-iflet", title: "Eén geval is genoeg", code: C`fn parse_age(text: &str) -> Option<u8> {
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
}`, after: "`if let PATTERN = value { … }` is een `match` met één arm (en een optionele `else`). `let PATTERN = value else { … };` bindt de variabelen voor de rest van de functie, en het `else`-blok moet eruit springen (met `return`, `break`, `continue` of een panic): het *happy path* blijft zonder inspringing. `matches!` geeft een `bool`." },
      {
        t: "quiz",
        id: "q-enums",
        questions: [
          { q: "Waarom kun je niet vergeten een ontbrekende waarde van type `Option<String>` af te handelen?", options: ["Rust controleert tijdens het draaien op null", "Je kunt hem niet als `String` gebruiken tot je de waarde eruit haalt, en bij het eruit halen moet je `None` afhandelen", "De compiler voegt een standaardwaarde toe", "`Option` is altijd `Some`"], answer: 1, explain: "`Option<String>` is geen `String`. `match`, `if let`, `unwrap_or` en verwanten zijn de enige manieren om erin te komen, en elk daarvan handelt `None` af.", tag: "option" },
          { q: "Wat is er mis met deze match op een `u8`?", code: C`match n {
    0 => "zero",
    1..=100 => "small",
}`, options: ["Niets", "Bereiken mogen niet in patronen", "Hij is niet uitputtend: 101 tot 255 hebben geen arm", "`0` moet als laatste"], answer: 2, explain: "Elke waarde van het type moet gedekt zijn. Voeg `_ => \"big\"` (of `101..=255`) toe.", tag: "match-exhaustive" },
          { q: "Wat moet het `else`-blok doen in `let Some(x) = opt else { … };`?", options: ["Een standaardwaarde voor `x` teruggeven", "Eruit springen: `return`, `break`, `continue` of een panic", "Niets bijzonders", "Een fout printen"], answer: 1, explain: "Na het statement moet `x` bestaan, dus de `else`-tak mag niet gewoon doorgaan." },
        ],
      },
      {
        t: "bug",
        id: "bug-unwrap",
        task: "Dit programma compileert, maar gaat in panic als het draait. Welke regel gaat in panic?",
        code: C`fn main() {
    let words = ["apple", "", "cherry"];
    for w in words {
        let first = w.chars().next().unwrap();
        println!("{first}");
    }
}`,
        line: 4,
        explain: "Voor de lege string is `chars().next()` gelijk aan `None`, en `unwrap()` gaat in panic bij `None`. Handel het af: `if let Some(first) = w.chars().next() { … }`.",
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

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-light",
        title: "Verkeerslichten",
        task: "Schrijf `enum Light { Red, Yellow, Green }` met een methode `next(&self) -> Light` (rood → groen → geel → rood) en `seconds(&self) -> u32` (rood 30, geel 5, groen 25). Leid `Debug` en `PartialEq` af, zodat de tests lichten kunnen vergelijken.",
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
        hints: ["`match self { Light::Red => Light::Green, … }` — binnen `impl Light` kun je ook `Self::Red` schrijven."],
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
        title: "Een veilige rekenmachine",
        task: "Schrijf `enum Op { Add, Sub, Mul, Div }` en `fn apply(op: &Op, a: i64, b: i64) -> Option<i64>`, die `None` teruggeeft bij delen door nul **en** als het resultaat niet in een `i64` past. Schrijf ook `fn parse_op(s: &str) -> Option<Op>` voor `+ - * /`.",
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
        hints: ["`parse_op`: `match s { \"+\" => Some(Op::Add), …, _ => None }`.", "`a.checked_add(b)` geeft al een `Option` terug; net als `checked_sub`, `checked_mul` en `checked_div` (die ook `None` geeft bij een deler nul)."],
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
        explainSolution: "De test gebruikt `and_then`: die voert de volgende stap alleen uit als de eerste `Some` gaf. Closures zoals `|s: &str, a, b| …` kom je tegen in les 13.",
      },
      { t: "links", items: [["Het boek, hoofdstuk 6", "https://doc.rust-lang.org/book/ch06-00-enums.html", "Enums and pattern matching (Engels)"]] },
    ],
  });
})();
