/*
 * highlight.js: colours the Arduino C++ of "Electronics in depth".
 * EL.highlight(code, lang) → a node; lang "text" (calculations, terminal output) is left plain.
 * The token classes and colours are the ones of css/python/python.css.
 */
window.EL = window.EL || {};

(function () {
  const words = (s) => new Set(s.split(" "));
  const KW = words("auto break case class const constexpr continue default delete do else enum extern for goto if inline namespace new private public return sizeof static struct switch template this typedef using virtual volatile while");
  const CONST = words("true false nullptr NULL HIGH LOW INPUT OUTPUT INPUT_PULLUP LED_BUILTIN RISING FALLING CHANGE MSBFIRST SPI_MODE0 WL_CONNECTED WIFI_STA NAN portMAX_DELAY");
  const TYPES = words("void bool char int long short unsigned signed float double byte size_t int8_t uint8_t int16_t uint16_t int32_t uint32_t uint64_t String Serial Wire SPI WiFi QueueHandle_t");
  const TOKENS = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(^[ \t]*#\w+)|("(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|<\w+\.h>)|(\b0[xb][\da-fA-F]+[uUlL]*\b|\b\d[\d']*(?:\.\d+)?(?:e[+-]?\d+)?[uUlLfF]*\b)|([A-Za-z_]\w*)|([-+*/%=<>!&|^~?]+|[()[\]{}:;,.])/gm;

  const span = (cls, text) => Object.assign(document.createElement("span"), { className: "tok-" + cls, textContent: text });

  EL.highlight = function (code, lang) {
    code = String(code);
    if (lang === "text") return document.createTextNode(code);
    const out = document.createDocumentFragment();
    let last = 0;
    for (const m of code.matchAll(TOKENS)) {
      if (m.index > last) out.append(code.slice(last, m.index));
      const text = m[0];
      const cls = m[1] != null ? "com" : m[2] != null ? "kw" : m[3] != null ? "str" : m[4] != null ? "num" : m[6] != null ? "op"
        : KW.has(text) ? "kw" : CONST.has(text) ? "const" : TYPES.has(text) ? "builtin" : code[m.index + text.length] === "(" ? "def" : null;
      out.append(cls ? span(cls, text) : text);
      last = m.index + text.length;
    }
    out.append(code.slice(last));
    return out;
  };
})();
