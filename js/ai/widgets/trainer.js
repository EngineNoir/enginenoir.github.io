/*
 * widgets/trainer.js: train a small neural network on 2D points, live, and look inside it.
 *
 *   AI.widgets.trainer(options) → element
 *   options (all optional; chapters use them to set up an experiment):
 *     kind: "blobs" | "xor" | "circle" | "moons" | "spiral"
 *     layers: [4, 4]      neurons per hidden layer (0–3 layers, 1–8 neurons each)
 *     n: 150              training points;  noise: 0.15;  labelNoise: 0;  missing: false
 *     activation: "tanh"; rate: 0.1; l2: 0
 *     inside: true        show the network diagram ("inside view")
 *     compact: true       fewer controls (for small experiments)
 *
 * The test points are new points from the same, clean problem: they show how well the network
 * does on data it has never seen. If training data has gaps or mistakes, the test points show it.
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.widgets.trainer = function (options) {
  const o = Object.assign({ kind: "circle", layers: [4, 4], n: 150, noise: 0.15, labelNoise: 0, missing: false, activation: "tanh", rate: 0.1, l2: 0, inside: true, compact: false }, options);
  const SIZE = 300;
  const state = Object.assign({}, o, { layers: o.layers.slice(), running: false, showTest: true, hover: null, seed: 1 });
  let train;
  let test;
  let net;
  let history;

  /* ------------------------------------------------------------ data and network */
  function makeData() {
    train = AI.data.make(state.kind, { n: state.n, noise: state.noise, labelNoise: state.labelNoise, missing: state.missing, seed: state.seed });
    test = AI.data.make(state.kind, { n: 200, noise: state.noise, seed: 999 + state.seed });
  }
  function makeNet() {
    net = AI.nn.create({ sizes: [2, ...state.layers, 1], activation: state.activation, seed: state.seed * 7 + 3 });
    history = { train: [], test: [] };
  }
  makeData();
  makeNet();

  /* ------------------------------------------------------------ elements */
  const plot = AI.canvas(SIZE, SIZE, AI.t("trainerPlotLabel"));
  const loss = AI.canvas(SIZE, 130, AI.t("lossChartLabel"));
  const stats = AI.el("div", { class: "ai-stats", attrs: { "aria-live": "off" } });
  const playButton = AI.button(AI.t("train"), () => setRunning(!state.running), "ai-play");
  const stepButton = AI.button(AI.t("step"), () => {
    epoch();
    draw();
  }, "btn-outline");
  const resetButton = AI.button(AI.t("resetWeights"), () => {
    state.seed += 1;
    makeNet();
    draw();
  }, "btn-outline");

  function setRunning(on) {
    state.running = on;
    playButton.textContent = on ? AI.t("pause") : AI.t("train");
    playButton.setAttribute("aria-pressed", String(on));
  }

  function rebuild(newData) {
    if (newData) makeData();
    makeNet();
    draw();
  }

  const controls = [];
  controls.push(
    AI.select({
      label: AI.t("dataset"),
      value: state.kind,
      options: AI.data.KINDS.map((k) => [k, AI.t("data_" + k)]),
      onChange: (v) => ((state.kind = v), rebuild(true)),
    })
  );
  controls.push(AI.slider({ label: AI.t("trainingPoints"), min: 10, max: 400, step: 10, value: state.n, onInput: (v) => ((state.n = v), rebuild(true)) }));
  controls.push(AI.slider({ label: AI.t("noise"), min: 0, max: 0.5, step: 0.05, value: state.noise, format: (v) => AI.percent(v * 2), onInput: (v) => ((state.noise = v), rebuild(true)) }));
  controls.push(AI.slider({ label: AI.t("labelNoise"), min: 0, max: 0.4, step: 0.05, value: state.labelNoise, format: (v) => AI.percent(v), onInput: (v) => ((state.labelNoise = v), rebuild(true)) }));
  controls.push(AI.toggle({ label: AI.t("missingRegion"), checked: state.missing, onChange: (v) => ((state.missing = v), rebuild(true)) }));
  controls.push(
    AI.select({
      label: AI.t("activation"),
      value: state.activation,
      options: ["tanh", "relu", "sigmoid", "linear"].map((a) => [a, AI.t("act_" + a)]),
      onChange: (v) => ((state.activation = v), rebuild(false)),
    })
  );
  controls.push(
    AI.select({
      label: AI.t("learningRate"),
      value: state.rate,
      options: [0.003, 0.01, 0.03, 0.1, 0.3, 1, 3].map((r) => [r, AI.format(r, r < 0.01 ? 3 : r < 1 ? 2 : 0)]),
      onChange: (v) => (state.rate = Number(v)),
    })
  );
  controls.push(
    AI.select({
      label: AI.t("regularisation"),
      value: state.l2,
      options: [0, 0.001, 0.003, 0.01, 0.03].map((r) => [r, r ? AI.format(r, 3) : AI.t("none")]),
      onChange: (v) => (state.l2 = Number(v)),
    })
  );
  controls.push(AI.toggle({ label: AI.t("showTest"), checked: state.showTest, onChange: (v) => ((state.showTest = v), draw()) }));
  controls.push(AI.el("div", { class: "ai-actions" }, AI.button(AI.t("newData"), () => ((state.seed += 1), rebuild(true)), "btn-outline")));

  /* ------------------------------------------------------------ the network diagram (inside view) */
  const inside = AI.canvas(760, 300, AI.t("insideLabel"));
  const insideInfo = AI.el("p", { class: "ai-inside-info", attrs: { "aria-live": "polite" } }, AI.t("insideHint"));
  const layerButtons = AI.el("div", { class: "ai-layer-buttons" });
  let layout = [];

  function buildLayerButtons() {
    const small = (text, label, fn, disabled) => AI.el("button", { class: "ai-mini", type: "button", text, disabled, attrs: { "aria-label": label }, on: { click: fn } });
    AI.fill(
      layerButtons,
      AI.el(
        "span",
        { class: "ai-layer-count" },
        small("−", AI.t("removeLayer"), () => (state.layers.pop(), buildLayerButtons(), rebuild(false)), state.layers.length === 0),
        " " + AI.t("hiddenLayers", { n: state.layers.length }) + " ",
        small("+", AI.t("addLayer"), () => (state.layers.push(4), buildLayerButtons(), rebuild(false)), state.layers.length >= 3)
      ),
      state.layers.map((count, i) =>
        AI.el(
          "span",
          { class: "ai-layer-count" },
          small("−", AI.t("fewerNeurons", { n: i + 1 }), () => (state.layers[i]--, buildLayerButtons(), rebuild(false)), count <= 1),
          " " + AI.t("layerNeurons", { n: i + 1, count }) + " ",
          small("+", AI.t("moreNeurons", { n: i + 1 }), () => (state.layers[i]++, buildLayerButtons(), rebuild(false)), count >= 8)
        )
      )
    );
  }
  buildLayerButtons();

  /* Where every neuron goes in the diagram. */
  function computeLayout() {
    const sizes = net.sizes;
    const { w, h } = inside;
    const box = 40;
    layout = sizes.map((count, l) => {
      const x = 30 + (l / (sizes.length - 1)) * (w - 60 - box);
      const gap = Math.min(52, (h - 20) / count);
      const top = (h - gap * (count - 1) - box) / 2;
      return Array.from({ length: count }, (_, j) => ({ x, y: top + j * gap, size: l === sizes.length - 1 ? box + 8 : box }));
    });
  }

  /* How a neuron's activation is shown: -1..1 (orange → grey → blue). */
  function shade(a, l) {
    if (l === 0 || l === net.sizes.length - 1) return l === 0 ? a : a * 2 - 1;
    if (state.activation === "tanh" || state.activation === "linear") return AI.clamp(a, -1, 1);
    if (state.activation === "sigmoid") return a * 2 - 1;
    return AI.clamp(a, 0, 1) * 2 - 1; // relu
  }

  const G = 20; // thumbnail resolution
  let grid = null; // activations of every neuron at every grid point
  function computeGrid() {
    grid = [];
    for (let j = 0; j < G; j++) {
      for (let i = 0; i < G; i++) {
        const x = (i + 0.5) / G * 2 - 1;
        const y = 1 - (j + 0.5) / G * 2;
        grid.push(net.forward([x, y]).layers);
      }
    }
  }

  const thumbs = document.createElement("canvas");
  thumbs.width = G;
  thumbs.height = G;
  const thumbCtx = thumbs.getContext("2d");

  function drawInside() {
    computeLayout();
    const { ctx, w, h } = inside;
    ctx.clearRect(0, 0, w, h);
    const pos = AI.color.get("--ai-c1");
    const neg = AI.color.get("--ai-c0");
    const flow = state.hover ? net.forward(state.hover).layers : null;
    let maxW = 0.01;
    for (const layer of net.weights) for (const row of layer) for (const v of row) maxW = Math.max(maxW, Math.abs(v));
    // Connections: thickness = size of the weight, colour = sign (blue +, orange −).
    for (let l = 0; l < net.weights.length; l++) {
      for (let j = 0; j < net.weights[l].length; j++) {
        for (let i = 0; i < net.weights[l][j].length; i++) {
          const wgt = net.weights[l][j][i];
          const a = layout[l][i];
          const b = layout[l + 1][j];
          let strength = Math.abs(wgt) / maxW;
          if (flow) strength = Math.min(1, Math.abs(wgt * flow[l][i]) / maxW) * 1.4;
          ctx.strokeStyle = wgt >= 0 ? pos : neg;
          ctx.globalAlpha = 0.15 + 0.75 * strength;
          ctx.lineWidth = 0.5 + 4 * strength;
          ctx.beginPath();
          ctx.moveTo(a.x + a.size, a.y + a.size / 2);
          ctx.lineTo(b.x, b.y + b.size / 2);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    // Neurons: a small picture of where in the input space this neuron is active.
    const c0 = AI.color.get("--ai-c0");
    const c1 = AI.color.get("--ai-c1");
    const mid = AI.color.get("--ai-mid");
    net.sizes.forEach((count, l) => {
      for (let j = 0; j < count; j++) {
        const img = thumbCtx.createImageData(G, G);
        for (let k = 0; k < G * G; k++) {
          const rgb = AI.color.diverging(shade(grid[k][l][j], l), c0, mid, c1);
          img.data.set([rgb[0], rgb[1], rgb[2], 255], k * 4);
        }
        thumbCtx.putImageData(img, 0, 0);
        const p = layout[l][j];
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(thumbs, p.x, p.y, p.size, p.size);
        ctx.strokeStyle = state.focus && state.focus[0] === l && state.focus[1] === j ? AI.color.get("--accent") : "rgba(255,255,255,0.25)";
        ctx.lineWidth = state.focus && state.focus[0] === l && state.focus[1] === j ? 2 : 1;
        ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.size - 1, p.size - 1);
        if (flow) {
          ctx.fillStyle = "rgba(12,13,14,0.75)";
          ctx.fillRect(p.x, p.y + p.size - 14, p.size, 14);
          ctx.fillStyle = "#e8e6e1";
          ctx.font = "10px system-ui, sans-serif";
          ctx.fillText(AI.format(flow[l][j], 2), p.x + 3, p.y + p.size - 3);
        }
      }
    });
    ctx.fillStyle = AI.color.get("--text-dim");
    ctx.font = "11px system-ui, sans-serif";
    ctx.fillText(AI.t("inputLayer"), layout[0][0].x - 6, 12);
    ctx.fillText(AI.t("outputLayer"), layout[layout.length - 1][0].x - 4, 12);
    if (layout.length > 2) ctx.fillText(AI.t("hiddenLayer"), layout[1][0].x - 4, 12);
  }

  inside.node.addEventListener("pointermove", (event) => {
    const r = inside.node.getBoundingClientRect();
    const x = ((event.clientX - r.left) / r.width) * inside.w;
    const y = ((event.clientY - r.top) / r.height) * inside.h;
    let found = null;
    layout.forEach((layer, l) => layer.forEach((p, j) => x >= p.x && x <= p.x + p.size && y >= p.y && y <= p.y + p.size && (found = [l, j])));
    if (String(found) === String(state.focus)) return;
    state.focus = found;
    describeNeuron();
    drawInside();
  });
  inside.node.addEventListener("pointerleave", () => {
    state.focus = null;
    describeNeuron();
    drawInside();
  });

  function describeNeuron() {
    if (!state.focus) return AI.fill(insideInfo, AI.t("insideHint"));
    const [l, j] = state.focus;
    const last = l === net.sizes.length - 1;
    if (l === 0) return AI.fill(insideInfo, AI.t(j ? "inputY" : "inputX"));
    const w = net.weights[l - 1][j].map((v) => AI.format(v, 2)).join(", ");
    AI.fill(
      insideInfo,
      AI.el("strong", { text: last ? AI.t("outputNeuron") : AI.t("neuronIn", { layer: l, n: j + 1 }) }),
      " ",
      AI.t("neuronDetails", { w, b: AI.format(net.biases[l - 1][j], 2) }),
      " ",
      last ? AI.t("outputExplain") : AI.t("hiddenExplain")
    );
  }

  /* ------------------------------------------------------------ training and drawing */
  function epoch() {
    const trainLoss = net.train(train, { rate: state.rate, l2: state.l2, batch: 10 });
    const testLoss = net.loss(test);
    history.train.push(Number.isFinite(trainLoss) ? trainLoss : 5);
    history.test.push(Number.isFinite(testLoss) ? testLoss : 5);
    if (history.train.length > 600) {
      // Keep the chart readable: halve the history (every other value).
      history.train = history.train.filter((_, i) => i % 2 === 0);
      history.test = history.test.filter((_, i) => i % 2 === 0);
    }
  }

  plot.node.addEventListener("pointermove", (event) => {
    const r = plot.node.getBoundingClientRect();
    state.hover = AI.plot.fromCanvas(SIZE, ((event.clientX - r.left) / r.width) * SIZE, ((event.clientY - r.top) / r.height) * SIZE);
    if (!state.running) draw();
  });
  plot.node.addEventListener("pointerleave", () => {
    state.hover = null;
    if (!state.running) draw();
  });

  function draw() {
    const { ctx } = plot;
    AI.plot.field(ctx, SIZE, (x, y) => net.forward([x, y]).output * 2 - 1, 50);
    AI.plot.axes(ctx, SIZE);
    if (state.missing) {
      ctx.fillStyle = "rgba(255,255,255,0.06)";
      const [gx] = AI.plot.toCanvas(SIZE, [0.15, 0]);
      ctx.fillRect(gx, 0, SIZE - gx, SIZE);
    }
    if (state.showTest) AI.plot.points(ctx, SIZE, test, { hollow: true, radius: 3 });
    AI.plot.points(ctx, SIZE, train);
    if (state.hover) {
      const [px, py] = AI.plot.toCanvas(SIZE, state.hover);
      ctx.strokeStyle = AI.color.get("--accent");
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    AI.plot.lines(loss.ctx, loss.w, loss.h, [
      { values: history.train, color: AI.color.get("--ai-line"), label: AI.t("trainShort") },
      { values: history.test, color: AI.color.get("--ai-line2"), label: AI.t("testShort"), offset: 10 },
    ], { xLabel: AI.t("epochs") });
    const last = (list) => (list.length ? list[list.length - 1] : net.loss(list === history.train ? train : test));
    AI.fill(
      stats,
      AI.el("span", null, AI.t("epoch"), " ", AI.el("strong", { text: String(net.epochs) })),
      AI.el("span", null, AI.t("trainAcc"), " ", AI.el("strong", { text: AI.percent(net.accuracy(train)) })),
      AI.el("span", null, AI.t("testAcc"), " ", AI.el("strong", { text: AI.percent(net.accuracy(test)) })),
      AI.el("span", null, AI.t("trainLoss"), " ", AI.el("strong", { text: AI.format(last(history.train), 3) })),
      AI.el("span", null, AI.t("testLoss"), " ", AI.el("strong", { text: AI.format(last(history.test), 3) }))
    );
    if (state.inside) {
      computeGrid();
      drawInside();
    }
  }

  const root = AI.el(
    "div",
    { class: "ai-trainer" + (state.compact ? " is-compact" : "") },
    AI.el(
      "div",
      { class: "ai-split" },
      AI.el(
        "div",
        { class: "ai-plot-wrap" },
        AI.el("div", { class: "ai-actions" }, playButton, stepButton, resetButton),
        plot.node,
        AI.el("p", { class: "ai-legend-line" }, AI.el("span", { class: "ai-key is-c1" }), AI.t("classBlue"), AI.el("span", { class: "ai-key is-c0" }), AI.t("classOrange"), AI.el("span", { class: "ai-key is-hollow" }), AI.t("testPoints"))
      ),
      AI.el("div", { class: "ai-plot-wrap" }, stats, loss.node, AI.el("p", { class: "ai-muted ai-small", text: AI.t("lossHelp") })),
      AI.el("div", { class: "ai-controls" }, state.compact ? controls.slice(0, 5) : controls)
    ),
    state.inside ? AI.el("div", { class: "ai-inside" }, AI.el("h4", { text: AI.t("insideTitle") }), layerButtons, inside.node, insideInfo) : null
  );

  AI.loop(root, () => {
    if (!state.running) return;
    for (let i = 0; i < (state.n < 100 ? 3 : 1); i++) epoch();
    draw();
  });
  draw();
  return root;
};
