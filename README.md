# enginenoir.github.io

The repository for a personal blog, plus a small web CTF for students (English + Dutch).

## Structure

```
.nojekyll                  tells GitHub Pages to publish every file as it is (no Jekyll)
index(_nl).html            home page (English / Dutch; change both): a selection screen, and the sections it opens (#projects, #personal, #links)
misc/videos.html           video recommendations
content/content_template.html   template for new pages on the main site
hardware/simulator(_nl).html     hardware simulator (English / Dutch), see "Hardware simulator" below
escaperoom/escape_room(_nl).html escape room "Operation Deep Freeze" (English / Dutch), see "Escape room" below
python/learn(_nl).html     "Learn Python" course next to the Jupyter notebooks (English / Dutch), see "Learn Python" below
ai/learn(_nl).html         "How AI learns": interactive course on neural networks and AI (English / Dutch), see below
numbers/learn(_nl).html    "Number systems": binary, hex, any base, bits, colours, text (English / Dutch), see below
sql/mystery(_nl).html      "SQL murder mysteries": two cases with downloadable CSV data (English / Dutch), see below
automata/learn(_nl).html   "Automata, grammars and Turing machines" course with question generator (English / Dutch), see below
encryption/learn(_nl).html "Encryption": Caesar, Vigenère, one-time pad, Enigma, public keys, hashing, salting (English / Dutch), see below
dutch/practice.html        personal project: practise de/het/die/dat/deze/dit (English interface), see below
pydeep/learn.html          personal project: "Python in depth", Python beyond the basics (English), see below
rust/learn.html            personal project: "Rust in depth", a complete Rust course plus WebAssembly (English), see below
aideep/learn.html          personal project: "AI in depth", agents, alignment and AI safety (English), see below
godot/learn.html           personal project: "Godot in depth", making games with Godot 4 (English; learn_nl.html: Dutch), see below
electronics/learn.html     personal project: "Electronics in depth", circuits, microcontrollers and embedded design (English; learn_nl.html: Dutch), see below
content/web/, content/no_secrets_here.html   separate projects (unchanged)

css/site.css               look of the main site and base of every course: colours, fonts, panels (red = titles, cyan = clickable or
                           selected, yellow = main button and highlights in figures; lesson texts call those "yellow")
css/ctf/ctf.css            "terminal" look shared by every CTF page
css/ctf/devtools-demo.css  the animated browser clips
css/style_flag(_nl).css    challenge stylesheet of the "What is CSS?" page (contains a flag!)

ctf/flag_submit.html       mission control (English)  ── flags are submitted here
ctf/pages/*.html           English challenge pages
ctf_nl/flag_submit_nl.html mission control (Dutch)
ctf_nl/pages/*.html        Dutch challenge pages
ctf/wordlists/, ctf_nl/wordlists/   short default-login wordlists linked from the admin page

js/ctf/flag-data.js        missions, hints and flag verifiers (no plaintext flags)
js/ctf/progress.js         checks flags, saves progress in a cookie
js/ctf/mission-control.js  terminal, mission cards, toasts on the submission page
js/ctf/hud.js              "x/13 flags" counter in the top bar of challenge pages
js/ctf/devtools-demo.js    animated "where do I find it?" clips with browser toggle
js/ctf/challenges/*.js     the (deliberately obfuscated) challenge scripts

js/home/sections.js        home page: shows the section named in the address, hides the others
js/shared/progress.js      progress of all courses: in the browser's localStorage, and one hashed .txt file
js/shared/review.js        the feedback page and progress bar of the courses
css/shared/progress.css    their look (classes start with pg-)
js/shared/cite.js          numbered citations ([@id] in a text) and the list of sources under a page
css/shared/cite.css        their look (classes start with ct-)
js/*/sources.js            the sources of one course (numbers, os, automata, sql, dutch, python,
                           pydeep, rust, hardware, electronics, encryption), with the hook that turns [@id] into citations

images/ctf                 CTF emblem (SVG); favicon.svg is the main-site icon
                           (after changing favicon.svg, raise ?v=3 in the icon links so browsers reload it)
tools/hash-flags.js        generates verifiers for new flags
tools/pydeep-record.js     records the outputs of "Python in depth" with real Python, and checks its content
tools/rust-record.js       records the outputs and compiler messages of "Rust in depth" with real Rust, and checks its content
tools/godot-record.js      runs the scripts of "Godot in depth" in Godot and plays them (godot-tests/)
tools/electronics-record.js  compiles the sketches of "Electronics in depth", records what they print, and checks its content
tools/encryption-check.js  tests the ciphers of "Encryption" against published values, and checks its content
tools/nl-check.js          checks that the Dutch lessons in js/*/content/nl/ match the English ones
```

## How flags are checked and saved

`flag-data.js` never contains the flags. For every flag it stores a verifier:

```
key      = first 32 hex chars of SHA-256(salt + "|" + flag in lowercase)
verifier = SHA-256(key)
```

A submitted flag is correct when `SHA-256(key)` matches a verifier. The cookie
`ctf_progress` only stores the keys of found flags. Because SHA-256 is one-way,
the flags cannot be recovered from the cookie, and copying verifiers from the
JavaScript into the cookie does not work either (every key is re-checked on load).
Progress is shared between the English and Dutch versions.

Hashing uses the browser's Web Crypto API, which needs `https://` or `localhost`.
To test locally, run a small web server from the repository root, for example:

```bash
python3 -m http.server 8000
```

and open http://localhost:8000/ctf/flag_submit.html

## Adding or changing a flag

1. Put the flag in its challenge page or script.
2. Generate its verifier: `node tools/hash-flags.js "zcc{my_new_flag}"`
3. Add `{ mission: "...", verifier: "..." }` to `flags` in `js/ctf/flag-data.js`
   (and a mission to `missions` if it belongs to a new page).
4. Update the "13 flags" text on both submission pages if the total changed.

## Adding a browser clip to a page

Add the stylesheet `css/ctf/devtools-demo.css`, the script `js/ctf/devtools-demo.js`
and an element like:

```html
<figure class="devtools-demo" data-feature="console"></figure>
```

Features: `inspector`, `source`, `styles`, `console`, `storage`, `url`.
Captions (English + Dutch), menus and tab names per browser are at the top of
`devtools-demo.js`.

## Hardware simulator

`hardware/simulator.html` (English) and `hardware/simulator_nl.html` (Dutch) are the
same page: the scripts read `<html lang>` and pick the text. All text in the data
files is written as `{ en: "...", nl: "..." }`.

```
css/hardware/simulator.css     look of the simulator (slot placement is in section 5)
js/hardware/core.js            HW namespace, language helpers, all interface text (HW.STRINGS)
js/hardware/data/components.js component categories (description, which specs to show) and all parts
js/hardware/data/icons.js      one line icon (SVG) per category
js/hardware/data/models.js     the 3D model of every part, built from boxes, cylinders and spheres
js/hardware/data/slots.js      where parts can go (CPU socket, PCIe slots, desk, ...)
js/hardware/data/workloads.js  what programs store in VRAM (used by the VRAM view and the FPS metric)
js/hardware/data/presets.js    the "Start from" builds, including the broken one to repair
js/hardware/engine/evaluate.js all calculations and compatibility checks; tuning numbers in HW.MODEL
js/hardware/engine/metrics.js  the rows under "Performance", with their explanations
js/hardware/engine/boot.js     order of the "Power on" boot log
js/hardware/panels/            "deep dive" close-ups: registry.js + one file per panel
                               cpu-cycle.js         fetch, decode, execute on a tiny 4-bit computer
                               memory-hierarchy.js  registers, caches, RAM, SSD, HDD side by side
                               thermals.js          CPU temperature and clock over two minutes
                               gpu-parallel.js      CPU vs GPU painting the same image
                               vram.js              what fills the GPU memory
                               file-search.js       searching files on an SSD vs an HDD
                               hdd-defrag.js        fragmentation and defragmenting
js/hardware/ui/viewer3d.js     small 3D viewer for the models (no libraries; drag or arrow keys to rotate)
js/hardware/ui/drag-drop.js    dragging (mouse/pen anywhere, touch from the ⠿ grip)
js/hardware/ui/simulator.js    draws everything and handles clicks and drops
```

