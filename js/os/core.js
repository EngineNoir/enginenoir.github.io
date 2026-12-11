/*
 * core.js: shared helpers for "Operating systems" (English + Dutch). Everything lives on window.OS.
 *
 *   OS.lang                 "en" or "nl", from <html lang="…">
 *   OS.L({ en, nl })        the text in the page's language (plain strings stay as they are)
 *   OS.t(key, vars)         an interface text (text.js or a file's OS.addText), {name} placeholders
 *   OS.addText({ key: { en, nl } })
 *   OS.el(tag, props, ...children)   make an element; text is always text, never HTML
 *   OS.fill(node, ...children)       replace the children
 *   OS.rich(text)           `code`  **bold**  *italic*  [label](https://… or #…)  2^10  newlines
 *   OS.select / OS.button / OS.toggle / OS.panel / OS.segmented   small controls
 *   OS.emitter()            a tiny event emitter: on(type, fn), off(type, fn), emit(type, data)
 */
window.OS = window.OS || {};
OS.widgets = OS.widgets || {};
OS.topics = OS.topics || [];

OS.lang = document.documentElement.lang === "nl" ? "nl" : "en";

OS.L = function (value) {
  if (value && typeof value === "object" && !Array.isArray(value) && "en" in value) return value[OS.lang];
  return value == null ? "" : value;
};

OS.TEXT = OS.TEXT || {};
OS.addText = (entries) => Object.assign(OS.TEXT, entries);

OS.t = function (key, vars) {
  const entry = OS.TEXT[key];
  let text = entry ? OS.L(entry) : key;
  if (vars) text = text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
  return text;
};

OS.el = function (tag, props, ...children) {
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
  OS.append(node, children);
  return node;
};

OS.append = function (node, ...children) {
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
};

OS.fill = function (node, ...children) {
  node.replaceChildren();
  return OS.append(node, children);
};

OS.rich = function (text) {
  const fragment = document.createDocumentFragment();
  const source = String(OS.L(text));
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+|#[^)\s]*)\)|\^(?:\{([^}]+)\}|([0-9a-z]+))|\n/g;
  let last = 0;
  let m;
  while ((m = pattern.exec(source))) {
    if (m.index > last) fragment.append(source.slice(last, m.index));
    if (m[1] != null) fragment.append(OS.el("code", { text: m[1] }));
    else if (m[2] != null) fragment.append(OS.el("strong", null, OS.rich(m[2])));
    else if (m[3] != null) fragment.append(OS.el("em", null, OS.rich(m[3])));
    else if (m[4] != null) {
      const external = /^https?:/.test(m[5]);
      fragment.append(OS.el("a", { href: m[5], text: m[4], attrs: external ? { target: "_blank", rel: "noopener" } : null }));
    } else if (m[6] != null || m[7] != null) fragment.append(OS.el("sup", { text: m[6] != null ? m[6] : m[7] }));
    else fragment.append(OS.el("br"));
    last = pattern.lastIndex;
  }
  if (last < source.length) fragment.append(source.slice(last));
  return fragment;
};

let uid = 0;
OS.id = (prefix) => `${prefix || "os"}-${++uid}`;

OS.emitter = function () {
  const handlers = {};
  return {
    on(type, fn) {
      (handlers[type] = handlers[type] || []).push(fn);
    },
    off(type, fn) {
      handlers[type] = (handlers[type] || []).filter((h) => h !== fn);
    },
    emit(type, data) {
      for (const fn of handlers[type] || []) fn(data);
      for (const fn of handlers["*"] || []) fn(type, data);
    },
  };
};

OS.select = function ({ label, options, value, onChange }) {
  const id = OS.id("select");
  const select = OS.el("select", { attrs: { id } }, options.map(([v, text]) => OS.el("option", { value: v, text, selected: String(v) === String(value) })));
  select.addEventListener("change", () => onChange && onChange(select.value));
  const node = OS.el("div", { class: "os-control" }, OS.el("label", { attrs: { for: id }, text: label }), select);
  node.select = select;
  return node;
};

