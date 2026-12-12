/* Dutch version of ../part8.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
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
    title: "Rust voor WebAssembly: met de hand",
    summary: "Compileer Rust naar een `.wasm`-module, roep die aan vanuit JavaScript, roep JavaScript aan vanuit Rust, en geef strings door via het lineaire geheugen.",
    intro: "**WebAssembly** (Wasm) is een compact binair formaat dat browsers (en servers) bijna op native snelheid draaien, in dezelfde sandbox als JavaScript [@haas2017]. Rust is een van de beste talen om het in te schrijven: geen garbage collector om mee te leveren, kleine uitvoer, en dezelfde veiligheid. Deze les doet alles met de hand, zodat je ziet wat gereedschap zoals wasm-bindgen (volgende les) voor je doet.",
    goals: [
      "beschrijven wat een Wasm-module is: functies, lineair geheugen, imports en exports, vier getaltypes",
      "een `cdylib` bouwen voor `wasm32-unknown-unknown` en functies exporteren met `#[unsafe(no_mangle)] pub extern \"C\"`",
      "een module laden in een webpagina met `WebAssembly.instantiateStreaming`",
      "JavaScript-functies importeren in Rust",
      "strings en arrays doorgeven via het lineaire geheugen, met pointers en lengtes",
      "weten wat er bij een panic gebeurt en hoe je de module klein maakt",
    ],
    ideas: [
      "Exporteer `is_prime(n: u32) -> u32` en teken vanuit JavaScript een raster van 100 × 100 in een `<canvas>`, met de priemgetallen in een andere kleur.",
      "Schrijf een module die een `Float64Array` ter plekke sorteert: JavaScript kopieert de getallen naar het Wasm-geheugen, Rust sorteert ze, JavaScript leest ze terug. Meet de tijd tegen `Array.prototype.sort` voor een miljoen getallen.",
      "Exporteer `mandelbrot(width, height, ptr)`, die een RGBA-buffer vult, en toon die met `ctx.putImageData(new ImageData(view, width, height), 0, 0)`.",
    ],
    blocks: [
      { t: "h", id: "what", text: "Wat WebAssembly is" },
      { t: "list", items: [
        "Een **module** is een `.wasm`-bestand met functies in een instructieset op laag niveau voor een *stackmachine* [@wasmspec]. De browser compileert het naar machinecode bij het laden.",
        "Wasm kent alleen **getallen**: `i32`, `i64`, `f32` en `f64` (plus vector- en referentietypes) [@wasmspec]. Strings, structs en arrays bestaan niet op de grens.",
        "Een module heeft één **lineair geheugen**: een grote array bytes die kan groeien [@wasmspec]. De stack en de heap van Rust staan erin. JavaScript kan het lezen en schrijven als `ArrayBuffer`.",
        "Een module **exporteert** functies (en zijn geheugen) en **importeert** functies die de host (JavaScript) levert [@wasmspec]. Verder kan hij niets: geen bestanden, geen netwerk, geen DOM, tenzij de host er een functie voor aanreikt.",
      ] },
      { t: "note", kind: "deeper", text: "Rust heeft meerdere Wasm-targets [@rustcplatforms]. `wasm32-unknown-unknown` neemt niets aan over de host: dat is de target voor browsers. `wasm32-wasip1` en `wasm32-wasip2` richten zich op **WASI**, een standaard systeeminterface om Wasm buiten de browser te draaien (met runtimes zoals Wasmtime), waar `println!` en bestanden werken." },

      { t: "h", id: "first", text: "Een eerste module" },
      { t: "code", id: "ex-setup", title: "Het project opzetten", lang: "shell", run: false, code: C`$ rustup target add wasm32-unknown-unknown
$ cargo new --lib add
$ cd add
# Cargo.toml:  [lib]  crate-type = ["cdylib"]
$ cargo build --target wasm32-unknown-unknown --release
$ ls target/wasm32-unknown-unknown/release/*.wasm
target/wasm32-unknown-unknown/release/add.wasm` },
      { t: "p", text: "`crate-type = [\"cdylib\"]` maakt een *C-compatibele dynamische library*: voor de Wasm-target is dat een `.wasm`-module waarvan de exports je `extern \"C\"`-functies zijn. Geëxporteerde functies hebben twee dingen nodig: `extern \"C\"` (gebruik de standaard aanroepconventie van C, die past bij gewone Wasm-getallen) en `#[unsafe(no_mangle)]` (houd de naam `add` in plaats van een verminkte naam; editie 2024 vraagt je dit `unsafe` te markeren, omdat twee functies met dezelfde onverminkte naam zouden botsen)." },
      { t: "code", id: "ex-add", title: "src/lib.rs, en de JavaScript die het laadt", wasm: "raw", code: C`#[unsafe(no_mangle)]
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
console.log(typeof fib(90));`, after: "`instantiateStreaming` compileert de module terwijl hij downloadt en maakt een *instantie*; de `exports` daarvan bevat de functies. Een `i32` wordt een JavaScript-getal, maar een Rust-`u64` wordt een `i64` in Wasm, en JavaScript krijgt een **BigInt** (geprint met een `n`), omdat een gewoon JavaScript-getal niet elke 64-bits integer exact kan bevatten. (De uitvoer van de WebAssembly-voorbeelden is opgenomen met Node.js, dat dezelfde JavaScript draait; een browserconsole toont dezelfde waarden, soms iets anders opgemaakt.)" },
      { t: "note", kind: "warn", title: "Aanbieden via HTTP", text: "Browsers laden geen `.wasm`-bestand vanaf een `file://`-pagina, en `instantiateStreaming` heeft een server nodig die het met het type `application/wasm` stuurt [@mdnwasm]. Gebruik een willekeurige lokale webserver, bijvoorbeeld `python3 -m http.server` in de map met je `index.html`, en open `http://localhost:8000`. Het script moet een module zijn (`<script type=\"module\">`) om `await` op het hoogste niveau te gebruiken." },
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
        explain: "JavaScript-getallen worden op weg naar binnen omgezet naar `i32`: 2,9 wordt afgekapt tot 2, dus het eerste resultaat is 3. De module is gebouwd in release-modus, waarin Rust geen controles op overflow heeft: 4.000.000.000 past niet in een `i32` en loopt rond naar −294.967.296. (Een debug-build zou in plaats daarvan in panic gaan. Gebruik `checked_add` of `i64` als het ertoe doet.)",
        tag: "wasm-types",
      },

      { t: "h", id: "imports", text: "JavaScript aanroepen vanuit Rust" },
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
console.log("time:", instance.exports.time_is_positive());`, after: "Een `extern \"C\"`-blok declareert functies die de module **importeert**. `#[link(wasm_import_module = \"env\")]` zegt uit welke importmodule ze komen (zonder dat attribuut zoekt de linker ze in andere Rust-code en faalt met *undefined symbol*), dus JavaScript geeft een object `{ env: { … } }` mee als het de instantie maakt. Aanroepen ervan zijn `unsafe`, omdat de compiler niet kan controleren wat JavaScript doet. Elke browserfunctie (de console, de DOM, `fetch`, timers) bereikt Wasm op deze manier." },
      {
        t: "quiz",
        id: "q-wasm-basics",
        questions: [
          { q: "Welke hiervan kan een kale `extern \"C\"`-export direct als parameter aannemen?", options: ["`String`", "`&str`", "`f64`", "`Vec<u8>`"], answer: 2, explain: "Alleen de Wasm-getaltypes (`i32`, `i64`, `f32`, `f64`) gaan over de grens. Tekst en arrays gaan via het lineaire geheugen, als pointer en lengte.", tag: "wasm-types" },
          { q: "Waarom `#[unsafe(no_mangle)]`?", options: ["Om de functie sneller te maken", "Om de exacte naam in de module te houden, zodat JavaScript `add` kan vinden", "Om de borrow checker over te slaan", "Om panics toe te staan"], answer: 1, explain: "Rust *verminkt* (mangles) namen normaal om ze uniek te maken; exports hebben een stabiele, gewone naam nodig." },
          { q: "Wat heeft een module die voor `wasm32-unknown-unknown` is gebouwd nodig om naar de browserconsole te printen?", options: ["Niets: `println!` werkt", "Een geïmporteerde JavaScript-functie die het printen doet", "De module `std::console`", "Een WASI-runtime"], answer: 1, explain: "Op deze target gaat `println!` nergens heen. De host moet een functie leveren (of wasm-bindgen genereert de lijmcode)." },
        ],
      },

      { t: "h", id: "memory", text: "Strings via het lineaire geheugen" },
      { t: "p", text: "Om tekst door te geven, codeert JavaScript hem als UTF-8-bytes, vraagt de module om ruimte in zijn geheugen, kopieert de bytes daarheen, en geeft de **pointer** (een offset in het geheugen) en de **lengte** mee. Voor een resultaat gebeurt hetzelfde de andere kant op. Een pointer is in `wasm32` gewoon een `i32`." },
      { t: "code", id: "ex-strings", title: "Schreeuwen via het geheugen", wasm: "raw", code: C`use std::slice;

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
console.log(memory.buffer.byteLength / 65536, "pages of memory");`, after: "`memory` wordt automatisch geëxporteerd. `new Uint8Array(memory.buffer, ptr, len)` is een **view** op een stuk ervan: naar de view schrijven, schrijft in het Wasm-geheugen. Met `alloc`/`dealloc` kan JavaScript heap-ruimte lenen van de allocator van Rust; `mem::forget` voorkomt dat Rust de buffer vrijgeeft als `alloc` terugkeert. Het geheugen groeit in **pagina's** van 64 KiB. (`ß` wordt in hoofdletters `SS`; daarom moet de uitvoerbuffer groter zijn dan de invoer.)" },
      { t: "note", kind: "warn", title: "Views verouderen als het geheugen groeit", text: "Als de module meer geheugen nodig heeft, groeit het, en wordt de oude `ArrayBuffer` **losgekoppeld** (*detached*): elke view erop wordt leeg [@mdnmemory]. Maak views vlak voordat je ze gebruikt (zoals `callShout` doet), en houd er nooit een vast over een aanroep van Wasm heen die zou kunnen alloceren." },
      {
        t: "bug",
        id: "bug-view",
        lang: "js",
        kind: "logic",
        task: "Deze JavaScript leest soms een leeg resultaat: `bytes` heeft lengte 0 na een grote invoer. Welke regel is de fout?",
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
        explain: "De view wordt één keer gemaakt, aan het begin. Als `alloc` of `process` het geheugen laat groeien, wordt `memory.buffer` vervangen en wordt de oude view losgekoppeld (lengte 0). Maak binnen `run` een nieuwe `new Uint8Array(memory.buffer)`, na elke aanroep die kan alloceren.",
        tag: "wasm-memory",
      },

      { t: "h", id: "panics", text: "Panics, grootte en snelheid" },
      { t: "code", id: "ex-panic", title: "Een panic in Wasm", wasm: "raw", code: C`#[unsafe(no_mangle)]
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
console.log(divide(9, 3));`, after: "Delen door nul geeft in Rust een panic. Op deze target **breekt** een panic het programma **af**: de module voert de Wasm-instructie `unreachable` uit, die JavaScript ziet als een `RuntimeError`. De melding van de panic is weg (er is geen console om hem naar te printen), en de eigen melding van de fout verschilt per browser; de crate `console_error_panic_hook` van wasm-bindgen lost dat op. Na een panic kan de toestand van Rust in de instantie kapot zijn: beschouw de instantie als dood, ook al werkt dit piepkleine voorbeeld nog." },
      { t: "code", id: "ex-size", title: "Cargo.toml voor kleine modules", lang: "toml", run: false, code: C`[lib]
crate-type = ["cdylib"]

[profile.release]
opt-level = "z"     # optimise for size instead of speed ("s" is a middle way)
lto = true          # remove unused code across crates
codegen-units = 1
panic = "abort"     # no unwinding code
strip = true        # no symbol names` },
      { t: "p", text: "Kleinere modules downloaden en starten sneller. Naast deze instellingen: vermijd opmaakcode (`format!`, `{:?}`) en grote crates, en draai **`wasm-opt -Oz`** uit de Binaryen-gereedschappen op het resultaat [@binaryen]. Een module zoals `add` hierboven krimpt dan tot een paar honderd bytes. Meet voordat je optimaliseert voor snelheid: over de grens aanroepen kost een beetje, dus doe veel werk per aanroep (een hele afbeelding, niet één pixel)." },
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
        explain: "50.000² is 2.500.000.000, te groot voor een `i32`, dus `checked_mul` geeft `None` en de functie geeft −1 terug. `get(1)` is 20 + `data[1]` = 40. `get(4)`: `get` geeft `None` (0), en `data[4 % 3]` is `data[1]` = 20, dus 20. Geen panic: elke index wordt gecontroleerd of binnen het bereik gehouden.",
        tag: "wasm-types",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-ffi-sum",
        title: "Een geëxporteerde functie die een array leest",
        task: ["Schrijf `#[unsafe(no_mangle)] pub unsafe extern \"C\" fn stats(ptr: *const f64, len: usize, out: *mut f64)`, die `len` getallen leest vanaf `ptr` en drie getallen naar `out` schrijft: het minimum, het maximum en het gemiddelde. Voor `len == 0` schrijft hij drie nullen.", "`extern \"C\"`-functies zijn ook gewone Rust-functies, dus het testprogramma roept hem native aan met pointers uit een `Vec`. Gebouwd voor Wasm zou JavaScript hem aanroepen met offsets in het geheugen."],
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
        hints: ["Maak eerst slices van de pointers: `let data = unsafe { slice::from_raw_parts(ptr, len) };` en `let out = unsafe { slice::from_raw_parts_mut(out, 3) };`. Vanaf daar is het veilige Rust.", "`data.iter().copied().fold(f64::INFINITY, f64::min)` geeft het minimum."],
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
        explainSolution: "Het patroon voor elke kale export: controleer de invoer, maak in één kleine `unsafe`-stap slices van de pointers, en doe het echte werk in veilige code. In JavaScript: `const ptr = alloc(n * 8); new Float64Array(memory.buffer, ptr, n).set(values); stats(ptr, n, outPtr); const [min, max, mean] = new Float64Array(memory.buffer, outPtr, 3);`.",
      },
      { t: "links", items: [
        ["MDN: WebAssembly", "https://developer.mozilla.org/en-US/docs/WebAssembly", "begrippen en de JavaScript-API (Engels)"],
        ["Rust and WebAssembly (het rustwasm-boek)", "https://rustwasm.github.io/docs/book/", "een tutorial die de Game of Life bouwt (Engels)"],
        ["WebAssembly.org", "https://webassembly.org", "de specificatie en de features per browser (Engels)"],
      ] },
    ],
  });

  /* ================================================================ 23. wasm-bindgen */
  Course.lessons.push({
    id: "wasmbindgen",
    part: "wasm",
    book: "extra",
    title: "WebAssembly met wasm-bindgen en wasm-pack",
    summary: "Laat wasm-bindgen de lijmcode schrijven: strings, structs en fouten over de grens, JavaScript- en DOM-API's vanuit Rust, en een Game of Life.",
    intro: "Een string met de hand doorgeven kostte een allocator, twee views en een decoder. **wasm-bindgen** genereert dat allemaal voor je: je markeert Rust-items met `#[wasm_bindgen]`, en het schrijft een JavaScript-module met nette functies en klassen rond je Wasm [@wasmbindgen]. **wasm-pack** bouwt alles tot een package voor het web of npm.",
    goals: [
      "een project opzetten met wasm-bindgen en het bouwen met wasm-pack",
      "functies exporteren die `String`, `&str`, `Vec`, `Option` en `Result` nemen en teruggeven",
      "structs exporteren als JavaScript-klassen, en ze vrijgeven",
      "JavaScript-functies importeren met `extern \"C\"`-blokken, en `js-sys` en `web-sys` gebruiken",
      "data in het Wasm-geheugen houden en zonder kopiëren delen met JavaScript (Game of Life)",
    ],
    ideas: [
      "Maak een Markdown-voorbeeldweergave: een `<textarea>`, en bij elke invoer een aanroep van een Rust-functie die de tekst omzet in HTML (gebruik de crate `pulldown-cmark`).",
      "Breng de zoekfunctie van minigrep naar de browser: plak een tekst, typ een zoekterm, en toon de gevonden regels met hun nummers.",
      "Maak de Game of Life af op een `<canvas>`: teken de cellen elk beeld vanuit een `Uint8Array`-view met `requestAnimationFrame`, en zet cellen aan of uit met muisklikken.",
    ],
    blocks: [
      { t: "h", id: "setup", text: "Opzetten" },
      { t: "code", id: "ex-bg-setup", title: "Een wasm-bindgen-project", lang: "shell", run: false, code: C`$ cargo install wasm-pack
$ cargo new --lib hello
$ cd hello
$ cargo add wasm-bindgen
# Cargo.toml:  [lib]  crate-type = ["cdylib", "rlib"]
$ wasm-pack build --target web
$ ls pkg
hello.d.ts  hello.js  hello_bg.wasm  hello_bg.wasm.d.ts  package.json` },
      { t: "p", text: "`wasm-pack build` compileert voor `wasm32-unknown-unknown`, draait het gereedschap `wasm-bindgen` op het resultaat, en (als het is geïnstalleerd) `wasm-opt`. De map `pkg/` bevat de module, een JavaScript-bestand met de lijmcode, en TypeScript-types. `--target web` maakt een ES-module die je direct in een pagina laadt; `--target bundler` (de standaard) is voor webpack of Vite, en `--target nodejs` voor Node. Met `\"rlib\"` bij de crate-types kun je de crate ook gebruiken vanuit gewone Rust-code en tests." },
      { t: "code", id: "ex-html", title: "index.html", lang: "js", run: false, code: C`<!doctype html>
<meta charset="utf-8">
<script type="module">
  import init, { greet } from "./pkg/hello.js";
  await init();                    // fetches and instantiates hello_bg.wasm
  document.body.textContent = greet("WebAssembly");
</script>` },

      { t: "h", id: "exports", text: "Functies en types exporteren" },
      { t: "code", id: "ex-greet", title: "Strings erin, strings eruit", wasm: "bindgen", crate: "hello", code: C`use wasm_bindgen::prelude::*;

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
console.log(first_long_word("a bb cccc", 3), first_long_word("a bb", 3));`, after: "De gegenereerde lijmcode doet wat jij in de vorige les met de hand deed: de string coderen, in het geheugen kopiëren, aanroepen, het resultaat decoderen, de buffers vrijgeven. Een `Vec<u32>` wordt een `Uint32Array` (een kopie), en `Option` wordt de waarde of `undefined`." },
      { t: "code", id: "ex-class", title: "Een struct wordt een klasse", wasm: "bindgen", crate: "hello", code: C`use wasm_bindgen::prelude::*;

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
}`, after: "Het JavaScript-object is een kleine handle naar een `Counter` die in het Wasm-geheugen leeft. `#[wasm_bindgen(constructor)]` hoort bij `new`, `getter` bij een property. De garbage collector van JavaScript weet niets van het geheugen van Rust: roep **`free()`** aan als je klaar bent (nieuwere versies geven het ook automatisch vrij als het object wordt opgeruimd, maar reken niet op het moment). Een vrijgegeven object gebruiken geeft een exception." },
      { t: "code", id: "ex-result", title: "Fouten worden exceptions", wasm: "bindgen", crate: "hello", code: C`use wasm_bindgen::prelude::*;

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
}`, after: "Een `Result<T, JsError>` geeft `T` terug bij `Ok` en **gooit** een JavaScript-`Error` bij `Err`. `collect()` naar een `Result<Vec<_>, _>` stopt bij de eerste fout: een handige truc met iterators." },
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
        explain: "`position` geeft index 2. `None` wordt `undefined` in JavaScript (niet `null`, niet −1). Slices en `Vec`s met getallen worden doorgegeven als typed arrays, en een lege optellen geeft 0.",
        tag: "wasm-types",
      },

      { t: "h", id: "imports", text: "JavaScript en de DOM gebruiken vanuit Rust" },
      { t: "code", id: "ex-js-import", title: "JavaScript-functies importeren", wasm: "bindgen", crate: "hello", code: C`use wasm_bindgen::prelude::*;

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
run();`, after: "Een `extern \"C\"`-blok met `#[wasm_bindgen]` importeert JavaScript-functies met echte Rust-types: `&str` erin, `String` eruit. `js_namespace` vindt `console.log`, en met `js_name` mag de Rust-naam anders zijn. **`JsValue`** is een willekeurige JavaScript-waarde." },
      { t: "p", text: "Je hoeft niet het hele webplatform zelf te declareren. De crate **`js-sys`** heeft de ingebouwde JavaScript-onderdelen (`Array`, `Date`, `Promise`, …) en **`web-sys`** elke Web-API (`Document`, `HtmlCanvasElement`, `fetch`, …), elk achter een Cargo-*feature*, zodat je alleen compileert wat je gebruikt. **`wasm-bindgen-futures`** maakt van een JavaScript-`Promise` een Rust-future, zodat `async fn` werkt met `fetch`." },
      { t: "code", id: "ex-dom", title: "De pagina veranderen met web-sys", run: false, code: C`// Cargo.toml:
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
      { t: "p", text: "`#[wasm_bindgen(start)]` draait de functie zodra de module is geïnitialiseerd. DOM-methoden die in JavaScript een exception kunnen gooien, geven in Rust `Result<_, JsValue>` terug, dus `?` werkt. Voor grote gebruikersinterfaces bouwen frameworks zoals **Leptos**, **Yew** en **Dioxus** voort op deze crates, zoals React voortbouwt op de DOM." },
      {
        t: "quiz",
        id: "q-bindgen",
        questions: [
          { q: "Wat genereert wasm-bindgen?", options: ["Een nieuwe browser", "JavaScript-lijmcode (en TypeScript-types) die waarden omzet en het geheugen rond je Wasm-module beheert", "Een C-header", "Een server"], answer: 1, explain: "De `.wasm` spreekt nog steeds alleen getallen; de gegenereerde `.js` doet de omzettingen voor je." },
          { q: "Waarom moet JavaScript `free()` aanroepen op een geëxporteerde struct?", options: ["Om de data op te slaan", "Het object leeft in het Wasm-geheugen, dat de garbage collector van JavaScript niet beheert", "Om het onveranderlijk te maken", "Dat hoeft niet"], answer: 1, explain: "Het JavaScript-object is alleen een handle; `free` draait de `Drop` van Rust en geeft het geheugen vrij.", tag: "wasm-memory" },
          { q: "Een Rust-functie geeft `Result<u8, JsError>` terug en geeft `Err`. Wat ziet JavaScript?", options: ["`undefined`", "Een object `{ Err: … }`", "Een gegooide `Error`", "Het getal 0"], answer: 2, explain: "Fouten worden exceptions, dus `try`/`catch` handelt ze af." },
          { q: "Welke crate geeft je `document.create_element` in Rust?", options: ["`js-sys`", "`web-sys`", "`std::web`", "`wasm-pack`"], answer: 1, explain: "`web-sys` koppelt de Web-API's; `js-sys` de ingebouwde JavaScript-onderdelen." },
        ],
      },

      { t: "h", id: "life", text: "Geheugen delen: de Game of Life" },
      { t: "p", text: "Voor elk beeld data over de grens kopiëren is traag. Het klassieke antwoord van het rustwasm-boek: houd de data in het **Wasm-geheugen**, en laat JavaScript het direct lezen met een typed-array-view. Rust geeft een pointer naar zijn cellen; JavaScript tekent ermee zonder iets te kopiëren." },
      { t: "code", id: "ex-life", title: "Een universum in het Wasm-geheugen", wasm: "bindgen", crate: "hello", code: C`use wasm_bindgen::prelude::*;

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
draw();`, after: "`init()` geeft de exports van de module terug, inclusief `memory`. `cells_ptr()` is een offset in dat geheugen, dus `new Uint8Array(wasm.memory.buffer, ptr, 25)` leest de `Vec<u8>` van Rust direct. De drie cellen op een rij (een *blinker*) worden na één tick een kolom. In een pagina zou `draw` een `<canvas>` beschilderen en zou `requestAnimationFrame` `tick` en `draw` 60 keer per seconde aanroepen. De loop over de buren loopt rond langs de randen door `height - 1` te gebruiken als *min één*, wat negatieve getallen vermijdt." },
      { t: "note", kind: "tip", title: "Wasm-code testen", text: "Houd de logica in gewone Rust-functies en test die zoals altijd met `cargo test`: dat is snel en heeft geen browser nodig. Voor code die echt JavaScript nodig heeft, draait `wasm-bindgen-test` functies met `#[wasm_bindgen_test]` via `wasm-pack test --node` of `wasm-pack test --headless --firefox`." },
      {
        t: "bug",
        id: "bug-ptr",
        lang: "js",
        kind: "logic",
        task: "Het beeld op het scherm verandert nooit, hoewel `tick` werkt. Welke regel is de fout?",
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
        explain: "`Array.from` maakt één keer, aan het begin, een **kopie** van de cellen, en `tick` vervangt de `Vec` (`self.cells = next`), dus zelfs een view zou naar de oude buffer wijzen. Lees de cellen na elke tick opnieuw: `const cells = new Uint8Array(wasm.memory.buffer, u.cells_ptr(), 64 * 64);` binnen `frame`.",
        tag: "wasm-memory",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-life-logic",
        title: "Regels van de Game of Life, native getest",
        task: ["Schrijf de logica van een Game of Life **zonder** wasm-bindgen, zodat `cargo test` hem kan testen: `fn step(cells: &[u8], width: usize, height: usize) -> Vec<u8>`, waarbij de randen rondlopen (de rechterbuur van de laatste kolom is de eerste kolom), en `fn render(cells: &[u8], width: usize) -> String` met `#` en `.` en een newline na elke rij.", "Zet daarna `#[wasm_bindgen]` op een struct die deze functies aanroept, zoals in het voorbeeld hierboven."],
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
        hints: ["Tel voor elke cel de 8 buren met `dr` en `dc` in `[height - 1, 0, 1]` en `[width - 1, 0, 1]`, en `(row + dr) % height`: `height - 1` optellen is hetzelfde als 1 aftrekken, zonder onder nul te komen.", "Een cel blijft leven met 2 of 3 buren, en een dode cel met precies 3 buren komt tot leven: `matches!((cell, n), (1, 2) | (1, 3) | (0, 3))`.", "`render`: `cells.chunks(width)` geeft de rijen."],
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
        explainSolution: "De tweede test zet drie cellen in een L over de linker- en rechterrand; omdat de randen rondlopen zijn het buren, en de L groeit uit tot een blok van 2 × 2 dat over beide randen is verdeeld (cel 11 komt tot leven). Door de regels in pure functies te houden zijn ze makkelijk te testen, en blijft de Wasm-verpakking een dunne laag.",
      },
      { t: "links", items: [
        ["The wasm-bindgen guide", "https://rustwasm.github.io/docs/wasm-bindgen/", "elk attribuut en elke typeomzetting (Engels)"],
        ["wasm-pack", "https://github.com/drager/wasm-pack", "door Rust gegenereerde WebAssembly bouwen, testen en publiceren (Engels)"],
        ["web-sys op docs.rs", "https://docs.rs/web-sys", "alle Web-API's, met de feature die elk nodig heeft (Engels)"],
      ] },
    ],
  });
})();