Common changes:

- **New part:** copy a part in `components.js`, give it a new `id` and change the numbers.
  Its 3D model comes from the category's function in `models.js`, which reads the part's specs.
- **Change a 3D model:** edit the shapes in `models.js` (sizes in cm, y is up). The shape
  types are described at the top of `ui/viewer3d.js`; the viewer scales every model to fit.
- **New spec on a part:** add the field to the parts and a line to its category's `specs`
  list so the inspector shows it. Use it in `evaluate.js` if it should affect results.
- **New problem check:** add an `add("error" | "warn" | "info", stage, slot, "issue.myKey", {...})`
  in `evaluate.js` and the text `"issue.myKey"` in both languages in `core.js`.
- **New metric:** add an entry to `HW.METRICS` in `metrics.js`.
- **New deep dive** (e.g. boot order, PSU efficiency): create
  `js/hardware/panels/my-panel.js` that calls `HW.registerPanel({...})` (the fields are
  explained at the top of `registry.js`), and add its `<script>` tag to both pages among the
  other panels: the order of the tags is the order of the tabs. Setting `category: "hdd"`
  (or a list such as `["ssd", "hdd"]`) adds a button to that component in the inspector.
- **Change the CPU program:** edit `PROGRAM` and `OPCODES` at the top of `panels/cpu-cycle.js`.

Prices in `components.js` are rough euro street prices. RAM, graphics cards, SSDs and
hard drives were updated in December 2026 (the memory shortage made RAM about 4× and
storage about 2× as expensive); update the `price` fields when the market changes.

The build is saved in `localStorage` (`hw_build_v1`) so a refresh keeps it.

## Escape room

`escaperoom/escape_room.html` (English) and `escaperoom/escape_room_nl.html` (Dutch) are a
guided hacker escape room for 1st and 2nd year students: 13 layers plus a final code. Every
layer has a short story, a lesson ("What you need to know"), a task, often an interactive tool,
three hints and a debrief that explains how the skill is used in real life. Each cracked layer
unlocks one letter of the escape code that opens the final layer.

```
escaperoom/escape_room(_nl).html  the pages (only the language texts differ)
escaperoom/files/                 photos, the hidden "notes" pages and the broken file used by layers
css/escaperoom/escape-room.css    extra styles on top of css/ctf/ctf.css
js/escaperoom/core.js             shared helpers: language, answer checking, saving progress
js/escaperoom/levels.js           every layer: texts, hints, tool and answer checks
js/escaperoom/tools/*.js          the tools: image viewer, Caesar and Base64 decoders, practice inbox,
                                  PIN vault with script runner, hex editor
js/escaperoom/room.js             draws the page, checks answers, hints, progress, certificate
tools/hash-escape.js              makes the answer checks for levels.js
```

Answers are not stored in the pages. Like the CTF flags, `levels.js` only holds one-way checks,
and each layer's code letter can only be unlocked with a correct answer. Answers are compared
without capitals, spaces or accents, and a layer can accept several answers (English and Dutch).
Progress is saved in the browser's localStorage, shared by both languages.

Common changes:

- **Change an answer:** run `node tools/hash-escape.js <layer id> <letter> "<answer>" ["<other answer>"]`
  and replace the `answers` of that layer in `levels.js` with the printed lines.
- **Change texts or hints:** edit the `{ en, nl }` texts in `levels.js`.
- **New layer:** copy a layer in `levels.js`, give it a new `id` and letter, and make its answers
  with the tool. Remember that the final layer's code is made of all the letters.
- **New tool:** add `js/escaperoom/tools/my-tool.js` that calls `ER.registerTool("my-tool", { render(container, level) {...} })`,
  add its `<script>` tag to both pages, and set `tool: { name: "my-tool" }` on a layer.
- **Online sources:** layers 7 (a GitHub profile), 9 (lazarus.day) and 10 (this site's `server`
  header) depend on other websites. If one of them changes, update that layer's answer.

## Progress and feedback in the courses

