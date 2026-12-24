/*
 * highlight.js: colours the GDScript and the shaders of "Godot in depth".
 * GD.highlight(code, lang) → a node; lang "gdshader" is Godot's shader language, "text" is left plain.
 * The token classes and colours are the ones of css/python/python.css.
 */
window.GD = window.GD || {};

(function () {
  const words = (s) => new Set(s.split(" "));
  const KW = words("and as assert await break class class_name const continue elif else enum extends for func if in is match not or pass return signal static super var when while");
  const CONST = words("true false null PI TAU INF NAN UP DOWN LEFT RIGHT ZERO ONE");
  const SELF = words("self");
  const SHADER_KW = words("shader_type render_mode uniform instance varying const void float int bool vec2 vec3 vec4 mat3 mat4 sampler2D if else for while return discard in out inout");
  const SHADER_CONST = words("COLOR UV TIME TEXTURE VERTEX TEXTURE_PIXEL_SIZE PI TAU");
  const TOKENS = /(#[^\n]*|\/\/[^\n]*)|(@\w+)|(&?"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|([$%][A-Za-z_][\w/]*)|(\b0x[\da-fA-F_]+\b|\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_]\w*)|([-+*/%=<>!&|^~]+|[()[\]{}:;,.])/g;

  const span = (cls, text) => Object.assign(document.createElement("span"), { className: "tok-" + cls, textContent: text });

  GD.highlight = function (code, lang) {
    code = String(code);
    if (lang === "text") return document.createTextNode(code);
    const shader = lang === "gdshader";
    const [kw, constants] = shader ? [SHADER_KW, SHADER_CONST] : [KW, CONST];
    const out = document.createDocumentFragment();
    let last = 0;
    for (const m of code.matchAll(TOKENS)) {
      if (m.index > last) out.append(code.slice(last, m.index));
      const text = m[0];
      const cls = m[1] != null ? "com" : m[2] != null ? "kw" : m[3] != null ? "str" : m[4] != null ? "const" : m[5] != null ? "num" : m[7] != null ? "op"
        : kw.has(text) ? "kw" : constants.has(text) ? "const" : SELF.has(text) ? "self"
        : code[m.index + text.length] === "(" ? "def" : /^([A-Z][a-z]|int$|float$|bool$|void$|String$)/.test(text) ? "builtin" : null;
      out.append(cls ? span(cls, text) : text);
      last = m.index + text.length;
    }
    out.append(code.slice(last));
    return out;
  };
})();
