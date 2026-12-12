/*
 * widgets/bradleyterry.js: learning a reward model from human comparisons.
 *
 * 120 possible answers, each with a helpfulness h and a length ℓ (standardised; longer answers are
 * a bit more helpful on average, correlation 0.3). Raters see two answers and pick one. They like
 * helpful answers, but also, a little, long ones: their hidden utility is u = h + b·ℓ, and they
 * choose A over B with probability σ(u_A − u_B). That is the Bradley–Terry model (1952), the model
 * behind the reward models of RLHF (Christiano et al. 2017; Ouyang et al. 2022).
 *
 * The reward model r = w_h·h + w_ℓ·ℓ is fitted to the comparisons by maximum likelihood (gradient
 * descent on the logistic loss). It learns what the raters did, not what we wanted: with a length
 * bias, it rewards length. The scatter plot colours every answer by its learned reward.
 *
 *   AI.widgets.bradleyterry() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  btLabel: { en: "Answers by length (across) and helpfulness (up), coloured by the learned reward", nl: "Antwoorden naar lengte (horizontaal) en behulpzaamheid (verticaal), gekleurd naar de geleerde beloning" },
  btBias: { en: "How much raters like long answers (b)", nl: "Hoeveel beoordelaars van lange antwoorden houden (b)" },
  btPairs: { en: "Comparisons collected", nl: "Verzamelde vergelijkingen" },
  btLength: { en: "length →", nl: "lengte →" },
  btHelp: { en: "helpfulness →", nl: "behulpzaamheid →" },
  btWeights: { en: "What the reward model learned", nl: "Wat het beloningsmodel leerde" },
  btWh: { en: "weight on helpfulness", nl: "gewicht op behulpzaamheid" },
  btWl: { en: "weight on length", nl: "gewicht op lengte" },
  btTop: { en: "The reward model's favourite answer has helpfulness {h} and length {l}. The most helpful answer has helpfulness {hb} and length {lb}.", nl: "Het favoriete antwoord van het beloningsmodel heeft behulpzaamheid {h} en lengte {l}. Het behulpzaamste antwoord heeft behulpzaamheid {hb} en lengte {lb}." },
  btAgree: { en: "On {n} held-out comparisons, the reward model agrees with the raters {r} of the time.", nl: "Op {n} achtergehouden vergelijkingen is het beloningsmodel het in {r} van de gevallen eens met de beoordelaars." },
});

AI.widgets.bradleyterry = function () {
  const s = { bias: 0.8, pairs: 400, w: null, agree: null };
  const sigmoid = (z) => 1 / (1 + Math.exp(-z));
  const pool = (() => {
    const rnd = AI.rng(21);
    return Array.from({ length: 120 }, () => {
      const h = rnd.normal();
      const l = 0.3 * h + Math.sqrt(1 - 0.09) * rnd.normal();
      return { h, l };
    });
  })();

  function comparisons(n, seed) {
    const rnd = AI.rng(seed);
    const out = [];
    for (let k = 0; k < n; k++) {
      const a = pool[rnd.int(pool.length)];
      let b = pool[rnd.int(pool.length)];
      while (b === a) b = pool[rnd.int(pool.length)];
      const u = a.h - b.h + s.bias * (a.l - b.l);
      out.push({ dh: a.h - b.h, dl: a.l - b.l, aWins: rnd() < sigmoid(u) });
    }
    return out;
  }

  function fit() {
    const data = comparisons(s.pairs, 100 + s.pairs);
    let wh = 0;
    let wl = 0;
    for (let it = 0; it < 400; it++) {
      let gh = 0;
      let gl = 0;
      for (const c of data) {
        const p = sigmoid(wh * c.dh + wl * c.dl);
        const err = (c.aWins ? 1 : 0) - p;
        gh += err * c.dh;
        gl += err * c.dl;
      }
      wh += (0.5 * gh) / data.length;
      wl += (0.5 * gl) / data.length;
    }
    const test = comparisons(500, 7);
    const agree = test.filter((c) => wh * c.dh + wl * c.dl > 0 === c.aWins).length / test.length;
    s.w = [wh, wl];
    s.agree = agree;
  }

  const canvas = AI.canvas(420, 320, AI.t("btLabel"));
  const meters = AI.el("div", { class: "ad-meters" });
  const top = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const agree = AI.el("p", { class: "ai-small ai-muted" });

  function draw() {
    const { ctx, w, h } = canvas;
    ctx.fillStyle = AI.color.get("--ai-plot-bg");
    ctx.fillRect(0, 0, w, h);
    const X = (l) => w / 2 + (l / 3) * (w / 2 - 20);
    const Y = (v) => h / 2 - (v / 3) * (h / 2 - 20);
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.beginPath();
    ctx.moveTo(X(-3), Y(0));
    ctx.lineTo(X(3), Y(0));
    ctx.moveTo(X(0), Y(-3));
    ctx.lineTo(X(0), Y(3));
    ctx.stroke();
    ctx.fillStyle = AI.color.get("--text-dim");
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillText(AI.t("btLength"), w - 60, Y(0) - 6);
    ctx.fillText(AI.t("btHelp"), X(0) + 6, 14);
    const rewards = pool.map((a) => (s.w ? s.w[0] * a.h + s.w[1] * a.l : 0));
    const lo = Math.min(...rewards);
    const hi = Math.max(...rewards);
    const c0 = AI.color.get("--ai-c0");
    const c1 = AI.color.get("--ai-c1");
    const mid = AI.color.get("--ai-mid");
    const bestR = rewards.indexOf(hi);
    const bestH = pool.reduce((bi, a, i) => (a.h > pool[bi].h ? i : bi), 0);
    pool.forEach((a, i) => {
      const t = s.w && hi > lo ? ((rewards[i] - lo) / (hi - lo)) * 2 - 1 : 0;
      ctx.fillStyle = `rgb(${AI.color.diverging(t, c0, mid, c1).join(",")})`;
      ctx.beginPath();
      ctx.arc(X(a.l), Y(a.h), 6, 0, Math.PI * 2);
      ctx.fill();
    });
    const ring = (i, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(X(pool[i].l), Y(pool[i].h), 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1;
    };
    ring(bestH, AI.color.get("--text"));
    if (s.w) {
      ring(bestR, AI.color.get("--accent"));
      // the direction the reward model rewards
      const n = Math.hypot(s.w[0], s.w[1]) || 1;
      ctx.strokeStyle = AI.color.get("--accent");
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(0));
      ctx.lineTo(X((2.4 * s.w[1]) / n), Y((2.4 * s.w[0]) / n));
      ctx.stroke();
      ctx.lineWidth = 1;
      AI.fill(meters, AI.meter(AI.t("btWh"), Math.abs(s.w[0]) / 3, AI.format(s.w[0], 2), "is-c1"), AI.meter(AI.t("btWl"), Math.abs(s.w[1]) / 3, AI.format(s.w[1], 2), "is-c0"));
      top.textContent = AI.t("btTop", { h: AI.format(pool[bestR].h, 2), l: AI.format(pool[bestR].l, 2), hb: AI.format(pool[bestH].h, 2), lb: AI.format(pool[bestH].l, 2) });
      agree.textContent = AI.t("btAgree", { n: 500, r: AI.percent(s.agree) });
    }
  }

  const refit = () => (fit(), draw());
  const root = AI.el(
    "div",
    { class: "ad-layout ad-two" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node),
    AI.el(
      "div",
      { class: "ai-controls" },
      AI.slider({ label: AI.t("btBias"), min: 0, max: 1.5, step: 0.1, value: s.bias, format: (v) => AI.format(v, 1), onInput: (v) => ((s.bias = v), refit()) }),
      AI.slider({ label: AI.t("btPairs"), min: 20, max: 2000, step: 20, value: s.pairs, onInput: (v) => ((s.pairs = v), refit()) }),
      AI.el("p", { class: "ad-subtitle", text: AI.t("btWeights") }),
      meters,
      top,
      agree
    )
  );
  fit();
  draw();
  root.test = { state: s, fit, pool };
  return root;
};
