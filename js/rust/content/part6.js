/*
 * part6.js: lessons 16–18 of "Rust in depth" (chapters 16–18 of the book): fearless concurrency;
 * async and await (with the book's helper crate trpl); object-oriented features and trait objects.
 * The block format is described at the top of part1.js.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = (strings, ...values) => String.raw(strings, ...values).replace(/\\`/g, "`"); // \` writes a backtick

  /* ================================================================ 16. concurrency */
  Course.lessons.push({
    id: "concurrency",
    part: "concurrent",
    book: "16",
    title: "Fearless concurrency: threads, channels and Mutex",
    summary: "Spawn threads, move data into them, pass messages over channels, and share state with `Arc<Mutex<T>>`.",
    intro: "Concurrent code is famous for bugs that appear once in a thousand runs. Rust's ownership and type system catch most of them at compile time: a data race is simply a program that does not compile [@rb_threads; @jung2018]. The traits `Send` and `Sync` are how the compiler knows what may cross or be shared between threads.",
    goals: [
      "start threads with `thread::spawn` and wait for them with `join`",
      "explain why spawned closures need `move`",
      "send values between threads with `mpsc` channels, with several producers",
      "share state with `Mutex<T>` and `Arc<T>`, and know when the lock is released",
      "explain `Send` and `Sync` and why `Rc` can't cross threads",
      "use `thread::scope` to borrow local data in threads",
    ],
    ideas: [
      "Count the words of several texts in parallel, one thread per text, and merge the counts through a channel.",
      "Write a parallel sum of 1 to 100 million with 4 threads and `thread::scope`, each summing a quarter. Compare the time with a single thread in a release build.",
      "Simulate a bank with `Arc<Mutex<HashMap<String, i64>>>` and 10 threads making transfers; check that the total amount never changes.",
    ],
    blocks: [
      { t: "h", id: "threads", text: "Threads" },
      { t: "code", id: "ex-spawn", title: "Spawning and joining", code: C`use std::thread;
use std::time::Duration;

fn main() {
    let handle = thread::spawn(|| {
        for i in 1..=3 {
            println!("hi number {i} from the spawned thread!");
            thread::sleep(Duration::from_millis(1));
        }
    });
    for i in 1..=2 {
        println!("hi number {i} from the main thread!");
        thread::sleep(Duration::from_millis(1));
    }
    handle.join().unwrap();
    println!("both done");
}`, output: "hi number 1 from the main thread!\nhi number 1 from the spawned thread!\nhi number 2 from the main thread!\nhi number 2 from the spawned thread!\nhi number 3 from the spawned thread!\nboth done", varies: "One run (the order of the lines can differ)", after: "The two threads run at the same time, so the order of their lines depends on the operating system's scheduler. `join()` blocks until the thread is finished; without it, the program ends when `main` ends, even if the spawned thread is still busy." },
      { t: "code", id: "ex-no-move", title: "Borrowing into a thread", error: "compile", code: C`use std::thread;

fn main() {
    let v = vec![1, 2, 3];
    let handle = thread::spawn(|| {
        println!("Here's a vector: {v:?}");
    });
    handle.join().unwrap();
}`, after: "The new thread might run longer than `main` and its `v`. The compiler can't prove it won't, so it refuses the borrow and suggests `move`, which gives the vector to the thread." },
      {
        t: "predict",
        id: "pr-move-thread",
        code: C`use std::thread;

fn main() {
    let v = vec![1, 2, 3];
    let handle = thread::spawn(move || v.iter().sum::<i32>());
    let total = handle.join().unwrap();
    println!("{total}");
    println!("{v:?}");
}`,
        options: ["6\n[1, 2, 3]", "6\n[]", "It does not compile", "6\nthen it panics"],
        explain: "`move` gives `v` to the thread, so `main` can't use it afterwards. The thread's result (6) does come back through `join`. Clone the vector first if both need it.",
        tag: "thread-move",
      },
      { t: "code", id: "ex-scope", title: "Scoped threads can borrow", code: C`use std::thread;

fn main() {
    let numbers: Vec<u64> = (1..=1000).collect();
    let mut halves = [0u64; 2];
    thread::scope(|s| {
        let (left, right) = numbers.split_at(numbers.len() / 2);
        let (a, b) = halves.split_at_mut(1);
        s.spawn(move || a[0] = left.iter().sum());
        s.spawn(move || b[0] = right.iter().sum());
    });
    println!("{} + {} = {}", halves[0], halves[1], halves[0] + halves[1]);
}`, after: "`thread::scope` guarantees that every thread spawned in it is finished when the scope ends, so threads may **borrow** local data, even mutably, as long as the borrow rules hold: `split_at_mut` gives two separate mutable parts [@stdscope]." },

      { t: "h", id: "channels", text: "Message passing with channels" },
      { t: "p", text: "*Do not communicate by sharing memory; share memory by communicating.* [@rb_channels] A **channel** has a sending end (`Sender`, transmitter) and a receiving end (`Receiver`). `mpsc` means *multiple producer, single consumer*: you can clone the sender for several threads." },
      { t: "code", id: "ex-channel", title: "Sending values", code: C`use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    let tx2 = tx.clone();
    thread::spawn(move || {
        for word in ["hi", "from", "the", "thread"] {
            tx.send(word.to_string()).unwrap();
        }
    });
    thread::spawn(move || {
        tx2.send(String::from("(second producer)")).unwrap();
    });
    let mut got: Vec<String> = rx.iter().collect();
    got.sort();
    println!("{got:?}");
}`, after: "`send` **moves** the value into the channel: the sending thread can't use it afterwards, so two threads never touch it at once. `rx.recv()` waits for the next value; iterating over `rx` stops when every sender has been dropped. Values of different producers arrive in an unpredictable order, so this example sorts them." },
      {
        t: "predict",
        id: "pr-send-moved",
        code: C`use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    thread::spawn(move || {
        let val = String::from("hi");
        tx.send(val).unwrap();
        println!("sent {val}");
    });
    println!("got {}", rx.recv().unwrap());
}`,
        options: ["sent hi\ngot hi", "got hi\nsent hi", "It does not compile", "got hi"],
        explain: "`send(val)` moves the string into the channel; the receiver may already be changing or dropping it. Using `val` afterwards is *borrow of moved value*.",
        tag: "move",
      },

      { t: "h", id: "mutex", text: "Shared state with Mutex and Arc" },
      { t: "code", id: "ex-mutex", title: "Ten threads, one counter", code: C`use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let counter = Arc::new(Mutex::new(0));
    let mut handles = vec![];
    for _ in 0..10 {
        let counter = Arc::clone(&counter);
        handles.push(thread::spawn(move || {
            let mut num = counter.lock().unwrap();
            *num += 1;
        }));
    }
    for handle in handles {
        handle.join().unwrap();
    }
    println!("Result: {}", *counter.lock().unwrap());
}`, after: "A `Mutex` (*mutual exclusion*) lets one thread at a time reach the data: `lock()` waits for its turn and returns a guard (`MutexGuard`) that acts like `&mut T`. The lock is released when the guard is **dropped**, at the end of the closure here. `Arc` (*atomically reference counted*) is the thread-safe `Rc`, so all threads can own the mutex." },
      { t: "code", id: "ex-rc-thread", title: "Rc can't cross threads", error: "compile", code: C`use std::rc::Rc;
use std::sync::Mutex;
use std::thread;

fn main() {
    let counter = Rc::new(Mutex::new(0));
    let c = Rc::clone(&counter);
    let handle = thread::spawn(move || {
        *c.lock().unwrap() += 1;
    });
    handle.join().unwrap();
}`, after: "`Rc` updates its count without synchronisation, so two threads cloning it at once could corrupt the count. It doesn't implement **`Send`**, and `thread::spawn` requires its closure to be `Send`. The compiler catches it." },
      { t: "note", kind: "deeper", title: "Send and Sync", text: ["A type is **`Send`** when ownership of it may move to another thread, and **`Sync`** when a shared reference `&T` to it may be used from several threads [@rb_sendsync]. Almost all types are both; exceptions are `Rc` (neither), `RefCell` and `Cell` (`Send` but not `Sync`), and raw pointers.", "They are *marker traits*: no methods, and the compiler implements them automatically for types made only of `Send`/`Sync` parts. Implementing them by hand is `unsafe`, because then *you* promise it is safe."] },
      {
        t: "predict",
        id: "pr-guard",
        code: C`use std::sync::Mutex;

fn main() {
    let m = Mutex::new(5);
    {
        let mut num = m.lock().unwrap();
        *num = 6;
    }
    let a = *m.lock().unwrap();
    let b = m.try_lock().is_ok();
    println!("{a} {b}");
}`,
        explain: "The first guard is dropped at the end of its block, so the lock is free again. `*m.lock().unwrap()` copies the 6 out and the temporary guard is dropped at the end of that statement, so `try_lock` succeeds: `6 true`. Had the first guard still been alive, `lock()` in the same thread would wait for ever (a deadlock).",
        tag: "mutex-guard",
      },
      {
        t: "quiz",
        id: "q-threads",
        questions: [
          { q: "Why does `thread::spawn` usually need a `move` closure?", options: ["To make it faster", "The thread may outlive the variables of the current function, so it must own what it uses", "`move` locks the data", "Threads can't read variables"], answer: 1, explain: "A borrow into a thread that could run longer than the owner would dangle. (`thread::scope` is the exception: it guarantees the threads end in time.)", tag: "thread-move" },
          { q: "When is a `Mutex` unlocked?", options: ["When you call `unlock()`", "When the `MutexGuard` returned by `lock()` is dropped", "At the end of `main`", "After every statement"], answer: 1, explain: "The guard unlocks in its `Drop`. Keep guards short-lived (a small block, or a temporary) to avoid holding the lock too long.", tag: "mutex-guard" },
          { q: "Which pair is the thread-safe version of `Rc<RefCell<T>>`?", options: ["`Box<Cell<T>>`", "`Arc<Mutex<T>>`", "`Rc<Mutex<T>>`", "`Arc<RefCell<T>>`"], answer: 1, explain: "`Arc` for shared ownership across threads, `Mutex` (or `RwLock`) for changing the data safely.", tag: "rc-refcell" },
          { q: "What is a deadlock?", options: ["A thread that panicked", "Two (or more) threads that each wait for a lock the other one holds, for ever", "A channel with no receiver", "An `Arc` with count 0"], answer: 1, explain: "Rust prevents data races, not deadlocks. Always take several locks in the same order, and hold them briefly." },
        ],
      },
      {
        t: "bug",
        id: "bug-thread",
        task: "Which line makes this program fail to compile?",
        code: C`use std::sync::Mutex;
use std::thread;

fn main() {
    let total = Mutex::new(0);
    let mut handles = vec![];
    for i in 1..=3 {
        handles.push(thread::spawn(move || {
            *total.lock().unwrap() += i;
        }));
    }
    for h in handles {
        h.join().unwrap();
    }
}`,
        line: 8,
        explain: "The first `move` closure takes ownership of `total`; the next round of the loop has no `total` left to move (*use of moved value*). Share it with `let total = Arc::new(Mutex::new(0));` and give each thread an `Arc::clone(&total)`.",
        fixed: C`use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let total = Arc::new(Mutex::new(0));
    let mut handles = vec![];
    for i in 1..=3 {
        let total = Arc::clone(&total);
        handles.push(thread::spawn(move || {
            *total.lock().unwrap() += i;
        }));
    }
    for h in handles {
        h.join().unwrap();
    }
    println!("{}", *total.lock().unwrap());
}`,
        tag: "thread-move",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-par-sum",
        title: "A parallel sum",
        task: "Write `parallel_sum(data: &[u64], threads: usize) -> u64` that splits the data into `threads` chunks (the last may be shorter), sums each chunk in its own thread with `thread::scope`, and adds up the results.",
        starter: C`use std::thread;

fn parallel_sum(data: &[u64], threads: usize) -> u64 {
    todo!()
}`,
        tests: C`fn main() {
    let data: Vec<u64> = (1..=10_000).collect();
    assert_eq!(parallel_sum(&data, 4), 50_005_000);
    assert_eq!(parallel_sum(&data, 3), 50_005_000);
    assert_eq!(parallel_sum(&data, 1), 50_005_000);
    assert_eq!(parallel_sum(&[1, 2, 3], 8), 6);
    assert_eq!(parallel_sum(&[], 2), 0);
    println!("All tests passed.");
}`,
        hints: ["Chunk size: `data.len().div_ceil(threads).max(1)`; `data.chunks(size)` gives the parts.", "In the scope: spawn one thread per chunk and collect the handles; `s.spawn(move || chunk.iter().sum::<u64>())`, then `handles.into_iter().map(|h| h.join().unwrap()).sum()`."],
        solution: C`use std::thread;

fn parallel_sum(data: &[u64], threads: usize) -> u64 {
    let size = data.len().div_ceil(threads.max(1)).max(1);
    thread::scope(|s| {
        let handles: Vec<_> = data.chunks(size).map(|chunk| s.spawn(move || chunk.iter().sum::<u64>())).collect();
        handles.into_iter().map(|h| h.join().unwrap()).sum()
    })
}`,
        explainSolution: "`thread::scope` returns the value of its closure. The `collect` into a `Vec` matters: without it, the lazy iterator would spawn a thread and wait for it one at a time, which is not parallel at all.",
      },
      {
        t: "exercise",
        id: "ex-workers",
        title: "Workers and a channel",
        task: "Write `square_all(numbers: Vec<i32>, workers: usize) -> Vec<i32>`: start `workers` threads, give each a share of the numbers (worker `w` takes the items at positions `w`, `w + workers`, …), let them send `(position, square)` back over **one** channel, and build the result in the original order.",
        starter: C`use std::sync::mpsc;
use std::thread;

fn square_all(numbers: Vec<i32>, workers: usize) -> Vec<i32> {
    todo!()
}`,
        tests: C`fn main() {
    assert_eq!(square_all(vec![1, 2, 3, 4, 5], 2), vec![1, 4, 9, 16, 25]);
    assert_eq!(square_all((1..=100).collect(), 7), (1..=100).map(|x| x * x).collect::<Vec<_>>());
    assert_eq!(square_all(vec![], 3), vec![]);
    println!("All tests passed.");
}`,
        hints: ["Each worker needs its own copy of what it uses: clone the `Sender`, and give it its own `Vec<(usize, i32)>` of positions and numbers.", "Drop the original `tx` before reading, or `rx.iter()` never ends. Then `let mut out = vec![0; n]; for (i, sq) in rx { out[i] = sq; }`."],
        solution: C`use std::sync::mpsc;
use std::thread;

fn square_all(numbers: Vec<i32>, workers: usize) -> Vec<i32> {
    let n = numbers.len();
    let (tx, rx) = mpsc::channel();
    for w in 0..workers {
        let tx = tx.clone();
        let mine: Vec<(usize, i32)> = numbers.iter().copied().enumerate().skip(w).step_by(workers).collect();
        thread::spawn(move || {
            for (i, x) in mine {
                tx.send((i, x * x)).unwrap();
            }
        });
    }
    drop(tx);
    let mut out = vec![0; n];
    for (i, sq) in rx {
        out[i] = sq;
    }
    out
}`,
        explainSolution: "The loop `for (i, sq) in rx` ends when every `Sender` is gone: the clones are dropped when their threads finish, and the original by the explicit `drop(tx)`.",
      },
      { t: "links", items: [["The book, chapter 16", "https://doc.rust-lang.org/book/ch16-00-concurrency.html", "Fearless concurrency"]] },
    ],
  });

  /* ================================================================ 17. async */
  Course.lessons.push({
    id: "async",
    part: "concurrent",
    book: "17",
    title: "Async and await: futures, tasks and streams",
    summary: "Futures that do nothing until awaited, a runtime to drive them, `join` and `select`, async channels, and streams.",
    intro: "Threads are one way to do several things at once. **Async** is another: many tasks share a few threads, and a task gives up its turn whenever it waits (for the network, a timer, a message). It shines when a program mostly waits, like a server with thousands of connections. Rust's async is built on **futures**: values that will be ready later.",
    goals: [
      "explain futures, `async fn` and `.await`, and that futures are lazy",
      "run futures with a runtime (`trpl::block_on`, the book's wrapper around Tokio)",
      "run futures concurrently with `join` and pick the first with `select`",
      "spawn tasks and use async channels",
      "explain why a busy task should `yield_now`, and what `Pin` is for",
      "process a stream of values with `StreamExt`",
    ],
    ideas: [
      "Write an async `timeout(future, ms)` with `trpl::select` and `trpl::sleep` that returns `Err` when the future is too slow.",
      "Simulate three downloads with different `sleep` times and print them in the order they finish, using `join_all`.",
      "Make a stream of the numbers 1 to 20, keep the multiples of 3, and print them with a small delay between them.",
    ],
    blocks: [
      { t: "h", id: "futures", text: "Futures and async fn" },
      { t: "p", text: "An `async fn` doesn't run when you call it: it returns a **future**, a value that implements the `Future` trait [@rb_async]. Only when you `.await` it (inside another async function) does it make progress. At the top, a **runtime** drives the futures. The standard library has the `Future` trait but no runtime; the book uses its small crate `trpl`, which wraps the popular runtime Tokio. Add `trpl = \"0.3\"` to `[dependencies]`." },
      { t: "code", id: "ex-async-basic", title: "A first async program", deps: ["trpl"], code: C`async fn fetch_title(page: u32) -> String {
    trpl::sleep(std::time::Duration::from_millis(10)).await;
    format!("Title of page {page}")
}

fn main() {
    trpl::block_on(async {
        let future = fetch_title(1);
        println!("made the future, nothing ran yet");
        let title = future.await;
        println!("{title}");
    });
}`, after: "`trpl::block_on` starts a runtime and runs one future until it is done. `fn main` itself can't be `async` without a macro like `#[tokio::main]`, which does the same thing for you." },
      {
        t: "predict",
        id: "pr-lazy-future",
        deps: ["trpl"],
        code: C`async fn say(word: &str) {
    println!("{word}");
}

fn main() {
    trpl::block_on(async {
        let a = say("one");
        let b = say("two");
        b.await;
        a.await;
        say("three");
    });
}`,
        options: ["one\ntwo\nthree", "two\none\nthree", "two\none", "one\ntwo"],
        explain: "Calling `say` only makes a future. `b` is awaited first, so `two` prints first, then `one`. The last `say(\"three\")` is never awaited, so it never runs (the compiler warns: *futures do nothing unless you `.await` or poll them*).",
        tag: "async-lazy",
      },

      { t: "h", id: "concurrency", text: "Running futures concurrently" },
      { t: "code", id: "ex-join", title: "join: wait for both", deps: ["trpl"], code: C`use std::time::Duration;

fn main() {
    trpl::block_on(async {
        let fut1 = async {
            for i in 1..=3 {
                println!("hi number {i} from the first task!");
                trpl::sleep(Duration::from_millis(50)).await;
            }
        };
        let fut2 = async {
            for i in 1..=3 {
                println!("hi number {i} from the second task!");
                trpl::sleep(Duration::from_millis(50)).await;
            }
        };
        trpl::join(fut1, fut2).await;
    });
}`, after: "`trpl::join` polls both futures, giving each a turn whenever the other is waiting, and finishes when both are done. `join` is *fair*: it checks them in turn, so the output alternates. Everything runs on one thread here." },
      { t: "code", id: "ex-channel-async", title: "An async channel", deps: ["trpl"], code: C`use std::time::Duration;

fn main() {
    trpl::block_on(async {
        let (tx, mut rx) = trpl::channel();
        let tx_fut = async move {
            for val in ["hi", "from", "the", "future"] {
                tx.send(val.to_string()).unwrap();
                trpl::sleep(Duration::from_millis(20)).await;
            }
        };
        let rx_fut = async {
            while let Some(value) = rx.recv().await {
                println!("received '{value}'");
            }
        };
        trpl::join(tx_fut, rx_fut).await;
    });
}`, after: "`rx.recv().await` waits for the next message without blocking the thread. The loop ends when `recv` returns `None`, which happens once the sender is dropped: that's why the sending block is `async move`. Without `move`, `tx` would live until the end of `block_on` and the loop would wait for ever." },
      { t: "code", id: "ex-select", title: "select: the first one wins", deps: ["trpl"], code: C`use std::time::Duration;
use trpl::Either;

async fn slow(name: &str, ms: u64) -> &str {
    trpl::sleep(Duration::from_millis(ms)).await;
    name
}

fn main() {
    trpl::block_on(async {
        match trpl::select(slow("tortoise", 200), slow("hare", 20)).await {
            Either::Left(a) => println!("{a} wins"),
            Either::Right(b) => println!("{b} wins"),
        }
        let timeout = trpl::sleep(Duration::from_millis(30));
        match trpl::select(slow("download", 500), timeout).await {
            Either::Left(_) => println!("downloaded"),
            Either::Right(()) => println!("timed out"),
        }
    });
}`, after: "`select` returns as soon as **one** future is ready, as `Either::Left` or `Either::Right`, and drops the other (cancelling it). Combined with `sleep` it gives you a timeout." },
      { t: "note", kind: "warn", title: "Don't block the runtime", text: ["Futures only switch at an `.await`. A long computation with no `.await` in it (or a call to the blocking `std::thread::sleep`) keeps the whole thread busy and starves the other tasks. Put `trpl::yield_now().await` in long loops to give others a turn, or move heavy work to a thread (`tokio::task::spawn_blocking` in Tokio)."] },
      { t: "code", id: "ex-spawn-task", title: "Tasks", deps: ["trpl"], code: C`use std::time::Duration;

fn main() {
    trpl::block_on(async {
        let handle = trpl::spawn_task(async {
            trpl::sleep(Duration::from_millis(10)).await;
            21 * 2
        });
        let futures: Vec<_> = (1..=3).map(|i| async move { i * 10 }).collect();
        let results = trpl::join_all(futures).await;
        println!("{results:?}");
        println!("task gave {}", handle.await.unwrap());
    });
}`, after: "`spawn_task` hands a future to the runtime as an independent **task** (like `thread::spawn`, but much cheaper: thousands of tasks are fine). `join_all` waits for a whole collection of futures of the same type." },

      { t: "h", id: "pin", text: "Under the hood: Future, poll and Pin" },
      { t: "code", id: "ex-future-trait", title: "The Future trait", run: false, code: C`pub trait Future {
    type Output;
    fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output>;
}

pub enum Poll<T> {
    Ready(T),
    Pending,
}` },
      { t: "p", text: "The runtime calls `poll`. A future answers `Pending` (and arranges, through the `Context`, to be woken when it can go on) or `Ready(value)`. The compiler turns every `async` block into a **state machine**: an enum with one state per `.await` point, holding the local variables that live across it." },
      { t: "p", text: "Such a state machine may hold references to its *own* fields. Moving it in memory would break those references, so `poll` takes it as `Pin<&mut Self>`: a **pinned** value promises not to move again [@stdpin]. Most types don't care (they are `Unpin`). You meet `Pin` when you store futures yourself, for example in a `Vec<Pin<Box<dyn Future<Output = ()>>>>`; `Box::pin(fut)` or the `pin!` macro pins a future." },

      { t: "h", id: "streams", text: "Streams" },
      { t: "code", id: "ex-stream", title: "An async iterator", deps: ["trpl"], code: C`use trpl::StreamExt;

fn main() {
    trpl::block_on(async {
        let values = 1..=10;
        let stream = trpl::stream_from_iter(values).filter(|v| v % 3 == 0).map(|v| v * 2);
        let mut stream = std::pin::pin!(stream);
        while let Some(value) = stream.next().await {
            println!("The value was: {value}");
        }
    });
}`, after: "A **stream** is to `Iterator` what a future is to a value: a sequence whose items arrive over time (messages, lines from a socket, ticks of a timer). The `StreamExt` trait gives it `next`, `map`, `filter`, `take`, `timeout`, … much like iterators." },
      {
        t: "quiz",
        id: "q-async",
        questions: [
          { q: "What does calling an `async fn` without `.await` do?", options: ["Runs it in the background", "Creates a future and nothing else", "Runs it immediately and returns the value", "Starts a new thread"], answer: 1, explain: "Futures are lazy: they only make progress when polled, through `.await` or a runtime.", tag: "async-lazy" },
          { q: "When do two futures in `trpl::join` switch turns?", options: ["After every line", "At each `.await` where one of them has to wait", "Every 10 milliseconds", "Never: they run one after the other"], answer: 1, explain: "Async is cooperative: a task only gives up the thread at an await point.", tag: "async-lazy" },
          { q: "Async or threads for a server handling 10,000 mostly idle connections?", options: ["Threads: one per connection", "Async: tasks are cheap and the work is mostly waiting", "Neither", "It makes no difference"], answer: 1, explain: "Waiting is where async shines. For heavy computation, threads (or both together) fit better." },
          { q: "Why does `poll` take `Pin<&mut Self>`?", options: ["For speed", "An async state machine may point into itself; pinning promises it won't be moved", "To lock it like a `Mutex`", "So it can't be awaited twice"], answer: 1, explain: "Moving a self-referential value would leave its internal references pointing at the old place." },
        ],
      },
      {
        t: "bug",
        id: "bug-await",
        task: "The program never prints `done`: the receiving loop waits for ever. Which line causes that?",
        kind: "logic",
        code: C`fn main() {
    trpl::block_on(async {
        let (tx, mut rx) = trpl::channel();
        let tx_fut = async {
            tx.send(1).unwrap();
            tx.send(2).unwrap();
        };
        let rx_fut = async {
            while let Some(v) = rx.recv().await {
                println!("{v}");
            }
        };
        trpl::join(tx_fut, rx_fut).await;
        println!("done");
    });
}`,
        line: 4,
        explain: "Without `move`, the block only borrows `tx`, so the sender lives on until the end of the outer block. `recv` keeps waiting for more messages that never come. `async move { … }` moves `tx` into the block, and it is dropped when the block is done.",
        tag: "async-lazy",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-timeout",
        title: "A timeout",
        deps: ["trpl"],
        task: "Write `async fn timeout<F: std::future::Future>(future: F, max: Duration) -> Result<F::Output, Duration>` that returns `Ok(output)` when the future finishes in time, and `Err(max)` otherwise. Use `trpl::select` and `trpl::sleep`.",
        starter: C`use std::time::Duration;
use trpl::Either;

async fn timeout<F: std::future::Future>(future: F, max: Duration) -> Result<F::Output, Duration> {
    todo!()
}`,
        tests: C`fn main() {
    trpl::block_on(async {
        let fast = async {
            trpl::sleep(Duration::from_millis(5)).await;
            "fast"
        };
        assert_eq!(timeout(fast, Duration::from_millis(200)).await, Ok("fast"));
        let slow = async {
            trpl::sleep(Duration::from_millis(500)).await;
            "slow"
        };
        assert_eq!(timeout(slow, Duration::from_millis(20)).await, Err(Duration::from_millis(20)));
        println!("All tests passed.");
    });
}`,
        hints: ["`match trpl::select(future, trpl::sleep(max)).await { Either::Left(output) => …, Either::Right(_) => … }`"],
        solution: C`use std::time::Duration;
use trpl::Either;

async fn timeout<F: std::future::Future>(future: F, max: Duration) -> Result<F::Output, Duration> {
    match trpl::select(future, trpl::sleep(max)).await {
        Either::Left(output) => Ok(output),
        Either::Right(_) => Err(max),
    }
}`,
      },
      {
        t: "exercise",
        id: "ex-join-all",
        title: "Download simulation",
        deps: ["trpl"],
        task: "Write `async fn download_all(sizes: Vec<u64>) -> (Vec<String>, Vec<usize>)`. Each download `i` *takes* `sizes[i]` milliseconds (`trpl::sleep`) and returns `file i (N ms)`. Return the results in the original order (use `join_all`), **and** the order in which they finished (record the index into a shared `Vec` behind a `std::sync::Mutex` or a `RefCell` when each one is done).",
        starter: C`use std::cell::RefCell;
use std::time::Duration;

async fn download_all(sizes: Vec<u64>) -> (Vec<String>, Vec<usize>) {
    todo!()
}`,
        tests: C`fn main() {
    trpl::block_on(async {
        let (results, order) = download_all(vec![60, 10, 35]).await;
        assert_eq!(results, vec!["file 0 (60 ms)", "file 1 (10 ms)", "file 2 (35 ms)"]);
        assert_eq!(order, vec![1, 2, 0]);
        println!("All tests passed.");
    });
}`,
        hints: ["`let finished = RefCell::new(Vec::new());` then make a `Vec` of futures with `sizes.iter().enumerate().map(|(i, &ms)| { let finished = &finished; async move { … } })`.", "Inside each: sleep, then `finished.borrow_mut().push(i);` and return the string. At the end `(trpl::join_all(futures).await, finished.into_inner())`."],
        solution: C`use std::cell::RefCell;
use std::time::Duration;

async fn download_all(sizes: Vec<u64>) -> (Vec<String>, Vec<usize>) {
    let finished = RefCell::new(Vec::new());
    let futures: Vec<_> = sizes
        .iter()
        .enumerate()
        .map(|(i, &ms)| {
            let finished = &finished;
            async move {
                trpl::sleep(Duration::from_millis(ms)).await;
                finished.borrow_mut().push(i);
                format!("file {i} ({ms} ms)")
            }
        })
        .collect();
    let results = trpl::join_all(futures).await;
    (results, finished.into_inner())
}`,
        explainSolution: "All futures here run on one thread, so a `RefCell` is enough; the borrow is short and never held across an `.await`.",
      },
      { t: "links", items: [["The book, chapter 17", "https://doc.rust-lang.org/book/ch17-00-async-await.html", "Fundamentals of asynchronous programming"], ["Asynchronous Programming in Rust", "https://rust-lang.github.io/async-book/", "the async book, for more depth"]] },
    ],
  });

  /* ================================================================ 18. OOP */
  Course.lessons.push({
    id: "oop",
    part: "concurrent",
    book: "18",
    title: "Object-oriented features: trait objects and state",
    summary: "Encapsulation without inheritance, polymorphism with `dyn Trait`, and two ways to write the state pattern.",
    intro: "Is Rust object-oriented? It has objects (structs with methods) and encapsulation (privacy), but no inheritance of data [@rb_oop]. For polymorphism it offers generics (decided at compile time) and **trait objects** (decided at run time). This lesson shows both, and how a classic OO design pattern looks in Rust.",
    goals: [
      "use privacy to hide how a type works",
      "store values of different types that share a trait in a `Vec<Box<dyn Trait>>`",
      "explain static versus dynamic dispatch, and the cost of a vtable",
      "know when a trait can be used as `dyn` (dyn compatibility)",
      "implement the state pattern with trait objects, and with types instead",
    ],
    ideas: [
      "Make a little drawing program: a `Vec<Box<dyn Shape>>` with circles, squares and text, each with `draw(&self) -> String` and `area(&self)`.",
      "Write a plugin system: a trait `Command { fn name(&self) -> &str; fn run(&mut self, args: &[&str]) -> String; }` and a `HashMap<String, Box<dyn Command>>`.",
      "Model a traffic light or a vending machine twice: once with a `state: Box<dyn State>` field and once with a separate type per state.",
    ],
    blocks: [
      { t: "h", id: "encapsulation", text: "Encapsulation" },
      { t: "code", id: "ex-averaged", title: "A list that knows its average", code: C`pub struct AveragedCollection {
    list: Vec<i32>,
    average: f64,
}

impl AveragedCollection {
    pub fn new() -> Self {
        Self { list: vec![], average: 0.0 }
    }
    pub fn add(&mut self, value: i32) {
        self.list.push(value);
        self.update_average();
    }
    pub fn remove(&mut self) -> Option<i32> {
        let result = self.list.pop();
        self.update_average();
        result
    }
    pub fn average(&self) -> f64 {
        self.average
    }
    fn update_average(&mut self) {
        let total: i32 = self.list.iter().sum();
        self.average = if self.list.is_empty() { 0.0 } else { total as f64 / self.list.len() as f64 };
    }
}

fn main() {
    let mut c = AveragedCollection::new();
    for v in [3, 4, 8] {
        c.add(v);
    }
    println!("{}", c.average());
    c.remove();
    println!("{}", c.average());
}`, after: "The fields are private, so outside code can't change `list` without updating `average`. The cached average can never be wrong, and the inside can change later (to a `HashSet`, say) without breaking any user." },
      { t: "p", text: "There is no inheritance of fields. To share **behaviour**, Rust uses traits with default methods (lesson 10). To share **data**, put a struct inside another (composition). Many OO designers prefer composition anyway." },

      { t: "h", id: "trait-objects", text: "Trait objects" },
      { t: "code", id: "ex-gui", title: "A GUI with components of different types", code: C`pub trait Draw {
    fn draw(&self) -> String;
}

pub struct Screen {
    pub components: Vec<Box<dyn Draw>>,
}

impl Screen {
    pub fn run(&self) {
        for component in self.components.iter() {
            println!("{}", component.draw());
        }
    }
}

struct Button {
    label: String,
}

struct SelectBox {
    options: Vec<String>,
}

impl Draw for Button {
    fn draw(&self) -> String {
        format!("[ {} ]", self.label)
    }
}

impl Draw for SelectBox {
    fn draw(&self) -> String {
        format!("<{}>", self.options.join("|"))
    }
}

fn main() {
    let screen = Screen {
        components: vec![
            Box::new(SelectBox { options: vec![String::from("Yes"), String::from("Maybe"), String::from("No")] }),
            Box::new(Button { label: String::from("OK") }),
        ],
    };
    screen.run();
}`, after: "`dyn Draw` is a **trait object**: some value of a type that implements `Draw`, decided while the program runs. It must sit behind a pointer (`Box<dyn Draw>`, `&dyn Draw`), because different types have different sizes. A generic `Screen<T: Draw>` with `Vec<T>` would only hold **one** type of component." },
      { t: "note", kind: "deeper", title: "Static and dynamic dispatch", text: ["With generics, the compiler knows the exact type and calls the method directly (*static dispatch*); it can even inline it. With `dyn Trait`, the pointer is *fat*: it holds the data's address and the address of a **vtable**, a table with the type's methods. Each call looks the method up there (*dynamic dispatch*): a little slower, and no inlining, but one piece of code works for any type.", "A trait can be used as `dyn` only if it is *dyn compatible* (once called *object safe*): roughly, its methods don't return `Self` and have no generic type parameters, because the vtable needs one fixed entry per method [@refdyn]."] },
      {
        t: "predict",
        id: "pr-dyn",
        code: C`trait Speak {
    fn name(&self) -> String;
    fn speak(&self) -> String {
        format!("{} makes a sound", self.name())
    }
}

struct Dog;
struct Cat;

impl Speak for Dog {
    fn name(&self) -> String {
        "Dog".into()
    }
    fn speak(&self) -> String {
        "Woof".into()
    }
}

impl Speak for Cat {
    fn name(&self) -> String {
        "Cat".into()
    }
}

fn main() {
    let animals: Vec<Box<dyn Speak>> = vec![Box::new(Cat), Box::new(Dog)];
    for a in &animals {
        println!("{}", a.speak());
    }
}`,
        explain: "The vtable of each type is used: `Cat` has no `speak` of its own, so it gets the default method, which calls `Cat`'s `name`. `Dog` overrides `speak`.",
        tag: "dyn-trait",
      },
      {
        t: "predict",
        id: "pr-generic-vec",
        code: C`trait Draw {
    fn draw(&self) -> String;
}

struct A;
struct B;

impl Draw for A {
    fn draw(&self) -> String {
        "A".into()
    }
}

impl Draw for B {
    fn draw(&self) -> String {
        "B".into()
    }
}

fn draw_all<T: Draw>(items: Vec<T>) {
    for i in items {
        println!("{}", i.draw());
    }
}

fn main() {
    draw_all(vec![A, B]);
}`,
        options: ["A\nB", "It does not compile", "A\nA", "B\nB"],
        explain: "A generic `T` is **one** type per call: a `Vec<T>` can't hold an `A` and a `B`. *Mismatched types*: the vector starts as `Vec<A>`. Use `Vec<Box<dyn Draw>>` for a mix.",
        tag: "dyn-trait",
      },

      { t: "h", id: "state", text: "The state pattern" },
      { t: "p", text: "A blog post goes from draft to *pending review* to published, and only a published post shows its content. In the classic **state pattern**, the post holds a state object, and the state object decides what each action does." },
      { t: "code", id: "ex-state", title: "State with trait objects", code: C`pub struct Post {
    state: Option<Box<dyn State>>,
    content: String,
}

impl Post {
    pub fn new() -> Post {
        Post { state: Some(Box::new(Draft {})), content: String::new() }
    }
    pub fn add_text(&mut self, text: &str) {
        self.content.push_str(text);
    }
    pub fn content(&self) -> &str {
        self.state.as_ref().unwrap().content(self)
    }
    pub fn request_review(&mut self) {
        if let Some(s) = self.state.take() {
            self.state = Some(s.request_review())
        }
    }
    pub fn approve(&mut self) {
        if let Some(s) = self.state.take() {
            self.state = Some(s.approve())
        }
    }
}

trait State {
    fn request_review(self: Box<Self>) -> Box<dyn State>;
    fn approve(self: Box<Self>) -> Box<dyn State>;
    fn content<'a>(&self, _post: &'a Post) -> &'a str {
        ""
    }
}

struct Draft {}
struct PendingReview {}
struct Published {}

impl State for Draft {
    fn request_review(self: Box<Self>) -> Box<dyn State> {
        Box::new(PendingReview {})
    }
    fn approve(self: Box<Self>) -> Box<dyn State> {
        self
    }
}

impl State for PendingReview {
    fn request_review(self: Box<Self>) -> Box<dyn State> {
        self
    }
    fn approve(self: Box<Self>) -> Box<dyn State> {
        Box::new(Published {})
    }
}

impl State for Published {
    fn request_review(self: Box<Self>) -> Box<dyn State> {
        self
    }
    fn approve(self: Box<Self>) -> Box<dyn State> {
        self
    }
    fn content<'a>(&self, post: &'a Post) -> &'a str {
        &post.content
    }
}

fn main() {
    let mut post = Post::new();
    post.add_text("I ate a salad for lunch today");
    println!("draft: {:?}", post.content());
    post.request_review();
    println!("pending: {:?}", post.content());
    post.approve();
    println!("published: {:?}", post.content());
}`, after: "`self: Box<Self>` means the method takes ownership of the boxed state, so the old state is used up when it turns into the new one. `Option::take()` moves the state out of the field and leaves `None` for a moment, because Rust never allows a field to be left empty." },
      { t: "code", id: "ex-state-types", title: "State as types", code: C`pub struct DraftPost {
    content: String,
}

pub struct PendingReviewPost {
    content: String,
}

pub struct Post {
    content: String,
}

impl Post {
    pub fn new() -> DraftPost {
        DraftPost { content: String::new() }
    }
    pub fn content(&self) -> &str {
        &self.content
    }
}

impl DraftPost {
    pub fn add_text(&mut self, text: &str) {
        self.content.push_str(text);
    }
    pub fn request_review(self) -> PendingReviewPost {
        PendingReviewPost { content: self.content }
    }
}

impl PendingReviewPost {
    pub fn approve(self) -> Post {
        Post { content: self.content }
    }
}

fn main() {
    let mut post = Post::new();
    post.add_text("I ate a salad for lunch today");
    let post = post.request_review();
    let post = post.approve();
    println!("{}", post.content());
}`, after: "Here each state is its own **type**, and the transitions consume one type and return the next. A draft has no `content` method at all, so showing an unpublished post is a *compile* error instead of an empty string. This is less OO, more Rust: let the type system enforce the rules." },
      {
        t: "quiz",
        id: "q-oop",
        questions: [
          { q: "Why must a trait object be behind a pointer like `Box<dyn Draw>`?", options: ["For speed", "Its size isn't known at compile time: different types have different sizes", "To make it mutable", "Because traits can't be on the stack"], answer: 1, explain: "`dyn Draw` is *unsized*; a `Box` or reference has a fixed size (two pointers: data and vtable).", tag: "dyn-trait" },
          { q: "What does Rust use instead of inheriting fields from a parent struct?", options: ["`extends`", "Composition (a struct inside a struct) and traits with default methods", "Macros only", "`unsafe`"], answer: 1, explain: "Behaviour is shared through traits, data through composition." },
          { q: "Which trait can **not** be used as `dyn Trait`?", options: ["`trait Shape { fn area(&self) -> f64; }`", "`trait Clone2 { fn clone2(&self) -> Self; }`", "`trait Named { fn name(&self) -> String; }`", "`trait Run { fn run(&mut self); }`"], answer: 1, explain: "A method returning `Self` can't be called on a trait object: the caller wouldn't know the size of the result.", tag: "dyn-trait" },
        ],
      },
      {
        t: "bug",
        id: "bug-dyn",
        task: "Which line doesn't compile?",
        code: C`trait Shape {
    fn area(&self) -> f64;
}

struct Square(f64);

impl Shape for Square {
    fn area(&self) -> f64 {
        self.0 * self.0
    }
}

fn main() {
    let shapes: Vec<dyn Shape> = vec![Square(2.0)];
    println!("{}", shapes[0].area());
}`,
        line: 14,
        explain: "A `Vec` needs items of a known size, and `dyn Shape` has none. Box them: `let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Square(2.0))];`.",
        fixed: C`trait Shape {
    fn area(&self) -> f64;
}

struct Square(f64);

impl Shape for Square {
    fn area(&self) -> f64 {
        self.0 * self.0
    }
}

fn main() {
    let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Square(2.0))];
    println!("{}", shapes[0].area());
}`,
        tag: "dyn-trait",
      },

      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "ex-shapes",
        title: "A list of shapes",
        task: "Write a trait `Shape` with `area(&self) -> f64` and `name(&self) -> String`, structs `Circle { r: f64 }` and `Rect { w: f64, h: f64 }`, and `fn total_area(shapes: &[Box<dyn Shape>]) -> f64` and `fn largest(shapes: &[Box<dyn Shape>]) -> Option<String>` (the name of the one with the largest area).",
        starter: C`trait Shape {
    // area and name
}

struct Circle {
    r: f64,
}

struct Rect {
    w: f64,
    h: f64,
}`,
        starterCompiles: false,
        tests: C`fn main() {
    let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Rect { w: 2.0, h: 3.0 }), Box::new(Circle { r: 1.5 }), Box::new(Rect { w: 1.0, h: 1.0 })];
    let total = total_area(&shapes);
    assert!((total - (6.0 + std::f64::consts::PI * 2.25 + 1.0)).abs() < 1e-9);
    assert_eq!(largest(&shapes), Some(String::from("circle")));
    assert_eq!(largest(&[]), None);
    assert_eq!(shapes[0].name(), "rectangle");
    println!("All tests passed.");
}`,
        hints: ["`impl Shape for Circle { fn area(&self) -> f64 { std::f64::consts::PI * self.r * self.r } fn name(&self) -> String { \"circle\".to_string() } }`", "`largest`: `shapes.iter().max_by(|a, b| a.area().total_cmp(&b.area())).map(|s| s.name())` — floats have no `Ord`, so `max` alone doesn't work."],
        solution: C`trait Shape {
    fn area(&self) -> f64;
    fn name(&self) -> String;
}

struct Circle {
    r: f64,
}

struct Rect {
    w: f64,
    h: f64,
}

impl Shape for Circle {
    fn area(&self) -> f64 {
        std::f64::consts::PI * self.r * self.r
    }
    fn name(&self) -> String {
        "circle".to_string()
    }
}

impl Shape for Rect {
    fn area(&self) -> f64 {
        self.w * self.h
    }
    fn name(&self) -> String {
        "rectangle".to_string()
    }
}

fn total_area(shapes: &[Box<dyn Shape>]) -> f64 {
    shapes.iter().map(|s| s.area()).sum()
}

fn largest(shapes: &[Box<dyn Shape>]) -> Option<String> {
    shapes.iter().max_by(|a, b| a.area().total_cmp(&b.area())).map(|s| s.name())
}`,
      },
      {
        t: "exercise",
        id: "ex-turnstile",
        title: "A turnstile as types",
        task: "Model a turnstile with two types: `Locked` and `Unlocked`, each with a field `coins: u32` (how many coins were paid in total). `Locked::new()` starts at 0; `Locked::coin(self) -> Unlocked` adds a coin; `Unlocked::push(self) -> Locked` lets one person through. A `Locked` has no `push`, and an `Unlocked` has no `coin`: wrong use doesn't compile.",
        starter: C`struct Locked {
    coins: u32,
}

struct Unlocked {
    coins: u32,
}

// impl blocks here`,
        starterCompiles: false,
        tests: C`fn main() {
    let gate = Locked::new();
    let gate = gate.coin();
    let gate = gate.push();
    let gate = gate.coin().push().coin();
    assert_eq!(gate.coins, 3);
    let gate: Locked = gate.push();
    assert_eq!(gate.coins, 3);
    println!("All tests passed.");
}`,
        hints: ["`impl Locked { fn new() -> Locked { Locked { coins: 0 } } fn coin(self) -> Unlocked { Unlocked { coins: self.coins + 1 } } }`"],
        solution: C`struct Locked {
    coins: u32,
}

struct Unlocked {
    coins: u32,
}

impl Locked {
    fn new() -> Locked {
        Locked { coins: 0 }
    }
    fn coin(self) -> Unlocked {
        Unlocked { coins: self.coins + 1 }
    }
}

impl Unlocked {
    fn push(self) -> Locked {
        Locked { coins: self.coins }
    }
}`,
        explainSolution: "Because each method takes `self` by value, an old state can't be used again after a transition: `gate.coin()` uses up the locked gate.",
      },
      { t: "links", items: [["The book, chapter 18", "https://doc.rust-lang.org/book/ch18-00-oop.html", "Object-oriented programming features"]] },
    ],
  });
})();
