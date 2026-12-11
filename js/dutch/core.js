/*
 * js/dutch/core.js: small helpers for the Dutch practice page (namespace DU).
 *
 *   DU.el(tag, props, ...children)   build an element (props: class, text, on, attrs, dataset, other DOM properties)
 *   DU.fill(node, ...children)       replace the children of a node
 *   DU.rich(text)                    **bold**, *italic*, `code` → a fragment (no HTML is ever parsed)
 *   DU.shuffle(list), DU.pick(list)  random helpers (Math.random: a new mix on every load)
 *   DU.sample(list, n, weight)       n different items, optionally weighted
 *   DU.record                        progress, kept in the browser and the progress file (js/shared/progress.js)
 *   DU.stats                         right/wrong counts per item (in DU.record)
 *   DU.cap(text)                     first letter as a capital
 */
window.DU = window.DU || {};

DU.el = function (tag, props, ...children) {
  const node = document.createElement(tag);
  if (props) {
    for (const [key, value] of Object.entries(props)) {
      if (value == null || value === false) continue;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = value;
      else if (key === "on") for (const [type, fn] of Object.entries(value)) node.addEventListener(type, fn);
      else if (key === "attrs") for (const [name, v] of Object.entries(value)) v != null && v !== false && node.setAttribute(name, v === true ? "" : v);
      else if (key === "dataset") Object.assign(node.dataset, value);
      else node[key] = value;
    }
  }
  DU.append(node, children);
  return node;
};

DU.append = function (node, children) {
  for (const child of [children].flat(Infinity)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
};

DU.fill = (node, ...children) => (node.replaceChildren(), DU.append(node, children));

DU.rich = function (text) {
  const fragment = document.createDocumentFragment();
  const source = String(text);
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*\s][^*]*)\*/g;
  let last = 0;
  let m;
  while ((m = pattern.exec(source))) {
    if (m.index > last) fragment.append(source.slice(last, m.index));
    if (m[1] != null) fragment.append(DU.el("code", { text: m[1] }));
    else if (m[2] != null) fragment.append(DU.el("strong", null, DU.rich(m[2])));
    else fragment.append(DU.el("em", null, DU.rich(m[3])));
    last = pattern.lastIndex;
  }
  if (last < source.length) fragment.append(source.slice(last));
  return fragment;
};

DU.button = (text, onClick, cls) => DU.el("button", { type: "button", class: "btn " + (cls || ""), text, on: { click: onClick } });

DU.cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

DU.shuffle = function (list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

DU.pick = (list) => list[Math.floor(Math.random() * list.length)];

/* n different items; weight(item) > 0 makes an item more likely (weighted sampling without repeats). */
DU.sample = function (list, n, weight) {
  if (!weight) return DU.shuffle(list).slice(0, n);
  // Efraimidis–Spirakis: key = random^(1/weight), take the largest keys.
  return list
    .map((item) => ({ item, key: Math.pow(Math.random(), 1 / Math.max(0.01, weight(item))) }))
    .sort((a, b) => b.key - a.key)
    .slice(0, n)
    .map((x) => x.item);
};

/*
 * What was done (js/shared/progress.js): kept in this browser's localStorage and in the student's
 * progress file.
 *   DU.record.extra.stats   right/wrong counts per item ({ id: [right, wrong] }), for "more of my mistakes"
 *   skills (feedback.js)    card:<kind of word> and fill:<type of sentence>
 */
DU.record = Progress.create({
  course: "dutch",
  title: "Dutch practice: de, het, die, dat, deze, dit",
  // answer counts from before the shared progress store (read once, then removed)
  migrate() {
    try {
      const old = JSON.parse(Progress.storage.takeOld("du-stats-v1") || "null");
      return old && typeof old === "object" ? { stats: old } : null;
    } catch (e) {
      return null;
    }
  },
  mergeExtra(into, inc) {
    const stats = (into.stats = into.stats || {});
    for (const [id, row] of Object.entries((inc && inc.stats) || {})) {
      if (!Array.isArray(row) || row.length !== 2 || !row.every((x) => Number.isInteger(x) && x >= 0)) continue;
      const mine = stats[id] || [0, 0];
      stats[id] = [Math.max(mine[0], row[0]), Math.max(mine[1], row[1])];
    }
  },
});

/* Right and wrong answers per item, so "more of my mistakes" can pick difficult words more often. */
DU.stats = (function () {
  const data = () => (DU.record.extra.stats = DU.record.extra.stats || {});
  return {
    add(id, ok) {
      const row = data()[id] || [0, 0];
      row[ok ? 0 : 1]++;
      data()[id] = row;
    },
    get: (id) => data()[id] || [0, 0],
    /* 1 for an unseen item; higher after mistakes, lower after right answers. */
    weight(id) {
      const [right, wrong] = data()[id] || [0, 0];
      return Math.max(0.2, 1 + 3 * wrong - 0.5 * right);
    },
    difficult: () => Object.entries(data()).filter(([, [r, w]]) => w > r).map(([id]) => id),
  };
})();
