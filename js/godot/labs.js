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
  const T = Course.T;
  /* a decimal comma on the Dutch page, except in code: vec4(0.5), position.x += 2.5 */
  const num = (t) => (Course.lang === "nl" && !/[=(_]/.test(t) ? String(t).replace(/(\d)\.(\d)/g, "$1,$2") : t);
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, attrs, ...children) => {
    const node = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) node.setAttribute(k, v);
    node.append(...children.flat(Infinity).filter((c) => c != null));
    return node;
  };
  const path = (d, cls) => s("path", { d, class: cls || "el-line" });
  const text = (x, y, t, anchor, cls) => s("text", { x, y, "text-anchor": anchor || "middle", class: cls || "el-label" }, num(t));
  const box = (x, y, w, h, title, sub) => [s("rect", { x, y, width: w, height: h, class: "el-box" }), text(x + w / 2, y + h / 2 + (sub ? -3 : 5), title), sub ? text(x + w / 2, y + h / 2 + 15, sub, null, "el-value") : null];
  const arrow = (x, y, angle) => s("path", { d: "M0 0L-10 -5L-10 5Z", transform: `translate(${x} ${y}) rotate(${angle})`, class: "el-dot" });
  const svg = (w, h, label, ...children) => s("svg", { viewBox: `0 0 ${w} ${h}`, width: w, role: "img", "aria-label": num(label), class: "el-svg" }, children);

  const FIGURES = {
    tree: () => svg(600, 250, T("A scene tree: Level has the children Floor, Player and Coins. Player has a Sprite2D and a CollisionShape2D. Coins has three coins.", "Een scene tree: Level heeft de kinderen Floor, Player en Coins. Player heeft een Sprite2D en een CollisionShape2D. Coins heeft drie munten."),
      path("M300 60V85M95 110V85H505V110M300 85V110M300 150V175M235 200V175H365V200M505 150V200"),
      box(230, 20, 140, 40, "Level"), box(25, 110, 140, 40, "Floor"), box(230, 110, 140, 40, "Player"), box(435, 110, 140, 40, "Coins"),
      box(165, 200, 120, 34, "Sprite2D"), box(295, 200, 145, 34, "CollisionShape2D"), box(450, 200, 110, 34, T("3 coins", "3 munten"))),

    axes: () => svg(420, 230, T("The screen: x grows to the right and y grows downwards, so up is negative y", "Het scherm: x loopt op naar rechts en y naar beneden, dus omhoog is negatieve y"),
      s("rect", { x: 70, y: 40, width: 300, height: 170, class: "el-box" }), path("M70 40H335M70 40V185"), arrow(345, 40, 0), arrow(70, 195, 90),
      text(62, 30, "(0, 0)", null, "el-value"), text(357, 30, "x", "start"), text(52, 198, "y", "end"),
      path("M220 130V80", "el-signal"), s("path", { d: "M0 0L-10 -5L-10 5Z", transform: "translate(220 75) rotate(-90)", class: "el-marker" }), s("circle", { cx: 220, cy: 135, r: 6, class: "el-marker" }),
      text(234, 88, T("up: velocity.y = -600", "op: velocity.y = -600"), "start", "el-value")),

    messages: () => svg(620, 250, T("The level calls a function of the HUD, and coins send a signal to the level. Coins and HUD do not know each other.", "Het level roept een functie van de HUD aan, en munten sturen een signaal naar het level. Munten en HUD kennen elkaar niet."),
      box(230, 20, 160, 50, "Level", T("keeps the score", "houdt de score bij")), box(40, 170, 160, 50, "Coin", T("knows its value", "kent zijn waarde")), box(420, 170, 160, 50, "HUD", T("knows its label", "kent zijn label")),
      path("M120 170L262 78", "el-cross"), arrow(268, 74, -33), path("M358 72L492 162"), arrow(500, 167, 34),
      text(170, 112, T("signal: collected(1)", "signaal: collected(1)"), "end", "el-value"), text(450, 112, T("call: show_score(3)", "aanroep: show_score(3)"), "start", "el-value")),

    vector: () => svg(480, 260, T("An arrow from the enemy to the player, 300 to the right and 400 down, with length 500. A short arrow in the same direction has length 1.", "Een pijl van de vijand naar de speler, 300 naar rechts en 400 omlaag, met lengte 500. Een korte pijl in dezelfde richting heeft lengte 1."),
      path("M110 40V220H245", "el-cross"), text(100, 135, "400", "end", "el-value"), text(178, 240, "300", null, "el-value"),
      path("M110 40L239 212", "el-signal"), s("path", { d: "M0 0L-12 -6L-12 6Z", transform: "translate(245 220) rotate(53)", class: "el-marker" }),
      path("M110 40L140 80", "el-link"), text(150, 66, T("direction, length 1", "richting, lengte 1"), "start"), text(190, 130, T("player - enemy, length 500", "speler - vijand, lengte 500"), "start"),
      s("circle", { cx: 110, cy: 40, r: 6, class: "el-dot" }), text(100, 30, T("enemy", "vijand"), "end"), s("circle", { cx: 250, cy: 226, r: 6, class: "el-dot" }), text(266, 231, T("player", "speler"), "start")),

    states: () => svg(600, 210, T("Two states. PATROL changes to CHASE when the enemy sees the player, and back when it loses sight. In PATROL the enemy turns around at an edge or a wall.", "Twee toestanden. PATROL wordt CHASE als de vijand de speler ziet, en weer terug als hij hem kwijtraakt. In PATROL keert de vijand om bij een rand of een muur."),
      box(60, 90, 150, 60, "PATROL", T("walks, turns around", "loopt, keert om")), box(400, 90, 150, 60, "CHASE", T("runs to the player", "rent naar de speler")),
      path("M210 105H388"), arrow(398, 105, 0), text(305, 95, T("sees the player", "ziet de speler"), null, "el-value"),
      path("M400 137H222"), arrow(212, 137, 180), text(305, 158, T("no longer sees them", "ziet hem niet meer"), null, "el-value"),
      path("M110 90V50H160V78"), arrow(160, 88, 90), text(135, 38, T("edge or wall", "rand of muur"), null, "el-value")),

    autoload: () => svg(560, 230, T("The root has two children: the autoload Game, that stays, and the current scene, that is replaced. Level 1 makes room for level 2.", "De root heeft twee kinderen: de autoload Game, die blijft, en de huidige scene, die wordt vervangen. Level 1 maakt plaats voor level 2."),
      path("M280 60V85M130 110V85H410V110"), box(210, 20, 140, 40, "root"), box(50, 110, 160, 50, "Game", T("stays", "blijft")), box(330, 110, 160, 50, "Level", T("current scene", "huidige scene")),
      text(410, 185, "change_scene_to_file", null, "el-value"), text(410, 205, T("replaces only this side", "vervangt alleen deze kant"), null, "el-value")),

    axes3d: () => svg(460, 260, T("The axes in 3D: x to the right, y up, and z towards you, so that forward is negative z", "De assen in 3D: x naar rechts, y omhoog, en z naar je toe, dus vooruit is negatieve z"),
      path("M200 170H370"), arrow(380, 170, 0), text(392, 175, T("x: right", "x: rechts"), "start"),
      path("M200 170V40"), arrow(200, 30, -90), text(214, 40, T("y: up", "y: omhoog"), "start"),
      path("M200 170L122 230"), arrow(114, 236, 142), text(104, 250, T("z: back, towards you", "z: achteruit, naar je toe"), "start", "el-value"),
      path("M200 170L270 116", "el-signal"), s("path", { d: "M0 0L-12 -6L-12 6Z", transform: "translate(278 110) rotate(-38)", class: "el-marker" }), text(288, 106, T("-z: forward", "-z: vooruit"), "start")),
  };

  const LABS = {
    frames(ui) {
      const fps = ui.slider(T("Frames per second", "Frames per seconde"), { min: 10, max: 144, step: 1, value: 30, show: (v) => `${v}` });
      const speed = ui.slider(T("Speed you want", "Snelheid die je wilt"), { min: 60, max: 480, step: 60, value: 300, show: (v) => `${v} px/s` });
      return () => {
        const perFrame = speed() / 60; // tuned on a 60 fps screen
        const without = perFrame * fps();
        const X = (px) => 30 + (px / 1200) * 530;
        const track = (y, step, label) => [text(30, y - 16, label, "start", "el-value"), path(`M30 ${y}H560`, "el-grid"),
          Array.from({ length: fps() + 1 }, (_, i) => path(`M${X(i * step).toFixed(1)} ${y - 6}V${y + 6}`, "el-signal")), s("circle", { cx: X(fps() * step), cy: y, r: 7, class: "el-marker" })];
        ui.draw(svg(590, 165, T(`After one second at ${fps()} frames per second: ${Math.round(without)} pixels without delta, ${speed()} pixels with delta`, `Na één seconde bij ${fps()} frames per seconde: ${Math.round(without)} pixels zonder delta, ${speed()} pixels met delta`),
          track(50, perFrame, `position.x += ${perFrame}`), track(115, speed() / fps(), `position.x += ${speed()} * delta`),
          path(`M${X(speed())} 20V135`, "el-cross"), text(X(speed()), 155, T("where it should be", "waar het hoort te zijn"), null, "el-value")));
        ui.out([["delta", (1 / fps()).toFixed(4) + " s"], [T("Without delta, after 1 s", "Zonder delta, na 1 s"), Math.round(without) + " px", Math.abs(without - speed()) > 1 ? "bad" : "good"], [T("With delta, after 1 s", "Met delta, na 1 s"), speed() + " px", "good"]]);
        const factor = fps() / 60;
        ui.say(fps() === 60 ? T("At exactly 60 frames per second both are right. That is why this bug hides on the computer of the person who wrote it.", "Bij precies 60 frames per seconde kloppen ze allebei. Daarom valt deze bug niet op bij degene die hem schreef.") : factor > 1 ? T(`Without \`delta\` the game runs ${factor.toFixed(1)} times too fast on this screen.`, `Zonder \`delta\` loopt de game op dit scherm ${num(factor.toFixed(1))} keer zo snel als bedoeld.`) : T(`Without \`delta\` the game runs at ${Math.round(factor * 100)}% of its speed on this computer.`, `Zonder \`delta\` loopt de game op deze computer op ${Math.round(factor * 100)}% van zijn snelheid.`));
      };
    },

    jump(ui) {
      const height = ui.slider(T("Jump height", "Spronghoogte"), { min: 20, max: 300, step: 5, value: 120, show: (v) => `${v} px` });
      const time = ui.slider(T("Time to the top", "Tijd tot de top"), { min: 0.15, max: 0.8, step: 0.05, value: 0.4, show: (v) => `${v.toFixed(2)} s` });
      const run = ui.slider(T("Running speed", "Loopsnelheid"), { min: 50, max: 600, step: 10, value: 300, show: (v) => `${v} px/s` });
      return () => {
        const j = GDLab.jump(height(), time());
        const ticks = GDLab.path(j.speed, j.gravity);
        const peak = Math.max(...ticks);
        const air = ticks.length / 60;
        const gap = air * run();
        const scale = Math.min(500 / gap, 170 / peak);
        const X = (i) => 40 + (i / 60) * run() * scale;
        const Y = (h) => 200 - h * scale;
        ui.draw(svg(590, 235, T(`The path of the jump: ${Math.round(peak)} pixels high and ${Math.round(gap)} pixels far`, `De baan van de sprong: ${Math.round(peak)} pixels hoog en ${Math.round(gap)} pixels ver`),
          path("M20 200H570", "el-axis"), path(`M20 ${Y(height())}H570`, "el-cross"), text(566, Y(height()) - 6, `${height()} px`, "end", "el-value"),
          path("M" + [...ticks, 0].map((h, i) => `${X(i).toFixed(1)} ${Y(h).toFixed(1)}`).join("L"), "el-signal"),
          ticks.map((h, i) => (i % 3 ? null : s("circle", { cx: X(i), cy: Y(h), r: 3, class: "el-marker" }))),
          text(40, 224, T("one dot = 3 physics ticks", "één punt = 3 physics-ticks"), "start", "el-value")));
        ui.out([["jump_velocity", (-j.speed).toFixed(0) + " px/s"], ["gravity", j.gravity.toFixed(0) + " px/s²"], [T("Height really reached", "Echt gehaalde hoogte"), peak.toFixed(0) + " px"], [T("Time in the air", "Tijd in de lucht"), air.toFixed(2) + " s"], [T("Distance covered in the air", "Afstand afgelegd in de lucht"), Math.round(gap) + " px"]]);
        ui.say(time() < 0.25 ? T("Very snappy. Players have little time to steer in the air.", "Heel pittig. Spelers hebben weinig tijd om in de lucht te sturen.") : time() > 0.6 ? T("Floaty, like on the moon. Good for a slow, dreamy game.", "Zweverig, zoals op de maan. Goed voor een trage, dromerige game.") : T("Somewhere in the range where many platformers feel comfortable. Play it to decide.", "Ergens in het gebied waar veel platformgames prettig aanvoelen. Speel het om te beslissen."));
      };
    },

    diagonal(ui) {
      const x = ui.slider(T("Input x", "Invoer x"), { min: -1, max: 1, step: 0.05, value: 1, show: (v) => v.toFixed(2) });
      const y = ui.slider(T("Input y", "Invoer y"), { min: -1, max: 1, step: 0.05, value: 0.6, show: (v) => v.toFixed(2) });
      return () => {
        const d = GDLab.diagonal(x(), y());
        const [cx, cy, r] = [150, 145, 85];
        const tip = (k) => [cx + x() * r * k, cy + y() * r * k];
        const [rx, ry] = tip(1);
        const [lx, ly] = tip(d.raw ? d.limited / d.raw : 0);
        ui.draw(svg(480, 290, T(`Input ${x()}, ${y()}: speed ${d.raw.toFixed(2)} without a limit, ${d.limited.toFixed(2)} with one`, `Invoer ${x()}, ${y()}: snelheid ${d.raw.toFixed(2)} zonder grens, ${d.limited.toFixed(2)} met grens`),
          path(`M${cx - 110} ${cy}H${cx + 110}M${cx} ${cy - 110}V${cy + 110}`, "el-grid"), s("circle", { cx, cy, r, class: "el-cross" }), s("rect", { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, class: "el-axis" }),
          path(`M${cx} ${cy}L${rx} ${ry}`, "el-cross"), s("circle", { cx: rx, cy: ry, r: 5, class: "el-hole" }), path(`M${cx} ${cy}L${lx} ${ly}`, "el-signal"), s("circle", { cx: lx, cy: ly, r: 7, class: "el-marker" }),
          s("circle", { cx: 295, cy: 115, r: 5, class: "el-hole" }), text(310, 120, T("your input as it is", "je invoer zoals hij is"), "start", "el-value"), s("circle", { cx: 295, cy: 145, r: 7, class: "el-marker" }), text(310, 150, T("limited to 1", "begrensd tot 1"), "start", "el-value")));
        const percent = (v) => `${Math.round(v * 100)}%`;
        ui.out([[T("As it is", "Zoals hij is"), percent(d.raw) + T(" speed", " snelheid"), d.raw > 1.005 ? "bad" : null], ["`normalized()`", percent(d.normalized) + T(" speed", " snelheid"), d.raw > 0 && d.raw < 0.995 ? "bad" : null], ["`limit_length(1.0)`", percent(d.limited) + T(" speed", " snelheid"), "good"]]);
        ui.say(d.raw > 1.005 ? T("Without a limit you are too fast here. `get_vector` has the limit built in.", "Zonder grens ga je hier te snel. In `get_vector` zit de grens ingebouwd.") : d.raw > 0 && d.raw < 0.995 ? T("`normalized()` makes every small push full speed, so a stick becomes a switch. A limit leaves it alone.", "`normalized()` maakt van elk klein duwtje volle snelheid, dus een stick wordt een schakelaar. Een grens laat het met rust.") : d.raw ? T("Exactly on the circle: all three are the same.", "Precies op de cirkel: alle drie zijn hetzelfde.") : T("No input, no movement.", "Geen invoer, geen beweging."));
      };
    },

    smooth(ui) {
      const mode = ui.select(T("How", "Hoe"), [["frame", T("a fixed part per frame", "een vast deel per frame")], ["delta", T("speed × delta", "snelheid × delta")], ["exp", T("1 - exp(-speed × delta)", "1 - exp(-snelheid × delta)")]], "frame");
      const a = ui.slider("Computer A", { min: 10, max: 144, step: 1, value: 30, show: (v) => `${v} fps` });
      const b = ui.slider("Computer B", { min: 10, max: 144, step: 1, value: 144, show: (v) => `${v} fps` });
      const speed = ui.slider(T("Speed", "Snelheid"), { min: 1, max: 15, step: 0.5, value: 4, show: (v) => `${v}` });
      return () => {
        const X = (t) => 40 + t * 480;
        const Y = (v) => 210 - v * 150;
        const points = (fps) => GDLab.follow(mode(), speed(), fps()).map((v, i) => [X(i / fps()), Y(v)]);
        const line = (p) => "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
        const [pa, pb] = [points(a), points(b)];
        const after = (fps) => GDLab.follow(mode(), speed(), fps(), 0.5).pop();
        const [va, vb] = [after(a), after(b)];
        ui.draw(svg(560, 245, T(`Following a target for one second: after half a second computer A is at ${Math.round(va * 100)} percent and computer B at ${Math.round(vb * 100)} percent`, `Eén seconde een doel volgen: na een halve seconde is computer A op ${Math.round(va * 100)} procent en computer B op ${Math.round(vb * 100)} procent`),
          path("M40 210H520", "el-axis"), path(`M40 ${Y(1)}H520`, "el-cross"), text(516, Y(1) - 8, T("target", "doel"), "end", "el-value"), text(280, 236, T("one second", "één seconde"), null, "el-value"),
          path(line(pb), "el-link"), path(line(pa), "el-signal"), pa.map(([x, y]) => s("circle", { cx: x, cy: y, r: 3.5, class: "el-marker" }))));
        const same = Math.abs(va - vb) < 0.015;
        ui.out([[T("A after half a second (blue dots)", "A na een halve seconde (blauwe punten)"), Math.round(va * 100) + "%", same ? "good" : "bad"], [T("B after half a second (yellow line)", "B na een halve seconde (gele lijn)"), Math.round(vb * 100) + "%", same ? "good" : "bad"]]);
        const wild = mode() === "delta" && speed() / Math.min(a(), b()) > 1;
        ui.say(wild ? T("`speed × delta` is more than 1 here, so it jumps **past** the target, and back again. That can shake your whole screen.", "`snelheid × delta` is hier meer dan 1, dus het springt **voorbij** het doel, en weer terug. Daar kan je hele scherm van gaan schudden.") : mode() === "exp" ? T("The same on every computer. That is the whole point of `exp`.", "Hetzelfde op elke computer. Daar is het bij `exp` om te doen.") : same ? T("Almost the same, with these two frame rates.", "Bijna hetzelfde, bij deze twee framerates.") : mode() === "frame" ? T("The fast computer takes more steps, so it arrives much earlier.", "De snelle computer zet meer stappen, dus die is er veel eerder.") : T("Closer together, but not the same. With few frames per second the steps are too big.", "Dichter bij elkaar, maar niet hetzelfde. Bij weinig frames per seconde zijn de stappen te groot."));
      };
    },

    masks(ui) {
      const NAMES = [["world", 1], ["player", 2], ["enemy", 4]];
      const layers = [["2", "player"], ["4", "enemy"], ["1", "world"], ["0", T("nothing", "niets")]];
      const masks = Array.from({ length: 8 }, (_, i) => [String(i), NAMES.filter(([, bit]) => i & bit).map(([n]) => n).join(" + ") || T("nothing", "niets")]);
      const la = ui.select(T("A: layer (I am)", "A: layer (ik ben)"), layers, "2");
      const ma = ui.select(T("A: mask (I look for)", "A: mask (ik zoek)"), masks, "5");
      const lb = ui.select(T("B: layer (I am)", "B: layer (ik ben)"), layers, "4");
      const mb = ui.select(T("B: mask (I look for)", "B: mask (ik zoek)"), masks, "3");
      return () => {
        const ab = GDLab.notices(+ma(), +lb());
        const ba = GDLab.notices(+mb(), +la());
        const wall = [GDLab.notices(+ma(), 1), GDLab.notices(+mb(), 1)];
        const yes = (v) => (v ? T("yes", "ja") : T("no", "nee"));
        ui.draw(svg(540, 170, T(`A ${ab ? "notices" : "does not notice"} B, and B ${ba ? "notices" : "does not notice"} A`, `A merkt B ${ab ? "wel" : "niet"} op, en B merkt A ${ba ? "wel" : "niet"} op`),
          box(60, 50, 130, 60, "A", T("walks right", "loopt naar rechts")), box(350, 50, 130, 60, "B", T("walks left", "loopt naar links")),
          path("M190 68H338", ab ? "el-signal" : "el-cross"), arrow(348, 68, 0), text(270, 58, ab ? T("A stops at B", "A stopt bij B") : T("A walks through B", "A loopt door B"), null, "el-value"),
          path("M350 95H202", ba ? "el-signal" : "el-cross"), arrow(192, 95, 180), text(270, 118, ba ? T("B stops at A", "B stopt bij A") : T("B walks through A", "B loopt door A"), null, "el-value")));
        ui.out([[T("A stops at B", "A stopt bij B"), yes(ab)], [T("B stops at A", "B stopt bij A"), yes(ba)], [T("A stops at walls", "A stopt bij muren"), yes(wall[0])], [T("B stops at walls", "B stopt bij muren"), yes(wall[1])]]);
        ui.say(ab !== ba ? T(`Not mutual: the mask of ${ab ? "A contains the layer of B" : "B contains the layer of A"}, but not the other way around.`, `Niet wederzijds: het mask van ${ab ? "A bevat de layer van B" : "B bevat de layer van A"}, maar andersom niet.`) : ab ? T("Both look for each other, so both stop.", "Ze zoeken elkaar allebei, dus stoppen ze allebei.") : T("Neither looks for the other. They walk through each other.", "Geen van beide zoekt de ander. Ze lopen door elkaar heen."));
      };
    },

    chance(ui) {
      const chance = ui.slider(T("Chance per enemy", "Kans per vijand"), { min: 1, max: 50, step: 1, value: 10, show: (v) => `${v}%` });
      const n = ui.slider(T("Enemies defeated", "Verslagen vijanden"), { min: 1, max: 100, step: 1, value: 10, show: (v) => `${v}` });
      const pity = ui.select(T("Safety net", "Vangnet"), [["0", T("none", "geen")], ["20", T("a sure sword at enemy 20", "zeker een zwaard bij vijand 20")], ["50", T("a sure sword at enemy 50", "zeker een zwaard bij vijand 50")]], "0");
      return () => {
        const f = (i) => GDLab.unlucky(chance() / 100, i, +pity());
        const X = (i) => 50 + (i / 100) * 470;
        const Y = (v) => 190 - v * 150;
        const line = Array.from({ length: 101 }, (_, i) => `${X(i).toFixed(1)} ${Y(f(i)).toFixed(1)}`).join("L");
        let sure = 1;
        while (f(sure) > 0.05) sure++;
        const left = f(n());
        ui.draw(svg(550, 240, T(`After ${n()} enemies, ${Math.round(left * 100)} percent of the players still has no sword`, `Na ${n()} vijanden heeft ${Math.round(left * 100)} procent van de spelers nog geen zwaard`),
          [0, 0.5, 1].map((v) => [path(`M50 ${Y(v)}H520`, "el-grid"), text(42, Y(v) + 5, `${v * 100}%`, "end", "el-value")]), path("M" + line, "el-signal"),
          path(`M${X(n())} ${Y(0)}V${Y(left)}`, "el-cross"), s("circle", { cx: X(n()), cy: Y(left), r: 6, class: "el-marker" }), [0, 50, 100].map((i) => text(X(i), 210, String(i), null, "el-value")), text(285, 232, T("enemies defeated; the line: players without a sword", "verslagen vijanden; de lijn: spelers zonder zwaard"), null, "el-value")));
        ui.out([[T("Players without a sword", "Spelers zonder zwaard"), left * 100 >= 0.05 || !left ? (left * 100).toFixed(1) + "%" : T("less than 0.1%", "minder dan 0,1%")], [T("On average you need", "Gemiddeld heb je nodig"), (chance() ? (1 / (chance() / 100)).toFixed(0) : "") + T(" enemies", " vijanden") + (+pity() ? T(" or fewer", " of minder") : "")], [T("95% of the players have one after", "95% van de spelers heeft er een na"), sure + T(" enemies", " vijanden")]]);
        ui.say(+pity() && n() >= +pity() ? T("Nobody is left without one. The lucky players notice nothing of the safety net.", "Niemand blijft zonder zitten. Spelers met geluk merken niets van het vangnet.") : left > 0.3 ? T(`Of 1000 players, about ${Math.round(left * 1000)} have nothing yet. They are the ones who write a review.`, `Van 1000 spelers hebben er ongeveer ${Math.round(left * 1000)} nog niets. Dat zijn degenen die een recensie schrijven.`) : T("Most players have one. How many unlucky ones do you find acceptable?", "De meeste spelers hebben er een. Hoeveel pechvogels vind jij acceptabel?"));
      };
    },

    ease(ui) {
      const trans = ui.select(T("Transition", "Transition (de vorm)"), [["linear", "Linear"], ["sine", "Sine"], ["quad", "Quad"], ["cubic", "Cubic"], ["back", "Back"], ["bounce", "Bounce"], ["elastic", "Elastic"]], "cubic");
      const ease = ui.select(T("Ease", "Ease (waar langzaam)"), [["out", T("out: slow end", "out: langzaam eind")], ["in", T("in: slow start", "in: langzaam begin")]], "out");
      const time = ui.slider(T("Duration", "Duur"), { min: 0.1, max: 1, step: 0.05, value: 0.5, show: (v) => `${v.toFixed(2)} s` });
      return () => {
        const f = (t) => GDLab.ease(trans(), ease(), t);
        const X = (t) => 60 + t * 440;
        const Y = (v) => 180 - v * 110;
        const ticks = Math.round(time() * 60);
        ui.draw(svg(560, 290, T(`The curve of ${trans()}, ${ease()}, and the same movement with one dot per tick`, `De curve van ${trans()}, ${ease()}, en dezelfde beweging met één punt per tick`),
          [0, 1].map((v) => [path(`M60 ${Y(v)}H500`, "el-grid"), text(52, Y(v) + 5, v ? T("end", "eind") : T("start", "begin"), "end", "el-value")]),
          path("M" + Array.from({ length: 101 }, (_, i) => `${X(i / 100).toFixed(1)} ${Y(f(i / 100)).toFixed(1)}`).join("L"), "el-signal"), text(280, 216, T("time", "tijd"), null, "el-value"),
          path("M60 250H500", "el-axis"), Array.from({ length: ticks + 1 }, (_, i) => s("circle", { cx: 100 + f(i / ticks) * 360, cy: 250, r: 5, class: "el-marker" })), text(280, 280, T("the movement itself", "de beweging zelf"), null, "el-value")));
        const quarter = f(0.25);
        const past = Math.max(...Array.from({ length: 101 }, (_, i) => f(i / 100))) > 1.001;
        ui.out([[T("After a quarter of the time", "Na een kwart van de tijd"), Math.round(quarter * 100) + T("% of the way", "% van de weg")], ["In code", trans() === "linear" ? "Tween.TRANS_LINEAR" : `TRANS_${trans().toUpperCase()}, EASE_${ease().toUpperCase()}`]]);
        ui.say(trans() === "linear" ? T("The same speed all the time. Good for a conveyor belt, stiff for almost everything else.", "Steeds dezelfde snelheid. Goed voor een lopende band, houterig voor bijna al het andere.") : past ? T("It goes past the end and comes back. Fun for a menu, strange for a lift.", "Het gaat voorbij het eind en komt terug. Leuk voor een menu, raar voor een lift.") : ease() === "out" ? T("It reacts at once and lands softly: a good default.", "Het reageert meteen en landt zacht: een goede standaardkeuze.") : T("It hesitates and then speeds up: something that falls or leaves.", "Het aarzelt en versnelt dan: iets wat valt of vertrekt."));
      };
    },

    volume(ui) {
      const value = ui.slider(T("Volume slider", "Volumeschuif"), { min: 0, max: 1, step: 0.01, value: 0.5, show: (v) => v.toFixed(2) });
      return () => {
        const db = GDLab.decibels(value());
        const X = (v) => 70 + v * 430;
        const Y = (d) => 30 + (Math.min(0, Math.max(-60, d)) / -60) * 160;
        ui.draw(svg(550, 235, T(`Slider at ${value()}: ${value() ? db.toFixed(1) + " decibels" : "silence"}`, `Schuif op ${value()}: ${value() ? db.toFixed(1) + " decibel" : "stilte"}`),
          [0, -20, -40, -60].map((d) => [path(`M70 ${Y(d)}H500`, "el-grid"), text(62, Y(d) + 5, `${d} dB`, "end", "el-value")]), [0, 0.5, 1].map((v) => text(X(v), 212, String(v), null, "el-value")), text(285, 230, T("slider", "schuif"), null, "el-value"),
          path("M" + Array.from({ length: 200 }, (_, i) => (i + 1) / 200).map((v) => `${X(v).toFixed(1)} ${Y(GDLab.decibels(v)).toFixed(1)}`).join("L"), "el-signal"), s("circle", { cx: X(value()), cy: Y(db), r: 6, class: "el-marker" })));
        ui.out([["`linear_to_db(value)`", value() ? db.toFixed(1) + " dB" : T("-inf: silence", "-inf: stilte"), "good"], [T("Wrong: the value itself as decibels", "Fout: de waarde zelf als decibel"), T(`${value().toFixed(2)} dB, so about full volume`, `${value().toFixed(2)} dB, dus ongeveer vol volume`), "bad"]]);
        ui.say(value() === 0 ? T("Zero gives minus infinity. Godot understands that: it is silent.", "Nul geeft min oneindig. Godot begrijpt dat: het is stil.") : value() < 0.1 ? T("Near zero the curve drops steeply. That is why the first bit of a slider makes such a difference.", "Bij nul loopt de curve steil omlaag. Daarom maakt het eerste stukje van een schuif zoveel verschil.") : T("Each time you halve the slider, 6 dB goes off.", "Elke keer dat je de schuif halveert, gaat er 6 dB af."));
      };
    },

    anchors(ui) {
      const kind = ui.select(T("Attached to", "Vast aan"), [["left", T("left", "links")], ["right", T("right", "rechts")], ["centre", T("the middle", "het midden")], ["full", T("both sides (Full width)", "beide kanten (Full width)")]], "right");
      const width = ui.slider(T("Width of the window", "Breedte van het venster"), { min: 240, max: 1200, step: 20, value: 640, show: (v) => `${v} px` });
      return () => {
        const a = GDLab.anchors(kind(), width());
        const k = 520 / 1200;
        ui.draw(svg(560, 190, T(`A window of ${width()} pixels with a control from ${a.x} to ${a.x + a.size}`, `Een venster van ${width()} pixels met een control van ${a.x} tot ${a.x + a.size}`),
          s("rect", { x: 20, y: 25, width: width() * k, height: 130, class: "el-box" }), s("rect", { x: 20 + a.x * k, y: 70, width: a.size * k, height: 40, class: "el-marker" }),
          [...new Set([a.al, a.ar])].map((v) => path(`M${20 + v * width() * k} 15V165`, "el-cross")), text(20, 182, T("dashed: the anchors", "gestippeld: de anchors"), "start", "el-value")));
        ui.out([[T("Anchors, left and right", "Anchors, links en rechts"), T(`${a.al} and ${a.ar}`, `${a.al} en ${a.ar}`)], [T("Offsets, left and right", "Offsets, links en rechts"), T(`${a.ol} and ${a.or}`, `${a.ol} en ${a.or}`)], [T("Position x", "Positie x"), `${a.x} px`], [T("Width", "Breedte"), `${a.size} px`]]);
        ui.say({ left: T("Nothing changes when the window grows: it hangs on to the left side.", "Er verandert niets als het venster groeit: het hangt aan de linkerkant."), right: T("The distance to the right side stays 20 pixels, so the position moves along.", "De afstand tot de rechterkant blijft 20 pixels, dus de positie schuift mee."), centre: T("Always in the middle, with a fixed width.", "Altijd in het midden, met een vaste breedte."), full: T("Both sides hold on, so the **width** grows along. The offsets never change.", "Beide kanten zitten vast, dus de **breedte** groeit mee. De offsets veranderen nooit.") }[kind()]);
      };
    },

    pixels(ui) {
      const kind = ui.select(T("The line", "De regel"), [["uv", T("UV as a color", "UV als kleur")], ["step", "step"], ["smoothstep", "smoothstep"], ["circle", T("circle", "cirkel")], ["waves", T("waves", "golven")]], "uv");
      const k = ui.slider(T("The value", "De waarde"), { min: 0.05, max: 0.95, step: 0.05, value: 0.5, show: (v) => v.toFixed(2) });
      return () => {
        const N = 24;
        const p = GDLab.PIXELS[kind()];
        const color = (u, v) => `rgb(${p.f(u, v, k()).map((c) => Math.round(c * 255)).join(" ")})`;
        const cells = [];
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) cells.push(s("rect", { x: 150 + x * 10, y: 20 + y * 10, width: 10.5, height: 10.5, fill: color((x + 0.5) / N, (y + 0.5) / N) }));
        ui.draw(svg(540, 290, T(`What the line makes of ${N} by ${N} pixels`, `Wat de regel van ${N} bij ${N} pixels maakt`), cells, text(144, 30, "(0, 0)", "end", "el-value"), text(396, 262, "(1, 1)", "start", "el-value")));
        ui.out([[T("The line", "De regel"), p.line(k().toFixed(2))]]);
        ui.say({ uv: T("Red is `UV.x`, green is `UV.y`. This picture is also a useful test: you see at once whether your UV is right. (The value does nothing here.)", "Rood is `UV.x`, groen is `UV.y`. Dit plaatje is ook een handige test: je ziet meteen of je UV klopt. (De waarde doet hier niets.)"), step: T("A hard edge: left of the value 0, right of it 1.", "Een harde rand: links van de waarde 0, rechts ervan 1."), smoothstep: T("The same edge, but soft: it takes 0.4 to go from black to white.", "Dezelfde rand, maar zacht: van zwart naar wit gaat over 0,4."), circle: T("1 where the distance to the middle is smaller than the value. So the value is the radius.", "1 waar de afstand tot het midden kleiner is dan de waarde. De waarde is dus de straal."), waves: T("A sine goes from -1 to 1. Half of it plus a half makes it fit between 0 and 1.", "Een sinus gaat van -1 tot 1. De helft ervan plus een half past tussen 0 en 1.") }[kind()]);
      };
    },

    tunnel(ui) {
      const speed = ui.slider(T("Speed", "Snelheid"), { min: 300, max: 6000, step: 20, value: 3000, show: (v) => `${v} px/s` });
      const ticks = ui.select(T("Physics ticks per second", "Physics-ticks per seconde"), [["60", "60"], ["120", "120"], ["240", "240"]], "60");
      const wall = ui.slider(T("Thickness of the wall", "Dikte van de muur"), { min: 4, max: 64, step: 4, value: 16, show: (v) => `${v} px` });
      const start = ui.slider(T("Starting point", "Beginpunt"), { min: 0, max: 100, step: 1, value: 20, show: (v) => `${v} px` });
      return () => {
        const r = GDLab.tunnel(speed(), +ticks(), wall(), start());
        const X = (x) => 20 + x;
        const safe = r.step <= wall() + 8;
        ui.draw(svg(560, 150, T(`The bullet moves ${r.step.toFixed(1)} pixels per tick and ${r.hit ? "hits" : "misses"} the wall of ${wall()} pixels`, `De kogel beweegt ${r.step.toFixed(1)} pixels per tick en ${r.hit ? "raakt" : "mist"} de muur van ${wall()} pixels`),
          path("M20 70H540", "el-grid"), s("rect", { x: X(300), y: 20, width: wall(), height: 100, class: "el-hole" }), r.places.filter((x) => x < 515).map((x) => s("circle", { cx: X(x), cy: 70, r: 4, class: "el-marker" })), text(X(300) + wall() / 2, 140, T("wall", "muur"), null, "el-value")));
        ui.out([[T("Step per tick", "Stap per tick"), r.step.toFixed(1) + " px"], [T("Always hits up to", "Altijd raak tot"), `${wall()} + 8 = ${wall() + 8} px per tick`], [T("This time", "Deze keer"), r.hit ? T("hit", "raak") : T("straight through", "er dwars doorheen"), r.hit ? "good" : "bad"]]);
        ui.say(safe ? T("The steps are small enough: there is always a tick in which the bullet touches the wall.", "De stappen zijn klein genoeg: er is altijd een tick waarin de kogel de muur raakt.") : r.hit ? T("A hit, but by luck. Move the starting point and it can go right through.", "Raak, maar met geluk. Verschuif het beginpunt en hij kan er dwars doorheen gaan.") : T("No tick in which it touches the wall. For the physics, nothing happened.", "Geen tick waarin hij de muur raakt. Voor de physics is er niets gebeurd."));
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
        const update = () => { value.textContent = num(o.show(get())); input.setAttribute("aria-valuetext", value.textContent); };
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
      out: (rows) => Course.fill(outputs, rows.map(([label, value, state]) => el("div", { class: state ? "is-" + state : null }, el("dt", null, Course.rich(label)), el("dd", null, num(value))))),
      say: (t) => Course.fill(advice, Course.rich(t)),
      draw: (node) => Course.fill(drawing, node),
    };
    redraw = LABS[b.lab](ui);
    redraw();
    return el("div", { class: "py-block el-lab" },
      el("div", { class: "py-block-head" }, el("p", { class: "py-block-title" }, el("span", { class: "py-badge", text: "Lab" }), " ", Course.rich(b.title))),
      b.text ? el("p", null, Course.rich(b.text)) : null,
      controls, drawing, outputs, advice,
      b.tryThis ? [el("p", { class: "py-try-title", text: T("Try this", "Probeer dit") }), el("ul", { class: "py-list" }, b.tryThis.map((x) => el("li", null, Course.rich(x))))] : null);
  };
})();
