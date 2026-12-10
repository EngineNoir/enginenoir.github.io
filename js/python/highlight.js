/*
 * highlight.js: colours Python code. PY.highlight(code) → DocumentFragment of <span class="tok-...">.
 * Token classes (colours in python.css): kw, const, builtin, str, num, com, def, self, op.
 * Small on purpose: it only has to look right for school-sized programs.
 */
window.PY = window.PY || {};

(function () {
  const KEYWORDS = new Set(
    "and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case".split(" ")
  );
  const CONSTANTS = new Set(["True", "False", "None"]);
  const BUILTINS = new Set(
    "print input int float str bool list dict set tuple len range type sum min max abs round sorted reversed enumerate zip open isinstance map filter any all chr ord help id super object Exception ValueError TypeError ZeroDivisionError IndexError KeyError NameError FileNotFoundError".split(" ")
  );

  const TOKEN = new RegExp(
    [
      "(#[^\\n]*)", // 1 comment
      "([rRbBfFuU]{0,2}(?:\"\"\"[\\s\\S]*?(?:\"\"\"|$)|'''[\\s\\S]*?(?:'''|$)|\"(?:\\\\.|[^\"\\\\\\n])*\"?|'(?:\\\\.|[^'\\\\\\n])*'?))", // 2 string
      "(\\b\\d[\\d_]*(?:\\.\\d+)?(?:[eE][+-]?\\d+)?\\b|\\b0[xXbBoO][\\da-fA-F_]+\\b)", // 3 number
      "([A-Za-z_\\u00C0-\\u024F][\\w\\u00C0-\\u024F]*)", // 4 name
      "([-+*/%=<>!&|^~]+|[()[\\]{}:,.])", // 5 operator
    ].join("|"),
    "g"
  );

  PY.highlight = function (code) {
    const fragment = document.createDocumentFragment();
    let last = 0;
    let previousWord = "";
    let match;
    TOKEN.lastIndex = 0;
    while ((match = TOKEN.exec(code))) {
      if (match.index > last) fragment.append(code.slice(last, match.index));
      const text = match[0];
      let cls = null;
      if (match[1] != null) cls = "com";
      else if (match[2] != null) cls = "str";
      else if (match[3] != null) cls = "num";
      else if (match[4] != null) {
        if (KEYWORDS.has(text)) cls = "kw";
        else if (CONSTANTS.has(text)) cls = "const";
        else if (previousWord === "def" || previousWord === "class") cls = "def";
        else if (text === "self") cls = "self";
        else if (BUILTINS.has(text)) cls = "builtin";
        previousWord = text;
      } else if (match[5] != null) {
        cls = "op";
      }
      if (match[4] == null) previousWord = "";
      fragment.append(cls ? Object.assign(document.createElement("span"), { className: "tok-" + cls, textContent: text }) : text);
      last = TOKEN.lastIndex;
      if (text.length === 0) TOKEN.lastIndex++;
    }
    if (last < code.length) fragment.append(code.slice(last));
    return fragment;
  };
})();
