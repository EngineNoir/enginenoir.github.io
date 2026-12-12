/* Dutch version of ../parts.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/*
 * parts.js: the parts of "Rust in depth" (groups of lessons on the home page and in the menu), and
 * the misconception tags.
 *
 * A wrong answer to a question with a tag counts for that tag; the feedback page lists the tags that
 * came up most, with a short explanation and a link to the section that explains it.
 *   Course.tags[tag] = { title, text, href: "#/lesson/<lesson>/<section>" }
 * tools/rust-record.js checks that every tag used exists and that every link goes to a real section.
 */
window.Course = window.Course || {};

Course.parts = [
  { id: "basics", title: "Eerste stappen", text: "Hoofdstuk 1–3 van het boek: gereedschap, een eerste programma, en de basis die elke taal heeft, op de Rust-manier." },
  { id: "ownership", title: "Ownership en data", text: "Hoofdstuk 4–6: het ownership-systeem dat Rust veilig maakt zonder garbage collector, en je eigen types." },
  { id: "organise", title: "Code ordenen en fouten afhandelen", text: "Hoofdstuk 7–9: modules, de standaardcollecties, en fouten als waarden." },
  { id: "abstraction", title: "Abstractie, tests en een eerste echt programma", text: "Hoofdstuk 10–12: generics, traits en lifetimes, geautomatiseerde tests, en een commandoregelprogramma." },
  { id: "functional", title: "Functionele features en smart pointers", text: "Hoofdstuk 13–15: closures en iterators, Cargo voorbij de basis, en Box, Rc en RefCell." },
  { id: "concurrent", title: "Concurrency, async en objecten", text: "Hoofdstuk 16–18: threads, async/await en trait objects." },
  { id: "advanced", title: "Patronen, geavanceerde features en een webserver", text: "Hoofdstuk 19–21: alles over patronen, unsafe en andere geavanceerde features, en het slotproject van het boek." },
  { id: "wasm", title: "Rust voor WebAssembly", text: "Voorbij het boek: draai je Rust in de browser, eerst met de hand, daarna met wasm-bindgen en wasm-pack." },
];

