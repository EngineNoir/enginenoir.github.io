/*
 * widgets/context.js: managing the context window of an agent ("context engineering").
 *
 * A made-up but typical session of 30 turns: in each turn the model writes a message and a tool
 * call, and the tool result goes into the context. Some results are huge (a long file, a log).
 * Three facts matter at the end:
 *   F1  turn 1, from the user:        "keep it compatible with Python 3.9"
 *   F2  turn 6, inside a tool result: "the failing test is tests/test_io.py"
 *   F3  turn 12, from the user:       "never write the API key to the log"
 * What happens when the context is full depends on the strategy of the harness:
 *   none     the run stops with an error (the request is too long)
 *   drop     forget the oldest turns
 *   trim     replace old tool results (older than 5 turns) by a short stub, then drop if needed
 *   compact  at 80 % full, summarise everything but the last 5 turns; the summary keeps what the
 *            user asked, not the details of tool output
 * Two extras: sub-agents (a big result is read by a helper with its own context, which returns a
 * 400-token summary that includes the facts) and a notes file (the agent writes facts down and
 * reads them back after compaction or dropping).
 * The sizes are illustrative; the mechanics are those of real harnesses.
 *
 *   AI.widgets.context() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  cxLabel: "Size of the context in tokens at every turn of the session, with the size of the context window",
  cxWindow: "Context window",
  cxStrategy: "When the context is full",
  cx_none: "do nothing (the request fails)",
  cx_drop: "drop the oldest turns",
  cx_trim: "trim old tool results, then drop",
  cx_compact: "compact: summarise the old part",
  cxSub: "Sub-agents read the big files and logs",
  cxNotes: "The agent keeps a notes file",
  cxTurn: "turn",
  cxTokens: "tokens in context",
  cxWindowLine: "window",
  cxFacts: "At the end, does the agent still know …",
  cxF1: "F1 (turn 1): keep it compatible with Python 3.9",
  cxF2: "F2 (turn 6): the failing test is tests/test_io.py",
  cxF3: "F3 (turn 12): never write the API key to the log",
  cxKnown: "yes",
  cxNotesKnown: "yes, from the notes file",
  cxLost: "no, forgotten",
  cxOverflow: "The run stopped at turn {t}: the context no longer fits in the window.",
  cxRead: "Tokens read by the model over the whole session: {n} (every call reads the whole context again, so cost grows faster than the session).",
  cxEnd: "Context at the end: {n} tokens",
  cxPart_system: "system prompt and tools",
  cxPart_summary: "summary",
  cxPart_user: "user messages",
  cxPart_model: "model messages and calls",
  cxPart_result: "tool results",
  cxPart_stub: "stubs of removed results",
  cxPart_notes: "notes",
});

AI.widgets.context = function () {
  const s = { window: 32000, strategy: "compact", sub: false, notes: false };
  const SYSTEM = 4000;
  const RESULTS = [1200, 800, 6000, 300, 2500, 4000, 700, 9000, 400, 3000, 1500, 600, 5000, 800, 2000, 12000, 500, 900, 3500, 700, 1200, 7000, 400, 2500, 800, 4500, 600, 1500, 900, 1000];

  function session() {
    let items = [{ kind: "system", tokens: SYSTEM, turn: 0, facts: [] }];
    const notes = new Set();
    const sizes = [];
    let read = 0;
    let overflow = null;
    const total = () => items.reduce((a, it) => a + it.tokens, 0);
    const seen = (facts) => s.notes && facts.forEach((f) => notes.add(f));

    for (let t = 1; t <= 30; t++) {
      if (t === 1) items.push({ kind: "user", tokens: 200, turn: t, facts: ["F1"] });
      if (t === 12) items.push({ kind: "user", tokens: 120, turn: t, facts: ["F3"] });
      if (t === 1 || t === 12) seen(t === 1 ? ["F1"] : ["F3"]);
      read += total(); // the model is called with the whole context
      items.push({ kind: "model", tokens: 200, turn: t, facts: [] });
      let size = RESULTS[t - 1];
      if (s.sub && size > 2000) size = 400;
      const facts = t === 6 ? ["F2"] : [];
      items.push({ kind: "result", tokens: size, turn: t, facts });
      seen(facts);
      if (s.notes) items.push({ kind: "notes", tokens: 30, turn: t, facts: [] });

      const limit = s.window;
      if (s.strategy === "none" && total() > limit) {
        overflow = t;
        sizes.push([t, total()]);
        break;
      }
      if (s.strategy === "trim" && total() > limit) {
        items = items.map((it) => (it.kind === "result" && it.turn <= t - 5 ? { kind: "stub", tokens: 50, turn: it.turn, facts: [] } : it));
      }
      if (s.strategy === "compact" && total() > 0.8 * limit) {
        const old = items.filter((it) => it.kind !== "system" && it.turn <= t - 5);
        if (old.length) {
          const kept = [...new Set(old.filter((it) => it.kind === "user" || it.kind === "summary").flatMap((it) => it.facts))];
          const summary = { kind: "summary", tokens: Math.min(1500, Math.round(old.reduce((a, it) => a + it.tokens, 0) * 0.1)), turn: t - 5, facts: kept };
          items = [items[0], summary, ...items.filter((it) => it.kind !== "system" && it.turn > t - 5)];
          if (s.notes) items.push({ kind: "notes", tokens: 300, turn: t, facts: [] }); // read the notes back
        }
      }
      while (s.strategy !== "none" && total() > limit && items.length > 2) items.splice(1, 1); // drop the oldest
      sizes.push([t, total()]);
    }
    const known = {};
    for (const f of ["F1", "F2", "F3"]) {
      if (items.some((it) => it.facts.includes(f))) known[f] = "known";
      else if (notes.has(f)) known[f] = "notes";
      else known[f] = "lost";
    }
    if (overflow) for (const f of ["F1", "F2", "F3"]) known[f] = "lost";
    return { items, sizes, read, overflow, known, total: total() };
  }

  const canvas = AI.canvas(560, 260, AI.t("cxLabel"));
  const facts = AI.el("ul", { class: "ad-checks" });
  const info = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });
  const parts = AI.el("div", { class: "ad-stackbar-wrap" });

  function draw() {
    const r = session();
    const max = Math.max(s.window, ...r.sizes.map((p) => p[1])) * 1.1;
    AI.chart(canvas, {
      x: { min: 1, max: 30, label: AI.t("cxTurn"), ticks: [1, 5, 10, 15, 20, 25, 30] },
      y: { min: 0, max, label: AI.t("cxTokens"), format: (v) => (v >= 1000 ? Math.round(v / 1000) + "k" : String(v)) },
      series: [{ points: r.sizes, color: AI.color.get("--ai-c1"), dots: true }],
      hlines: [{ y: s.window, label: AI.t("cxWindowLine") + " " + Math.round(s.window / 1000) + "k", color: AI.color.get("--ai-c0") }],
      vlines: [6, 12].map((x) => ({ x, color: "rgba(227,193,73,0.35)" })),
    });
    const mark = { known: "✓ " + AI.t("cxKnown"), notes: "✓ " + AI.t("cxNotesKnown"), lost: "✗ " + AI.t("cxLost") };
    AI.fill(
      facts,
      ["F1", "F2", "F3"].map((f) => AI.el("li", { class: r.known[f] === "lost" ? "is-bad" : "is-good" }, AI.el("span", { text: AI.t("cx" + f) }), AI.el("strong", { text: mark[r.known[f]] })))
    );
    info.textContent = r.overflow ? AI.t("cxOverflow", { t: r.overflow }) : AI.t("cxRead", { n: r.read.toLocaleString("en") });
    // what fills the context at the end
    const kinds = ["system", "summary", "user", "model", "result", "stub", "notes"];
    const bar = AI.el("div", { class: "ad-stackbar", attrs: { "aria-hidden": "true" } });
    const legend = AI.el("ul", { class: "ad-legend" });
    for (const k of kinds) {
      const n = r.items.filter((it) => it.kind === k).reduce((a, it) => a + it.tokens, 0);
      if (!n) continue;
      const seg = AI.el("span", { class: "ad-seg is-" + k });
      seg.style.width = `${(n / Math.max(s.window, r.total)) * 100}%`;
      bar.append(seg);
      legend.append(AI.el("li", null, AI.el("span", { class: "ad-swatch is-" + k }), `${AI.t("cxPart_" + k)}: ${n.toLocaleString("en")}`));
    }
    AI.fill(parts, AI.el("p", { class: "ai-small ai-muted", text: AI.t("cxEnd", { n: r.total.toLocaleString("en") }) }), bar, legend);
  }

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node, parts),
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("cxWindow"), min: 16000, max: 200000, step: 4000, value: s.window, format: (v) => Math.round(v / 1000) + "k", onInput: (v) => ((s.window = v), draw()) }),
      AI.select({ label: AI.t("cxStrategy"), value: s.strategy, options: ["none", "drop", "trim", "compact"].map((k) => [k, AI.t("cx_" + k)]), onChange: (v) => ((s.strategy = v), draw()) }),
      AI.toggle({ label: AI.t("cxSub"), checked: s.sub, onChange: (v) => ((s.sub = v), draw()) }),
      AI.toggle({ label: AI.t("cxNotes"), checked: s.notes, onChange: (v) => ((s.notes = v), draw()) })
    ),
    AI.el("div", null, AI.el("p", { class: "ad-subtitle", text: AI.t("cxFacts") }), facts, info)
  );
  draw();
  root.test = { state: s, session, draw };
  return root;
};
