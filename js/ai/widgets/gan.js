/*
 * widgets/gan.js: a generative adversarial network (GAN) [Goodfellow et al. 2014] in one dimension.
 *   The generator turns random noise z into a number:  x = a·z + b   (it learns a and b)
 *   The discriminator gives the chance that a number is real:  D(x) = sigmoid(c₂·x²/4 + c₁·x + c₀)
 * They train in turns: D learns to tell real from fake, G learns to fool D.
 * With only one discriminator step per generator step training is unstable: the generator can
 * "collapse" to almost one value (mode collapse) before it recovers. Training GANs is known to be
 * fiddly; that is part of the lesson.
 *
 *   AI.widgets.gan() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  ganPlotLabel: { en: "Histogram of real numbers and generated numbers, with the discriminator's curve", nl: "Histogram van echte en gemaakte getallen, met de curve van de discriminator" },
  ganReal: { en: "real data", nl: "echte data" },
  ganFake: { en: "generator", nl: "generator" },
  ganD: { en: "discriminator: chance it's real", nl: "discriminator: kans dat het echt is" },
  ganTarget: { en: "Real data: centre", nl: "Echte data: midden" },
  ganSpread: { en: "Real data: spread", nl: "Echte data: spreiding" },
  ganDSteps: { en: "Discriminator steps per generator step", nl: "Discriminatorstappen per generatorstap" },
  ganStats: { en: "Generator: centre {gm}, spread {gs}. Real: centre {rm}, spread {rs}. Round {n}.", nl: "Generator: midden {gm}, spreiding {gs}. Echt: midden {rm}, spreiding {rs}. Ronde {n}." },
  ganCollapse: { en: "Mode collapse: the generator makes almost the same number every time.", nl: "Mode collapse: de generator maakt bijna elke keer hetzelfde getal." },
  ganFooled: { en: "The discriminator can hardly tell them apart (its curve is close to 50% everywhere).", nl: "De discriminator ziet bijna geen verschil meer (zijn curve ligt overal dicht bij 50%)." },
});

AI.widgets.gan = function () {
  const W = 560;
  const H = 240;
  const MIN = -4;
  const MAX = 4;
  const state = { mu: 1.5, sd: 0.5, dSteps: 3, running: false, rounds: 0 };
  let g;
  let d;
  let rnd;
  const feat = (x) => [(x * x) / 4, x, 1];
  const D = (x) => {
    const f = feat(x);
    return 1 / (1 + Math.exp(-(d[0] * f[0] + d[1] * f[1] + d[2])));
  };
  function reset() {
    g = { a: 1, b: -1.5 };
    d = [0, 0, 0];
    rnd = AI.rng(7);
    state.rounds = 0;
  }
  reset();

  function round() {
    const B = 64;
    for (let s = 0; s < state.dSteps; s++) {
      const gd = [0, 0, 0];
      for (let i = 0; i < B; i++) {
        const real = state.mu + state.sd * rnd.normal();
        const fake = g.a * rnd.normal() + g.b;
        for (const [x, label] of [[real, 1], [fake, 0]]) {
          const e = D(x) - label;
          feat(x).forEach((f, k) => (gd[k] += e * f));
        }
      }
      for (let k = 0; k < 3; k++) d[k] -= (0.5 * gd[k]) / B;
    }
    let ga = 0;
    let gb = 0;
    for (let i = 0; i < B; i++) {
      const z = rnd.normal();
      const x = g.a * z + g.b;
      // The generator wants D(x) to go up: follow the slope of log D(x) through x to a and b.
      const dx = -(1 - D(x)) * ((2 * d[0] * x) / 4 + d[1]);
      ga += dx * z;
      gb += dx;
    }
    g.a -= (0.05 * ga) / B;
    g.b -= (0.05 * gb) / B;
    state.rounds += 1;
  }

  const canvas = AI.canvas(W, H, AI.t("ganPlotLabel"));
  const status = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "off" } });
  const play = AI.button(AI.t("train"), () => {
    state.running = !state.running;
    play.textContent = state.running ? AI.t("pause") : AI.t("train");
    play.setAttribute("aria-pressed", String(state.running));
  }, "ai-play");

  function histogram(sample) {
    const bins = new Array(40).fill(0);
    for (const x of sample) {
      const i = Math.floor(((x - MIN) / (MAX - MIN)) * bins.length);
      if (i >= 0 && i < bins.length) bins[i] += 1;
    }
    return bins.map((b) => b / sample.length);
  }

  function draw() {
    const { ctx } = canvas;
    ctx.clearRect(0, 0, W, H);
    const left = 10;
    const bottom = H - 24;
    const X = (x) => left + ((x - MIN) / (MAX - MIN)) * (W - 20);
    const view = AI.rng(99);
    const real = histogram(Array.from({ length: 2000 }, () => state.mu + state.sd * view.normal()));
    const fake = histogram(Array.from({ length: 2000 }, () => g.a * view.normal() + g.b));
    const top = Math.max(0.12, ...real, ...fake);
    const bw = (W - 20) / 40;
    const bars = (bins, color, offset) => {
      ctx.fillStyle = color;
      bins.forEach((v, i) => {
        if (!v) return;
        const h = (v / top) * (bottom - 20);
        ctx.fillRect(left + i * bw + offset, bottom - h, bw / 2 - 1, h);
      });
    };
    bars(real, AI.color.get("--ai-c1"), 0);
    bars(fake, AI.color.get("--ai-c0"), bw / 2);
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.beginPath();
    ctx.moveTo(left, bottom + 0.5);
    ctx.lineTo(W - 10, bottom + 0.5);
    ctx.stroke();
    // 50% line and the discriminator curve
    const Yd = (p) => bottom - p * (bottom - 20);
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(left, Yd(0.5));
    ctx.lineTo(W - 10, Yd(0.5));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = AI.color.get("--text");
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const x = MIN + (i / 160) * (MAX - MIN);
      i ? ctx.lineTo(X(x), Yd(D(x))) : ctx.moveTo(X(x), Yd(D(x)));
    }
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = AI.color.get("--text-dim");
    ctx.font = "11px system-ui, sans-serif";
    for (let v = MIN; v <= MAX; v += 2) ctx.fillText(String(v), X(v) - 4, H - 8);
    ctx.fillText("50%", W - 34, Yd(0.5) - 4);

    const gs = Math.abs(g.a);
    let flat = 0;
    for (let x = MIN; x <= MAX; x += 0.5) flat = Math.max(flat, Math.abs(D(x) - 0.5));
    AI.fill(
      status,
      AI.t("ganStats", { gm: AI.format(g.b, 2), gs: AI.format(gs, 2), rm: AI.format(state.mu, 2), rs: AI.format(state.sd, 2), n: state.rounds }),
      gs < 0.12 && state.rounds > 20 ? AI.el("strong", { text: " " + AI.t("ganCollapse") }) : null,
      flat < 0.08 && state.rounds > 50 ? AI.el("strong", { text: " " + AI.t("ganFooled") }) : null
    );
  }

  const legend = AI.el(
    "p",
    { class: "ai-legend-line" },
    AI.el("span", { class: "ai-key is-c1" }),
    AI.t("ganReal"),
    AI.el("span", { class: "ai-key is-c0" }),
    AI.t("ganFake"),
    AI.el("span", { class: "ai-key is-line" }),
    AI.t("ganD")
  );
  const root = AI.el(
    "div",
    { class: "ai-stack" },
    AI.el("div", { class: "ai-actions" }, play, AI.button(AI.t("step"), () => (round(), draw()), "btn-outline"), AI.button(AI.t("reset"), () => (reset(), draw()), "btn-outline")),
    canvas.node,
    legend,
    status,
    AI.el(
      "div",
      { class: "ai-controls ai-controls-row" },
      AI.slider({ label: AI.t("ganTarget"), min: -2, max: 2.5, step: 0.25, value: state.mu, format: (v) => AI.format(v, 2), onInput: (v) => ((state.mu = v), draw()) }),
      AI.slider({ label: AI.t("ganSpread"), min: 0.2, max: 1.2, step: 0.1, value: state.sd, format: (v) => AI.format(v, 1), onInput: (v) => ((state.sd = v), draw()) }),
      AI.select({ label: AI.t("ganDSteps"), value: state.dSteps, options: [[1, "1"], [3, "3"], [5, "5"]], onChange: (v) => (state.dSteps = Number(v)) })
    )
  );
  AI.loop(root, () => {
    if (!state.running) return;
    for (let i = 0; i < 4; i++) round();
    draw();
  });
  draw();
  root.test = { round, gen: () => g };
  return root;
};
