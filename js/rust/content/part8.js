/*
 * part8.js: lessons 22–23 of "Rust in depth", beyond the book: Rust for WebAssembly. First by hand
 * (extern "C" functions, linear memory, loading a module from JavaScript), then with wasm-bindgen
 * and wasm-pack. The block format is described at the top of part1.js.
 *
 * WebAssembly examples have wasm: "raw" or "bindgen" and host: the JavaScript of the page.
 * tools/rust-record.js compiles the Rust code for wasm32-unknown-unknown and runs the JavaScript in
 * Node.js, where fetch() reads the files next to it, so the host code is exactly what a page would run
 * (as a module: <script type="module">).
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = (strings, ...values) => String.raw(strings, ...values).replace(/\\`/g, "`"); // \` writes a backtick

  /* ================================================================ 22. WebAssembly by hand */
  Course.lessons.push({
    id: "wasm",
    part: "wasm",
    book: "extra",
    title: "Rust for WebAssembly: the raw way",
    summary: "Compile Rust to a `.wasm` module, call it from JavaScript, call JavaScript from Rust, and pass strings through linear memory.",
    intro: "**WebAssembly** (Wasm) is a compact binary format that browsers (and servers) run at nearly native speed, in the same sandbox as JavaScript [@haas2017]. Rust is one of the best languages to write it in: no garbage collector to ship, small output, and the same safety. This lesson does everything by hand, so you see what tools like wasm-bindgen (next lesson) do for you.",
    goals: [
      "describe what a Wasm module is: functions, linear memory, imports and exports, four number types",
      "build a `cdylib` for `wasm32-unknown-unknown` and export functions with `#[unsafe(no_mangle)] pub extern \"C\"`",
      "load a module in a web page with `WebAssembly.instantiateStreaming`",
      "import JavaScript functions into Rust",
      "pass strings and arrays through linear memory with pointers and lengths",
      "know what happens on a panic and how to make the module small",
    ],
    ideas: [
      "Export `is_prime(n: u32) -> u32` and draw a 100 × 100 grid in a `<canvas>` from JavaScript, with the primes in another colour.",
      "Write a module that sorts a `Float64Array` in place: JavaScript copies the numbers into Wasm memory, Rust sorts them, JavaScript reads them back. Time it against `Array.prototype.sort` for a million numbers.",
      "Export `mandelbrot(width, height, ptr)` that fills an RGBA buffer, and show it with `ctx.putImageData(new ImageData(view, width, height), 0, 0)`.",
    ],
    blocks: [
      { t: "h", id: "what", text: "What WebAssembly is" },
      { t: "list", items: [
        "A **module** is a `.wasm` file with functions in a low-level instruction set for a *stack machine* [@wasmspec]. The browser compiles it to machine code when it loads.",
        "Wasm knows only **numbers**: `i32`, `i64`, `f32` and `f64` (plus vector and reference types) [@wasmspec]. Strings, structs and arrays don't exist at the boundary.",
        "A module has one **linear memory**: a big, growable array of bytes [@wasmspec]. Rust's stack and heap live in it. JavaScript can read and write it as an `ArrayBuffer`.",
        "A module **exports** functions (and its memory) and **imports** functions that the host (JavaScript) provides [@wasmspec]. It can do nothing else: no files, no network, no DOM, unless the host hands in a function for it.",
      ] },
      { t: "note", kind: "deeper", text: "Rust has several Wasm targets [@rustcplatforms]. `wasm32-unknown-unknown` assumes nothing about the host: that's the one for browsers. `wasm32-wasip1` and `wasm32-wasip2` target **WASI**, a standard system interface for running Wasm outside the browser (with runtimes like Wasmtime), where `println!` and files work." },

      { t: "h", id: "first", text: "A first module" },
      { t: "code", id: "ex-setup", title: "Set up the project", lang: "shell", run: false, code: C`$ rustup target add wasm32-unknown-unknown
$ cargo new --lib add
$ cd add
# Cargo.toml:  [lib]  crate-type = ["cdylib"]
$ cargo build --target wasm32-unknown-unknown --release
$ ls target/wasm32-unknown-unknown/release/*.wasm
target/wasm32-unknown-unknown/release/add.wasm` },
      { t: "p", text: "`crate-type = [\"cdylib\"]` makes a *C-compatible dynamic library*: for the Wasm target, that is a `.wasm` module whose exports are your `extern \"C\"` functions. Exported functions need two things: `extern \"C\"` (use the standard C calling convention, which maps to plain Wasm numbers) and `#[unsafe(no_mangle)]` (keep the name `add` instead of a mangled one; edition 2024 asks you to mark it `unsafe` because two functions with the same unmangled name would clash)." },
      { t: "code", id: "ex-add", title: "src/lib.rs, and the JavaScript that loads it", wasm: "raw", code: C`#[unsafe(no_mangle)]
pub extern "C" fn add(a: i32, b: i32) -> i32 {
    a + b
}

#[unsafe(no_mangle)]
pub extern "C" fn fib(n: u32) -> u64 {
    let (mut a, mut b) = (0u64, 1u64);
    for _ in 0..n {
        (a, b) = (b, a + b);
    }
    a
}`, host: C`const { instance } = await WebAssembly.instantiateStreaming(fetch("add.wasm"));
const { add, fib } = instance.exports;
console.log(add(2, 3));
console.log(fib(90));
console.log(typeof fib(90));`, after: "`instantiateStreaming` compiles the module while it downloads and creates an *instance*; its `exports` holds the functions. An `i32` becomes a JavaScript number, but a Rust `u64` becomes an `i64` in Wasm, and JavaScript gets a **BigInt** (printed with an `n`), because a normal JavaScript number can't hold every 64-bit integer exactly. (The outputs of the WebAssembly examples were recorded with Node.js, which runs the same JavaScript; a browser console shows the same values, sometimes formatted a little differently.)" },
      { t: "note", kind: "warn", title: "Serve it over HTTP", text: "Browsers won't load a `.wasm` file from a `file://` page, and `instantiateStreaming` needs the server to send it with the type `application/wasm` [@mdnwasm]. Use any local web server, for example `python3 -m http.server` in the folder with your `index.html`, and open `http://localhost:8000`. The script must be a module (`<script type=\"module\">`) to use `await` at the top level." },
      {
        t: "predict",
        id: "pr-wrap",
        wasm: "raw",
        code: C`#[unsafe(no_mangle)]
pub extern "C" fn add(a: i32, b: i32) -> i32 {
    a + b
}`,
        host: C`const { instance } = await WebAssembly.instantiateStreaming(fetch("add.wasm"));
const { add } = instance.exports;
console.log(add(2.9, 1));
console.log(add(2_000_000_000, 2_000_000_000));`,
        options: ["3.9\n4000000000", "3\n-294967296", "3\n4000000000", "4\n-294967296"],
        explain: "JavaScript numbers are converted to `i32` on the way in: 2.9 is cut to 2, so the first result is 3. The module was built in release mode, where Rust has no overflow checks: 4,000,000,000 doesn't fit in an `i32` and wraps to −294,967,296. (A debug build would panic instead. Use `checked_add` or `i64` if it matters.)",
        tag: "wasm-types",
      },

      { t: "h", id: "imports", text: "Calling JavaScript from Rust" },
      { t: "code", id: "ex-imports", title: "Imports", wasm: "raw", code: C`#[link(wasm_import_module = "env")]
unsafe extern "C" {
    fn log_number(n: i32);
    fn now() -> f64;
}

#[unsafe(no_mangle)]
pub extern "C" fn count_to(n: i32) -> i32 {
    let mut sum = 0;
    for i in 1..=n {
        unsafe { log_number(i) };
        sum += i;
    }
    sum
}

#[unsafe(no_mangle)]
pub extern "C" fn time_is_positive() -> i32 {
    (unsafe { now() } > 0.0) as i32
}`, host: C`const imports = {
  env: {
    log_number: (n) => console.log("Rust says", n),
    now: () => performance.now(),
  },
};
const { instance } = await WebAssembly.instantiateStreaming(fetch("imports.wasm"), imports);
console.log("sum:", instance.exports.count_to(3));
console.log("time:", instance.exports.time_is_positive());`, after: "An `extern \"C\"` block declares functions the module **imports**. `#[link(wasm_import_module = \"env\")]` says which import module they come from (without it, the linker looks for them in other Rust code and fails with *undefined symbol*), so JavaScript passes an object `{ env: { … } }` when it creates the instance. Calls to them are `unsafe`, because the compiler can't check what JavaScript does. Every browser feature (the console, the DOM, `fetch`, timers) reaches Wasm this way." },
      {
        t: "quiz",
        id: "q-wasm-basics",
        questions: [
          { q: "Which of these can a raw `extern \"C\"` export take as a parameter directly?", options: ["`String`", "`&str`", "`f64`", "`Vec<u8>`"], answer: 2, explain: "Only the Wasm number types (`i32`, `i64`, `f32`, `f64`) cross the boundary. Text and arrays go through linear memory as a pointer and a length.", tag: "wasm-types" },
          { q: "Why `#[unsafe(no_mangle)]`?", options: ["To make the function faster", "To keep its exact name in the module, so JavaScript can find `add`", "To skip the borrow checker", "To allow panics"], answer: 1, explain: "Rust normally *mangles* names to make them unique; exports need a stable, plain name." },
          { q: "What does a module built for `wasm32-unknown-unknown` need to print to the browser console?", options: ["Nothing: `println!` works", "An imported JavaScript function that does the printing", "The `std::console` module", "A WASI runtime"], answer: 1, explain: "On this target `println!` goes nowhere. The host must provide a function (or wasm-bindgen generates the glue)." },
        ],
      },

      { t: "h", id: "memory", text: "Strings through linear memory" },
      { t: "p", text: "To pass text, JavaScript encodes it as UTF-8 bytes, asks the module for room in its memory, copies the bytes there, and passes the **pointer** (an offset in the memory) and the **length**. For a result, it does the same the other way round. A pointer is just an `i32` in `wasm32`." },
      { t: "code", id: "ex-strings", title: "Shouting through memory", wasm: "raw", code: C`use std::slice;

/// Reserve \`len\` bytes in the module's memory and return where they start.
#[unsafe(no_mangle)]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    let mut buf: Vec<u8> = Vec::with_capacity(len);
    let ptr = buf.as_mut_ptr();
    std::mem::forget(buf); // JavaScript owns it now; it gives it back with dealloc
    ptr
}

/// # Safety
/// \`ptr\` and \`len\` must come from a call of \`alloc(len)\`.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn dealloc(ptr: *mut u8, len: usize) {
    unsafe { drop(Vec::from_raw_parts(ptr, 0, len)) };
}

/// Writes the input in capitals into the output buffer; returns the number of bytes written,
/// or -1 when the input is not UTF-8 or the output buffer is too small.
/// # Safety
/// Both buffers must be valid for their lengths.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn shout(input: *const u8, len: usize, out: *mut u8, cap: usize) -> i32 {
    let bytes = unsafe { slice::from_raw_parts(input, len) };
    let Ok(text) = std::str::from_utf8(bytes) else { return -1 };
    let loud = text.to_uppercase() + "!";
    if loud.len() > cap {
        return -1;
    }
    let target = unsafe { slice::from_raw_parts_mut(out, cap) };
    target[..loud.len()].copy_from_slice(loud.as_bytes());
    loud.len() as i32
}`, host: C`const { instance } = await WebAssembly.instantiateStreaming(fetch("shout.wasm"));
const { memory, alloc, dealloc, shout } = instance.exports;

function callShout(text) {
  const input = new TextEncoder().encode(text);
  const inPtr = alloc(input.length);
  new Uint8Array(memory.buffer, inPtr, input.length).set(input);
  const cap = input.length * 3 + 1;
  const outPtr = alloc(cap);
  const written = shout(inPtr, input.length, outPtr, cap);
  const result = new TextDecoder().decode(new Uint8Array(memory.buffer, outPtr, Math.max(written, 0)));
  dealloc(inPtr, input.length);
  dealloc(outPtr, cap);
  return written < 0 ? null : result;
}

console.log(callShout("hello wasm"));
console.log(callShout("straße"));
console.log(memory.buffer.byteLength / 65536, "pages of memory");`, after: "`memory` is exported automatically. `new Uint8Array(memory.buffer, ptr, len)` is a **view** of a piece of it: writing to the view writes into Wasm memory. `alloc`/`dealloc` let JavaScript borrow heap space from Rust's allocator; `mem::forget` stops Rust from freeing the buffer when `alloc` returns. Memory grows in **pages** of 64 KiB. (`ß` becomes `SS` in capitals, which is why the output buffer must be bigger than the input.)" },
      { t: "note", kind: "warn", title: "Views go stale when memory grows", text: "When the module needs more memory, it grows, and the old `ArrayBuffer` is **detached**: every view on it becomes empty [@mdnmemory]. Create views right before you use them (as `callShout` does), never keep one across a call into Wasm that might allocate." },
      {
        t: "bug",
        id: "bug-view",
        lang: "js",
        kind: "logic",
        task: "This JavaScript sometimes reads an empty result: `bytes` has length 0 after a big input. Which line is the mistake?",
        code: C`const { memory, alloc, process } = instance.exports;
const view = new Uint8Array(memory.buffer);
function run(input) {
  const ptr = alloc(input.length);
  view.set(input, ptr);
  const outLen = process(ptr, input.length);
  const bytes = view.slice(ptr, ptr + outLen);
  return bytes;
}`,
        line: 2,
        explain: "The view is made once, at the start. When `alloc` or `process` grows the memory, `memory.buffer` is replaced and the old view is detached (length 0). Make a fresh `new Uint8Array(memory.buffer)` inside `run`, after each call that may allocate.",
        tag: "wasm-memory",
      },

      { t: "h", id: "panics", text: "Panics, size and speed" },
      { t: "code", id: "ex-panic", title: "A panic in Wasm", wasm: "raw", code: C`#[unsafe(no_mangle)]
pub extern "C" fn divide(a: i32, b: i32) -> i32 {
    a / b
}`, host: C`const { instance } = await WebAssembly.instantiateStreaming(fetch("divide.wasm"));
const { divide } = instance.exports;
console.log(divide(7, 2));
try {
  divide(1, 0);
} catch (e) {
  console.log(e instanceof WebAssembly.RuntimeError, e.message);
}
console.log(divide(9, 3));`, after: "Dividing by zero panics in Rust. On this target a panic **aborts**: the module executes the Wasm instruction `unreachable`, which JavaScript sees as a `RuntimeError`. The panic message is gone (there is no console to print it to), and the error's own message differs per browser; wasm-bindgen's `console_error_panic_hook` crate fixes that. After a panic, Rust's state in the instance may be broken: treat the instance as dead, even though this tiny example still works." },
      { t: "code", id: "ex-size", title: "Cargo.toml for small modules", lang: "toml", run: false, code: C`[lib]
crate-type = ["cdylib"]

[profile.release]
opt-level = "z"     # optimise for size instead of speed ("s" is a middle way)
lto = true          # remove unused code across crates
codegen-units = 1
panic = "abort"     # no unwinding code
strip = true        # no symbol names` },
      { t: "p", text: "Smaller modules download and start faster. Besides these settings: avoid pulling in formatting (`format!`, `{:?}`) and big crates, and run **`wasm-opt -Oz`** from the Binaryen tools on the result [@binaryen]. A module like `add` above then shrinks to a few hundred bytes. Measure before you optimise for speed: calling across the boundary costs a little, so do a lot of work per call (a whole image, not one pixel)." },
      {
        t: "predict",
        id: "pr-overflow-debug",
        wasm: "raw",
        code: C`#[unsafe(no_mangle)]
pub extern "C" fn square(x: i32) -> i32 {
    x.checked_mul(x).unwrap_or(-1)
}

#[unsafe(no_mangle)]
pub extern "C" fn get(i: usize) -> i32 {
    let data = [10, 20, 30];
    data.get(i).copied().unwrap_or(0) + data[i % 3]
}`,
        host: C`const { instance } = await WebAssembly.instantiateStreaming(fetch("math.wasm"));
const { square, get } = instance.exports;
console.log(square(50000), square(-3));
console.log(get(1), get(4));`,
        options: ["-1 9\n40 20", "2500000000 9\n40 20", "-1 9\n40 0", "-1 9\nthen it panics"],
        explain: "50,000² is 2,500,000,000, too big for an `i32`, so `checked_mul` gives `None` and the function returns −1. `get(1)` is 20 + `data[1]` = 40. `get(4)`: `get` returns `None` (0), and `data[4 % 3]` is `data[1]` = 20, so 20. No panic: every index is checked or kept in range.",
        tag: "wasm-types",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-ffi-sum",
        title: "An exported function that reads an array",
        task: ["Write `#[unsafe(no_mangle)] pub unsafe extern \"C\" fn stats(ptr: *const f64, len: usize, out: *mut f64)` that reads `len` numbers starting at `ptr` and writes three numbers to `out`: the minimum, the maximum and the mean. For `len == 0` it writes three zeros.", "`extern \"C\"` functions are ordinary Rust functions too, so the test program calls it natively with pointers from a `Vec`. Built for Wasm, JavaScript would call it with offsets into memory."],
        starter: C`use std::slice;

/// # Safety
/// \`ptr\` must point to \`len\` numbers and \`out\` to room for 3.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn stats(ptr: *const f64, len: usize, out: *mut f64) {
    todo!()
}`,
        tests: C`fn main() {
    let data = vec![4.0, -2.5, 10.0, 0.5];
    let mut out = [9.9; 3];
    unsafe { stats(data.as_ptr(), data.len(), out.as_mut_ptr()) };
    assert_eq!(out, [-2.5, 10.0, 3.0]);
    let empty: Vec<f64> = vec![];
    unsafe { stats(empty.as_ptr(), 0, out.as_mut_ptr()) };
    assert_eq!(out, [0.0, 0.0, 0.0]);
    println!("All tests passed.");
}`,
        hints: ["Turn the pointers into slices first: `let data = unsafe { slice::from_raw_parts(ptr, len) };` and `let out = unsafe { slice::from_raw_parts_mut(out, 3) };`. From then on it is safe Rust.", "`data.iter().copied().fold(f64::INFINITY, f64::min)` gives the minimum."],
        solution: C`use std::slice;

/// # Safety
/// \`ptr\` must point to \`len\` numbers and \`out\` to room for 3.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn stats(ptr: *const f64, len: usize, out: *mut f64) {
    let out = unsafe { slice::from_raw_parts_mut(out, 3) };
    if len == 0 {
        out.copy_from_slice(&[0.0, 0.0, 0.0]);
        return;
    }
    let data = unsafe { slice::from_raw_parts(ptr, len) };
    let min = data.iter().copied().fold(f64::INFINITY, f64::min);
    let max = data.iter().copied().fold(f64::NEG_INFINITY, f64::max);
    let mean = data.iter().sum::<f64>() / len as f64;
    out.copy_from_slice(&[min, max, mean]);
}`,
        explainSolution: "The pattern for every raw export: check the inputs, turn pointers into slices in one small `unsafe` step, and do the real work in safe code. In JavaScript: `const ptr = alloc(n * 8); new Float64Array(memory.buffer, ptr, n).set(values); stats(ptr, n, outPtr); const [min, max, mean] = new Float64Array(memory.buffer, outPtr, 3);`.",
      },
      { t: "links", items: [
        ["MDN: WebAssembly", "https://developer.mozilla.org/en-US/docs/WebAssembly", "concepts and the JavaScript API"],
        ["Rust and WebAssembly (rustwasm book)", "https://rustwasm.github.io/docs/book/", "a tutorial that builds the Game of Life"],
        ["WebAssembly.org", "https://webassembly.org", "the specification and features per browser"],
      ] },
    ],
  });

  /* ================================================================ 23. wasm-bindgen */
  Course.lessons.push({
    id: "wasmbindgen",
    part: "wasm",
    book: "extra",
    title: "WebAssembly with wasm-bindgen and wasm-pack",
    summary: "Let wasm-bindgen write the glue: strings, structs and errors across the boundary, JavaScript and DOM APIs from Rust, and a Game of Life.",
    intro: "Passing a string by hand took an allocator, two views and a decoder. **wasm-bindgen** generates all of that for you: you mark Rust items with `#[wasm_bindgen]`, and it writes a JavaScript module with nice functions and classes around your Wasm [@wasmbindgen]. **wasm-pack** builds everything into a package for the web or npm.",
    goals: [
      "set up a project with wasm-bindgen and build it with wasm-pack",
      "export functions that take and return `String`, `&str`, `Vec`, `Option` and `Result`",
      "export structs as JavaScript classes, and free them",
      "import JavaScript functions with `extern \"C\"` blocks, and use `js-sys` and `web-sys`",
      "keep data in Wasm memory and share it with JavaScript without copying (Game of Life)",
    ],
    ideas: [
      "Make a Markdown previewer: a `<textarea>`, and on every input call a Rust function that turns the text into HTML (use the `pulldown-cmark` crate).",
      "Port the minigrep search to the browser: paste a text, type a query, and show the matching lines with their numbers.",
      "Finish the Game of Life on a `<canvas>`: draw the cells from a `Uint8Array` view each frame with `requestAnimationFrame`, and toggle cells with mouse clicks.",
    ],
    blocks: [
      { t: "h", id: "setup", text: "Setting up" },
      { t: "code", id: "ex-bg-setup", title: "A wasm-bindgen project", lang: "shell", run: false, code: C`$ cargo install wasm-pack
$ cargo new --lib hello
$ cd hello
$ cargo add wasm-bindgen
# Cargo.toml:  [lib]  crate-type = ["cdylib", "rlib"]
$ wasm-pack build --target web
$ ls pkg
hello.d.ts  hello.js  hello_bg.wasm  hello_bg.wasm.d.ts  package.json` },
      { t: "p", text: "`wasm-pack build` compiles for `wasm32-unknown-unknown`, runs the `wasm-bindgen` tool on the result, and (if installed) `wasm-opt`. The `pkg/` folder holds the module, a JavaScript file with the glue code, and TypeScript types. `--target web` makes an ES module to load directly in a page; `--target bundler` (the default) is for webpack or Vite, and `--target nodejs` for Node. `\"rlib\"` in the crate types lets you also use the crate from normal Rust code and tests." },
      { t: "code", id: "ex-html", title: "index.html", lang: "js", run: false, code: C`<!doctype html>
<meta charset="utf-8">
<script type="module">
  import init, { greet } from "./pkg/hello.js";
  await init();                    // fetches and instantiates hello_bg.wasm
  document.body.textContent = greet("WebAssembly");
</script>` },

      { t: "h", id: "exports", text: "Exporting functions and types" },
      { t: "code", id: "ex-greet", title: "Strings in, strings out", wasm: "bindgen", crate: "hello", code: C`use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn greet(name: &str) -> String {
    format!("Hello, {name}! ({} letters)", name.chars().count())
}

#[wasm_bindgen]
pub fn word_lengths(text: &str) -> Vec<u32> {
    text.split_whitespace().map(|w| w.chars().count() as u32).collect()
}

#[wasm_bindgen]
pub fn first_long_word(text: &str, min: usize) -> Option<String> {
    text.split_whitespace().find(|w| w.len() >= min).map(String::from)
}`, host: C`import init, { greet, word_lengths, first_long_word } from "./pkg/hello.js";
await init();
console.log(greet("Ferris"));
const lengths = word_lengths("the quick brown fox");
console.log(lengths, lengths instanceof Uint32Array);
console.log(first_long_word("a bb cccc", 3), first_long_word("a bb", 3));`, after: "The generated glue does what you did by hand in the previous lesson: encode the string, copy it into memory, call, decode the result, free the buffers. A `Vec<u32>` becomes a `Uint32Array` (a copy), and `Option` becomes the value or `undefined`." },
      { t: "code", id: "ex-class", title: "A struct becomes a class", wasm: "bindgen", crate: "hello", code: C`use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub struct Counter {
    count: u32,
    step: u32,
}

#[wasm_bindgen]
impl Counter {
    #[wasm_bindgen(constructor)]
    pub fn new(step: u32) -> Counter {
        Counter { count: 0, step }
    }

    pub fn tick(&mut self) -> u32 {
        self.count += self.step;
        self.count
    }

    #[wasm_bindgen(getter)]
    pub fn count(&self) -> u32 {
        self.count
    }
}`, host: C`import init, { Counter } from "./pkg/hello.js";
await init();
const c = new Counter(5);
c.tick();
c.tick();
console.log(c.count, typeof c.tick);
c.free();
try {
  c.tick();
} catch (e) {
  console.log("after free:", e.message);
}`, after: "The JavaScript object is a small handle to a `Counter` that lives in Wasm memory. `#[wasm_bindgen(constructor)]` maps to `new`, `getter` to a property. JavaScript's garbage collector doesn't know about Rust's memory: call **`free()`** when you're done (newer versions also free it automatically when the object is collected, but don't count on the timing). Using a freed object throws." },
      { t: "code", id: "ex-result", title: "Errors become exceptions", wasm: "bindgen", crate: "hello", code: C`use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn parse_rgb(hex: &str) -> Result<Vec<u8>, JsError> {
    let hex = hex.strip_prefix('#').ok_or_else(|| JsError::new("a colour starts with #"))?;
    if hex.len() != 6 {
        return Err(JsError::new(&format!("expected 6 hex digits, got {}", hex.len())));
    }
    (0..3)
        .map(|i| u8::from_str_radix(&hex[2 * i..2 * i + 2], 16).map_err(|e| JsError::new(&e.to_string())))
        .collect()
}`, host: C`import init, { parse_rgb } from "./pkg/hello.js";
await init();
console.log(Array.from(parse_rgb("#ff8000")));
for (const bad of ["ff8000", "#ff80", "#zz8000"]) {
  try {
    parse_rgb(bad);
  } catch (e) {
    console.log(e.name + ":", e.message);
  }
}`, after: "A `Result<T, JsError>` returns `T` on `Ok` and **throws** a JavaScript `Error` on `Err`. `collect()` into a `Result<Vec<_>, _>` stops at the first error: a neat iterator trick." },
      {
        t: "predict",
        id: "pr-option",
        wasm: "bindgen",
        crate: "hello",
        code: C`use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn find_index(items: Vec<i32>, wanted: i32) -> Option<u32> {
    items.iter().position(|&x| x == wanted).map(|i| i as u32)
}

#[wasm_bindgen]
pub fn total(items: &[i32]) -> i32 {
    items.iter().sum()
}`,
        host: C`import init, { find_index, total } from "./pkg/hello.js";
await init();
const data = new Int32Array([4, 8, 15, 16]);
console.log(find_index(data, 15), find_index(data, 99));
console.log(total(data), total(new Int32Array([])));`,
        options: ["2 undefined\n43 0", "2 null\n43 0", "2 -1\n43 0", "15 undefined\n43 0"],
        explain: "`position` gives the index 2. `None` becomes `undefined` in JavaScript (not `null`, not −1). Slices and `Vec`s of numbers are passed as typed arrays, and summing an empty one gives 0.",
        tag: "wasm-types",
      },

      { t: "h", id: "imports", text: "Using JavaScript and the DOM from Rust" },
      { t: "code", id: "ex-js-import", title: "Importing JavaScript functions", wasm: "bindgen", crate: "hello", code: C`use wasm_bindgen::prelude::*;

#[wasm_bindgen]
extern "C" {
    #[wasm_bindgen(js_namespace = console)]
    fn log(s: &str);

    #[wasm_bindgen(js_namespace = Math)]
    fn max(a: f64, b: f64) -> f64;

    #[wasm_bindgen(js_namespace = JSON, js_name = stringify)]
    fn json_stringify(value: &JsValue) -> String;
}

#[wasm_bindgen]
pub fn run() {
    log("hello from Rust");
    log(&format!("max is {}", max(3.5, 1.0)));
    log(&json_stringify(&JsValue::from_str("quoted \"text\"")));
}`, host: C`import init, { run } from "./pkg/hello.js";
await init();
run();`, after: "An `extern \"C\"` block with `#[wasm_bindgen]` imports JavaScript functions with real Rust types: `&str` in, `String` out. `js_namespace` finds `console.log`, `js_name` lets the Rust name differ. **`JsValue`** is any JavaScript value." },
      { t: "p", text: "You don't have to declare the whole web platform yourself. The crate **`js-sys`** has the JavaScript built-ins (`Array`, `Date`, `Promise`, …) and **`web-sys`** every Web API (`Document`, `HtmlCanvasElement`, `fetch`, …), each behind a Cargo *feature* so you only compile what you use. **`wasm-bindgen-futures`** turns a JavaScript `Promise` into a Rust future, so `async fn` works with `fetch`." },
      { t: "code", id: "ex-dom", title: "Changing the page with web-sys", run: false, code: C`// Cargo.toml:
// [dependencies]
// wasm-bindgen = "0.2"
// web-sys = { version = "0.3", features = ["Window", "Document", "Element", "HtmlElement", "Node"] }

use wasm_bindgen::prelude::*;

#[wasm_bindgen(start)]
fn start() -> Result<(), JsValue> {
    let window = web_sys::window().expect("no global window");
    let document = window.document().expect("no document");
    let body = document.body().expect("no body");
    let p = document.create_element("p")?;
    p.set_text_content(Some("Hello from Rust!"));
    body.append_child(&p)?;
    Ok(())
}` },
      { t: "p", text: "`#[wasm_bindgen(start)]` runs the function as soon as the module is initialised. DOM methods that can throw in JavaScript return `Result<_, JsValue>` in Rust, so `?` works. For big user interfaces, frameworks such as **Leptos**, **Yew** and **Dioxus** build on these crates, the way React builds on the DOM." },
      {
        t: "quiz",
        id: "q-bindgen",
        questions: [
          { q: "What does wasm-bindgen generate?", options: ["A new browser", "JavaScript glue code (and TypeScript types) that converts values and manages memory around your Wasm module", "A C header", "A server"], answer: 1, explain: "The `.wasm` still only speaks numbers; the generated `.js` does the conversions for you." },
          { q: "Why should JavaScript call `free()` on an exported struct?", options: ["To save the data", "The object lives in Wasm memory, which JavaScript's garbage collector doesn't manage", "To make it immutable", "It doesn't need to"], answer: 1, explain: "The JavaScript object is only a handle; `free` runs Rust's `Drop` and releases the memory.", tag: "wasm-memory" },
          { q: "A Rust function returns `Result<u8, JsError>` and gives `Err`. What does JavaScript see?", options: ["`undefined`", "An object `{ Err: … }`", "A thrown `Error`", "The number 0"], answer: 2, explain: "Errors become exceptions, so `try`/`catch` handles them." },
          { q: "Which crate gives you `document.create_element` in Rust?", options: ["`js-sys`", "`web-sys`", "`std::web`", "`wasm-pack`"], answer: 1, explain: "`web-sys` binds the Web APIs; `js-sys` the JavaScript built-ins." },
        ],
      },

      { t: "h", id: "life", text: "Sharing memory: the Game of Life" },
      { t: "p", text: "Copying data across the boundary for every frame is slow. The rustwasm book's classic answer: keep the data in **Wasm memory**, and let JavaScript read it directly with a typed-array view. Rust exposes a pointer to its cells; JavaScript draws from it without any copy." },
      { t: "code", id: "ex-life", title: "A universe in Wasm memory", wasm: "bindgen", crate: "hello", code: C`use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub struct Universe {
    width: u32,
    height: u32,
    cells: Vec<u8>,
}

#[wasm_bindgen]
impl Universe {
    #[wasm_bindgen(constructor)]
    pub fn new(width: u32, height: u32) -> Universe {
        Universe { width, height, cells: vec![0; (width * height) as usize] }
    }

    pub fn set(&mut self, row: u32, col: u32) {
        let i = self.index(row, col);
        self.cells[i] = 1;
    }

    pub fn cells_ptr(&self) -> *const u8 {
        self.cells.as_ptr()
    }

    pub fn tick(&mut self) {
        let mut next = self.cells.clone();
        for row in 0..self.height {
            for col in 0..self.width {
                let i = self.index(row, col);
                let n = self.live_neighbours(row, col);
                next[i] = match (self.cells[i], n) {
                    (1, 2) | (1, 3) | (0, 3) => 1,
                    _ => 0,
                };
            }
        }
        self.cells = next;
    }

    fn index(&self, row: u32, col: u32) -> usize {
        (row * self.width + col) as usize
    }

    fn live_neighbours(&self, row: u32, col: u32) -> u8 {
        let mut count = 0;
        for dr in [self.height - 1, 0, 1] {
            for dc in [self.width - 1, 0, 1] {
                if dr == 0 && dc == 0 {
                    continue;
                }
                let r = (row + dr) % self.height;
                let c = (col + dc) % self.width;
                count += self.cells[self.index(r, c)];
            }
        }
        count
    }
}`, host: C`import init, { Universe } from "./pkg/hello.js";
const wasm = await init();
const u = new Universe(5, 5);
u.set(2, 1); u.set(2, 2); u.set(2, 3);

function draw() {
  const cells = new Uint8Array(wasm.memory.buffer, u.cells_ptr(), 25);
  for (let r = 0; r < 5; r++) {
    console.log(Array.from(cells.slice(r * 5, r * 5 + 5), (c) => (c ? "#" : ".")).join(""));
  }
  console.log("");
}
draw();
u.tick();
draw();`, after: "`init()` returns the module's exports, including `memory`. `cells_ptr()` is an offset in that memory, so `new Uint8Array(wasm.memory.buffer, ptr, 25)` reads Rust's `Vec<u8>` directly. The three cells in a row (a *blinker*) turn into a column after one tick. In a page, `draw` would paint a `<canvas>` and `requestAnimationFrame` would call `tick` and `draw` 60 times a second. The neighbour loop wraps around the edges using `height - 1` as *minus one*, which avoids negative numbers." },
      { t: "note", kind: "tip", title: "Testing Wasm code", text: "Keep the logic in plain Rust functions and test it with `cargo test` as usual: that's fast and needs no browser. For code that really needs JavaScript, `wasm-bindgen-test` runs `#[wasm_bindgen_test]` functions with `wasm-pack test --node` or `wasm-pack test --headless --firefox`." },
      {
        t: "bug",
        id: "bug-ptr",
        lang: "js",
        kind: "logic",
        task: "The picture on the screen never changes, although `tick` works. Which line is the mistake?",
        code: C`const wasm = await init();
const u = new Universe(64, 64);
const copy = Array.from(new Uint8Array(wasm.memory.buffer, u.cells_ptr(), 64 * 64));
function frame() {
  u.tick();
  drawCells(copy);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);`,
        line: 3,
        explain: "`Array.from` makes a **copy** of the cells once, at the start, and `tick` replaces the `Vec` (`self.cells = next`), so even a view would point at the old buffer. Read the cells again after every tick: `const cells = new Uint8Array(wasm.memory.buffer, u.cells_ptr(), 64 * 64);` inside `frame`.",
        tag: "wasm-memory",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-life-logic",
        title: "Game of Life rules, tested natively",
        task: ["Write the logic of a Game of Life **without** wasm-bindgen, so `cargo test` can test it: `fn step(cells: &[u8], width: usize, height: usize) -> Vec<u8>`, where the edges wrap around (the right neighbour of the last column is the first column), and `fn render(cells: &[u8], width: usize) -> String` with `#` and `.` and a newline after each row.", "Afterwards, put `#[wasm_bindgen]` on a struct that calls these functions, as in the example above."],
        starter: C`fn step(cells: &[u8], width: usize, height: usize) -> Vec<u8> {
    todo!()
}

fn render(cells: &[u8], width: usize) -> String {
    todo!()
}`,
        tests: C`fn main() {
    let mut blinker = vec![0u8; 25];
    for c in [11, 12, 13] {
        blinker[c] = 1;
    }
    let next = step(&blinker, 5, 5);
    assert_eq!(render(&next, 5), ".....\n..#..\n..#..\n..#..\n.....\n");
    assert_eq!(step(&next, 5, 5), blinker);
    let mut edge = vec![0u8; 16];
    for c in [4, 7, 8] {
        edge[c] = 1;
    }
    let after = step(&edge, 4, 4);
    assert_eq!(after.iter().filter(|&&c| c == 1).count(), 4);
    assert_eq!(after[11], 1);
    assert_eq!(render(&[1, 0, 0, 1], 2), "#.\n.#\n");
    println!("All tests passed.");
}`,
        hints: ["For each cell, count the 8 neighbours with `dr` and `dc` in `[height - 1, 0, 1]` and `[width - 1, 0, 1]`, and `(row + dr) % height`: adding `height - 1` is the same as subtracting 1, without going below zero.", "A cell lives on with 2 or 3 neighbours, and a dead cell with exactly 3 neighbours comes alive: `matches!((cell, n), (1, 2) | (1, 3) | (0, 3))`.", "`render`: `cells.chunks(width)` gives the rows."],
        solution: C`fn step(cells: &[u8], width: usize, height: usize) -> Vec<u8> {
    let mut next = vec![0u8; cells.len()];
    for row in 0..height {
        for col in 0..width {
            let mut n = 0;
            for dr in [height - 1, 0, 1] {
                for dc in [width - 1, 0, 1] {
                    if dr == 0 && dc == 0 {
                        continue;
                    }
                    n += cells[((row + dr) % height) * width + (col + dc) % width];
                }
            }
            let i = row * width + col;
            next[i] = matches!((cells[i], n), (1, 2) | (1, 3) | (0, 3)) as u8;
        }
    }
    next
}

fn render(cells: &[u8], width: usize) -> String {
    let mut out = String::new();
    for row in cells.chunks(width) {
        for &c in row {
            out.push(if c == 1 { '#' } else { '.' });
        }
        out.push('\n');
    }
    out
}`,
        explainSolution: "The second test puts three cells in an L across the left and right edges; with wrap-around they are neighbours, and the L grows into a 2 × 2 block that is split over both edges (cell 11 comes alive). Keeping the rules in pure functions makes them easy to test, and the Wasm wrapper stays a thin layer.",
      },
      { t: "links", items: [
        ["The wasm-bindgen guide", "https://rustwasm.github.io/docs/wasm-bindgen/", "every attribute and type conversion"],
        ["wasm-pack", "https://github.com/drager/wasm-pack", "build, test and publish Rust-generated WebAssembly"],
        ["web-sys on docs.rs", "https://docs.rs/web-sys", "all Web APIs, with the feature each one needs"],
      ] },
    ],
  });
})();
