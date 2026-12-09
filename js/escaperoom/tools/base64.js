/*
 * base64.js — encode and decode Base64 (works with accents and emoji too).
 */
ER.registerTool("base64", {
  render(container) {
    const L = ER.L;
    container.innerHTML = `
      <div class="er-tool-box">
        <p class="er-tool-title">${L({ en: "Base64 decoder", nl: "Base64-decoder" })}</p>
        <label class="er-field">${L({ en: "Input", nl: "Invoer" })}
          <input type="text" data-b64="input" placeholder="cm9vdA==" spellcheck="false" />
        </label>
        <div class="er-tool-actions">
          <button type="button" class="btn-small" data-b64="decode">${L({ en: "Decode", nl: "Decoderen" })} ↓</button>
          <button type="button" class="btn-small btn-ghost" data-b64="encode">${L({ en: "Encode", nl: "Coderen" })} ↓</button>
        </div>
        <p class="er-field-label">${L({ en: "Output", nl: "Uitvoer" })}</p>
        <p class="er-output" data-b64="output" aria-live="polite"></p>
      </div>`;

    const $ = (name) => container.querySelector(`[data-b64="${name}"]`);
    const show = (text, isError) => {
      $("output").textContent = text;
      $("output").classList.toggle("is-error", !!isError);
    };

    $("decode").addEventListener("click", () => {
      try {
        const binary = atob($("input").value.trim());
        show(new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))));
      } catch {
        show(L({ en: "That isn't valid Base64. Check for typing errors.", nl: "Dat is geen geldige Base64. Controleer op typfouten." }), true);
      }
    });
    $("encode").addEventListener("click", () => {
      const bytes = new TextEncoder().encode($("input").value);
      show(btoa(String.fromCharCode(...bytes)));
    });
  },
});
