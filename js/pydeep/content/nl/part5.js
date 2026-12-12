/* Dutch version of ../part5.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/*
 * part5.js: lessons 13–16 of "Python in depth": bytes and encodings, threads and processes,
 * async and await, type hints and bigger programs. The format is explained at the top of part1.js.
 */
window.Course = window.Course || {};
Course.lessons = Course.lessons || [];

(function () {
  const C = String.raw;

  /* ================================================================ 13. bytes */
  Course.lessons.push({
    id: "bytes",
    part: "bytes",
    title: "Bytes, encodings en binaire bestanden",
    summary: "`str` tegenover `bytes`, UTF-8, `bytearray`, bytevolgorde, `struct` en binaire bestanden lezen.",
    intro: "Tekst is voor mensen, bytes zijn voor computers. Bestanden, netwerkverbindingen en afbeeldingen zijn bytes; een `str` is wat je krijgt na het **decoderen** ervan met de juiste encoding. De twee door elkaar halen is de oorzaak van veel bugs.",
    goals: [
      "`str` en `bytes` uit elkaar houden, en omzetten met `encode` en `decode`",
      "uitleggen waarom `len(text)` en `len(text.encode())` kunnen verschillen",
      "bytes veranderen met `bytearray`",
      "integers omzetten naar bytes en terug, met de juiste bytevolgorde",
      "binaire records in- en uitpakken met `struct`",
      "de header van een binair bestand lezen",
    ],
    ideas: [
      "Schrijf een hexviewer: print een bestand met 16 bytes per regel, als hexgetallen en als tekens (een punt voor bytes die geen printbare ASCII zijn).",
      "Lees de breedte en hoogte van een echt PNG- en een echt BMP-bestand met `struct`.",
      "Schrijf een functie die het bestandstype raadt aan de hand van de eerste bytes (PNG, JPEG, PDF, ZIP, GIF), en test hem op bestanden op je computer.",
      "Versleutel een bestand met XOR en een korte sleutel (herhaal de sleutel), en ontsleutel het weer. Waarom is dit geen echte beveiliging?",
    ],
    blocks: [
      { t: "h", id: "bytes", text: "bytes: een rij getallen van 0 tot 255" },
      {
        t: "code",
        id: "ex-bytes",
        code: C`data = b"Hi!\x00\xff"           # a bytes literal: ASCII characters and \x escapes
print(data, len(data))
print(data[0], data[-1])            # one byte is an int
print(data[:2], list(data))
print(bytes([72, 105]), bytes(3))
print(data.hex(" "), bytes.fromhex("48 69"))`,
        after: "`bytes` zijn onveranderlijk, net als `str`. Python toont bytes die printbare ASCII zijn als tekens, de rest als `\\xNN`, maar elk item is gewoon een getal.",
      },
      {
        t: "predict",
        id: "pr-index",
        code: C`packet = b"OK\n"
print(packet[0], packet[0:1], packet[-1] == 10)`,
        tag: "bytes-index",
        explain: "Indexeren geeft het getal van de byte: `O` is 79. Een slice geeft `bytes`: `b'O'`. De newline is byte 10, dus de vergelijking is `True`.",
      },
      { t: "h", id: "encoding", text: "Tekst encoderen en decoderen" },
      { t: "p", text: "Een **encoding** zet tekens om in bytes. UTF-8 is de standaard: ASCII-tekens nemen 1 byte in, andere 2 tot 4 [@rfc3629; @pycodecs]. `str.encode()` maakt bytes, `bytes.decode()` maakt tekst; allebei gebruiken UTF-8, tenzij je iets anders zegt." },
      {
        t: "code",
        id: "ex-encode",
        code: C`word = "café €5"
raw = word.encode("utf-8")
print(raw)
print(len(word), len(raw))
print(raw.decode("utf-8"))
print(word.encode("utf-16-le")[:6])

print([hex(ord(c)) for c in "é€"])        # the code point of each character
print(b"caf\xc3\xa9".decode(), b"caf\xe9".decode("latin-1"))
print(b"caf\xe9".decode("utf-8", errors="replace"))
b"caf\xe9".decode("utf-8")`,
        after: "Decoderen met de verkeerde encoding geeft een fout of *mojibake* (onleesbare tekst). `errors='replace'` zet `�` waar bytes niet passen [@pycodecs]. Open tekstbestanden altijd met een expliciete encoding: `open(path, encoding='utf-8')`.",
      },
      {
        t: "predict",
        id: "pr-len",
        code: C`text = "naïve 😀"
print(len(text), len(text.encode()))`,
        tag: "encoding-length",
        options: ["7 7", "7 11", "7 12", "8 11"],
        explain: "7 tekens. In UTF-8 nemen `n`, `a`, `v`, `e` en de spatie elk 1 byte in, `ï` neemt er 2 en de emoji 4: 5 + 2 + 4 = 11 bytes.",
      },
      { t: "h", id: "bytearray", text: "bytearray: bytes die je kunt veranderen" },
      {
        t: "code",
        id: "ex-bytearray",
        code: C`buf = bytearray(b"hello")
buf[0] = ord("J")
buf.extend(b" world")
buf[-5:] = b"there"
print(buf, bytes(buf))

key = 0x2A
secret = bytes(b ^ key for b in b"attack at dawn")
print(secret)
print(bytes(b ^ key for b in secret))`,
      },
      { t: "h", id: "numbers", text: "Getallen als bytes: bytevolgorde" },
      { t: "p", text: "Een getal groter dan 255 heeft meerdere bytes nodig, en dan doet de **bytevolgorde** (*endianness*) ertoe. **Big-endian** zet de meest significante byte voorop (zoals wij getallen schrijven; gebruikt door netwerkprotocollen en PNG) [@rfc1700]. **Little-endian** zet de minst significante byte voorop (gebruikt door Intel- en ARM-processors, en BMP-, WAV- en ZIP-bestanden)." },
      {
        t: "code",
        id: "ex-tobytes",
        code: C`n = 1000                        # 0x03E8
print(n.to_bytes(2, "big"), n.to_bytes(2, "little"), n.to_bytes(4, "big"))
print(int.from_bytes(b"\x03\xe8", "big"), int.from_bytes(b"\x03\xe8", "little"))
print((-2).to_bytes(2, "big", signed=True))
(300).to_bytes(1, "big")`,
      },
      {
        t: "predict",
        id: "pr-endian",
        code: C`data = bytes([1, 2])
print(int.from_bytes(data, "big"), int.from_bytes(data, "little"))`,
        tag: "endianness",
        explain: "Big-endian: de eerste byte is de hoge, `1 * 256 + 2 = 258`. Little-endian: de eerste byte is de lage, `2 * 256 + 1 = 513`.",
      },
      { t: "h", id: "struct", text: "struct: binaire records" },
      {
        t: "code",
        id: "ex-struct",
        code: C`import struct

# <  little-endian;  H  unsigned 2 bytes;  h  signed 2 bytes;  I  unsigned 4 bytes;  f  float 4 bytes;  4s  4 bytes
record = struct.pack("<4sHhf", b"ABCD", 1000, -2, 1.5)
print(record, len(record), struct.calcsize("<4sHhf"))
print(struct.unpack("<4sHhf", record))

for values in struct.iter_unpack(">HH", bytes([0, 1, 0, 2, 1, 0, 0, 3])):
    print(values)`,
        after: "Het eerste teken van het formaat bepaalt de bytevolgorde (`<` little, `>` of `!` big). Zonder dat teken gebruikt `struct` de volgorde **en de opvulling** van je eigen machine, en dan maak je bestanden die alleen jouw machine goed leest [@pystruct].",
      },
      { t: "h", id: "files", text: "Binaire bestanden" },
      {
        t: "code",
        id: "ex-png",
        code: C`import struct, zlib

def make_png_header(width, height):
    """The first 33 bytes of a PNG: the signature and the IHDR chunk."""
    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    chunk = b"IHDR" + ihdr
    return b"\x89PNG\r\n\x1a\n" + struct.pack(">I", len(ihdr)) + chunk + struct.pack(">I", zlib.crc32(chunk))

with open("tiny.png", "wb") as f:              # "b": bytes in, bytes out, no encoding
    f.write(make_png_header(640, 480))

with open("tiny.png", "rb") as f:
    head = f.read(24)
print(head[:8])
print(head[:8] == b"\x89PNG\r\n\x1a\n", head[12:16])
print(struct.unpack(">II", head[16:24]))`,
        after: "De meeste bestandsformaten beginnen met een vaste **handtekening** (*magic number*) en een header van bekende grootte. `f.read(n)` leest `n` bytes; `f.seek(pos)` springt naar een positie.",
      },
      {
        t: "bug",
        id: "bug-mode",
        task: "Dit moet de bytes met waarde 0 in een bestand tellen, maar het geeft een `UnicodeDecodeError` bij een afbeelding. Welke regel is fout?",
        code: C`def count_zero_bytes(path):
    with open(path) as f:
        data = f.read()
    return data.count(b"\x00")`,
        line: 2,
        tag: "bytes-index",
        explain: "Zonder `'rb'` wordt het bestand als tekst geopend: Python decodeert het als UTF-8 en faalt bij bytes die geen geldige tekst zijn (en `count(b'\\x00')` op een `str` zou ook falen). Open met `open(path, 'rb')`.",
        fixed: C`    with open(path, "rb") as f:`,
      },
      {
        t: "note",
        kind: "tip",
        title: "base64",
        text: "`base64.b64encode(data)` zet willekeurige bytes om in ASCII-letters (4 tekens per 3 bytes), zodat binaire data mee kan waar alleen tekst is toegestaan: e-mail, JSON, URL's (`urlsafe_b64encode`) [@rfc4648]. Het is een encoding, geen versleuteling: iedereen kan het decoderen.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Wat is `b'AB'[1]`?",
            options: ["`b'B'`", "`'B'`", "`66`", "`0x42`, als string"],
            answer: 2,
            tag: "bytes-index",
            explain: "Indexeren in `bytes` geeft een `int`: `B` is 66 (`0x42` is hetzelfde getal in hex geschreven, maar Python toont `66`).",
          },
          {
            q: "Welke aanroep zet de tekst `'€'` om in bytes?",
            options: ["`bytes('€')`", "`'€'.encode('utf-8')`", "`'€'.decode('utf-8')`", "`b'€'`"],
            answer: 1,
            tag: "encoding-length",
            explain: "Tekst wordt ge-encodeerd naar bytes; bytes worden gedecodeerd naar tekst. `bytes('€')` heeft een encoding nodig, en een bytes-literal kan alleen ASCII-tekens bevatten.",
          },
          {
            q: "Een bestandsformaat zegt *een 32-bits unsigned integer, little-endian*. Welk `struct`-formaat leest die?",
            options: ["`'>I'`", "`'<I'`", "`'<i'`", "`'I'`"],
            answer: 1,
            tag: "endianness",
            explain: "`<` is little-endian, `I` een unsigned integer van 4 bytes (`i` is signed). Zonder `<` of `>` gebruikt `struct` de volgorde en uitlijning van je machine.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "points",
        title: "Een klein binair bestandsformaat",
        task: [
          "Ontwerp en implementeer het formaat *PNTS*: 4 bytes `b'PNTS'`, dan het aantal punten als unsigned integer van 2 bytes, dan elk punt als twee **signed** integers van 2 bytes, `x` en `y`; alles little-endian.",
          "Schrijf `dump_points(points)`, die de bytes teruggeeft voor een lijst `(x, y)`-tuples, en `load_points(data)`, die de lijst weer teruggeeft. `load_points` geeft een `ValueError` als de data niet met `b'PNTS'` begint.",
        ],
        tests: C`data = dump_points([(1, 2), (-3, 400)])
assert data == b"PNTS\x02\x00\x01\x00\x02\x00\xfd\xff\x90\x01", data
assert load_points(data) == [(1, 2), (-3, 400)]
assert load_points(dump_points([])) == []
try:
    load_points(b"JUNK\x00\x00")
    raise AssertionError("no ValueError for a wrong signature")
except ValueError:
    pass
print("All tests passed.")`,
        hints: [
          "`struct.pack('<4sH', b'PNTS', len(points))` maakt de header (6 bytes); elk punt is `struct.pack('<hh', x, y)`.",
          "Pak in `load_points` de header uit `data[:6]` uit, en gebruik dan `struct.iter_unpack('<hh', data[6:])`.",
        ],
        solution: C`import struct

def dump_points(points):
    parts = [struct.pack("<4sH", b"PNTS", len(points))]
    for x, y in points:
        parts.append(struct.pack("<hh", x, y))
    return b"".join(parts)

def load_points(data):
    magic, count = struct.unpack("<4sH", data[:6])
    if magic != b"PNTS":
        raise ValueError("not a PNTS file")
    points = list(struct.iter_unpack("<hh", data[6:6 + 4 * count]))
    return points`,
      },
      {
        t: "exercise",
        id: "hexdump",
        title: "Een hexdump",
        task: [
          "Schrijf `hexdump(data)`, die regels teruggeeft zoals een hexviewer, 8 bytes per regel: de offset als 4 hexcijfers, twee spaties, de bytes als hex van 2 cijfers gescheiden door spaties (aangevuld met spaties als de laatste regel korter is), twee spaties, en de bytes als tekens, met `.` voor elke byte buiten 32–126.",
          "`hexdump(b'Hello, binary\\x00\\x01!')` geeft twee regels: `'0000  48 65 6c 6c 6f 2c 20 62  Hello, b'` en `'0008  69 6e 61 72 79 00 01 21  inary..!'`. Geef de regels terug, samengevoegd met `\\n`.",
        ],
        tests: C`out = hexdump(b"Hello, binary\x00\x01!")
assert out.split("\n") == [
    "0000  48 65 6c 6c 6f 2c 20 62  Hello, b",
    "0008  69 6e 61 72 79 00 01 21  inary..!",
], out
short = hexdump(b"AB")
assert short == "0000  41 42                    AB", repr(short)
assert hexdump(b"") == ""
print("All tests passed.")`,
        hints: [
          "Loop `for offset in range(0, len(data), 8)` en neem `chunk = data[offset:offset + 8]`.",
          "`chunk.hex(' ')` geeft het hexdeel; vul het aan met `.ljust(8 * 3 - 1)`. Voor de tekst: `chr(b) if 32 <= b <= 126 else '.'`.",
        ],
        solution: C`def hexdump(data):
    lines = []
    for offset in range(0, len(data), 8):
        chunk = data[offset:offset + 8]
        hex_part = chunk.hex(" ").ljust(8 * 3 - 1)
        text = "".join(chr(b) if 32 <= b <= 126 else "." for b in chunk)
        lines.append(f"{offset:04x}  {hex_part}  {text}")
    return "\n".join(lines)`,
      },
      {
        t: "links",
        items: [
          ["Unicode HOWTO", "https://docs.python.org/3/howto/unicode.html", "Python-documentatie (Engels)"],
          ["struct: interpret bytes as packed binary data", "https://docs.python.org/3/library/struct.html", "Python-documentatie (Engels)"],
          ["Binary sequence types: bytes, bytearray", "https://docs.python.org/3/library/stdtypes.html#binary-sequence-types-bytes-bytearray-memoryview", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });

  /* ================================================================ 14. threads and processes */
  Course.lessons.push({
    id: "concurrency",
    part: "conc",
    title: "Threads en processen",
    summary: "I/O-gebonden tegenover CPU-gebonden, de GIL, threads, locks, queues en `concurrent.futures`.",
    intro: "Een programma dat 50 bestanden na elkaar downloadt, staat vooral te wachten. Een programma dat 50 foto's verkleint, houdt één processorkern bezig terwijl de andere niets doen. Python heeft verschillende gereedschappen voor die twee gevallen, en de verkeerde kiezen levert niets op.",
    goals: [
      "I/O-gebonden en CPU-gebonden werk uit elkaar houden",
      "uitleggen wat de GIL betekent voor threads",
      "threads starten, erop wachten, en gedeelde data beschermen met een `Lock`",
      "werk tussen threads doorgeven met een `Queue`",
      "`ThreadPoolExecutor` en `ProcessPoolExecutor` gebruiken",
    ],
    ideas: [
      "Simuleer het downloaden van 20 pagina's (elk `time.sleep(random.uniform(0.1, 0.5))`), één voor één en met een `ThreadPoolExecutor`. Print beide tijden.",
      "Tel de priemgetallen onder 2 000 000 in 4 stukken, één keer in een loop en één keer met een `ProcessPoolExecutor` (in een `.py`-bestand). Hoeveel sneller is het op je computer, en waarom niet 4 keer?",
      "Schrijf een producer-thread die 100 getallen in een `Queue` zet en drie consumer-threads die ze kwadrateren; verzamel de resultaten in een tweede queue.",
    ],
    blocks: [
      { t: "h", id: "kinds", text: "Twee soorten traag" },
      {
        t: "table",
        head: ["", "I/O-gebonden", "CPU-gebonden"],
        rows: [
          ["Het programma is vooral…", "aan het wachten: netwerk, schijf, een database, een gebruiker", "aan het rekenen: wiskunde, beeldbewerking, parsen"],
          ["Wat helpt", "ander werk doen tijdens het wachten: **threads** of **asyncio**", "meer kernen gebruiken: **processen**"],
          ["Python-gereedschap", "`threading`, `ThreadPoolExecutor`, `asyncio`", "`multiprocessing`, `ProcessPoolExecutor`"],
        ],
      },
      { t: "p", text: "**Concurrency** betekent dat meerdere taken tegelijk bezig zijn (om de beurt); **parallellisme** betekent dat ze echt op hetzelfde moment draaien, op verschillende kernen. Threads in Python geven concurrency; processen geven parallellisme." },
      { t: "h", id: "threads", text: "Threads" },
      {
        t: "code",
        id: "ex-threads",
        code: C`import threading, time

def download(name, seconds):
    time.sleep(seconds)              # stands in for waiting on the network
    print(f"{name} done")

start = time.perf_counter()
threads = [threading.Thread(target=download, args=(f"file{i}", 0.5 + i / 10)) for i in range(3)]
for t in threads:
    t.start()
for t in threads:
    t.join()                         # wait until it has finished
print(f"took about {time.perf_counter() - start:.1f} s, not 1.8 s")`,
        after: "De drie keer wachten overlapt, dus het geheel duurt zo lang als de traagste (0,7 s). `join()` wacht op een thread; zonder die aanroep zou het hoofdprogramma meteen doorgaan (en de tijd printen).",
      },
      { t: "h", id: "gil", text: "De GIL" },
      { t: "p", text: "De standaard-Python (CPython) heeft een **Global Interpreter Lock**: er draait maar één thread tegelijk Python-bytecode [@pyglossary; @pythreading]. Terwijl een thread op I/O (of `sleep`) wacht, laat hij de GIL los en draait een andere thread; daarom versnellen threads het wachten. Bij pure Python-berekeningen wisselen threads elkaar af op één kern en zijn ze niet sneller, vaak zelfs iets trager." },
      {
        t: "code",
        id: "ex-gil",
        code: C`import time
from concurrent.futures import ThreadPoolExecutor

def busy(n):
    total = 0
    for i in range(n):
        total += i * i
    return total

start = time.perf_counter()
results = [busy(2_000_000) for _ in range(4)]
one_by_one = time.perf_counter() - start

start = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:
    results2 = list(pool.map(busy, [2_000_000] * 4))
threaded = time.perf_counter() - start

print(results == results2, f"threads/loop = {threaded / one_by_one:.1f}")`,
        varies: "Uitvoer (de verhouding verschilt per computer)",
        output: "True threads/loop = 1.0",
        after: "Vier threads, maar geen versnelling: de berekening houdt de GIL vast.",
      },
      {
        t: "note",
        kind: "deeper",
        title: "Free-threaded Python",
        text: "Python 3.13 heeft een optionele *free-threaded* build (`python3.13t`) zonder GIL, waarin threads Python-code tegelijk op meerdere kernen kunnen draaien [@pep703; @pyfreethreading]. Die is nog experimenteel en veel libraries zijn er niet klaar voor; de standaardbuild, die jij waarschijnlijk hebt, heeft de GIL.",
      },
      { t: "h", id: "race", text: "Race conditions en locks" },
      { t: "p", text: "Als threads data delen, ligt de volgorde waarin ze draaien niet vast. Code die een waarde leest, ermee werkt en hem terugschrijft, kan updates kwijtraken als een andere thread tussendoor hetzelfde doet. Deze **race condition** wordt hier zichtbaar gemaakt met een korte sleep tussen lezen en schrijven:" },
      {
        t: "code",
        id: "ex-race",
        code: C`import threading, time

balance = 0
lock = threading.Lock()

def deposit_unsafe():
    global balance
    current = balance           # read
    time.sleep(0.01)            # another thread can run here
    balance = current + 1       # write back: may overwrite another deposit

def deposit_safe():
    global balance
    with lock:                  # only one thread at a time in this block
        current = balance
        time.sleep(0.01)
        balance = current + 1

for func in (deposit_unsafe, deposit_safe):
    balance = 0
    threads = [threading.Thread(target=func) for _ in range(10)]
    for t in threads: t.start()
    for t in threads: t.join()
    print(func.__name__, balance)`,
        after: "Zonder de lock lezen de threads het saldo voordat de andere het hebben teruggeschreven, dus de meeste stortingen gaan verloren (hoeveel verschilt per keer). Zelfs `balance += 1` bestaat uit meerdere stappen (lezen, optellen, opslaan), dus vertrouw niet op geluk.",
      },
      {
        t: "predict",
        id: "pr-join",
        code: C`import threading, time

results = []
def work(n):
    time.sleep(0.1 * n)
    results.append(n)

threads = [threading.Thread(target=work, args=(n,)) for n in (3, 1, 2)]
for t in threads:
    t.start()
print("started:", results)
for t in threads:
    t.join()
print("joined:", results)`,
        explain: "Vlak na het starten is nog geen enkele thread klaar met slapen, dus de lijst is leeg. Na `join` heeft elke thread zijn getal toegevoegd, in de volgorde waarin ze **klaar waren**: de kortste sleep eerst.",
      },
      { t: "h", id: "queue", text: "Queues" },
      { t: "p", text: "Laat threads in plaats van variabelen te delen elkaar werk **sturen** via een `queue.Queue`: die regelt het locken voor je [@pyqueue]. Een of meer producers doen `put` met items; workers halen ze op met `get`." },
      {
        t: "code",
        id: "ex-queue",
        code: C`import queue, threading

tasks = queue.Queue()
results = queue.Queue()

def worker():
    while True:
        item = tasks.get()
        if item is None:              # the signal to stop
            break
        results.put((item, item * item))

workers = [threading.Thread(target=worker) for _ in range(3)]
for w in workers:
    w.start()
for n in range(6):
    tasks.put(n)
for _ in workers:
    tasks.put(None)                   # one stop signal per worker
for w in workers:
    w.join()
print(sorted(results.queue))`,
      },
      { t: "h", id: "futures", text: "concurrent.futures" },
      { t: "p", text: "`concurrent.futures` geeft threads en processen dezelfde eenvoudige interface: een pool van workers, `map` om een functie op veel invoer te draaien (resultaten in de volgorde van de invoer), of `submit` om één aanroep te starten en een **future** te krijgen waarvan je later het `result()` ophaalt [@pyfutures]." },
      {
        t: "code",
        id: "ex-pool",
        code: C`import time
from concurrent.futures import ThreadPoolExecutor, as_completed

def fetch(page):
    time.sleep(0.3)
    return f"<{page}>"

pages = ["home", "news", "about", "shop"]
start = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:
    print(list(pool.map(fetch, pages)))                 # results in the order of pages

    futures = {pool.submit(fetch, p): p for p in pages}
    for future in as_completed(futures):                # as each one finishes
        assert future.result() == f"<{futures[future]}>"
print(f"{time.perf_counter() - start:.1f} s for 8 fetches of 0.3 s")`,
      },
      {
        t: "code",
        id: "ex-process",
        code: C`from concurrent.futures import ProcessPoolExecutor

def count_primes(limit):
    sieve = bytearray([1]) * limit
    sieve[0:2] = b"\x00\x00"
    for i in range(2, int(limit ** 0.5) + 1):
        if sieve[i]:
            sieve[i * i::i] = bytes(len(range(i * i, limit, i)))
    return sum(sieve)

if __name__ == "__main__":            # required: worker processes import this file
    with ProcessPoolExecutor() as pool:
        print(list(pool.map(count_primes, [10, 100, 1_000, 1_000_000])))`,
        after: "Elke worker is een apart Python-proces met zijn eigen geheugen (en zijn eigen GIL), dus CPU-gebonden werk draait echt parallel [@pyfutures; @pymp]. Argumenten en resultaten worden tussen processen gekopieerd (gepickled), dus stuur weinig data en doe veel werk per aanroep.",
      },
      {
        t: "note",
        kind: "notebook",
        text: "Op Windows en macOS mislukt een `ProcessPoolExecutor` die vanuit een Jupyter-notebook wordt gestart meestal (*BrokenProcessPool* of een `AttributeError`), omdat de workerprocessen geen functies kunnen importeren die in het notebook zijn gedefinieerd [@pymp]. Zet de functie in een `.py`-bestand naast het notebook en importeer hem, of draai het programma als script. Threads hebben dat probleem niet.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Welke taak wordt sneller met threads in standaard-Python?",
            options: ["een miljoen wortels uitrekenen in een loop", "20 webpagina's downloaden", "een enorme lijst sorteren", "foto's verkleinen met pure Python-code"],
            answer: 1,
            tag: "gil",
            explain: "Downloaden is wachten, en een wachtende thread laat de GIL los. De andere zijn CPU-gebonden pure Python: gebruik processen (of libraries die de GIL loslaten, zoals NumPy).",
          },
          {
            q: "Waarom is `counter += 1` vanuit meerdere threads niet veilig?",
            options: ["integers zijn onveranderlijk", "het is een lezing, een optelling en een schrijfactie: een andere thread kan ertussen draaien", "threads kunnen globale variabelen niet veranderen", "de GIL verbiedt het"],
            answer: 1,
            tag: "race",
            explain: "De stappen kunnen door elkaar lopen, en dan overschrijft de ene update de andere. Gebruik een `Lock` of een `Queue`, of geef elke thread zijn eigen resultaat.",
          },
          {
            q: "Wat geeft `pool.map(func, items)` van een executor terug?",
            options: ["de resultaten in de volgorde waarin ze klaar zijn", "de resultaten in de volgorde van `items`", "een lijst futures", "niets; je moet `result()` aanroepen"],
            answer: 1,
            explain: "`map` geeft de resultaten in de volgorde van de invoer (hij wacht op elk resultaat om de beurt). Gebruik `submit` met `as_completed` om resultaten te verwerken zodra ze klaar zijn.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "parallel",
        title: "Veel pagina's tegelijk ophalen",
        task: [
          "Schrijf `fetch_all(urls, fetch, workers=8)`, die met een threadpool `fetch(url)` aanroept voor elke url, en een dict teruggeeft die elke url koppelt aan zijn resultaat.",
          "Als `fetch` voor een url een exception geeft, krijgt de dict het exception-object in plaats van een resultaat, en gaan de andere url's door. De test gebruikt een nep-`fetch` die 0,2 s slaapt, dus het geheel moet ruim minder tijd kosten dan ze één voor één doen.",
        ],
        tests: C`import time

def fake_fetch(url):
    time.sleep(0.2)
    if "bad" in url:
        raise ConnectionError(url)
    return url.upper()

urls = [f"site{i}" for i in range(10)] + ["bad-site"]
start = time.perf_counter()
result = fetch_all(urls, fake_fetch)
elapsed = time.perf_counter() - start
assert result["site3"] == "SITE3"
assert isinstance(result["bad-site"], ConnectionError)
assert len(result) == 11
assert elapsed < 1.0, f"took {elapsed:.1f} s: are the calls running at the same time?"
print("All tests passed.")`,
        hints: [
          "`with ThreadPoolExecutor(max_workers=workers) as pool:` en `futures = {pool.submit(fetch, url): url for url in urls}`.",
          "`future.result()` gooit de exception van de aanroep opnieuw; vang hem met `try`/`except Exception as error`.",
        ],
        solution: C`from concurrent.futures import ThreadPoolExecutor

def fetch_all(urls, fetch, workers=8):
    results = {}
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = {pool.submit(fetch, url): url for url in urls}
        for future, url in futures.items():
            try:
                results[url] = future.result()
            except Exception as error:
                results[url] = error
    return results`,
      },
      {
        t: "exercise",
        id: "safecounter",
        title: "Een thread-veilige telling",
        task: "Schrijf een klasse `Tally` met `add(word)` en `count(word)` die vanuit veel threads tegelijk kan worden gebruikt, en `most_common(n)`, die de `n` meest voorkomende woorden met hun aantallen teruggeeft (zoals `Counter.most_common`). Bescherm de gedeelde dict met een `threading.Lock`, bewaard in het attribuut `lock`. `add` moet de lock vasthouden terwijl hij leest en schrijft.",
        tests: C`import threading

tally = Tally()
def worker(words):
    for w in words:
        tally.add(w)

words = ["a", "b", "a", "c", "a", "b"] * 500
threads = [threading.Thread(target=worker, args=(words,)) for _ in range(8)]
for t in threads: t.start()
for t in threads: t.join()
assert tally.count("a") == 8 * 1500 and tally.count("z") == 0
assert tally.most_common(2) == [("a", 12000), ("b", 8000)]
assert isinstance(tally.lock, type(threading.Lock()))
print("All tests passed.")`,
        hints: ["Maak `self.counts = {}` en `self.lock = threading.Lock()` in `__init__`.", "In `add`: `with self.lock:` om de update heen. `collections.Counter(self.counts).most_common(n)` doet de rest."],
        solution: C`import threading
from collections import Counter

class Tally:
    def __init__(self):
        self.counts = {}
        self.lock = threading.Lock()

    def add(self, word):
        with self.lock:
            self.counts[word] = self.counts.get(word, 0) + 1

    def count(self, word):
        with self.lock:
            return self.counts.get(word, 0)

    def most_common(self, n):
        with self.lock:
            return Counter(self.counts).most_common(n)`,
      },
      {
        t: "links",
        items: [
          ["concurrent.futures", "https://docs.python.org/3/library/concurrent.futures.html", "Python-documentatie (Engels)"],
          ["threading", "https://docs.python.org/3/library/threading.html", "Python-documentatie (Engels)"],
          ["Python support for free threading", "https://docs.python.org/3/howto/free-threading-python.html", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });

  /* ================================================================ 15. asyncio */
  Course.lessons.push({
    id: "asyncio",
    part: "conc",
    title: "async en await",
    summary: "Coroutines, de event loop, `gather`, tasks, timeouts en blokkerende aanroepen.",
    intro: "`asyncio` draait veel taken in **één** thread: zodra een taak moet wachten, zegt hij dat met `await`, en de event loop draait intussen een andere taak [@pyasyncio; @pep492]. Het blinkt uit als je op duizenden dingen tegelijk wacht, zoals netwerkverbindingen.",
    goals: [
      "coroutines schrijven met `async def` en `await`",
      "ze draaien met `asyncio.run`, en ook de manier voor notebooks kennen",
      "coroutines tegelijk draaien met `gather`, tasks en `TaskGroup`",
      "timeouts toevoegen",
      "blokkerende aanroepen herkennen die de event loop laten vastlopen",
    ],
    ideas: [
      "Schrijf een *chatsimulatie*: drie coroutines die 3 seconden lang elk op willekeurige momenten een bericht printen, tegelijk draaiend.",
      "Schrijf `async def first_done(coros)`, die het resultaat teruggeeft van de coroutine die het eerst klaar is en de rest annuleert (kijk naar `asyncio.wait` met `FIRST_COMPLETED`).",
      "Beperk met een `asyncio.Semaphore(3)` hoeveel coroutines tegelijk draaien, en laat zien dat 10 taken van 1 seconde ongeveer 4 seconden duren.",
    ],
    blocks: [
      { t: "h", id: "coroutines", text: "Coroutines" },
      {
        t: "code",
        id: "ex-coro",
        code: C`import asyncio

async def greet(name, delay):
    await asyncio.sleep(delay)        # wait without blocking: other tasks can run
    print("hello", name)
    return name.upper()

async def main():
    coro = greet("ada", 0.1)
    print(type(coro).__name__)        # calling it ran nothing yet
    result = await coro               # now it runs
    print(result)

asyncio.run(main())`,
        after: "Een `async def`-functie geeft bij een aanroep een **coroutine** terug [@pyasyncio]. Alleen `await` (of een task) laat hem draaien. `asyncio.run(main())` start een event loop, draait `main` tot het einde en sluit de loop.",
      },
      {
        t: "note",
        kind: "notebook",
        text: "Jupyter draait al een event loop, dus `asyncio.run(main())` geeft *RuntimeError: asyncio.run() cannot be called from a running event loop*. Schrijf in een notebookcel in plaats daarvan direct `await main()`. Gebruik in een `.py`-script `asyncio.run(main())`.",
      },
      {
        t: "predict",
        id: "pr-forgot",
        code: C`import asyncio

async def save():
    print("saving")

async def main():
    save()
    print("done")

asyncio.run(main())`,
        tag: "await-missing",
        explain: "`save()` zonder `await` maakt alleen een coroutine-object; de body draait nooit. Python print alleen `done` (en waarschuwt op stderr: *coroutine 'save' was never awaited*).",
      },
      { t: "h", id: "concurrent", text: "Coroutines tegelijk draaien" },
      { t: "p", text: "`await` op de ene coroutine na de andere draait ze één voor één. Om ze **samen** te laten wachten, geef je ze in één keer aan de event loop: `asyncio.gather`, `asyncio.create_task` of een `TaskGroup` (Python 3.11+) [@pyasyncio]." },
      {
        t: "code",
        id: "ex-gather",
        code: C`import asyncio, time

async def fetch(name, delay):
    await asyncio.sleep(delay)
    print(f"  {name} arrived")
    return name

async def main():
    start = time.perf_counter()
    await fetch("a", 0.3)
    await fetch("b", 0.3)
    print(f"one by one: {time.perf_counter() - start:.1f} s")

    start = time.perf_counter()
    results = await asyncio.gather(fetch("c", 0.3), fetch("d", 0.1), fetch("e", 0.2))
    print(results, f"together: {time.perf_counter() - start:.1f} s")

asyncio.run(main())`,
        after: "`gather` geeft de resultaten in de volgorde van zijn argumenten, ook al kwam `d` als eerste binnen.",
      },
      {
        t: "code",
        id: "ex-tasks",
        code: C`import asyncio

async def tick(name, times, interval):
    for i in range(times):
        await asyncio.sleep(interval)
        print(name, i)

async def main():
    task = asyncio.create_task(tick("slow", 2, 0.25))   # starts running in the background
    await tick("fast", 3, 0.1)
    await task                                           # wait for it to finish

    async with asyncio.TaskGroup() as group:             # waits for all; cancels all if one fails
        group.create_task(tick("x", 1, 0.05))
        group.create_task(tick("y", 1, 0.02))
    print("all done")

asyncio.run(main())`,
      },
      {
        t: "predict",
        id: "pr-order",
        code: C`import asyncio

async def job(name, delay):
    print("start", name)
    await asyncio.sleep(delay)
    print("end", name)

async def main():
    await asyncio.gather(job("A", 0.2), job("B", 0.1))

asyncio.run(main())`,
        options: ["start A\nend A\nstart B\nend B", "start A\nstart B\nend B\nend A", "start A\nstart B\nend A\nend B", "start B\nend B\nstart A\nend A"],
        explain: "Beide taken starten voordat een van de twee moet wachten. De sleep van B is korter, dus B is als eerste klaar.",
      },
      { t: "h", id: "timeouts", text: "Timeouts en annuleren" },
      {
        t: "code",
        id: "ex-timeout",
        code: C`import asyncio

async def slow():
    try:
        await asyncio.sleep(10)
        return "finished"
    except asyncio.CancelledError:
        print("slow() was cancelled")
        raise                              # let the cancellation go on

async def main():
    try:
        async with asyncio.timeout(0.2):   # Python 3.11+; older: asyncio.wait_for(slow(), 0.2)
            print(await slow())
    except TimeoutError:
        print("gave up after 0.2 s")

asyncio.run(main())`,
      },
      { t: "h", id: "blocking", text: "Blokkeer de event loop nooit" },
      { t: "p", text: "Alle taken delen één thread. Een coroutine die iets **blokkerends** aanroept (`time.sleep`, `requests.get`, een lange berekening, een enorm bestand lezen) houdt elke andere taak tegen tot die aanroep klaar is. Gebruik async-versies (`asyncio.sleep`, libraries zoals `httpx` of `aiohttp`), of verplaats blokkerend werk naar een thread met `asyncio.to_thread`." },
      {
        t: "code",
        id: "ex-blocking",
        code: C`import asyncio, time

async def bad(name):
    time.sleep(0.2)                      # blocks the whole event loop
    return name

async def good(name):
    await asyncio.to_thread(time.sleep, 0.2)   # the blocking call runs in a thread
    return name

async def main():
    for func in (bad, good):
        start = time.perf_counter()
        await asyncio.gather(*(func(i) for i in range(5)))
        print(f"{func.__name__}: {time.perf_counter() - start:.1f} s")

asyncio.run(main())`,
      },
      {
        t: "bug",
        id: "bug-blocking",
        task: "Tien downloads moeten overlappen en samen ongeveer een halve seconde duren, maar ze duren vijf seconden. Welke regel is de schuldige?",
        code: C`import asyncio, time

async def download(i):
    time.sleep(0.5)
    return f"file {i}"

async def main():
    files = await asyncio.gather(*(download(i) for i in range(10)))
    print(len(files))

asyncio.run(main())`,
        line: 4,
        tag: "async-blocking",
        explain: "`time.sleep` blokkeert de thread, en daarmee de event loop: de coroutines kunnen elkaar niet afwisselen. Gebruik `await asyncio.sleep(0.5)` (of, voor echt blokkerend werk, `await asyncio.to_thread(...)`).",
        fixed: C`    await asyncio.sleep(0.5)`,
      },
      {
        t: "table",
        head: ["", "threads", "asyncio", "processen"],
        rows: [
          ["Goed voor", "wachten, met gewone (blokkerende) libraries", "veel wachten tegelijk (duizenden verbindingen)", "berekeningen op meerdere kernen"],
          ["Wisselen", "op elk moment (door het besturingssysteem)", "alleen bij `await`", "echt parallel"],
          ["Gedeelde data", "gedeeld: locks nodig", "gedeeld, maar geen verrassingen tussen twee keer `await`", "gescheiden: data wordt gekopieerd"],
        ],
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Wat doet het aanroepen van een `async def`-functie (zonder `await`)?",
            options: ["het draait hem op de achtergrond", "het draait hem tot de eerste `await`", "het geeft een coroutine-object terug en draait niets", "het geeft een fout"],
            answer: 2,
            tag: "await-missing",
            explain: "De coroutine draait pas als erop wordt ge-await of als hij in een task wordt verpakt.",
          },
          {
            q: "Welke regel in een coroutine laat alle andere taken een seconde vastlopen?",
            options: ["`await asyncio.sleep(1)`", "`time.sleep(1)`", "`await asyncio.to_thread(time.sleep, 1)`", "`asyncio.create_task(asyncio.sleep(1))`"],
            answer: 1,
            tag: "async-blocking",
            explain: "`time.sleep` blokkeert de thread waarin de event loop draait. De andere geven tijdens het wachten de controle terug aan de loop.",
          },
          {
            q: "Hoe draai je `async def main()` in een cel van een Jupyter-notebook?",
            options: ["`asyncio.run(main())`", "`await main()`", "`main()`", "`asyncio.get_event_loop().run_until_complete(main())`"],
            answer: 1,
            explain: "Jupyter draait al een event loop en staat `await` toe op het hoogste niveau van een cel. `asyncio.run` weigert een tweede loop te starten.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "fetchall",
        title: "Gather met een tijdslimiet",
        task: [
          "Schrijf `async def fetch_all(delays, limit)`. Voor elke `(name, delay)` in de lijst `delays` simuleert hij een download met `await asyncio.sleep(delay)` en geeft daarna `name`. Alle downloads draaien tegelijk; downloads die langer duren dan `limit` seconden geven in plaats daarvan `None`. Geef de lijst resultaten terug, in de volgorde van `delays`.",
          "Vervang in een notebook de laatste regel van de testcel door `await check()`.",
        ],
        tests: C`import asyncio, time

async def check():
    start = time.perf_counter()
    result = await fetch_all([("a", 0.2), ("b", 0.05), ("c", 2.0), ("d", 0.1)], limit=0.5)
    elapsed = time.perf_counter() - start
    assert result == ["a", "b", None, "d"], result
    assert elapsed < 0.8, f"took {elapsed:.1f} s: do the downloads run at the same time, and is the limit used?"
    assert await fetch_all([], 1) == []
    print("All tests passed.")

asyncio.run(check())`,
        hints: [
          "Schrijf een hulpfunctie `async def one(name, delay, limit)` die de sleep doet binnen `async with asyncio.timeout(limit):` en `None` teruggeeft bij een `TimeoutError`.",
          "Doe dan `return await asyncio.gather(*(one(n, d, limit) for n, d in delays))`.",
        ],
        solution: C`import asyncio

async def download(name, delay):
    await asyncio.sleep(delay)
    return name

async def fetch_one(name, delay, limit):
    try:
        async with asyncio.timeout(limit):
            return await download(name, delay)
    except TimeoutError:
        return None

async def fetch_all(delays, limit):
    return list(await asyncio.gather(*(fetch_one(n, d, limit) for n, d in delays)))`,
      },
      {
        t: "exercise",
        id: "pipeline",
        title: "Producer en consumers",
        task: [
          "Schrijf `async def process(items, workers)`, die alle `items` in een `asyncio.Queue` zet en `workers` consumer-tasks start. Elke consumer pakt een item, wacht `await asyncio.sleep(0.1)` (het *werk*) en bewaart `item * 2` in een resultaten-dict onder het item. Geef de resultaten terug als lijst, in de volgorde van `items`.",
          "Met 10 items en 5 workers moet het geheel ongeveer 0,2 s duren. Vervang in een notebook de laatste regel van de testcel door `await check()`.",
        ],
        tests: C`import asyncio, time

async def check():
    start = time.perf_counter()
    out = await process(list(range(10)), workers=5)
    elapsed = time.perf_counter() - start
    assert out == [n * 2 for n in range(10)], out
    assert 0.15 < elapsed < 0.5, f"took {elapsed:.2f} s; expected about 0.2 s"
    print("All tests passed.")

asyncio.run(check())`,
        hints: [
          "Een consumer loopt: `item = await queue.get()`, doet het werk, en dan `queue.task_done()`.",
          "`await queue.join()` wacht tot elk item klaar is; annuleer daarna de consumers (`task.cancel()`).",
        ],
        solution: C`import asyncio

async def process(items, workers):
    queue = asyncio.Queue()
    for item in items:
        queue.put_nowait(item)
    results = {}

    async def consumer():
        while True:
            item = await queue.get()
            await asyncio.sleep(0.1)
            results[item] = item * 2
            queue.task_done()

    tasks = [asyncio.create_task(consumer()) for _ in range(workers)]
    await queue.join()
    for task in tasks:
        task.cancel()
    await asyncio.gather(*tasks, return_exceptions=True)
    return [results[item] for item in items]`,
      },
      {
        t: "links",
        items: [
          ["asyncio: coroutines and tasks", "https://docs.python.org/3/library/asyncio-task.html", "Python-documentatie (Engels)"],
          ["Developing with asyncio (blocking code, debug mode)", "https://docs.python.org/3/library/asyncio-dev.html", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });

  /* ================================================================ 16. type hints and bigger programs */
  Course.lessons.push({
    id: "typing",
    part: "big",
    title: "Type hints, modules en packages",
    summary: "Annotaties, generics, controleren met mypy, `__name__ == '__main__'`, packages en virtuele omgevingen.",
    intro: "Als een programma groter wordt dan één notebook, helpen twee dingen het meest: **type hints**, zodat je editor en een type checker fouten vinden voordat je iets draait, en een duidelijke verdeling in **modules en packages**.",
    goals: [
      "functies en variabelen annoteren, ook met unions, `None` en collecties",
      "uitleggen dat hints niet worden gecontroleerd tijdens het draaien, en wat een type checker doet",
      "generieke functies en klassen schrijven",
      "`if __name__ == '__main__':` gebruiken",
      "code ordenen in modules en packages, en hem isoleren in een virtuele omgeving",
    ],
    ideas: [
      "Voeg type hints toe aan een programma dat je eerder schreef en draai er `mypy --strict` op. Los op wat hij vindt.",
      "Maak van een lang notebook een package met drie modules (data, logica, uitvoer) en een `main.py`. Importeer het package terug in een notebook om het te testen.",
      "Schrijf een generieke klasse `Stack[T]` met `push`, `pop` en `peek`, en controleer met mypy dat een `str` op een `Stack[int]` zetten wordt gemeld.",
    ],
    blocks: [
      { t: "h", id: "hints", text: "Type hints" },
      {
        t: "code",
        id: "ex-hints",
        code: C`def average(numbers: list[float], default: float = 0.0) -> float:
    if not numbers:
        return default
    return sum(numbers) / len(numbers)

name: str = "ada"
scores: dict[str, list[int]] = {"ada": [9, 8]}

print(average([1, 2, 4]))
print(average.__annotations__)
print(average([True, True, False]))     # not floats, but no error`,
        after: "Annotaties worden bewaard (`__annotations__`), maar Python controleert ze **niet** als het programma draait [@pep484]. `average([True, True, False])` werkt, omdat `True` en `False` getallen zijn. Een type checker leest de hints *voordat* je het programma draait.",
      },
      {
        t: "predict",
        id: "pr-runtime",
        code: C`def double(x: int) -> int:
    return x * 2

print(double("ab"))`,
        tag: "hints-runtime",
        options: ["TypeError: expected int", "abab", "4", "None"],
        explain: "Python negeert de hints tijdens het draaien: `'ab' * 2` is `'abab'`. Een type checker (mypy, pyright of je editor) zou deze aanroep als fout markeren voordat je hem draait.",
      },
      {
        t: "table",
        head: ["Hint", "Betekent"],
        rows: [
          ["`int`, `str`, `float`, `bool`, `bytes`, `None`", "dat type (`int` accepteert ook `bool`; `float` accepteert ook `int`)"],
          ["`list[int]`, `dict[str, float]`, `set[str]`", "een collectie met items van dat type"],
          ["`tuple[int, str]`, `tuple[int, ...]`", "precies twee items / een willekeurig aantal `int`s"],
          ["`int | None`", "een `int` of `None` (oudere code: `Optional[int]`)"],
          ["`int | str`", "een van beide types (oudere code: `Union[int, str]`)"],
          ["`Callable[[int, int], bool]`", "een functie die twee `int`s neemt en een `bool` teruggeeft (uit `collections.abc`)"],
          ["`Iterable[str]`, `Sequence[float]`, `Mapping[str, int]`", "alles waar je overheen kunt loopen / in kunt indexeren / in kunt opzoeken (uit `collections.abc`): accepteer het algemeenste type dat je nodig hebt"],
          ["`Any`", "alles; zet het controleren uit voor die waarde"],
        ],
      },
      { t: "h", id: "checking", text: "Types controleren" },
      {
        t: "code",
        id: "ex-mypy",
        run: false,
        title: "shop.py, gecontroleerd met mypy",
        code: C`def total(prices: dict[str, float], basket: list[str]) -> float:
    return sum(prices[item] for item in basket)

def find(prices: dict[str, float], name: str) -> float | None:
    return prices.get(name)

prices = {"tea": 2.5, "cake": 3.0}
print(total(prices, "tea"))          # a str is not a list[str]
cost = find(prices, "pie")
print(cost * 2)                      # cost may be None`,
      },
      {
        t: "code",
        id: "ex-mypy-out",
        run: false,
        title: "In een terminal (pip install mypy)",
        code: C`$ mypy shop.py
shop.py:8: error: Argument 2 to "total" has incompatible type "str"; expected "list[str]"  [arg-type]
shop.py:10: error: Unsupported operand types for * ("None" and "int")  [operator]
shop.py:10: note: Left operand is of type "float | None"
Found 2 errors in 1 file (checked 1 source file)`,
        after: "Beide bugs worden gevonden zonder het programma te draaien. De eerste zou bij het draaien zelfs *werken* (een string is iterable) en een fout antwoord geven. Editors zoals VS Code (Pylance) tonen dezelfde fouten terwijl je typt.",
      },
      { t: "h", id: "generics", text: "Generics" },
      {
        t: "code",
        id: "ex-generic",
        code: C`from collections.abc import Sequence

def first[T](items: Sequence[T], default: T) -> T:     # Python 3.12+ syntax
    return items[0] if items else default

class Box[T]:
    def __init__(self, content: T) -> None:
        self.content = content

    def get(self) -> T:
        return self.content

n = first([3, 1, 2], 0)          # a checker knows: n is an int
s = first("", "?")               # s is a str
print(n, s, Box(4.5).get())
print(first.__type_params__)`,
        after: "`T` staat voor *een of ander type, overal in deze signatuur hetzelfde*. Vóór Python 3.12 schrijf je `T = TypeVar('T')` en `class Box(Generic[T])` [@pep695].",
      },
      {
        t: "note",
        kind: "tip",
        title: "Gestructureerde data",
        text: "Kies voor records liever een `@dataclass` (les 10) met geannoteerde velden dan een dict met string-sleutels: een checker kent dan elk veld en zijn type. Voor dicts die dicts moeten blijven (zoals JSON) beschrijft `typing.TypedDict` hun sleutels.",
      },
      { t: "h", id: "modules", text: "Modules en __name__" },
      { t: "p", text: "Elk `.py`-bestand is een **module**. `import tools` draait `tools.py` één keer (latere imports hergebruiken hem) en geeft je zijn namen als `tools.something` [@pymodules]. Terwijl een bestand draait, is zijn globale `__name__` gelijk aan `'__main__'` als het het programma is dat je startte, en de naam van de module als het wordt geïmporteerd." },
      {
        t: "code",
        id: "ex-main",
        run: false,
        title: "temperature.py",
        code: C`def to_fahrenheit(celsius: float) -> float:
    return celsius * 9 / 5 + 32

def main() -> None:
    for c in (0, 37, 100):
        print(c, "→", to_fahrenheit(c))

if __name__ == "__main__":     # only when run as a program, not when imported
    main()`,
        after: "`python temperature.py` print de tabel. `from temperature import to_fahrenheit` in een ander bestand of een notebook definieert alleen de functies. Zonder de `if` zou importeren ook de tabel printen.",
      },
      {
        t: "predict",
        id: "pr-name",
        code: C`import json
print(__name__, json.__name__)`,
        explain: "Het programma dat wordt gedraaid heet altijd `__main__`; een geïmporteerde module heeft zijn eigen naam.",
      },
      { t: "h", id: "packages", text: "Packages en omgevingen" },
      { t: "p", text: "Een **package** is een map met modules (met een `__init__.py`, die draait als het package wordt geïmporteerd) [@pymodules]. Een veelgebruikte indeling voor een project:" },
      {
        t: "code",
        id: "ex-layout",
        run: false,
        title: "Een projectmap",
        code: C`weather/                    the project
├── pyproject.toml          name, version, dependencies (pip install -e . installs it)
├── README.md
├── src/
│   └── weather/            the package: import weather
│       ├── __init__.py     from .api import fetch_forecast   (what "import weather" offers)
│       ├── api.py          from .models import Forecast       (a relative import)
│       ├── models.py
│       └── __main__.py     python -m weather runs this
└── tests/
    └── test_models.py      from weather.models import Forecast`,
      },
      {
        t: "code",
        id: "ex-venv",
        run: false,
        title: "Een virtuele omgeving per project (in een terminal)",
        code: C`python -m venv .venv                 # make it once, inside the project folder
source .venv/bin/activate            # macOS/Linux   (Windows: .venv\Scripts\activate)
python -m pip install requests mypy  # installs only into this project
python -m pip freeze > requirements.txt
deactivate`,
        after: "Elk project krijgt zijn eigen packages en versies, dus een library bijwerken voor het ene project kan een ander project niet breken [@pyvenv]. Kies in VS Code en Jupyter de `.venv`-interpreter (kernel) van het project.",
      },
      {
        t: "note",
        kind: "notebook",
        text: "Als je een `.py`-bestand verandert dat een notebook importeert, gebruikt het notebook nog de oude versie (een module wordt maar één keer geïmporteerd). Herstart de kernel, of draai één keer bovenaan `%load_ext autoreload` en `%autoreload 2`, zodat veranderingen worden opgepikt.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "`def f(x: int) -> int: return x + 1` wordt aangeroepen als `f(2.5)`. Wat gebeurt er als het draait?",
            options: ["`TypeError`", "het geeft `3.5` terug", "het geeft `3` terug", "een waarschuwing, en dan `3.5`"],
            answer: 1,
            tag: "hints-runtime",
            explain: "Hints worden tijdens het draaien niet afgedwongen. Een type checker zou de aanroep melden.",
          },
          {
            q: "Wat is de hint voor *een lijst strings, of niets*?",
            options: ["`list[str] or None`", "`list[str] | None`", "`list(str) | None`", "`[str] | None`"],
            answer: 1,
            explain: "`X | None` (Python 3.10+). Oudere code schrijft `Optional[list[str]]`.",
          },
          {
            q: "Wanneer is `__name__ == '__main__'` waar?",
            options: ["in elke module", "in het bestand dat als programma is gestart", "in bestanden die `main.py` heten", "alleen binnen functies"],
            answer: 1,
            explain: "Het gestarte bestand is de module `__main__`; geïmporteerde modules krijgen hun eigen naam.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Oefenen" },
      {
        t: "exercise",
        id: "annotate",
        title: "Voeg de juiste type hints toe",
        task: [
          "Voeg type hints toe aan deze functies, zodat `typing.get_type_hints` precies geeft wat de testcel verwacht: `parse` neemt een `str` en geeft een `list` van `int` terug; `lookup` neemt een `dict` van `str` naar `float` en een `str`, en geeft een `float` of `None` terug; `apply` neemt een functie van `int` naar `int` en een iterable van `int`, en geeft een lijst van `int` terug.",
          "Gebruik `collections.abc.Callable` en `collections.abc.Iterable`.",
        ],
        starter: C`from collections.abc import Callable, Iterable

def parse(text):
    return [int(part) for part in text.split(",")]

def lookup(table, key):
    return table.get(key)

def apply(func, values):
    return [func(v) for v in values]`,
        tests: C`from typing import get_type_hints
from collections.abc import Callable, Iterable
assert get_type_hints(parse) == {"text": str, "return": list[int]}, get_type_hints(parse)
assert get_type_hints(lookup) == {"table": dict[str, float], "key": str, "return": float | None}, get_type_hints(lookup)
assert get_type_hints(apply) == {"func": Callable[[int], int], "values": Iterable[int], "return": list[int]}, get_type_hints(apply)
assert parse("1,2") == [1, 2] and apply(abs, [-1]) == [1]
print("All tests passed.")`,
        hints: ["`def parse(text: str) -> list[int]:`", "`float | None` voor een waarde die kan ontbreken; `Callable[[int], int]` voor een functie van `int` naar `int`."],
        solution: C`from collections.abc import Callable, Iterable

def parse(text: str) -> list[int]:
    return [int(part) for part in text.split(",")]

def lookup(table: dict[str, float], key: str) -> float | None:
    return table.get(key)

def apply(func: Callable[[int], int], values: Iterable[int]) -> list[int]:
    return [func(v) for v in values]`,
      },
      {
        t: "exercise",
        id: "stack",
        title: "Een generieke stack",
        task: [
          "Schrijf een generieke klasse `Stack[T]` (syntaxis van Python 3.12, of `Generic[T]`) met `push(item: T) -> None`, `pop() -> T`, `peek() -> T | None` (het bovenste item, of `None` als hij leeg is), `__len__` en `__bool__`. `pop` op een lege stack geeft een `IndexError` met de melding `'pop from empty stack'`.",
          "Annoteer elke methode. De test controleert het gedrag, en dat `pop` geannoteerd is om de typeparameter terug te geven.",
        ],
        tests: C`s: "Stack[int]" = Stack()
assert not s and len(s) == 0 and s.peek() is None
s.push(1); s.push(2)
assert s.peek() == 2 and len(s) == 2 and bool(s)
assert s.pop() == 2 and s.pop() == 1
try:
    s.pop()
    raise AssertionError("pop on an empty stack should raise IndexError")
except IndexError as error:
    assert str(error) == "pop from empty stack"
from typing import get_type_hints
params = getattr(Stack, "__type_params__", ()) or getattr(Stack, "__parameters__", ())
assert len(params) == 1, "make Stack generic"
assert get_type_hints(Stack.pop)["return"] is params[0], "pop should return T"
print("All tests passed.")`,
        hints: ["`class Stack[T]:` met `self.items: list[T] = []` in `__init__`.", "`def pop(self) -> T:` — controleer eerst `if not self.items:` en geef `IndexError('pop from empty stack')`."],
        solution: C`class Stack[T]:
    def __init__(self) -> None:
        self.items: list[T] = []

    def push(self, item: T) -> None:
        self.items.append(item)

    def pop(self) -> T:
        if not self.items:
            raise IndexError("pop from empty stack")
        return self.items.pop()

    def peek(self) -> T | None:
        return self.items[-1] if self.items else None

    def __len__(self) -> int:
        return len(self.items)

    def __bool__(self) -> bool:
        return bool(self.items)`,
      },
      {
        t: "links",
        items: [
          ["typing: support for type hints", "https://docs.python.org/3/library/typing.html", "Python-documentatie (Engels)"],
          ["mypy: getting started", "https://mypy.readthedocs.io/en/stable/getting_started.html", "mypy-documentatie (Engels)"],
          ["Modules and packages (tutorial)", "https://docs.python.org/3/tutorial/modules.html", "Python-documentatie (Engels)"],
          ["Virtual environments and packages", "https://docs.python.org/3/tutorial/venv.html", "Python-documentatie (Engels)"],
        ],
      },
    ],
  });
})();
