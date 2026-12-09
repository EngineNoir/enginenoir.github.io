/*
 * caesar.js — a Caesar cipher decoder with a slider (shift 0–25).
 *
 * Options: message { en, nl } — the encrypted text to show.
 */
ER.registerTool("caesar", {
  render(container, level) {
    const L = ER.L;
    const message = L(level.tool.message);
    const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

    const shiftBack = (text, shift) =>
      text.replace(/[A-Z]/gi, (ch) => {
        const upper = ch.toUpperCase();
        const out = ABC[(ABC.indexOf(upper) - shift + 26) % 26];
        return ch === upper ? out : out.toLowerCase();
      });

    container.innerHTML = `
      <div class="er-tool-box">
        <p class="er-tool-title">${L({ en: "Caesar decoder", nl: "Caesar-decoder" })}</p>
        <label class="er-field">${L({ en: "Encrypted message", nl: "Versleuteld bericht" })}
          <input type="text" data-caesar="input" value="${ER.escapeHtml(message)}" spellcheck="false" />
        </label>
        <label class="er-field">${L({ en: "Shift back by", nl: "Terugschuiven met" })} <output data-caesar="shift-out">0</output>
          <input type="range" min="0" max="25" value="0" data-caesar="shift" />
        </label>
        <div class="er-alphabet" aria-hidden="true">
          <div data-caesar="from"></div>
          <div data-caesar="to"></div>
        </div>
        <p class="er-field-label">${L({ en: "Decrypted", nl: "Ontsleuteld" })}</p>
        <p class="er-output" data-caesar="output" aria-live="polite"></p>
      </div>`;

    const $ = (name) => container.querySelector(`[data-caesar="${name}"]`);
    const update = () => {
      const shift = Number($("shift").value);
      $("shift-out").textContent = shift;
      $("output").textContent = shiftBack($("input").value, shift);
      $("from").innerHTML = [...ABC].map((c) => `<span>${c}</span>`).join("");
      $("to").innerHTML = [...ABC].map((c) => `<span>${shiftBack(c, shift)}</span>`).join("");
    };
    $("shift").addEventListener("input", update);
    $("input").addEventListener("input", update);
    update();
  },
});
