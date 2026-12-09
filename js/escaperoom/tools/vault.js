/*
 * vault.js — the PIN vault of the brute-force layer.
 *
 * Two ways in:
 *   1. the keypad: 3 tries, then a LOCKOUT_SECONDS wait (like a phone);
 *   2. the "maintenance port": window.vault.tryPin("1234") → Promise<boolean>, with no waiting.
 *      Pupils call it in a loop from the DevTools console, or from the script runner below
 *      the keypad (for computers where DevTools are blocked).
 *
 * The PIN itself is not in this file: tryPin checks it like any other answer (see core.js).
 */
(function () {
  const TRIES_BEFORE_LOCK = 3;
  const LOCKOUT_SECONDS = 30;

  const levelOf = () => ER.LEVELS.find((l) => l.id === "brute-force");

  /* The maintenance port. Always available once the page has loaded. */
  window.vault = {
    async tryPin(pin) {
      return !!(await ER.check(levelOf(), String(pin)));
    },
  };

  let timer = null;
  let triesLeft = TRIES_BEFORE_LOCK;
  let lockedUntil = 0;

  ER.registerTool("vault", {
    stop() {
      clearInterval(timer);
      timer = null;
    },

    render(container) {
      const L = ER.L;
      let entry = "";

      container.innerHTML = `
        <div class="er-vault-wrap">
          <div class="er-vault" role="group" aria-label="${L({ en: "Vault keypad", nl: "Toetsenbord van de kluis" })}">
            <div class="er-vault-screen" data-vault="screen" aria-live="polite">····</div>
            <p class="er-vault-status" data-vault="status"></p>
            <div class="er-keypad">
              ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" data-key="${n}">${n}</button>`).join("")}
              <button type="button" data-key="clear" aria-label="${L({ en: "Clear", nl: "Wissen" })}">C</button>
              <button type="button" data-key="0">0</button>
              <button type="button" data-key="enter" aria-label="${L({ en: "Try PIN", nl: "Probeer pincode" })}">⏎</button>
            </div>
          </div>
          <div class="er-tool-box er-runner">
            <p class="er-tool-title">${L({ en: "Script runner (maintenance port)", nl: "Scriptrunner (onderhoudspoort)" })}</p>
            <label class="er-field">${L({ en: "JavaScript code", nl: "JavaScript-code" })}
              <textarea data-vault="code" rows="8" spellcheck="false" placeholder="${L({ en: "Paste the code from the lesson here…", nl: "Plak hier de code uit de uitleg…" })}"></textarea>
            </label>
            <div class="er-tool-actions">
              <button type="button" class="btn-small" data-vault="run">▶ ${L({ en: "Run", nl: "Uitvoeren" })}</button>
            </div>
            <p class="er-field-label">${L({ en: "Output", nl: "Uitvoer" })}</p>
            <pre class="er-runner-output" data-vault="output" aria-live="polite"></pre>
          </div>
        </div>`;

      const $ = (name) => container.querySelector(`[data-vault="${name}"]`);
      const screen = $("screen");
      const status = $("status");

      const showEntry = () => (screen.textContent = (entry + "····").slice(0, 4).replace(/\d/g, "•"));

      const tick = () => {
        const left = Math.ceil((lockedUntil - Date.now()) / 1000);
        if (left > 0) {
          status.textContent = L({ en: `🔒 Locked! Wait ${left} seconds…`, nl: `🔒 Op slot! Wacht ${left} seconden…` });
          container.querySelectorAll("[data-key]").forEach((b) => (b.disabled = true));
        } else {
          clearInterval(timer);
          timer = null;
          container.querySelectorAll("[data-key]").forEach((b) => (b.disabled = false));
          status.textContent = L({ en: `${triesLeft} tries left`, nl: `nog ${triesLeft} pogingen` });
        }
      };

      const tryEntry = async () => {
        if (entry.length !== 4) return;
        const pin = entry;
        entry = "";
        if (await window.vault.tryPin(pin)) {
          screen.textContent = "OPEN";
          screen.classList.add("is-open");
          status.textContent = L({ en: `✔ The vault is open! Type ${pin} in the terminal.`, nl: `✔ De kluis is open! Typ ${pin} in de terminal.` });
          return;
        }
        screen.textContent = L({ en: "WRONG", nl: "FOUT" });
        triesLeft--;
        if (triesLeft <= 0) {
          triesLeft = TRIES_BEFORE_LOCK;
          lockedUntil = Date.now() + LOCKOUT_SECONDS * 1000;
          timer = setInterval(tick, 250);
        }
        tick();
      };

      container.querySelectorAll("[data-key]").forEach((b) =>
        b.addEventListener("click", () => {
          const key = b.dataset.key;
          if (key === "clear") entry = "";
          else if (key === "enter") return tryEntry();
          else if (entry.length < 4) entry += key;
          screen.classList.remove("is-open");
          showEntry();
        })
      );

      /* The script runner: runs pupils' code with its own console.log that writes into the output box. */
      $("run").addEventListener("click", async () => {
        const output = $("output");
        const lines = [];
        const print = (...args) => {
          lines.push(args.map(String).join(" "));
          output.textContent = lines.join("\n");
        };
        output.textContent = L({ en: "running…", nl: "bezig…" });
        const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
        try {
          const run = new AsyncFunction("console", "vault", $("code").value);
          const started = performance.now();
          await run({ log: print, info: print, warn: print, error: print }, window.vault);
          print(L({ en: `— finished in ${((performance.now() - started) / 1000).toFixed(1)} s`, nl: `— klaar in ${((performance.now() - started) / 1000).toFixed(1)} s` }));
        } catch (err) {
          print(`⚠ ${err.message}`);
        }
      });

      showEntry();
      tick();
      if (lockedUntil > Date.now()) timer = setInterval(tick, 250);
    },
  });
})();
