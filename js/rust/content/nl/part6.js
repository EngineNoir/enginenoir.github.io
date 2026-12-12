/* Dutch version of ../part6.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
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
    title: "Fearless concurrency: threads, channels en Mutex",
    summary: "Start threads, verplaats data erin, geef berichten door via channels, en deel toestand met `Arc<Mutex<T>>`.",
    intro: "Code die dingen tegelijk doet, staat bekend om bugs die één keer op de duizend runs opduiken. Het ownership- en typesysteem van Rust vangt de meeste daarvan al tijdens het compileren: een data race is gewoon een programma dat niet compileert [@rb_threads; @jung2018]. Via de traits `Send` en `Sync` weet de compiler wat tussen threads mag worden doorgegeven of gedeeld.",
    goals: [
      "threads starten met `thread::spawn` en erop wachten met `join`",
      "uitleggen waarom gestarte closures `move` nodig hebben",
      "waarden tussen threads versturen met `mpsc`-channels, met meerdere producers",
      "toestand delen met `Mutex<T>` en `Arc<T>`, en weten wanneer de lock wordt vrijgegeven",
      "`Send` en `Sync` uitleggen, en waarom `Rc` niet naar andere threads kan",
      "`thread::scope` gebruiken om lokale data te lenen in threads",
    ],
    ideas: [
      "Tel de woorden van meerdere teksten parallel, één thread per tekst, en voeg de tellingen samen via een channel.",
      "Schrijf een parallelle som van 1 tot 100 miljoen met 4 threads en `thread::scope`, die elk een kwart optellen. Vergelijk de tijd met één thread in een release-build.",
      "Simuleer een bank met `Arc<Mutex<HashMap<String, i64>>>` en 10 threads die overboekingen doen; controleer dat het totaalbedrag nooit verandert.",
    ],
    blocks: [
      { t: "h", id: "threads", text: "Threads" },
      { t: "code", id: "ex-spawn", title: "Starten en wachten", code: C`use std::thread;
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
}`, output: "hi number 1 from the main thread!\nhi number 1 from the spawned thread!\nhi number 2 from the main thread!\nhi number 2 from the spawned thread!\nhi number 3 from the spawned thread!\nboth done", varies: "Eén run (de volgorde van de regels kan verschillen)", after: "De twee threads draaien tegelijk, dus de volgorde van hun regels hangt af van de scheduler van het besturingssysteem. `join()` wacht tot de thread klaar is; zonder die aanroep eindigt het programma als `main` eindigt, ook als de gestarte thread nog bezig is." },
      { t: "code", id: "ex-no-move", title: "Lenen in een thread", error: "compile", code: C`use std::thread;

fn main() {
    let v = vec![1, 2, 3];
    let handle = thread::spawn(|| {
        println!("Here's a vector: {v:?}");
    });
    handle.join().unwrap();
}`, after: "De nieuwe thread kan langer draaien dan `main` en zijn `v`. De compiler kan niet bewijzen dat dat niet gebeurt, dus hij weigert de lening en stelt `move` voor, waarmee de vector aan de thread wordt gegeven." },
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
        explain: "`move` geeft `v` aan de thread, dus `main` kan hem daarna niet meer gebruiken. Het resultaat van de thread (6) komt wel terug via `join`. Kloon de vector eerst als ze hem allebei nodig hebben.",
        tag: "thread-move",
      },
      { t: "code", id: "ex-scope", title: "Scoped threads kunnen lenen", code: C`use std::thread;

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
}`, after: "`thread::scope` garandeert dat elke thread die erin wordt gestart, klaar is als de scope eindigt, dus threads mogen lokale data **lenen**, zelfs mutable, zolang de leenregels gelden: `split_at_mut` geeft twee aparte mutable delen [@stdscope]." },

      { t: "h", id: "channels", text: "Berichten doorgeven met channels" },
      { t: "p", text: "*Communiceer niet door geheugen te delen; deel geheugen door te communiceren.* [@rb_channels] Een **channel** heeft een verzendkant (`Sender`, transmitter) en een ontvangkant (`Receiver`). `mpsc` betekent *multiple producer, single consumer*: je kunt de sender klonen voor meerdere threads." },
      { t: "code", id: "ex-channel", title: "Waarden versturen", code: C`use std::sync::mpsc;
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
}`, after: "`send` **verplaatst** de waarde het channel in: de verzendende thread kan hem daarna niet meer gebruiken, dus twee threads raken hem nooit tegelijk aan. `rx.recv()` wacht op de volgende waarde; een loop over `rx` stopt als elke sender is opgeruimd. Waarden van verschillende producers komen in een onvoorspelbare volgorde aan, dus dit voorbeeld sorteert ze." },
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
        explain: "`send(val)` verplaatst de string het channel in; de ontvanger kan hem al aan het veranderen of opruimen zijn. `val` daarna gebruiken is *borrow of moved value*.",
        tag: "move",
      },

      { t: "h", id: "mutex", text: "Gedeelde toestand met Mutex en Arc" },
      { t: "code", id: "ex-mutex", title: "Tien threads, één teller", code: C`use std::sync::{Arc, Mutex};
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
}`, after: "Een `Mutex` (*mutual exclusion*) laat één thread tegelijk bij de data: `lock()` wacht op zijn beurt en geeft een guard (`MutexGuard`) terug die zich gedraagt als `&mut T`. De lock wordt vrijgegeven als de guard wordt **opgeruimd**, hier aan het einde van de closure. `Arc` (*atomically reference counted*) is de thread-veilige `Rc`, zodat alle threads de mutex kunnen bezitten." },
      { t: "code", id: "ex-rc-thread", title: "Rc kan niet naar andere threads", error: "compile", code: C`use std::rc::Rc;
use std::sync::Mutex;
use std::thread;

fn main() {
    let counter = Rc::new(Mutex::new(0));
    let c = Rc::clone(&counter);
    let handle = thread::spawn(move || {
        *c.lock().unwrap() += 1;
    });
    handle.join().unwrap();
}`, after: "`Rc` werkt zijn telling bij zonder synchronisatie, dus twee threads die hem tegelijk klonen, kunnen de telling beschadigen. Hij implementeert geen **`Send`**, en `thread::spawn` eist dat zijn closure `Send` is. De compiler vangt het." },
      { t: "note", kind: "deeper", title: "Send en Sync", text: ["Een type is **`Send`** als de ownership ervan naar een andere thread mag gaan, en **`Sync`** als een gedeelde referentie `&T` ernaar vanuit meerdere threads mag worden gebruikt [@rb_sendsync]. Bijna alle types zijn beide; uitzonderingen zijn `Rc` (geen van beide), `RefCell` en `Cell` (`Send` maar niet `Sync`), en raw pointers.", "Het zijn *marker traits*: geen methoden, en de compiler implementeert ze automatisch voor types die alleen uit `Send`/`Sync`-delen bestaan. Ze met de hand implementeren is `unsafe`, omdat *jij* dan belooft dat het veilig is."] },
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
        explain: "De eerste guard wordt aan het einde van zijn blok opgeruimd, dus de lock is weer vrij. `*m.lock().unwrap()` kopieert de 6 eruit, en de tijdelijke guard wordt aan het einde van dat statement opgeruimd, dus `try_lock` lukt: `6 true`. Had de eerste guard nog geleefd, dan zou `lock()` in dezelfde thread eeuwig wachten (een deadlock).",
        tag: "mutex-guard",
      },
      {
        t: "quiz",
        id: "q-threads",
        questions: [
          { q: "Waarom heeft `thread::spawn` meestal een `move`-closure nodig?", options: ["Om het sneller te maken", "De thread kan langer leven dan de variabelen van de huidige functie, dus hij moet bezitten wat hij gebruikt", "`move` zet de data op slot", "Threads kunnen geen variabelen lezen"], answer: 1, explain: "Een lening in een thread die langer kan draaien dan de eigenaar, zou blijven hangen. (`thread::scope` is de uitzondering: die garandeert dat de threads op tijd eindigen.)", tag: "thread-move" },
          { q: "Wanneer gaat een `Mutex` van het slot?", options: ["Als je `unlock()` aanroept", "Als de `MutexGuard` die `lock()` teruggaf, wordt opgeruimd", "Aan het einde van `main`", "Na elk statement"], answer: 1, explain: "De guard ontgrendelt in zijn `Drop`. Houd guards kort in leven (een klein blok, of een tijdelijke waarde) om de lock niet te lang vast te houden.", tag: "mutex-guard" },
          { q: "Welk paar is de thread-veilige versie van `Rc<RefCell<T>>`?", options: ["`Box<Cell<T>>`", "`Arc<Mutex<T>>`", "`Rc<Mutex<T>>`", "`Arc<RefCell<T>>`"], answer: 1, explain: "`Arc` voor gedeelde ownership over threads heen, `Mutex` (of `RwLock`) om de data veilig te veranderen.", tag: "rc-refcell" },
          { q: "Wat is een deadlock?", options: ["Een thread die in panic ging", "Twee (of meer) threads die elk eeuwig wachten op een lock die de ander vasthoudt", "Een channel zonder ontvanger", "Een `Arc` met telling 0"], answer: 1, explain: "Rust voorkomt data races, geen deadlocks. Neem meerdere locks altijd in dezelfde volgorde, en houd ze kort vast." },
        ],
      },
      {
        t: "bug",
        id: "bug-thread",
        task: "Door welke regel compileert dit programma niet?",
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
        explain: "De eerste `move`-closure neemt ownership van `total`; de volgende ronde van de loop heeft geen `total` meer om te verplaatsen (*use of moved value*). Deel hem met `let total = Arc::new(Mutex::new(0));` en geef elke thread een `Arc::clone(&total)`.",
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

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-par-sum",
        title: "Een parallelle som",
        task: "Schrijf `parallel_sum(data: &[u64], threads: usize) -> u64`, die de data in `threads` stukken verdeelt (het laatste mag korter zijn), elk stuk in een eigen thread optelt met `thread::scope`, en de resultaten bij elkaar optelt.",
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
        hints: ["Grootte van een stuk: `data.len().div_ceil(threads).max(1)`; `data.chunks(size)` geeft de delen.", "In de scope: start één thread per stuk en verzamel de handles; `s.spawn(move || chunk.iter().sum::<u64>())`, en dan `handles.into_iter().map(|h| h.join().unwrap()).sum()`."],
        solution: C`use std::thread;

fn parallel_sum(data: &[u64], threads: usize) -> u64 {
    let size = data.len().div_ceil(threads.max(1)).max(1);
    thread::scope(|s| {
        let handles: Vec<_> = data.chunks(size).map(|chunk| s.spawn(move || chunk.iter().sum::<u64>())).collect();
        handles.into_iter().map(|h| h.join().unwrap()).sum()
    })
}`,
        explainSolution: "`thread::scope` geeft de waarde van zijn closure terug. De `collect` naar een `Vec` doet ertoe: zonder die stap zou de luie iterator één voor één een thread starten en erop wachten, en dat is helemaal niet parallel.",
      },
      {
        t: "exercise",
        id: "ex-workers",
        title: "Workers en een channel",
        task: "Schrijf `square_all(numbers: Vec<i32>, workers: usize) -> Vec<i32>`: start `workers` threads, geef elk een deel van de getallen (worker `w` neemt de items op positie `w`, `w + workers`, …), laat ze `(position, square)` terugsturen via **één** channel, en bouw het resultaat in de oorspronkelijke volgorde.",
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
        hints: ["Elke worker heeft een eigen kopie nodig van wat hij gebruikt: kloon de `Sender`, en geef hem zijn eigen `Vec<(usize, i32)>` met posities en getallen.", "Ruim de oorspronkelijke `tx` op voordat je leest, anders eindigt `rx.iter()` nooit. Dan `let mut out = vec![0; n]; for (i, sq) in rx { out[i] = sq; }`."],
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
        explainSolution: "De loop `for (i, sq) in rx` eindigt als elke `Sender` weg is: de klonen worden opgeruimd als hun threads klaar zijn, en het origineel door de expliciete `drop(tx)`.",
      },
      { t: "links", items: [["Het boek, hoofdstuk 16", "https://doc.rust-lang.org/book/ch16-00-concurrency.html", "Fearless concurrency (Engels)"]] },
    ],
  });

  /* ================================================================ 17. async */
  Course.lessons.push({
    id: "async",
    part: "concurrent",
    book: "17",
    title: "Async en await: futures, tasks en streams",
    summary: "Futures die niets doen tot je ze await, een runtime om ze aan te drijven, `join` en `select`, async channels, en streams.",
    intro: "Threads zijn één manier om meerdere dingen tegelijk te doen. **Async** is een andere: veel taken delen een paar threads, en een taak geeft zijn beurt op zodra hij wacht (op het netwerk, een timer, een bericht). Het blinkt uit als een programma vooral wacht, zoals een server met duizenden verbindingen. Async in Rust is gebouwd op **futures**: waarden die later klaar zijn.",
    goals: [
      "futures, `async fn` en `.await` uitleggen, en dat futures lui zijn",
      "futures draaien met een runtime (`trpl::block_on`, de verpakking van het boek rond Tokio)",
      "futures tegelijk draaien met `join` en de eerste kiezen met `select`",
      "tasks starten en async channels gebruiken",
      "uitleggen waarom een drukke taak `yield_now` moet aanroepen, en waar `Pin` voor is",
      "een stream van waarden verwerken met `StreamExt`",
    ],
    ideas: [
      "Schrijf een async `timeout(future, ms)` met `trpl::select` en `trpl::sleep`, die `Err` teruggeeft als de future te traag is.",
      "Simuleer drie downloads met verschillende `sleep`-tijden en print ze in de volgorde waarin ze klaar zijn, met `join_all`.",
      "Maak een stream van de getallen 1 tot 20, houd de veelvouden van 3 over, en print ze met een kleine pauze ertussen.",
    ],
    blocks: [
      { t: "h", id: "futures", text: "Futures en async fn" },
      { t: "p", text: "Een `async fn` draait niet als je hem aanroept: hij geeft een **future** terug, een waarde die de trait `Future` implementeert [@rb_async]. Pas als je hem `.await` (binnen een andere async functie) komt hij verder. Bovenaan drijft een **runtime** de futures aan. De standaardbibliotheek heeft de trait `Future` maar geen runtime; het boek gebruikt zijn kleine crate `trpl`, een verpakking rond de populaire runtime Tokio. Zet `trpl = \"0.3\"` onder `[dependencies]`." },
      { t: "code", id: "ex-async-basic", title: "Een eerste async programma", deps: ["trpl"], code: C`async fn fetch_title(page: u32) -> String {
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
}`, after: "`trpl::block_on` start een runtime en draait één future tot hij klaar is. `fn main` zelf kan niet `async` zijn zonder een macro zoals `#[tokio::main]`, die hetzelfde voor je doet." },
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
        explain: "`say` aanroepen maakt alleen een future. Op `b` wordt eerst ge-await, dus `two` wordt eerst geprint, en dan `one`. Op de laatste `say(\"three\")` wordt nooit ge-await, dus die draait nooit (de compiler waarschuwt: *futures do nothing unless you `.await` or poll them*).",
        tag: "async-lazy",
      },

      { t: "h", id: "concurrency", text: "Futures tegelijk draaien" },
      { t: "code", id: "ex-join", title: "join: wacht op allebei", deps: ["trpl"], code: C`use std::time::Duration;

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
}`, after: "`trpl::join` pollt beide futures, en geeft elk een beurt zodra de ander wacht; hij is klaar als ze allebei klaar zijn. `join` is *eerlijk*: hij controleert ze om de beurt, dus de uitvoer wisselt af. Alles draait hier op één thread." },
      { t: "code", id: "ex-channel-async", title: "Een async channel", deps: ["trpl"], code: C`use std::time::Duration;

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
}`, after: "`rx.recv().await` wacht op het volgende bericht zonder de thread te blokkeren. De loop eindigt als `recv` `None` teruggeeft, en dat gebeurt zodra de sender is opgeruimd: daarom is het verzendende blok `async move`. Zonder `move` zou `tx` leven tot het einde van `block_on`, en zou de loop eeuwig wachten." },
      { t: "code", id: "ex-select", title: "select: de eerste wint", deps: ["trpl"], code: C`use std::time::Duration;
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
}`, after: "`select` geeft terug zodra **één** future klaar is, als `Either::Left` of `Either::Right`, en ruimt de andere op (die wordt geannuleerd). Samen met `sleep` geeft dat je een timeout." },
      { t: "note", kind: "warn", title: "Blokkeer de runtime niet", text: ["Futures wisselen alleen bij een `.await`. Een lange berekening zonder `.await` erin (of een aanroep van de blokkerende `std::thread::sleep`) houdt de hele thread bezig en laat de andere taken verhongeren. Zet `trpl::yield_now().await` in lange loops om anderen een beurt te geven, of verplaats zwaar werk naar een thread (`tokio::task::spawn_blocking` in Tokio)."] },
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
}`, after: "`spawn_task` geeft een future aan de runtime als een zelfstandige **task** (zoals `thread::spawn`, maar veel goedkoper: duizenden tasks zijn geen probleem). `join_all` wacht op een hele collectie futures van hetzelfde type." },

      { t: "h", id: "pin", text: "Onder de motorkap: Future, poll en Pin" },
      { t: "code", id: "ex-future-trait", title: "De trait Future", run: false, code: C`pub trait Future {
    type Output;
    fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output>;
}

pub enum Poll<T> {
    Ready(T),
    Pending,
}` },
      { t: "p", text: "De runtime roept `poll` aan. Een future antwoordt `Pending` (en regelt via de `Context` dat hij wordt gewekt als hij verder kan) of `Ready(value)`. De compiler maakt van elk `async`-blok een **toestandsmachine**: een enum met één toestand per `.await`-punt, die de lokale variabelen bevat die eroverheen leven." },
      { t: "p", text: "Zo'n toestandsmachine kan referenties naar haar *eigen* velden bevatten. Haar in het geheugen verplaatsen zou die referenties breken, dus `poll` neemt haar als `Pin<&mut Self>`: een **vastgepinde** waarde belooft niet meer te verhuizen [@stdpin]. De meeste types maakt het niet uit (ze zijn `Unpin`). Je komt `Pin` tegen als je zelf futures opslaat, bijvoorbeeld in een `Vec<Pin<Box<dyn Future<Output = ()>>>>`; `Box::pin(fut)` of de macro `pin!` pint een future vast." },

      { t: "h", id: "streams", text: "Streams" },
      { t: "code", id: "ex-stream", title: "Een async iterator", deps: ["trpl"], code: C`use trpl::StreamExt;

fn main() {
    trpl::block_on(async {
        let values = 1..=10;
        let stream = trpl::stream_from_iter(values).filter(|v| v % 3 == 0).map(|v| v * 2);
        let mut stream = std::pin::pin!(stream);
        while let Some(value) = stream.next().await {
            println!("The value was: {value}");
        }
    });
}`, after: "Een **stream** is voor `Iterator` wat een future is voor een waarde: een reeks waarvan de items in de loop van de tijd binnenkomen (berichten, regels van een socket, tikken van een timer). De trait `StreamExt` geeft hem `next`, `map`, `filter`, `take`, `timeout`, … zoals bij iterators." },
      {
        t: "quiz",
        id: "q-async",
        questions: [
          { q: "Wat doet een `async fn` aanroepen zonder `.await`?", options: ["Het draait hem op de achtergrond", "Het maakt een future en verder niets", "Het draait hem meteen en geeft de waarde terug", "Het start een nieuwe thread"], answer: 1, explain: "Futures zijn lui: ze komen alleen verder als ze worden gepolld, via `.await` of een runtime.", tag: "async-lazy" },
          { q: "Wanneer wisselen twee futures in `trpl::join` van beurt?", options: ["Na elke regel", "Bij elke `.await` waar een van beide moet wachten", "Elke 10 milliseconden", "Nooit: ze draaien na elkaar"], answer: 1, explain: "Async is coöperatief: een taak geeft de thread alleen op bij een await-punt.", tag: "async-lazy" },
          { q: "Async of threads voor een server met 10.000 verbindingen die meestal niets doen?", options: ["Threads: één per verbinding", "Async: tasks zijn goedkoop en het werk is vooral wachten", "Geen van beide", "Het maakt niets uit"], answer: 1, explain: "Wachten is waar async uitblinkt. Voor zwaar rekenwerk passen threads (of beide samen) beter." },
          { q: "Waarom neemt `poll` `Pin<&mut Self>`?", options: ["Voor snelheid", "Een async toestandsmachine kan naar zichzelf wijzen; vastpinnen belooft dat ze niet wordt verplaatst", "Om hem op slot te zetten zoals een `Mutex`", "Zodat erop niet twee keer kan worden ge-await"], answer: 1, explain: "Een waarde die naar zichzelf verwijst verplaatsen, zou haar interne referenties naar de oude plek laten wijzen." },
        ],
      },
      {
        t: "bug",
        id: "bug-await",
        task: "Het programma print nooit `done`: de ontvangende loop wacht eeuwig. Welke regel veroorzaakt dat?",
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
        explain: "Zonder `move` leent het blok `tx` alleen, dus de sender leeft door tot het einde van het buitenste blok. `recv` blijft wachten op meer berichten, die nooit komen. `async move { … }` verplaatst `tx` het blok in, en hij wordt opgeruimd als het blok klaar is.",
        tag: "async-lazy",
      },

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-timeout",
        title: "Een timeout",
        deps: ["trpl"],
        task: "Schrijf `async fn timeout<F: std::future::Future>(future: F, max: Duration) -> Result<F::Output, Duration>`, die `Ok(output)` teruggeeft als de future op tijd klaar is, en anders `Err(max)`. Gebruik `trpl::select` en `trpl::sleep`.",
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
        title: "Downloadsimulatie",
        deps: ["trpl"],
        task: "Schrijf `async fn download_all(sizes: Vec<u64>) -> (Vec<String>, Vec<usize>)`. Elke download `i` *duurt* `sizes[i]` milliseconden (`trpl::sleep`) en geeft `file i (N ms)` terug. Geef de resultaten terug in de oorspronkelijke volgorde (gebruik `join_all`), **en** de volgorde waarin ze klaar waren (zet de index in een gedeelde `Vec` achter een `std::sync::Mutex` of een `RefCell` als elke download klaar is).",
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
        hints: ["`let finished = RefCell::new(Vec::new());` en maak dan een `Vec` met futures via `sizes.iter().enumerate().map(|(i, &ms)| { let finished = &finished; async move { … } })`.", "Binnen elke future: slapen, dan `finished.borrow_mut().push(i);` en de string teruggeven. Aan het einde `(trpl::join_all(futures).await, finished.into_inner())`."],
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
        explainSolution: "Alle futures draaien hier op één thread, dus een `RefCell` is genoeg; de lening is kort en wordt nooit over een `.await` heen vastgehouden.",
      },
      { t: "links", items: [["Het boek, hoofdstuk 17", "https://doc.rust-lang.org/book/ch17-00-async-await.html", "Fundamentals of asynchronous programming (Engels)"], ["Asynchronous Programming in Rust", "https://rust-lang.github.io/async-book/", "het async-boek, voor meer diepgang (Engels)"]] },
    ],
  });

  /* ================================================================ 18. OOP */
  Course.lessons.push({
    id: "oop",
    part: "concurrent",
    book: "18",
    title: "Objectgeoriënteerde features: trait objects en toestand",
    summary: "Inkapseling zonder overerving, polymorfisme met `dyn Trait`, en twee manieren om het state pattern te schrijven.",
    intro: "Is Rust objectgeoriënteerd? Het heeft objecten (structs met methoden) en inkapseling (privacy), maar geen overerving van data [@rb_oop]. Voor polymorfisme biedt het generics (bepaald tijdens het compileren) en **trait objects** (bepaald tijdens het draaien). Deze les laat beide zien, en hoe een klassiek OO-ontwerppatroon eruitziet in Rust.",
    goals: [
      "privacy gebruiken om te verbergen hoe een type werkt",
      "waarden van verschillende types die een trait delen, opslaan in een `Vec<Box<dyn Trait>>`",
      "static en dynamic dispatch uitleggen, en wat een vtable kost",
      "weten wanneer een trait als `dyn` kan worden gebruikt (dyn compatibility)",
      "het state pattern implementeren met trait objects, en in plaats daarvan met types",
    ],
    ideas: [
      "Maak een klein tekenprogramma: een `Vec<Box<dyn Shape>>` met cirkels, vierkanten en tekst, elk met `draw(&self) -> String` en `area(&self)`.",
      "Schrijf een pluginsysteem: een trait `Command { fn name(&self) -> &str; fn run(&mut self, args: &[&str]) -> String; }` en een `HashMap<String, Box<dyn Command>>`.",
      "Modelleer een verkeerslicht of een snoepautomaat twee keer: één keer met een veld `state: Box<dyn State>` en één keer met een apart type per toestand.",
    ],
    blocks: [
      { t: "h", id: "encapsulation", text: "Inkapseling" },
      { t: "code", id: "ex-averaged", title: "Een lijst die zijn gemiddelde kent", code: C`pub struct AveragedCollection {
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
}`, after: "De velden zijn privé, dus code van buiten kan `list` niet veranderen zonder `average` bij te werken. Het bewaarde gemiddelde kan nooit fout zijn, en de binnenkant kan later veranderen (bijvoorbeeld naar een `HashSet`) zonder dat een gebruiker er last van heeft." },
      { t: "p", text: "Er is geen overerving van velden. Om **gedrag** te delen, gebruikt Rust traits met standaardmethoden (les 10). Om **data** te delen, zet je een struct in een andere (compositie). Veel OO-ontwerpers geven sowieso de voorkeur aan compositie." },

      { t: "h", id: "trait-objects", text: "Trait objects" },
      { t: "code", id: "ex-gui", title: "Een GUI met componenten van verschillende types", code: C`pub trait Draw {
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
}`, after: "`dyn Draw` is een **trait object**: een waarde van een type dat `Draw` implementeert, bepaald terwijl het programma draait. Het moet achter een pointer staan (`Box<dyn Draw>`, `&dyn Draw`), omdat verschillende types verschillende groottes hebben. Een generieke `Screen<T: Draw>` met `Vec<T>` zou maar **één** soort component kunnen bevatten." },
      { t: "note", kind: "deeper", title: "Static en dynamic dispatch", text: ["Met generics kent de compiler het exacte type en roept hij de methode direct aan (*static dispatch*); hij kan hem zelfs inlinen. Met `dyn Trait` is de pointer *dik*: hij bevat het adres van de data en het adres van een **vtable**, een tabel met de methoden van het type. Elke aanroep zoekt de methode daar op (*dynamic dispatch*): iets trager, en geen inlining, maar één stuk code werkt voor elk type.", "Een trait kan alleen als `dyn` worden gebruikt als hij *dyn compatible* is (vroeger *object safe* genoemd): grofweg geven zijn methoden geen `Self` terug en hebben ze geen generieke typeparameters, omdat de vtable één vaste plek per methode nodig heeft [@refdyn]."] },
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
        explain: "De vtable van elk type wordt gebruikt: `Cat` heeft geen eigen `speak`, dus die krijgt de standaardmethode, die de `name` van `Cat` aanroept. `Dog` overschrijft `speak`.",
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
        explain: "Een generieke `T` is **één** type per aanroep: een `Vec<T>` kan niet een `A` en een `B` bevatten. *Mismatched types*: de vector begint als `Vec<A>`. Gebruik `Vec<Box<dyn Draw>>` voor een mengsel.",
        tag: "dyn-trait",
      },

      { t: "h", id: "state", text: "Het state pattern" },
      { t: "p", text: "Een blogpost gaat van concept naar *wacht op review* naar gepubliceerd, en alleen een gepubliceerde post toont zijn inhoud. In het klassieke **state pattern** bevat de post een toestandsobject, en dat object bepaalt wat elke actie doet." },
      { t: "code", id: "ex-state", title: "Toestand met trait objects", code: C`pub struct Post {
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
}`, after: "`self: Box<Self>` betekent dat de methode ownership neemt van de toestand in de box, dus de oude toestand is verbruikt als hij in de nieuwe overgaat. `Option::take()` haalt de toestand uit het veld en laat er even `None` achter, omdat Rust nooit toestaat dat een veld leeg blijft." },
      { t: "code", id: "ex-state-types", title: "Toestand als types", code: C`pub struct DraftPost {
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
}`, after: "Hier is elke toestand een eigen **type**, en de overgangen verbruiken het ene type en geven het volgende terug. Een concept heeft helemaal geen methode `content`, dus een ongepubliceerde post tonen is een *compileer*fout in plaats van een lege string. Dit is minder OO, meer Rust: laat het typesysteem de regels afdwingen." },
      {
        t: "quiz",
        id: "q-oop",
        questions: [
          { q: "Waarom moet een trait object achter een pointer staan, zoals `Box<dyn Draw>`?", options: ["Voor snelheid", "Zijn grootte is tijdens het compileren niet bekend: verschillende types hebben verschillende groottes", "Om het veranderbaar te maken", "Omdat traits niet op de stack kunnen staan"], answer: 1, explain: "`dyn Draw` heeft geen vaste grootte (*unsized*); een `Box` of referentie wel (twee pointers: data en vtable).", tag: "dyn-trait" },
          { q: "Wat gebruikt Rust in plaats van velden erven van een ouderstruct?", options: ["`extends`", "Compositie (een struct in een struct) en traits met standaardmethoden", "Alleen macro's", "`unsafe`"], answer: 1, explain: "Gedrag wordt gedeeld via traits, data via compositie." },
          { q: "Welke trait kan **niet** als `dyn Trait` worden gebruikt?", options: ["`trait Shape { fn area(&self) -> f64; }`", "`trait Clone2 { fn clone2(&self) -> Self; }`", "`trait Named { fn name(&self) -> String; }`", "`trait Run { fn run(&mut self); }`"], answer: 1, explain: "Een methode die `Self` teruggeeft, kan niet op een trait object worden aangeroepen: de aanroeper zou de grootte van het resultaat niet kennen.", tag: "dyn-trait" },
        ],
      },
      {
        t: "bug",
        id: "bug-dyn",
        task: "Welke regel compileert niet?",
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
        explain: "Een `Vec` heeft items van een bekende grootte nodig, en `dyn Shape` heeft die niet. Stop ze in een box: `let shapes: Vec<Box<dyn Shape>> = vec![Box::new(Square(2.0))];`.",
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

      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "ex-shapes",
        title: "Een lijst vormen",
        task: "Schrijf een trait `Shape` met `area(&self) -> f64` en `name(&self) -> String`, structs `Circle { r: f64 }` en `Rect { w: f64, h: f64 }`, en `fn total_area(shapes: &[Box<dyn Shape>]) -> f64` en `fn largest(shapes: &[Box<dyn Shape>]) -> Option<String>` (de naam van de vorm met de grootste oppervlakte).",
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
        hints: ["`impl Shape for Circle { fn area(&self) -> f64 { std::f64::consts::PI * self.r * self.r } fn name(&self) -> String { \"circle\".to_string() } }`", "`largest`: `shapes.iter().max_by(|a, b| a.area().total_cmp(&b.area())).map(|s| s.name())` — floats hebben geen `Ord`, dus `max` alleen werkt niet."],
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
        title: "Een tourniquet als types",
        task: "Modelleer een tourniquet met twee types: `Locked` en `Unlocked`, elk met een veld `coins: u32` (hoeveel munten er in totaal zijn betaald). `Locked::new()` begint bij 0; `Locked::coin(self) -> Unlocked` voegt een munt toe; `Unlocked::push(self) -> Locked` laat één persoon door. Een `Locked` heeft geen `push`, en een `Unlocked` heeft geen `coin`: verkeerd gebruik compileert niet.",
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
        explainSolution: "Omdat elke methode `self` by value neemt, kan een oude toestand na een overgang niet opnieuw worden gebruikt: `gate.coin()` verbruikt het gesloten hek.",
      },
      { t: "links", items: [["Het boek, hoofdstuk 18", "https://doc.rust-lang.org/book/ch18-00-oop.html", "Object-oriented programming features (Engels)"]] },
    ],
  });
})();
