/*
 * highlight.js: colours Rust code (and the bits of JavaScript, TOML and shell in the course).
 * RS.highlight(code, lang) → DocumentFragment of <span class="tok-...">; lang is "rust" (default),
 * "js", "toml" or "shell". The token classes and colours are the ones of css/python/python.css:
 *   kw keyword, const true/false and Some/None/Ok/Err, builtin macro or attribute, str, num, com,
 *   def the name after fn/struct/enum/trait/type, self self/Self and lifetimes, op operators.
 * Small on purpose: it only has to look right for the programs of the course.
 */
window.RS = window.RS || {};

(function () {
  const words = (s) => new Set(s.split(" "));
  const LANGS = {
    rust: {
      kw: words("as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return static struct super trait type unsafe use where while yield"),
      cnst: words("true false Some None Ok Err"),
      types: words("i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 bool char str String Vec Option Result Box Rc Arc RefCell Cell Mutex HashMap HashSet"),
      defAfter: words("fn struct enum trait type union mod"),
      self: words("self Self"),
    },
    js: {
      kw: words("async await break case catch class const continue default delete do else export extends finally for from function if import in instanceof let new of return switch throw try typeof var void while yield"),
      cnst: words("true false null undefined"),
      types: words("WebAssembly console Uint8Array Uint32Array TextDecoder TextEncoder Promise fetch document window"),
      defAfter: words("function class"),
      self: words("this"),
    },
  };

  const RUST = new RegExp([
    "(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))", // 1 comment
    "(b?r(#*)\"[\\s\\S]*?(?:\"\\3|$)|b?\"(?:\\\\.|[^\"\\\\])*\"?|b?'(?:\\\\.|[^'\\\\\\n])')", // 2 string or char (3: raw hashes)
    "('[A-Za-z_]\\w*)", // 4 lifetime
    "(#!?\\[[^\\]\\n]*\\]?)", // 5 attribute
    "(\\b0[xob][\\da-fA-F_]+(?:[iu](?:8|16|32|64|128|size))?\\b|\\b\\d[\\d_]*(?:\\.\\d[\\d_]*)?(?:[eE][+-]?\\d+)?(?:[iu](?:8|16|32|64|128|size)|f32|f64)?\\b)", // 6 number
    "([A-Za-z_][\\w]*!?)", // 7 name (a macro ends in !)
    "([-+*/%=<>!&|^~?@]+|[()[\\]{}:;,.])", // 8 operator
  ].join("|"), "g");

  const JS = new RegExp([
    "(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))", // 1 comment
    "(`(?:\\\\.|[^`\\\\])*`?|\"(?:\\\\.|[^\"\\\\\\n])*\"?|'(?:\\\\.|[^'\\\\\\n])*'?)", // 2 string
    "(\\b\\d[\\d_]*(?:\\.\\d+)?n?\\b|\\b0x[\\da-fA-F]+\\b)", // 3 number
    "([A-Za-z_$][\\w$]*)", // 4 name
    "([-+*/%=<>!&|^~?]+|[()[\\]{}:;,.])", // 5 operator
  ].join("|"), "g");

  const SIMPLE = /(#[^\n]*)|("(?:\\.|[^"\\\n])*"?|'[^'\n]*'?)|(\b\d[\d.]*\b)|(^\s*\[[^\]\n]+\]|^\$ )/gm; // toml and shell

  const span = (cls, text) => Object.assign(document.createElement("span"), { className: "tok-" + cls, textContent: text });

  function run(code, pattern, classify) {
    const fragment = document.createDocumentFragment();
    let last = 0;
    let previous = "";
    let m;
    pattern.lastIndex = 0;
    while ((m = pattern.exec(code))) {
      if (m.index > last) fragment.append(code.slice(last, m.index));
      const text = m[0];
      const cls = classify(m, previous);
      previous = cls === "name" || cls === "kw" || cls === "def" ? text : "";
      fragment.append(cls && cls !== "name" ? span(cls, text) : text);
      last = pattern.lastIndex;
      if (text.length === 0) pattern.lastIndex++;
    }
    if (last < code.length) fragment.append(code.slice(last));
    return fragment;
  }

  function name(lang, text, previous) {
    const L = LANGS[lang];
    if (L.kw.has(text)) return "kw";
    if (L.cnst.has(text)) return "const";
    if (L.self.has(text)) return "self";
    if (L.defAfter.has(previous)) return "def";
    if (L.types.has(text)) return "builtin";
    return "name";
  }

  RS.highlight = function (code, lang) {
    code = String(code);
    if (lang === "js") {
      return run(code, JS, (m, prev) =>
        m[1] != null ? "com" : m[2] != null ? "str" : m[3] != null ? "num" : m[4] != null ? name("js", m[0], prev) : "op");
    }
    if (lang === "toml" || lang === "shell" || lang === "text") {
      if (lang === "text") return document.createTextNode(code);
      return run(code, SIMPLE, (m) => (m[1] != null ? "com" : m[2] != null ? "str" : m[3] != null ? "num" : "kw"));
    }
    return run(code, RUST, (m, prev) => {
      if (m[1] != null) return "com";
      if (m[2] != null) return "str";
      if (m[4] != null) return "self";
      if (m[5] != null) return "builtin";
      if (m[6] != null) return "num";
      if (m[7] != null) return m[0].endsWith("!") ? "builtin" : name("rust", m[0], prev);
      return "op";
    });
  };
})();
