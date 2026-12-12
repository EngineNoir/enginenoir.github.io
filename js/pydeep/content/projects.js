/*
 * projects.js: project ideas for "Python in depth". The projects page and the feedback page show
 * them; "needs" lists the lessons a project uses, so the feedback page can suggest projects whose
 * lessons are going well.
 *
 *   Course.projects = [{ id, title, summary, needs: [lesson ids], steps: [...], stretch: [...] }]
 */
window.Course = window.Course || {};

Course.projects = [
  {
    id: "logs",
    title: "Log file detective",
    summary: "Analyse a web server log of a million lines without loading it into memory: busiest hours, most requested pages, error bursts.",
    needs: ["generators", "collections", "itertools", "context", "exceptions"],
    steps: [
      "Write a generator that makes a fake log file: one line per request with a time, an IP address, a path and a status code. Write 1 000 000 lines to a file.",
      "Write a pipeline of generators: read lines → parse each into a dataclass or named tuple → skip lines that don't parse (count them).",
      "Use `Counter` for the 10 most requested paths and the most active IP addresses, and `groupby` on the hour for requests per hour.",
      "Find *bursts*: minutes with more than 5 errors (status 500–599). Print them with the paths involved.",
      "Measure memory with `tracemalloc` and show it stays small however big the file is.",
    ],
    stretch: ["Read a `.gz` file directly with `gzip.open`.", "Make the tool a command-line program with `argparse` (`python logs.py access.log --top 5`)."],
  },
  {
    id: "inspector",
    title: "Binary file inspector",
    summary: "A tool that tells what a file is from its bytes, shows a hex dump, and reads the headers of PNG, BMP, WAV and ZIP files.",
    needs: ["bytes", "binary", "context", "exceptions"],
    steps: [
      "Write `detect(path)` that reads the first 16 bytes and recognises at least five formats by their signature (PNG, JPEG, GIF, PDF, ZIP).",
      "Write a hex dump with offsets and a text column (lesson 13), with an option to start at an offset and show `n` bytes.",
      "Read the PNG header: width, height, bit depth and colour type from the IHDR chunk (big-endian, `struct`). Then list all chunks with their type and length.",
      "Read a BMP or WAV header (little-endian): size, and for WAV the sample rate, channels and duration.",
      "Raise your own `FormatError` with a clear message for files that are cut off or damaged.",
    ],
    stretch: ["Check the CRC of every PNG chunk with `zlib.crc32`.", "List the files inside a ZIP by reading its central directory yourself, and compare with the `zipfile` module."],
  },
  {
    id: "bmp",
    title: "Draw images from scratch",
    summary: "Write BMP image files byte by byte, then draw shapes, gradients and a Mandelbrot fractal into them.",
    needs: ["bytes", "binary", "functions", "classes"],
    steps: [
      "Learn the BMP format: a 14-byte file header and a 40-byte info header (little-endian), then rows of blue-green-red bytes, bottom row first, each row padded to a multiple of 4 bytes.",
      "Write a class `Canvas(width, height)` with a `bytearray` of pixels, `set(x, y, color)` and `save(path)`. Colours are packed integers `0xRRGGBB` (lesson 12).",
      "Add drawing functions: lines, rectangles, circles, a gradient.",
      "Draw the Mandelbrot set: colour every pixel by how many steps the point takes to escape.",
      "Draw the fractal with a `ProcessPoolExecutor`, one row per task, and compare the time (lesson 14).",
    ],
    stretch: ["Write the same image as PNG: signature, IHDR, IDAT with `zlib.compress`, IEND.", "Make an animated sequence of frames zooming into the fractal."],
  },
  {
    id: "bank",
    title: "A bank with transactions",
    summary: "Accounts of different kinds, transfers that either fully happen or not at all, and a history you can replay.",
    needs: ["classes", "inheritance", "exceptions", "context", "decorators"],
    steps: [
      "Write an abstract `Account` with a balance in cents (no floats for money), and subclasses `Checking` (may go below zero up to a limit) and `Savings` (interest, no overdraft).",
      "Give the module its own exceptions: `BankError`, with subclasses such as `InsufficientFunds` and `AccountFrozen`, carrying useful attributes.",
      "Write a context manager `transaction(bank)` that undoes every change in the block if an exception happens (lesson 9).",
      "Write a decorator `@logged` that records every operation (name, arguments, result or error) in a history list.",
      "Replay the history on an empty bank and check that you end up with the same balances.",
    ],
    stretch: ["Make transfers thread-safe with a lock per account (avoid deadlocks by always locking in the same order).", "Save and load the bank as JSON with dataclasses."],
  },
  {
    id: "linkcheck",
    title: "Concurrent link checker",
    summary: "Check hundreds of links at once and report which are broken, first with threads, then with asyncio.",
    needs: ["concurrency", "asyncio", "exceptions", "collections"],
    steps: [
      "Start with a fake `fetch(url)` that sleeps a random time and sometimes raises an error, so you can test without a network.",
      "Check 200 links one by one, then with a `ThreadPoolExecutor`. Print the time of both.",
      "Write the same with `asyncio`: `gather` with a `Semaphore` that allows at most 20 checks at a time, and a timeout per link.",
      "Report: working, broken (with the error), too slow. Group the broken ones by error type with a `defaultdict`.",
      "Then use the real network: `urllib.request` in threads, or `httpx`/`aiohttp` with asyncio, on the links of a page you are allowed to check.",
    ],
    stretch: ["Follow links on the same site up to a depth of 2, without checking a page twice.", "Retry failed links with exponential back-off."],
  },
  {
    id: "vm",
    title: "A tiny virtual machine",
    summary: "Design a bytecode for a stack machine, write an assembler that turns text into bytes, and an interpreter that runs them.",
    needs: ["bytes", "binary", "decorators", "classes", "exceptions"],
    steps: [
      "Design instructions such as `PUSH n`, `ADD`, `SUB`, `MUL`, `JMP addr`, `JZ addr`, `PRINT`, `HALT`, each one opcode byte, some followed by a 2-byte operand.",
      "Write an assembler: text in, `bytes` out (with `struct`), with labels for jumps.",
      "Write the interpreter as a class with a stack and a program counter. Register the handler of each opcode with a decorator `@op(0x01)`.",
      "Raise your own exceptions for stack underflow, unknown opcodes and jumps outside the program, with the address.",
      "Write programs in your assembly: count down from 10, compute a factorial, print the first Fibonacci numbers.",
    ],
    stretch: ["Add a disassembler that turns the bytes back into text.", "Add `CALL` and `RET` with a second stack, and write a recursive program."],
  },
  {
    id: "pipeline",
    title: "A mini data pipeline library",
    summary: "A small library to describe data processing steps with decorators and run them lazily, with type hints throughout.",
    needs: ["decorators", "generators", "itertools", "typing", "functions"],
    steps: [
      "A step is a generator function that takes an iterable and yields results. Write a decorator `@step` that registers steps by name in a dict.",
      "Write `Pipeline` that chains steps (`Pipeline(['read', 'clean', 'dedupe'])`) and runs them lazily on any iterable.",
      "Write useful steps: `batch(n)`, `take(n)`, `unique(key)`, `window(n)` using `itertools`. Steps with arguments need a decorator factory.",
      "Add full type hints with generics, and run mypy until it is happy.",
      "Package it: a folder with `__init__.py`, a `pyproject.toml`, and tests in a `tests/` folder.",
    ],
    stretch: ["Let steps run in a thread pool with an option `@step(parallel=True)`.", "Add timing per step with a context manager, and print a report after a run."],
  },
  {
    id: "adventure",
    title: "Text adventure engine",
    summary: "An engine for text adventures where rooms, items and characters are data, with saving and loading.",
    needs: ["classes", "inheritance", "collections", "typing", "objects"],
    steps: [
      "Model rooms, exits, items and the player with dataclasses and type hints.",
      "Use inheritance for item kinds (keys open doors, food can be eaten, containers hold items) and a mixin for things that can be described.",
      "Write a command parser: `go north`, `take lamp`, `use key on door`, with a dict that maps verbs to methods.",
      "Load the world from a JSON file, and save and load the game state. Be careful with copies: a new game must not share objects with a saved one.",
      "Write a small adventure of at least 8 rooms with a puzzle.",
    ],
    stretch: ["Add an undo command that keeps deep copies of earlier states (lesson 1).", "Add characters that move each turn, as generators that yield their next action."],
  },
];
