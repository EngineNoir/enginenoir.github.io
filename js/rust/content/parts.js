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
  { id: "basics", title: "First steps", text: "Chapters 1–3 of the book: tools, a first program, and the basics every language has, the Rust way." },
  { id: "ownership", title: "Ownership and data", text: "Chapters 4–6: the ownership system that makes Rust safe without a garbage collector, and your own types." },
  { id: "organise", title: "Organising code and handling errors", text: "Chapters 7–9: modules, the standard collections, and errors as values." },
  { id: "abstraction", title: "Abstraction, tests and a first real program", text: "Chapters 10–12: generics, traits and lifetimes, automated tests, and a command-line tool." },
  { id: "functional", title: "Functional features and smart pointers", text: "Chapters 13–15: closures and iterators, Cargo beyond the basics, and Box, Rc and RefCell." },
  { id: "concurrent", title: "Concurrency, async and objects", text: "Chapters 16–18: threads, async/await, and trait objects." },
  { id: "advanced", title: "Patterns, advanced features and a web server", text: "Chapters 19–21: all about patterns, unsafe and other advanced features, and the book's final project." },
  { id: "wasm", title: "Rust for WebAssembly", text: "Beyond the book: run your Rust in the browser, first by hand, then with wasm-bindgen and wasm-pack." },
];

