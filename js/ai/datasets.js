/*
 * datasets.js: 2D points with a class (0 or 1), for the neuron, the network trainer and the
 * bias lab. Coordinates run from -1 to 1.
 *
 *   AI.data.make(kind, { n, noise, labelNoise, missing, imbalance, seed }) → [{ x: [x, y], y }]
 *     kind:       "blobs" | "xor" | "circle" | "spiral" | "moons"
 *     noise:      0..1, how much the points scatter
 *     labelNoise: 0..1, share of points that get the wrong class (mistakes in the data)
 *     missing:    true: no training points on the right side (a gap in the data)
 *     imbalance:  0..1, share of class-1 points that is left out
 *   AI.data.KINDS
 */
window.AI = window.AI || {};

(function () {
  const KINDS = ["blobs", "xor", "circle", "moons", "spiral"];

  function point(kind, rnd, noise) {
    const j = () => rnd.normal() * noise;
    const y = rnd() < 0.5 ? 0 : 1;
    switch (kind) {
      case "blobs": {
        const c = y ? [0.45, 0.4] : [-0.45, -0.35];
        return { x: [c[0] + rnd.normal() * (0.2 + noise * 0.6), c[1] + rnd.normal() * (0.2 + noise * 0.6)], y };
      }
      case "xor": {
        let a = rnd() * 2 - 1;
        let b = rnd() * 2 - 1;
        if (Math.abs(a) < 0.08) a += a < 0 ? -0.08 : 0.08;
        if (Math.abs(b) < 0.08) b += b < 0 ? -0.08 : 0.08;
        return { x: [a + j() * 0.5, b + j() * 0.5], y: a * b > 0 ? 1 : 0 };
      }
      case "circle": {
        const r = y ? 0.65 + rnd() * 0.3 : rnd() * 0.4;
        const t = rnd() * Math.PI * 2;
        return { x: [r * Math.cos(t) + j() * 0.6, r * Math.sin(t) + j() * 0.6], y };
      }
      case "moons": {
        const t = rnd() * Math.PI;
        const x = y ? [1 - Math.cos(t) - 0.5, 0.25 - Math.sin(t) + 0.1] : [Math.cos(t) - 0.5, Math.sin(t) - 0.15];
        return { x: [x[0] * 0.75 + j() * 0.6, x[1] * 0.75 + j() * 0.6], y };
      }
      case "spiral": {
        const r = rnd() * 0.9 + 0.05;
        const t = r * 2.4 * Math.PI + (y ? Math.PI : 0);
        return { x: [r * Math.cos(t) + j() * 0.4, r * Math.sin(t) + j() * 0.4], y };
      }
      default:
        return { x: [0, 0], y };
    }
  }

  function make(kind, options) {
    const o = Object.assign({ n: 200, noise: 0.15, labelNoise: 0, missing: false, imbalance: 0, seed: 1 }, options);
    const rnd = AI.rng(o.seed);
    const points = [];
    let guard = 0;
    while (points.length < o.n && guard++ < o.n * 50) {
      const p = point(kind, rnd, o.noise);
      p.x = p.x.map((v) => AI.clamp(v, -1, 1));
      if (o.missing && p.x[0] > 0.15) continue;
      if (o.imbalance && p.y === 1 && rnd() < o.imbalance) continue;
      if (o.labelNoise && rnd() < o.labelNoise) {
        p.y = 1 - p.y;
        p.flipped = true;
      }
      points.push(p);
    }
    return points;
  }

  AI.data = { make, KINDS };
})();
