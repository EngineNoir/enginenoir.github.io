/*
 * labs.js: the drawings and interactive labs of "Godot in depth".
 *
 *   { t: "figure", fig: "<name>", caption }                      a drawing (FIGURES)
 *   { t: "lab", id, lab: "<name>", title, text, tryThis? }       a lab (LABS)
 *
 * GDLab holds the calculations, without any page: tools/godot-record.js compares them with what the
 * real engine does (GDLab.checks: the cases, tools/godot-tests/labs.gd: the comparison). The kit
 * (sliders, read-outs) is a small copy of the one in js/electronics/labs.js, with the same styles
 * (css/electronics/electronics.css, classes el-).
 */
var GDLab = {
  /* start speed and gravity for a jump of `height` pixels that reaches its top after `time` seconds */
  jump: (height, time) => ({ speed: (2 * height) / time, gravity: (2 * height) / (time * time) }),
  /* the same jump in steps, as the script of lesson 2 does it: heights after each tick, until the floor */
  path(speed, gravity, ticks = 60) {
    const dt = 1 / ticks;
    const out = [0];
    let v = speed;
    let y = v * dt; // the tick of the jump: still on the floor, so no gravity yet
    while (y > 0 && out.length < 10000) {
      out.push(y);
      v -= gravity * dt;
      y += v * dt;
    }
    return out;
  },

  /* how fast you go with this input: as it is, normalized, and limited to 1 */
  diagonal(x, y) {
    const length = Math.hypot(x, y);
    return { raw: length, normalized: length ? 1 : 0, limited: Math.min(length, 1) };
  },

  /* following a target at 1, from 0, during `seconds`: the place after each frame */
  follow(mode, speed, fps, seconds = 1) {
    const part = mode === "frame" ? speed / 60 : mode === "delta" ? speed / fps : 1 - Math.exp(-speed / fps);
    const out = [0];
    for (let i = 0; i < Math.round(fps * seconds); i++) out.push(out[i] + (1 - out[i]) * part);
    return out;
  },

  /* the easing curves of Tween (Robert Penner's): t from 0 to 1 */
  ease(trans, ease, t) {
    const back = 1.70158;
    const bounce = (x) => (x < 1 / 2.75 ? 7.5625 * x * x : x < 2 / 2.75 ? 7.5625 * (x - 1.5 / 2.75) ** 2 + 0.75 : x < 2.5 / 2.75 ? 7.5625 * (x - 2.25 / 2.75) ** 2 + 0.9375 : 7.5625 * (x - 2.625 / 2.75) ** 2 + 0.984375);
    const IN = {
      linear: (x) => x, sine: (x) => 1 - Math.cos((x * Math.PI) / 2), quad: (x) => x * x, cubic: (x) => x ** 3,
      back: (x) => x * x * ((back + 1) * x - back), bounce: (x) => 1 - bounce(1 - x),
      elastic: (x) => (x === 0 || x === 1 ? x : -(2 ** (10 * x - 10)) * Math.sin((x * 10 - 10.75) * ((2 * Math.PI) / 3))),
    }[trans];
    return ease === "in" ? IN(t) : 1 - IN(1 - t);
  },

  /* the volume of a slider from 0 to 1, in decibels */
  decibels: (value) => (value > 0 ? 20 * Math.log10(value) : -Infinity),

  /* a control in a parent of `width`, with 20 pixels at the sides where it is attached; w is its own width */
  anchors(kind, width, w = 160) {
    const [al, ar, ol, or] = { left: [0, 0, 20, 20 + w], right: [1, 1, -20 - w, -20], centre: [0.5, 0.5, -w / 2, w / 2], full: [0, 1, 20, -20] }[kind];
    return { al, ar, ol, or, x: al * width + ol, size: (ar - al) * width + or - ol };
  },

  /* does a body with this mask notice one in this layer? (bits) */
  notices: (mask, layer) => (mask & layer) !== 0,

  /* the part of the players that still has nothing after n tries; pity: a sure prize at that try (0: never) */
  unlucky: (chance, n, pity) => (pity && n >= pity ? 0 : (1 - chance) ** n),

  /* the places of a bullet (its middle), one per tick, and whether one of them touches the wall */
  tunnel(speed, ticks, wall, start, bullet = 8, at = 300) {
    const step = speed / ticks;
    const places = [];
    for (let x = start; x < at + wall + bullet + step; x += step) places.push(x);
    return { step, places, hit: places.some((x) => x + bullet / 2 > at && x - bullet / 2 < at + wall) };
  },

  /* what the lines of the shader lab make of one pixel: [red, green, blue] */
  PIXELS: {
    uv: { line: () => "COLOR = vec4(UV, 0.0, 1.0);", f: (u, v) => [u, v, 0] },
    step: { line: (k) => `COLOR = vec4(vec3(step(${k}, UV.x)), 1.0);`, f: (u, v, k) => Array(3).fill(u < k ? 0 : 1) },
    smoothstep: { line: (k) => `COLOR = vec4(vec3(smoothstep(${k} - 0.2, ${k} + 0.2, UV.x)), 1.0);`, f: (u, v, k) => { const t = Math.min(1, Math.max(0, (u - k + 0.2) / 0.4)); return Array(3).fill(t * t * (3 - 2 * t)); } },
    circle: { line: (k) => `COLOR = vec4(vec3(step(distance(UV, vec2(0.5)), ${k})), 1.0);`, f: (u, v, k) => Array(3).fill(k < Math.hypot(u - 0.5, v - 0.5) ? 0 : 1) },
    waves: { line: (k) => `COLOR = vec4(vec3(0.5 + 0.5 * sin(UV.x * 40.0 * ${k})), 1.0);`, f: (u, v, k) => Array(3).fill(0.5 + 0.5 * Math.sin(u * 40 * k)) },
  },

  /* cases with the lab's answers, for tools/godot-tests/labs.gd */
  checks() {
    const L = GDLab;
    const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    const N = 24;
    return {
      diagonal: [[1, 1], [0.5, 0], [0, 0], [0.6, -0.8], [-1, 0.3]].map(([x, y]) => ({ x, y, ...L.diagonal(x, y) })),
      follow: ["frame", "delta", "exp"].flatMap((mode) => [[5, 30], [15, 12], [3, 144]].map(([speed, fps]) => ({ mode, speed, fps, end: L.follow(mode, speed, fps).pop() }))),
      ease: ["linear", "sine", "quad", "cubic", "back", "bounce", "elastic"].flatMap((trans) => ["in", "out"].map((ease) => ({ trans, ease, values: range(11, (i) => L.ease(trans, ease, i / 10)) }))),
      volume: [1, 0.5, 0.25, 0.01].map((value) => ({ value, db: L.decibels(value) })),
      anchors: ["left", "right", "centre", "full"].flatMap((kind) => [300, 640, 1111].map((width) => ({ width, ...L.anchors(kind, width) }))),
      masks: range(16, (i) => ({ mask: i % 8, layer: 1 << (i % 3), notices: L.notices(i % 8, 1 << (i % 3)) })),
      tunnel: range(14, (i) => { const c = { speed: 700 + i * 377, ticks: i % 2 ? 60 : 120, wall: 8 + (i % 4) * 8, start: ((i * 13) % 50) + 0.4 }; return { ...c, hit: L.tunnel(c.speed, c.ticks, c.wall, c.start).hit }; }),
      pixels: Object.keys(L.PIXELS).flatMap((kind) => ["0.3", "0.45"].map((k) => ({ kind, line: L.PIXELS[kind].line(k), size: N, colors: range(N, (i) => L.PIXELS[kind].f((i + 0.5) / N, (((i * 7) % N) + 0.5) / N, Number(k))) }))),
    };
  },
};

