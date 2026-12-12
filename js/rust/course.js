/*
 * course.js: the config of "Rust in depth" for the shared course engine (js/course/).
 * Loaded before js/course/core.js. Only the words that differ between courses are here, in English
 * (text) and Dutch (textNl).
 */
window.Course = window.Course || {};

(function () {
  /* a Rust Playground link for code that runs there: no crates other than rand, no input, no arguments, no WebAssembly */
  const PLAYGROUND = "https://play.rust-lang.org/?version=stable&mode=debug&edition=2024&code=";
  function playground(code, b) {
    if (b.lang && b.lang !== "rust") return null;
    if (b.wasm || b.host || b.stdin || b.args || b.files) return null;
    if ((b.deps || []).some((d) => d !== "rand")) return null;
    return PLAYGROUND + encodeURIComponent(code);
  }

  Course.config = {
    id: "rust",
    title: "Rust in depth",
    titleNl: "Rust verdiept",
    highlight: (text, lang) => RS.highlight(text, lang), // js/rust/highlight.js
    playground,
    text: {
      tool: "tools/rust-record.js",
      printed: "The program printed",
      compiled: "The compiler says",
      warned: "The compiler warns",
      playground: "Open in the Playground",
      runArgs: "cargo run -- ",
      where: "In your editor",
      exercises: "Editor exercises",
      testLabel: "Test program",
      testCopy: "Copy the test program",
      testHelp: "Put your code in `src/main.rs` of a new project (`cargo new practice`), with this `main` under it, and run `cargo run`. It prints `All tests passed.` when your code does what the task asks; otherwise a failed `assert!` shows which check went wrong. *Open in the Playground* puts the starting code and the tests together on play.rust-lang.org.",
      noteNotebook: "In your editor",
      homeLead: "A complete course in Rust that follows the chapters of *The Rust Programming Language* (the book, 3rd edition, Rust 2024): from Cargo and ownership to traits, lifetimes, smart pointers, concurrency, async, macros and a small web server. Two extra lessons show how to run Rust in the browser with WebAssembly.",
      homeIntro: [
        "You should be able to program in another language: variables, functions, loops and some data structures. No Rust is needed. Each lesson explains the chapter's ideas in its own words and examples, so read the matching chapter of [the book](https://doc.rust-lang.org/book/) next to it if you like.",
        "The site runs no code. Install Rust with [rustup](https://rustup.rs) and run the examples in your editor, or open them in the [Rust Playground](https://play.rust-lang.org). Every output and compiler message on these pages was recorded with Rust 1.97 (edition 2024).",
      ],
      stepPredict: "Say what a program prints, or whether it compiles at all, before you see it: wrong guesses show what to fix in your head.",
      stepWrite: "Exercises for your editor, with a test program, hints and a model solution.",
      extraIntro: "Small programs to write in your editor, picked from the lessons that need the most practice (or the next new ones). There is no test program: decide yourself what to print or assert to show that it works.",
      projectsLead: "Bigger programs that combine several lessons. Each one is split into steps: start with `cargo new`, get the first step to compile, and let the compiler guide you from there.",
    },
    textNl: {
      printed: "Het programma printte",
      compiled: "De compiler zegt",
      warned: "De compiler waarschuwt",
      // lines of prediction options that are not output (see shownOption in js/course/widgets.js)
      optionLines: { "It does not compile": "Het compileert niet", "then it panics": "daarna volgt een panic" },
      playground: "Open in de Playground",
      where: "In je editor",
      exercises: "Editoropgaven",
      testLabel: "Testprogramma",
      testCopy: "Kopieer het testprogramma",
      testHelp: "Zet je code in `src/main.rs` van een nieuw project (`cargo new practice`), met deze `main` eronder, en draai `cargo run`. Het print `All tests passed.` als je code doet wat de opdracht vraagt; anders laat een mislukte `assert!` zien welke controle misging. *Open in de Playground* zet de begincode en de tests samen op play.rust-lang.org.",
      noteNotebook: "In je editor",
      homeLead: "Een complete cursus Rust die de hoofdstukken volgt van *The Rust Programming Language* (het boek, 3e editie, Rust 2024): van Cargo en ownership tot traits, lifetimes, smart pointers, gelijktijdigheid, async, macro's en een kleine webserver. Twee extra lessen laten zien hoe je Rust in de browser draait met WebAssembly.",
      homeIntro: [
        "Je moet in een andere taal kunnen programmeren: variabelen, functies, lussen en wat datastructuren. Rust hoef je nog niet te kennen. Elke les legt de ideeën van het hoofdstuk uit met eigen woorden en voorbeelden, dus lees als je wilt het bijbehorende hoofdstuk van [het boek](https://doc.rust-lang.org/book/) (in het Engels) ernaast.",
        "De site voert geen code uit. Installeer Rust met [rustup](https://rustup.rs) en draai de voorbeelden in je editor, of open ze in de [Rust Playground](https://play.rust-lang.org). Elke uitvoer en compilermelding op deze pagina's is opgenomen met Rust 1.97 (edition 2024). De code en de meldingen van de compiler zijn in het Engels, net als in de echte wereld; de uitleg is in het Nederlands.",
      ],
      stepPredict: "Zeg wat een programma print, of of het überhaupt compileert, voordat je het ziet: foute gokken laten zien wat je in je hoofd moet bijstellen.",
      stepWrite: "Opgaven voor je editor, met een testprogramma, hints en een uitwerking.",
      extraIntro: "Kleine programma's om in je editor te schrijven, gekozen uit de lessen die de meeste oefening nodig hebben (of de volgende nieuwe). Er is geen testprogramma: bepaal zelf wat je print of controleert met `assert!` om te laten zien dat het werkt.",
      projectsLead: "Grotere programma's die meerdere lessen combineren. Elk is opgedeeld in stappen: begin met `cargo new`, zorg dat de eerste stap compileert, en laat de compiler je vanaf daar de weg wijzen.",
    },
  };
})();
