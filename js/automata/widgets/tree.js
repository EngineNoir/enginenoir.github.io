/*
 * js/automata/widgets/tree.js: draws a tree (a parse tree or a syntax tree) as an SVG picture.
 *
 *   AU.drawTree(node, { label })
 *     node: { label: "expr", children: [...] } for a rule, { label: "7", leaf: true } for a symbol
 *           from the input; op: true draws a node as an operator (in syntax trees)
 *
 * Every subtree gets the width it needs; the children stand side by side under their parent, so
 * the leaves (the input) read from left to right.
 */
(function () {
  const { svg } = AU;
  const ROW = 54;

  AU.drawTree = function (root, opts) {
    opts = opts || {};
    const GAP = 8;
    let depthMax = 0;
    const placed = [];
    const widthOf = (label) => Math.max(34, String(label).length * 9 + 18);

    // first the width every subtree needs, then place the children side by side under their parent
    (function measure(n, depth) {
      depthMax = Math.max(depthMax, depth);
      n._d = depth;
      const kids = n.children || [];
      kids.forEach((c) => measure(c, depth + 1));
      const below = kids.reduce((sum, c) => sum + c._w, 0) + GAP * Math.max(0, kids.length - 1);
      n._w = Math.max(widthOf(n.label), below);
    })(root, 0);
    (function place(n, left) {
      n._x = left + n._w / 2;
      placed.push(n);
      const kids = n.children || [];
      const below = kids.reduce((sum, c) => sum + c._w, 0) + GAP * Math.max(0, kids.length - 1);
      let x = left + (n._w - below) / 2;
      for (const c of kids) {
        place(c, x);
        x += c._w + GAP;
      }
    })(root, 0);
    const x = root._w;

    const yOf = (n) => 22 + n._d * ROW;
    const lines = [];
    const boxes = [];
    for (const n of placed) {
      for (const c of n.children || []) lines.push(svg("line", { x1: n._x, y1: yOf(n) + 12, x2: c._x, y2: yOf(c) - 13, class: "au-tree-line" }));
      const w = widthOf(n.label);
      const cls = n.leaf ? "is-leaf" : n.op ? "is-op" : "is-rule";
      boxes.push(svg("g", { class: "au-tree-node " + cls },
        svg("rect", { x: n._x - w / 2, y: yOf(n) - 13, width: w, height: 26, rx: n.leaf ? 0 : 6 }),
        svg("text", { x: n._x, y: yOf(n) + 5, "text-anchor": "middle" }, n.label)));
    }
    const width = Math.max(x, 60);
    const height = 22 + depthMax * ROW + 20;
    return svg("svg", { class: "au-tree", viewBox: `-4 0 ${width + 8} ${height}`, width: width + 8, role: "img", "aria-label": opts.label || AU.t("treeLabel") },
      svg("title", null, opts.label || AU.t("treeLabel")), lines, boxes);
  };
})();
