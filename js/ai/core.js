/*
 * core.js: shared helpers for "How AI learns" (English + Dutch). Everything lives on window.AI.
 *
 *   AI.lang                 "en" or "nl", from <html lang="…">
 *   AI.L({ en, nl })        the text in the page's language (plain strings stay as they are)
 *   AI.t(key, vars)         a fixed interface text from AI.TEXT (text.js), with {name} placeholders
 *   AI.addText({ key: { en, nl } })   add interface texts (widgets keep their own texts this way)
 *   AI.el(tag, props, ...children)   make an element; text is always text, never HTML
 *   AI.fill(node, ...children)       replace the children (null is skipped, arrays are flattened)
 *   AI.rich(text)           chapter text with a tiny markup:
 *                             `code`  **bold**  *italic*  [label](https://…)  [@source] or [@a; @b]
 *                           a [@source] becomes a numbered link to the source list under the chapter
 *   AI.cite.begin() / AI.cite.used()   number the sources per chapter (app.js calls these)
 *   AI.rng(seed)            a seeded random generator (the same seed gives the same "random" data)
 *   AI.canvas(width, height, label)   a sharp canvas (also on high-DPI screens): { node, ctx, w, h }
 *   AI.loop(node, step)     call step() on every animation frame while node is on the page
 *   AI.slider({ label, min, max, step, value, format, onInput })   a labelled range input
 *   AI.select({ label, options: [[value, text]], value, onChange })
 *   AI.button(text, onClick, className)
 *   AI.color                the chart colours from ai.css, and a mix() to blend between them
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};
AI.chapters = AI.chapters || [];

AI.lang = document.documentElement.lang === "nl" ? "nl" : "en";

AI.L = function (value) {
  if (value && typeof value === "object" && !Array.isArray(value) && "en" in value) return value[AI.lang];
  return value == null ? "" : value;
};

/* Widgets add their own interface texts with AI.addText({ key: { en, nl } }). */
AI.TEXT = AI.TEXT || {};
AI.addText = (entries) => Object.assign(AI.TEXT, entries);

AI.t = function (key, vars) {
  const entry = AI.TEXT && AI.TEXT[key];
  let text = entry ? AI.L(entry) : key;
  if (vars) text = text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
  return text;
};

AI.el = function (tag, props, ...children) {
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
  AI.append(node, children);
  return node;
};

AI.append = function (node, children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
};

AI.fill = function (node, ...children) {
  node.replaceChildren();
  return AI.append(node, children);
};

/* ------------------------------------------------------------------ citations */

AI.cite = {
  list: [],
  begin() {
    AI.cite.list = [];
  },
  /* The number of a source in this chapter (the first source cited is 1). */
  number(id) {
    let i = AI.cite.list.indexOf(id);
    if (i === -1) {
      AI.cite.list.push(id);
      i = AI.cite.list.length - 1;
    }
    return i + 1;
  },
  used() {
    return AI.cite.list.slice();
  },
};

/* "Vaswani et al. (2017)" */
AI.shortRef = function (id) {
  const s = AI.SOURCES[id];
  if (!s) return id;
  const first = s.authors.split(/,|&/)[0].trim();
  const many = /et al\.|,.*[,&]|&/.test(s.authors);
  return `${first}${many ? " et al." : ""} (${s.year})`;
};

AI.rich = function (text) {
  const fragment = document.createDocumentFragment();
  const source = String(AI.L(text));
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[@([\w; @-]+)\]|\[([^\]]+)\]\((https?:\/\/[^)\s]+|#[^)\s]*)\)|\n/g;
  let last = 0;
  let m;
  while ((m = pattern.exec(source))) {
    if (m.index > last) fragment.append(source.slice(last, m.index));
    if (m[1] != null) fragment.append(AI.el("code", { text: m[1] }));
    else if (m[2] != null) fragment.append(AI.el("strong", { text: m[2] }));
    else if (m[3] != null) fragment.append(AI.el("em", { text: m[3] }));
    else if (m[4] != null) {
      const ids = m[4].split(";").map((x) => x.trim().replace(/^@/, "")).filter(Boolean);
      const sup = AI.el("sup", { class: "ai-cite" });
      ids.forEach((id, i) => {
        if (!AI.SOURCES[id]) console.warn("Unknown source: " + id);
        const n = AI.cite.number(id);
        if (i) sup.append(", ");
        sup.append(
          AI.el("a", {
            href: `#src-${id}`,
            text: String(n),
            dataset: { src: id },
            attrs: { title: AI.SOURCES[id] ? `${AI.shortRef(id)}: ${AI.SOURCES[id].title}` : id, "aria-label": AI.t("sourceN", { n }) },
          })
        );
      });
      fragment.append(sup);
    } else if (m[5] != null) {
      const external = /^https?:/.test(m[6]);
      fragment.append(AI.el("a", { href: m[6], text: m[5], attrs: external ? { target: "_blank", rel: "noopener" } : null }));
    } else fragment.append(AI.el("br"));
    last = pattern.lastIndex;
  }
  if (last < source.length) fragment.append(source.slice(last));
  return fragment;
};

