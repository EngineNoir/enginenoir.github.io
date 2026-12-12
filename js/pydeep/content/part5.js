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
    title: "Bytes, encodings and binary files",
    summary: "`str` versus `bytes`, UTF-8, `bytearray`, byte order, `struct` and reading binary files.",
    intro: "Text is for people, bytes are for computers. Files, network connections and images are bytes; a `str` is what you get after **decoding** them with the right encoding. Mixing the two up is the source of many bugs.",
    goals: [
      "tell `str` and `bytes` apart, and convert with `encode` and `decode`",
      "explain why `len(text)` and `len(text.encode())` can differ",
      "change bytes with `bytearray`",
      "convert integers to bytes and back, with the right byte order",
      "pack and unpack binary records with `struct`",
      "read the header of a binary file",
    ],
    ideas: [
      "Write a hex viewer: print a file 16 bytes per line, as hex numbers and as characters (a dot for bytes that aren't printable ASCII).",
      "Read the width and height of a real PNG and a real BMP file with `struct`.",
      "Write a function that guesses a file type from its first bytes (PNG, JPEG, PDF, ZIP, GIF), and test it on files on your computer.",
      "XOR-encrypt a file with a short key (repeat the key), and decrypt it again. Why is this not real security?",
    ],
    blocks: [
      { t: "h", id: "bytes", text: "bytes: a row of numbers from 0 to 255" },
      {
        t: "code",
        id: "ex-bytes",
        code: C`data = b"Hi!\x00\xff"           # a bytes literal: ASCII characters and \x escapes
print(data, len(data))
print(data[0], data[-1])            # one byte is an int
print(data[:2], list(data))
print(bytes([72, 105]), bytes(3))
print(data.hex(" "), bytes.fromhex("48 69"))`,
        after: "`bytes` are immutable, like `str`. Python shows bytes that are printable ASCII as characters, the rest as `\\xNN`, but every item is just a number.",
      },
      {
        t: "predict",
        id: "pr-index",
        code: C`packet = b"OK\n"
print(packet[0], packet[0:1], packet[-1] == 10)`,
        tag: "bytes-index",
        explain: "Indexing gives the number of the byte: `O` is 79. A slice gives `bytes`: `b'O'`. The newline is byte 10, so the comparison is `True`.",
      },
      { t: "h", id: "encoding", text: "Encoding and decoding text" },
      { t: "p", text: "An **encoding** turns characters into bytes. UTF-8 is the standard: ASCII characters take 1 byte, others 2 to 4 [@rfc3629; @pycodecs]. `str.encode()` makes bytes, `bytes.decode()` makes text; both use UTF-8 unless you say otherwise." },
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
        after: "Decoding with the wrong encoding gives either an error or *mojibake* (garbled text). `errors='replace'` puts `�` where bytes don't fit [@pycodecs]. Always open text files with an explicit encoding: `open(path, encoding='utf-8')`.",
      },
      {
        t: "predict",
        id: "pr-len",
        code: C`text = "naïve 😀"
print(len(text), len(text.encode()))`,
        tag: "encoding-length",
        options: ["7 7", "7 11", "7 12", "8 11"],
        explain: "7 characters. In UTF-8, `n`, `a`, `v`, `e` and the space take 1 byte each, `ï` takes 2 and the emoji 4: 5 + 2 + 4 = 11 bytes.",
      },
      { t: "h", id: "bytearray", text: "bytearray: bytes you can change" },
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
      { t: "h", id: "numbers", text: "Numbers as bytes: byte order" },
      { t: "p", text: "A number bigger than 255 needs several bytes, and then the **byte order** (*endianness*) matters. **Big-endian** puts the most significant byte first (as we write numbers; used by network protocols and PNG) [@rfc1700]. **Little-endian** puts the least significant byte first (used by Intel and ARM processors, BMP, WAV and ZIP files)." },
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
        explain: "Big-endian: the first byte is the high one, `1 * 256 + 2 = 258`. Little-endian: the first byte is the low one, `2 * 256 + 1 = 513`.",
      },
      { t: "h", id: "struct", text: "struct: binary records" },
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
        after: "The first character of the format sets the byte order (`<` little, `>` or `!` big). Without it, `struct` uses the order **and the padding** of your own machine, which makes files that only your machine reads correctly [@pystruct].",
      },
      { t: "h", id: "files", text: "Binary files" },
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
        after: "Most file formats start with a fixed **signature** (*magic number*) and a header of known size. `f.read(n)` reads `n` bytes; `f.seek(pos)` jumps to a position.",
      },
      {
        t: "bug",
        id: "bug-mode",
        task: "This should count the bytes with value 0 in a file, but it raises `UnicodeDecodeError` on an image. Which line is wrong?",
        code: C`def count_zero_bytes(path):
    with open(path) as f:
        data = f.read()
    return data.count(b"\x00")`,
        line: 2,
        tag: "bytes-index",
        explain: "Without `'rb'` the file is opened as text: Python decodes it as UTF-8 and fails on bytes that aren't valid text (and `count(b'\\x00')` on a `str` would fail too). Open with `open(path, 'rb')`.",
        fixed: C`    with open(path, "rb") as f:`,
      },
      {
        t: "note",
        kind: "tip",
        title: "base64",
        text: "`base64.b64encode(data)` turns any bytes into ASCII letters (4 characters for every 3 bytes), so binary data can go where only text is allowed: e-mail, JSON, URLs (`urlsafe_b64encode`) [@rfc4648]. It is an encoding, not encryption: anyone can decode it.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "What is `b'AB'[1]`?",
            options: ["`b'B'`", "`'B'`", "`66`", "`0x42`, as a string"],
            answer: 2,
            tag: "bytes-index",
            explain: "Indexing `bytes` gives an `int`: `B` is 66 (`0x42` is the same number written in hex, but Python shows `66`).",
          },
          {
            q: "Which call turns the text `'€'` into bytes?",
            options: ["`bytes('€')`", "`'€'.encode('utf-8')`", "`'€'.decode('utf-8')`", "`b'€'`"],
            answer: 1,
            tag: "encoding-length",
            explain: "Text is encoded into bytes; bytes are decoded into text. `bytes('€')` needs an encoding, and a bytes literal can only contain ASCII characters.",
          },
          {
            q: "A file format says *a 32-bit unsigned integer, little-endian*. Which `struct` format reads it?",
            options: ["`'>I'`", "`'<I'`", "`'<i'`", "`'I'`"],
            answer: 1,
            tag: "endianness",
            explain: "`<` is little-endian, `I` an unsigned 4-byte integer (`i` is signed). Without `<` or `>`, `struct` uses your machine's order and alignment.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "points",
        title: "A tiny binary file format",
        task: [
          "Design and implement the format *PNTS*: 4 bytes `b'PNTS'`, then the number of points as an unsigned 2-byte integer, then every point as two **signed** 2-byte integers `x` and `y`; everything little-endian.",
          "Write `dump_points(points)` that returns the bytes for a list of `(x, y)` tuples, and `load_points(data)` that returns the list again. `load_points` raises `ValueError` if the data doesn't start with `b'PNTS'`.",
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
          "`struct.pack('<4sH', b'PNTS', len(points))` makes the header (6 bytes); each point is `struct.pack('<hh', x, y)`.",
          "In `load_points`, unpack the header from `data[:6]`, then use `struct.iter_unpack('<hh', data[6:])`.",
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
        title: "A hex dump",
        task: [
          "Write `hexdump(data)` that returns lines like a hex viewer, 8 bytes per line: the offset as 4 hex digits, two spaces, the bytes as 2-digit hex separated by spaces (padded with spaces when the last line is short), two spaces, and the bytes as characters, with `.` for every byte outside 32–126.",
          "`hexdump(b'Hello, binary\\x00\\x01!')` gives two lines: `'0000  48 65 6c 6c 6f 2c 20 62  Hello, b'` and `'0008  69 6e 61 72 79 00 01 21  inary..!'`. Return the lines joined with `\\n`.",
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
          "Loop `for offset in range(0, len(data), 8)` and take `chunk = data[offset:offset + 8]`.",
          "`chunk.hex(' ')` gives the hex part; pad it with `.ljust(8 * 3 - 1)`. For the text: `chr(b) if 32 <= b <= 126 else '.'`.",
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
          ["Unicode HOWTO", "https://docs.python.org/3/howto/unicode.html", "Python documentation"],
          ["struct: interpret bytes as packed binary data", "https://docs.python.org/3/library/struct.html", "Python documentation"],
          ["Binary sequence types: bytes, bytearray", "https://docs.python.org/3/library/stdtypes.html#binary-sequence-types-bytes-bytearray-memoryview", "Python documentation"],
        ],
      },
    ],
  });

  /* ================================================================ 14. threads and processes */
  Course.lessons.push({
    id: "concurrency",
    part: "conc",
    title: "Threads and processes",
    summary: "I/O-bound versus CPU-bound, the GIL, threads, locks, queues and `concurrent.futures`.",
    intro: "A program that downloads 50 files one after the other mostly waits. A program that resizes 50 photos keeps one processor core busy while the others do nothing. Python has different tools for the two cases, and choosing the wrong one gains nothing.",
    goals: [
      "tell I/O-bound from CPU-bound work",
      "explain what the GIL means for threads",
      "start threads, wait for them, and protect shared data with a `Lock`",
      "pass work between threads with a `Queue`",
      "use `ThreadPoolExecutor` and `ProcessPoolExecutor`",
    ],
    ideas: [
      "Simulate downloading 20 pages (each `time.sleep(random.uniform(0.1, 0.5))`) one by one and with a `ThreadPoolExecutor`. Print both times.",
      "Count the prime numbers below 2 000 000 in 4 chunks, once in a loop and once with a `ProcessPoolExecutor` (in a `.py` file). How much faster is it on your computer, and why not 4 times?",
      "Write a producer thread that puts 100 numbers in a `Queue` and three consumer threads that square them; collect the results in a second queue.",
    ],
    blocks: [
      { t: "h", id: "kinds", text: "Two kinds of slow" },
      {
        t: "table",
        head: ["", "I/O-bound", "CPU-bound"],
        rows: [
          ["The program is mostly…", "waiting: network, disk, a database, a user", "calculating: maths, image processing, parsing"],
          ["What helps", "doing other work while waiting: **threads** or **asyncio**", "using more cores: **processes**"],
          ["Python tools", "`threading`, `ThreadPoolExecutor`, `asyncio`", "`multiprocessing`, `ProcessPoolExecutor`"],
        ],
      },
      { t: "p", text: "**Concurrency** means several tasks are in progress at the same time (taking turns); **parallelism** means they really run at the same moment, on different cores. Threads in Python give concurrency; processes give parallelism." },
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
        after: "The three waits overlap, so the whole thing takes as long as the slowest one (0.7 s). `join()` waits for a thread; without it the main program would go on (and print the time) right away.",
      },
      { t: "h", id: "gil", text: "The GIL" },
      { t: "p", text: "The standard Python (CPython) has a **Global Interpreter Lock**: only one thread runs Python bytecode at a time [@pyglossary; @pythreading]. While a thread waits for I/O (or `sleep`), it lets go of the GIL and another thread runs, which is why threads speed up waiting. For pure Python calculations, threads take turns on one core and are no faster, often a bit slower." },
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
        varies: "Output (the ratio differs per computer)",
        output: "True threads/loop = 1.0",
        after: "Four threads, but no speed-up: the calculation holds the GIL.",
      },
      {
        t: "note",
        kind: "deeper",
        title: "Free-threaded Python",
        text: "Python 3.13 comes with an optional *free-threaded* build (`python3.13t`) without a GIL, where threads can run Python code on several cores at once [@pep703; @pyfreethreading]. It is still experimental and many libraries are not ready for it; the standard build, which you most likely have, has the GIL.",
      },
      { t: "h", id: "race", text: "Race conditions and locks" },
      { t: "p", text: "When threads share data, the order in which they run is not fixed. Code that reads a value, works with it and writes it back can lose updates when another thread does the same in between. This **race condition** is made visible here by a short sleep between reading and writing:" },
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
        after: "Without the lock, the threads read the balance before the others have written it back, so most deposits are lost (how many differs per run). Even `balance += 1` is several steps (read, add, store), so don't rely on luck.",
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
        explain: "Right after starting, no thread has finished sleeping yet, so the list is empty. After `join`, every thread has appended its number, in the order in which they **finished**: the shortest sleep first.",
      },
      { t: "h", id: "queue", text: "Queues" },
      { t: "p", text: "Instead of sharing variables, let threads **send** each other work through a `queue.Queue`: it does the locking for you [@pyqueue]. One or more producers `put` items; workers `get` them." },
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
      { t: "p", text: "`concurrent.futures` gives threads and processes the same simple interface: a pool of workers, `map` to run a function on many inputs (results in input order), or `submit` to start one call and get a **future** whose `result()` you collect later [@pyfutures]." },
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
        after: "Each worker is a separate Python process with its own memory (and its own GIL), so CPU-bound work really runs in parallel [@pyfutures; @pymp]. Arguments and results are copied between processes (pickled), so send little data and do a lot of work per call.",
      },
      {
        t: "note",
        kind: "notebook",
        text: "On Windows and macOS, a `ProcessPoolExecutor` started from a Jupyter notebook usually fails (*BrokenProcessPool* or an `AttributeError`), because the worker processes can't import functions defined in the notebook [@pymp]. Put the function in a `.py` file next to the notebook and import it, or run the program as a script. Threads have no such problem.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "Which job gets faster with threads in standard Python?",
            options: ["computing a million square roots in a loop", "downloading 20 web pages", "sorting a huge list", "resizing photos with pure Python code"],
            answer: 1,
            tag: "gil",
            explain: "Downloading is waiting, and a waiting thread releases the GIL. The others are CPU-bound pure Python: use processes (or libraries that release the GIL, such as NumPy).",
          },
          {
            q: "Why is `counter += 1` from several threads not safe?",
            options: ["integers are immutable", "it is a read, an addition and a write: another thread can run in between", "threads can't change globals", "the GIL forbids it"],
            answer: 1,
            tag: "race",
            explain: "The steps can interleave, and then one update overwrites another. Use a `Lock`, or a `Queue`, or give each thread its own result.",
          },
          {
            q: "What does `pool.map(func, items)` of an executor return?",
            options: ["the results in the order they finish", "the results in the order of `items`", "a list of futures", "nothing; you must call `result()`"],
            answer: 1,
            explain: "`map` gives the results in input order (it waits for each one in turn). Use `submit` with `as_completed` to handle results as they finish.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "parallel",
        title: "Fetch many pages at once",
        task: [
          "Write `fetch_all(urls, fetch, workers=8)` that calls `fetch(url)` for every url using a thread pool, and returns a dict that maps every url to its result.",
          "If `fetch` raises an exception for a url, the dict gets the exception object instead of a result, and the other urls go on. The test uses a fake `fetch` that sleeps 0.2 s, so the whole thing must take well under the time of doing them one by one.",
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
          "`with ThreadPoolExecutor(max_workers=workers) as pool:` and `futures = {pool.submit(fetch, url): url for url in urls}`.",
          "`future.result()` re-raises the exception of the call; catch it with `try`/`except Exception as error`.",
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
        title: "A thread-safe tally",
        task: "Write a class `Tally` with `add(word)` and `count(word)` that can be used from many threads at once, and `most_common(n)` that returns the `n` most common words with their counts (like `Counter.most_common`). Protect the shared dict with a `threading.Lock`, kept in the attribute `lock`. `add` must hold the lock while it reads and writes.",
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
        hints: ["Make `self.counts = {}` and `self.lock = threading.Lock()` in `__init__`.", "In `add`: `with self.lock:` around the update. `collections.Counter(self.counts).most_common(n)` does the rest."],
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
          ["concurrent.futures", "https://docs.python.org/3/library/concurrent.futures.html", "Python documentation"],
          ["threading", "https://docs.python.org/3/library/threading.html", "Python documentation"],
          ["Python support for free threading", "https://docs.python.org/3/howto/free-threading-python.html", "Python documentation"],
        ],
      },
    ],
  });

  /* ================================================================ 15. asyncio */
  Course.lessons.push({
    id: "asyncio",
    part: "conc",
    title: "async and await",
    summary: "Coroutines, the event loop, `gather`, tasks, timeouts, and blocking calls.",
    intro: "`asyncio` runs many tasks in **one** thread: whenever a task has to wait, it says so with `await`, and the event loop runs another task in the meantime [@pyasyncio; @pep492]. It shines when you wait for thousands of things at once, such as network connections.",
    goals: [
      "write coroutines with `async def` and `await`",
      "run them with `asyncio.run`, also knowing the notebook way",
      "run coroutines concurrently with `gather`, tasks and `TaskGroup`",
      "add timeouts",
      "recognise blocking calls that freeze the event loop",
    ],
    ideas: [
      "Write a *chat simulation*: three coroutines that each print a message at random intervals for 3 seconds, running at the same time.",
      "Write `async def first_done(coros)` that returns the result of whichever coroutine finishes first and cancels the rest (look at `asyncio.wait` with `FIRST_COMPLETED`).",
      "Limit how many coroutines run at once with an `asyncio.Semaphore(3)`, and show that 10 jobs of 1 second take about 4 seconds.",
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
        after: "An `async def` function returns a **coroutine** when called [@pyasyncio]. Only `await` (or a task) runs it. `asyncio.run(main())` starts an event loop, runs `main` to the end, and closes the loop.",
      },
      {
        t: "note",
        kind: "notebook",
        text: "Jupyter already runs an event loop, so `asyncio.run(main())` gives *RuntimeError: asyncio.run() cannot be called from a running event loop*. In a notebook cell, write `await main()` directly instead. In a `.py` script, use `asyncio.run(main())`.",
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
        explain: "`save()` without `await` only makes a coroutine object; its body never runs. Python prints only `done` (and warns on stderr: *coroutine 'save' was never awaited*).",
      },
      { t: "h", id: "concurrent", text: "Running coroutines at the same time" },
      { t: "p", text: "`await` on one coroutine after another runs them one by one. To let them wait **together**, hand them to the event loop at once: `asyncio.gather`, `asyncio.create_task`, or a `TaskGroup` (Python 3.11+) [@pyasyncio]." },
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
        after: "`gather` returns the results in the order of its arguments, although `d` arrived first.",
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
        explain: "Both jobs start before either has to wait. B's sleep is shorter, so B ends first.",
      },
      { t: "h", id: "timeouts", text: "Timeouts and cancelling" },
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
      { t: "h", id: "blocking", text: "Never block the event loop" },
      { t: "p", text: "All tasks share one thread. A coroutine that calls something **blocking** (`time.sleep`, `requests.get`, a long calculation, reading a huge file) stops every other task until it returns. Use async versions (`asyncio.sleep`, libraries like `httpx` or `aiohttp`), or move blocking work to a thread with `asyncio.to_thread`." },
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
        task: "Ten downloads should overlap and take about half a second in total, but they take five seconds. Which line is to blame?",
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
        explain: "`time.sleep` blocks the thread, and with it the event loop: the coroutines can't take turns. Use `await asyncio.sleep(0.5)` (or, for real blocking work, `await asyncio.to_thread(...)`).",
        fixed: C`    await asyncio.sleep(0.5)`,
      },
      {
        t: "table",
        head: ["", "threads", "asyncio", "processes"],
        rows: [
          ["Good for", "waiting, with normal (blocking) libraries", "lots of waiting at once (thousands of connections)", "calculations on several cores"],
          ["Switching", "any moment (by the OS)", "only at `await`", "really in parallel"],
          ["Shared data", "shared: needs locks", "shared, but no surprises between two `await`s", "separate: data is copied"],
        ],
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "What does calling an `async def` function (without `await`) do?",
            options: ["runs it in the background", "runs it until the first `await`", "returns a coroutine object and runs nothing", "raises an error"],
            answer: 2,
            tag: "await-missing",
            explain: "The coroutine only runs when it is awaited or wrapped in a task.",
          },
          {
            q: "Which line inside a coroutine freezes all other tasks for a second?",
            options: ["`await asyncio.sleep(1)`", "`time.sleep(1)`", "`await asyncio.to_thread(time.sleep, 1)`", "`asyncio.create_task(asyncio.sleep(1))`"],
            answer: 1,
            tag: "async-blocking",
            explain: "`time.sleep` blocks the thread the event loop runs in. The others hand control back to the loop while waiting.",
          },
          {
            q: "In a Jupyter notebook cell, how do you run `async def main()`?",
            options: ["`asyncio.run(main())`", "`await main()`", "`main()`", "`asyncio.get_event_loop().run_until_complete(main())`"],
            answer: 1,
            explain: "Jupyter already runs an event loop and allows `await` at the top level of a cell. `asyncio.run` refuses to start a second loop.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "fetchall",
        title: "Gather with a time limit",
        task: [
          "Write `async def fetch_all(delays, limit)`. For every `(name, delay)` in the list `delays`, it simulates a download with `await asyncio.sleep(delay)` and then gives `name`. All downloads run at the same time; downloads that take longer than `limit` seconds give `None` instead. Return the list of results, in the order of `delays`.",
          "In a notebook, replace the last line of the test cell with `await check()`.",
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
          "Write a helper `async def one(name, delay, limit)` that does the sleep inside `async with asyncio.timeout(limit):` and returns `None` on `TimeoutError`.",
          "Then `return await asyncio.gather(*(one(n, d, limit) for n, d in delays))`.",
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
        title: "Producer and consumers",
        task: [
          "Write `async def process(items, workers)` that puts all `items` in an `asyncio.Queue` and starts `workers` consumer tasks. Each consumer takes an item, waits `await asyncio.sleep(0.1)` (the *work*), and stores `item * 2` in a result dict under the item. Return the results as a list in the order of `items`.",
          "With 10 items and 5 workers, the whole thing should take about 0.2 s. In a notebook, replace the last line of the test cell with `await check()`.",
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
          "A consumer loops: `item = await queue.get()`, does the work, then `queue.task_done()`.",
          "`await queue.join()` waits until every item is done; then cancel the consumers (`task.cancel()`).",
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
          ["asyncio: coroutines and tasks", "https://docs.python.org/3/library/asyncio-task.html", "Python documentation"],
          ["Developing with asyncio (blocking code, debug mode)", "https://docs.python.org/3/library/asyncio-dev.html", "Python documentation"],
        ],
      },
    ],
  });

  /* ================================================================ 16. type hints and bigger programs */
  Course.lessons.push({
    id: "typing",
    part: "big",
    title: "Type hints, modules and packages",
    summary: "Annotations, generics, checking with mypy, `__name__ == '__main__'`, packages and virtual environments.",
    intro: "Once a program grows past one notebook, two things help most: **type hints**, so your editor and a type checker catch mistakes before you run anything, and a clear split into **modules and packages**.",
    goals: [
      "annotate functions and variables, also with unions, `None` and collections",
      "explain that hints are not checked at runtime, and what a type checker does",
      "write generic functions and classes",
      "use `if __name__ == '__main__':`",
      "organise code in modules and packages, and isolate it in a virtual environment",
    ],
    ideas: [
      "Add type hints to a program you wrote earlier and run `mypy --strict` on it. Fix what it finds.",
      "Turn a long notebook into a package with three modules (data, logic, output) and a `main.py`. Import the package back into a notebook to test it.",
      "Write a generic class `Stack[T]` with `push`, `pop` and `peek`, and check with mypy that pushing a `str` onto a `Stack[int]` is reported.",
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
        after: "Annotations are stored (`__annotations__`) but Python does **not** check them when the program runs [@pep484]. `average([True, True, False])` works, because `True` and `False` are numbers. A type checker reads the hints *before* you run.",
      },
      {
        t: "predict",
        id: "pr-runtime",
        code: C`def double(x: int) -> int:
    return x * 2

print(double("ab"))`,
        tag: "hints-runtime",
        options: ["TypeError: expected int", "abab", "4", "None"],
        explain: "Python ignores the hints at runtime: `'ab' * 2` is `'abab'`. A type checker (mypy, pyright, or your editor) would mark this call as an error before you run it.",
      },
      {
        t: "table",
        head: ["Hint", "Means"],
        rows: [
          ["`int`, `str`, `float`, `bool`, `bytes`, `None`", "that type (`int` also accepts `bool`; `float` also accepts `int`)"],
          ["`list[int]`, `dict[str, float]`, `set[str]`", "a collection with items of that type"],
          ["`tuple[int, str]`, `tuple[int, ...]`", "exactly two items / any number of `int`s"],
          ["`int | None`", "an `int` or `None` (older code: `Optional[int]`)"],
          ["`int | str`", "either type (older code: `Union[int, str]`)"],
          ["`Callable[[int, int], bool]`", "a function taking two `int`s and returning a `bool` (from `collections.abc`)"],
          ["`Iterable[str]`, `Sequence[float]`, `Mapping[str, int]`", "anything you can loop over / index / look up (from `collections.abc`): accept the most general type you need"],
          ["`Any`", "anything; turns checking off for that value"],
        ],
      },
      { t: "h", id: "checking", text: "Checking types" },
      {
        t: "code",
        id: "ex-mypy",
        run: false,
        title: "shop.py, checked with mypy",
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
        title: "In a terminal (pip install mypy)",
        code: C`$ mypy shop.py
shop.py:8: error: Argument 2 to "total" has incompatible type "str"; expected "list[str]"  [arg-type]
shop.py:10: error: Unsupported operand types for * ("None" and "int")  [operator]
shop.py:10: note: Left operand is of type "float | None"
Found 2 errors in 1 file (checked 1 source file)`,
        after: "Both bugs are found without running the program. The first would even *work* when run (a string is iterable) and give a wrong answer. Editors such as VS Code (Pylance) show the same errors while you type.",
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
        after: "`T` stands for *some type, the same everywhere in this signature*. Before Python 3.12 you write `T = TypeVar('T')` and `class Box(Generic[T])` [@pep695].",
      },
      {
        t: "note",
        kind: "tip",
        title: "Structured data",
        text: "For records, prefer a `@dataclass` (lesson 10) with annotated fields over a dict with string keys: a checker then knows every field and its type. For dicts that must stay dicts (such as JSON), `typing.TypedDict` describes their keys.",
      },
      { t: "h", id: "modules", text: "Modules and __name__" },
      { t: "p", text: "Every `.py` file is a **module**. `import tools` runs `tools.py` once (later imports reuse it) and gives you its names as `tools.something` [@pymodules]. While a file runs, its global `__name__` is `'__main__'` when it is the program you started, and the module's name when it is imported." },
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
        after: "`python temperature.py` prints the table. `from temperature import to_fahrenheit` in another file or a notebook only defines the functions. Without the `if`, importing would print the table too.",
      },
      {
        t: "predict",
        id: "pr-name",
        code: C`import json
print(__name__, json.__name__)`,
        explain: "The program that is run is always called `__main__`; an imported module has its own name.",
      },
      { t: "h", id: "packages", text: "Packages and environments" },
      { t: "p", text: "A **package** is a folder of modules (with an `__init__.py`, which runs when the package is imported) [@pymodules]. A common layout for a project:" },
      {
        t: "code",
        id: "ex-layout",
        run: false,
        title: "A project folder",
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
        title: "A virtual environment per project (in a terminal)",
        code: C`python -m venv .venv                 # make it once, inside the project folder
source .venv/bin/activate            # macOS/Linux   (Windows: .venv\Scripts\activate)
python -m pip install requests mypy  # installs only into this project
python -m pip freeze > requirements.txt
deactivate`,
        after: "Each project gets its own packages and versions, so updating a library for one project can't break another [@pyvenv]. In VS Code and Jupyter, pick the `.venv` interpreter (kernel) for the project.",
      },
      {
        t: "note",
        kind: "notebook",
        text: "After you change a `.py` file that a notebook imports, the notebook still uses the old version (a module is imported only once). Restart the kernel, or run `%load_ext autoreload` and `%autoreload 2` once at the top, so changes are picked up.",
      },
      {
        t: "quiz",
        id: "quiz",
        questions: [
          {
            q: "`def f(x: int) -> int: return x + 1` is called as `f(2.5)`. What happens when it runs?",
            options: ["`TypeError`", "it returns `3.5`", "it returns `3`", "a warning, then `3.5`"],
            answer: 1,
            tag: "hints-runtime",
            explain: "Hints are not enforced at runtime. A type checker would report the call.",
          },
          {
            q: "What is the hint for *a list of strings, or nothing*?",
            options: ["`list[str] or None`", "`list[str] | None`", "`list(str) | None`", "`[str] | None`"],
            answer: 1,
            explain: "`X | None` (Python 3.10+). Older code writes `Optional[list[str]]`.",
          },
          {
            q: "When is `__name__ == '__main__'` true?",
            options: ["in every module", "in the file that was started as the program", "in files called `main.py`", "only inside functions"],
            answer: 1,
            explain: "The started file is the module `__main__`; imported modules get their own name.",
          },
        ],
      },
      { t: "h", id: "practice", text: "Practice" },
      {
        t: "exercise",
        id: "annotate",
        title: "Add the right type hints",
        task: [
          "Add type hints to these functions, so that `typing.get_type_hints` gives exactly what the test cell expects: `parse` takes a `str` and returns a `list` of `int`; `lookup` takes a `dict` from `str` to `float` and a `str`, and returns a `float` or `None`; `apply` takes a function from `int` to `int` and an iterable of `int`, and returns a list of `int`.",
          "Use `collections.abc.Callable` and `collections.abc.Iterable`.",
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
        hints: ["`def parse(text: str) -> list[int]:`", "`float | None` for a value that may be missing; `Callable[[int], int]` for a function from `int` to `int`."],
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
        title: "A generic stack",
        task: [
          "Write a generic class `Stack[T]` (Python 3.12 syntax, or `Generic[T]`) with `push(item: T) -> None`, `pop() -> T`, `peek() -> T | None` (the top item, or `None` when empty), `__len__` and `__bool__`. `pop` on an empty stack raises `IndexError` with the message `'pop from empty stack'`.",
          "Annotate every method. The test checks the behaviour and that `pop` is annotated to return the type parameter.",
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
        hints: ["`class Stack[T]:` with `self.items: list[T] = []` in `__init__`.", "`def pop(self) -> T:` — check `if not self.items:` first and raise `IndexError('pop from empty stack')`."],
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
          ["typing: support for type hints", "https://docs.python.org/3/library/typing.html", "Python documentation"],
          ["mypy: getting started", "https://mypy.readthedocs.io/en/stable/getting_started.html", "mypy documentation"],
          ["Modules and packages (tutorial)", "https://docs.python.org/3/tutorial/modules.html", "Python documentation"],
          ["Virtual environments and packages", "https://docs.python.org/3/tutorial/venv.html", "Python documentation"],
        ],
      },
    ],
  });
})();