Course.tags = {
  format: { title: "`{}` en `{:?}`", text: "`{}` toont een waarde voor mensen (`Display`); `{:?}` toont hem voor programmeurs (`Debug`), met aanhalingstekens om strings. Een breedte na de `:` vult de waarde aan.", href: "#/lesson/start/hello" },
  macro: { title: "Macro's eindigen op `!`", text: "`println!`, `vec!` en `format!` zijn macro's: ze worden tijdens het compileren uitgeschreven tot code, kunnen elk aantal argumenten krijgen, en hebben de `!` nodig als je ze aanroept.", href: "#/lesson/advanced/macros" },
  "mut-borrow": { title: "Veranderen vraagt twee keer `mut`", text: "Om een waarde via een referentie te veranderen, moet de variabele `let mut` zijn **en** de referentie `&mut`. Een methode die zijn struct verandert, neemt `&mut self`.", href: "#/lesson/ownership/references" },
  "result-unwrap": { title: "`expect` en `unwrap` gaan in paniek bij fouten", text: "Ze geven de waarde in `Ok`/`Some`, maar stoppen het programma bij `Err`/`None`. Gebruik `match`, `if let` of `?` als de fout echt kan voorkomen.", href: "#/lesson/guessing/compare" },
  "loop-flow": { title: "`continue` en `break`", text: "`continue` slaat de rest van deze ronde over en begint de volgende; `break` verlaat de loop (en kan een waarde teruggeven uit `loop`).", href: "#/lesson/guessing/loop" },
  "types-strict": { title: "Geen automatische omzettingen", text: "Rust zet nooit uit zichzelf types om: geen tekst naar getal, geen `i32` naar `f64`, en beide takken van een `if` moeten hetzelfde type hebben. Zet expliciet om met `parse`, `as` of `from`.", href: "#/lesson/guessing/compare" },
  shadow: { title: "Shadowing maakt een nieuwe variabele", text: "Een tweede `let` met dezelfde naam verbergt de eerste (tot het einde van het blok waarin hij staat); hij kan zelfs een ander type hebben. Het is niet hetzelfde als een `mut`-variabele veranderen.", href: "#/lesson/concepts/variables" },
  overflow: { title: "Integer overflow", text: "Elk integertype heeft een vast bereik. In een debug-build geeft eroverheen gaan een panic; in een release-build loopt hij rond. Zeg wat je wilt met `checked_*`, `wrapping_*` of `saturating_*`.", href: "#/lesson/concepts/types" },
  bounds: { title: "Indexen worden gecontroleerd", text: "`v[i]` geeft een panic als `i` niet kleiner is dan de lengte; indexen beginnen bij 0. `v.get(i)` geeft in plaats daarvan een `Option`.", href: "#/lesson/collections/vec" },
  expr: { title: "Expressies en puntkomma's", text: "De waarde van een blok is zijn laatste expressie **zonder** `;`. Met de `;` erbij wordt het een statement, en de waarde van het blok wordt `()`.", href: "#/lesson/concepts/functions" },
  "range-end": { title: "`a..b` stopt vóór `b`", text: "`1..5` is 1, 2, 3, 4. Schrijf `1..=5` om het einde mee te nemen.", href: "#/lesson/concepts/control" },
  move: { title: "Moves", text: "Een niet-`Copy`-waarde (een `String`, een `Vec`, een struct die er een bevat) toekennen of doorgeven verplaatst (*moves*) hem: de oude variabele kun je daarna niet meer gebruiken. Leen met `&`, `clone()` hem, of geef hem terug.", href: "#/lesson/ownership/rules" },
  copy: { title: "`Copy`-types worden gekopieerd", text: "Getallen, `bool`, `char`, en tuples en arrays daarvan worden bij toekenning gekopieerd, dus de oude variabele blijft bruikbaar. Types die heap-geheugen bezitten worden in plaats daarvan verplaatst.", href: "#/lesson/ownership/rules" },
  "borrow-rules": { title: "Eén `&mut` of veel `&`", text: "Zolang een gedeelde referentie nog wordt gebruikt, kun je de waarde niet veranderen of mutable lenen, en er is hoogstens één mutable referentie tegelijk. Een lening duurt tot het laatste gebruik.", href: "#/lesson/ownership/references" },
  "str-bytes": { title: "Strings zijn UTF-8-bytes", text: "`len()` telt bytes, slices gebruiken byteposities die tussen tekens moeten vallen, en een `String` kun je niet indexeren met `s[0]`. Gebruik `chars()`, `char_indices()` of `bytes()`.", href: "#/lesson/collections/strings" },
  dangling: { title: "Geen referenties naar opgeruimde waarden", text: "Een functie kan geen referentie teruggeven naar haar eigen lokale variabele: die waarde wordt opgeruimd als de functie eindigt. Geef in plaats daarvan de waarde zelf (met ownership) terug.", href: "#/lesson/ownership/references" },
  option: { title: "`Option` is niet de waarde", text: "Een `Option<T>` is `Some(value)` of `None`, en je moet de waarde eruit halen (met `match`, `if let`, `unwrap_or`, `?`) voordat je hem als `T` kunt gebruiken.", href: "#/lesson/enums/option" },
  "match-order": { title: "Armen worden op volgorde geprobeerd", text: "`match` voert de eerste arm uit waarvan het patroon (en de guard) past, van boven naar beneden. Zet specifieke gevallen vóór algemene.", href: "#/lesson/enums/match" },
  "match-exhaustive": { title: "`match` moet alles dekken", text: "Elke mogelijke waarde heeft een arm nodig. Guards tellen voor deze controle niet mee, dus eindig met een gewone `_` (of de ontbrekende patronen).", href: "#/lesson/enums/match" },
  privacy: { title: "Standaard privé", text: "Functies, structs, velden en modules zijn privé voor hun module, tenzij ze `pub` zijn. Een publieke module maakt zijn inhoud niet publiek, en een publieke struct kan nog privévelden hebben.", href: "#/lesson/modules/privacy" },
  "hash-order": { title: "`HashMap` heeft geen volgorde", text: "De volgorde van een `HashMap` verandert tussen runs. Sorteer de items, of gebruik een `BTreeMap`, als de volgorde ertoe doet.", href: "#/lesson/collections/hashmap" },
  question: { title: "De operator `?`", text: "`?` geeft de waarde van een `Ok`/`Some`, of geeft de `Err`/`None` meteen terug uit de huidige functie. Het werkt alleen in functies die `Result` of `Option` teruggeven, en mengt die twee niet.", href: "#/lesson/errors/question" },
  "panic-vs-result": { title: "Panic of `Result`?", text: "Gebruik een panic voor bugs (iets waarvan je code beloofde dat het niet kan gebeuren). Geef een `Result` terug voor dingen die bij normaal gebruik mis kunnen gaan, zoals foute invoer of een ontbrekend bestand, en laat de aanroeper beslissen.", href: "#/lesson/errors/result" },
  "generic-same": { title: "Eén typeparameter is één type", text: "In `Point<T> { x: T, y: T }` hebben beide velden hetzelfde type. Gebruik twee parameters (`Point<T, U>`) om verschillende toe te staan.", href: "#/lesson/generics/generics" },
  "trait-bound": { title: "Generics kennen alleen hun bounds", text: "Binnen een generieke functie kun je alleen gebruiken wat de trait bounds beloven: printen vraagt `T: Display`, vergelijken `T: PartialOrd`.", href: "#/lesson/generics/traits" },
  lifetime: { title: "Lifetimes beschrijven, ze verlengen niets", text: "Een teruggegeven referentie mag niet langer leven dan de waarde waarvan hij leent. Een lifetime-annotatie vertelt de compiler welke invoer dat is; ze laat nooit iets langer leven.", href: "#/lesson/generics/lifetimes" },
  "assert-kinds": { title: "Welke assert wat controleert", text: "`assert!(cond)` vraagt `true`, `assert_eq!(a, b)` gelijke waarden, `assert_ne!(a, b)` verschillende waarden; `#[should_panic(expected = …)]` vraagt een panic met die melding.", href: "#/lesson/testing/anatomy" },
  "str-search": { title: "`contains` en de lege string", text: "`contains` zoekt naar precies die reeks tekens, en elke string bevat de lege string.", href: "#/lesson/minigrep/search" },
  "closure-capture": { title: "Hoe closures vangen", text: "Een closure leent, leent mutable, of neemt ownership van wat hij gebruikt, afhankelijk van zijn body; `move` dwingt ownership af. Een gevangen waarde veranderen maakt hem `FnMut`; een gevangen waarde eruit verplaatsen maakt hem `FnOnce`.", href: "#/lesson/closures/closures" },
  "iter-lazy": { title: "Iterators zijn lui", text: "`map`, `filter` en andere adapters doen niets tot een consumer (`collect`, `sum`, een `for`-loop) de items erdoor trekt, één voor één.", href: "#/lesson/closures/iterators" },
  "drop-order": { title: "Wanneer waarden worden opgeruimd", text: "Waarden worden opgeruimd (*dropped*) aan het einde van hun scope, in omgekeerde volgorde van aanmaken. `let _ = value;` ruimt meteen op; `let _name = value;` houdt hem tot het einde van de scope.", href: "#/lesson/smart/deref" },
  "rc-refcell": { title: "`Rc` deelt, `RefCell` verandert", text: "`Rc<T>` geeft meerdere eigenaren, maar alleen leestoegang; verpak de waarde in een `RefCell` om hem te veranderen. Gebruik voor threads `Arc` en `Mutex`.", href: "#/lesson/smart/rc" },
  "refcell-panic": { title: "`RefCell` controleert leningen tijdens het draaien", text: "De leenregels gelden nog steeds voor een `RefCell`, maar ze breken geeft een panic tijdens het draaien in plaats van een compileerfout.", href: "#/lesson/smart/refcell" },
  "thread-move": { title: "Threads bezitten hun data", text: "Een gestarte thread kan langer leven dan de functie die hem startte, dus zijn closure moet bezitten wat hij gebruikt (`move`). Deel data tussen threads met `Arc`, en geef elke thread zijn eigen kloon.", href: "#/lesson/concurrency/threads" },
  "mutex-guard": { title: "De lock duurt zo lang als de guard", text: "`lock()` geeft een guard terug; de mutex blijft op slot tot die guard wordt opgeruimd. Houd hem kort, anders wachten andere threads (en dezelfde).", href: "#/lesson/concurrency/mutex" },
  "async-lazy": { title: "Futures doen niets tot je ze await", text: "Een `async fn` aanroepen maakt alleen een future. Die draait als je hem await (of aan een runtime geeft), en taken wisselen alleen bij `.await`-punten.", href: "#/lesson/async/futures" },
  "dyn-trait": { title: "Generics of trait objects", text: "Een generieke `T` is één concreet type per gebruik; `Box<dyn Trait>` kan voor elke waarde een ander type bevatten, via een vtable. Een trait object staat altijd achter een pointer.", href: "#/lesson/oop/trait-objects" },
  "pattern-move": { title: "`_` tegenover `_name`", text: "`_` matcht zonder te binden, dus er wordt niets verplaatst; `_name` is een gewone variabele en neemt de waarde over (move).", href: "#/lesson/patterns/syntax" },
  "pattern-refutable": { title: "Refutable en irrefutable", text: "`let`, `for` en parameters hebben patronen nodig die altijd passen; `if let`, `while let` en `let … else` zijn voor patronen die kunnen mislukken.", href: "#/lesson/patterns/places" },
  unsafe: { title: "Wat `unsafe` toestaat", text: "Maar vijf extra bewerkingen (raw pointers derefereren, unsafe aanroepen, mutable statics, unsafe traits, unions). De borrow checker en alle andere controles blijven aan.", href: "#/lesson/advanced/unsafe" },
  "wasm-types": { title: "Alleen getallen gaan naar Wasm", text: "Kale Wasm-functies nemen en geven `i32`, `i64`, `f32` en `f64`. JavaScript-getallen worden omgezet (en afgekapt tot integers), `i64` wordt een BigInt, en wasm-bindgen zet strings, arrays en `Option` voor je om.", href: "#/lesson/wasm/first" },
  "wasm-memory": { title: "Wasm-geheugen en JavaScript-views", text: "Data wordt gedeeld via het lineaire geheugen van de module. Een typed-array-view is alleen geldig tot het geheugen groeit, en Rust-objecten in dat geheugen moeten expliciet worden vrijgegeven.", href: "#/lesson/wasm/memory" },
};
