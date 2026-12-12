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
    title: "A to-do list on the command line",
    summary: "`todo add \"buy milk\"`, `todo list`, `todo done 3`: a small tool that keeps its tasks in a file, with clear errors for every mistake.",
    needs: ["structs", "enums", "collections", "errors", "minigrep"],
    steps: [
      "Model a task as a struct (`id`, `text`, `done`) and the commands as an enum: `Add(String)`, `List`, `Done(u32)`, `Remove(u32)`.",
      "Parse `env::args()` into a `Command` with a function that returns `Result<Command, String>`; print a usage message for anything else.",
      "Store the tasks in a text file, one per line (`3|x|buy milk`). Write `load(path) -> Result<Vec<Task>, …>` and `save`; a missing file means an empty list.",
      "Make `main` small: parse, `run(command)`, and print errors to stderr with exit code 1, like minigrep.",
      "Write unit tests for parsing and for each command on a list in memory, without touching files.",
    ],
    stretch: ["Add due dates and sort `list` by date (parse `2026-03-01` yourself, or use the `chrono` crate).", "Replace your file format with JSON using `serde` and `serde_json`."],
  },
  {
    id: "wordfreq",
    title: "Text statistics",
    summary: "Read a book from Project Gutenberg and report word counts, the most common words, sentence lengths and the longest words, using iterator chains.",
    needs: ["collections", "closures", "errors", "minigrep", "generics"],
    steps: [
      "Read a file given on the command line into a `String`, with a friendly error when it can't be read.",
      "Split into words: lower case, letters only (`char::is_alphabetic`), with an iterator chain.",
      "Count words with a `HashMap<&str, usize>` that borrows from the text (why can it borrow, and what lifetime does it need?).",
      "Print the 20 most common words, skipping a list of stop words (`the`, `and`, …), sorted by count and then alphabetically.",
      "Add the average sentence length and the 5 longest words. Put each statistic in its own function with a test.",
    ],
    stretch: ["Process several files in parallel with threads and merge the counts.", "Compare two books: which words are typical for each?"],
  },
  {
    id: "kvstore",
    title: "A key-value store with a log",
    summary: "A tiny database: `set`, `get` and `delete` from a prompt, kept safe on disk as an append-only log that is replayed at start-up.",
    needs: ["collections", "errors", "modules", "testing", "generics", "smart"],
    steps: [
      "Make a library crate with a `Store` struct around a `HashMap<String, String>`, and a binary with a prompt loop that reads commands from stdin.",
      "Every change is appended to a log file as one line (`SET key value`, `DEL key`). At start-up, read the log and replay it into the map.",
      "Define your own error enum (`Io`, `Parse { line: usize }`, `KeyNotFound`) with `Display` and `From<std::io::Error>`, so `?` works everywhere.",
      "Write tests that use a temporary file name per test, and test that a store survives a \"restart\" (drop it and open it again).",
      "Add `compact`: rewrite the log with only the current values, and do it automatically when the log is much longer than the map.",
    ],
    stretch: ["Make `Store` generic over a trait `Backend` with an in-memory and a file implementation.", "Serve the store over TCP with the thread pool from lesson 21."],
  },
  {
    id: "interpreter",
    title: "An expression interpreter",
    summary: "A calculator language with variables: `let x = 2 * (3 + 4)` then `x / 7`. A tokenizer, a parser that builds a tree, and an evaluator.",
    needs: ["enums", "patterns", "errors", "smart", "testing", "collections"],
    steps: [
      "Tokenizer: turn a line into a `Vec<Token>` with an enum `Token { Number(f64), Ident(String), Plus, Minus, Star, Slash, LParen, RParen, Let, Equals }`.",
      "Define the tree: `enum Expr { Number(f64), Var(String), Binary(Box<Expr>, Op, Box<Expr>), Neg(Box<Expr>) }` (why the `Box`?).",
      "Write a recursive-descent parser with one function per precedence level (`expr`, `term`, `factor`), returning `Result<Expr, ParseError>`.",
      "Evaluate with a `match` over the tree and a `HashMap` of variables; report division by zero and unknown variables as errors, never panics.",
      "Write a REPL loop, and tests for precedence (`1 + 2 * 3` is 7), parentheses, and every error.",
    ],
    stretch: ["Add functions: `fn square(x) = x * x`.", "Compile the interpreter to WebAssembly and make a calculator web page with wasm-bindgen."],
  },
  {
    id: "chat",
    title: "A chat server with threads",
    summary: "Several clients connect with `nc localhost 9000`, choose a name, and see each other's messages: threads, channels and shared state together.",
    needs: ["concurrency", "webserver", "errors", "collections", "closures"],
    steps: [
      "Accept TCP connections in a loop; give each client a thread that reads lines from it.",
      "Send every received line into one `mpsc` channel to a *broadcaster* thread, together with the sender's name.",
      "Keep the clients in an `Arc<Mutex<HashMap<u32, TcpStream>>>` (use `try_clone` on the stream); the broadcaster writes each message to all others.",
      "Handle disconnects: remove the client from the map and announce it. A client that can't be written to must not crash the server.",
      "Add commands: `/name NEW`, `/list`, `/quit`.",
    ],
    stretch: ["Rewrite the server with async (Tokio) and compare the code.", "Add rooms: `/join ROOM` and messages only go to the same room."],
  },
  {
    id: "linkcheck",
    title: "An async link checker",
    summary: "Give it a web page; it fetches the page, finds all links, checks them concurrently (a few at a time), and reports the broken ones.",
    needs: ["async", "errors", "collections", "closures", "oop"],
    steps: [
      "Fetch a page with `trpl::get(url).await` and get its text; find the links with `trpl::Html::parse` and `select_first`, or a simple search for `href=\"`.",
      "Turn relative links into full URLs, and remove duplicates with a `HashSet`.",
      "Check the links concurrently with `join_all`, but at most 5 at a time (process them in chunks, or use a channel as a queue for 5 worker tasks).",
      "Give each check a timeout with `select` and `sleep`, and collect the results as `Result<u16, CheckError>`.",
      "Print a report sorted by status, and an exit code that says whether every link was fine.",
    ],
    stretch: ["Follow links within the same site, up to a depth of 2, without visiting a page twice.", "Switch from `trpl` to `reqwest` and `tokio` directly, as real projects do."],
  },
  {
    id: "life",
    title: "Game of Life in the browser",
    summary: "The rustwasm classic: a Rust universe in WebAssembly memory, drawn on a `<canvas>` by JavaScript at 60 frames a second.",
    needs: ["wasm", "wasmbindgen", "structs", "closures", "testing"],
    steps: [
      "Write the rules as pure Rust functions with `cargo test` tests (the practice exercise of lesson 23 is a start).",
      "Wrap them in a `#[wasm_bindgen] struct Universe` with `new`, `tick`, `width`, `height` and `cells_ptr`, and build with `wasm-pack build --target web`.",
      "In `index.html`, draw the cells on a `<canvas>` from a `Uint8Array` view of `memory.buffer`, and loop with `requestAnimationFrame`.",
      "Add a pause button and toggle cells with mouse clicks (`#[wasm_bindgen] fn toggle(&mut self, row, col)`).",
      "Measure: how many ticks per second for 256 × 256 cells? Try storing one bit per cell, or only redrawing changed cells.",
    ],
    stretch: ["Draw from Rust with `web-sys` and `CanvasRenderingContext2d` instead of JavaScript.", "Add patterns (glider, gun) that can be placed from a menu."],
  },
  {
    id: "imagefilter",
    title: "Image filters in WebAssembly",
    summary: "Open a photo in the page and apply grayscale, blur, invert or edge detection in Rust, on the pixels of a canvas, much faster than plain JavaScript.",
    needs: ["wasm", "wasmbindgen", "closures", "generics", "advanced"],
    steps: [
      "Load an image file with `<input type=file>`, draw it on a canvas and get its pixels with `getImageData` (an RGBA `Uint8ClampedArray`).",
      "Export `#[wasm_bindgen] pub fn grayscale(pixels: &mut [u8])` and call it with the pixel data; put the result back with `putImageData`.",
      "Add `invert`, `brightness(amount)`, and a box blur that needs a copy of the input.",
      "Define a trait `Filter` and implement it for each filter, so the page can apply a list of them in order.",
      "Time each filter in Rust and in a JavaScript version on a large photo. When is the copy across the boundary more expensive than the filter?",
    ],
    stretch: ["Run the filters in a Web Worker so the page never freezes.", "Add a Sobel edge filter and a sepia tone."],
  },
];