/* One entry of a source list: authors (year). Title. Venue. Link. */
AI.sourceItem = function (id, number) {
  const s = AI.SOURCES[id];
  if (!s) return null;
  const item = AI.el(
    "li",
    { class: "ai-source", attrs: { id: `src-${id}`, value: number || null } },
    AI.el("span", { class: "ai-source-kind", text: AI.t("kind_" + s.kind) }),
    " ",
    `${s.authors} (${s.year}). `,
    AI.el("a", { href: s.url, text: s.title, attrs: { target: "_blank", rel: "noopener" } }),
    `. ${s.venue}.`,
    s.note ? AI.el("span", { class: "ai-source-note", text: " " + AI.L(s.note) }) : null
  );
  return item;
};

/* ------------------------------------------------------------------ numbers and randomness */

AI.clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/* mulberry32: small, fast, good enough for demos; same seed → same sequence. */
AI.rng = function (seed) {
  let a = seed >>> 0 || 1;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.normal = () => {
    const u = Math.max(1e-12, next());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * next());
  };
  next.int = (n) => Math.floor(next() * n);
  next.pick = (list) => list[Math.floor(next() * list.length)];
  return next;
};

AI.softmax = function (values, temperature) {
  const t = temperature || 1;
  const max = Math.max(...values);
  const exps = values.map((v) => Math.exp((v - max) / t));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((e) => e / sum);
};

AI.format = (v, digits) => (Number.isFinite(v) ? v.toFixed(digits == null ? 2 : digits) : "–").replace(".", AI.lang === "nl" ? "," : ".");
AI.percent = (v, digits) => AI.format(v * 100, digits || 0) + "%";

/* ------------------------------------------------------------------ colours */

/* Read from ai.css so the colours live in one place. Checked for colour-blind readers on the dark background. */
AI.color = {
  get(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888";
  },
  rgb(hex) {
    const h = hex.replace("#", "");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  },
  /* Blend two hex colours: t = 0 → a, t = 1 → b. Returns [r, g, b]. */
  mix(a, b, t) {
    const x = AI.color.rgb(a);
    const y = AI.color.rgb(b);
    return x.map((v, i) => Math.round(v + (y[i] - v) * t));
  },
  /* A diverging scale: -1 → class A colour, 0 → neutral grey, +1 → class B colour. */
  diverging(v, a, mid, b) {
    return v < 0 ? AI.color.mix(mid, a, Math.min(1, -v)) : AI.color.mix(mid, b, Math.min(1, v));
  },
};

/* ------------------------------------------------------------------ controls */

AI.canvas = function (width, height, label) {
  const node = AI.el("canvas", { class: "ai-canvas", attrs: { role: "img", "aria-label": label || "" } });
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  node.width = Math.round(width * ratio);
  node.height = Math.round(height * ratio);
  const ctx = node.getContext("2d");
  ctx.scale(ratio, ratio);
  return { node, ctx, w: width, h: height };
};

/* Run step() every frame while the node is on the page; stops by itself when the page changes. */
AI.loop = function (node, step) {
  let running = true;
  function frame() {
    if (!running || !node.isConnected) return;
    step();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { stop: () => (running = false) };
};

let uid = 0;
AI.id = (prefix) => `${prefix || "ai"}-${++uid}`;

AI.slider = function ({ label, min, max, step, value, format, onInput }) {
  const id = AI.id("range");
  const output = AI.el("output", { attrs: { for: id } });
  const input = AI.el("input", { type: "range", min, max, step: step || 1, value, attrs: { id } });
  const show = () => (output.textContent = format ? format(Number(input.value)) : input.value);
  input.addEventListener("input", () => {
    show();
    if (onInput) onInput(Number(input.value));
  });
  show();
  const node = AI.el("div", { class: "ai-control" }, AI.el("label", { attrs: { for: id } }, label, " ", output), input);
  node.input = input;
  node.set = (v) => {
    input.value = v;
    show();
  };
  return node;
};

AI.select = function ({ label, options, value, onChange }) {
  const id = AI.id("select");
  const select = AI.el(
    "select",
    { attrs: { id } },
    options.map(([v, text]) => AI.el("option", { value: v, text, selected: String(v) === String(value) }))
  );
  select.addEventListener("change", () => onChange && onChange(select.value));
  const node = AI.el("div", { class: "ai-control" }, AI.el("label", { attrs: { for: id }, text: label }), select);
  node.select = select;
  return node;
};

AI.button = (text, onClick, className) => AI.el("button", { class: "btn " + (className || ""), type: "button", text, on: { click: onClick } });

AI.toggle = function ({ label, checked, onChange }) {
  const input = AI.el("input", { type: "checkbox", checked: Boolean(checked) });
  input.addEventListener("change", () => onChange && onChange(input.checked));
  const node = AI.el("label", { class: "ai-toggle" }, input, " ", label);
  node.input = input;
  return node;
};

/* A box around an interactive widget: title, the widget, an optional "what to try" list. */
AI.panel = function ({ title, body, tryThis, cls }) {
  return AI.el(
    "section",
    { class: "ai-widget " + (cls || "") },
    title ? AI.el("h3", { class: "ai-widget-title" }, AI.el("span", { class: "ai-badge", text: AI.t("interactive") }), " ", AI.rich(title)) : null,
    body,
    tryThis && tryThis.length
      ? AI.el("div", { class: "ai-try" }, AI.el("p", { class: "ai-try-title", text: AI.t("tryThis") }), AI.el("ul", null, tryThis.map((x) => AI.el("li", null, AI.rich(x)))))
      : null
  );
};
