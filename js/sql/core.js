/*
 * js/sql/core.js: shared helpers for the SQL murder mysteries (English + Dutch). Namespace SQ.
 *
 *   SQ.lang                    "en" or "nl", from <html lang="…">
 *   SQ.L({ en, nl })           the text in the page's language (plain strings stay as they are)
 *   SQ.t(key, vars)            an interface text from js/sql/text.js, {name} placeholders
 *   SQ.el(tag, props, ...kids) make an element; text is always text, never HTML
 *   SQ.fill(node, ...kids)     replace the children
 *   SQ.rich(text)              `code`  **bold**  *italic*  [label](#/route or https://…)  newlines
 *   SQ.sql(text)               SQL with colours (keywords, strings, numbers, comments) in <pre><code>
 *   SQ.result({head, rows})    a small result table, as a database tool would show it
 */
window.SQ = window.SQ || {};

SQ.lang = document.documentElement.lang === "nl" ? "nl" : "en";

SQ.L = function (value) {
  if (value && typeof value === "object" && !Array.isArray(value) && "en" in value) return value[SQ.lang];
  return value == null ? "" : value;
};

SQ.TEXT = SQ.TEXT || {};
SQ.t = function (key, vars) {
  let text = SQ.TEXT[key] ? SQ.L(SQ.TEXT[key]) : key;
  if (vars) text = text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? String(vars[name]) : m));
  return text;
};

SQ.el = function (tag, props, ...children) {
  const node = document.createElement(tag);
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
  return SQ.append(node, children);
};

SQ.append = function (node, children) {
  for (const child of [children].flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
};

SQ.fill = (node, ...children) => (node.replaceChildren(), SQ.append(node, children));

SQ.rich = function (text) {
  const fragment = document.createDocumentFragment();
  const source = String(SQ.L(text));
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+|#[^)\s]*)\)|\n/g;
  let last = 0;
  let m;
  while ((m = pattern.exec(source))) {
    if (m.index > last) fragment.append(source.slice(last, m.index));
    if (m[1] != null) fragment.append(SQ.el("code", { text: m[1] }));
    else if (m[2] != null) fragment.append(SQ.el("strong", null, SQ.rich(m[2])));
    else if (m[3] != null) fragment.append(SQ.el("em", null, SQ.rich(m[3])));
    else if (m[4] != null) {
      const external = m[5].startsWith("http");
      fragment.append(SQ.el("a", { href: m[5], text: m[4], attrs: external ? { target: "_blank", rel: "noopener" } : null }));
    } else fragment.append(SQ.el("br"));
    last = pattern.lastIndex;
  }
  if (last < source.length) fragment.append(source.slice(last));
  return fragment;
};

/* ---------- SQL colouring: a tiny tokenizer, output is only text nodes in spans ---------- */
SQ.KEYWORDS = new Set(("SELECT FROM WHERE AND OR NOT ORDER BY ASC DESC LIMIT LIKE IN BETWEEN GROUP HAVING " +
  "JOIN INNER LEFT ON AS COUNT SUM AVG MIN MAX DISTINCT IS NULL CAST INTEGER TEXT UPPER LOWER LENGTH " +
  "SUBSTR CREATE TABLE INSERT INTO VALUES PRIMARY KEY REFERENCES").split(" "));

SQ.sql = function (text) {
  const code = SQ.el("code");
  const pattern = /(--[^\n]*)|('(?:[^']|'')*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+|.)/g;
  let m;
  while ((m = pattern.exec(text))) {
    if (m[1]) code.append(SQ.el("span", { class: "sq-c", text: m[1] }));
    else if (m[2]) code.append(SQ.el("span", { class: "sq-s", text: m[2] }));
    else if (m[3]) code.append(SQ.el("span", { class: "sq-n", text: m[3] }));
    else if (m[4]) code.append(SQ.KEYWORDS.has(m[4].toUpperCase()) ? SQ.el("span", { class: "sq-k", text: m[4] }) : m[4]);
    else code.append(m[5]);
  }
  return SQ.el("pre", { class: "sq-code", attrs: { tabindex: "0" } }, code);
};

SQ.result = function (res) {
  return SQ.el("div", { class: "sq-result-wrap" },
    SQ.el("table", { class: "sq-result" },
      SQ.el("thead", null, SQ.el("tr", null, res.head.map((h) => SQ.el("th", { text: h })))),
      SQ.el("tbody", null, res.rows.map((r) => SQ.el("tr", null, r.map((c) => SQ.el("td", { text: c == null ? "NULL" : String(c), class: c == null ? "is-null" : null }))))),
    ),
    res.note ? SQ.el("p", { class: "sq-result-note" }, SQ.rich(res.note)) : null,
  );
};

SQ.slug = (text) => String(SQ.L(text)).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
