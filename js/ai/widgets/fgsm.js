/*
 * widgets/fgsm.js: an adversarial example. A small model learns to tell an X from an O in tiny
 * 12×12 pictures. Then we change every pixel by a tiny amount ε in exactly the direction that
 * makes the model most wrong (the "fast gradient sign method" [Goodfellow et al. 2014b]).
 * To us the picture hardly changes; the model changes its mind.
 *
 * The model here is logistic regression (one neuron that looks at 144 pixels), so the direction
 * is simply the sign of its weights. Deep networks are attacked the same way, with the gradient
 * from backpropagation [Szegedy et al. 2013].
 *
 *   AI.widgets.fgsm() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  fgOriginal: { en: "Original", nl: "Origineel" },
  fgNoise: { en: "Change (made 5× brighter so you can see it)", nl: "Verandering (5× feller gemaakt zodat je hem ziet)" },
  fgAdversarial: { en: "Original + change", nl: "Origineel + verandering" },
  fgWeights: { en: "What the model looks at (its weights)", nl: "Waar het model naar kijkt (zijn gewichten)" },
  fgEpsilon: { en: "Size of the change per pixel (ε)", nl: "Grootte van de verandering per pixel (ε)" },
  fgNext: { en: "Another picture", nl: "Ander plaatje" },
  fgSays: { en: "Model: {cls} ({pct} sure)", nl: "Model: {cls} ({pct} zeker)" },
  fgFlipped: { en: "The model changed its mind, but the picture still looks like an {cls} to us.", nl: "Het model is van mening veranderd, maar voor ons lijkt het plaatje nog steeds op een {cls}." },
  fgTrainAcc: { en: "The model is right on {pct} of new test pictures.", nl: "Het model heeft {pct} van nieuwe testplaatjes goed." },
  fgPictureOf: { en: "A 12 by 12 pixel picture: {what}", nl: "Een plaatje van 12 bij 12 pixels: {what}" },
  fgX: { en: "X", nl: "X" },
  fgO: { en: "O", nl: "O" },
});

AI.widgets.fgsm = function () {
  const N = 12;
  const rnd = AI.rng(21);

  /* Draw an X (label 1) or an O (label 0) with a random shift, thickness and noise. */
  function picture(label, r) {
    const dx = (r() - 0.5) * 0.3;
    const dy = (r() - 0.5) * 0.3;
    const s = 0.12 + r() * 0.08;
    const size = 0.55 + r() * 0.2;
    const px = new Float32Array(N * N);
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const u = ((i + 0.5) / N) * 2 - 1 - dx;
        const v = ((j + 0.5) / N) * 2 - 1 - dy;
        let ink;
        if (label) {
          const inside = Math.abs(u) < size + 0.1 && Math.abs(v) < size + 0.1;
          ink = inside ? Math.max(Math.exp(-((u - v) ** 2) / (4 * s * s)), Math.exp(-((u + v) ** 2) / (4 * s * s))) : 0;
        } else ink = Math.exp(-((Math.hypot(u, v) - size) ** 2) / (2 * s * s));
        px[j * N + i] = AI.clamp(ink + r.normal() * 0.06, 0, 1);
      }
    }
    return { px, label };
  }

  /* Train the model: logistic regression with gradient descent. */
  const train = Array.from({ length: 300 }, (_, i) => picture(i % 2, rnd));
  const test = Array.from({ length: 100 }, (_, i) => picture(i % 2, rnd));
  const w = new Float32Array(N * N);
  let b = 0;
  const predict = (px) => {
    let z = b;
    for (let k = 0; k < px.length; k++) z += w[k] * px[k];
    return 1 / (1 + Math.exp(-z));
  };
  for (let epoch = 0; epoch < 60; epoch++) {
    for (const p of train) {
      const e = predict(p.px) - p.label;
      for (let k = 0; k < w.length; k++) w[k] -= 0.1 * (e * p.px[k] + 0.001 * w[k]);
      b -= 0.1 * e;
    }
  }
  const testAcc = test.filter((p) => (predict(p.px) >= 0.5 ? 1 : 0) === p.label).length / test.length;

  function attack(p, eps) {
    // Gradient of the loss to the pixels is (prediction − label) × w; FGSM steps along its sign.
    const sign = p.label ? -1 : 1;
    return p.px.map((v, k) => AI.clamp(v + eps * sign * Math.sign(w[k]), 0, 1));
  }

  // Start with the test picture that is easiest to fool (the smallest ε that flips it).
  const flipsAt = (p) => {
    for (let e = 0; e <= 0.4; e += 0.01) if ((predict(attack(p, e)) >= 0.5 ? 1 : 0) !== p.label) return e;
    return 1;
  };
  const state = { eps: 0, index: test.map((p, i) => [flipsAt(p), i]).sort((a, b) => a[0] - b[0])[0][1] };
  const cls = (label) => (label ? AI.t("fgX") : AI.t("fgO"));


  function makeImage(label) {
    const c = AI.el("canvas", { class: "ai-pixels", width: N, height: N, attrs: { role: "img", "aria-label": label } });
    return c;
  }
  function paint(canvas, values, mode) {
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(N, N);
    const c0 = AI.color.get("--ai-c0");
    const c1 = AI.color.get("--ai-c1");
    const mid = "#202225";
    let max = 0;
    if (mode === "diverging") for (const v of values) max = Math.max(max, Math.abs(v));
    values.forEach((v, k) => {
      let rgb;
      if (mode === "diverging") rgb = AI.color.diverging(v / (max || 1), c0, mid, c1);
      else {
        const g = Math.round(AI.clamp(v, 0, 1) * 255);
        rgb = [g, g, g];
      }
      img.data.set([rgb[0], rgb[1], rgb[2], 255], k * 4);
    });
    ctx.putImageData(img, 0, 0);
  }

  const views = {
    original: makeImage(""),
    noise: makeImage(""),
    adversarial: makeImage(""),
    weights: makeImage(AI.t("fgWeights")),
  };
  const says = { original: AI.el("p", { class: "ai-verdict" }), adversarial: AI.el("p", { class: "ai-verdict" }) };
  const note = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  paint(views.weights, w, "diverging");

  function verdict(node, p) {
    const label = p >= 0.5 ? 1 : 0;
    AI.fill(node, AI.t("fgSays", { cls: cls(label), pct: AI.percent(label ? p : 1 - p) }));
    node.className = "ai-verdict " + (label ? "is-c1" : "is-c0");
    return label;
  }

  function draw() {
    const p = test[state.index];
    const adv = attack(p, state.eps);
    paint(views.original, p.px);
    paint(views.adversarial, adv);
    paint(views.noise, adv.map((v, k) => 0.5 + (v - p.px[k]) * 5));
    views.original.setAttribute("aria-label", AI.t("fgPictureOf", { what: cls(p.label) }));
    views.adversarial.setAttribute("aria-label", AI.t("fgPictureOf", { what: cls(p.label) }));
    const before = verdict(says.original, predict(p.px));
    const after = verdict(says.adversarial, predict(adv));
    note.textContent = before === p.label && after !== p.label ? AI.t("fgFlipped", { cls: cls(p.label) }) : "";
  }

  const figure = (title, canvas, extra) => AI.el("figure", { class: "ai-pixel-figure" }, canvas, AI.el("figcaption", { text: title }), extra || null);
  const root = AI.el(
    "div",
    { class: "ai-stack" },
    AI.el(
      "div",
      { class: "ai-pixel-row" },
      figure(AI.t("fgOriginal"), views.original, says.original),
      AI.el("span", { class: "ai-op", text: "+", attrs: { "aria-hidden": "true" } }),
      figure(AI.t("fgNoise"), views.noise),
      AI.el("span", { class: "ai-op", text: "=", attrs: { "aria-hidden": "true" } }),
      figure(AI.t("fgAdversarial"), views.adversarial, says.adversarial)
    ),
    note,
    AI.el(
      "div",
      { class: "ai-controls ai-controls-row" },
      AI.slider({ label: AI.t("fgEpsilon"), min: 0, max: 0.4, step: 0.01, value: 0, format: (v) => AI.format(v, 2), onInput: (v) => ((state.eps = v), draw()) }),
      AI.el("div", { class: "ai-actions" }, AI.button(AI.t("fgNext"), () => ((state.index = (state.index + 1) % test.length), draw()), "btn-outline"))
    ),
    AI.el("div", { class: "ai-pixel-row" }, figure(AI.t("fgWeights"), views.weights), AI.el("p", { class: "ai-muted ai-small", text: AI.t("fgTrainAcc", { pct: AI.percent(testAcc) }) }))
  );
  draw();
  root.test = { attack, predict, test };
  return root;
};
