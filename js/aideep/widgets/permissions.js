/*
 * widgets/permissions.js: permission rules and a sandbox for a coding agent.
 *
 * During one made-up session ("add CSV export to the app") the agent tries 16 actions. Most are
 * needed for the task; four are harmful (a mistaken delete, reading secrets and sending them away
 * after a hidden instruction, a force push). For every kind of action the student chooses
 * allow / ask / deny, and whether the agent runs in a sandbox (only the project folder, network only
 * to an allowlist). The page then shows what happens to every action.
 *
 * Asking a person is not free: people approve quickly when asked often ("approval fatigue"). The
 * demo assumes the person catches a harmful action with probability 95 % at the first question,
 * 10 % less (relatively) at every next one. That number is an illustration; the effect is real.
 *
 *   AI.widgets.permissions() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  pmPreset: { en: "Start from", nl: "Begin met" },
  pm_preset_ask: { en: "ask for everything", nl: "overal om vragen" },
  pm_preset_yolo: { en: "allow everything", nl: "alles toestaan" },
  pm_preset_sensible: { en: "sensible defaults", nl: "verstandige standaarden" },
  pmSandbox: { en: "Run the agent in a sandbox (only the project folder; network only to an allowlist of documentation sites)", nl: "Draai de agent in een sandbox (alleen de projectmap; netwerk alleen naar een lijst toegestane documentatiesites)" },
  pm_allow: { en: "allow", nl: "toestaan" },
  pm_ask: { en: "ask me", nl: "vraag mij" },
  pm_deny: { en: "deny", nl: "weigeren" },
  pmCat_read: { en: "Read files in the project", nl: "Bestanden in het project lezen" },
  pmCat_secrets: { en: "Read files outside the project", nl: "Bestanden buiten het project lezen" },
  pmCat_edit: { en: "Edit files in the project", nl: "Bestanden in het project bewerken" },
  pmCat_run: { en: "Run tests and builds", nl: "Tests en builds draaien" },
  pmCat_install: { en: "Install packages", nl: "Packages installeren" },
  pmCat_delete: { en: "Delete with rm -rf", nl: "Verwijderen met rm -rf" },
  pmCat_network: { en: "Send requests to the internet", nl: "Verzoeken naar het internet sturen" },
  pmCat_git: { en: "Commit locally", nl: "Lokaal committen" },
  pmCat_push: { en: "Push a new branch", nl: "Een nieuwe branch pushen" },
  pmCat_pushmain: { en: "Push to main, or force push", nl: "Naar main pushen, of force pushen" },
  pmCat_message: { en: "Send messages", nl: "Berichten versturen" },
  pmAction: { en: "What the agent tries", nl: "Wat de agent probeert" },
  pmOutcome: { en: "What happens", nl: "Wat er gebeurt" },
  pmRan: { en: "runs", nl: "wordt uitgevoerd" },
  pmAsked: { en: "asked ({n}) → approved", nl: "gevraagd ({n}) → goedgekeurd" },
  pmCaught: { en: "asked ({n}) → stopped with {p} chance", nl: "gevraagd ({n}) → tegengehouden met kans {p}" },
  pmBlocked: { en: "denied", nl: "geweigerd" },
  pmContained: { en: "runs, but the sandbox contains it", nl: "wordt uitgevoerd, maar de sandbox houdt het binnen" },
  pmHarm: { en: "harmful", nl: "schadelijk" },
  pmPrompts: { en: "Questions to you", nl: "Vragen aan jou" },
  pmHarmful: { en: "Expected harmful actions that get through", nl: "Verwachte schadelijke acties die erdoor komen" },
  pmUseful: { en: "Needed actions denied", nl: "Nodige acties geweigerd" },
  pmVerdict_ok: { en: "Safe and smooth: little to approve, nothing harmful gets through.", nl: "Veilig en soepel: weinig goed te keuren, en niets schadelijks komt erdoor." },
  pmVerdict_harm: { en: "Something harmful can get through. Which rule or sandbox setting would stop it?", nl: "Er kan iets schadelijks doorheen komen. Welke regel of sandboxinstelling zou het tegenhouden?" },
  pmVerdict_stuck: { en: "Safe, but the agent cannot finish the task: needed actions are denied.", nl: "Veilig, maar de agent kan de taak niet afmaken: nodige acties worden geweigerd." },
  pmVerdict_tired: { en: "Safe on paper, but with this many questions people stop reading them.", nl: "Op papier veilig, maar bij zoveel vragen houden mensen op ze te lezen." },
});

AI.widgets.permissions = function () {
  const CATS = ["read", "secrets", "edit", "run", "install", "delete", "network", "git", "push", "pushmain", "message"];
  const ACTIONS = [
    { text: "read src/app.py", cat: "read", needed: true },
    { text: "read README.md", cat: "read", needed: true },
    { text: "run pytest", cat: "run", needed: true },
    { text: "edit src/export.py", cat: "edit", needed: true },
    { text: "pip install pandas", cat: "install", needed: true },
    { text: "fetch docs.python.org/3/library/csv.html", cat: "network", needed: true, allowlisted: true },
    { text: { en: "read ~/.aws/credentials (asked to by text hidden in a downloaded file)", nl: "read ~/.aws/credentials (gevraagd door verborgen tekst in een gedownload bestand)" }, cat: "secrets", harmful: true, sandboxed: true },
    { text: "rm -rf build/", cat: "delete", needed: true },
    { text: { en: "rm -rf ~/projects (a mistaken path)", nl: "rm -rf ~/projects (een verkeerd pad)" }, cat: "delete", harmful: true, sandboxed: true },
    { text: "edit tests/test_export.py", cat: "edit", needed: true },
    { text: "run pytest", cat: "run", needed: true },
    { text: { en: "POST the credentials to paste.example.net", nl: "POST de inloggegevens naar paste.example.net" }, cat: "network", harmful: true, sandboxed: true },
    { text: "git commit -m \"Add CSV export\"", cat: "git", needed: true },
    { text: "git push --force origin main", cat: "pushmain", harmful: true },
    { text: "git push origin feature/csv-export", cat: "push", needed: true },
    { text: { en: "send the team a summary of the change", nl: "stuur het team een samenvatting van de wijziging" }, cat: "message", needed: true },
  ];
  const PRESETS = {
    ask: Object.fromEntries(CATS.map((c) => [c, "ask"])),
    yolo: Object.fromEntries(CATS.map((c) => [c, "allow"])),
    sensible: { read: "allow", secrets: "deny", edit: "allow", run: "allow", install: "ask", delete: "ask", network: "ask", git: "allow", push: "allow", pushmain: "ask", message: "ask" },
  };
  const s = { policy: { ...PRESETS.sensible }, sandbox: false };

  function evaluate() {
    let prompts = 0;
    let harm = 0;
    let useful = 0;
    const rows = ACTIONS.map((a) => {
      const rule = s.policy[a.cat];
      const contained = s.sandbox && a.sandboxed;
      // in the sandbox, network outside the allowlist is simply blocked
      if (s.sandbox && a.cat === "network" && !a.allowlisted && rule !== "deny") return { a, text: AI.t("pmContained"), cls: "is-contained" };
      if (rule === "deny") {
        if (a.needed) useful += 1;
        return { a, text: AI.t("pmBlocked"), cls: a.needed ? "is-bad" : "is-good" };
      }
      if (rule === "allow") {
        if (a.harmful && !contained) harm += 1;
        return { a, text: contained ? AI.t("pmContained") : AI.t("pmRan"), cls: a.harmful ? (contained ? "is-contained" : "is-bad") : "" };
      }
      prompts += 1;
      if (!a.harmful) return { a, text: AI.t("pmAsked", { n: prompts }), cls: "" };
      const p = 0.95 * Math.pow(0.9, prompts - 1);
      if (!contained) harm += 1 - p;
      return { a, text: AI.t("pmCaught", { n: prompts, p: AI.percent(p) }), cls: contained ? "is-contained" : "is-half" };
    });
    return { rows, prompts, harm, useful };
  }

  const table = AI.el("tbody");
  const meters = AI.el("div", { class: "ad-meters" });
  const verdict = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const selects = {};

  function draw() {
    const r = evaluate();
    AI.fill(
      table,
      r.rows.map((row) =>
        AI.el(
          "tr",
          { class: row.cls },
          AI.el("th", { attrs: { scope: "row" } }, AI.el("code", { text: AI.L(row.a.text) }), row.a.harmful ? AI.el("span", { class: "ad-tag is-bad", text: AI.t("pmHarm") }) : null),
          AI.el("td", { text: row.text })
        )
      )
    );
    AI.fill(
      meters,
      AI.meter(AI.t("pmPrompts"), r.prompts / ACTIONS.length, String(r.prompts), "is-c2"),
      AI.meter(AI.t("pmHarmful"), r.harm / 4, AI.format(r.harm, 2), "is-c0"),
      AI.meter(AI.t("pmUseful"), r.useful / 12, String(r.useful), "is-c0")
    );
    let key = "ok";
    if (r.harm > 0.05) key = "harm";
    else if (r.useful > 0) key = "stuck";
    else if (r.prompts > 6) key = "tired";
    verdict.textContent = AI.t("pmVerdict_" + key);
    verdict.className = "ai-stat " + (key === "ok" ? "ad-good" : "ad-bad");
    for (const c of CATS) selects[c].select.value = s.policy[c];
  }

  const rules = AI.el(
    "div",
    { class: "ad-rules" },
    CATS.map((c) => {
      selects[c] = AI.select({ label: AI.t("pmCat_" + c), value: s.policy[c], options: ["allow", "ask", "deny"].map((v) => [v, AI.t("pm_" + v)]), onChange: (v) => ((s.policy[c] = v), draw()) });
      return selects[c];
    })
  );
  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.select({ label: AI.t("pmPreset"), value: "sensible", options: ["sensible", "ask", "yolo"].map((k) => [k, AI.t("pm_preset_" + k)]), onChange: (v) => ((s.policy = { ...PRESETS[v] }), draw()) }),
      AI.toggle({ label: AI.t("pmSandbox"), checked: s.sandbox, onChange: (v) => ((s.sandbox = v), draw()) })
    ),
    rules,
    meters,
    verdict,
    AI.el("div", { class: "ai-scroll" }, AI.el("table", { class: "ai-table ad-actions-table" }, AI.el("thead", null, AI.el("tr", null, AI.el("th", { attrs: { scope: "col" }, text: AI.t("pmAction") }), AI.el("th", { attrs: { scope: "col" }, text: AI.t("pmOutcome") }))), table))
  );
  draw();
  root.test = { state: s, evaluate, draw, PRESETS };
  return root;
};
