/*
 * viewer3d.js — a tiny 3D viewer for the component models. No libraries.
 *
 * Models (data/models.js) are lists of simple shapes. This file turns them
 * into triangles, rotates them, and draws them with flat shading into a
 * <canvas>, using a depth buffer so nearer surfaces cover farther ones.
 *
 *   const viewer = HW.createViewer(canvas);
 *   viewer.setModel(shapes);   // shapes from HW.modelFor(part)
 *
 * Interaction: drag (mouse or touch) or arrow keys to rotate. It turns slowly
 * by itself until someone touches it (not with "reduce motion" switched on).
 *
 * Shapes, all sizes in centimetres, y is up:
 *   { box: [width, height, depth], at: [x, y, z], color: "#rrggbb", rot?: [degX, degY, degZ] }
 *   { cylinder: [radius, length], axis: "x" | "y" | "z", sides?: 20, at, color, rot? }
 *   { sphere: [radiusX, radiusY, radiusZ], at, color, rot? }
 * "at" is the centre of the shape.
 */
(function () {
  /* ---------- shapes → triangles (in model space) ---------- */

  function rotateEuler(v, rot) {
    if (!rot) return v;
    let [x, y, z] = v;
    const [ax, ay, az] = rot.map((d) => (d * Math.PI) / 180);
    let c = Math.cos(ax), s = Math.sin(ax);
    [y, z] = [y * c - z * s, y * s + z * c];
    c = Math.cos(ay); s = Math.sin(ay);
    [x, z] = [x * c + z * s, -x * s + z * c];
    c = Math.cos(az); s = Math.sin(az);
    [x, y] = [x * c - y * s, x * s + y * c];
    return [x, y, z];
  }

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* A flat polygon (list of corner points) becomes a fan of triangles.
     All shapes are convex, so a face must point away from the shape's centre:
     if it points inwards, the corner order is reversed. */
  function pushPolygon(out, points, shape) {
    const color = hexToRgb(shape.color || "#888888");
    let placed = points.map((p) => {
      const r = rotateEuler(p, shape.rot);
      return [r[0] + shape.at[0], r[1] + shape.at[1], r[2] + shape.at[2]];
    });
    const [a, b, c] = placed;
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const mid = placed.reduce((m, p) => [m[0] + p[0], m[1] + p[1], m[2] + p[2]], [0, 0, 0]).map((x) => x / placed.length);
    const out_ = [mid[0] - shape.at[0], mid[1] - shape.at[1], mid[2] - shape.at[2]];
    if (n[0] * out_[0] + n[1] * out_[1] + n[2] * out_[2] < 0) placed = placed.reverse();
    // copies, because toTriangles later moves every vertex of every triangle once
    for (let i = 1; i < placed.length - 1; i++) out.push({ a: [...placed[0]], b: [...placed[i]], c: [...placed[i + 1]], color });
  }

  function boxTriangles(out, shape) {
    const [w, h, d] = shape.box.map((n) => n / 2);
    const v = (x, y, z) => [x * w, y * h, z * d];
    const faces = [
      [v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1)],     // front
      [v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1)], // back
      [v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1)],     // top
      [v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1)], // bottom
      [v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1)],     // right
      [v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1)], // left
    ];
    faces.forEach((f) => pushPolygon(out, f, shape));
  }

  function cylinderTriangles(out, shape) {
    const [r, length] = shape.cylinder;
    const sides = shape.sides || 20;
    const half = length / 2;
    // built along y, then turned to lie along x or z if asked
    const orient = (p) => (shape.axis === "x" ? [p[1], p[0], p[2]] : shape.axis === "z" ? [p[0], p[2], p[1]] : p);
    const ring = [];
    for (let i = 0; i < sides; i++) {
      const angle = (i / sides) * Math.PI * 2;
      ring.push([Math.cos(angle) * r, Math.sin(angle) * r]);
    }
    const poly = (pts) => pushPolygon(out, pts.map(orient), shape);
    poly(ring.map(([x, z]) => [x, half, z]));   // top cap
    poly(ring.map(([x, z]) => [x, -half, z]));  // bottom cap
    for (let i = 0; i < sides; i++) {
      const [x1, z1] = ring[i];
      const [x2, z2] = ring[(i + 1) % sides];
      poly([[x1, -half, z1], [x2, -half, z2], [x2, half, z2], [x1, half, z1]]);
    }
  }

  function sphereTriangles(out, shape) {
    const [rx, ry, rz] = shape.sphere;
    const rings = 10, segments = 16;
    const point = (i, j) => {
      const lat = (i / rings) * Math.PI - Math.PI / 2;
      const lon = (j / segments) * Math.PI * 2;
      return [Math.cos(lat) * Math.cos(lon) * rx, Math.sin(lat) * ry, -Math.cos(lat) * Math.sin(lon) * rz];
    };
    for (let i = 0; i < rings; i++) {
      for (let j = 0; j < segments; j++) {
        pushPolygon(out, [point(i, j), point(i, j + 1), point(i + 1, j + 1), point(i + 1, j)], shape);
      }
    }
  }

  function toTriangles(shapes) {
    const out = [];
    for (const shape of shapes) {
      if (shape.box) boxTriangles(out, shape);
      else if (shape.cylinder) cylinderTriangles(out, shape);
      else if (shape.sphere) sphereTriangles(out, shape);
    }
    // centre the model and remember its size, so every model fills the view
    let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    for (const t of out) for (const p of [t.a, t.b, t.c]) for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], p[k]);
      max[k] = Math.max(max[k], p[k]);
    }
    const centre = min.map((m, k) => (m + max[k]) / 2);
    let radius = 0;
    for (const t of out) for (const p of [t.a, t.b, t.c]) {
      for (let k = 0; k < 3; k++) p[k] -= centre[k];
      radius = Math.max(radius, Math.hypot(p[0], p[1], p[2]));
    }
    for (const t of out) {
      // face normal (for lighting and to skip faces that point away)
      const u = [t.b[0] - t.a[0], t.b[1] - t.a[1], t.b[2] - t.a[2]];
      const v = [t.c[0] - t.a[0], t.c[1] - t.a[1], t.c[2] - t.a[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const len = Math.hypot(n[0], n[1], n[2]) || 1;
      t.n = [n[0] / len, n[1] / len, n[2] / len];
    }
    return { triangles: out, radius: radius || 1 };
  }

  /* ---------- the viewer ---------- */

  const LIGHT = normalize([-0.45, 0.75, 0.55]); // from the upper left, towards the viewer
  const FILL = normalize([0.6, -0.2, 0.4]);

  function normalize(v) {
    const l = Math.hypot(v[0], v[1], v[2]);
    return v.map((n) => n / l);
  }

  HW.createViewer = function (canvas) {
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let model = { triangles: [], radius: 1 };
    let yaw = -0.6, pitch = 0.5;   // radians
    let autoSpin = !reduceMotion;
    let lastTime = 0;
    let frame = null;
    let dirty = true;
    let image, pixels, depth, width = 0, height = 0;

    function resize() {
      const ratio = Math.max(window.devicePixelRatio || 1, 1.5);
      const w = Math.round(canvas.clientWidth * ratio);
      const h = Math.round(canvas.clientHeight * ratio);
      if (w === width && h === height) return;
      width = canvas.width = w;
      height = canvas.height = h;
      if (!w || !h) return;
      image = ctx.createImageData(w, h);
      pixels = new Uint32Array(image.data.buffer);
      depth = new Float32Array(w * h);
      dirty = true;
    }

    function draw() {
      resize();
      if (!width || !height) return;
      pixels.fill(0);
      depth.fill(Infinity);

      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const rot = (p) => {
        const x = p[0] * cy + p[2] * sy;
        const z1 = -p[0] * sy + p[2] * cy;
        const y = p[1] * cp - z1 * sp;
        const z = p[1] * sp + z1 * cp;
        return [x, y, z];
      };
      const scale = (Math.min(width, height) * 0.46) / model.radius;
      const camera = model.radius * 4;  // distance: a little perspective
      const project = (p) => {
        const f = camera / (camera - p[2]);
        return [width / 2 + p[0] * scale * f, height / 2 - p[1] * scale * f, -p[2]];
      };

      for (const t of model.triangles) {
        const n = rot(t.n);
        if (n[2] <= 0) continue; // facing away from the viewer
        const light = 0.38 + 0.62 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2])
          + 0.15 * Math.max(0, n[0] * FILL[0] + n[1] * FILL[1] + n[2] * FILL[2]);
        const r = Math.min(255, t.color[0] * light), g = Math.min(255, t.color[1] * light), b = Math.min(255, t.color[2] * light);
        const colour = (255 << 24) | (b << 16) | (g << 8) | r; // ImageData is RGBA in memory: little-endian ABGR
        fillTriangle(project(rot(t.a)), project(rot(t.b)), project(rot(t.c)), colour);
      }
      ctx.putImageData(image, 0, 0);
      dirty = false;
    }

    /* Scan every pixel in the triangle's bounding box; keep it if it is inside and nearer. */
    function fillTriangle(a, b, c, colour) {
      const minX = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0])));
      const maxX = Math.min(width - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
      const minY = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1])));
      const maxY = Math.min(height - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      if (Math.abs(area) < 1e-9) return;
      for (let y = minY; y <= maxY; y++) {
        const py = y + 0.5;
        for (let x = minX; x <= maxX; x++) {
          const px = x + 0.5;
          const w0 = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area;
          const w1 = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const z = w0 * a[2] + w1 * b[2] + w2 * c[2];
          const i = y * width + x;
          if (z < depth[i]) {
            depth[i] = z;
            pixels[i] = colour;
          }
        }
      }
    }

    function loop(time) {
      frame = null;
      if (!canvas.isConnected) return;
      const dt = lastTime ? Math.min(0.05, (time - lastTime) / 1000) : 0;
      lastTime = time;
      if (autoSpin) {
        yaw += dt * 0.5;
        dirty = true;
      }
      if (dirty) draw();
      if (autoSpin) request();
    }

    function request() {
      if (!frame) frame = requestAnimationFrame(loop);
    }

    function stopSpin() {
      autoSpin = false;
      lastTime = 0;
    }

    /* drag to rotate */
    let drag = null;
    canvas.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
      stopSpin();
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      yaw += (e.clientX - drag.x) * 0.012;
      pitch = HW.clamp(pitch + (e.clientY - drag.y) * 0.012, -1.4, 1.4);
      drag = { x: e.clientX, y: e.clientY };
      dirty = true;
      request();
    });
    const endDrag = () => (drag = null);
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    /* arrow keys rotate too */
    canvas.addEventListener("keydown", (e) => {
      const step = 0.15;
      if (e.key === "ArrowLeft") yaw -= step;
      else if (e.key === "ArrowRight") yaw += step;
      else if (e.key === "ArrowUp") pitch = HW.clamp(pitch - step, -1.4, 1.4);
      else if (e.key === "ArrowDown") pitch = HW.clamp(pitch + step, -1.4, 1.4);
      else return;
      e.preventDefault();
      stopSpin();
      dirty = true;
      request();
    });

    if (window.ResizeObserver) new ResizeObserver(() => { dirty = true; request(); }).observe(canvas);

    return {
      setModel(shapes) {
        model = toTriangles(shapes);
        dirty = true;
        request();
      },
      spin() {
        if (!reduceMotion) autoSpin = true;
        request();
      },
    };
  };
})();
