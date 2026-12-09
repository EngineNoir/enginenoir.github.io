/*
 * room.js — draws the escape room and handles answers, hints and progress.
 *
 * Page elements it fills (see escaperoom/escape_room.html):
 *   #er-code    the escape code: one slot per layer
 *   #er-map     the list of layers
 *   #er-level   the current layer
 *   #er-timer   time since the start
 *   #er-reset   button that wipes the progress
 *
 * Layers unlock in order. Progress (answer keys, hints used, start and finish time)
 * is kept in this browser's localStorage, see ER.store in core.js.
 */
(function () {
  const L = ER.L;
  const t = ER.t;
  const esc = ER.escapeHtml;
  const LEVELS = ER.LEVELS;
  const LAYERS = LEVELS.filter((l) => !l.final).length;

  const state = ER.store.load();
  const fragments = {};      // levelId → unlocked letter
  let shown = null;          // id of the layer on screen
  let activeTool = null;

  const $ = (id) => document.getElementById(id);
  const isSolved = (id) => id in fragments;
  const firstOpen = () => LEVELS.find((l) => !isSolved(l.id)) || LEVELS[LEVELS.length - 1];
  const isUnlocked = (level) => {
    const i = LEVELS.indexOf(level);
    return i === 0 || isSolved(LEVELS[i - 1].id);
  };

  /* ---------- top: escape code and timer ---------- */
  function drawCode() {
    const slots = LEVELS.filter((l) => !l.final)
      .map((l, i) => {
        const letter = fragments[l.id];
        return `<span class="er-slot${letter ? " is-filled" : ""}" title="${t("layer")} ${i + 1}">${letter ? esc(letter) : "_"}</span>`;
      })
      .join("");
    const solved = LEVELS.filter((l) => !l.final && isSolved(l.id)).length;
    $("er-code").innerHTML = `
      <p class="eyebrow">${t("code")} · ${solved}/${LAYERS}</p>
      <div class="er-slots" aria-label="${t("code")}">${slots}</div>`;
  }

  function formatTime(ms) {
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600);
    const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  function drawTimer() {
    const el = $("er-timer");
    if (!el) return;
    if (!state.started) {
      el.textContent = `${t("time")} 00:00`;
      return;
    }
    el.textContent = `${t("time")} ${formatTime((state.finished || Date.now()) - state.started)}`;
  }

  /* ---------- left: list of layers ---------- */
  function drawMap() {
    $("er-map").innerHTML = `
      <p class="eyebrow">${t("levels")}</p>
      <ol class="er-map-list">
        ${LEVELS.map((l, i) => {
          const solved = isSolved(l.id);
          const open = isUnlocked(l);
          const status = solved ? t("solved") : open ? t("current") : t("locked");
          const cls = [solved ? "is-solved" : "", open && !solved ? "is-current" : "", l.id === shown ? "is-shown" : ""].join(" ");
          return `<li><button type="button" class="er-map-item ${cls}" data-level="${l.id}" ${open ? "" : "disabled"} ${l.id === shown ? 'aria-current="step"' : ""}>
            <span class="er-map-glyph">${esc(l.glyph)}</span>
            <span class="er-map-name">${l.final ? "" : `${String(i + 1).padStart(2, "0")} · `}${esc(L(l.title))}</span>
            <span class="er-map-status">${solved ? "✔" : open ? "▶" : "🔒"}<span class="visually-hidden"> ${status}</span></span>
          </button></li>`;
        }).join("")}
      </ol>`;
  }

  /* ---------- main: one layer ---------- */
  function hintsHtml(level) {
    const used = state.hints[level.id] || 0;
    const list = level.hints.slice(0, used).map((h, i) => `<li><span class="er-hint-no">#${i + 1}</span> ${L(h)}</li>`).join("");
    const left = level.hints.length - used;
    return `
      <ol class="er-hint-list">${list}</ol>
      ${left > 0
        ? `<button type="button" class="btn-ghost btn-small" data-action="hint">💡 ${t("hintButton")} (${used + 1}/${level.hints.length})</button>`
        : `<p class="fine-print">${t("noMoreHints")}</p>`}`;
  }

  function debriefHtml(level) {
    const letter = fragments[level.id];
    const next = LEVELS[LEVELS.indexOf(level) + 1];
    return `
      <p class="eyebrow">// ${t("debrief")}</p>
      ${letter ? `<p class="er-letter-line">${t("youGot")} <span class="er-letter">${esc(letter)}</span></p>` : ""}
      <p>${L(level.debrief)}</p>
      ${next ? `<button type="button" data-action="next">${t("next")} →</button>` : ""}`;
  }

  function victoryHtml() {
    const hints = Object.values(state.hints).reduce((a, b) => a + b, 0);
    const time = state.started && state.finished ? formatTime(state.finished - state.started) : "—";
    return `
      <p class="eyebrow">// ${L({ en: "network unlocked", nl: "netwerk ontgrendeld" })}</p>
      <h2 class="er-victory-title">${L({ en: "You escaped!", nl: "Je bent ontsnapt!" })}</h2>
      <p>${L({
        en: "FrostByte is defeated and the school network is unfrozen. You used the <strong>hacker mindset</strong>: curious, never giving up, thinking around corners, and always on the right side of the law.",
        nl: "FrostByte is verslagen en het schoolnetwerk is ontdooid. Je gebruikte de <strong>hackersmindset</strong>: nieuwsgierig, nooit opgeven, out-of-the-box denken, en altijd aan de goede kant van de wet.",
      })}</p>
      <dl class="stats">
        <div><dt>${t("time")}</dt><dd>${time}</dd></div>
        <div><dt>${L({ en: "Hints", nl: "Hints" })}</dt><dd>${hints}</dd></div>
        <div><dt>${L({ en: "Rank", nl: "Rang" })}</dt><dd>${hints === 0 ? "Elite hacker" : hints <= 5 ? "Cyber agent" : hints <= 12 ? "Junior agent" : "Recruit"}</dd></div>
      </dl>
      <div class="er-certificate" id="er-certificate">
        <p class="eyebrow">${L({ en: "Certificate", nl: "Certificaat" })}</p>
        <p class="er-cert-name" data-cert-name>${L({ en: "Your name", nl: "Jouw naam" })}</p>
        <p>${L({ en: "escaped from the FrostByte escape room", nl: "is ontsnapt uit de FrostByte-escaperoom" })} · ${time} · ${hints} hints</p>
      </div>
      <div class="er-tool-actions">
        <label class="er-field er-cert-input">${L({ en: "Name(s) on the certificate", nl: "Naam (namen) op het certificaat" })}
          <input type="text" data-action="cert-name" maxlength="60" />
        </label>
        <button type="button" data-action="print">🖨 ${L({ en: "Print certificate", nl: "Certificaat printen" })}</button>
      </div>
      <p>${L({
        en: 'Want more? Try the <a href="../ctf/flag_submit.html">web hacking CTF</a>, with lessons on HTML, CSS, JavaScript, cookies and more.',
        nl: 'Meer? Probeer de <a href="../ctf_nl/flag_submit_nl.html">webhacking-CTF</a>, met lessen over HTML, CSS, JavaScript, cookies en meer.',
      })}</p>`;
  }

  function drawLevel(id) {
    if (activeTool && activeTool.stop) activeTool.stop();
    activeTool = null;

    const level = LEVELS.find((l) => l.id === id);
    shown = level.id;
    const index = LEVELS.indexOf(level);
    const solved = isSolved(level.id);
    const el = $("er-level");

    el.innerHTML = `
      <p class="eyebrow">${level.final ? "" : `${t("layer")} ${String(index + 1).padStart(2, "0")}/${LAYERS} · `}${esc(L(level.category))}</p>
      <h1 class="er-title" tabindex="-1">${esc(L(level.title))}</h1>

      <div class="er-story">
        <p class="er-story-head">▸ ${t("story")} · HQ</p>
        <p>${L(level.story)}</p>
      </div>

      <details class="er-learn" open>
        <summary>${t("learn")}</summary>
        <div class="er-learn-body">${L(level.learn)}</div>
      </details>

      <h2>${t("task")}</h2>
      <div class="er-task">${L(level.task)}</div>
      ${level.tool ? `<div class="er-tool" id="er-tool"></div>` : ""}

      <div class="term er-answer">
        <div class="term-bar" aria-hidden="true"><i></i><i></i><i></i><span>frostbyte-firewall — ${t("layer").toLowerCase()} ${level.final ? "★" : index + 1}</span></div>
        <div class="term-output" id="er-feedback" role="log" aria-live="polite"></div>
        <form class="term-form" id="er-form" autocomplete="off">
          <label for="er-input"><span>agent@cru:~$</span><span class="visually-hidden">${t("answer")}</span></label>
          <input type="text" id="er-input" placeholder="${esc(level.placeholder || t("answer").toLowerCase())}" spellcheck="false" autocapitalize="off" ${solved ? "disabled" : ""} />
          <button type="submit" ${solved ? "disabled" : ""}>${t("submit")}</button>
        </form>
      </div>

      <section class="er-hints" aria-label="${t("hints")}">${solved ? "" : hintsHtml(level)}</section>
      <section class="er-debrief panel" id="er-debrief" ${solved ? "" : "hidden"}>${solved ? (level.final ? victoryHtml() : debriefHtml(level)) : ""}</section>`;

    if (solved) $("er-feedback").innerHTML = `<p class="t-ok">✔ ${t("solved")}</p>`;

    /* copy buttons for code examples in the lesson */
    el.querySelectorAll("pre[data-copy]").forEach((pre) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn-small btn-ghost er-copy";
      button.textContent = t("copy");
      button.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(pre.textContent);
          button.textContent = t("copied");
        } catch {
          const range = document.createRange();
          range.selectNodeContents(pre);
          getSelection().removeAllRanges();
          getSelection().addRange(range);
        }
        setTimeout(() => (button.textContent = t("copy")), 1500);
      });
      pre.before(button);
    });

    if (level.tool && ER.tools[level.tool.name]) {
      activeTool = ER.tools[level.tool.name];
      activeTool.render($("er-tool"), level);
    }

    drawMap();
    history.replaceState(null, "", `#${level.id}`);
  }

  function focusTitle() {
    const title = document.querySelector(".er-title");
    if (title) {
      title.focus({ preventScroll: true });
      title.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  async function submit(level, answer) {
    const feedback = $("er-feedback");
    const input = $("er-input");
    if (!answer.trim()) {
      feedback.innerHTML = `<p class="t-warn">${t("empty")}</p>`;
      return;
    }
    feedback.innerHTML = `<p class="t-info">&gt; ${esc(answer)}<br>${t("checking")}</p>`;
    const result = await ER.check(level, answer);
    if (!result) {
      feedback.innerHTML = `<p class="t-info">&gt; ${esc(answer)}</p><p class="t-err">✖ ${t("wrong")}</p>`;
      input.select();
      document.querySelector(".er-answer").classList.remove("is-shaking");
      void document.querySelector(".er-answer").offsetWidth;
      document.querySelector(".er-answer").classList.add("is-shaking");
      return;
    }
    state.keys[level.id] = result.key;
    fragments[level.id] = result.fragment;
    if (!state.started) state.started = Date.now();
    if (level.final) state.finished = Date.now();
    ER.store.save(state);
    drawCode();
    drawLevel(level.id);
    const debrief = $("er-debrief");
    debrief.classList.add("is-new");
    debrief.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ---------- events (one listener for the whole page) ---------- */
  document.addEventListener("click", (e) => {
    const map = e.target.closest("[data-level]");
    if (map && !map.disabled) {
      drawLevel(map.dataset.level);
      focusTitle();
      return;
    }
    const action = e.target.closest("[data-action]");
    if (!action) return;
    const level = LEVELS.find((l) => l.id === shown);
    if (action.dataset.action === "hint") {
      state.hints[level.id] = Math.min(level.hints.length, (state.hints[level.id] || 0) + 1);
      if (!state.started) state.started = Date.now();
      ER.store.save(state);
      document.querySelector(".er-hints").innerHTML = hintsHtml(level);
      const last = document.querySelector(".er-hint-list li:last-child");
      if (last) last.classList.add("is-new");
    } else if (action.dataset.action === "next") {
      drawLevel(LEVELS[LEVELS.indexOf(level) + 1].id);
      focusTitle();
    } else if (action.dataset.action === "print") {
      window.print();
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.matches("[data-action='cert-name']")) {
      document.querySelector("[data-cert-name]").textContent = e.target.value || L({ en: "Your name", nl: "Jouw naam" });
    }
  });

  document.addEventListener("submit", (e) => {
    if (e.target.id !== "er-form") return;
    e.preventDefault();
    const level = LEVELS.find((l) => l.id === shown);
    submit(level, $("er-input").value);
  });

  $("er-reset").addEventListener("click", () => {
    if (!confirm(t("resetConfirm"))) return;
    ER.store.clear();
    location.hash = "";
    location.reload();
  });

  /* ---------- start: restore saved progress, then show the right layer ---------- */
  async function start() {
    for (const level of LEVELS) {
      const key = state.keys[level.id];
      if (!key) continue;
      const ok = await ER.checkKey(level, key);
      if (ok) fragments[level.id] = ok.fragment;
      else delete state.keys[level.id];      // answers were changed since: forget this one
    }
    drawCode();
    const wanted = LEVELS.find((l) => `#${l.id}` === location.hash);
    drawLevel(wanted && isUnlocked(wanted) ? wanted.id : firstOpen().id);
    drawTimer();
    setInterval(drawTimer, 1000);
  }

  start();
})();