OS.button = (text, onClick, className) => OS.el("button", { class: "btn " + (className || ""), type: "button", text, on: { click: onClick } });

OS.toggle = function ({ label, checked, onChange }) {
  const input = OS.el("input", { type: "checkbox", checked: Boolean(checked) });
  input.addEventListener("change", () => onChange && onChange(input.checked));
  const node = OS.el("label", { class: "os-toggle" }, input, " ", label);
  node.input = input;
  return node;
};

/* A row of buttons where one is chosen (like radio buttons). options: [[value, label], ...] */
OS.segmented = function ({ label, options, value, onChange }) {
  const buttons = options.map(([v, text]) =>
    OS.el("button", {
      type: "button",
      class: "os-seg-btn",
      text,
      attrs: { "aria-pressed": String(v === value) },
      on: { click: () => node.set(v, true) },
    })
  );
  const node = OS.el("div", { class: "os-seg", attrs: { role: "group", "aria-label": label } }, buttons);
  node.value = value;
  node.set = (v, fire) => {
    node.value = v;
    options.forEach(([ov], i) => buttons[i].setAttribute("aria-pressed", String(ov === v)));
    if (fire && onChange) onChange(v);
  };
  return node;
};

/* A box around an interactive widget: title, the widget, an optional "things to try" list. */
OS.panel = function ({ title, body, tryThis, cls, badge, id }) {
  return OS.el(
    "section",
    { class: "os-widget " + (cls || ""), attrs: id ? { id, tabindex: "-1" } : null },
    title ? OS.el("h3", { class: "os-widget-title" }, OS.el("span", { class: "os-badge", text: badge || OS.t("interactive") }), " ", OS.rich(title)) : null,
    body,
    tryThis && tryThis.length
      ? OS.el("div", { class: "os-try" }, OS.el("p", { class: "os-try-title", text: OS.t("tryThis") }), OS.el("ul", null, tryThis.map((x) => OS.el("li", null, OS.rich(x)))))
      : null
  );
};

/* The three systems. Their own colours and names are in sim/profiles.js. */
OS.SYSTEMS = ["linux", "windows", "macos"];
OS.systemName = (id) => ({ linux: "Linux", windows: "Windows", macos: "macOS" })[id] || id;

/* Respect "reduce motion": animations are then shortened to almost nothing. */
OS.reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Things to stop when the page changes (timers of widgets). app.js calls OS.leave() on every route. */
const leaveFns = [];
OS.onLeave = (fn) => leaveFns.push(fn);
OS.leave = () => leaveFns.splice(0).forEach((fn) => fn());

/*
 * A step-by-step player: previous / play / next and "step n of m".
 *   OS.stepper({ count, show(i), speed })  → { el, go(i), reset() }
 * show(i) draws step i. Play stops by itself on the last step, and when the page changes.
 */
OS.stepper = function ({ count, show, speed }) {
  let i = 0;
  let timer = null;
  const label = OS.el("span", { class: "os-step-of", attrs: { "aria-live": "polite" } });
  const prev = OS.button(OS.t("stepPrev"), () => (stop(), go(i - 1)), "btn-outline btn-small");
  const next = OS.button(OS.t("stepNext"), () => (stop(), go(i + 1)), "btn-small");
  const play = OS.button(OS.t("stepPlay"), () => (timer ? stop() : start()), "btn-outline btn-small");
  const total = () => (typeof count === "function" ? count() : count);
  function go(n) {
    i = Math.max(0, Math.min(total() - 1, n));
    prev.disabled = i === 0;
    next.disabled = i === total() - 1;
    label.textContent = OS.t("stepOf", { n: i + 1, total: total() });
    show(i);
  }
  function start() {
    if (i === total() - 1) go(0);
    play.textContent = OS.t("stepPause");
    timer = setInterval(() => (i < total() - 1 ? go(i + 1) : stop()), OS.reducedMotion() ? 2500 : speed || 1800);
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = OS.t("stepPlay");
  }
  OS.onLeave(stop);
  const el = OS.el("div", { class: "os-stepper" }, prev, play, next, label);
  return { el, go, reset: () => (stop(), go(0)), stop };
};
