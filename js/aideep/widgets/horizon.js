/*
 * widgets/horizon.js: extrapolating the "time horizon" of AI agents.
 *
 * METR (Kwa et al. 2025) measured, for many models, the length of tasks (in the time a skilled
 * human needs) that the model completes with 50 % success. From 2019 to 2025 this "50 % time
 * horizon" doubled about every 7 months; the best models of early 2025 were around one hour.
 * This demo extends that trend with the doubling time and starting point you choose, and shows
 * when it would cross a working day, a working week and a working month. The shaded band shows
 * how much the answer moves if the doubling time is 25 % shorter or 50 % longer.
 * An extrapolation is not a forecast: trends bend, and 50 % success on a test task is not
 * reliable work in the real world. The point is how sensitive such predictions are.
 *
 *   AI.widgets.horizon() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  hzLabel: "Task length that agents complete half of the time, extended from early 2025",
  hzDoubling: "Doubling time",
  hzStart: "Time horizon in March 2025",
  hzYear: "year",
  hzLength: "task length (log scale)",
  hzTrend: "trend",
  hzDay: "1 working day (8 h)",
  hzWeek: "1 working week (40 h)",
  hzMonth: "1 working month (167 h)",
  hzWhen: "{what}: around {y} (band: {a} to {b})",
  hzMonths: "{n} months",
});

AI.widgets.horizon = function () {
  const T0 = 2025.2;
  const s = { doubling: 7, start: 60 };
  const canvas = AI.canvas(560, 300, AI.t("hzLabel"));
  const list = AI.el("ul", { class: "ad-checks" });
  const at = (year, d) => s.start * Math.pow(2, ((year - T0) * 12) / d);
  const when = (minutes, d) => T0 + (Math.log2(minutes / s.start) * d) / 12;
  const fmtY = (y) => (y > 2100 ? "after 2100" : String(Math.floor(y)) + (y % 1 < 0.5 ? " (first half)" : " (second half)"));
  const fmtMin = (v) => (v < 1 ? Math.round(v * 60) + " s" : v < 60 ? Math.round(v) + " min" : v < 60 * 24 ? Math.round(v / 60) + " h" : Math.round(v / 60 / 24) + " d");

  function draw() {
    const years = [];
    for (let y = 2019; y <= 2032; y += 0.1) years.push(y);
    const line = (d) => years.map((y) => [y, at(y, d)]);
    AI.chart(canvas, {
      x: { min: 2019, max: 2032, label: AI.t("hzYear"), ticks: [2019, 2021, 2023, 2025, 2027, 2029, 2031], format: String },
      y: { min: 1 / 60, max: 60 * 24 * 365, log: true, label: AI.t("hzLength"), ticks: [1 / 60, 1, 60, 60 * 24, 60 * 24 * 30, 60 * 24 * 365], format: (v) => ({ [1 / 60]: "1 s", 1: "1 min", 60: "1 h", 1440: "1 day", 43200: "1 month", 525600: "1 year" })[v] || fmtMin(v) },
      bands: [{ upper: line(s.doubling * 0.75), lower: line(s.doubling * 1.5), color: "rgba(51,140,237,0.15)" }],
      series: [{ points: line(s.doubling), color: AI.color.get("--ai-c1"), label: AI.t("hzTrend"), labelAt: 60 }],
      hlines: [
        { y: 8 * 60, label: AI.t("hzDay"), color: "rgba(227,193,73,0.5)" },
        { y: 40 * 60, label: AI.t("hzWeek"), color: "rgba(227,193,73,0.5)" },
        { y: 167 * 60, label: AI.t("hzMonth"), color: "rgba(227,193,73,0.5)" },
      ],
      points: [{ x: T0, y: s.start, color: AI.color.get("--accent") }],
    });
    AI.fill(
      list,
      [["hzDay", 8 * 60], ["hzWeek", 40 * 60], ["hzMonth", 167 * 60]].map(([k, m]) =>
        AI.el("li", null, AI.t("hzWhen", { what: AI.t(k), y: fmtY(when(m, s.doubling)), a: fmtY(when(m, s.doubling * 0.75)), b: fmtY(when(m, s.doubling * 1.5)) }))
      )
    );
  }

  const root = AI.el(
    "div",
    { class: "ad-layout" },
    AI.el("div", { class: "ai-plot-wrap" }, canvas.node, list),
    AI.el(
      "div",
      { class: "ai-controls ad-controls" },
      AI.slider({ label: AI.t("hzDoubling"), min: 3, max: 18, value: s.doubling, format: (v) => AI.t("hzMonths", { n: v }), onInput: (v) => ((s.doubling = v), draw()) }),
      AI.slider({ label: AI.t("hzStart"), min: 10, max: 240, step: 5, value: s.start, format: fmtMin, onInput: (v) => ((s.start = v), draw()) })
    )
  );
  draw();
  root.test = { state: s, when };
  return root;
};
