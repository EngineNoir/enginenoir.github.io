/*
 * core.js: shared helpers for "Number systems" (English + Dutch). Everything lives on window.NB.
 *
 *   NB.lang                 "en" or "nl", from <html lang="…">
 *   NB.L({ en, nl })        the text in the page's language (plain strings stay as they are)
 *   NB.t(key, vars)         an interface text (text.js or a widget's NB.addText), {name} placeholders
 *   NB.addText({ key: { en, nl } })
 *   NB.el(tag, props, ...children)   make an element; text is always text, never HTML
 *   NB.fill(node, ...children)       replace the children
 *   NB.rich(text)           `code`  **bold**  *italic*  [label](https://… or #…)  newlines;
 *                           1011_2 becomes 1011₂ (a number with its base as subscript, in <sub>);
 *                           2^10 and 2^{n−1} are powers (the exponent in <sup>)
 *   NB.sub(base)            "₂", "₁₆": the base as subscript digits
 *   NB.rng(seed)            a seeded random generator, with .int(lo, hi) and .pick(list)
 *   NB.slider / NB.select / NB.button / NB.toggle / NB.panel   small controls
 */
window.NB = window.NB || {};
NB.widgets = NB.widgets || {};
NB.topics = NB.topics || [];

NB.lang = document.documentElement.lang === "nl" ? "nl" : "en";

NB.L = function (value) {
  if (value && typeof value === "object" && !Array.isArray(value) && "en" in value) return value[NB.lang];
  return value == null ? "" : value;
};

NB.TEXT = NB.TEXT || {};
NB.addText = (entries) => Object.assign(NB.TEXT, entries);

NB.t = function (key, vars) {
  const entry = NB.TEXT[key];
  let text = entry ? NB.L(entry) : key;
  if (vars) text = text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
  return text;
};

NB.el = function (tag, props, ...children) {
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
  NB.append(node, children);
  return node;
};

NB.append = function (node, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
};

NB.fill = function (node, ...children) {
  node.replaceChildren();
  return NB.append(node, children);
};

const SUB = "₀₁₂₃₄₅₆₇₈₉";
NB.sub = (base) => String(base).replace(/\d/g, (d) => SUB[d]);

NB.rich = function (text) {
  const fragment = document.createDocumentFragment();
  const source = String(NB.L(text));
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+|#[^)\s]*)\)|\b([0-9A-Z]+)_(\d{1,2})\b|\^(?:\{([^}]+)\}|([0-9a-z]+))|\n/g;
  let last = 0;
  let m;
  while ((m = pattern.exec(source))) {
    if (m.index > last) fragment.append(source.slice(last, m.index));
    if (m[1] != null) fragment.append(NB.el("code", { text: m[1].replace(/\b([0-9A-Z]+)_(\d{1,2})\b/g, (x, n, b) => n + NB.sub(b)) }));
    else if (m[2] != null) fragment.append(NB.el("strong", null, NB.rich(m[2]))); // bold and italic may hold 2^n or 1011_2
    else if (m[3] != null) fragment.append(NB.el("em", null, NB.rich(m[3])));
    else if (m[4] != null) {
      const external = /^https?:/.test(m[5]);
      fragment.append(NB.el("a", { href: m[5], text: m[4], attrs: external ? { target: "_blank", rel: "noopener" } : null }));
    } else if (m[6] != null) fragment.append(NB.el("span", { class: "nb-num" }, m[6], NB.el("sub", { text: m[7] })));
    else if (m[8] != null || m[9] != null) fragment.append(NB.el("sup", { text: m[8] != null ? m[8] : m[9] }));
    else fragment.append(NB.el("br"));
    last = pattern.lastIndex;
  }
  if (last < source.length) fragment.append(source.slice(last));
  return fragment;
};

/* mulberry32: same seed → same sequence (so a worksheet can be made again from its code). */
NB.rng = function (seed) {
  let a = seed >>> 0 || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)); // lo..hi, both included
  next.pick = (list) => list[Math.floor(next() * list.length)];
  return next;
};

let uid = 0;
NB.id = (prefix) => `${prefix || "nb"}-${++uid}`;

NB.slider = function ({ label, min, max, step, value, format, onInput }) {
  const id = NB.id("range");
  const output = NB.el("output", { attrs: { for: id } });
  const input = NB.el("input", { type: "range", min, max, step: step || 1, value, attrs: { id } });
  const show = () => (output.textContent = format ? format(Number(input.value)) : input.value);
  input.addEventListener("input", () => {
    show();
    if (onInput) onInput(Number(input.value));
  });
  show();
  const node = NB.el("div", { class: "nb-control" }, NB.el("label", { attrs: { for: id } }, label, " ", output), input);
  node.input = input;
  node.set = (v) => {
    input.value = v;
    show();
  };
  return node;
};

NB.select = function ({ label, options, value, onChange }) {
  const id = NB.id("select");
  const select = NB.el("select", { attrs: { id } }, options.map(([v, text]) => NB.el("option", { value: v, text, selected: String(v) === String(value) })));
  select.addEventListener("change", () => onChange && onChange(select.value));
  const node = NB.el("div", { class: "nb-control" }, NB.el("label", { attrs: { for: id }, text: label }), select);
  node.select = select;
  return node;
};

NB.input = function ({ label, value, onInput, mono, width, placeholder }) {
  const id = NB.id("input");
  const input = NB.el("input", { type: "text", value: value == null ? "" : value, class: mono === false ? "" : "nb-mono", attrs: { id, spellcheck: "false", autocomplete: "off", autocapitalize: "off", placeholder } });
  if (width) input.style.maxWidth = width;
  if (onInput) input.addEventListener("input", () => onInput(input.value));
  const node = NB.el("div", { class: "nb-control" }, NB.el("label", { attrs: { for: id }, text: label }), input);
  node.input = input;
  return node;
};

NB.button = (text, onClick, className) => NB.el("button", { class: "btn " + (className || ""), type: "button", text, on: { click: onClick } });

NB.toggle = function ({ label, checked, onChange }) {
  const input = NB.el("input", { type: "checkbox", checked: Boolean(checked) });
  input.addEventListener("change", () => onChange && onChange(input.checked));
  const node = NB.el("label", { class: "nb-toggle" }, input, " ", label);
  node.input = input;
  return node;
};

/* A box around an interactive widget: title, the widget, an optional "what to try" list. */
NB.panel = function ({ title, body, tryThis, cls }) {
  return NB.el(
    "section",
    { class: "nb-widget " + (cls || "") },
    title ? NB.el("h3", { class: "nb-widget-title" }, NB.el("span", { class: "nb-badge", text: NB.t("interactive") }), " ", NB.rich(title)) : null,
    body,
    tryThis && tryThis.length
      ? NB.el("div", { class: "nb-try" }, NB.el("p", { class: "nb-try-title", text: NB.t("tryThis") }), NB.el("ul", null, tryThis.map((x) => NB.el("li", null, NB.rich(x)))))
      : null
  );
};
