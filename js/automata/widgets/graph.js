/*
 * js/automata/widgets/graph.js: draws an automaton as an SVG picture.
 *
 *   const pic = AU.drawAutomaton(m, { label })   m: see js/automata/automaton.js
 *   pic.svg                        the <svg> element (put it in the page)
 *   pic.highlight(states, edges)   states: Set of names to light up; edges: [{ from, sym, to }]
 *
 * Layout: the states in a row from left to right (in the order of m.states). An edge to the next
 * state is a straight line; longer edges forward bend upwards, edges back bend downwards; an edge
 * from a state to itself is a loop above it. The start state has an arrow from the left; final
 * states have a double circle. Colours are in css/automata/automata.css (classes, no styles here).
 */
(function () {
  const { svg } = AU;
  const R = 22;
  const GAP = 124;

  AU.drawAutomaton = function (m, opts) {
    opts = opts || {};
    const pos = {};
    m.states.forEach((s, i) => (pos[s] = { x: 64 + i * GAP, y: 0 }));
    const markerId = AU.uid("arrow");
    const markerOn = AU.uid("arrow-on");

    // one line per (from, to) with all its symbols
    const groups = new Map();
    for (const e of m.edges) {
      const k = e.from + "\u0000" + e.to;
      if (!groups.has(k)) groups.set(k, { from: e.from, to: e.to, syms: [] });
      if (!groups.get(k).syms.includes(e.sym)) groups.get(k).syms.push(e.sym);
    }
    const index = (s) => m.states.indexOf(s);
    const has = (a, b) => groups.has(a + "\u0000" + b);

    let top = -R - 10;
    let bottom = R + 10;
    const edgeEls = [];
    const parts = [];

    for (const g of groups.values()) {
      const a = pos[g.from];
      const b = pos[g.to];
      const label = g.syms.join(",");
      let d;
      let lx;
      let ly;
      if (g.from === g.to) {
        const dx = R * Math.sin(Math.PI / 7);
        const dy = R * Math.cos(Math.PI / 7);
        d = `M ${a.x - dx} ${a.y - dy} C ${a.x - 30} ${a.y - R - 46} ${a.x + 30} ${a.y - R - 46} ${a.x + dx} ${a.y - dy}`;
        lx = a.x;
        ly = a.y - R - 40;
        top = Math.min(top, ly - 14);
      } else {
        const dist = Math.abs(index(g.to) - index(g.from));
        const forward = index(g.to) > index(g.from);
        let bend = 0;
        if (dist > 1) bend = 44 + 34 * dist;
        else if (has(g.to, g.from)) bend = 30;
        const dir = forward ? -1 : 1; // forward: up, back: down
        const qx = (a.x + b.x) / 2;
        const qy = a.y + dir * bend * (dist > 1 || has(g.to, g.from) ? 1 : 0);
        const from = towards(a, { x: qx, y: qy }, R);
        const to = towards(b, { x: qx, y: qy }, R + 1);
        d = `M ${from.x} ${from.y} Q ${qx} ${qy} ${to.x} ${to.y}`;
        lx = qx;
        const mid = 0.25 * from.y + 0.5 * qy + 0.25 * to.y;
        ly = mid + (qy < a.y ? -8 : qy > a.y ? 18 : -8);
        top = Math.min(top, ly - 14);
        bottom = Math.max(bottom, ly + 6);
      }
      const path = svg("path", { d, class: "au-edge", "marker-end": `url(#${markerId})` });
      path.dataset.from = g.from;
      path.dataset.to = g.to;
      path.dataset.syms = g.syms.join("");
      const text = svg("text", { x: lx, y: ly, class: "au-edge-label", "text-anchor": "middle" }, label);
      edgeEls.push({ g, path, text });
      parts.push(path, text);
    }

    const nodeEls = {};
    const nodes = m.states.map((s) => {
      const p = pos[s];
      const final = m.finals.includes(s);
      const g = svg("g", { class: "au-node" + (final ? " is-final" : "") },
        svg("circle", { cx: p.x, cy: p.y, r: R, class: "au-node-c" }),
        final ? svg("circle", { cx: p.x, cy: p.y, r: R - 4, class: "au-node-c2" }) : null,
        svg("text", { x: p.x, y: p.y + 5, class: "au-node-label", "text-anchor": "middle" }, s));
      nodeEls[s] = g;
      return g;
    });

    const s0 = pos[m.start];
    const startArrow = svg("path", { d: `M ${s0.x - R - 34} ${s0.y} L ${s0.x - R - 2} ${s0.y}`, class: "au-edge au-start", "marker-end": `url(#${markerId})` });

    const width = 64 + (m.states.length - 1) * GAP + 50;
    const marker = (id, cls) => svg("marker", { id, viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" },
      svg("path", { d: "M 0 0 L 10 5 L 0 10 z", class: cls }));
    const title = svg("title", null, describe(m));
    const picture = svg("svg", {
      class: "au-graph",
      viewBox: `0 ${Math.floor(top)} ${width} ${Math.ceil(bottom - top)}`,
      role: "img",
      "aria-label": opts.label || describe(m),
      width: width,
    }, title, svg("defs", null, marker(markerId, "au-arrowhead"), marker(markerOn, "au-arrowhead is-on")), startArrow, parts, nodes);

    return {
      svg: picture,
      highlight(states, edges) {
        for (const [s, el] of Object.entries(nodeEls)) el.classList.toggle("is-on", !!(states && states.has(s)));
        for (const { g, path, text } of edgeEls) {
          const on = !!(edges && edges.some((e) => e.from === g.from && e.to === g.to));
          path.classList.toggle("is-on", on);
          text.classList.toggle("is-on", on);
          path.setAttribute("marker-end", `url(#${on ? markerOn : markerId})`);
        }
      },
    };
  };

  function towards(c, p, r) {
    const dx = p.x - c.x;
    const dy = p.y - c.y;
    const l = Math.hypot(dx, dy) || 1;
    return { x: +(c.x + (dx / l) * r).toFixed(1), y: +(c.y + (dy / l) * r).toFixed(1) };
  }

  /* the picture in words, for screen readers (and as a tooltip) */
  function describe(m) {
    const t = AU.t;
    const edges = m.edges.map((e) => `${e.from} –${e.sym}→ ${e.to}`).join(", ");
    return t("graphDesc", { start: m.start, finals: m.finals.join(", ") || "–", edges: edges || "–" });
  }
  AU.describeAutomaton = describe;
})();