Every course with exercises (Number systems, Operating systems, How AI learns, SQL murder mysteries,
Automata, Encryption, Dutch practice, Learn Python, Python in depth, Rust in depth and AI in depth) has a **feedback page**: what the student has done, what
is going well, what needs more practice (and why: "only 1 of 4 right the first time", "you needed a
hint for 3 of 5"), and what to do next, with links to the sections to read again and to practice of
exactly that part. The hardware simulator, the web CTF and the escape room have none.

**Where progress is kept.** Nothing is ever sent to the website (there is no server). While a student
uses the site, the progress of every course is kept in the browser's localStorage, under one key
for all courses: `enginenoir-progress-v1` = `{ name, savedAt, dirty, courses: { <course>: { title,
line, data } }, pending }`. School computers often wipe the browser, so students also save **one
progress file for all courses** ("Save progress", in any course) and load it next time ("Load
progress", in any course). Loading adds the file to what the browser has: a course that has no
progress in this browser gets its part at once; otherwise the part waits under `pending` and is
merged when that course is opened. Every course shows whether there is progress that is not in a
saved file yet. Older keys of a course (`py-learn-v1`, `sq-progress-v1`, `du-stats-v1`,
`au-score-v1`) are read once and removed.

The courses share `js/shared/progress.js` and `js/shared/review.js` (Learn Python keeps its own data
in its part of the same store and file; see below):

- `Progress.create({ course, title })` gives the record of one course. The course reports answers
  with `P.attempt(skill, ok, { item })` and hints or solutions with `P.helped(skill, { item })`.
  A *skill* is a part of the course (an exercise type, a topic, a chapter, a part of SQL);
  an *item* is one question: only its first answer decides "right the first time".
- The file `enginenoir-progress-NAME-DATE.txt` holds the name, one readable line per course, and one
  line `ENP2Z-all-<compressed JSON, base64url>-<SHA-256>`. The SHA-256 (of a fixed text and the data)
  makes the page refuse a file that was changed or cut off. It is a check, not a lock: progress is
  for learning, not for a grade.
- `Progress.reviewPage(P, { skills })` draws the feedback page. Each skill is
  `{ id, title, read: [{ label, href }], practise: { label, href } }`. Its status: *not tried*;
  *going well* (at least 3 items, ≥ 80 % right the first time, also lately, help in ≤ 25 %);
  *needs practice* (< 50 % right the first time, mostly wrong lately, or help in more than half);
  *almost* in between.

| Course | Feedback page | Skills |
| --- | --- | --- |
| Number systems | `#/feedback` | one per exercise type; links to the section above its exercises |
| Operating systems | `#/feedback` | one per topic (quizzes and command tables); also wrong questions and simulator missions |
| How AI learns | `#/feedback` | one per chapter (its quiz); also the questions to look at again |
| SQL murder mysteries | `#/feedback` | one per section of the SQL guide that the steps need; also the steps of each case |
| Automata | `#/feedback` | one per kind of question of the practice page |
| Dutch practice | tab `#feedback` | flash cards per kind of word, fill-in sentences per type |
| Learn Python | `#/progress` | per lesson: exercises, puzzles, predictions and quiz answers that went wrong |
| Python in depth | `#/feedback` | one per lesson; also misconceptions, reading versus writing code, extra exercises and projects that fit |
| Rust in depth | `#/feedback` | the same as Python in depth (the same engine, `js/course/`) |
| Electronics in depth | `#/feedback` | the same as Python in depth (the same engine, `js/course/`) |
| Godot in depth | `#/feedback` | the same as Python in depth (the same engine, `js/course/`) |
| Encryption | `#/feedback` | the same as Python in depth (the same engine, `js/course/`) |
| AI in depth | `#/feedback` | one per chapter (its quiz), as How AI learns (the same engine, `js/ai/`) |

## Sources and citations

Every course backs up its claims with sources, the way *How AI learns* does. *How AI learns* and
*AI in depth* have their own system (see their sections); the other courses and projects share
`js/shared/cite.js` (global `Cite`):

- Each course has a `sources.js`, loaded right after its `core.js`. It calls `Cite.add({ id: {
  authors, year, title, venue, url, kind, note? } })`, where `kind` is book, paper, standard, docs,
  report, law, article, web or video, and then wraps the course's text function:
  `NB.rich = Cite.wrap(NB.rich, NB.L)`.
- In any lesson text, `[@id]` or `[@id1; @id2]` becomes a numbered link. Put it at the end of the
  sentence it supports, before the full stop, in **both** languages.
- The lesson view calls `Cite.begin()` before it draws a page and puts `Cite.list()` under it: the
  numbered list of the sources cited on that page. The list is live, so a source first cited in a
  quiz explanation that appears later is added to it then.
- Clicking a citation scrolls to its source without changing `location.hash`, so the hash routers
  never see it. On a view without a list it opens the source in a new tab.
- Pages written in HTML (the Rules tab of Dutch practice) write `[@id]` in the HTML and call
  `Cite.scan(element)`. The hardware simulator draws its panels with template strings, so
  `js/hardware/sources.js` runs `Cite.scan` from a `MutationObserver` and keeps one list at the
  bottom of the page.
- A source's title, venue and note can be `{ en, nl }`; the headings follow `<html lang>`.

Prefer the original source (a standard, the official documentation, the paper) over a summary of
it, and link to a stable address: a DOI, an RFC, a documentation page, or for a book a WorldCat
search on its ISBN.

## Learn Python

`python/learn.html` (English) and `python/learn_nl.html` (Dutch) are a companion to chapter 11
"Python". Students write and run their code in their own Jupyter notebooks; this site explains,
shows examples, quizzes, checks their work and helps them review. **The site runs no code at all**:
it needs no CDN or server, and works on school networks that block them.
It is one page with a hash router (`#/lesson/loops`, `#/notebooks`, `#/error-helper`, `#/projects`,
`#/review`, `#/progress`, and `#/lesson/<id>/<section id>` to open a lesson at a section); everything is drawn by JavaScript from the content files.

```
python/learn(_nl).html          the pages (only the language texts and lang="…" differ)
python/teacher(_nl).html        the teacher dashboard for students' progress files
css/python/teacher.css          the dashboard's styles (classes start with tc-)
css/python/python.css           all styles (classes start with py-)
js/python/core.js               helpers: language ({ en, nl }), DOM building, mini-markup, downloads, copy
js/python/text.js               every interface text, in both languages
js/python/progressdata.js       progress data without a page: mastery, summary, merging, the progress code
js/python/store.js              progress (the "python" part of the shared store): activities, review boxes,
                                misconceptions
js/python/feedback.js           the feedback on "My progress": going well, needs practice (with links
                                to the lesson sections), what to do next
js/python/progressfile.js       save / load progress as a .txt file with a progress code
js/python/highlight.js          Python syntax highlighting
js/python/editor.js             read-only code view with highlighting and line marks
js/python/errors.js             friendly explanations of Python errors, and the list of misconceptions
js/python/widgets/*.js          recorded output, step-by-step tracer, predict, quiz, Parsons puzzle,
                                exercise (done in the notebook, with checks and an output comparison)
js/python/views/*.js            the pages: home, lesson, error helper, projects, review, progress
js/python/export.js             download a lesson, exercise or program as a Jupyter notebook (.ipynb)
js/python/content/lessons-*.js  the 16 lessons (basics, intermediate, advanced)
js/python/content/projects.js   project ideas
js/python/content/notebooks.js  the guide "Your own notebook": cells in VS Code, Colab and Jupyter,
                                with links to videos (edit the links there)
js/python/content/recorded.js   GENERATED: the output and step-by-step traces of every example
js/python/teacher/*.js          the dashboard: texts, reading files, charts, class overview, students
tools/python-record.js          makes recorded.js with real Python, and checks every exercise
tools/python/recorder.py        the Python side of that tool (runs on the teacher's computer only)
```

**Recorded output.** "Show output", "Step through", predictions and "What happens" (for fix
exercises) show output that was recorded beforehand with real Python. After changing an example or
an exercise, run (needs Node.js and Python 3):

```bash
node tools/python-record.js
```

It records every example (for each list of input lines in its `runs`, or its `stdin`), checks that
every model solution passes its tests and that every "fix"/"modify" starter fails at least one,
writes `js/python/content/recorded.js` and lists any problem (for example an example that calls
`input()` without `runs`). Commit the new `recorded.js`. An example without a recording shows
"run it in your notebook" instead.

**Saving progress.** Progress is kept in the browser's localStorage (shared with the other courses,
see "Progress and feedback in the courses"), which school computers often wipe. Students fill in
their name in the save box; *Save progress* then downloads the progress file of all courses,
`enginenoir-progress-NAME-DATE.txt`. Older Learn Python files (`python-progress-NAME-DATE.txt`, code
`PYP1Z-<compressed JSON, base64url>-<checksum>`) can still be loaded. *Load progress* accepts the
file or the pasted code, rejects damaged codes, and merges: for every activity and question the newest entry wins, so loading
never loses work. The menu shows whether there are unsaved changes, and the browser warns before
closing the page with unsaved progress. The code is not encrypted: it is for convenience, not a
grade record (a student could make a code by hand).

**Teacher dashboard.** `python/teacher.html` (and `teacher_nl.html`) reads the progress files that
students hand in (the file of all courses, of which it shows the Learn Python part, or an older
Learn Python file): choose a folder, choose files, or drop them on the page. Files are read in the
browser only; nothing is uploaded or kept, and reloading the page forgets them. The name comes from
the progress code (or else the file name); files with the same name (ignoring capitals, accents and
spaces) are combined, newest work first. Files that are not progress files are listed and skipped.

- *Class overview* is anonymous (only counts), for the projector: big numbers, mastery per lesson,
  exercises solved per student, right answers by confidence, the most common open misconceptions,
  the hardest quiz questions, and every exercise with how students say it went. Each chart has a
  tooltip on hover or keyboard focus and a "Show as table" view.
- *Students* is a sortable table (with "hide names" and a CSV download that opens in Excel), and a
  page per student: mastery and exercises per lesson, quiz answers, open misconceptions, quiz
  questions that are wrong now, and project milestones.

The page is not hidden or protected (it holds no student data itself); it is linked in the footer
of the course pages.

**Teaching approach.** Every lesson follows *predict, run, investigate, modify, make* (PRIMM):
students predict output before seeing it, step through code line by line (with the variables
shown, and an optional "guess the next line" mode), change examples in their notebook ("Try this"),
then write code themselves. Exercises list exactly when the program is right, give test cells for
the notebook, compare pasted output with the expected output, offer hints step by step and show
the model solution only on request. Students then say how it went (myself / with help / not yet).
The *Error helper* explains a pasted error message from the notebook in plain language and links
to the right lesson. Wrong quiz answers explain the misconception behind them; these
misconceptions are counted on *My progress* and link back to the right lesson. Students rate their
confidence, so the progress page can show over- and under-confidence. Quiz questions come back for
review after 1, 3, 7 and 16 days. Projects have milestones and a rubric for self-assessment.

**Safety.** No code runs in the browser or on a server. The page's Content-Security-Policy only
allows scripts and styles from this site (plus Google Fonts) and blocks JavaScript `eval`; text
students paste (output, errors, progress codes) is only ever shown as plain text.

Common changes:

- **Change texts:** lesson texts are in `js/python/content/`, interface texts in `js/python/text.js`.
  Every text is `{ en: "...", nl: "..." }`.
- **New lesson:** copy a lesson object in a `lessons-*.js` file and give it a new `id`. The block
  format is explained at the top of `lessons-basics.js`; each block type's options are at the top
  of its widget file in `js/python/widgets/`. Quiz question ids must be unique: they are used to save
  progress. Then run `node tools/python-record.js`.
- **New exercise test:** the test types (`io`, `call`, `expr`, `static`, `source`) are explained at the
  top of `js/python/widgets/exercise.js`. `tools/python-record.js` checks that the solution passes
  and the starter fails.
- **New project:** add an object to `PY.projects` in `content/projects.js`.
- **Notebook guide or its videos:** edit `js/python/content/notebooks.js`. A video link is
  `{ title, by, url, kind: "video" }`; the file explains the other kinds.

## How AI learns

`ai/learn.html` (English) and `ai/learn_nl.html` (Dutch) are an interactive course about neural
networks, training data, kinds of learning, language models, transformers, and the risks and
controversies of AI. Every demo runs in the browser (the networks are small and really train, with
backpropagation in `js/ai/nn.js`); nothing is sent anywhere, and the pages load nothing from other
sites except the fonts. One page with a hash router: `#/` (start), `#/chapter/<id>` (and
`#/chapter/<id>/quiz`), `#/sources`, `#/feedback` (see "Progress and feedback" above).

```
ai/learn(_nl).html          the pages (only the language texts and lang="…" differ)
css/ai/ai.css               all styles (classes start with ai-); chart colours are the --ai-* variables
js/ai/core.js               helpers: language ({ en, nl }), DOM building, mini-markup with [@source]
                            citations, seeded random numbers, softmax, canvas, sliders and buttons
js/ai/text.js               interface texts (widgets keep their own texts at the top of their file)
js/ai/sources.js            every source: authors, year, title, venue, link, kind, optional note
js/ai/nn.js                 a small neural network with backpropagation
js/ai/datasets.js           2D practice data (blobs, XOR, circle, moons, spiral), with noise, wrong
                            labels, a gap and imbalance
js/ai/figures.js            drawings made of HTML (AI ⊃ ML ⊃ DL ⊃ LLM, the training loop)
js/ai/widgets/*.js          the demos: neuron, gradient descent, network trainer with inside view,
                            bias lab, k-means, Q-learning, adversarial example, GAN, tokenizer (BPE),
                            sampling (temperature, top-k, top-p), word-chain model, attention,
                            positional encoding, transformer diagram, quiz
js/ai/content/home.js       the start page
js/ai/content/NN-*.js       the chapters, in order (the order of the <script> tags in the pages)
js/ai/feedback.js           progress record (AI.progress) and the feedback page
js/ai/app.js                menu, routing, chapter rendering, source lists, the sources page
```

**Writing a chapter.** A chapter is `{ id, title, summary, minutes, intro, blocks }`, all texts
`{ en, nl }`. The block types are listed at the top of `js/ai/app.js` (paragraphs, headings, lists,
notes, tables, cards, a timeline, figures, a widget with "things to try", a quiz). In texts,
`**bold**`, `*italic*`, `` `code` `` and `[label](https://…)` work, and `[@id]` or `[@id1; @id2]`
cites a source from `js/ai/sources.js`: it becomes a numbered link, and the source is listed under
the chapter. The sources page shows in which chapters each source is used. A quiz explanation may
only cite a source the chapter already cites (it is drawn later, when the question is answered).

**Sources.** Prefer the original paper. Court cases and other news change: the note of such a
source says when its status was last checked; update it when you check again. Some demos use
made-up numbers (sampling scores, attention vectors) to show an idea clearly; they say so on the page.

## Number systems

`numbers/learn.html` (English) and `numbers/learn_nl.html` (Dutch) are a course about binary,
hexadecimal and any base from 2 to 36: place value, bits and bytes, conversions, arithmetic, two's
complement, colour codes, ASCII and Unicode (UTF-8, UTF-16). Every topic has theory, worked examples
that show each step, widgets, and exercises that are checked on the page. Everything runs in the
browser; nothing is sent anywhere and the pages load nothing from other sites except the fonts.
One page with a hash router: `#/` (start), `#/topic/<id>`, `#/practice?…` (exercise generator),
`#/tools` (converter and calculators), `#/feedback` (see "Progress and feedback" above);
`#/topic/<id>/<section id>` opens a topic at a section.

```
numbers/learn(_nl).html       the pages (only the language texts and lang="…" differ)
css/numbers/numbers.css       all styles (classes start with nb-), including the print style
                              that turns the practice page into a worksheet
js/numbers/core.js            helpers: language ({ en, nl }), DOM building, mini-markup, seeded
                              random numbers, sliders, inputs, toggles, panels
js/numbers/text.js            interface texts (widgets keep their own texts at the top of their file)
js/numbers/base.js            the maths, with BigInt so long numbers stay exact: parse and format
                              in any base, conversions, column addition/subtraction, long
                              multiplication, two's complement, UTF-8/UTF-16, colours. Every
                              function returns its working steps as plain data
js/numbers/exercises.js       exercise types: make one, check an answer, give the hint and the steps
js/numbers/widgets/steps.js   draws the working steps (NB.steps) for any result of base.js
js/numbers/widgets/*.js       counter, place values, clickable bits, converter, calculator, two's
                              complement, colour mixer, ASCII table, text encoder, mojibake,
                              exercise blocks and the practice page
js/numbers/content/home.js    the start page
js/numbers/content/NN-*.js    the topics, in order (the order of the <script> tags in the pages)
js/numbers/feedback.js        progress record (NB.progress), skills and the feedback page
js/numbers/app.js             menu, routing, topic rendering, the tools page
```

**Writing a topic.** A topic is `{ id, title, summary, minutes, intro, blocks }`, all texts
`{ en, nl }`. The block types are listed at the top of `js/numbers/app.js`. Two are special here:
`{ steps: () => NB.num.convert("1011", 2, 16) }` shows a worked example (any function of
`js/numbers/base.js`), and `{ exercises: { types, options, count, level } }` adds exercises to the
page. In texts, `**bold**`, `*italic*`, `` `code` `` and `[label](#/practice)` work, and `1011_2`
is written as 1011 with a small 2 below it.

**Exercises.** Each type in `js/numbers/exercises.js` makes `{ prompt, answer, check(input), hint,
solution() }` from a seeded random generator, so the same set code and settings always give the
same exercises (useful for a whole class). The practice page keeps its settings in the address,
e.g. `#/practice?t=convert,add&l=2&n=10&s=4821`, so a set can be shared as a link. Answers are
checked by value: `0xFF`, `ff` and `1111 1111` (in base 2) are all accepted.


## Operating systems

`os/learn.html` (English) and `os/learn_nl.html` (Dutch) are a course about operating systems.
It starts with three simulated desktops (Linux, Windows, macOS) that can be used on their own or
side by side, and then looks inside: user space and kernel space, system calls, task management,
device management, memory management, file management, and virtual machines compared with
containers. Everything is simulated in the browser: no real commands run and nothing is sent
anywhere. The pages load nothing from other sites except the fonts. Routes: `#/` (start),
`#/topic/<id>`, `#/desktop/<linux|windows|macos>` (one computer with missions, full width) and
`#/compare/<left>/<right>` (two computers side by side), `#/feedback` (see "Progress and feedback"
above); `#/topic/<id>/<id of a section, quiz-N or commands-N>` opens a topic at that part.

What the simulated computers can do, besides the file manager, terminal, task manager, text editor
and settings of each system:

- **Three Linux distros.** A *Distro* menu above a Linux screen switches between Ubuntu (GNOME with
  the dock on the left, `apt`), Fedora (plain GNOME without a dock, `dnf`, btrfs) and Arch (a
  minimal install without a desktop: one full-screen text console where you are logged in on
  `tty1`, `pacman`). Each distro is its own computer with its own files, kernel version,
  `/etc/os-release`, prompt and package manager. On Arch the missions that need a desktop program
  are left out.
- **More commands** (`js/os/sim/unixtools.js`): `neofetch` and `fastfetch` with a logo per distro
  (our own drawings), the package manager of the distro (`sudo apt install tree`, `sudo dnf
  install htop`, `sudo pacman -S cowsay`; without sudo you get the real error), the programs you
  can install that way (`tree`, `htop`, `cowsay`), and `uptime`, `id`, `ip a`, `systemctl`,
  `journalctl`, `hostnamectl`, `lscpu`, `lsb_release` (Ubuntu), `ifconfig` (macOS). Ubuntu and
  Fedora suggest the package for a missing command, as the real ones do.
- **Workspaces and an overview** (`js/os/sim/overview.js`): Activities on Linux (the button with
  one dot per workspace; GNOME's dynamic workspaces, always one empty at the end), Mission Control
  on macOS (in the Dock, or Ctrl+↑; add desktops with +) and Task View on Windows (in the taskbar;
  "New desktop"). Drag a window onto another workspace, or use ⇥ on it. Shortcuts: Ctrl+Alt+←/→
  (Linux, with Shift to take the window along), Ctrl+←/→ (macOS), Ctrl+Win+←/→ (Windows).
- **Search and lock screen.** The Linux overview, Spotlight (the magnifier in the macOS menu bar)
  and the Windows search button find programs and files in the home folder. Lock from the system
  menu (⏻, Linux), the menu at the top left (macOS) or Start (Windows).

```
os/learn(_nl).html          the pages (only the language texts and lang="…" differ)
css/os/os.css               course frame: menu, notes, tables, quizzes, command exercises
css/os/desktop.css          the simulated screens (bars, windows, programs, crash screens, missions)
css/os/widgets.css          the deep-dive widgets
js/os/core.js               helpers: language ({ en, nl }), DOM building, mini-markup, controls,
                            the step player (OS.stepper) and OS.onLeave for timers
js/os/text.js               interface texts (other files keep their own texts with OS.addText)
js/os/sim/profiles.js       one profile per system: names, kernel, shell, paths, processes,
                            devices, starting files. Most differences between the systems live here;
                            DISTROS holds what differs between Ubuntu, Fedora and Arch
js/os/sim/fs.js             an in-memory file system (paths per system, case rules, rights, hidden)
js/os/sim/machine.js        a simulated computer: process table, kill rules (panic, blue screen,
                            log out, restart of explorer.exe / Finder), events for the missions
js/os/sim/shell.js          bash/zsh and PowerShell: commands, aliases, real error messages
js/os/sim/unixtools.js      extra Unix commands: neofetch, apt/dnf/pacman, installable programs
js/os/sim/desktop.js        the screen per system: top bar/taskbar/Dock, menus, windows, workspaces,
                            crashes; the Arch console
js/os/sim/overview.js       Activities / Mission Control / Task View, search, the lock screen
js/os/sim/apps.js           file manager, terminal, task manager, text editor, settings
js/os/sim/missions.js       small tasks that tick themselves off from machine events
js/os/sim/workspace.js      puts one or two computers (and the missions) on a page
js/os/widgets/*.js          quiz and command exercises, system calls, scheduler, devices
                            (interrupt and driver tables), memory (page tables), files, virtual
js/os/content/home.js       the start page
js/os/content/NN-*.js       the topics, in order (the order of the <script> tags in the pages)
js/os/feedback.js           progress record (OS.progress) and the feedback page
js/os/app.js                menu, routing, block rendering
```

**Writing a topic.** A topic is `{ id, title, summary, minutes, intro, blocks }`, all texts
`{ en, nl }`. The block types are listed at the top of `js/os/app.js`. `{ desktop: "linux",
missions: ["kill", "kernel"] }` puts a simulated computer on the page (`missions: true` for all of
them; the ids are in `js/os/sim/missions.js`). `{ commands: [{ task, linux: [...], windows: [...],
macos: [...] }] }` is a "type the command on each system" exercise: the first answer is shown as
the model answer, all are accepted; on Windows capitals do not matter.

**Adding a command to a simulated shell.** Unix commands are in `unixShell` (`js/os/sim/shell.js`)
or, for the extras, in `js/os/sim/unixtools.js`; PowerShell cmdlets are in `PS_CMDLETS` (with
aliases and parameters) in `js/os/sim/shell.js`. Change the files, processes or devices of a system
in `js/os/sim/profiles.js`; a new Linux distro is one more entry in `DISTROS` there (plus a logo in
`unixtools.js` and a name in the *Distro* menu in `workspace.js`).

## SQL murder mysteries

`sql/mystery.html` (English) and `sql/mystery_nl.html` (Dutch): two murder cases for two lessons
of SQL. Students download the police files as CSV files, import them into an SQL tool (for example
SQLite Online or DB Browser for SQLite) and solve the case step by step. The site itself runs no
SQL: it explains, gives the downloads, and checks the answers.

- **Case 1, "The Maritime Museum"** (8 steps, 6 tables): `SELECT`, `WHERE`, `AND`, `ORDER BY`,
  `LIMIT`, `LIKE`, `IN`, `BETWEEN`, `COUNT`, and following keys from table to table by hand.
- **Case 2, "The Gala"** (10 steps, 11 tables): `JOIN` over up to four tables, `GROUP BY`,
  `COUNT`, `SUM`, joins on phone numbers and number plates.
- **SQL guide** (`#/guide`): every part of SQL the cases use, with examples on a small school
  database (not the case data). Each step links to the sections it needs.

Every step has an answer box, two or three hints (a nudge, the outline of the query, almost the
whole query) and, after all hints, the option to skip. Progress is kept in the browser and in the
progress file (see "Progress and feedback" above); `#/feedback` shows which parts of SQL went well,
and `#/case1/step-3` opens a step.

**Answers are never stored on the site.** `js/sql/answers.js` holds per step
`PBKDF2-SHA256(normalised answer, "<salt>|<case>|<step>", 150000 iterations)`; `js/sql/check.js`
hashes what a student types the same way. Normalising removes capitals, accents and everything
except letters and digits, so `AB-123-C` and `ab123c` are the same answer.

The data are made up and generated by a script that is **not** in this repository (it contains
the plot). The two languages have the same data, with Dutch table and column names in Dutch. The
data are built so that every step also works when a tool imports all columns as text: no step
depends on comparing numbers stored as text.

```
sql/mystery.html, sql/mystery_nl.html   the frame (English / Dutch)
sql/data/en|nl/case1|case2/*.csv        the downloads
css/sql/mystery.css                     the look
js/sql/core.js                          helpers: elements, **bold**/`code` text, SQL colouring, result tables
js/sql/text.js                          interface texts (en / nl)
js/sql/check.js                         answer check (PBKDF2 via crypto.subtle) and progress (SQ.record)
js/sql/answers.js                       the answer hashes (generated)
js/sql/data-info.js                     the list of files per case: rows, size, columns (generated)
js/sql/content/home.js                  start page: how it works, importing, relational databases
js/sql/content/guide.js                 the SQL guide
js/sql/content/case1.js, case2.js       story, table descriptions, steps, hints, epilogue
js/sql/feedback.js                      skills (parts of the SQL guide) and the feedback page
js/sql/app.js                           menu, routing, blocks, steps
```

**Changing a text or hint**: edit `js/sql/content/`. Hints and step texts must never contain an
answer. **Changing the data or answers** needs the generator; replacing the CSV files by hand
makes the answer hashes wrong.

## Automata, grammars and Turing machines

`automata/learn.html` (English) and `automata/learn_nl.html` (Dutch): a course on formal languages,
with interactive widgets and a question generator. Everything runs in the browser.

- **Seven chapters** (`#/c/<id>`): languages and grammars (notation, derivations, recursion, the
  Chomsky hierarchy) · finite automata (reading automaton graphs, DFA, NFA, limits) · grammars ⇄
  automata (right-linear grammars, both conversions) · parsing (stack, parse trees, recursive
  descent, precedence, ambiguity) · Turing machines (universal machine) · Turing completeness and
  computability (recursion, Church–Turing, decidable languages, halting problem, busy beavers) ·
  complexity (big O, parsing speed, P and NP).
- **Widgets**: an automaton runner (DFA and NFA, highlighted graph), grammar ⇄ automaton
  conversion, a bracket-checking stack, an expression parser with tokens, parse tree and syntax
  tree, two trees of an ambiguous grammar, a Turing machine with five programs, a growth table.
- **Practice** (`#/practice`): new questions every time. *Valid strings* (tick all strings a
  grammar accepts, with an explanation of where each wrong one fails), *write a grammar* (like
  `postcode := number number number number letter letter` with `letter` and `number` given),
  *read an automaton* (with the path through the graph as feedback) and *grammar ⇄ automaton*.
  Three levels for the grammar questions; the score counts every answer kept in the browser.
- **Feedback** (`#/feedback`): see "Progress and feedback" above.
- **Grammar lab** (`#/lab`): test any grammar on any string, see the position where it fails,
  and let the grammar generate examples.

**How grammars are checked.** `js/automata/grammar.js` reads the notation itself (a tokenizer and
a small parser; nothing is ever passed to `eval` or run as code), turns it into plain rules and
tests strings with Earley's algorithm, which handles any context-free grammar (also left
recursion and ambiguity). Limits keep it fast: 4000 characters of grammar, 60 rules, repeats up to
30, strings up to 120 characters and a budget of steps per check. Whether two context-free
grammars describe the same language is undecidable, so a student's grammar is compared with the
reference by testing: strings made by the reference must be accepted, near misses (small changes
of valid strings that the reference rejects) must be rejected, and strings made by the student's
grammar must be accepted by the reference. The feedback shows the shortest string that differs.

**Adding a grammar question**: add an entry to `AU.BANK.grammars` in `js/automata/bank.js`
(`ref` with English names, `given` rules, a description in both languages, extra strings that
must and must not match). Dutch names come from `AU.BANK.names.nl`. Then run the checks in Node:
every `pos` string must be accepted and every `neg` string rejected by `ref`.

```
automata/learn.html, learn_nl.html   the frame (English / Dutch)
css/automata/automata.css            the look, also of the SVG graphs and trees
js/automata/core.js                  helpers: elements, SVG, **bold**/`code` text, grammar colouring, random
js/automata/text.js                  interface texts and error messages (en / nl)
js/automata/grammar.js               grammar notation, Earley recognizer, generator, near misses, comparing
js/automata/automaton.js             DFA/NFA, running, grammar ⇄ automaton conversion
js/automata/turing.js                Turing machine and its example programs
js/automata/bank.js                  formats, automata and conversion examples for the questions
js/automata/questions.js             the question generator (pure, testable in Node)
js/automata/widgets/graph.js         draws an automaton (SVG)
js/automata/widgets/tree.js          draws a parse tree or syntax tree (SVG)
js/automata/widgets/machines.js      automaton runner, conversion, stack, Turing machine
js/automata/widgets/parse.js         expression parser, ambiguity, grammar tester/lab, growth table
js/automata/widgets/practice.js      the practice page
js/automata/content/*.js             start page and the seven chapters
js/automata/feedback.js              progress record (AU.progress) and the feedback page
js/automata/app.js                   menu, routing, blocks
```

## Encryption

`encryption/learn.html` (English) and `encryption/learn_nl.html` (Dutch) are a course of seven lessons:
Caesar, Vigenère, Vernam (the one-time pad), Enigma, private and public keys, hashing, and salting.
Every lesson has one or more interactive labs, a quiz, and an exercise on paper or in Python. Everything
is calculated in the browser; nothing is sent anywhere. The ciphers are for learning, not for real
secrets: the public keys use tiny numbers, and the pages say so.

It uses the course engine of "Python in depth" (`js/course/`, see below) with the lab styles of
"Electronics in depth"; progress is kept under `encryption`. The lessons show no recorded programs, so
`label` and `steps` in the config replace the texts of the start page that are about code.

```
encryption/learn(_nl).html           the pages (frame only)
css/encryption/encryption.css        the labs (classes start with cy-)
js/encryption/course.js              the config of this course (Course.config)
js/encryption/ciphers.js             all calculations, without any page (Ciphers)
js/encryption/labs.js                the 15 labs: shift, try every key, live Vigenère table, XOR per bit,
                                     any message fits, reused key with pictures, guessing words, Enigma,
                                     Diffie-Hellman, RSA, signing, two hashes, finding a PIN, the stolen
                                     database, the cost of a guess (PBKDF2, really run by the browser)
js/encryption/sources.js             the sources
js/encryption/content/               the lessons (part1–3.js), parts and tags, projects; nl/: the Dutch texts
```

**Changing something.** Edit it (a lesson: also the Dutch file), then run

```
node tools/encryption-check.js
node tools/nl-check.js
```

(needs only Node.js, about a second). The first compares the ciphers with published values: the Enigma
message of the 1930 manual, a German army message of 1941, Hamer's double-step table, the example of the
RSA paper, the SHA-256 values of NIST and known Vigenère examples. Then it does round trips with random
keys, tries every choice of the public key labs, and checks quiz answers, tags, links, labs and sources.
It can't check how the labs look or feel. The words in the labs are written as `T(en, nl)` in `labs.js`.
The advice in the table of the last lesson comes from OWASP and changes over time: look at it once a year.

## Dutch practice

`dutch/practice.html` is a personal project (listed under "Personal projects" on the home page):
practice for the Dutch words **de, het, die, dat, deze** and **dit**. The page has five tabs,
which can be linked to directly (`#cards`, `#fill`, `#rules`, `#words`, `#feedback`; also
`#cards/<kind of word>`, `#fill/<type>` and `#rules/rule-<id>`):

- **Flash cards**: de or het? The back of the card shows the rule of thumb (or that the word is an
  exception to it) and all forms: *deze/die stoel, het huis dat…, de huizen*.
- **Fill in**: sentences with one blank and six buttons. Generated from sentence patterns and the
  word pool (de/het, near and far, relative pronouns, plurals), plus hand-written sentences for
  *dat* as a conjunction, *dit is / dat zijn*, time expressions and fixed phrases.
- **Rules**: the explanation, written in the HTML.
- **Word list**: every noun with its plural and rule, searchable.
- **Feedback**: see "Progress and feedback" above.

Every load draws a new random deck and new sentences. Right and wrong answers are kept in the
browser (and in the progress file), so "more of my mistakes" can pick difficult words more often.

```
dutch/practice.html     the page and the rules text
css/dutch/practice.css  its look
js/dutch/core.js        helpers: building elements, **bold** text, random sampling, progress record and answer stats
js/dutch/words.js       the word pool: "article word | English | plural", in blocks per kind of noun
js/dutch/rules.js       which rule of thumb explains a noun's article (-je, -heid, compounds, …)
js/dutch/phrases.js     hand-written sentences: "sentence with ___ | answer | hint | why"
js/dutch/sentences.js   sentence patterns per kind of noun, and the exercise types
js/dutch/feedback.js    skills and the feedback tab
js/dutch/app.js         tabs, flash cards, fill in, word list
```

**Adding words.** Add a line to the right block in `js/dutch/words.js` (check the article on
woordenlijst.org; leave out nouns that take both). The block decides which sentence patterns the
word is used in. **Adding sentences**: a line in `js/dutch/phrases.js`, or a pattern in
`js/dutch/sentences.js` (placeholders are explained at the top of the file).

## Python in depth

`pydeep/learn.html` is a personal project (listed under "Personal projects" on the home page; Dutch
version `pydeep/learn_nl.html`, see "Dutch versions of the personal projects" below): Python beyond the basics, for students who finished "Learn Python". 16 lessons in 8 parts:
names and objects, collections and unpacking, iterators, generators, itertools, functions and closures,
decorators, exceptions, context managers, classes and special methods, inheritance (MRO, mixins,
abstract classes, protocols), binary and bitwise operations, bytes and encodings (`struct`, binary
files), threads and processes, `async`/`await`, and type hints with modules and packages.

Like "Learn Python", **the site runs no Python**: students run the code in their own notebook or
editor. Every output on the pages was recorded beforehand with real Python (3.13) by
`tools/pydeep-record.js`. Each lesson has explanations with examples and their output, and:

- **Predict**: say what a program prints (typed, or one of several options), then compare.
- **Quiz**, **Find the bug** (click the wrong line) and **Put in order** (move lines up and down).
- **Notebook exercises**: the task, starting code, a *test cell* with `assert`s that prints
  `All tests passed.`, hints one at a time, the model solution (after a warning), *Take it further*
  ideas, and the student's own verdict (*on my own*, *with help*, *not yet*).
- Links to the Python documentation and other good sources.

Other pages: `#/review` (mixed practice: questions from the lessons, weak topics and questions
answered wrongly before come up more often), `#/projects` (eight bigger projects, each with the lessons
it needs, steps and harder variants) and `#/feedback`. The feedback page has the shared parts (what is
going well, needs practice, next steps, the progress file) and its own: *ideas to look at again*
(misconceptions noted by wrong answers, from `content/parts.js`), *reading and writing code* (how
predictions, bugs, quizzes, puzzles and exercises go, with advice), *extra exercises for you* (ideas of
the lessons that need practice most), *projects that fit* (projects whose lessons are going well) and
a checklist of all notebook exercises. Progress is kept under `pydeep` in the shared store and file.

The page is drawn by the **shared course engine** in `js/course/`, which "Rust in depth" uses as well
(see below). A small config file per course (`js/<course>/course.js`, loaded first) gives its id,
title, code highlighter and the words that differ between courses.

```
pydeep/learn.html                 the page (frame only)
css/course/course.css             what the course engine adds to css/python/python.css (same look as Learn Python)
js/course/core.js                 helpers, recordings, the progress record (Course.answer, Course.help)
js/course/widgets.js              example, predict, quiz, bug, order and exercise blocks
js/course/views.js                home, lesson, mixed practice and projects pages
js/course/feedback.js             skills and the feedback page
js/course/app.js                  menu and routing (#/, #/lesson/<id>[/<section>], #/review, #/projects, #/feedback)
js/pydeep/course.js               the config of this course (Course.config)
js/pydeep/content/parts.js        the parts, and the misconceptions (tags) wrong answers point to
js/pydeep/content/part1–5.js      the lessons (the format is explained at the top of part1.js)
js/pydeep/content/projects.js     the project ideas
js/pydeep/content/recorded.js     made by tools/pydeep-record.js: what each example and prediction prints
pydeep/learn_nl.html              the Dutch page; its lessons are in js/pydeep/content/nl/ (recorded.js is shared)
tools/pydeep-record.js            runs every example, prediction and model solution, and checks the content
```

The code highlighter is shared with Learn Python (`js/python/highlight.js`).

**Changing a lesson.** Edit the lesson in `js/pydeep/content/`, then run

```
node tools/pydeep-record.js
```

(needs Node.js and Python 3.13). It runs every example and prediction in an empty folder and writes
`recorded.js`, and checks that every model solution passes its test cell, that exactly one option of
a prediction is the real output, that quiz answers and bug lines exist, that every lesson has a
`practice` section, and that tags and projects point to existing lessons. It lists the problems and
exits with code 1 if there are any. Programs whose output differs per run (addresses, timings) give
their output in the block itself (`output`, `varies`).

## Rust in depth

`rust/learn.html` is a personal project (listed under "Personal projects" on the home page; Dutch
version `rust/learn_nl.html`): a complete Rust course that follows the chapters of *The Rust Programming Language* (3rd
edition, Rust 2024), plus two lessons on Rust for WebAssembly. 23 lessons in 8 parts:

| Part | Lessons (book chapter) |
| --- | --- |
| First steps | getting started (1), the guessing game (2), common concepts (3) |
| Ownership and data | ownership and borrowing (4), structs (5), enums and `match` (6) |
| Organising code and handling errors | modules (7), collections (8), errors (9) |
| Abstraction, tests and a first real program | generics, traits and lifetimes (10), tests (11), minigrep (12) |
| Functional features and smart pointers | closures and iterators (13), Cargo and crates.io (14), smart pointers (15) |
| Concurrency, async and objects | threads (16), async (17), trait objects (18) |
| Patterns, advanced features and a web server | patterns (19), advanced features (20), the web server (21) |
| Rust for WebAssembly | raw WebAssembly (no tools, `wasm32-unknown-unknown`), wasm-bindgen and wasm-pack |

It uses the same engine, widgets, feedback page and progress handling as "Python in depth" (above);
progress is kept under `rust` in the shared store and file. What is different:

- Exercises are done in the student's editor: a *test program* (a `fn main` with `assert!`s) goes
  under their code and prints `All tests passed.`. Examples and exercises that run on
  play.rust-lang.org get an *Open in the Playground* link (no input, arguments, files, WebAssembly or
  crates other than `rand`). The site itself runs no code.
- A prediction can be *It does not compile* (the page then shows the real compiler message) or
  *… then it panics*. Examples can show compiler errors and warnings, command-line arguments, input
  files, typed input, `cargo test` output, and for WebAssembly the JavaScript that loads the module.

```
rust/learn.html                   the page (frame only)
js/rust/course.js                 the config of this course (Course.config, the Playground link)
js/rust/highlight.js              highlighter for Rust, JavaScript, TOML and shell (RS.highlight)
js/rust/content/parts.js          the parts, and the misconceptions (tags) wrong answers point to
js/rust/content/part1–8.js        the lessons (the format is explained at the top of part1.js)
js/rust/content/projects.js       the project ideas
js/rust/content/recorded.js       made by tools/rust-record.js: outputs and compiler messages
rust/learn_nl.html                the Dutch page; its lessons are in js/rust/content/nl/ (recorded.js is shared)
tools/rust-record.js              compiles and runs every example, prediction, bug and model solution
```

**Changing a lesson.** Edit the lesson in `js/rust/content/`, then run

```
node tools/rust-record.js
```

It needs Node.js and a Rust toolchain (recorded with Rust 1.97), with the WebAssembly target and
`wasm-bindgen-cli` (the same version as in the tool, now 0.2.130) for part 8:

```
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130
```

Plain programs are compiled with `rustc --edition 2024`; examples with crates (`rand`, `trpl`) or
tests use a Cargo project in `tools/.rust-cache/` (not committed, like the cache of results, so a
second run only redoes what changed). Every program runs twice in a fresh folder; output that differs
is reported, and such programs give their output in the block itself (`output`, `varies`). The tool
also checks that every model solution passes its test program and the starting code does not, that
every bug fails to compile or panics and its fix works, that exactly one option of a prediction is the
real result, that quiz answers and bug lines exist, that every lesson has a `practice` section, and
that tags and projects point to existing lessons. It lists the problems and exits with code 1 if
there are any.

## AI in depth

`aideep/learn.html` is a personal project (listed under "Personal projects" on the home page; Dutch
version `aideep/learn_nl.html`): the advanced follow-up to "How AI learns", on agentic AI, AI safety, alignment and their
foundations. 12 chapters in four parts:

| Part | Chapters |
| --- | --- |
| Agents | from model to agent; the harness (context engineering, tools, permissions, sandboxes); reasoning, search and test-time compute; prompt injection and jailbreaks |
| Foundations | scaling laws, loss as compression, forward and reverse KL; generalisation (double descent, grokking, in-context learning) |
| Alignment | learning from human preferences (reward models, RLHF, DPO, Constitutional AI, Goodhart); the alignment problem (specification gaming, goal misgeneralisation, instrumental convergence, corrigibility) |
| Safety in practice | oversight and control; interpretability; evaluations; governance |

It runs on the engine of "How AI learns" (`js/ai/core.js`, `js/ai/app.js`, `js/ai/feedback.js`, the
quiz and plot widgets), so the chapter format, the markup and the `[@source]` citations are the ones
described there, except that the chapters are kept per language (`js/aideep/content/` and
`js/aideep/content/nl/`, see below) instead of as `{ en, nl }` texts. The course sets
`AI.course = { id: "aideep", title }` before `js/ai/feedback.js`, which therefore keeps its progress
under `aideep` in the shared store and file. Everything runs in the browser; nothing is sent anywhere.

```
aideep/learn.html                the page (frame and script order only)
css/aideep/aideep.css            styles added to css/ai/ai.css (classes start with ad-)
js/aideep/text.js                course id, title and interface texts
js/aideep/sources.js             every source (AI.SOURCES); each is cited at least once
js/aideep/chart.js               AI.chart (axes, linear or log scales, series, bands, points), AI.meter
js/aideep/widgets/*.js           22 demos: compound errors, agent loop, context window, permissions,
                                 tree search, best-of-N, prompt injection, scaling law, KL, double
                                 descent, Bayesian in-context learning, Bradley-Terry reward model,
                                 reward over-optimisation, goal misgeneralisation, off-switch game,
                                 AI control, debate, superposition, truth probe, evaluation statistics,
                                 time-horizon trend, training compute
js/aideep/content/home.js        the start page
js/aideep/content/NN-*.js        the chapters, in order (the order of the <script> tags in the page)
aideep/learn_nl.html             the Dutch page: the same scripts, with the chapters from content/nl/
js/aideep/content/nl/*.js        the Dutch start page and chapters
```

Each widget explains its model, and which of its numbers are made up for illustration, in the comment
at the top of its file; the page says so too. A widget is `AI.widgets.<name>() → element`.

## Electronics in depth

`electronics/learn.html` is a personal project (listed under "Personal projects" on the home page;
Dutch version `electronics/learn_nl.html`, see "Dutch versions of the personal projects" below): building circuits with Arduino, ESP32, Pico and other boards, and the theory
behind them. 18 lessons in 5 parts:

| Part | Lessons |
| --- | --- |
| Electricity and circuits | voltage, current, resistance and power; Kirchhoff, series, parallel and dividers; safety, tools and the workbench |
| Components and power | resistors, capacitors and inductors; diodes, LEDs and transistors; supplies, regulators and batteries; schematics and datasheets |
| Microcontrollers | choosing a board; digital pins and buttons; analog input and PWM; UART, I2C and SPI; sensors, motors, servos and LEDs |
| Embedded design | `millis`, state machines and interrupts; memory, overflow and watchdogs; ESP32, Wi-Fi, FreeRTOS and security; low power |
| From fault to finished | finding faults; soldering and PCB design |

It uses the course engine of "Python in depth" (`js/course/`) with two extra kinds of blocks,
`figure` (a schematic) and `lab` (sliders, read-outs and a drawing); progress is kept under
`electronics`. Exercises are done on the learner's own workbench, so they have no test program. The
site stays on low voltage on purpose: don't add projects that switch mains.

```
electronics/learn.html, learn_nl.html  the pages (frame only)
css/electronics/electronics.css     schematics and labs (classes start with el-)
js/electronics/course.js            the config of this course (Course.config)
js/electronics/highlight.js         highlighter for Arduino C++ (EL.highlight)
js/electronics/sources.js           the sources
js/electronics/figures.js           the drawing kit (Course.schematic) and all schematics
js/electronics/labs.js              the 10 labs: Ohm's law, divider, colour code, RC, LED resistor,
                                    regulator heat, ADC, PWM, UART, battery life
js/electronics/content/parts.js     the parts, and the misconceptions (tags) wrong answers point to
js/electronics/content/part1–5.js   the lessons (what differs from other courses is at the top of part1.js)
js/electronics/content/projects.js  the project ideas
js/electronics/content/recorded.js  made by tools/electronics-record.js: what the sketches print
js/electronics/content/nl/          the Dutch lessons, parts and projects
```

**Changing a lesson.** Edit it, then run

```
node tools/electronics-record.js
```

(needs Node.js and `g++`). It compiles every sketch against a small imitation of the Arduino core,
records what examples and predictions print, and checks answers, tags, links, figures, labs and
citations. It can't check wiring or timing on a real chip: try new sketches on a board too.

The words in the schematics and labs are written as `T(en, nl)` in `figures.js` and `labs.js`; on the
Dutch page their numbers get a decimal comma by themselves (`Course.schematic.local`).

## Godot in depth

`godot/learn.html` is a personal project (listed under "Personal projects" on the home page): a course
of nineteen lessons for Godot 4.8. Dutch version: `godot/learn_nl.html`, see "Dutch versions of the
personal projects" below. The lessons go from the first node to a small finished platformer (movement, signals,
GDScript, tiles, enemies, animation, sound, menus, scenes, saving), and then to 3D, shaders, speed and
publishing. It uses the course engine (`js/course/`), the styles of the electronics labs, and progress
under `godot`.

