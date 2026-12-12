/*
 * widgets/compound.js: why long tasks are hard for agents. If every step of a task goes right with
 * probability p, a task of n independent steps goes right with probability pⁿ. Checking your work
 * helps: a wrong step that is noticed (probability v) is done again, up to r times.
 *
 *   one step goes right:  q = p · (1 + f + f² + … + fʳ)   with f = (1 − p) · v
 *   the whole task:       qⁿ
 *
 * The chart shows both curves against the number of steps; the rows below are 24 simulated runs.
 * Real steps are not independent (one mistake makes the next more likely, a good plan makes them
 * less likely), so read this as the simplest model, not as a prediction.
 *
 *   AI.widgets.compound() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  cpLabel: { en: "Chance that a whole task succeeds, against the number of steps", nl: "Kans dat een hele taak slaagt, tegen het aantal stappen" },
  cpP: { en: "Each step goes right", nl: "Elke stap gaat goed" },
  cpN: { en: "Steps in the task", nl: "Stappen in de taak" },
  cpV: { en: "A wrong step is noticed", nl: "Een foute stap wordt opgemerkt" },
  cpR: { en: "Tries to fix a noticed mistake", nl: "Probeert een opgemerkte fout te herstellen" },
  cpSteps: { en: "steps in the task", nl: "stappen in de taak" },
  cpChance: { en: "task succeeds", nl: "taak slaagt" },
  cpPlain: { en: "no checking", nl: "zonder controle" },
  cpChecked: { en: "with checking", nl: "met controle" },
  cpTask: { en: "This task ({n} steps)", nl: "Deze taak ({n} stappen)" },
  cpPlainShort: { en: "Without checking", nl: "Zonder controle" },
  cpCheckedShort: { en: "With checking", nl: "Met controle" },
  cpHalf: { en: "Half of all tasks fail from about {n} steps", nl: "De helft van alle taken mislukt vanaf ongeveer {n} stappen" },
  cpRuns: { en: "24 simulated runs of this task: green = right, yellow = a mistake that was noticed and fixed, orange = the mistake that ended the run.", nl: "24 gesimuleerde runs van deze taak: groen = goed, geel = een fout die werd opgemerkt en hersteld, oranje = de fout die de run beëindigde." },
  cpRerun: { en: "Simulate again", nl: "Opnieuw simuleren" },
  cpRunsResult: { en: "{ok} of 24 runs succeeded.", nl: "{ok} van de 24 runs slaagden." },
});

AI.widgets.compound = function () {
  const s = { p: 0.95, n: 20, v: 0, r: 1 };
  let seed = 1;
  const canvas = AI.canvas(560, 300, AI.t("cpLabel"));
  const stats = AI.el("div", { class: "ad-meters" });
  const half = AI.el("p", { class: "ai-stat" });
  const grid = AI.el("div", { class: "ad-runs", attrs: { "aria-hidden": "true" } });
  const result = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  const stepOk = () => {
    const f = (1 - s.p) * s.v;
    let sum = 0;
    for (let k = 0; k <= s.r; k++) sum += Math.pow(f, k);
    return s.p * sum;
  };

  function simulate() {
    const rnd = AI.rng(seed);
    const rows = [];
    let ok = 0;
    for (let run = 0; run < 24; run++) {
      const row = [];
      let alive = true;
      for (let i = 0; i < s.n && alive; i++) {
        let state = "ok";
        let tries = 0;
        for (;;) {
          if (rnd() < s.p) break; // the step went right (perhaps after a fix)
          if (tries < s.r && rnd() < s.v) {
            tries += 1;
            state = "fixed";
            continue;
          }
          state = "fail";
          alive = false;
          break;
        }
        row.push(state);
      }
      if (alive) ok += 1;
      rows.push(row);
    }
    AI.fill(
      grid,
      rows.map((row) =>
        AI.el(
          "div",
          { class: "ad-run" },
          row.map((st) => AI.el("span", { class: "ad-cell is-" + st }))
        )
      )
    );
    result.textContent = AI.t("cpRunsResult", { ok });
  }

  function draw() {
    const q = stepOk();
    const plain = [];
    const checked = [];
    for (let n = 1; n <= 100; n++) {
      plain.push([n, Math.pow(s.p, n)]);
      checked.push([n, Math.pow(q, n)]);
    }
    const series = [{ points: plain, color: AI.color.get("--ai-c0"), label: AI.t("cpPlain"), dash: [6, 4] }];
    if (s.v > 0 && s.r > 0) series.push({ points: checked, color: AI.color.get("--ai-c1"), label: AI.t("cpChecked"), labelDy: 14 });
    AI.chart(canvas, {
      x: { min: 1, max: 100, label: AI.t("cpSteps"), ticks: [1, 20, 40, 60, 80, 100] },
      y: { min: 0, max: 1, label: AI.t("cpChance"), format: (v) => Math.round(v * 100) + "%" },
      series,
      vlines: [{ x: s.n, label: AI.t("cpTask", { n: s.n }) }],
    });
    AI.fill(
      stats,
      AI.meter(AI.t("cpPlainShort"), Math.pow(s.p, s.n), AI.percent(Math.pow(s.p, s.n), 1), "is-c0"),
      AI.meter(AI.t("cpCheckedShort"), Math.pow(q, s.n), AI.percent(Math.pow(q, s.n), 1), "is-c1")
    );
    const n50 = Math.log(0.5) / Math.log(q);
    half.textContent = AI.t("cpHalf", { n: Number.isFinite(n50) && n50 < 1e6 ? Math.max(1, Math.round(n50)) : "∞" });
    simulate();
  }

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node, stats, half),
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("cpP"), min: 0.8, max: 0.999, step: 0.001, value: s.p, format: (v) => AI.percent(v, 1), onInput: (v) => ((s.p = v), draw()) }),
      AI.slider({ label: AI.t("cpN"), min: 1, max: 100, value: s.n, onInput: (v) => ((s.n = v), draw()) }),
      AI.slider({ label: AI.t("cpV"), min: 0, max: 1, step: 0.05, value: s.v, format: (v) => AI.percent(v), onInput: (v) => ((s.v = v), draw()) }),
      AI.slider({ label: AI.t("cpR"), min: 0, max: 3, value: s.r, onInput: (v) => ((s.r = v), draw()) }),
      AI.el("div", { class: "ai-actions" }, AI.button(AI.t("cpRerun"), () => ((seed += 1), simulate()), "btn-outline"))
    ),
    AI.el("div", null, AI.el("p", { class: "ai-muted ai-small", text: AI.t("cpRuns") }), grid, result)
  );
  draw();
  root.test = { stepOk, state: s, draw };
  return root;
};
