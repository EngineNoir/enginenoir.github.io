/* Dutch version of ../projects.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/*
 * projects.js: project ideas for "Rust in depth". The projects page and the feedback page show
 * them; "needs" lists the lessons a project uses, so the feedback page can suggest projects whose
 * lessons are going well.
 *
 *   Course.projects = [{ id, title, summary, needs: [lesson ids], steps: [...], stretch: [...] }]
 */
window.Course = window.Course || {};

Course.projects = [
  {
    id: "todo",
    title: "Een takenlijst op de commandoregel",
    summary: "`todo add \"buy milk\"`, `todo list`, `todo done 3`: een klein programma dat zijn taken in een bestand bewaart, met duidelijke fouten bij elke vergissing.",
    needs: ["structs", "enums", "collections", "errors", "minigrep"],
    steps: [
      "Modelleer een taak als struct (`id`, `text`, `done`) en de commando's als enum: `Add(String)`, `List`, `Done(u32)`, `Remove(u32)`.",
      "Parse `env::args()` tot een `Command` met een functie die `Result<Command, String>` teruggeeft; print een gebruiksmelding voor al het andere.",
      "Bewaar de taken in een tekstbestand, één per regel (`3|x|buy milk`). Schrijf `load(path) -> Result<Vec<Task>, …>` en `save`; een ontbrekend bestand betekent een lege lijst.",
      "Houd `main` klein: parsen, `run(command)`, en fouten naar stderr printen met exitcode 1, zoals minigrep.",
      "Schrijf unit tests voor het parsen en voor elk commando op een lijst in het geheugen, zonder bestanden aan te raken.",
    ],
    stretch: ["Voeg deadlines toe en sorteer `list` op datum (parse `2026-03-01` zelf, of gebruik de crate `chrono`).", "Vervang je bestandsformaat door JSON met `serde` en `serde_json`."],
  },
  {
    id: "wordfreq",
    title: "Tekststatistieken",
    summary: "Lees een boek van Project Gutenberg en rapporteer het aantal woorden, de meest voorkomende woorden, zinslengtes en de langste woorden, met ketens van iterators.",
    needs: ["collections", "closures", "errors", "minigrep", "generics"],
    steps: [
      "Lees een bestand dat op de commandoregel is opgegeven in een `String`, met een vriendelijke fout als het niet kan worden gelezen.",
      "Splits in woorden: kleine letters, alleen letters (`char::is_alphabetic`), met een keten van iterators.",
      "Tel woorden met een `HashMap<&str, usize>` die leent van de tekst (waarom kan hij lenen, en welke lifetime heeft hij nodig?).",
      "Print de 20 meest voorkomende woorden, zonder een lijst stopwoorden (`the`, `and`, …), gesorteerd op aantal en daarna alfabetisch.",
      "Voeg de gemiddelde zinslengte en de 5 langste woorden toe. Zet elke statistiek in een eigen functie met een test.",
    ],
    stretch: ["Verwerk meerdere bestanden parallel met threads en voeg de tellingen samen.", "Vergelijk twee boeken: welke woorden zijn typisch voor elk?"],
  },
  {
    id: "kvstore",
    title: "Een key-value-store met een log",
    summary: "Een piepkleine database: `set`, `get` en `delete` vanaf een prompt, veilig op schijf bewaard als een log waaraan alleen wordt toegevoegd, en die bij het opstarten opnieuw wordt afgespeeld.",
    needs: ["collections", "errors", "modules", "testing", "generics", "smart"],
    steps: [
      "Maak een library-crate met een struct `Store` rond een `HashMap<String, String>`, en een binary met een promptloop die commando's van stdin leest.",
      "Elke verandering wordt als één regel aan een logbestand toegevoegd (`SET key value`, `DEL key`). Lees bij het opstarten de log en speel hem af in de map.",
      "Definieer je eigen error-enum (`Io`, `Parse { line: usize }`, `KeyNotFound`) met `Display` en `From<std::io::Error>`, zodat `?` overal werkt.",
      "Schrijf tests die per test een eigen tijdelijke bestandsnaam gebruiken, en test dat een store een \"herstart\" overleeft (ruim hem op en open hem opnieuw).",
      "Voeg `compact` toe: herschrijf de log met alleen de huidige waarden, en doe dat automatisch als de log veel langer is dan de map.",
    ],
    stretch: ["Maak `Store` generiek over een trait `Backend`, met een implementatie in het geheugen en een met een bestand.", "Bied de store aan via TCP met de threadpool uit les 21."],
  },
  {
    id: "interpreter",
    title: "Een interpreter voor expressies",
    summary: "Een rekenmachinetaal met variabelen: `let x = 2 * (3 + 4)` en dan `x / 7`. Een tokenizer, een parser die een boom bouwt, en een evaluator.",
    needs: ["enums", "patterns", "errors", "smart", "testing", "collections"],
    steps: [
      "Tokenizer: maak van een regel een `Vec<Token>` met een enum `Token { Number(f64), Ident(String), Plus, Minus, Star, Slash, LParen, RParen, Let, Equals }`.",
      "Definieer de boom: `enum Expr { Number(f64), Var(String), Binary(Box<Expr>, Op, Box<Expr>), Neg(Box<Expr>) }` (waarom de `Box`?).",
      "Schrijf een recursive-descent-parser met één functie per prioriteitsniveau (`expr`, `term`, `factor`), die `Result<Expr, ParseError>` teruggeeft.",
      "Evalueer met een `match` over de boom en een `HashMap` met variabelen; meld delen door nul en onbekende variabelen als fouten, nooit als panics.",
      "Schrijf een REPL-loop, en tests voor prioriteit (`1 + 2 * 3` is 7), haakjes, en elke fout.",
    ],
    stretch: ["Voeg functies toe: `fn square(x) = x * x`.", "Compileer de interpreter naar WebAssembly en maak een rekenmachine-webpagina met wasm-bindgen."],
  },
  {
    id: "chat",
    title: "Een chatserver met threads",
    summary: "Meerdere clients verbinden met `nc localhost 9000`, kiezen een naam en zien elkaars berichten: threads, channels en gedeelde toestand samen.",
    needs: ["concurrency", "webserver", "errors", "collections", "closures"],
    steps: [
      "Accepteer TCP-verbindingen in een loop; geef elke client een thread die regels van hem leest.",
      "Stuur elke ontvangen regel via één `mpsc`-channel naar een *broadcaster*-thread, samen met de naam van de afzender.",
      "Bewaar de clients in een `Arc<Mutex<HashMap<u32, TcpStream>>>` (gebruik `try_clone` op de stream); de broadcaster schrijft elk bericht naar alle anderen.",
      "Handel verbroken verbindingen af: haal de client uit de map en meld het. Een client waarnaar niet kan worden geschreven, mag de server niet laten crashen.",
      "Voeg commando's toe: `/name NEW`, `/list`, `/quit`.",
    ],
    stretch: ["Herschrijf de server met async (Tokio) en vergelijk de code.", "Voeg kamers toe: `/join ROOM`, en berichten gaan alleen naar dezelfde kamer."],
  },
  {
    id: "linkcheck",
    title: "Een async linkchecker",
    summary: "Geef hem een webpagina; hij haalt de pagina op, vindt alle links, controleert ze tegelijk (een paar tegelijk) en meldt de kapotte.",
    needs: ["async", "errors", "collections", "closures", "oop"],
    steps: [
      "Haal een pagina op met `trpl::get(url).await` en neem de tekst; vind de links met `trpl::Html::parse` en `select_first`, of zoek eenvoudig naar `href=\"`.",
      "Maak van relatieve links volledige URL's, en verwijder dubbele met een `HashSet`.",
      "Controleer de links tegelijk met `join_all`, maar hoogstens 5 tegelijk (verwerk ze in stukken, of gebruik een channel als queue voor 5 worker-tasks).",
      "Geef elke controle een timeout met `select` en `sleep`, en verzamel de resultaten als `Result<u16, CheckError>`.",
      "Print een rapport, gesorteerd op status, en een exitcode die zegt of elke link in orde was.",
    ],
    stretch: ["Volg links binnen dezelfde site, tot een diepte van 2, zonder een pagina twee keer te bezoeken.", "Stap over van `trpl` naar `reqwest` en `tokio` direct, zoals echte projecten doen."],
  },
  {
    id: "life",
    title: "Game of Life in de browser",
    summary: "De rustwasm-klassieker: een Rust-universum in WebAssembly-geheugen, met 60 beelden per seconde door JavaScript getekend op een `<canvas>`.",
    needs: ["wasm", "wasmbindgen", "structs", "closures", "testing"],
    steps: [
      "Schrijf de regels als pure Rust-functies met `cargo test`-tests (de oefening van les 23 is een begin).",
      "Verpak ze in een `#[wasm_bindgen] struct Universe` met `new`, `tick`, `width`, `height` en `cells_ptr`, en bouw met `wasm-pack build --target web`.",
      "Teken in `index.html` de cellen op een `<canvas>` vanuit een `Uint8Array`-view van `memory.buffer`, en loop met `requestAnimationFrame`.",
      "Voeg een pauzeknop toe en zet cellen aan of uit met muisklikken (`#[wasm_bindgen] fn toggle(&mut self, row, col)`).",
      "Meet: hoeveel ticks per seconde haal je voor 256 × 256 cellen? Probeer één bit per cel op te slaan, of alleen veranderde cellen opnieuw te tekenen.",
    ],
    stretch: ["Teken vanuit Rust met `web-sys` en `CanvasRenderingContext2d` in plaats van JavaScript.", "Voeg patronen toe (glider, gun) die je vanuit een menu kunt plaatsen."],
  },
  {
    id: "imagefilter",
    title: "Beeldfilters in WebAssembly",
    summary: "Open een foto in de pagina en pas in Rust grijstinten, vervaging, inverteren of randdetectie toe op de pixels van een canvas, veel sneller dan gewoon JavaScript.",
    needs: ["wasm", "wasmbindgen", "closures", "generics", "advanced"],
    steps: [
      "Laad een afbeeldingsbestand met `<input type=file>`, teken het op een canvas en haal de pixels op met `getImageData` (een RGBA-`Uint8ClampedArray`).",
      "Exporteer `#[wasm_bindgen] pub fn grayscale(pixels: &mut [u8])` en roep hem aan met de pixeldata; zet het resultaat terug met `putImageData`.",
      "Voeg `invert`, `brightness(amount)` en een box blur toe, die een kopie van de invoer nodig heeft.",
      "Definieer een trait `Filter` en implementeer hem voor elk filter, zodat de pagina een lijst filters op volgorde kan toepassen.",
      "Meet de tijd van elk filter in Rust en in een JavaScript-versie op een grote foto. Wanneer is het kopiëren over de grens duurder dan het filter?",
    ],
    stretch: ["Draai de filters in een Web Worker, zodat de pagina nooit bevriest.", "Voeg een Sobel-randfilter en een sepiatint toe."],
  },
];
