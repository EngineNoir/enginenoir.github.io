/*
 * core.js: shared helpers of the in-depth courses (personal projects, in English and Dutch):
 * "Python in depth", "Rust in depth" and "Electronics in depth" use the same engine (js/course/) with their own content.
 * The Dutch page (learn_nl.html, <html lang="nl">) loads the Dutch content files (content/nl/).
 *
 * The page loads the course's config first (js/<course>/course.js), which sets Course.config:
 *   id, title          progress key and name of the course
 *   highlight(text)    a function that returns highlighted nodes for a piece of code
 *   text, textNl       the words that differ per course, in English and Dutch (see Course.t below)
 *   titleNl            the name of the course in Dutch
 *
 * Everything lives on one global object, window.Course:
 *   Course.lang             "en" or "nl", from <html lang>
 *   Course.T(en, nl)        the text in the page's language (for the words of the engine itself)
 *   Course.el(tag, props, ...children)   make an element (text is always added as text, never as HTML)
 *   Course.fill(node, ...children)       replace the children of a node
 *   Course.rich(text)       text with a tiny markup: `code`, **bold**, *italic*, [label](https://…, #/… or ../…)
 *   Course.code(text, cls, lang)  a highlighted, read-only code block (Course.config.highlight)
 *   Course.copy(text, btn)  copy to the clipboard, the button says "Copied" for a moment
 *   Course.shuffle(list)    a shuffled copy
 *   Course.recording(b)     what the program of block b printed (content/recorded.js, made by the
 *                       course's recording tool in tools/): { out, err, kind?, cmp? } or null.
 *                       kind "compile": the compiler refused the program, err holds its message;
 *                       kind "panic": the program stopped with an error. cmp is what a prediction is
 *                       compared with when that is not simply the whole output.
 *   Course.lessons, Course.parts, Course.tags, Course.projects   filled by the files in content/
 *
 * Progress (js/shared/progress.js): one skill per lesson, one kept item per question.
 *   Course.answer(lesson, key, ok, tag)  a first or later answer; a wrong one notes misconception `tag`
 *   Course.help(lesson, key)             a hint, the solution or the answer was shown
 *   Keys starting with "review:" (mixed practice) count for the lesson but are not kept.
 */
window.Course = window.Course || {};