```
godot/learn.html, learn_nl.html  the pages (frame only)
js/godot/course.js               the config of this course (Course.config)
js/godot/highlight.js            highlighter for GDScript and shaders (GD.highlight)
js/godot/labs.js                 the drawings and labs; GDLab holds the calculations
js/godot/sources.js              the sources, nearly all from the Godot 4.8 documentation
js/godot/content/                the lessons, parts and tags, projects, and the recordings; nl/: the Dutch texts
tools/godot-tests/               test scripts: <lesson>.<block>.gd; kit.gd has the helpers
```

After changing a lesson, run

```
GODOT=/path/to/godot node tools/godot-record.js
```

(needs Node.js, Godot 4.8 and, for the shaders, `Xvfb`; about 15 seconds). In the real engine, it

- runs every example and prediction, and compares the output with the lesson;
- checks that the "find the bug" scripts fail, or work wrongly, and that the repaired ones work;
- lets every exercise play through a test. Lines `# breaks: old => new` at the top of a test are mistakes
  that the test must notice: the tool makes each one in the solution, and the test has to fail;
- compares the calculations of the labs with the engine (`GDLab.checks` and `labs.gd`);
- finds unknown or unused sources, tags, drawings and labs.

It can't check steps in the editor, exporting, or whether something looks or feels good.

