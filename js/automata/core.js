/*
 * js/automata/core.js: shared helpers for "Automata, grammars and Turing machines" (English + Dutch).
 * Namespace AU. Works in the browser and (for the pure parts) in Node, for tests.
 *
 *   AU.lang                    "en" or "nl", from <html lang="…">
 *   AU.L({ en, nl })           the text in the page's language (plain values stay as they are)
 *   AU.t(key, vars)            an interface text from js/automata/text.js, {name} placeholders
 *   AU.el(tag, props, ...kids) make an HTML element; text is always text, never HTML
 *   AU.svg(tag, attrs, ...kids) make an SVG element (attributes only, no style attributes)
 *   AU.append(node, kids)      add children, skipping null/false (native append would print "null")
 *   AU.fill(node, ...kids)     replace the children
 *   AU.rich(text)              `code`  **bold**  *italic*  [label](#/route or https://…)  newlines
 *   AU.rng(seed)               a small seeded random generator: () => number in [0, 1)
 *   AU.pick(list, rng), AU.shuffle(list, rng), AU.int(lo, hi, rng)
 */
(function (root) {
  const AU = (root.AU = root.AU || {});
  const doc = root.document;

  AU.lang = doc && doc.documentElement.lang === "nl" ? "nl" : "en";

  AU.L = function (value) {
    if (value && typeof value === "object" && !Array.isArray(value) && "en" in value) return value[AU.lang];
    return value == null ? "" : value;
  };

  AU.TEXT = AU.TEXT || {};
  AU.t = function (key, vars) {
    let text = AU.TEXT[key] ? AU.L(AU.TEXT[key]) : key;
    if (vars) text = text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
    return text;
  };

  /* ---------- random ---------- */
  AU.rng = function (seed) {
    let a = seed >>> 0 || 0x9e3779b9;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let x = a;
      x = Math.imul(x ^ (x >>> 15), x | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  };
  AU.int = (lo, hi, rng = Math.random) => lo + Math.floor(rng() * (hi - lo + 1));
  AU.pick = (list, rng = Math.random) => list[Math.floor(rng() * list.length)];
  AU.shuffle = function (list, rng = Math.random) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  if (!doc) return; // Node: only the pure helpers above

  /* ---------- DOM ---------- */
  AU.append = function (node, children) {
    for (const child of [children].flat(Infinity)) {
      if (child == null || child === false) continue;
      node.append(child instanceof Node ? child : doc.createTextNode(String(child)));
    }
    return node;
  };

  AU.el = function (tag, props, ...children) {
    const node = doc.createElement(tag);
    if (props) {
      for (const [key, value] of Object.entries(props)) {
        if (value == null || value === false) continue;
        if (key === "class") node.className = value;
        else if (key === "text") node.textContent = value;
        else if (key === "on") for (const [type, fn] of Object.entries(value)) node.addEventListener(type, fn);
        else if (key === "attrs") for (const [name, v] of Object.entries(value)) v != null && v !== false && node.setAttribute(name, v === true ? "" : v);
        else node[key] = value;
      }
    }
    return AU.append(node, children);
  };

  const SVG_NS = "http://www.w3.org/2000/svg";
  AU.svg = function (tag, attrs, ...children) {
    const node = doc.createElementNS(SVG_NS, tag);
    if (attrs) for (const [name, v] of Object.entries(attrs)) if (v != null && v !== false) node.setAttribute(name, v);
    return AU.append(node, children);
  };

  AU.fill = (node, ...children) => (node.replaceChildren(), AU.append(node, children));

  AU.rich = function (text) {
    const fragment = doc.createDocumentFragment();
    const source = String(AU.L(text));
    const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+|#[^)\s]*)\)|\n/g;
    let last = 0;
    let m;
    while ((m = pattern.exec(source))) {
      if (m.index > last) fragment.append(source.slice(last, m.index));
      if (m[1] != null) fragment.append(AU.el("code", { text: m[1] }));
      else if (m[2] != null) fragment.append(AU.el("strong", null, AU.rich(m[2])));
      else if (m[3] != null) fragment.append(AU.el("em", null, AU.rich(m[3])));
      else if (m[4] != null) {
        const external = m[5].startsWith("http");
        fragment.append(AU.el("a", { href: m[5], text: m[4], attrs: external ? { target: "_blank", rel: "noopener" } : null }));
      } else fragment.append(AU.el("br"));
      last = pattern.lastIndex;
    }
    if (last < source.length) fragment.append(source.slice(last));
    return fragment;
  };

  /* A grammar in a code block, with colours: names, "literals", [classes], operators. */
  AU.grammarCode = function (text, className) {
    const code = AU.el("code");
    const pattern = /(#[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\[(?:[^\]\\]|\\.)*\])|(::=|:=|->|→|=)|([|()?*+;]|\{[\d,\s]*\})|(ε)|([A-Za-z_][A-Za-z0-9_]*|<[A-Za-z_][A-Za-z0-9_-]*>)|(\s+|.)/g;
    let m;
    while ((m = pattern.exec(text))) {
      if (m[1]) code.append(AU.el("span", { class: "au-g-com", text: m[1] }));
      else if (m[2]) code.append(AU.el("span", { class: "au-g-lit", text: m[2] }));
      else if (m[3]) code.append(AU.el("span", { class: "au-g-cls", text: m[3] }));
      else if (m[4]) code.append(AU.el("span", { class: "au-g-def", text: m[4] }));
      else if (m[5]) code.append(AU.el("span", { class: "au-g-op", text: m[5] }));
      else if (m[6]) code.append(AU.el("span", { class: "au-g-lit", text: m[6] }));
      else if (m[7]) code.append(AU.el("span", { class: "au-g-name", text: m[7] }));
      else code.append(m[8]);
    }
    return AU.el("pre", { class: "au-code" + (className ? " " + className : ""), attrs: { tabindex: "0" } }, code);
  };

  /* Show a string as it is, with an empty string as ε and spaces made visible. */
  AU.showString = (s) => (s === "" ? "ε" : s.replace(/ /g, "␣"));

  AU.slug = (text) => String(AU.L(text)).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  /* the language switch keeps you on the same page (also after history.replaceState) */
  AU.keepHash = () => doc.querySelectorAll("a[data-keep-hash]").forEach((x) => (x.href = x.getAttribute("href").split("#")[0] + location.hash));

  let uid = 0;
  AU.uid = (prefix) => `${prefix || "au"}-${++uid}`;
})(typeof window !== "undefined" ? window : globalThis);
