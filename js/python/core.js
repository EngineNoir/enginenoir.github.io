/*
 * core.js: shared helpers for "Learn Python" (English + Dutch).
 *
 * Everything lives on one global object, window.PY:
 *   PY.lang            "en" or "nl", read from <html lang="...">
 *   PY.L(obj)          pick the right language from { en, nl } (plain strings stay as they are)
 *   PY.loc(value)      the same, for a whole object or array (used for tests and code)
 *   PY.t(key, vars)    a fixed interface text from PY.TEXT (text.js), with {name} placeholders
 *   PY.el(tag, props, ...children)   make an element; text is always added as text, never as HTML
 *   PY.append(node, children) / PY.fill(node, ...children)   add (or replace) children; skips null, flattens arrays
 *   PY.rich(text)      lesson text with a tiny markup: `code`, **bold**, *italic*, [link](https://...)
 *   PY.code(text)      a highlighted, read-only code block
 *   PY.download(name, text, type)   save a file
 *   PY.lessons, PY.projects   filled by the files in content/
 *   PY.widgets, PY.views      filled by the files in widgets/ and views/
 */
window.PY = window.PY || {};

PY.lang = document.documentElement.lang === "nl" ? "nl" : "en";
PY.lessons = PY.lessons || [];
PY.projects = PY.projects || [];
PY.widgets = PY.widgets || {};
PY.views = PY.views || {};

PY.isLang = (obj) =>
  obj !== null && typeof obj === "object" && !Array.isArray(obj) && "en" in obj && "nl" in obj && Object.keys(obj).length === 2;

PY.L = function (obj) {
  if (obj == null) return "";
  if (PY.isLang(obj)) return obj[PY.lang];
  return obj;
};

PY.loc = function (value) {
  if (PY.isLang(value)) return PY.loc(value[PY.lang]);
  if (Array.isArray(value)) return value.map(PY.loc);
  if (value && typeof value === "object") {
    const out = {};
    for (const key of Object.keys(value)) out[key] = PY.loc(value[key]);
    return out;
  }
  return value;
};

PY.t = function (key, vars) {
  const entry = PY.TEXT && PY.TEXT[key];
  let text = entry ? PY.L(entry) : key;
  if (vars) text = text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
  return text;
};

/*
 * PY.el("button", { class: "btn", text: "Run", on: { click: fn }, attrs: { "aria-label": "..." } }, child, ...)
 * Children may be strings (added as text), nodes, arrays or null.
 */
PY.el = function (tag, props, ...children) {
  const node = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else if (key === "on") for (const [type, fn] of Object.entries(value)) node.addEventListener(type, fn);
      else if (key === "attrs") for (const [name, v] of Object.entries(value)) v != null && v !== false && node.setAttribute(name, v === true ? "" : v);
      else if (key === "dataset") Object.assign(node.dataset, value);
      else node[key] = value;
    }
  }
  PY.append(node, children);
  return node;
};

PY.append = function (node, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
};

/* Empty a node and fill it again (null children are skipped, arrays are flattened). */
PY.fill = function (node, ...children) {
  return PY.append(PY.clear(node), children);
};

PY.clear = function (node) {
  while (node.firstChild) node.firstChild.remove();
  return node;
};

/* Lesson text: `code`, **bold**, *italic*, [label](https://...) and line breaks. Never HTML. */
PY.rich = function (text) {
  const fragment = document.createDocumentFragment();
  const source = String(PY.L(text) ?? "");
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\((https:\/\/[^)\s]+|#[^)\s]*)\)|\n/g;
  let last = 0;
  let match;
  while ((match = pattern.exec(source))) {
    if (match.index > last) fragment.append(source.slice(last, match.index));
    if (match[1] != null) fragment.append(PY.el("code", { class: "py-inline", text: match[1] }));
    else if (match[2] != null) fragment.append(PY.el("strong", { text: match[2] }));
    else if (match[3] != null) fragment.append(PY.el("em", { text: match[3] }));
    else if (match[4] != null) {
      const external = match[5].startsWith("https://");
      fragment.append(
        PY.el("a", { href: match[5], text: match[4], attrs: external ? { target: "_blank", rel: "noopener" } : null })
      );
    } else fragment.append(PY.el("br"));
    last = pattern.lastIndex;
  }
  if (last < source.length) fragment.append(source.slice(last));
  return fragment;
};

/* A read-only highlighted code block. */
PY.code = function (text, className) {
  const pre = PY.el("pre", { class: "py-code " + (className || "") });
  const code = PY.el("code");
  code.append(PY.highlight(String(PY.L(text))));
  pre.append(code);
  return pre;
};

/* Copy text to the clipboard (to paste into a notebook); the button briefly says "Copied". */
PY.copyText = async function (text, button) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch (e) {
    // Older browsers or a blocked clipboard: copy through a hidden text field.
    const area = PY.el("textarea", { value: text, attrs: { readonly: "", "aria-hidden": "true" } });
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    try {
      ok = document.execCommand("copy");
    } catch (e2) {
      ok = false;
    }
    area.remove();
  }
  if (button) {
    const label = button.dataset.label || button.textContent;
    button.dataset.label = label;
    button.textContent = ok ? PY.t("copied") : PY.t("copyFailed");
    setTimeout(() => (button.textContent = label), 1600);
  }
  return ok;
};

PY.download = function (name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type: type || "text/plain" }));
  const link = PY.el("a", { href: url, download: name });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/* Compare two outputs the way a teacher would: ignore spaces at line ends and empty lines at the end. */
PY.normalizeOutput = function (text) {
  return String(text)
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.replace(/\s+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
};

PY.shuffle = function (items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/* Find a lesson by id. */
PY.lesson = (id) => PY.lessons.find((lesson) => lesson.id === id);

/* Every block of a given type in all lessons, with its lesson: [{ lesson, block }] */
PY.allBlocks = function (type) {
  const found = [];
  for (const lesson of PY.lessons) {
    for (const block of lesson.blocks) if (block.t === type) found.push({ lesson, block });
  }
  return found;
};