Course.tags = {
  format: { title: "`{}` and `{:?}`", text: "`{}` shows a value for people (`Display`); `{:?}` shows it for programmers (`Debug`), with quotes around strings. A width after `:` pads the value.", href: "#/lesson/start/hello" },
  macro: { title: "Macros end in `!`", text: "`println!`, `vec!` and `format!` are macros: they are expanded into code at compile time, can take any number of arguments, and need the `!` when you call them.", href: "#/lesson/advanced/macros" },
  "mut-borrow": { title: "Changing needs `mut` twice", text: "To change a value through a reference, the variable must be `let mut` **and** the reference `&mut`. A method that changes its struct takes `&mut self`.", href: "#/lesson/ownership/references" },
  "result-unwrap": { title: "`expect` and `unwrap` panic on errors", text: "They give the value inside `Ok`/`Some`, but stop the program on `Err`/`None`. Use `match`, `if let` or `?` when the error can really happen.", href: "#/lesson/guessing/compare" },
  "loop-flow": { title: "`continue` and `break`", text: "`continue` skips the rest of this round and starts the next; `break` leaves the loop (and can give a value back from `loop`).", href: "#/lesson/guessing/loop" },
  "types-strict": { title: "No automatic conversions", text: "Rust never converts between types on its own: not text to number, not `i32` to `f64`, and both branches of an `if` must have the same type. Convert explicitly with `parse`, `as` or `from`.", href: "#/lesson/guessing/compare" },
  shadow: { title: "Shadowing makes a new variable", text: "A second `let` with the same name hides the first one (until the end of the block it is in); it can even have another type. It is not the same as changing a `mut` variable.", href: "#/lesson/concepts/variables" },
  overflow: { title: "Integer overflow", text: "Each integer type has a fixed range. In a debug build, going past it panics; in a release build it wraps around. Say what you want with `checked_*`, `wrapping_*` or `saturating_*`.", href: "#/lesson/concepts/types" },
  bounds: { title: "Indexes are checked", text: "`v[i]` panics when `i` is not smaller than the length; indexes start at 0. `v.get(i)` gives an `Option` instead.", href: "#/lesson/collections/vec" },
  expr: { title: "Expressions and semicolons", text: "A block's value is its last expression **without** a `;`. Adding the `;` turns it into a statement, and the block's value becomes `()`.", href: "#/lesson/concepts/functions" },
  "range-end": { title: "`a..b` stops before `b`", text: "`1..5` is 1, 2, 3, 4. Write `1..=5` to include the end.", href: "#/lesson/concepts/control" },
  move: { title: "Moves", text: "Assigning or passing a non-`Copy` value (a `String`, a `Vec`, a struct holding one) moves it: the old variable can't be used afterwards. Borrow with `&`, `clone()` it, or give it back.", href: "#/lesson/ownership/rules" },
  copy: { title: "`Copy` types are copied", text: "Numbers, `bool`, `char` and tuples and arrays of them are copied on assignment, so the old variable stays usable. Types that own heap memory are moved instead.", href: "#/lesson/ownership/rules" },
  "borrow-rules": { title: "One `&mut` or many `&`", text: "While a shared reference is still used, you can't change the value or borrow it mutably, and there is at most one mutable reference at a time. A borrow lasts until its last use.", href: "#/lesson/ownership/references" },
  "str-bytes": { title: "Strings are UTF-8 bytes", text: "`len()` counts bytes, slices use byte positions that must fall between characters, and a `String` can't be indexed with `s[0]`. Use `chars()`, `char_indices()` or `bytes()`.", href: "#/lesson/collections/strings" },
  dangling: { title: "No references to dropped values", text: "A function can't return a reference to its own local variable: the value is dropped when the function ends. Return the owned value instead.", href: "#/lesson/ownership/references" },
  option: { title: "`Option` is not the value", text: "An `Option<T>` is `Some(value)` or `None`, and you have to take the value out (with `match`, `if let`, `unwrap_or`, `?`) before you can use it as a `T`.", href: "#/lesson/enums/option" },
  "match-order": { title: "Arms are tried in order", text: "`match` runs the first arm whose pattern (and guard) fits, from top to bottom. Put specific cases before general ones.", href: "#/lesson/enums/match" },
  "match-exhaustive": { title: "`match` must cover everything", text: "Every possible value needs an arm. Guards don't count for this check, so end with a plain `_` (or the missing patterns).", href: "#/lesson/enums/match" },
  privacy: { title: "Private by default", text: "Functions, structs, fields and modules are private to their module unless marked `pub`. A public module doesn't make its contents public, and a public struct can still have private fields.", href: "#/lesson/modules/privacy" },
  "hash-order": { title: "`HashMap` has no order", text: "The order of a `HashMap` changes between runs. Sort the entries, or use a `BTreeMap`, when order matters.", href: "#/lesson/collections/hashmap" },
  question: { title: "The `?` operator", text: "`?` gives the value of an `Ok`/`Some`, or returns the `Err`/`None` from the current function at once. It only works in functions that return `Result` or `Option`, and doesn't mix the two.", href: "#/lesson/errors/question" },
  "panic-vs-result": { title: "Panic or `Result`?", text: "Panic for bugs (something your code promised can't happen). Return a `Result` for things that can go wrong in normal use, like bad input or a missing file, and let the caller decide.", href: "#/lesson/errors/result" },
  "generic-same": { title: "One type parameter is one type", text: "In `Point<T> { x: T, y: T }` both fields have the same type. Use two parameters (`Point<T, U>`) to allow different ones.", href: "#/lesson/generics/generics" },
  "trait-bound": { title: "Generics only know their bounds", text: "Inside a generic function you can only use what the trait bounds promise: printing needs `T: Display`, comparing `T: PartialOrd`.", href: "#/lesson/generics/traits" },
  lifetime: { title: "Lifetimes describe, they don't extend", text: "A returned reference must not outlive the value it borrows from. A lifetime annotation tells the compiler which input that is; it never makes anything live longer.", href: "#/lesson/generics/lifetimes" },
  "assert-kinds": { title: "Which assert checks what", text: "`assert!(cond)` needs `true`, `assert_eq!(a, b)` equal values, `assert_ne!(a, b)` different values; `#[should_panic(expected = …)]` needs a panic with that message.", href: "#/lesson/testing/anatomy" },
  "str-search": { title: "`contains` and the empty string", text: "`contains` looks for the exact sequence of characters, and every string contains the empty string.", href: "#/lesson/minigrep/search" },
  "closure-capture": { title: "How closures capture", text: "A closure borrows, mutably borrows or takes ownership of what it uses, depending on its body; `move` forces ownership. Changing a capture makes it `FnMut`; moving a capture out makes it `FnOnce`.", href: "#/lesson/closures/closures" },
  "iter-lazy": { title: "Iterators are lazy", text: "`map`, `filter` and other adapters do nothing until a consumer (`collect`, `sum`, a `for` loop) pulls the items through, one at a time.", href: "#/lesson/closures/iterators" },
  "drop-order": { title: "When values are dropped", text: "Values are dropped at the end of their scope, in reverse order of creation. `let _ = value;` drops at once; `let _name = value;` keeps it until the end of the scope.", href: "#/lesson/smart/deref" },
  "rc-refcell": { title: "`Rc` shares, `RefCell` changes", text: "`Rc<T>` gives several owners but only read access; wrap the value in a `RefCell` to change it. For threads, use `Arc` and `Mutex`.", href: "#/lesson/smart/rc" },
  "refcell-panic": { title: "`RefCell` checks borrows while running", text: "The borrow rules still hold for a `RefCell`, but breaking them panics at run time instead of failing to compile.", href: "#/lesson/smart/refcell" },
  "thread-move": { title: "Threads own their data", text: "A spawned thread may outlive the function that started it, so its closure must own what it uses (`move`). Share data between threads with `Arc`, and give each thread its own clone.", href: "#/lesson/concurrency/threads" },
  "mutex-guard": { title: "The lock lasts as long as the guard", text: "`lock()` returns a guard; the mutex stays locked until that guard is dropped. Keep it short-lived, or other threads (and the same one) wait.", href: "#/lesson/concurrency/mutex" },
  "async-lazy": { title: "Futures do nothing until awaited", text: "Calling an `async fn` only makes a future. It runs when it is awaited (or handed to a runtime), and tasks only switch at `.await` points.", href: "#/lesson/async/futures" },
  "dyn-trait": { title: "Generics or trait objects", text: "A generic `T` is one concrete type per use; `Box<dyn Trait>` can hold a different type for each value, through a vtable. A trait object always sits behind a pointer.", href: "#/lesson/oop/trait-objects" },
  "pattern-move": { title: "`_` versus `_name`", text: "`_` matches without binding, so nothing is moved; `_name` is a normal variable and takes (moves) the value.", href: "#/lesson/patterns/syntax" },
  "pattern-refutable": { title: "Refutable and irrefutable", text: "`let`, `for` and parameters need patterns that always match; `if let`, `while let` and `let … else` are for patterns that may fail.", href: "#/lesson/patterns/places" },
  unsafe: { title: "What `unsafe` allows", text: "Only five extra operations (raw pointer dereferences, unsafe calls, mutable statics, unsafe traits, unions). The borrow checker and all other checks stay on.", href: "#/lesson/advanced/unsafe" },
  "wasm-types": { title: "Only numbers cross into Wasm", text: "Raw Wasm functions take and return `i32`, `i64`, `f32` and `f64`. JavaScript numbers are converted (and cut to integers), `i64` becomes a BigInt, and wasm-bindgen converts strings, arrays and `Option` for you.", href: "#/lesson/wasm/first" },
  "wasm-memory": { title: "Wasm memory and JavaScript views", text: "Data is shared through the module's linear memory. A typed-array view is only valid until the memory grows, and Rust objects in that memory must be freed explicitly.", href: "#/lesson/wasm/memory" },
};
