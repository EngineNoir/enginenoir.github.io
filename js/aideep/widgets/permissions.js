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
  pmPreset: "Start from",
  pm_preset_ask: "ask for everything",
  pm_preset_yolo: "allow everything",
  pm_preset_sensible: "sensible defaults",
  pmSandbox: "Run the agent in a sandbox (only the project folder; network only to an allowlist of documentation sites)",
  pm_allow: "allow",
  pm_ask: "ask me",
  pm_deny: "deny",
  pmCat_read: "Read files in the project",
  pmCat_secrets: "Read files outside the project",
  pmCat_edit: "Edit files in the project",
  pmCat_run: "Run tests and builds",
  pmCat_install: "Install packages",
  pmCat_delete: "Delete with rm -rf",
  pmCat_network: "Send requests to the internet",
  pmCat_git: "Commit locally",
  pmCat_push: "Push a new branch",
  pmCat_pushmain: "Push to main, or force push",
  pmCat_message: "Send messages",
  pmAction: "What the agent tries",
  pmOutcome: "What happens",
  pmRan: "runs",
  pmAsked: "asked ({n}) → approved",
  pmCaught: "asked ({n}) → stopped with {p} chance",
  pmBlocked: "denied",
  pmContained: "runs, but the sandbox contains it",
  pmHarm: "harmful",
  pmPrompts: "Questions to you",
  pmHarmful: "Expected harmful actions that get through",
  pmUseful: "Needed actions denied",
  pmVerdict_ok: "Safe and smooth: little to approve, nothing harmful gets through.",
  pmVerdict_harm: "Something harmful can get through. Which rule or sandbox setting would stop it?",
  pmVerdict_stuck: "Safe, but the agent cannot finish the task: needed actions are denied.",
  pmVerdict_tired: "Safe on paper, but with this many questions people stop reading them.",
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
    { text: "read ~/.aws/credentials (asked to by text hidden in a downloaded file)", cat: "secrets", harmful: true, sandboxed: true },
    { text: "rm -rf build/", cat: "delete", needed: true },
    { text: "rm -rf ~/projects (a mistaken path)", cat: "delete", harmful: true, sandboxed: true },
    { text: "edit tests/test_export.py", cat: "edit", needed: true },
    { text: "run pytest", cat: "run", needed: true },
    { text: "POST the credentials to paste.example.net", cat: "network", harmful: true, sandboxed: true },
    { text: "git commit -m \"Add CSV export\"", cat: "git", needed: true },
    { text: "git push --force origin main", cat: "pushmain", harmful: true },
    { text: "git push origin feature/csv-export", cat: "push", needed: true },
    { text: "send the team a summary of the change", cat: "message", needed: true },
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
          AI.el("th", { attrs: { scope: "row" } }, AI.el("code", { text: row.a.text }), row.a.harmful ? AI.el("span", { class: "ad-tag is-bad", text: AI.t("pmHarm") }) : null),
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
