/*
 * course.js: the config of "Rust in depth" for the shared course engine (js/course/).
 * Loaded before js/course/core.js. Only the words that differ between courses are here.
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
  };
})();