## Dutch versions of the personal projects

("Encryption" keeps its Dutch lessons in the same way, and everything below holds for it too.)

"Python in depth", "Rust in depth", "AI in depth", "Electronics in depth" and "Godot in depth" each have a Dutch page next to the English one
(`<course>/learn_nl.html`, linked both ways in the menu and from the home page). The Dutch page loads
the same engine and widgets, and its lessons or chapters from `js/<course>/content/nl/`. Each file
there is a copy of the English file with only the prose translated: ids, code, answers, outputs,
links and `[@source]` citations are the same, so the recordings (`recorded.js`) are shared and the
progress (kept per lesson id) carries over between the two languages.

- **Course engine** (`js/course/`): `Course.lang` comes from `<html lang>`; `Course.T(en, nl)` gives
  the interface word for the page. A course config gives `title`/`titleNl` and `text`/`textNl` (the
  words that differ per course). `textNl.optionLines` maps whole lines of a prediction option to
  Dutch for display (for example *It does not compile*); the answer is still checked against the
  original option. Code spans in texts may use several backticks to hold a backtick, as in Markdown.
- **AI in depth** uses the engine of "How AI learns": every interface text and every widget text is
  `{ en, nl }` (`AI.addText`, `AI.L`), and so are the course title and the notes of the sources.

**After changing an English lesson or chapter**, change the Dutch file the same way, then run

```
node tools/nl-check.js
```

It loads every file in `js/*/content/nl/` and its English original, and checks that they have the
same structure, the same ids, code and answers (only links from `learn.html` to `learn_nl.html` may
differ), and the same code spans, links and citations inside every text. A `solution` with
`lang: "text"` (a calculation in words) is prose and is translated. It also lists English
content files that have no Dutch version. It exits with code 1 if there are problems.
