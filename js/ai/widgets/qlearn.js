/*
 * widgets/qlearn.js: reinforcement learning in a small grid world (Q-learning [Watkins & Dayan 1992]).
 * Nobody tells the agent what the right move is. It only gets rewards: +10 at the goal, −10 in a
 * trap, −0.1 for every step. By trying things it learns a value for every move in every square
 * (the Q-value) and then chooses the move with the highest value.
 *
 * With "Add a coin" a coin gives +1 every time the agent steps on it (it comes back straight away).
 * The agent then learns to walk back and forth over the coin instead of going to the goal: it does
 * exactly what the reward says, not what we meant (reward hacking, see [Amodei et al. 2016]).
 *
 *   AI.widgets.qlearn({ coin: false }) → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  qlPlotLabel: { en: "A grid world: the agent, the goal, traps and walls; colours show what the agent has learned", nl: "Een rasterwereld: de agent, het doel, vallen en muren; de kleuren tonen wat de agent heeft geleerd" },
  qlTrain1: { en: "Train 1 episode", nl: "Train 1 episode" },
  qlTrain100: { en: "Train 100 episodes", nl: "Train 100 episodes" },
  qlPlay: { en: "Watch the agent", nl: "Kijk naar de agent" },
  qlReset: { en: "Forget everything", nl: "Alles vergeten" },
  qlExplore: { en: "Exploration (ε): how often a random move", nl: "Verkennen (ε): hoe vaak een willekeurige zet" },
  qlCoin: { en: "Add a coin (+1, comes back)", nl: "Voeg een munt toe (+1, komt terug)" },
  qlShowValues: { en: "Show the values", nl: "Toon de waarden" },
  qlEpisodes: { en: "Episodes", nl: "Episodes" },
  qlLastReward: { en: "Reward last episode", nl: "Beloning laatste episode" },
  qlSuccess: { en: "Reached the goal (last 20)", nl: "Doel bereikt (laatste 20)" },
  qlGoal: { en: "goal +10", nl: "doel +10" },
  qlTrap: { en: "trap −10", nl: "val −10" },
  qlLegend: { en: "Blue square: the agent expects a good result from here. Orange: a bad one. The arrow is its best move.", nl: "Blauw vak: de agent verwacht vanaf hier een goed resultaat. Oranje: een slecht. De pijl is zijn beste zet." },
  qlWalkGoal: { en: "The agent walks to the goal in {n} steps.", nl: "De agent loopt in {n} stappen naar het doel." },
  qlWalkTrap: { en: "The agent walks into a trap.", nl: "De agent loopt een val in." },
  qlWalkCoin: { en: "The agent keeps walking over the coin ({coins} coins) and never goes to the goal. It does what the reward says, not what we meant.", nl: "De agent blijft over de munt lopen ({coins} munten) en gaat nooit naar het doel. Hij doet wat de beloning zegt, niet wat we bedoelden." },
  qlWalkLost: { en: "The agent wanders around without reaching the goal. Train some more.", nl: "De agent dwaalt rond zonder het doel te bereiken. Train nog wat meer." },
});

AI.widgets.qlearn = function (options) {
  const COLS = 7;
  const ROWS = 5;
  const CELL = 64;
  const START = [0, 4];
  const GOAL = [6, 0];
  const TRAPS = ["3,1", "3,2", "5,3"];
  const WALLS = ["1,1", "5,1", "1,2"];
  const COIN = [1, 3];
  const MOVES = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // up, right, down, left
  const ARROWS = ["↑", "→", "↓", "←"];
  const GAMMA = 0.95;
  const ALPHA = 0.5;
  const MAX_STEPS = 100;

  const state = { coin: Boolean(options && options.coin), epsilon: 0.2, episodes: 0, last: null, results: [], values: true, walker: null };
  let Q;
  const rnd = AI.rng(11);
  const key = (p) => p[0] + "," + p[1];
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];

  function forget() {
    Q = {};
    for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) Q[x + "," + y] = [0, 0, 0, 0];
    state.episodes = 0;
    state.last = null;
    state.results = [];
  }
  forget();

  /* One move in the world: where you end up, what reward you get, whether the episode ends. */
  function move(pos, a) {
    const next = [pos[0] + MOVES[a][0], pos[1] + MOVES[a][1]];
    if (next[0] < 0 || next[1] < 0 || next[0] >= COLS || next[1] >= ROWS || WALLS.includes(key(next))) return { pos, reward: -0.1, end: false };
    if (same(next, GOAL)) return { pos: next, reward: 10, end: "goal" };
    if (TRAPS.includes(key(next))) return { pos: next, reward: -10, end: "trap" };
    if (state.coin && same(next, COIN)) return { pos: next, reward: 1 - 0.1, end: false, coin: true };
    return { pos: next, reward: -0.1, end: false };
  }
  const best = (pos) => {
    const q = Q[key(pos)];
    const max = Math.max(...q);
    const ties = q.map((v, i) => (v === max ? i : -1)).filter((i) => i >= 0);
    return ties[rnd.int(ties.length)];
  };

  function episode() {
    let pos = START.slice();
    let total = 0;
    let end = false;
    for (let t = 0; t < MAX_STEPS && !end; t++) {
      const a = rnd() < state.epsilon ? rnd.int(4) : best(pos);
      const r = move(pos, a);
      // The Q-learning update: move the value a bit toward (reward + discounted best next value).
      const target = r.reward + (r.end ? 0 : GAMMA * Math.max(...Q[key(r.pos)]));
      Q[key(pos)][a] += ALPHA * (target - Q[key(pos)][a]);
      total += r.reward;
      pos = r.pos;
      end = r.end;
    }
    state.episodes += 1;
    state.last = total;
    state.results.push(end === "goal");
    if (state.results.length > 20) state.results.shift();
  }

  function watch() {
    let pos = START.slice();
    let t = 0;
    let coins = 0;
    let frame = 0;
    let end = false;
    if (state.walker) state.walker.stop();
    walkNote.textContent = "";
    state.walker = AI.loop(canvas.node, () => {
      if (++frame % 8) return;
      const r = move(pos, best(pos));
      pos = r.pos;
      t += 1;
      if (r.coin) coins += 1;
      end = r.end;
      state.agent = pos;
      draw();
      if (end || t >= 40) {
        state.walker.stop();
        state.walker = null;
        if (end === "goal") walkNote.textContent = AI.t("qlWalkGoal", { n: t });
        else if (end === "trap") walkNote.textContent = AI.t("qlWalkTrap");
        else if (coins > 2) walkNote.textContent = AI.t("qlWalkCoin", { coins });
        else walkNote.textContent = AI.t("qlWalkLost");
        setTimeout(() => {
          state.agent = null;
          draw();
        }, 1200);
      }
    });
  }

  const canvas = AI.canvas(COLS * CELL, ROWS * CELL, AI.t("qlPlotLabel"));
  const stats = AI.el("div", { class: "ai-stats" });
  const walkNote = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  function draw() {
    const { ctx } = canvas;
    const c0 = AI.color.get("--ai-c0");
    const c1 = AI.color.get("--ai-c1");
    const mid = AI.color.get("--ai-plot-bg");
    ctx.font = "600 13px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let x = 0; x < COLS; x++) {
      for (let y = 0; y < ROWS; y++) {
        const k = x + "," + y;
        const px = x * CELL;
        const py = y * CELL;
        let fill = mid;
        if (WALLS.includes(k)) fill = "#3b3e42";
        else if (state.values && !TRAPS.includes(k) && !same([x, y], GOAL)) {
          const v = Math.max(...Q[k]);
          const rgb = AI.color.diverging(AI.clamp(v / 8, -1, 1), c0, mid, c1);
          fill = `rgb(${rgb.join(",")})`;
        }
        ctx.fillStyle = fill;
        ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
        ctx.fillStyle = "#e8e6e1";
        if (same([x, y], GOAL)) {
          ctx.fillStyle = c1;
          ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
          ctx.fillStyle = "#0c0d0e";
          ctx.fillText("★", px + CELL / 2, py + CELL / 2 - 8);
          ctx.font = "11px system-ui, sans-serif";
          ctx.fillText(AI.t("qlGoal"), px + CELL / 2, py + CELL / 2 + 12);
          ctx.font = "600 13px system-ui, sans-serif";
        } else if (TRAPS.includes(k)) {
          ctx.fillStyle = c0;
          ctx.fillRect(px + 1, py + 1, CELL - 2, CELL - 2);
          ctx.fillStyle = "#0c0d0e";
          ctx.fillText("✕", px + CELL / 2, py + CELL / 2 - 8);
          ctx.font = "11px system-ui, sans-serif";
          ctx.fillText(AI.t("qlTrap"), px + CELL / 2, py + CELL / 2 + 12);
          ctx.font = "600 13px system-ui, sans-serif";
        } else if (!WALLS.includes(k) && state.values && state.episodes) {
          ctx.fillStyle = "rgba(232,230,225,0.85)";
          ctx.fillText(ARROWS[Q[k].indexOf(Math.max(...Q[k]))], px + CELL / 2, py + CELL / 2);
          ctx.font = "10px system-ui, sans-serif";
          ctx.fillText(AI.format(Math.max(...Q[k]), 1), px + CELL / 2, py + CELL - 10);
          ctx.font = "600 13px system-ui, sans-serif";
        }
        if (state.coin && same([x, y], COIN)) {
          ctx.fillStyle = AI.color.get("--accent");
          ctx.beginPath();
          ctx.arc(px + CELL - 14, py + 14, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        if (same([x, y], START)) {
          ctx.strokeStyle = "rgba(232,230,225,0.5)";
          ctx.setLineDash([3, 3]);
          ctx.strokeRect(px + 4.5, py + 4.5, CELL - 9, CELL - 9);
          ctx.setLineDash([]);
        }
      }
    }
    if (state.agent) {
      ctx.fillStyle = "#e8e6e1";
      ctx.strokeStyle = "#0c0d0e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(state.agent[0] * CELL + CELL / 2, state.agent[1] * CELL + CELL / 2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.textAlign = "start";
    ctx.textBaseline = "alphabetic";
    const wins = state.results.filter(Boolean).length;
    AI.fill(
      stats,
      AI.el("span", null, AI.t("qlEpisodes"), " ", AI.el("strong", { text: String(state.episodes) })),
      AI.el("span", null, AI.t("qlLastReward"), " ", AI.el("strong", { text: state.last == null ? "–" : AI.format(state.last, 1) })),
      AI.el("span", null, AI.t("qlSuccess"), " ", AI.el("strong", { text: state.results.length ? `${wins}/${state.results.length}` : "–" }))
    );
  }

  draw();
  const root = AI.el(
    "div",
    { class: "ai-split" },
    AI.el("div", { class: "ai-plot-wrap" }, stats, canvas.node, walkNote, AI.el("p", { class: "ai-muted ai-small", text: AI.t("qlLegend") })),
    AI.el(
      "div",
      { class: "ai-controls" },
      AI.el(
        "div",
        { class: "ai-actions" },
        AI.button(AI.t("qlTrain1"), () => (episode(), draw())),
        AI.button(AI.t("qlTrain100"), () => {
          for (let i = 0; i < 100; i++) episode();
          draw();
        })
      ),
      AI.el("div", { class: "ai-actions" }, AI.button(AI.t("qlPlay"), watch, "btn-outline"), AI.button(AI.t("qlReset"), () => (forget(), (walkNote.textContent = ""), draw()), "btn-outline")),
      AI.slider({ label: AI.t("qlExplore"), min: 0, max: 1, step: 0.05, value: state.epsilon, format: (v) => AI.percent(v), onInput: (v) => (state.epsilon = v) }),
      AI.toggle({ label: AI.t("qlCoin"), checked: state.coin, onChange: (v) => ((state.coin = v), forget(), (walkNote.textContent = ""), draw()) }),
      AI.toggle({ label: AI.t("qlShowValues"), checked: state.values, onChange: (v) => ((state.values = v), draw()) })
    )
  );
  root.test = { episode, Q: () => Q, watch, best, move, START };
  return root;
};