(function () {
  Course.lessons = Course.lessons || [];
  Course.parts = Course.parts || [];
  Course.tags = Course.tags || {};
  Course.projects = Course.projects || [];
  Course.widgets = {};
  Course.views = {};
  Course.config = Course.config || {};
  const cfg = Course.config;

  Course.lang = document.documentElement.lang === "nl" ? "nl" : "en";
  Course.T = (en, nl) => (Course.lang === "nl" ? nl : en);
  if (Course.lang === "nl" && cfg.titleNl) cfg.title = cfg.titleNl;

  /* a course text: Course.t("printed"); a missing one shows its key, so it is easy to spot */
  Course.t = function (key) {
    const nl = Course.lang === "nl" && cfg.textNl && cfg.textNl[key];
    return nl != null && nl !== false ? nl : cfg.text && cfg.text[key] != null ? cfg.text[key] : key;
  };

  /* highlighted nodes (or plain text) for a piece of code; lang is for courses that show more than one language */
  Course.hl = (text, lang) => (cfg.highlight ? cfg.highlight(String(text), lang) : String(text));

  Course.el = function (tag, props, ...children) {
    const node = document.createElement(tag);
    if (props) {
      for (const [key, value] of Object.entries(props)) {
        if (value == null || value === false) continue;
        if (key === "class") node.className = value;
        else if (key === "text") node.textContent = value;
        else if (key === "on") for (const [type, fn] of Object.entries(value)) node.addEventListener(type, fn);
        else if (key === "value") node.value = value;
        else node.setAttribute(key, value === true ? "" : value);
      }
    }
    return Course.append(node, children);
  };

  Course.append = function (node, children) {
    for (const child of children.flat(Infinity)) {
      if (child == null || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  };

  Course.fill = function (node, ...children) {
    while (node.firstChild) node.firstChild.remove();
    return Course.append(node, children);
  };

  Course.rich = function (text) {
    const fragment = document.createDocumentFragment();
    const source = String(text ?? "");
    // a code span may use more backticks to contain backticks: ```` ```text ```` shows ```text
    const pattern = /(`+)(?!`)([\s\S]*?[^`])\1(?!`)|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\((https:\/\/[^)\s]+|#[^)\s]*|\.\.\/[\w./-]+)\)/g;
    let last = 0;
    let m;
    while ((m = pattern.exec(source))) {
      if (m.index > last) fragment.append(source.slice(last, m.index));
      if (m[2] != null) fragment.append(Course.el("code", { class: "py-inline", text: m[1].length > 1 ? m[2].replace(/^ (.*) $/s, "$1") : m[2] }));
      else if (m[3] != null) fragment.append(Course.el("strong", null, Course.rich(m[3])));
      else if (m[4] != null) fragment.append(Course.el("em", { text: m[4] }));
      else {
        const external = m[6].startsWith("https://");
        fragment.append(Course.el("a", { href: m[6], text: m[5], target: external ? "_blank" : null, rel: external ? "noopener" : null }));
      }
      last = pattern.lastIndex;
    }
    if (last < source.length) fragment.append(source.slice(last));
    return fragment;
  };

  /* plain text of a rich text (for titles and labels) */
  Course.plain = (text) => String(text ?? "").replace(/[`*]/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

  Course.code = function (text, extraClass, lang) {
    const code = Course.el("code");
    code.append(Course.hl(text, lang));
    return Course.el("pre", { class: "py-code" + (extraClass ? " " + extraClass : "") }, code);
  };

  Course.copy = async function (text, button) {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (e) {
      ok = false;
    }
    if (button) {
      const label = button.dataset.label || button.textContent;
      button.dataset.label = label;
      button.textContent = ok ? Course.T("Copied", "Gekopieerd") : Course.T("Select and copy it yourself", "Selecteer en kopieer het zelf");
      setTimeout(() => (button.textContent = label), 1600);
    }
    return ok;
  };

  Course.shuffle = function (items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  /* Compare outputs the way a person would: spaces at line ends and empty lines at the ends don't count. */
  Course.normalize = (text) =>
    String(text ?? "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => line.replace(/\s+$/, ""))
      .join("\n")
      .replace(/^\n+|\n+$/g, "");

  /* The key of a recording: the same function is in the recording tools (tools/*-record.js). */
  Course.recordKey = function (code) {
    const text = String(code);
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(36) + "-" + text.length.toString(36);
  };
  /* what a recording is made from: the code, plus the input, arguments and JavaScript host of a block if it has them */
  Course.recordSource = (b) =>
    typeof b === "string" ? b : [b.code, b.host, b.stdin, b.args && b.args.join("\u0001"), b.files && JSON.stringify(b.files)].map((x) => x ?? "").join("\u0000").replace(/\u0000+$/, "");
  Course.recording = (b) => (Course.recorded && Course.recorded[Course.recordKey(Course.recordSource(b))]) || null;
  /* what a prediction must match */
  Course.expected = (rec) => (rec && rec.cmp != null ? Course.normalize(rec.cmp) : Course.fullOutput(rec));
  /* everything the program wrote, the error's last line included */
  Course.fullOutput = (rec) => (rec ? Course.normalize([rec.out, rec.err].filter(Boolean).join("\n")) : "");

  Course.lesson = (id) => Course.lessons.find((l) => l.id === id);
  Course.lessonNumber = (lesson) => Course.lessons.indexOf(lesson) + 1;
  Course.partOf = (lesson) => Course.parts.find((p) => p.id === lesson.part);

  /* the heading (h block) above block i of a lesson */
  Course.sectionAbove = function (lesson, index) {
    for (let i = index; i >= 0; i--) if (lesson.blocks[i].t === "h") return lesson.blocks[i];
    return null;
  };

  /* every question-like block: [{ lesson, block, index }] */
  const ASKED = new Set(["predict", "quiz", "bug", "order", "exercise"]);
  Course.allBlocks = function () {
    const out = [];
    for (const lesson of Course.lessons) lesson.blocks.forEach((block, index) => ASKED.has(block.t) && out.push({ lesson, block, index }));
    return out;
  };

  /* ------------------------------------------------------------ progress */
  const mergeExtra = (into, inc) => {
    const miss = inc && inc.miss && typeof inc.miss === "object" ? inc.miss : {};
    into.miss = into.miss || {};
    for (const [tag, n] of Object.entries(miss)) if (Number.isFinite(n)) into.miss[tag] = Math.max(into.miss[tag] || 0, n);
  };

  Course.progress = Progress.create({
    course: cfg.id,
    title: cfg.title,
    mergeExtra,
    summary: (P) => {
      const tot = P.totals();
      const done = Object.values(P.data.items).filter((it) => it.skill && it.solved).length;
      return Course.T(`${tot.items} questions and exercises answered, ${tot.first} right the first time, ${done} solved.`, `${tot.items} vragen en opgaven beantwoord, ${tot.first} in één keer goed, ${done} opgelost.`);
    },
  });

  /* mixed practice ("review:…" keys) counts for the topic, but its questions are not kept one by one */
  const kept = (key) => !String(key).startsWith("review:");
  Course.answer = function (lesson, key, ok, tag) {
    Course.progress.attempt(lesson.id, !!ok, { item: key, keep: kept(key) });
    if (!ok && tag) {
      const extra = Course.progress.extra;
      extra.miss = extra.miss || {};
      extra.miss[tag] = (extra.miss[tag] || 0) + 1;
      Course.progress.touch();
    }
  };
  Course.help = (lesson, key) => Course.progress.helped(lesson.id, { item: key, keep: kept(key) });

  /* the state of a question: "new", "right" (first time), "solved" (later), "tried" */
  Course.state = function (key) {
    const it = Course.progress.item(key);
    if (!it || it.first === null) return "new";
    if (it.first) return "right";
    return it.solved ? "solved" : "tried";
  };
})();
