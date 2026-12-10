/*
 * widgets/gradient.js: gradient descent on one weight. A ball rolls down a loss curve.
 * Shows why the learning rate matters (too small: slow; too big: it overshoots or flies off)
 * and that it can get stuck in a dip that is not the lowest point (a local minimum).
 *
 *   AI.widgets.gradient() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  gdPlotLabel: { en: "A loss curve with a ball that rolls down step by step", nl: "Een verliescurve met een bal die stap voor stap naar beneden rolt" },
  gdStart: { en: "Start weight", nl: "Startgewicht" },
  gdRate: { en: "Learning rate", nl: "Leersnelheid" },
  gdStep: { en: "One step", nl: "Eén stap" },
  gdRun: { en: "20 steps", nl: "20 stappen" },
  gdReset: { en: "Back to start", nl: "Terug naar start" },
  gdWeight: { en: "weight w", nl: "gewicht w" },
  gdLoss: { en: "loss", nl: "verlies" },
  gdStatus: { en: "Step {n}: w = {w}, loss = {loss}, slope = {slope}.", nl: "Stap {n}: w = {w}, verlies = {loss}, helling = {slope}." },
  gdRule: { en: "new w = w − learning rate × slope", nl: "nieuwe w = w − leersnelheid × helling" },
  gdFlew: { en: "The steps are too big: the ball flies off the curve. Lower the learning rate.", nl: "De stappen zijn te groot: de bal vliegt van de curve af. Verlaag de leersnelheid." },
  gdLocal: { en: "Stuck in a dip, but not the lowest one: a local minimum.", nl: "Vast in een kuil, maar niet de laagste: een lokaal minimum." },
  gdGlobal: { en: "Found the lowest point.", nl: "Het laagste punt gevonden." },
});

AI.widgets.gradient = function () {
  const W = 560;
  const H = 260;
  const f = (w) => 0.08 * w ** 4 - 0.55 * w ** 2 + 0.25 * w + 1.3;
  const df = (w) => 0.32 * w ** 3 - 1.1 * w + 0.25;
  const state = { start: 2.6, rate: 0.1, w: 2.6, path: [2.6] };
  const canvas = AI.canvas(W, H, AI.t("gdPlotLabel"));
  const status = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const X = (w) => ((w + 3.2) / 6.4) * (W - 40) + 30;
  const Y = (v) => H - 24 - (v / 3) * (H - 40);

  function step(times) {
    for (let i = 0; i < times; i++) {
      if (!Number.isFinite(state.w) || Math.abs(state.w) > 6) break;
      state.w = state.w - state.rate * df(state.w);
      state.path.push(state.w);
    }
    draw();
  }
  function reset() {
    state.w = state.start;
    state.path = [state.start];
    draw();
  }

  function draw() {
    const { ctx } = canvas;
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.moveTo(30, H - 24 + 0.5);
    ctx.lineTo(W - 10, H - 24 + 0.5);
    ctx.stroke();
    ctx.fillStyle = AI.color.get("--text-dim");
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillText(AI.t("gdWeight"), W - 60, H - 8);
    ctx.fillText(AI.t("gdLoss"), 2, 12);
    ctx.strokeStyle = AI.color.get("--ai-line");
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const w = -3.2 + (i / 200) * 6.4;
      i ? ctx.lineTo(X(w), Y(f(w))) : ctx.moveTo(X(w), Y(f(w)));
    }
    ctx.stroke();
    // The path of the ball: every step is one jump.
    ctx.strokeStyle = AI.color.get("--accent");
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 1;
    ctx.beginPath();
    state.path.forEach((w, i) => {
      if (Math.abs(w) > 3.2) return;
      i ? ctx.lineTo(X(w), Y(f(w))) : ctx.moveTo(X(w), Y(f(w)));
    });
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (const w of state.path.slice(0, -1)) {
      if (Math.abs(w) > 3.2) continue;
      ctx.fillStyle = "rgba(227,193,73,0.45)";
      ctx.beginPath();
      ctx.arc(X(w), Y(f(w)), 3, 0, Math.PI * 2);
      ctx.fill();
    }
    const w = state.w;
    const flew = !Number.isFinite(w) || Math.abs(w) > 3.2;
    if (!flew) {
      // The slope at the ball: the direction the next step goes against.
      const s = df(w);
      ctx.strokeStyle = AI.color.get("--text-dim");
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(X(w - 0.5), Y(f(w) - 0.5 * s));
      ctx.lineTo(X(w + 0.5), Y(f(w) + 0.5 * s));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = AI.color.get("--accent");
      ctx.beginPath();
      ctx.arc(X(w), Y(f(w)), 7, 0, Math.PI * 2);
      ctx.fill();
    }
    const n = state.path.length - 1;
    let note = "";
    if (flew) note = AI.t("gdFlew");
    else if (n > 3 && Math.abs(df(w)) < 0.01) note = w > 0 ? AI.t("gdLocal") : AI.t("gdGlobal");
    AI.fill(
      status,
      flew ? "" : AI.t("gdStatus", { n, w: AI.format(w, 2), loss: AI.format(f(w), 3), slope: AI.format(df(w), 3) }),
      note ? AI.el("strong", { text: " " + note }) : null
    );
  }

  const controls = AI.el(
    "div",
    { class: "ai-controls ai-controls-row" },
    AI.slider({ label: AI.t("gdStart"), min: -3, max: 3, step: 0.1, value: state.start, format: (v) => AI.format(v, 1), onInput: (v) => ((state.start = v), reset()) }),
    AI.select({
      label: AI.t("gdRate"),
      value: state.rate,
      options: [0.01, 0.05, 0.1, 0.3, 0.6, 1.2, 1.8].map((r) => [r, AI.format(r, 2)]),
      onChange: (v) => ((state.rate = Number(v)), reset()),
    }),
    AI.el("div", { class: "ai-actions" }, AI.button(AI.t("gdStep"), () => step(1)), AI.button(AI.t("gdRun"), () => step(20), "btn-outline"), AI.button(AI.t("gdReset"), reset, "btn-outline"))
  );
  draw();
  return AI.el("div", { class: "ai-stack" }, canvas.node, AI.el("p", { class: "ai-formula" }, AI.el("code", { text: AI.t("gdRule") })), status, controls);
};