(function () {
  if (typeof document === "undefined") return; // loaded by the tool
  const { el } = Course;
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, attrs, ...children) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) node.setAttribute(k, v);
    node.append(...children.flat(Infinity).filter((c) => c != null));
    return node;
  };
  const path = (d, cls) => s("path", { d, class: cls || "el-line" });
  const text = (x, y, t, anchor, cls) => s("text", { x, y, "text-anchor": anchor || "middle", class: cls || "el-label" }, t);
  const box = (x, y, w, h, title, sub) => [s("rect", { x, y, width: w, height: h, class: "el-box" }), text(x + w / 2, y + h / 2 + (sub ? -3 : 5), title), sub ? text(x + w / 2, y + h / 2 + 15, sub, null, "el-value") : null];
  const arrow = (x, y, angle) => s("path", { d: "M0 0L-10 -5L-10 5Z", transform: `translate(${x} ${y}) rotate(${angle})`, class: "el-dot" });
  const svg = (w, h, label, ...children) => s("svg", { viewBox: `0 0 ${w} ${h}`, width: w, role: "img", "aria-label": label, class: "el-svg" }, children);

  const FIGURES = {
    tree: () => svg(600, 250, "A scene tree: Level has the children Floor, Player and Coins. Player has a Sprite2D and a CollisionShape2D. Coins has three coins.",
      path("M300 60V85M95 110V85H505V110M300 85V110M300 150V175M235 200V175H365V200M505 150V200"),
      box(230, 20, 140, 40, "Level"), box(25, 110, 140, 40, "Floor"), box(230, 110, 140, 40, "Player"), box(435, 110, 140, 40, "Coins"),
      box(165, 200, 120, 34, "Sprite2D"), box(295, 200, 145, 34, "CollisionShape2D"), box(450, 200, 110, 34, "3 coins")),

    axes: () => svg(420, 230, "The screen: x grows to the right and y grows downwards, so up is negative y",
      s("rect", { x: 70, y: 40, width: 300, height: 170, class: "el-box" }), path("M70 40H335M70 40V185"), arrow(345, 40, 0), arrow(70, 195, 90),
      text(62, 30, "(0, 0)", null, "el-value"), text(357, 30, "x", "start"), text(52, 198, "y", "end"),
      path("M220 130V80", "el-signal"), s("path", { d: "M0 0L-10 -5L-10 5Z", transform: "translate(220 75) rotate(-90)", class: "el-marker" }), s("circle", { cx: 220, cy: 135, r: 6, class: "el-marker" }),
      text(234, 88, "up: velocity.y = -600", "start", "el-value")),

    messages: () => svg(620, 250, "The level calls a function of the HUD, and coins send a signal to the level. Coins and HUD do not know each other.",
      box(230, 20, 160, 50, "Level", "keeps the score"), box(40, 170, 160, 50, "Coin", "knows its value"), box(420, 170, 160, 50, "HUD", "knows its label"),
      path("M120 170L262 78", "el-cross"), arrow(268, 74, -33), path("M358 72L492 162"), arrow(500, 167, 34),
      text(170, 112, "signal: collected(1)", "end", "el-value"), text(450, 112, "call: show_score(3)", "start", "el-value")),

    vector: () => svg(480, 260, "An arrow from the enemy to the player, 300 to the right and 400 down, with length 500. A short arrow in the same direction has length 1.",
      path("M110 40V220H245", "el-cross"), text(100, 135, "400", "end", "el-value"), text(178, 240, "300", null, "el-value"),
      path("M110 40L239 212", "el-signal"), s("path", { d: "M0 0L-12 -6L-12 6Z", transform: "translate(245 220) rotate(53)", class: "el-marker" }),
      path("M110 40L140 80", "el-link"), text(150, 66, "direction, length 1", "start"), text(190, 130, "player - enemy, length 500", "start"),
      s("circle", { cx: 110, cy: 40, r: 6, class: "el-dot" }), text(100, 30, "enemy", "end"), s("circle", { cx: 250, cy: 226, r: 6, class: "el-dot" }), text(266, 231, "player", "start")),

    states: () => svg(600, 210, "Two states. PATROL changes to CHASE when the enemy sees the player, and back when it loses sight. In PATROL the enemy turns around at an edge or a wall.",
      box(60, 90, 150, 60, "PATROL", "walks, turns around"), box(400, 90, 150, 60, "CHASE", "runs to the player"),
      path("M210 105H388"), arrow(398, 105, 0), text(305, 95, "sees the player", null, "el-value"),
      path("M400 137H222"), arrow(212, 137, 180), text(305, 158, "no longer sees them", null, "el-value"),
      path("M110 90V50H160V78"), arrow(160, 88, 90), text(135, 38, "edge or wall", null, "el-value")),

    autoload: () => svg(560, 230, "The root has two children: the autoload Game, that stays, and the current scene, that is replaced. Level 1 makes room for level 2.",
      path("M280 60V85M130 110V85H410V110"), box(210, 20, 140, 40, "root"), box(50, 110, 160, 50, "Game", "stays"), box(330, 110, 160, 50, "Level", "current scene"),
      text(410, 185, "change_scene_to_file", null, "el-value"), text(410, 205, "replaces only this side", null, "el-value")),

    axes3d: () => svg(460, 260, "The axes in 3D: x to the right, y up, and z towards you, so that forward is negative z",
      path("M200 170H370"), arrow(380, 170, 0), text(392, 175, "x: right", "start"),
      path("M200 170V40"), arrow(200, 30, -90), text(214, 40, "y: up", "start"),
      path("M200 170L122 230"), arrow(114, 236, 142), text(104, 250, "z: back, towards you", "start", "el-value"),
      path("M200 170L270 116", "el-signal"), s("path", { d: "M0 0L-12 -6L-12 6Z", transform: "translate(278 110) rotate(-38)", class: "el-marker" }), text(288, 106, "-z: forward", "start")),
  };

  const LABS = {
    frames(ui) {
      const fps = ui.slider("Frames per second", { min: 10, max: 144, step: 1, value: 30, show: (v) => `${v}` });
      const speed = ui.slider("Speed you want", { min: 60, max: 480, step: 60, value: 300, show: (v) => `${v} px/s` });
      return () => {
        const perFrame = speed() / 60; // tuned on a 60 fps screen
        const without = perFrame * fps();
        const X = (px) => 30 + (px / 1200) * 530;
        const track = (y, step, label) => [text(30, y - 16, label, "start", "el-value"), path(`M30 ${y}H560`, "el-grid"),
          Array.from({ length: fps() + 1 }, (_, i) => path(`M${X(i * step).toFixed(1)} ${y - 6}V${y + 6}`, "el-signal")), s("circle", { cx: X(fps() * step), cy: y, r: 7, class: "el-marker" })];
        ui.draw(svg(590, 165, `After one second at ${fps()} frames per second: ${Math.round(without)} pixels without delta, ${speed()} pixels with delta`,
          track(50, perFrame, `position.x += ${perFrame}`), track(115, speed() / fps(), `position.x += ${speed()} * delta`),
          path(`M${X(speed())} 20V135`, "el-cross"), text(X(speed()), 155, "where it should be", null, "el-value")));
        ui.out([["delta", (1 / fps()).toFixed(4) + " s"], ["Without delta, after 1 s", Math.round(without) + " px", Math.abs(without - speed()) > 1 ? "bad" : "good"], ["With delta, after 1 s", speed() + " px", "good"]]);
        const factor = fps() / 60;
        ui.say(fps() === 60 ? "At exactly 60 frames per second both are right. That is why this bug hides on the computer of the person who wrote it." : factor > 1 ? `Without \`delta\` the game runs ${factor.toFixed(1)} times too fast on this screen.` : `Without \`delta\` the game runs at ${Math.round(factor * 100)}% of its speed on this computer.`);
      };
    },

    jump(ui) {
      const height = ui.slider("Jump height", { min: 20, max: 300, step: 5, value: 120, show: (v) => `${v} px` });
      const time = ui.slider("Time to the top", { min: 0.15, max: 0.8, step: 0.05, value: 0.4, show: (v) => `${v.toFixed(2)} s` });
      const run = ui.slider("Running speed", { min: 50, max: 600, step: 10, value: 300, show: (v) => `${v} px/s` });
      return () => {
        const j = GDLab.jump(height(), time());
        const ticks = GDLab.path(j.speed, j.gravity);
        const peak = Math.max(...ticks);
        const air = ticks.length / 60;
        const gap = air * run();
        const scale = Math.min(500 / gap, 170 / peak);
        const X = (i) => 40 + (i / 60) * run() * scale;
        const Y = (h) => 200 - h * scale;
        ui.draw(svg(590, 235, `The path of the jump: ${Math.round(peak)} pixels high and ${Math.round(gap)} pixels far`,
          path("M20 200H570", "el-axis"), path(`M20 ${Y(height())}H570`, "el-cross"), text(566, Y(height()) - 6, `${height()} px`, "end", "el-value"),
          path("M" + [...ticks, 0].map((h, i) => `${X(i).toFixed(1)} ${Y(h).toFixed(1)}`).join("L"), "el-signal"),
          ticks.map((h, i) => (i % 3 ? null : s("circle", { cx: X(i), cy: Y(h), r: 3, class: "el-marker" }))),
          text(40, 224, "one dot = 3 physics ticks", "start", "el-value")));
        ui.out([["jump_velocity", (-j.speed).toFixed(0) + " px/s"], ["gravity", j.gravity.toFixed(0) + " px/s²"], ["Height really reached", peak.toFixed(0) + " px"], ["Time in the air", air.toFixed(2) + " s"], ["Distance covered in the air", Math.round(gap) + " px"]]);
        ui.say(time() < 0.25 ? "Very snappy. Players have little time to steer in the air." : time() > 0.6 ? "Floaty, like on the moon. Good for a slow, dreamy game." : "Somewhere in the range where many platformers feel comfortable. Play it to decide.");
      };
    },

    diagonal(ui) {
      const x = ui.slider("Input x", { min: -1, max: 1, step: 0.05, value: 1, show: (v) => v.toFixed(2) });
      const y = ui.slider("Input y", { min: -1, max: 1, step: 0.05, value: 0.6, show: (v) => v.toFixed(2) });
      return () => {
        const d = GDLab.diagonal(x(), y());
        const [cx, cy, r] = [150, 145, 85];
        const tip = (k) => [cx + x() * r * k, cy + y() * r * k];
        const [rx, ry] = tip(1);
        const [lx, ly] = tip(d.raw ? d.limited / d.raw : 0);
        ui.draw(svg(480, 290, `Input ${x()}, ${y()}: speed ${d.raw.toFixed(2)} without a limit, ${d.limited.toFixed(2)} with one`,
          path(`M${cx - 110} ${cy}H${cx + 110}M${cx} ${cy - 110}V${cy + 110}`, "el-grid"), s("circle", { cx, cy, r, class: "el-cross" }), s("rect", { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, class: "el-axis" }),
          path(`M${cx} ${cy}L${rx} ${ry}`, "el-cross"), s("circle", { cx: rx, cy: ry, r: 5, class: "el-hole" }), path(`M${cx} ${cy}L${lx} ${ly}`, "el-signal"), s("circle", { cx: lx, cy: ly, r: 7, class: "el-marker" }),
          s("circle", { cx: 295, cy: 115, r: 5, class: "el-hole" }), text(310, 120, "your input as it is", "start", "el-value"), s("circle", { cx: 295, cy: 145, r: 7, class: "el-marker" }), text(310, 150, "limited to 1", "start", "el-value")));
        const percent = (v) => `${Math.round(v * 100)}%`;
        ui.out([["As it is", percent(d.raw) + " speed", d.raw > 1.005 ? "bad" : null], ["`normalized()`", percent(d.normalized) + " speed", d.raw > 0 && d.raw < 0.995 ? "bad" : null], ["`limit_length(1.0)`", percent(d.limited) + " speed", "good"]]);
        ui.say(d.raw > 1.005 ? "Without a limit you are too fast here. `get_vector` has the limit built in." : d.raw > 0 && d.raw < 0.995 ? "`normalized()` makes every small push full speed, so a stick becomes a switch. A limit leaves it alone." : d.raw ? "Exactly on the circle: all three are the same." : "No input, no movement.");
      };
    },

    smooth(ui) {
      const mode = ui.select("How", [["frame", "a fixed part per frame"], ["delta", "speed × delta"], ["exp", "1 - exp(-speed × delta)"]], "frame");
      const a = ui.slider("Computer A", { min: 10, max: 144, step: 1, value: 30, show: (v) => `${v} fps` });
      const b = ui.slider("Computer B", { min: 10, max: 144, step: 1, value: 144, show: (v) => `${v} fps` });
      const speed = ui.slider("Speed", { min: 1, max: 15, step: 0.5, value: 4, show: (v) => `${v}` });
      return () => {
        const X = (t) => 40 + t * 480;
        const Y = (v) => 210 - v * 150;
        const points = (fps) => GDLab.follow(mode(), speed(), fps()).map((v, i) => [X(i / fps()), Y(v)]);
        const line = (p) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
        const [pa, pb] = [points(a), points(b)];
        const after = (fps) => GDLab.follow(mode(), speed(), fps(), 0.5).pop();
        const [va, vb] = [after(a), after(b)];
        ui.draw(svg(560, 245, `Following a target for one second: after half a second computer A is at ${Math.round(va * 100)} percent and computer B at ${Math.round(vb * 100)} percent`,
          path("M40 210H520", "el-axis"), path(`M40 ${Y(1)}H520`, "el-cross"), text(516, Y(1) - 8, "target", "end", "el-value"), text(280, 236, "one second", null, "el-value"),
          path(line(pb), "el-link"), path(line(pa), "el-signal"), pa.map(([x, y]) => s("circle", { cx: x, cy: y, r: 3.5, class: "el-marker" }))));
        const same = Math.abs(va - vb) < 0.015;
        ui.out([["A after half a second (blue dots)", Math.round(va * 100) + "%", same ? "good" : "bad"], ["B after half a second (yellow line)", Math.round(vb * 100) + "%", same ? "good" : "bad"]]);
        const wild = mode() === "delta" && speed() / Math.min(a(), b()) > 1;
        ui.say(wild ? "`speed × delta` is more than 1 here, so it jumps **past** the target, and back again. That can shake your whole screen." : mode() === "exp" ? "The same on every computer. That is the whole point of `exp`." : same ? "Almost the same, with these two frame rates." : mode() === "frame" ? "The fast computer takes more steps, so it arrives much earlier." : "Closer together, but not the same. With few frames per second the steps are too big.");
      };
    },

    masks(ui) {
      const NAMES = [["world", 1], ["player", 2], ["enemy", 4]];
      const layers = [["2", "player"], ["4", "enemy"], ["1", "world"], ["0", "nothing"]];
      const masks = Array.from({ length: 8 }, (_, i) => [String(i), NAMES.filter(([, bit]) => i & bit).map(([n]) => n).join(" + ") || "nothing"]);
      const la = ui.select("A: layer (I am)", layers, "2");
      const ma = ui.select("A: mask (I look for)", masks, "5");
      const lb = ui.select("B: layer (I am)", layers, "4");
      const mb = ui.select("B: mask (I look for)", masks, "3");
      return () => {
        const ab = GDLab.notices(+ma(), +lb());
        const ba = GDLab.notices(+mb(), +la());
        const wall = [GDLab.notices(+ma(), 1), GDLab.notices(+mb(), 1)];
        const yes = (v) => (v ? "yes" : "no");
        ui.draw(svg(540, 170, `A ${ab ? "notices" : "does not notice"} B, and B ${ba ? "notices" : "does not notice"} A`,
          box(60, 50, 130, 60, "A", "walks right"), box(350, 50, 130, 60, "B", "walks left"),
          path("M190 68H338", ab ? "el-signal" : "el-cross"), arrow(348, 68, 0), text(270, 58, ab ? "A stops at B" : "A walks through B", null, "el-value"),
          path("M350 95H202", ba ? "el-signal" : "el-cross"), arrow(192, 95, 180), text(270, 118, ba ? "B stops at A" : "B walks through A", null, "el-value")));
        ui.out([["A stops at B", yes(ab)], ["B stops at A", yes(ba)], ["A stops at walls", yes(wall[0])], ["B stops at walls", yes(wall[1])]]);
        ui.say(ab !== ba ? `Not mutual: the mask of ${ab ? "A contains the layer of B" : "B contains the layer of A"}, but not the other way around.` : ab ? "Both look for each other, so both stop." : "Neither looks for the other. They walk through each other.");
      };
    },

    chance(ui) {
      const chance = ui.slider("Chance per enemy", { min: 1, max: 50, step: 1, value: 10, show: (v) => `${v}%` });
      const n = ui.slider("Enemies defeated", { min: 1, max: 100, step: 1, value: 10, show: (v) => `${v}` });
      const pity = ui.select("Safety net", [["0", "none"], ["20", "a sure sword at enemy 20"], ["50", "a sure sword at enemy 50"]], "0");
      return () => {
        const f = (i) => GDLab.unlucky(chance() / 100, i, +pity());
        const X = (i) => 50 + (i / 100) * 470;
        const Y = (v) => 190 - v * 150;
        const line = Array.from({ length: 101 }, (_, i) => `${X(i).toFixed(1)} ${Y(f(i)).toFixed(1)}`).join("L");
        let sure = 1;
        while (f(sure) > 0.05) sure++;
        const left = f(n());
        ui.draw(svg(550, 240, `After ${n()} enemies, ${Math.round(left * 100)} percent of the players still has no sword`,
          [0, 0.5, 1].map((v) => [path(`M50 ${Y(v)}H520`, "el-grid"), text(42, Y(v) + 5, `${v * 100}%`, "end", "el-value")]), path("M" + line, "el-signal"),
          path(`M${X(n())} ${Y(0)}V${Y(left)}`, "el-cross"), s("circle", { cx: X(n()), cy: Y(left), r: 6, class: "el-marker" }), [0, 50, 100].map((i) => text(X(i), 210, String(i), null, "el-value")), text(285, 232, "enemies defeated; the line: players without a sword", null, "el-value")));
        ui.out([["Players without a sword", left * 100 >= 0.05 || !left ? (left * 100).toFixed(1) + "%" : "less than 0.1%"], ["On average you need", (chance() ? (1 / (chance() / 100)).toFixed(0) : "") + " enemies" + (+pity() ? " or fewer" : "")], ["95% of the players have one after", sure + " enemies"]]);
        ui.say(+pity() && n() >= +pity() ? "Nobody is left without one. The lucky players notice nothing of the safety net." : left > 0.3 ? `Of 1000 players, about ${Math.round(left * 1000)} have nothing yet. They are the ones who write a review.` : "Most players have one. How many unlucky ones do you find acceptable?");
      };
    },

    ease(ui) {
      const trans = ui.select("Transition", [["linear", "Linear"], ["sine", "Sine"], ["quad", "Quad"], ["cubic", "Cubic"], ["back", "Back"], ["bounce", "Bounce"], ["elastic", "Elastic"]], "cubic");
      const ease = ui.select("Ease", [["out", "out: slow end"], ["in", "in: slow start"]], "out");
      const time = ui.slider("Duration", { min: 0.1, max: 1, step: 0.05, value: 0.5, show: (v) => `${v.toFixed(2)} s` });
      return () => {
        const f = (t) => GDLab.ease(trans(), ease(), t);
        const X = (t) => 60 + t * 440;
        const Y = (v) => 180 - v * 110;
        const ticks = Math.round(time() * 60);
        ui.draw(svg(560, 290, `The curve of ${trans()}, ${ease()}, and the same movement with one dot per tick`,
          [0, 1].map((v) => [path(`M60 ${Y(v)}H500`, "el-grid"), text(52, Y(v) + 5, v ? "end" : "start", "end", "el-value")]),
          path("M" + Array.from({ length: 101 }, (_, i) => `${X(i / 100).toFixed(1)} ${Y(f(i / 100)).toFixed(1)}`).join("L"), "el-signal"), text(280, 216, "time", null, "el-value"),
          path("M60 250H500", "el-axis"), Array.from({ length: ticks + 1 }, (_, i) => s("circle", { cx: 100 + f(i / ticks) * 360, cy: 250, r: 5, class: "el-marker" })), text(280, 280, "the movement itself", null, "el-value")));
        const quarter = f(0.25);
        const past = Math.max(...Array.from({ length: 101 }, (_, i) => f(i / 100))) > 1.001;
        ui.out([["After a quarter of the time", Math.round(quarter * 100) + "% of the way"], ["In code", trans() === "linear" ? "Tween.TRANS_LINEAR" : `TRANS_${trans().toUpperCase()}, EASE_${ease().toUpperCase()}`]]);
        ui.say(trans() === "linear" ? "The same speed all the time. Good for a conveyor belt, stiff for almost everything else." : past ? "It goes past the end and comes back. Fun for a menu, strange for a lift." : ease() === "out" ? "It reacts at once and lands softly: a good default." : "It hesitates and then speeds up: something that falls or leaves.");
      };
    },

    volume(ui) {
      const value = ui.slider("Volume slider", { min: 0, max: 1, step: 0.01, value: 0.5, show: (v) => v.toFixed(2) });
      return () => {
        const db = GDLab.decibels(value());
        const X = (v) => 70 + v * 430;
        const Y = (d) => 30 + (Math.min(0, Math.max(-60, d)) / -60) * 160;
        ui.draw(svg(550, 235, `Slider at ${value()}: ${value() ? db.toFixed(1) + " decibels" : "silence"}`,
          [0, -20, -40, -60].map((d) => [path(`M70 ${Y(d)}H500`, "el-grid"), text(62, Y(d) + 5, `${d} dB`, "end", "el-value")]), [0, 0.5, 1].map((v) => text(X(v), 212, String(v), null, "el-value")), text(285, 230, "slider", null, "el-value"),
          path("M" + Array.from({ length: 200 }, (_, i) => (i + 1) / 200).map((v) => `${X(v).toFixed(1)} ${Y(GDLab.decibels(v)).toFixed(1)}`).join("L"), "el-signal"), s("circle", { cx: X(value()), cy: Y(db), r: 6, class: "el-marker" })));
        ui.out([["`linear_to_db(value)`", value() ? db.toFixed(1) + " dB" : "-inf: silence", "good"], ["Wrong: the value itself as decibels", `${value().toFixed(2)} dB, so about full volume`, "bad"]]);
        ui.say(value() === 0 ? "Zero gives minus infinity. Godot understands that: it is silent." : value() < 0.1 ? "Near zero the curve drops steeply. That is why the first bit of a slider makes such a difference." : "Each time you halve the slider, 6 dB goes off.");
      };
    },

    anchors(ui) {
      const kind = ui.select("Attached to", [["left", "left"], ["right", "right"], ["centre", "the middle"], ["full", "both sides (Full width)"]], "right");
      const width = ui.slider("Width of the window", { min: 240, max: 1200, step: 20, value: 640, show: (v) => `${v} px` });
      return () => {
        const a = GDLab.anchors(kind(), width());
        const k = 520 / 1200;
        ui.draw(svg(560, 190, `A window of ${width()} pixels with a control from ${a.x} to ${a.x + a.size}`,
          s("rect", { x: 20, y: 25, width: width() * k, height: 130, class: "el-box" }), s("rect", { x: 20 + a.x * k, y: 70, width: a.size * k, height: 40, class: "el-marker" }),
          [...new Set([a.al, a.ar])].map((v) => path(`M${20 + v * width() * k} 15V165`, "el-cross")), text(20, 182, "dashed: the anchors", "start", "el-value")));
        ui.out([["Anchors, left and right", `${a.al} and ${a.ar}`], ["Offsets, left and right", `${a.ol} and ${a.or}`], ["Position x", `${a.x} px`], ["Width", `${a.size} px`]]);
        ui.say({ left: "Nothing changes when the window grows: it hangs on to the left side.", right: "The distance to the right side stays 20 pixels, so the position moves along.", centre: "Always in the middle, with a fixed width.", full: "Both sides hold on, so the **width** grows along. The offsets never change." }[kind()]);
      };
    },

    pixels(ui) {
      const kind = ui.select("The line", [["uv", "UV as a color"], ["step", "step"], ["smoothstep", "smoothstep"], ["circle", "circle"], ["waves", "waves"]], "uv");
      const k = ui.slider("The value", { min: 0.05, max: 0.95, step: 0.05, value: 0.5, show: (v) => v.toFixed(2) });
      return () => {
        const N = 24;
        const p = GDLab.PIXELS[kind()];
        const color = (u, v) => `rgb(${p.f(u, v, k()).map((c) => Math.round(c * 255)).join(" ")})`;
        const cells = [];
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) cells.push(s("rect", { x: 150 + x * 10, y: 20 + y * 10, width: 10.5, height: 10.5, fill: color((x + 0.5) / N, (y + 0.5) / N) }));
        ui.draw(svg(540, 290, `What the line makes of ${N} by ${N} pixels`, cells, text(144, 30, "(0, 0)", "end", "el-value"), text(396, 262, "(1, 1)", "start", "el-value")));
        ui.out([["The line", p.line(k().toFixed(2))]]);
        ui.say({ uv: "Red is `UV.x`, green is `UV.y`. This picture is also a useful test: you see at once whether your UV is right. (The value does nothing here.)", step: "A hard edge: left of the value 0, right of it 1.", smoothstep: "The same edge, but soft: it takes 0.4 to go from black to white.", circle: "1 where the distance to the middle is smaller than the value. So the value is the radius.", waves: "A sine goes from -1 to 1. Half of it plus a half makes it fit between 0 and 1." }[kind()]);
      };
    },

    tunnel(ui) {
      const speed = ui.slider("Speed", { min: 300, max: 6000, step: 20, value: 3000, show: (v) => `${v} px/s` });
      const ticks = ui.select("Physics ticks per second", [["60", "60"], ["120", "120"], ["240", "240"]], "60");
      const wall = ui.slider("Thickness of the wall", { min: 4, max: 64, step: 4, value: 16, show: (v) => `${v} px` });
      const start = ui.slider("Starting point", { min: 0, max: 100, step: 1, value: 20, show: (v) => `${v} px` });
      return () => {
        const r = GDLab.tunnel(speed(), +ticks(), wall(), start());
        const X = (x) => 20 + x;
        const safe = r.step <= wall() + 8;
        ui.draw(svg(560, 150, `The bullet moves ${r.step.toFixed(1)} pixels per tick and ${r.hit ? "hits" : "misses"} the wall of ${wall()} pixels`,
          path("M20 70H540", "el-grid"), s("rect", { x: X(300), y: 20, width: wall(), height: 100, class: "el-hole" }), r.places.filter((x) => x < 515).map((x) => s("circle", { cx: X(x), cy: 70, r: 4, class: "el-marker" })), text(X(300) + wall() / 2, 140, "wall", null, "el-value")));
        ui.out([["Step per tick", r.step.toFixed(1) + " px"], ["Always hits up to", `${wall()} + 8 = ${wall() + 8} px per tick`], ["This time", r.hit ? "hit" : "straight through", r.hit ? "good" : "bad"]]);
        ui.say(safe ? "The steps are small enough: there is always a tick in which the bullet touches the wall." : r.hit ? "A hit, but by luck. Move the starting point and it can go right through." : "No tick in which it touches the wall. For the physics, nothing happened.");
      };
    },
  };

  Course.widgets.figure = (b) => el("figure", { class: "el-figure" }, el("div", { class: "el-scroll" }, FIGURES[b.fig]()), b.caption ? el("figcaption", null, Course.rich(b.caption)) : null);

  Course.widgets.lab = function (b) {
    const controls = el("div", { class: "el-controls" });
    const drawing = el("div", { class: "el-scroll" });
    const outputs = el("dl", { class: "el-outs" });
    const advice = el("p", { class: "el-advice" });
    let redraw = () => {};
    const ui = {
      slider(label, o) {
        const input = el("input", { type: "range", min: o.min, max: o.max, step: o.step });
        input.value = o.value;
        const value = el("output", { class: "el-output" });
        const get = () => Number(input.value);
        const update = () => { value.textContent = o.show(get()); input.setAttribute("aria-valuetext", value.textContent); };
        input.addEventListener("input", () => { update(); redraw(); });
        update();
        controls.append(el("label", { class: "el-control" }, el("span", null, label), value, input));
        return get;
      },
      select(label, options, start) {
        const node = el("select", null, options.map(([v, t]) => el("option", { value: v }, t)));
        node.value = start;
        node.addEventListener("change", () => redraw());
        controls.append(el("label", { class: "el-control" }, el("span", null, label), node));
        return () => node.value;
      },
      out: (rows) => Course.fill(outputs, rows.map(([label, value, state]) => el("div", { class: state ? "is-" + state : null }, el("dt", null, Course.rich(label)), el("dd", null, value)))),
      say: (t) => Course.fill(advice, Course.rich(t)),
      draw: (node) => Course.fill(drawing, node),
    };
    redraw = LABS[b.lab](ui);
    redraw();
    return el("div", { class: "py-block el-lab" },
      el("div", { class: "py-block-head" }, el("p", { class: "py-block-title" }, el("span", { class: "py-badge", text: "Lab" }), " ", Course.rich(b.title))),
      b.text ? el("p", null, Course.rich(b.text)) : null,
      controls, drawing, outputs, advice,
      b.tryThis ? [el("p", { class: "py-try-title", text: "Try this" }), el("ul", { class: "py-list" }, b.tryThis.map((x) => el("li", null, Course.rich(x))))] : null);
  };
})();
