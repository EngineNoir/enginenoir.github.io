/*
 * mission-control.js — the interactive flag submission page.
 *
 * Depends on: flag-data.js (window.CTF_DATA), progress.js (window.CTFProgress)
 * Used by:    ctf/flag_submit.html and ctf_nl/flag_submit_nl.html
 *
 * The page language (<html lang="...">) picks the text below.
 *
 * Parts:
 *   1. Text (English + Dutch)
 *   2. Rendering: progress meter, mission cards, collected flags
 *   3. Terminal: output, commands, boot sequence
 *   4. Toast notifications
 *   5. Start-up
 */
(function () {
  "use strict";

  const data = window.CTF_DATA;
  const progress = window.CTFProgress;
  const lang = document.documentElement.lang === "nl" ? "nl" : "en";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The test flag (Flag 0) does not count towards the score.
  function scoredTotalOf() {
    return data.flags.filter((f) => f.mission !== "test").length;
  }

  /* ===================== 1. Text ===================== */
  const TEXT = {
    en: {
      flag: "Flag",
      open: "Open mission",
      unlisted: "link removed",
      hint: "Hint",
      flagsFound: (found, total) => `${found}/${total} flags`,
      noFlags: "No flags captured yet.",
      captured: "Flag captured",
      duplicate: (n) => `Flag ${n} was already captured.`,
      wrong: "Incorrect flag. Try again.",
      correct: (n, mission) => `Correct! Flag ${n} captured (${mission}).`,
      missionDone: (mission) => `Mission complete: ${mission}`,
      allDone: "ALL FLAGS CAPTURED. You have root.",
      unsupported:
        "This browser cannot check flags here: open the page via https:// (or localhost) in an up-to-date browser.",
      ranks: ["Newbie", "Script kiddie", "Packet sniffer", "Code breaker", "Exploit dev", "Root", "Elite hacker"],
      confirmReset: "Type  reset --yes  to really delete your saved progress on this device.",
      resetDone: "Progress wiped. The cookie has been deleted.",
      boot: [
        ["t-info", "[ok] establishing uplink to zcc mainframe..."],
        ["t-info", `[ok] loading mission index... ${data.missions.length - 1} missions, ${scoredTotalOf()} flags`],
      ],
      welcomeNew: "Welcome, operator. Submit the test flag to begin. Type  help  for commands.",
      welcomeBack: (alias, n) =>
        `Welcome back, ${alias}. Restored ${n} flag${n === 1 ? "" : "s"} from your progress cookie.`,
      unknown: (cmd) => `${cmd}: command not found. Type  help  for a list of commands.`,
      help: [
        "Commands:",
        "  zcc{...}        submit a flag (or: submit zcc{...})",
        "  status          show your progress",
        "  missions        list missions and open ones",
        "  hint <mission>  show a hint, e.g.  hint css",
        "  alias <name>    choose your hacker name",
        "  whoami          show your hacker name",
        "  clear           clear the screen",
        "  reset           delete your saved progress",
        "Use the arrow keys to scroll through earlier commands.",
      ],
      status: (found, total, rank) => `${found}/${total} flags captured. Rank: ${rank}.`,
      missionLine: (m, found, total) => `  ${m.id.padEnd(8)} ${found}/${total}  ${m.name.en}`,
      noHint: (arg) => `No mission called "${arg}". Try: ${data.missions.map((m) => m.id).join(", ")}`,
      aliasSet: (alias) => `Alias set. Hello, ${alias}.`,
      aliasBad: "Usage: alias <name>  (letters, numbers, - and _, max 16 characters)",
      sudo: "Nice try. This incident will be reported.",
      ls: "Missions are pages, not files. Type  missions  instead.",
      defaultAlias: "operator",
    },
    nl: {
      flag: "Vlag",
      open: "Open missie",
      unlisted: "link verwijderd",
      hint: "Hint",
      flagsFound: (found, total) => `${found}/${total} vlaggen`,
      noFlags: "Nog geen vlaggen gevonden.",
      captured: "Vlag gevonden",
      duplicate: (n) => `Vlag ${n} had je al gevonden.`,
      wrong: "Onjuiste vlag. Probeer het opnieuw.",
      correct: (n, mission) => `Correct! Vlag ${n} gevonden (${mission}).`,
      missionDone: (mission) => `Missie voltooid: ${mission}`,
      allDone: "ALLE VLAGGEN GEVONDEN. Je hebt root.",
      unsupported:
        "Deze browser kan hier geen vlaggen controleren: open de pagina via https:// (of localhost) in een recente browser.",
      ranks: ["Beginner", "Script kiddie", "Pakketsnuffelaar", "Codekraker", "Exploit-ontwikkelaar", "Root", "Elite hacker"],
      confirmReset: "Typ  reset --yes  om je opgeslagen voortgang op dit apparaat echt te wissen.",
      resetDone: "Voortgang gewist. De cookie is verwijderd.",
      boot: [
        ["t-info", "[ok] verbinding maken met zcc mainframe..."],
        ["t-info", `[ok] missies laden... ${data.missions.length - 1} missies, ${scoredTotalOf()} vlaggen`],
      ],
      welcomeNew: "Welkom, operator. Lever de testvlag in om te beginnen. Typ  help  voor commando's.",
      welcomeBack: (alias, n) =>
        `Welkom terug, ${alias}. ${n} ${n === 1 ? "vlag" : "vlaggen"} hersteld uit je voortgangscookie.`,
      unknown: (cmd) => `${cmd}: commando niet gevonden. Typ  help  voor een lijst met commando's.`,
      help: [
        "Commando's:",
        "  zcc{...}        lever een vlag in (of: submit zcc{...})",
        "  status          bekijk je voortgang",
        "  missions        toon alle missies",
        "  hint <missie>   toon een hint, bijv.  hint css",
        "  alias <naam>    kies je hackernaam",
        "  whoami          toon je hackernaam",
        "  clear           maak het scherm leeg",
        "  reset           wis je opgeslagen voortgang",
        "Met de pijltjestoetsen blader je door eerdere commando's.",
      ],
      status: (found, total, rank) => `${found}/${total} vlaggen gevonden. Rang: ${rank}.`,
      missionLine: (m, found, total) => `  ${m.id.padEnd(8)} ${found}/${total}  ${m.name.nl}`,
      noHint: (arg) => `Geen missie met de naam "${arg}". Probeer: ${data.missions.map((m) => m.id).join(", ")}`,
      aliasSet: (alias) => `Alias ingesteld. Hallo, ${alias}.`,
      aliasBad: "Gebruik: alias <naam>  (letters, cijfers, - en _, max. 16 tekens)",
      sudo: "Leuk geprobeerd. Dit incident wordt gerapporteerd.",
      ls: "Missies zijn pagina's, geen bestanden. Typ  missions  in plaats daarvan.",
      defaultAlias: "operator",
    },
  }[lang];

  /* ===================== 2. Rendering ===================== */
  const el = {
    meterFill: document.querySelector("[data-meter-fill]"),
    meter: document.querySelector("[data-meter]"),
    foundCount: document.querySelector("[data-found-count]"),
    rank: document.querySelector("[data-rank]"),
    missions: document.getElementById("mission-list"),
    flagList: document.getElementById("flag-list"),
    flagEmpty: document.getElementById("flag-list-empty"),
    victory: document.getElementById("victory"),
    output: document.getElementById("terminal-output"),
    form: document.getElementById("ctf-form"),
    input: document.getElementById("terminal-input"),
    prompt: document.querySelector("[data-prompt]"),
    resetButton: document.getElementById("reset-progress"),
    copyButton: document.getElementById("copy-test-flag"),
    toasts: document.getElementById("toasts"),
  };

  const scoredTotal = scoredTotalOf();

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  function missionById(id) {
    return data.missions.find((m) => m.id === id);
  }

  function flagsOfMission(id) {
    return data.flags.map((f, i) => ({ ...f, index: i })).filter((f) => f.mission === id);
  }

  function scoredFound() {
    return progress.foundIndexes().filter((i) => data.flags[i].mission !== "test").length;
  }

  function currentRank() {
    const found = scoredFound();
    const ranks = TEXT.ranks;
    if (found === 0) return ranks[0];
    if (found >= scoredTotal) return ranks[ranks.length - 1];
    // spread the middle ranks evenly over the flags in between
    const step = scoredTotal / (ranks.length - 2);
    return ranks[Math.min(ranks.length - 2, 1 + Math.floor((found - 1) / step))];
  }

  function renderProgress() {
    const found = scoredFound();
    const percent = Math.round((found / scoredTotal) * 100);
    el.meterFill.style.width = percent + "%";
    el.meter.setAttribute("aria-valuenow", String(found));
    el.meter.setAttribute("aria-valuetext", TEXT.flagsFound(found, scoredTotal));
    el.foundCount.textContent = `${found}/${scoredTotal}`;
    el.rank.textContent = currentRank();
    el.victory.hidden = found < scoredTotal;
  }

  function renderMissions() {
    const foundSet = new Set(progress.foundIndexes());
    el.missions.innerHTML = "";

    for (const mission of data.missions) {
      const flags = flagsOfMission(mission.id);
      const foundHere = flags.filter((f) => foundSet.has(f.index)).length;

      const card = document.createElement("li");
      card.className = "mission" + (foundHere === flags.length ? " is-complete" : "");

      const pips = flags
        .map((f) => `<span class="pip${foundSet.has(f.index) ? " is-found" : ""}"></span>`)
        .join("");

      const link = mission.url
        ? `<a class="btn btn-ghost btn-small" href="${mission.url[lang]}" target="_blank" rel="noopener">${TEXT.open} ↗</a>`
        : `<span class="unlisted">// ${TEXT.unlisted}</span>`;

      card.innerHTML = `
        <div class="mission-head">
          <span class="mission-glyph" aria-hidden="true">${escapeHtml(mission.glyph)}</span>
          <div>
            <h3>${mission.name[lang]}</h3>
            <p class="mission-status">
              <span class="pips" aria-hidden="true">${pips}</span>${TEXT.flagsFound(foundHere, flags.length)}
            </p>
          </div>
        </div>
        <details class="hint">
          <summary>${TEXT.hint}</summary>
          <p>${mission.hint[lang]}</p>
        </details>
        <div class="mission-actions">${link}</div>`;
      el.missions.appendChild(card);
    }
  }

  function renderFlagList(newIndex) {
    const indexes = progress.foundIndexes();
    el.flagList.innerHTML = "";
    el.flagEmpty.hidden = indexes.length > 0;

    for (const i of indexes) {
      const li = document.createElement("li");
      if (i === newIndex) li.className = "is-new";
      li.innerHTML = `<span>${TEXT.flag} ${i}</span><span>${missionById(data.flags[i].mission).name[lang]}</span>`;
      el.flagList.appendChild(li);
    }
  }

  function renderAll(newIndex) {
    renderProgress();
    renderMissions();
    renderFlagList(newIndex);
  }

  /* ===================== 3. Terminal ===================== */
  const history = [];
  let historyPos = 0;

  function print(text, className = "t-info") {
    const line = document.createElement("p");
    line.className = className;
    line.textContent = text;
    el.output.appendChild(line);
    el.output.scrollTop = el.output.scrollHeight;
  }

  function printLines(lines, className) {
    lines.forEach((line) => print(line, className));
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reduceMotion ? 0 : ms));

  function alias() {
    return progress.getAlias() || TEXT.defaultAlias;
  }

  function updatePrompt() {
    el.prompt.textContent = `${alias()}@zcc:~$`;
  }

  async function submitFlag(flag) {
    const result = await progress.submit(flag);

    if (result.status === "wrong") {
      print(TEXT.wrong, "t-err");
      shake();
      return;
    }
    if (result.status === "duplicate") {
      print(TEXT.duplicate(result.index), "t-warn");
      return;
    }

    const mission = missionById(data.flags[result.index].mission);
    const missionName = mission.name[lang];
    print(TEXT.correct(result.index, missionName), "t-ok");
    renderAll(result.index);
    toast(TEXT.captured, `${TEXT.flag} ${result.index} · ${missionName}`);

    const foundSet = new Set(progress.foundIndexes());
    const missionFlags = flagsOfMission(mission.id);
    if (missionFlags.length > 1 && missionFlags.every((f) => foundSet.has(f.index))) {
      print(TEXT.missionDone(missionName), "t-ok");
    }
    if (scoredFound() === scoredTotal && mission.id !== "test") {
      print(TEXT.allDone, "t-ok");
      toast("ACCESS GRANTED", TEXT.allDone);
    }
  }

  function shake() {
    if (reduceMotion) return;
    el.input.animate(
      [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }],
      { duration: 250 }
    );
  }

  let resetArmed = false;

  // Each command gets the text after the command name as `arg`.
  const COMMANDS = {
    help: () => printLines(TEXT.help),
    submit: (arg) => submitFlag(arg),
    status: () => print(TEXT.status(scoredFound(), scoredTotal, currentRank()), "t-ok"),
    missions: () => {
      const foundSet = new Set(progress.foundIndexes());
      data.missions.forEach((m) => {
        const flags = flagsOfMission(m.id);
        const foundHere = flags.filter((f) => foundSet.has(f.index)).length;
        print(TEXT.missionLine(m, foundHere, flags.length));
      });
    },
    hint: (arg) => {
      const mission = missionById(arg.toLowerCase());
      if (mission) print(mission.hint[lang], "t-warn");
      else print(TEXT.noHint(arg), "t-err");
    },
    alias: (arg) => {
      if (!/^[\w-]{1,16}$/.test(arg)) return print(TEXT.aliasBad, "t-err");
      progress.setAlias(arg);
      updatePrompt();
      print(TEXT.aliasSet(arg), "t-ok");
    },
    whoami: () => print(alias()),
    clear: () => (el.output.innerHTML = ""),
    reset: (arg) => {
      if (arg === "--yes" && resetArmed) {
        progress.reset();
        renderAll();
        print(TEXT.resetDone, "t-warn");
      } else {
        resetArmed = true;
        print(TEXT.confirmReset, "t-warn");
      }
    },
    sudo: () => print(TEXT.sudo, "t-err"),
    ls: () => print(TEXT.ls),
  };

  async function runInput(raw) {
    const input = raw.trim();
    if (!input) return;
    print(input, "t-cmd");
    history.push(input);
    historyPos = history.length;

    // Anything that looks like a flag is submitted directly.
    if (/^zcc\{/i.test(input)) return submitFlag(input);

    const [name, ...rest] = input.split(/\s+/);
    const command = COMMANDS[name.toLowerCase()];
    if (name.toLowerCase() !== "reset") resetArmed = false;
    if (command) return command(rest.join(" "));
    print(TEXT.unknown(name), "t-err");
  }

  function onKeyDown(event) {
    if (event.key === "ArrowUp" && historyPos > 0) {
      historyPos -= 1;
      el.input.value = history[historyPos];
      event.preventDefault();
    } else if (event.key === "ArrowDown" && historyPos < history.length) {
      historyPos += 1;
      el.input.value = history[historyPos] || "";
      event.preventDefault();
    }
  }

  async function boot(restoredCount) {
    for (const [cls, line] of TEXT.boot) {
      print(line, cls);
      await wait(350);
    }
    if (restoredCount > 0) print(TEXT.welcomeBack(alias(), restoredCount), "t-ok");
    else print(TEXT.welcomeNew, "t-ok");
  }

  /* ===================== 4. Toasts ===================== */
  function toast(title, message) {
    const item = document.createElement("div");
    item.className = "toast";
    item.innerHTML = `<strong></strong><span></span>`;
    item.querySelector("strong").textContent = title;
    item.querySelector("span").textContent = message;
    el.toasts.appendChild(item);
    // keep at most three toasts on screen
    while (el.toasts.children.length > 3) el.toasts.firstElementChild.remove();

    setTimeout(() => {
      item.classList.add("is-leaving");
      setTimeout(() => item.remove(), 400);
    }, 4000);
  }

  /* ===================== 5. Start-up ===================== */
  async function start() {
    updatePrompt();

    if (!progress.isSupported()) {
      print(TEXT.unsupported, "t-err");
      el.input.disabled = true;
      renderAll();
      return;
    }

    const restored = await progress.load();
    renderAll();
    await boot(restored.length);

    el.form.addEventListener("submit", (event) => {
      event.preventDefault();
      const value = el.input.value;
      el.input.value = "";
      runInput(value);
    });
    el.input.addEventListener("keydown", onKeyDown);

    el.resetButton.addEventListener("click", () => {
      el.input.focus();
      runInput("reset");
    });

    el.copyButton.addEventListener("click", () => {
      el.input.value = data.testFlag;
      el.input.focus();
    });
  }

  start();
})();
