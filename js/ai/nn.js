/*
 * nn.js: a small neural network (multi-layer perceptron) with backpropagation, in plain
 * JavaScript. Small enough to read: this is really how networks learn, only much smaller.
 *
 *   const net = AI.nn.create({ sizes: [2, 4, 4, 1], activation: "tanh", seed: 1 })
 *   net.forward([x, y]) → { output, layers }   layers[i] = activations of layer i (layer 0 = input)
 *   net.train(points, { rate, l2, batch })     one epoch of mini-batch gradient descent;
 *                                               points = [{ x: [..], y: 0 or 1 }] → average loss
 *   net.loss(points) / net.accuracy(points)
 *   net.weights[l][j][i]  weight from neuron i in layer l to neuron j in layer l+1
 *   net.biases[l][j]
 *
 * Output: one neuron with a sigmoid, read as "the chance this point is class 1".
 * Loss: binary cross-entropy. Learning: gradient descent with backpropagation [Rumelhart 1986].
 */
window.AI = window.AI || {};

(function () {
  const ACTIVATIONS = {
    tanh: { f: Math.tanh, d: (y) => 1 - y * y },
    relu: { f: (x) => (x > 0 ? x : 0), d: (y) => (y > 0 ? 1 : 0) },
    sigmoid: { f: (x) => 1 / (1 + Math.exp(-x)), d: (y) => y * (1 - y) },
    linear: { f: (x) => x, d: () => 1 },
    step: { f: (x) => (x >= 0 ? 1 : 0), d: () => 0 },
  };
  const sigmoid = ACTIVATIONS.sigmoid.f;

  function create({ sizes, activation, seed }) {
    const rnd = AI.rng(seed || 1);
    const act = ACTIVATIONS[activation] || ACTIVATIONS.tanh;
    const weights = [];
    const biases = [];
    for (let l = 0; l < sizes.length - 1; l++) {
      // Xavier/He-style start: small random weights, scaled to the number of inputs.
      const scale = Math.sqrt((activation === "relu" ? 2 : 1) / sizes[l]);
      weights.push(Array.from({ length: sizes[l + 1] }, () => Array.from({ length: sizes[l] }, () => rnd.normal() * scale)));
      biases.push(Array.from({ length: sizes[l + 1] }, () => (activation === "relu" ? 0.1 : 0)));
    }

    const net = {
      sizes,
      activation,
      weights,
      biases,
      epochs: 0,

      forward(input) {
        const layers = [input];
        let current = input;
        for (let l = 0; l < weights.length; l++) {
          const last = l === weights.length - 1;
          const next = new Array(weights[l].length);
          for (let j = 0; j < weights[l].length; j++) {
            let sum = biases[l][j];
            const w = weights[l][j];
            for (let i = 0; i < current.length; i++) sum += w[i] * current[i];
            next[j] = last ? sigmoid(sum) : act.f(sum);
          }
          layers.push(next);
          current = next;
        }
        return { output: current[0], layers };
      },

      /* One pass over the data in small batches. Returns the average loss of this epoch. */
      train(points, { rate, l2, batch }) {
        const order = points.map((_, i) => i);
        for (let i = order.length - 1; i > 0; i--) {
          const j = rnd.int(i + 1);
          [order[i], order[j]] = [order[j], order[i]];
        }
        const size = batch || 10;
        let total = 0;
        for (let start = 0; start < order.length; start += size) {
          const gw = weights.map((layer) => layer.map((row) => row.map(() => 0)));
          const gb = biases.map((layer) => layer.map(() => 0));
          const chunk = order.slice(start, start + size);
          for (const index of chunk) {
            const p = points[index];
            const { output, layers } = net.forward(p.x);
            total += lossOf(output, p.y);
            // Backpropagation: the error at the output, then layer by layer back to the input.
            let delta = [output - p.y]; // derivative of cross-entropy + sigmoid
            for (let l = weights.length - 1; l >= 0; l--) {
              const below = layers[l];
              for (let j = 0; j < delta.length; j++) {
                gb[l][j] += delta[j];
                for (let i = 0; i < below.length; i++) gw[l][j][i] += delta[j] * below[i];
              }
              if (l > 0) {
                const next = new Array(below.length).fill(0);
                for (let i = 0; i < below.length; i++) {
                  let sum = 0;
                  for (let j = 0; j < delta.length; j++) sum += weights[l][j][i] * delta[j];
                  next[i] = sum * act.d(below[i]);
                }
                delta = next;
              }
            }
          }
          // Gradient descent: take a small step downhill (and shrink weights a bit for L2).
          const n = chunk.length;
          for (let l = 0; l < weights.length; l++) {
            for (let j = 0; j < weights[l].length; j++) {
              for (let i = 0; i < weights[l][j].length; i++) weights[l][j][i] -= rate * (gw[l][j][i] / n + (l2 || 0) * weights[l][j][i]);
              biases[l][j] -= rate * (gb[l][j] / n);
            }
          }
        }
        net.epochs += 1;
        return total / Math.max(1, points.length);
      },

      loss(points) {
        let total = 0;
        for (const p of points) total += lossOf(net.forward(p.x).output, p.y);
        return total / Math.max(1, points.length);
      },

      accuracy(points) {
        let right = 0;
        for (const p of points) if ((net.forward(p.x).output >= 0.5 ? 1 : 0) === p.y) right += 1;
        return right / Math.max(1, points.length);
      },
    };
    return net;
  }

  function lossOf(output, target) {
    const o = Math.min(1 - 1e-7, Math.max(1e-7, output));
    return -(target * Math.log(o) + (1 - target) * Math.log(1 - o));
  }

  AI.nn = { create, ACTIVATIONS, loss: lossOf };
})();
