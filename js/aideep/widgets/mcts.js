/*
 * widgets/mcts.js: Monte Carlo tree search (MCTS with UCT, Kocsis & Szepesvári 2006) playing
 * noughts and crosses. You play X; the computer plays O and thinks with a number of simulations
 * you choose. Every simulation:
 *   1. selection   walk down the tree, choosing moves by UCT: win rate + c·√(ln N_parent / n_move)
 *   2. expansion   add one new move to the tree
 *   3. rollout     play the rest of the game with random moves
 *   4. backup      add the result to every move on the path
 * After thinking, the board shows for each possible move how often it was tried and how well it
 * did; the computer plays the move it tried most. With few simulations it plays badly; with a few
 * thousand it never loses. AlphaGo replaced the random rollout with a learned value network and
 * used a policy network to choose which moves to try (Silver et al. 2016).
 *
 *   AI.widgets.mcts() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  mcSims: { en: "Simulations per move (thinking time)", nl: "Simulaties per zet (denktijd)" },
  mcC: { en: "Exploration constant c", nl: "Exploratieconstante c" },
  mcNew: { en: "New game", nl: "Nieuw spel" },
  mcFirst: { en: "Let the computer start", nl: "Laat de computer beginnen" },
  mcYour: { en: "Your move: you are X.", nl: "Jouw zet: jij bent X." },
  mcThought: { en: "The computer tried {n} simulations. The numbers show, per move, how often it was tried and its average result for O (a win counts 1, a draw ½). It plays the most tried move.", nl: "De computer probeerde {n} simulaties. De getallen tonen per zet hoe vaak die werd geprobeerd en het gemiddelde resultaat voor O (winst telt als 1, gelijkspel als ½). Hij speelt de zet die het vaakst is geprobeerd." },
  mcWinX: { en: "You win! Try more simulations.", nl: "Je wint! Probeer meer simulaties." },
  mcWinO: { en: "The computer wins.", nl: "De computer wint." },
  mcDraw: { en: "A draw: with enough search, nobody can win noughts and crosses.", nl: "Gelijkspel: met genoeg zoeken kan niemand winnen bij boter-kaas-en-eieren." },
  mcCell: { en: "Square {n}", nl: "Vakje {n}" },
  mcTried: { en: "tried {n}×", nl: "{n}× geprobeerd" },
});

AI.widgets.mcts = function () {
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const s = { board: Array(9).fill(0), sims: 200, c: 1.4, stats: null, over: false, first: false };
  let rnd = AI.rng(3);

  const winner = (b) => {
    for (const [a, c, d] of LINES) if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
    return b.every(Boolean) ? 3 : 0; // 3 = draw
  };
  const moves = (b) => b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);

  /* one search from the position where `player` (1 = X, 2 = O) is to move */
  function search(board, player, sims) {
    const root = { n: 0, w: 0, kids: new Map(), untried: moves(board), player };
    for (let k = 0; k < sims; k++) {
      const b = board.slice();
      let node = root;
      const path = [root];
      // selection
      while (!node.untried.length && node.kids.size && !winner(b)) {
        let bestScore = -Infinity;
        let best = null;
        for (const [m, kid] of node.kids) {
          const score = kid.w / kid.n + s.c * Math.sqrt(Math.log(node.n) / kid.n);
          if (score > bestScore) {
            bestScore = score;
            best = [m, kid];
          }
        }
        b[best[0]] = node.player;
        node = best[1];
        path.push(node);
      }
      // expansion
      if (node.untried.length && !winner(b)) {
        const m = node.untried.splice(rnd.int(node.untried.length), 1)[0];
        b[m] = node.player;
        const kid = { n: 0, w: 0, kids: new Map(), untried: moves(b), player: 3 - node.player };
        node.kids.set(m, kid);
        node = kid;
        path.push(node);
      }
      // rollout
      let turn = node.player;
      let result = winner(b);
      while (!result) {
        const free = moves(b);
        b[free[rnd.int(free.length)]] = turn;
        turn = 3 - turn;
        result = winner(b);
      }
      // backup: a node stores the value for the player who made the move into it
      for (const p of path) {
        p.n += 1;
        const mover = 3 - p.player;
        p.w += result === 3 ? 0.5 : result === mover ? 1 : 0;
      }
    }
    return root;
  }

  const cells = [];
  const status = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const grid = AI.el("div", { class: "ad-ttt", attrs: { role: "grid" } });

  function computer() {
    const root = search(s.board, 2, s.sims);
    let best = -1;
    let most = -1;
    for (const [m, kid] of root.kids) if (kid.n > most) ((most = kid.n), (best = m));
    s.stats = root;
    s.board[best] = 2;
    s.last = best;
  }

  function play(i) {
    if (s.over || s.board[i]) return;
    s.board[i] = 1;
    s.stats = null;
    if (!winner(s.board)) computer();
    draw();
  }

  function draw() {
    const result = winner(s.board);
    s.over = Boolean(result);
    cells.forEach((cell, i) => {
      const v = s.board[i];
      const kid = s.stats && s.stats.kids.get(i);
      AI.fill(
        cell,
        AI.el("span", { class: "ad-ttt-mark", text: v === 1 ? "X" : v === 2 ? "O" : "" }),
        kid ? AI.el("span", { class: "ad-ttt-stat", text: `${AI.t("mcTried", { n: kid.n })}\n${AI.percent(kid.w / kid.n)}` }) : null
      );
      cell.disabled = s.over || Boolean(v);
      cell.classList.toggle("is-last", i === s.last && v === 2);
      cell.setAttribute("aria-label", AI.t("mcCell", { n: i + 1 }) + (v ? (v === 1 ? ": X" : ": O") : ""));
    });
    if (result === 1) status.textContent = AI.t("mcWinX");
    else if (result === 2) status.textContent = AI.t("mcWinO");
    else if (result === 3) status.textContent = AI.t("mcDraw");
    else status.textContent = s.stats ? AI.t("mcThought", { n: s.sims }) : AI.t("mcYour");
  }

  function reset() {
    s.board = Array(9).fill(0);
    s.stats = null;
    s.last = null;
    rnd = AI.rng(Math.floor(Math.random() * 1e9));
    if (s.first) computer();
    draw();
  }

  for (let i = 0; i < 9; i++) {
    const cell = AI.el("button", { type: "button", class: "ad-ttt-cell", on: { click: () => play(i) } });
    cells.push(cell);
    grid.append(cell);
  }
  const simsSlider = AI.slider({
    label: AI.t("mcSims"),
    min: 0,
    max: 4,
    step: 0.25,
    value: Math.log10(s.sims),
    format: (v) => String(Math.round(Math.pow(10, v))),
    onInput: (v) => (s.sims = Math.round(Math.pow(10, v))),
  });
  const root = AI.el(
    "div",
    { class: "ad-layout ad-two" },
    AI.el("div", { class: "ai-plot-wrap" }, grid, status),
    AI.el(
      "div",
      { class: "ai-controls" },
      simsSlider,
      AI.slider({ label: AI.t("mcC"), min: 0, max: 3, step: 0.1, value: s.c, format: (v) => AI.format(v, 1), onInput: (v) => (s.c = v) }),
      AI.toggle({ label: AI.t("mcFirst"), checked: s.first, onChange: (v) => ((s.first = v), reset()) }),
      AI.el("div", { class: "ai-actions" }, AI.button(AI.t("mcNew"), reset))
    )
  );
  draw();
  root.test = { state: s, search, winner, play };
  return root;
};
