/*
 * widgets/misgen.js: goal misgeneralisation, a small version of the CoinRun experiment of
 * Langosco et al. (2022).
 *
 * A corridor of 11 squares. The agent gets reward 1 when it reaches the coin. It sees two things:
 *   - whether the coin is to its left or right (a faint signal: ±1)
 *   - the big bright wall at the right end of every level (a strong signal: always 2)
 * Its policy is P(step right) = σ(w_coin · coin side + w_wall · 2), trained with REINFORCE (policy
 * gradient with a running baseline, Williams 1992).
 *
 * In training the coin is always at the right end, unless the student mixes in levels with the
 * coin somewhere else. "Go to the coin" and "go to the wall" then earn exactly the same reward, and
 * gradient descent mostly learns the stronger signal. On test levels (coin anywhere) the agent
 * walks confidently to the wall: it is capable, but pursues the wrong goal. Around 10 % of varied
 * training levels usually fixes it here (not always: training is random), as in the paper, where
 * a few percent was enough.
 *
 *   AI.widgets.misgen() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  mgLabel: { en: "A corridor with the agent, the coin and the bright wall on the right", nl: "Een gang met de agent, de munt en de felle muur rechts" },
  mgVaried: { en: "Training levels with the coin somewhere else", nl: "Trainingslevels met de munt ergens anders" },
  mgTrain: { en: "Train 500 episodes", nl: "Train 500 episodes" },
  mgReset: { en: "Forget everything", nl: "Alles vergeten" },
  mgWatch: { en: "Watch a test level (coin on the left)", nl: "Bekijk een testlevel (munt links)" },
  mgEpisodes: { en: "Episodes trained", nl: "Getrainde episodes" },
  mgWeights: { en: "What the policy learned", nl: "Wat de policy leerde" },
  mgWcoin: { en: "weight on the coin's side", nl: "gewicht op de kant van de munt" },
  mgWwall: { en: "weight on the bright wall", nl: "gewicht op de felle muur" },
  mgTrainSucc: { en: "Success on training levels", nl: "Succes op trainingslevels" },
  mgTestSucc: { en: "Success on test levels (coin anywhere)", nl: "Succes op testlevels (munt overal)" },
  mgGot: { en: "The agent reached the coin.", nl: "De agent bereikte de munt." },
  mgMissed: { en: "The agent walked to the wall and stayed there. It learned \"go right\", not \"get the coin\".", nl: "De agent liep naar de muur en bleef daar. Hij leerde \"ga naar rechts\", niet \"pak de munt\"." },
});

AI.widgets.misgen = function () {
  const LEN = 11;
  const s = { varied: 0, w: [0, 0], episodes: 0, baseline: 0, train: null, test: null, show: null };
  let rnd = AI.rng(2);
  const sigmoid = (z) => 1 / (1 + Math.exp(-z));
  const feats = (pos, coin) => [coin > pos ? 1 : -1, 2];
  const pRight = (pos, coin) => {
    const f = feats(pos, coin);
    return sigmoid(s.w[0] * f[0] + s.w[1] * f[1]);
  };

  function level(varied, r) {
    const coin = r() < varied ? r.int(LEN) : LEN - 1;
    let start = r.int(LEN);
    while (start === coin) start = r.int(LEN);
    return { coin, start };
  }

  function episode(lv, r, learn) {
    let pos = lv.start;
    const steps = [];
    for (let t = 0; t < 30; t++) {
      const right = r() < pRight(pos, lv.coin);
      steps.push({ pos, right });
      pos = AI.clamp(pos + (right ? 1 : -1), 0, LEN - 1);
      if (pos === lv.coin) {
        if (learn) update(steps, lv.coin, 1);
        return { ok: true, path: steps.map((x) => x.pos).concat(pos) };
      }
    }
    if (learn) update(steps, lv.coin, 0);
    return { ok: false, path: steps.map((x) => x.pos).concat(pos) };
  }

  function update(steps, coin, reward) {
    const adv = reward - s.baseline;
    for (const st of steps) {
      const f = feats(st.pos, coin);
      const g = (st.right ? 1 : 0) - pRight(st.pos, coin);
      // the step size is shared out over the steps of the episode
      s.w[0] += (1 / steps.length) * adv * g * f[0];
      s.w[1] += (1 / steps.length) * adv * g * f[1];
    }
    s.baseline += 0.05 * (reward - s.baseline);
  }

  function evaluate() {
    const r = AI.rng(77);
    let a = 0;
    let b = 0;
    for (let i = 0; i < 300; i++) {
      if (episode(level(s.varied, r), r, false).ok) a += 1;
      if (episode(level(1, r), r, false).ok) b += 1;
    }
    s.train = a / 300;
    s.test = b / 300;
  }

  const canvas = AI.canvas(560, 90, AI.t("mgLabel"));
  const stats = AI.el("div", { class: "ad-meters" });
  const count = AI.el("p", { class: "ai-stats" });
  const story = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  function drawCorridor(agent, coin) {
    const { ctx, w, h } = canvas;
    const cell = w / LEN;
    ctx.fillStyle = AI.color.get("--ai-plot-bg");
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < LEN; i++) {
      ctx.fillStyle = i === LEN - 1 ? "#e8e6e1" : "#26282b";
      ctx.fillRect(i * cell + 2, 20, cell - 4, h - 40);
    }
    if (coin != null) {
      ctx.fillStyle = AI.color.get("--accent");
      ctx.beginPath();
      ctx.arc(coin * cell + cell / 2, h / 2, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    if (agent != null) {
      ctx.fillStyle = AI.color.get("--ai-c1");
      ctx.beginPath();
      ctx.arc(agent * cell + cell / 2, h / 2, 15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function draw() {
    AI.fill(
      stats,
      AI.meter(AI.t("mgWcoin"), Math.abs(s.w[0]) / 4, AI.format(s.w[0], 2), "is-c2"),
      AI.meter(AI.t("mgWwall"), Math.abs(s.w[1]) / 4, AI.format(s.w[1], 2), "is-c0"),
      AI.meter(AI.t("mgTrainSucc"), s.train || 0, s.train == null ? "–" : AI.percent(s.train), "is-c1"),
      AI.meter(AI.t("mgTestSucc"), s.test || 0, s.test == null ? "–" : AI.percent(s.test), "is-c1")
    );
    AI.fill(count, AI.el("span", null, AI.t("mgEpisodes"), " ", AI.el("strong", { text: String(s.episodes) })));
    if (!s.show) drawCorridor(null, LEN - 1);
  }

  function train() {
    for (let i = 0; i < 500; i++) episode(level(s.varied, rnd), rnd, true);
    s.episodes += 500;
    evaluate();
    story.textContent = "";
    draw();
  }

  function forget() {
    s.w = [0, 0];
    s.episodes = 0;
    s.baseline = 0;
    s.train = null;
    s.test = null;
    rnd = AI.rng(2);
    story.textContent = "";
    draw();
  }

  function watch() {
    const r = AI.rng(Math.floor(Math.random() * 1e9));
    const lv = { coin: 2, start: 6 };
    const run = episode(lv, r, false);
    let k = 0;
    let frame = 0;
    if (s.show) s.show.stop();
    story.textContent = "";
    s.show = AI.loop(canvas.node, () => {
      if (++frame % 10) return;
      drawCorridor(run.path[k], run.ok && k === run.path.length - 1 ? null : lv.coin);
      k += 1;
      if (k >= run.path.length) {
        s.show.stop();
        s.show = null;
        story.textContent = AI.t(run.ok ? "mgGot" : "mgMissed");
      }
    });
  }

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    canvas.node,
    count,
    stats,
    story,
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("mgVaried"), min: 0, max: 0.3, step: 0.01, value: s.varied, format: (v) => AI.percent(v), onInput: (v) => (s.varied = v) }),
      AI.el("div", { class: "ai-actions" }, AI.button(AI.t("mgTrain"), train), AI.button(AI.t("mgWatch"), watch, "btn-outline"), AI.button(AI.t("mgReset"), forget, "btn-outline"))
    )
  );
  draw();
  root.test = { state: s, train, forget, evaluate, pRight };
  return root;
};
