/*
 * recorded.js: what the examples and predictions of "Rust in depth" print, recorded with
 * rustc 1.97.0 (2d8144b78 2026-07-07) (and Node.js v22.23.5 for WebAssembly) by tools/rust-record.js.
 * Do not edit: run the tool again after changing code.
 *   Course.recorded = { <Course.recordKey(Course.recordSource(block))>: { out, err, kind?, cmp? } }
 *   kind "compile": the compiler refused the program (err is its message); "panic": the program
 *   panicked. warnings: what the compiler warned about a program that still ran (blocks with warn: true).
 *   cmp: what a prediction must match, when that is not the whole output.
 */
window.Course = window.Course || {};
Course.recorded = {
 "10qgnff-c3": {
  "out": "result 20\n3 2 1 liftoff\n10 20 30 3 2 1",
  "err": ""
 },
 "10ztyw2-74": {
  "out": "500 6.4 x 500\nFeb 3 [0, 0, 0, 0, 0]",
  "err": ""
 },
 "11qheuy-92": {
  "out": "2 Some(\"to be:\")\n[\"a\", \"b\"]",
  "err": ""
 },
 "11s4ar-n3": {
  "out": "1 2 3\n3 2 1\na is at index 0\nb is at index 1\nCurrent location: (3, 5)\nUsing purple",
  "err": ""
 },
 "121idxt-s8": {
  "out": "leaf parent = None\nleaf parent = Some(5)\nbranch strong = 1, weak = 1\nleaf strong = 2, weak = 0\nleaf parent = None\nleaf strong = 1",
  "err": ""
 },
 "12f607p-eg": {
  "out": "[25, 9, 1]\n50",
  "err": ""
 },
 "12oyaoh-7w": {
  "out": "{\"and\": 2, \"bat\": 1, \"cat\": 1, \"hat\": 1, \"the\": 3}",
  "err": ""
 },
 "13plom9-69": {
  "out": "6 true",
  "err": ""
 },
 "1432rm0-8z": {
  "out": "foobar! | Hello, world | world | tic-tac-toe",
  "err": ""
 },
 "1439ky0-nf": {
  "out": "<Yes|Maybe|No>\n[ OK ]",
  "err": ""
 },
 "14x8e1d-lu": {
  "out": "A quarter from Alaska!\nA quarter from Alabama!\n61\nfail even odd",
  "err": ""
 },
 "1518n5e-d8": {
  "out": "Account { owner: \"Ada\", balance: 120 }\n3 owners",
  "err": ""
 },
 "158l48d-3l": {
  "out": "",
  "err": "error[E0502]: cannot borrow `v` as mutable because it is also borrowed as immutable\n --> src/main.rs:4:5\n  |\n3 |     let first = &v[0];\n  |                  - immutable borrow occurs here\n4 |     v.push(6);\n  |     ^^^^^^^^^ mutable borrow occurs here\n5 |     println!(\"The first element is: {first}\");\n  |                                      ----- immutable borrow later used here",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "15aubxp-3t": {
  "out": "6\nh",
  "err": "thread 'main' panicked at src/main.rs:5:22:\nend byte index 2 is not a char boundary; it is inside 'é' (bytes 1..3 of string)",
  "kind": "panic",
  "cmp": "6\nh\nthen it panics"
 },
 "15ws1a1-ib": {
  "out": "10 function\nafter free: null pointer passed to rust",
  "err": ""
 },
 "17azund-k0": {
  "out": "[\"Warning: over 75% of your quota\", \"Urgent: over 90% of your quota\"]",
  "err": ""
 },
 "17mrgt8-6o": {
  "out": "Rectangle { width: 60, height: 50 }\nRectangle {\n    width: 60,\n    height: 50,\n}",
  "err": "[src/main.rs:9:35] 30 * scale = 60\n[src/main.rs:12:5] &rect = Rectangle {\n    width: 60,\n    height: 50,\n}"
 },
 "18f288j-c0": {
  "out": "[10, 20, 30]\ntask gave 42",
  "err": ""
 },
 "1a625gj-c9": {
  "out": "Ada is on the list\n(seating later)\nBob is on the list\n(seating later)",
  "err": ""
 },
 "1a7dbi6-4j": {
  "out": "The secret is between 1 and 100: true",
  "err": ""
 },
 "1a8qtwc-3b": {
  "out": "",
  "err": "error[E0499]: cannot borrow `s` as mutable more than once at a time\n --> src/main.rs:4:14\n  |\n3 |     let r1 = &mut s;\n  |              ------ first mutable borrow occurs here\n4 |     let r2 = &mut s;\n  |              ^^^^^^ second mutable borrow occurs here\n5 |     println!(\"{r1}, {r2}\");\n  |                -- first borrow later used here",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1alx1mf-tx": {
  "out": "0 7\nOn the y axis at 7\nhsv 0 160 255\nmove, x = 1\nquit\n3'10\" at 3,-10",
  "err": ""
 },
 "1aoapty-ou": {
  "out": "age 42\nerror: not a number (invalid digit found in string)\nerror: 200 is too old",
  "err": ""
 },
 "1axlaxt-ew": {
  "out": "Cat makes a sound\nWoof",
  "err": ""
 },
 "1b84fru-76": {
  "out": "58 + 1 = 59",
  "err": ""
 },
 "1bc9pby-h8": {
  "out": "x + y = 10\nhi\n7 7",
  "err": ""
 },
 "1bgs5vi-en": {
  "out": "hi number 1 from the first task!\nhi number 1 from the second task!\nhi number 2 from the first task!\nhi number 2 from the second task!\nhi number 3 from the first task!\nhi number 3 from the second task!",
  "err": ""
 },
 "1br6ak5-bi": {
  "out": "b = 5\nCons(1, Cons(2, Cons(3, Nil)))\nsum 6",
  "err": ""
 },
 "1c1mmxv-ge": {
  "out": "The largest member is y = 9\nHEY! 42!",
  "err": ""
 },
 "1c4oepz-87": {
  "out": "Some('d')\nNone\nNone",
  "err": ""
 },
 "1caqqef-gl": {
  "out": "true\nHello, Rust!\ndropping c\ndropping b\nend of main\ndropping a",
  "err": ""
 },
 "1ccy7dq-dz": {
  "out": "Absolute value of -3 according to C: 3\nHello, world!\nCOUNTER: 7",
  "err": ""
 },
 "1ck74y4-4w": {
  "out": "x = 5, y = 5\ns1 = hello, s2 = hello",
  "err": ""
 },
 "1csjhdq-d0": {
  "out": "7 7\na vs [1, 2]\n[1, 4, 9]",
  "err": ""
 },
 "1cto8ra-18": {
  "out": "Hello, world!",
  "err": ""
 },
 "1cw35kg-31": {
  "out": "start",
  "err": "thread 'main' panicked at src/main.rs:5:20:\nindex out of bounds: the len is 3 but the index is 3",
  "kind": "panic",
  "cmp": "start\nthen it panics"
 },
 "1cz8x5p-1l": {
  "out": "",
  "err": "error[E0072]: recursive type `List` has infinite size\n --> src/main.rs:1:1\n  |\n1 | enum List {\n  | ^^^^^^^^^\n2 |     Cons(i32, List),\n  |               ---- recursive without indirection\n  |\nhelp: insert some indirection (e.g., a `Box`, `Rc`, or `&`) to break the cycle\n  |\n2 |     Cons(i32, Box<List>),\n  |               ++++    +",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1d23xy4-n9": {
  "out": "running 3 tests\ntest tests::expensive ... ignored, slow\ntest tests::greater_than_100 - should panic ... ok\ntest tests::parse_works ... ok\n\ntest result: ok. 2 passed; 0 failed; 1 ignored; 0 measured; 0 filtered out; finished in 0.00s",
  "err": ""
 },
 "1d48cm5-i0": {
  "out": "1500 true\nRectangle { width: 35, height: 55 }",
  "err": ""
 },
 "1d4ggvr-66": {
  "out": "0 3.6",
  "err": ""
 },
 "1ecbw2d-51": {
  "out": "",
  "err": "error[E0603]: function `clean` is private\n  --> src/main.rs:12:14\n   |\n12 |     kitchen::clean();\n   |              ^^^^^ private function\n   |\nnote: the function `clean` is defined here\n  --> src/main.rs:5:5\n   |\n 5 |     fn clean() {\n   |     ^^^^^^^^^^",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1ee2m0o-42": {
  "out": "",
  "err": "error[E0382]: borrow of partially moved value: `s`\n --> src/main.rs:6:16\n  |\n3 |     if let Some(_s) = s {\n  |                 -- value partially moved here\n...\n6 |     println!(\"{s:?}\");\n  |                ^ value borrowed here after partial move\n  |\n  = note: partial move occurs because value has type `String`, which does not implement the `Copy` trait\nhelp: borrow this binding in the pattern to avoid moving the value\n  |\n3 |     if let Some(ref _s) = s {\n  |                 +++",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1elhf8h-73": {
  "out": "",
  "err": "error[E0277]: `Rc<std::sync::Mutex<i32>>` cannot be sent between threads safely\n  --> src/main.rs:8:32\n   |\n 8 |       let handle = thread::spawn(move || {\n   |                    ------------- ^------\n   |                    |             |\n   |  __________________|_____________within this `{closure@src/main.rs:8:32: 8:39}`\n   | |                  |\n   | |                  required by a bound introduced by this call\n 9 | |         *c.lock().unwrap() += 1;\n10 | |     });\n   | |_____^ `Rc<std::sync::Mutex<i32>>` cannot be sent between threads safely\n   |\n   = help: within `{closure@src/main.rs:8:32: 8:39}`, the trait `Send` is not implemented for `Rc<std::sync::Mutex<i32>>`\nnote: required because it's used within this closure\n  --> src/main.rs:8:32\n   |\n 8 |     let handle = thread::spawn(move || {\n   |                                ^^^^^^^\nnote: required by a bound in `spawn`\n  --> /rustc/2d8144b7880597b6e6d3dfd63a9a9efae3f533d3/library/std/src/thread/functions.rs:125:0",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1ey5lkl-1if": {
  "out": ".....\n.....\n.###.\n.....\n.....\n\n.....\n..#..\n..#..\n..#..\n.....",
  "err": ""
 },
 "1fa91i1-95": {
  "out": "30: too small\n80: too big\n58: you win!",
  "err": ""
 },
 "1fiq5jr-39": {
  "out": "21 42",
  "err": ""
 },
 "1hawyq9-9k": {
  "out": "Some(1)\nSome(2)\nSome(3)\nNone\n[\"a\", \"b\"]",
  "err": ""
 },
 "1hfxhck-9r": {
  "out": "The value was: 6\nThe value was: 12\nThe value was: 18",
  "err": ""
 },
 "1hlqwva-c9": {
  "out": "running 2 tests\ntest tests::greeting_contains_name ... ok\ntest tests::greeting_says_hello ... FAILED\n\nfailures:\n\n---- tests::greeting_says_hello stdout ----\n\nthread 'tests::greeting_says_hello' panicked at src/main.rs:17:9:\nassertion `left == right` failed\n  left: \"Hi Carol!\"\n right: \"Hello Carol!\"\n\n\nfailures:\n    tests::greeting_says_hello\n\ntest result: FAILED. 1 passed; 1 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s",
  "err": ""
 },
 "1hnrct8-4u": {
  "out": "",
  "err": "error[E0373]: closure may outlive the current function, but it borrows `v`, which is owned by the current function\n --> src/main.rs:5:32\n  |\n5 |     let handle = thread::spawn(|| {\n  |                                ^^ may outlive borrowed value `v`\n6 |         println!(\"Here's a vector: {v:?}\");\n  |                                     - `v` is borrowed here\n  |\nnote: function requires argument type to outlive `'static`\n --> src/main.rs:5:18\n  |\n5 |       let handle = thread::spawn(|| {\n  |  __________________^\n6 | |         println!(\"Here's a vector: {v:?}\");\n7 | |     });\n  | |______^\nhelp: to force the closure to take ownership of `v` (and any other referenced variables), use the `move` keyword\n  |\n5 |     let handle = thread::spawn(move || {\n  |                                ++++",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1ht1183-a4": {
  "out": "y=5 same opposite other",
  "err": ""
 },
 "1ia7ixx-5k": {
  "out": "drop 3\nmain ends\ndrop 2\ndrop 1",
  "err": ""
 },
 "1iibh4a-bi": {
  "out": "Ok(42)\nErr(ParseIntError { kind: InvalidDigit })\nerror: invalid digit found in string",
  "err": ""
 },
 "1j55ni7-eh": {
  "out": "ada bob@example.com 1",
  "err": ""
 },
 "1jilnek-6k": {
  "out": "before\nvisiting 1\nvisiting 2\nvisiting 3\n[20, 30]",
  "err": ""
 },
 "1jj164s-4a": {
  "out": "",
  "err": "error[E0382]: borrow of moved value: `name`\n --> src/main.rs:8:27\n  |\n6 |     let name = String::from(\"Ferris\");\n  |         ---- move occurs because `name` has type `String`, which does not implement the `Copy` trait\n7 |     takes(name);\n  |           ---- value moved here\n8 |     println!(\"still have {name}\");\n  |                           ^^^^ value borrowed here after move\n  |\nnote: consider changing this parameter type in function `takes` to borrow instead if owning the value isn't necessary\n --> src/main.rs:1:13\n  |\n1 | fn takes(s: String) {\n  |    -----    ^^^^^^ this parameter takes ownership of the value\n  |    |\n  |    in this function\nhelp: consider cloning the value if the performance cost is acceptable\n  |\n7 |     takes(name.clone());\n  |               ++++++++",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1jqi36p-9z": {
  "out": "3\ntrue unreachable\n3",
  "err": ""
 },
 "1kcdosa-c4": {
  "out": "5\n2880067194370816120n\nbigint",
  "err": ""
 },
 "1ko2cab-6n": {
  "out": "",
  "err": "error[E0382]: borrow of moved value: `key`\n --> src/main.rs:9:16\n  |\n4 |     let key = String::from(\"color\");\n  |         --- move occurs because `key` has type `String`, which does not implement the `Copy` trait\n...\n7 |     map.insert(key, value);\n  |                --- value moved here\n8 |     println!(\"{}\", map[\"color\"]);\n9 |     println!(\"{key}\");\n  |                ^^^ value borrowed here after move\n  |\nhelp: consider cloning the value if the performance cost is acceptable\n  |\n7 |     map.insert(key.clone(), value);\n  |                   ++++++++",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1ll41ku-8e": {
  "out": "",
  "err": "error[E0382]: borrow of moved value: `a.name`\n  --> src/main.rs:11:20\n   |\n 9 |     let b = User { email: String::from(\"b@x.org\"), ..a };\n   |             -------------------------------------------- value moved here\n10 |     println!(\"{} {}\", b.name, b.logins);\n11 |     println!(\"{}\", a.name);\n   |                    ^^^^^^ value borrowed here after move\n   |\n   = note: move occurs because `a.name` has type `String`, which does not implement the `Copy` trait",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1lle8po-c1": {
  "out": "[3, 7, 10]\nsorted with 6 calls",
  "err": ""
 },
 "1m327ot-kq": {
  "out": "Hello, Ferris! (6 letters)\nUint32Array(4) [ 3, 5, 5, 3 ] true\ncccc undefined",
  "err": ""
 },
 "1mwtt4y-1mm": {
  "out": "8 jobs sent to workers [0, 1, 2]\njobs done after the pool was dropped: 8",
  "err": ""
 },
 "1o3j814-os": {
  "out": "Breaking news! Rust 2024 is out, by Ferris\nBreaking news! (Read more from @ada...)\nhello",
  "err": ""
 },
 "1q561x5-9m": {
  "out": "made the future, nothing ran yet\nTitle of page 1",
  "err": ""
 },
 "1q5ehjd-8g": {
  "out": "1000000 255 10 65 0.6666666666666666 😻\n3 -3\n1 3.5",
  "err": ""
 },
 "1q5jz8s-6m": {
  "out": "negative zero digit big",
  "err": ""
 },
 "1q5no9s-ay": {
  "out": "int 3\ntext blue\nfloat 10.12",
  "err": ""
 },
 "1rivg7w-3h": {
  "out": "",
  "err": "error[E0502]: cannot borrow `list` as mutable because it is also borrowed as immutable\n --> src/main.rs:4:5\n  |\n3 |     let first = &list[0];\n  |                  ---- immutable borrow occurs here\n4 |     list.push(4);\n  |     ^^^^^^^^^^^^ mutable borrow occurs here\n5 |     println!(\"first is {first}\");\n  |                         ----- immutable borrow later used here",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1rrisfg-io": {
  "out": "[6, 16, 2, 18, 8] [8, 9, 4] 25 864\n[(0, 'r'), (1, 'u')] [(3, 'a'), (8, 'b'), (1, 'c')]\nSome(9) Some(3)\ntrue",
  "err": ""
 },
 "1rzels0-94": {
  "out": "7 bytes, 3 chars\n[З][д][€]\n[208, 151, 208]\nЗ\nSome((4, '€'))",
  "err": ""
 },
 "1s1ec15-kg": {
  "out": "fast in poem.txt: [\"fast\", \"breakfast\"]",
  "err": ""
 },
 "1sae4jx-2f": {
  "out": "",
  "err": "error[E0277]: the type `str` cannot be indexed by `{integer}`\n --> src/main.rs:3:15\n  |\n3 |     let h = s[0];\n  |               ^ string indices are ranges of `usize`\n  |\n  = help: the trait `SliceIndex<str>` is not implemented for `{integer}`\n  = note: you can use `.chars().nth()` or `.bytes().nth()`\n          for more information, see chapter 8 in The Book: <https://doc.rust-lang.org/book/ch08-02-strings.html#indexing-into-strings>\nhelp: `usize` implements trait `SliceIndex<T>`\n --> /rustc/2d8144b7880597b6e6d3dfd63a9a9efae3f533d3/library/core/src/slice/index.rs:214:0\n  |\n  = note: `SliceIndex<[T]>`\n --> /rustc/2d8144b7880597b6e6d3dfd63a9a9efae3f533d3/library/core/src/bstr/traits.rs:197:0\n  |\n  = note: `SliceIndex<ByteStr>`\n  = note: required for `String` to implement `Index<{integer}>`",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1snl5f-8k": {
  "out": "running 2 tests\ntest tests::bigger ... ok\ntest tests::it_works ... ok\n\ntest result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s",
  "err": ""
 },
 "1sshqcg-mk": {
  "out": "wheat toast with peaches\nwelcome back",
  "err": ""
 },
 "1tlx2tg-d7": {
  "out": "3\n0\n6\nOk(6)\nErr(\"BROKEN\")\ntrue\nNone",
  "err": ""
 },
 "1tsg7t-9q": {
  "out": "The longest string is long string is long",
  "err": ""
 },
 "1tzok5m-is": {
  "out": "r1 is: 6\n[10, 2, 3, 40, 5, 6]",
  "err": ""
 },
 "1u19hkj-gq": {
  "out": "******************\n* [hello, world] *\n******************",
  "err": ""
 },
 "1u8umtk-7h": {
  "out": "",
  "err": "error[E0382]: borrow of moved value: `val`\n --> src/main.rs:9:25\n  |\n7 |         let val = String::from(\"hi\");\n  |             --- move occurs because `val` has type `String`, which does not implement the `Copy` trait\n8 |         tx.send(val).unwrap();\n  |                 --- value moved here\n9 |         println!(\"sent {val}\");\n  |                         ^^^ value borrowed here after move",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1ue1z69-5m": {
  "out": "parsed 12",
  "err": "Error: ParseIntError { kind: InvalidDigit }"
 },
 "1ujsdax-90": {
  "out": "half is 10\nOk(5)\nhalf is 3\nErr(\"3 is odd\")",
  "err": ""
 },
 "1unlhct-3i": {
  "out": "",
  "err": "error[E0106]: missing lifetime specifier\n --> src/main.rs:1:16\n  |\n1 | fn dangle() -> &String {\n  |                ^ expected named lifetime parameter\n  |\n  = help: this function's return type contains a borrowed value, but there is no value for it to be borrowed from\nhelp: consider using the `'static` lifetime, but this is uncommon unless you're returning a borrowed value from a `const` or a `static`\n  |\n1 | fn dangle() -> &'static String {\n  |                 +++++++\nhelp: instead, you are more likely to want to return an owned value\n  |\n1 - fn dangle() -> &String {\n1 + fn dangle() -> String {\n  |",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "1uprgzd-o1": {
  "out": "5\n3.5",
  "err": ""
 },
 "1vvk2rn-bt": {
  "out": "a mix of Red and Yellow",
  "err": ""
 },
 "1wdjif3-bh": {
  "out": "5 Point { x: 5, y: 10 }\n5",
  "err": ""
 },
 "1wobq63-iw": {
  "out": "",
  "err": "Problem parsing arguments: not enough arguments"
 },
 "1wr8dau-hu": {
  "out": "hare wins\ntimed out",
  "err": ""
 },
 "1y2pmn7-ti": {
  "out": "running 2 tests\ntest tests::case_insensitive ... ok\ntest tests::case_sensitive ... ok\n\ntest result: ok. 2 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out; finished in 0.00s",
  "err": ""
 },
 "1ysqqmw-1l0": {
  "out": "HELLO WASM!\nSTRASSE!\n18 pages of memory",
  "err": ""
 },
 "2535p1-9m": {
  "out": "",
  "err": "error[E0597]: `string2` does not live long enough\n  --> src/main.rs:10:44\n   |\n 9 |         let string2 = String::from(\"xyz\");\n   |             ------- binding `string2` declared here\n10 |         result = longest(string1.as_str(), string2.as_str());\n   |                                            ^^^^^^^ borrowed value does not live long enough\n11 |     }\n   |     - `string2` dropped here while still borrowed\n12 |     println!(\"The longest string is {result}\");\n   |                                      ------ borrow later used here",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "2eovyk-fg": {
  "out": "Some(1) 7 3\n3.14",
  "err": ""
 },
 "2mrl74-4y": {
  "out": "3\n3",
  "err": ""
 },
 "36k2bc-j4": {
  "out": "12\n[\"1\", \"2\", \"3\"] [Value(0), Value(1), Value(2)]\n[2, 101, 2]",
  "err": ""
 },
 "36n130-k1": {
  "out": "move to 3,-1\nwrite \"hi\"\ncolor #ff8000\nquit\nMove { x: 3, y: -1 }",
  "err": ""
 },
 "3wm86y-5t": {
  "out": "",
  "err": "error[E0382]: borrow of moved value: `v`\n --> src/main.rs:8:16\n  |\n4 |     let v = vec![1, 2, 3];\n  |         - move occurs because `v` has type `Vec<i32>`, which does not implement the `Copy` trait\n5 |     let handle = thread::spawn(move || v.iter().sum::<i32>());\n  |                                ------- - variable moved due to use in closure\n  |                                |\n  |                                value moved into closure here\n...\n8 |     println!(\"{v:?}\");\n  |                ^ value borrowed here after move\n  |\nhelp: consider cloning the value before moving it into the closure\n  |\n5 ~     let value = v.clone();\n6 ~     let handle = thread::spawn(move || value.iter().sum::<i32>());\n  |",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "4dsd7t-4v": {
  "out": "hi and hi\nhi!",
  "err": ""
 },
 "53e3qn-dd": {
  "out": "2 undefined\n43 0",
  "err": ""
 },
 "5a4bvn-cx": {
  "out": "[] [1, 5, 4]\n9 4",
  "err": ""
 },
 "5ymtzo-cl": {
  "out": "borrowed: [1, 2, 3]\nstill usable: [1, 2, 3]\nchanged: [1, 2, 3, 7]\nfrom a thread: [1, 2, 3]",
  "err": ""
 },
 "6axigp-el": {
  "out": "no hello.txt: creating it\nOk(\"\")",
  "err": ""
 },
 "6t60lt-6a": {
  "out": "21 doubled is 42\ny = 4",
  "err": ""
 },
 "7abiza-7h": {
  "out": "3 arguments\nSearching for frog\nIn file poem.txt",
  "err": ""
 },
 "8h25b1-6b": {
  "out": "Guess the number!\nYou guessed: 42",
  "err": ""
 },
 "8vqafe-n9": {
  "out": "I ate a salad for lunch today",
  "err": ""
 },
 "937sjs-cw": {
  "out": "not a number\nno\nyes",
  "err": ""
 },
 "97ub5o-7f": {
  "out": "3\n-294967296",
  "err": ""
 },
 "9l55lx-cl": {
  "out": "[\"(second producer)\", \"from\", \"hi\", \"the\", \"thread\"]",
  "err": ""
 },
 "9zvem2-jm": {
  "out": "*waving arms furiously*\nThis is your captain speaking.\nUp!\npuppy",
  "err": ""
 },
 "aqluj6-2h": {
  "out": "",
  "err": "error[E0308]: mismatched types\n --> src/main.rs:1:24\n  |\n1 | fn plus_one(x: i32) -> i32 {\n  |    --------            ^^^ expected `i32`, found `()`\n  |    |\n  |    implicitly returns `()` as its body has no tail or `return` expression\n2 |     x + 1;\n  |          - help: remove this semicolon to return this value",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "b73ljt-3s": {
  "out": "7 is seven\n\"seven\"\n[  7]",
  "err": ""
 },
 "bn57hr-f1": {
  "out": "Some(\"Ada\")",
  "err": ""
 },
 "cdimz4-3o": {
  "out": "",
  "err": "error[E0277]: `T` doesn't implement `std::fmt::Display`\n --> src/main.rs:3:19\n  |\n3 |         println!(\"{item}\");\n  |                   ^^^^^^ `T` cannot be formatted with the default formatter\n  |\n  = note: in format strings you may be able to use `{:?}` (or {:#?} for pretty-print) instead\n  = note: required for `&T` to implement `std::fmt::Display`\nhelp: consider restricting type parameter `T` with trait `Display`\n  |\n1 | fn print_all<T: std::fmt::Display>(items: &[T]) {\n  |               +++++++++++++++++++",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "cujwr4-a2": {
  "out": "",
  "err": "error[E0308]: mismatched types\n  --> src/main.rs:27:22\n   |\n27 |     draw_all(vec![A, B]);\n   |                      ^ expected `A`, found `B`",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "d44x3v-b7": {
  "out": "hello\none\n[2, 3]",
  "err": ""
 },
 "d6u125-6q": {
  "out": "hello, world (5 before)",
  "err": ""
 },
 "da26fg-co": {
  "out": "Result: 10",
  "err": ""
 },
 "db5yc6-jr": {
  "out": "Rust says 1\nRust says 2\nRust says 3\nsum: 6\ntime: 1",
  "err": ""
 },
 "dmf6vi-39": {
  "out": "255",
  "err": "thread 'main' panicked at src/main.rs:4:9:\nattempt to add with overflow",
  "kind": "panic",
  "cmp": "255\nthen it panics"
 },
 "eukpap-4s": {
  "out": "before",
  "err": "thread 'main' panicked at src/main.rs:5:9:\nneed at least 5 items, got 3",
  "kind": "panic",
  "cmp": "before\nthen it panics"
 },
 "ev9nz6-10k": {
  "out": "\"HTTP/1.1 200 OK\\r\\nContent-Length: 15\\r\\n\\r\\n<h1>Hello!</h1>\"\n\"HTTP/1.1 404 NOT FOUND\\r\\nContent-Length: 14\\r\\n\\r\\n<h1>Oops!</h1>\"",
  "err": ""
 },
 "f2ewpf-5m": {
  "out": "",
  "err": "error[E0502]: cannot borrow `s` as mutable because it is also borrowed as immutable\n --> src/main.rs:8:5\n  |\n7 |     let word = first_word(&s);\n  |                           -- immutable borrow occurs here\n8 |     s.clear();\n  |     ^^^^^^^^^ mutable borrow occurs here\n9 |     println!(\"{word}\");\n  |                ---- immutable borrow later used here",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "f4hh7t-c1": {
  "out": "125250 + 375250 = 500500",
  "err": ""
 },
 "fdm5kh-7n": {
  "out": "ignore case: false\nno MINIGREP_COLOR: environment variable not found",
  "err": ""
 },
 "g6pvs2-5z": {
  "out": "Ferris has 10 legs\nFerris has 10 legs\n   10|Ferris  |\n(\"Ferris\", 10)",
  "err": ""
 },
 "heb1nk-8t": {
  "out": "3\n9\n10",
  "err": ""
 },
 "hn4pl9-2z": {
  "out": "",
  "err": "error[E0005]: refutable pattern in local binding\n --> src/main.rs:3:9\n  |\n3 |     let Some(x) = some_value;\n  |         ^^^^^^^ pattern `None` not covered\n  |\n  = note: `let` bindings require an \"irrefutable pattern\", like a `struct` or an `enum` with only one variant\n  = note: for more information, visit https://doc.rust-lang.org/book/ch19-02-refutability.html\n  = note: the matched value is of type `Option<i32>`\nhelp: you might want to use `let...else` to handle the variant that isn't matched\n  |\n3 |     let Some(x) = some_value else { todo!() };\n  |                              ++++++++++++++++",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "ia2coi-jo": {
  "out": "[ 255, 128, 0 ]\nError: a colour starts with #\nError: expected 6 hex digits, got 4\nError: invalid digit found in string",
  "err": ""
 },
 "iavhvc-ff": {
  "out": "hello from Rust\nmax is 3.5\n\"quoted \\\"text\\\"\"",
  "err": ""
 },
 "jwj6i7-pz": {
  "out": "(3, 3) (6, 6)\n2005",
  "err": ""
 },
 "kgm1d-7g": {
  "out": "something else\nbig",
  "err": ""
 },
 "kvd62-di": {
  "out": "The maximum is 3\nSome(42) None None\ntrue",
  "err": ""
 },
 "lql4xp-dj": {
  "out": "Some(1) None\n999\nSome(10)\nfound at 1",
  "err": ""
 },
 "mdnqw8-g8": {
  "out": "Can't overwrite an existing customized value\nsetting is Some(5)\n2 32 4 16\nfound a string\nSome(\"Hello!\")",
  "err": ""
 },
 "mgusa7-fk": {
  "out": "empty\njust 7\nstarts and ends with 1\n4 and 3 more\n10",
  "err": ""
 },
 "mpbrk8-7r": {
  "out": "inner x: 12\nouter x: 6, spaces: 3, 3600",
  "err": ""
 },
 "mrhpms-b5": {
  "out": "Attention please: an excerpt\nCall me Ishmael",
  "err": ""
 },
 "n0drpu-fw": {
  "out": "9 lines, first: Some(\"I'm nobody! Who are you?\")",
  "err": ""
 },
 "n3ro8t-cw": {
  "out": "[0, 1, 4, 9] 1",
  "err": ""
 },
 "nxnop0-ao": {
  "out": "3 Some(3) None\nw[3] = 4\nw[4] = 5\n[55] 2 Some(56)",
  "err": ""
 },
 "o5xi4n-66": {
  "out": "found 2 x 2\ndone",
  "err": ""
 },
 "ooo9tw-1u": {
  "out": "",
  "err": "error[E0277]: the `?` operator can only be used in a function that returns `Result` or `Option` (or another type that implements `FromResidual`)\n --> src/main.rs:2:30\n  |\n1 | fn main() {\n  | --------- this function should return `Result` or `Option` to accept `?`\n2 |     let n: i32 = \"12\".parse()?;\n  |                              ^ cannot use the `?` operator in a function that returns `()`\n  |\nhelp: consider adding return type\n  |\n1 ~ fn main() -> Result<(), Box<dyn std::error::Error>> {\n2 |     let n: i32 = \"12\".parse()?;\n3 |     println!(\"{n}\");\n4 +     Ok(())\n  |",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "ptf4wx-2j": {
  "out": "",
  "err": "error[E0384]: cannot assign twice to immutable variable `x`\n --> src/main.rs:4:5\n  |\n2 |     let x = 5;\n  |         - first assignment to `x`\n3 |     println!(\"x is {x}\");\n4 |     x = 6;\n  |     ^^^^^ cannot assign twice to immutable variable\n  |\nhelp: consider making this binding mutable\n  |\n2 |     let mut x = 5;\n  |         +++",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "q4nw1o-2n": {
  "out": "",
  "err": "error[E0369]: cannot add `i32` to `Option<i32>`\n --> src/main.rs:4:22\n  |\n4 |     println!(\"{}\", x + y);\n  |                    - ^ - i32\n  |                    |\n  |                    Option<i32>\n  |\nnote: `Option<i32>` does not implement `Add<i32>`\n --> /rustc/2d8144b7880597b6e6d3dfd63a9a9efae3f533d3/library/core/src/option.rs:597:0\n  |\n  = note: `Option<i32>` is defined in another crate",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "q4whzn-4x": {
  "out": "",
  "err": "error[E0382]: use of moved value: `consume`\n --> src/main.rs:8:5\n  |\n7 |     consume();\n  |     --------- `consume` moved due to this call\n8 |     consume();\n  |     ^^^^^^^ value used here after move\n  |\nnote: closure cannot be invoked more than once because it moves the variable `name` out of its environment\n --> src/main.rs:4:21\n  |\n4 |         let owned = name;\n  |                     ^^^^\nnote: this value implements `FnOnce`, which causes it to be moved when called\n --> src/main.rs:7:5\n  |\n7 |     consume();\n  |     ^^^^^^^",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "rrog1s-5b": {
  "out": "nothing at 5",
  "err": "thread 'main' panicked at src/main.rs:7:14:\nindex out of bounds: the len is 3 but the index is 5",
  "kind": "panic",
  "cmp": "nothing at 5\nthen it panics"
 },
 "sh5tm0-c5": {
  "out": "-1 9\n40 20",
  "err": ""
 },
 "shojyq-37": {
  "out": "",
  "err": "error[E0308]: mismatched types\n --> src/main.rs:7:30\n  |\n7 |     let p = Point { x: 5, y: 4.0 };\n  |                              ^^^ expected integer, found floating-point number",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "st3kfx-5z": {
  "out": "len 1",
  "err": "thread 'main' panicked at src/main.rs:7:10:\nRefCell already borrowed",
  "kind": "panic",
  "cmp": "len 1\nthen it panics"
 },
 "sveryo-de": {
  "out": "2 3 11\nRed Blue",
  "err": ""
 },
 "t015u6-5h": {
  "out": "None\n4\n255\nSome(255)",
  "err": ""
 },
 "tbjxq5-54": {
  "out": "",
  "err": "error[E0596]: cannot borrow `c` as mutable, as it is not declared as mutable\n  --> src/main.rs:13:5\n   |\n13 |     c.tick();\n   |     ^ cannot borrow as mutable\n   |\nhelp: consider changing this to be mutable\n   |\n12 |     let mut c = Counter { n: 0 };\n   |         +++",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "u2lpug-f0": {
  "out": "Blue: 25, Red: None\n[(\"Blue\", 25), (\"Red\", 0), (\"Yellow\", 50)]",
  "err": ""
 },
 "u6k3fj-ff": {
  "out": "count after creating a = 1\ncount after creating b = 2\ncount after creating c = 3\ncount after c goes out of scope = 2",
  "err": ""
 },
 "uo22c6-5y": {
  "out": "two\none",
  "err": ""
 },
 "waefhj-9p": {
  "out": "100\ny\n1.5",
  "err": ""
 },
 "wj2kyk-47": {
  "out": "",
  "err": "error[E0382]: borrow of moved value: `a`\n --> src/main.rs:6:16\n  |\n2 |     let a = String::from(\"tic\");\n  |         - move occurs because `a` has type `String`, which does not implement the `Copy` trait\n3 |     let b = String::from(\"tac\");\n4 |     let c = a + \"-\" + &b;\n  |             ------- `a` moved due to usage in operator\n5 |     println!(\"{c} {b}\");\n6 |     println!(\"{a}\");\n  |                ^ value borrowed here after move\n  |\nnote: calling this operator moves the left-hand side\n --> /rustc/2d8144b7880597b6e6d3dfd63a9a9efae3f533d3/library/core/src/ops/arith.rs:91:11\nhelp: consider cloning the value if the performance cost is acceptable\n  |\n4 |     let c = a.clone() + \"-\" + &b;\n  |              ++++++++",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "wt0cbf-63": {
  "out": "7 high",
  "err": ""
 },
 "x78n2x-2o": {
  "out": "",
  "err": "error[E0382]: borrow of moved value: `s1`\n --> src/main.rs:4:16\n  |\n2 |     let s1 = String::from(\"hello\");\n  |         -- move occurs because `s1` has type `String`, which does not implement the `Copy` trait\n3 |     let s2 = s1;\n  |              -- value moved here\n4 |     println!(\"{s1}, world!\");\n  |                ^^ value borrowed here after move\n  |\nhelp: consider cloning the value if the performance cost is acceptable\n  |\n3 |     let s2 = s1.clone();\n  |                ++++++++",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "x80i1r-77": {
  "out": "Got it",
  "err": "thread 'main' panicked at src/main.rs:7:39:\nPlease type a number!: ParseIntError { kind: InvalidDigit }",
  "kind": "panic",
  "cmp": "Got it\nthen it panics"
 },
 "xqu0un-js": {
  "out": "The number 4 is even\nno\nFound an id in range: 5\nFound an id in another range\nFound some other id: 42",
  "err": ""
 },
 "y8yn01-4a": {
  "out": "",
  "err": "error[E0004]: non-exhaustive patterns: `None` not covered\n --> src/main.rs:2:11\n  |\n2 |     match x {\n  |           ^ pattern `None` not covered\n  |\nnote: `Option<i32>` defined here\n --> /rustc/2d8144b7880597b6e6d3dfd63a9a9efae3f533d3/library/core/src/option.rs:597:0\n ::: /rustc/2d8144b7880597b6e6d3dfd63a9a9efae3f533d3/library/core/src/option.rs:601:4\n  |\n  = note: not covered\n  = note: the matched value is of type `Option<i32>`\nhelp: ensure that all possible cases are being handled by adding a match arm with a wildcard pattern or an explicit pattern as shown\n  |\n3 ~         Some(i) => Some(i + 1),\n4 ~         None => todo!(),\n  |",
  "kind": "compile",
  "cmp": "It does not compile"
 },
 "yficj6-1fy": {
  "out": "draft: \"\"\npending: \"\"\npublished: \"I ate a salad for lunch today\"",
  "err": ""
 },
 "ytvlgf-b3": {
  "out": "1: one or two\n3: three to five\n5: three to five\n9: anything\nlate ASCII letter",
  "err": ""
 },
 "ywywxt-f5": {
  "out": "received 'hi'\nreceived 'from'\nreceived 'the'\nreceived 'future'",
  "err": ""
 },
 "z8cht7-3l": {
  "out": "21\n20",
  "err": ""
 }
};
