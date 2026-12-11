/*
 * core.js: shared helpers of "Python in depth" (personal project, English).
 *
 * Everything lives on one global object, window.DP:
 *   DP.el(tag, props, ...children)   make an element (text is always added as text, never as HTML)
 *   DP.fill(node, ...children)       replace the children of a node
 *   DP.rich(text)       text with a tiny markup: `code`, **bold**, *italic*, [label](https://…, #/… or ../…)
 *   DP.code(text)       a highlighted, read-only code block (PY.highlight from js/python/highlight.js)
 *   DP.copy(text, btn)  copy to the clipboard, the button says "Copied" for a moment
 *   DP.shuffle(list)    a shuffled copy
 *   DP.recording(code)  what Python printed for this code (content/recorded.js, made by
 *                       tools/pydeep-record.js): { out, err } or null
 *   DP.lessons, DP.parts, DP.tags, DP.projects   filled by the files in content/
 *
 * Progress (js/shared/progress.js): one skill per lesson, one kept item per question.
 *   DP.answer(lesson, key, ok, tag)  a first or later answer; a wrong one notes misconception `tag`
 *   DP.help(lesson, key)             a hint, the solution or the answer was shown
 *   Keys starting with "review:" (mixed practice) count for the lesson but are not kept.
 */
window.DP = window.DP || {};

(function () {
  DP.lessons = DP.lessons || [];
  DP.parts = DP.parts || [];
  DP.tags = DP.tags || {};
  DP.projects = DP.projects || [];
  DP.widgets = {};
  DP.views = {};

  DP.el = function (tag, props, ...children) {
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
    return DP.append(node, children);
  };

  DP.append = function (node, children) {
    for (const child of children.flat(Infinity)) {
      if (child == null || child === false) continue;
      node.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return node;
  };

  DP.fill = function (node, ...children) {
    while (node.firstChild) node.firstChild.remove();
    return DP.append(node, children);
  };

  DP.rich = function (text) {
    const fragment = document.createDocumentFragment();
    const source = String(text ?? "");
    const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\((https:\/\/[^)\s]+|#[^)\s]*|\.\.\/[\w./-]+)\)/g;
    let last = 0;
    let m;
    while ((m = pattern.exec(source))) {
      if (m.index > last) fragment.append(source.slice(last, m.index));
      if (m[1] != null) fragment.append(DP.el("code", { class: "py-inline", text: m[1] }));
      else if (m[2] != null) fragment.append(DP.el("strong", null, DP.rich(m[2])));
      else if (m[3] != null) fragment.append(DP.el("em", { text: m[3] }));
      else {
        const external = m[5].startsWith("https://");
        fragment.append(DP.el("a", { href: m[5], text: m[4], target: external ? "_blank" : null, rel: external ? "noopener" : null }));
      }
      last = pattern.lastIndex;
    }
    if (last < source.length) fragment.append(source.slice(last));
    return fragment;
  };

  /* plain text of a rich text (for titles and labels) */
  DP.plain = (text) => String(text ?? "").replace(/[`*]/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");

  DP.code = function (text, extraClass) {
    const code = DP.el("code");
    code.append(window.PY && PY.highlight ? PY.highlight(String(text)) : String(text));
    return DP.el("pre", { class: "py-code" + (extraClass ? " " + extraClass : "") }, code);
  };

  DP.copy = async function (text, button) {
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
      button.textContent = ok ? "Copied" : "Select and copy it yourself";
      setTimeout(() => (button.textContent = label), 1600);
    }
    return ok;
  };

  DP.shuffle = function (items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  /* Compare outputs the way a person would: spaces at line ends and empty lines at the ends don't count. */
  DP.normalize = (text) =>
    String(text ?? "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => line.replace(/\s+$/, ""))
      .join("\n")
      .replace(/^\n+|\n+$/g, "");

  /* The key of a recording: the same function is in tools/pydeep-record.js. */
  DP.recordKey = function (code) {
    const text = String(code);
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash.toString(36) + "-" + text.length.toString(36);
  };
  DP.recording = (code) => (DP.recorded && DP.recorded[DP.recordKey(code)]) || null;
  /* everything the program wrote, the error's last line included */
  DP.fullOutput = (rec) => (rec ? DP.normalize([rec.out, rec.err].filter(Boolean).join("\n")) : "");

  DP.lesson = (id) => DP.lessons.find((l) => l.id === id);
  DP.lessonNumber = (lesson) => DP.lessons.indexOf(lesson) + 1;
  DP.partOf = (lesson) => DP.parts.find((p) => p.id === lesson.part);

  /* the heading (h block) above block i of a lesson */
  DP.sectionAbove = function (lesson, index) {
    for (let i = index; i >= 0; i--) if (lesson.blocks[i].t === "h") return lesson.blocks[i];
    return null;
  };

  /* every question-like block: [{ lesson, block, index }] */
  const ASKED = new Set(["predict", "quiz", "bug", "order", "exercise"]);
  DP.allBlocks = function () {
    const out = [];
    for (const lesson of DP.lessons) lesson.blocks.forEach((block, index) => ASKED.has(block.t) && out.push({ lesson, block, index }));
    return out;
  };

  /* ------------------------------------------------------------ progress */
  const mergeExtra = (into, inc) => {
    const miss = inc && inc.miss && typeof inc.miss === "object" ? inc.miss : {};
    into.miss = into.miss || {};
    for (const [tag, n] of Object.entries(miss)) if (Number.isFinite(n)) into.miss[tag] = Math.max(into.miss[tag] || 0, n);
  };

  DP.progress = Progress.create({
    course: "pydeep",
    title: "Python in depth",
    mergeExtra,
    summary: (P) => {
      const tot = P.totals();
      const done = Object.values(P.data.items).filter((it) => it.skill && it.solved).length;
      return `${tot.items} questions and exercises answered, ${tot.first} right the first time, ${done} solved.`;
    },
  });

  /* mixed practice ("review:…" keys) counts for the topic, but its questions are not kept one by one */
  const kept = (key) => !String(key).startsWith("review:");
  DP.answer = function (lesson, key, ok, tag) {
    DP.progress.attempt(lesson.id, !!ok, { item: key, keep: kept(key) });
    if (!ok && tag) {
      const extra = DP.progress.extra;
      extra.miss = extra.miss || {};
      extra.miss[tag] = (extra.miss[tag] || 0) + 1;
      DP.progress.touch();
    }
  };
  DP.help = (lesson, key) => DP.progress.helped(lesson.id, { item: key, keep: kept(key) });

  /* the state of a question: "new", "right" (first time), "solved" (later), "tried" */
  DP.state = function (key) {
    const it = DP.progress.item(key);
    if (!it || it.first === null) return "new";
    if (it.first) return "right";
    return it.solved ? "solved" : "tried";
  };
})();
