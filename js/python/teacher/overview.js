/*
 * teacher/overview.js: the anonymous class overview. Only counts, never names, so it can be
 * shown to the class.
 *
 *   PY.teacherViews.overview(view)
 *
 * Charts: big numbers, mastery per lesson, the students' verdict per exercise, the hardest quiz
 * questions, open misconceptions, exercises solved per student, and right answers by confidence.
 */
window.PY = window.PY || {};
PY.teacherViews = PY.teacherViews || {};

(function () {
  const median = (values) => {
    if (!values.length) return 0;
    const sorted = values.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[mid] : Math.round(((sorted[mid - 1] + sorted[mid]) / 2) * 10) / 10;
  };
  const percent = (v) => `${Math.round(v * 100)}%`;
  const allQuestions = () => PY.allBlocks("quiz").flatMap(({ block }) => block.questions);
  const plain = (text) => String(PY.L(text)).replace(/[`*]/g, "");

  /* Colours (teacher.css). Mastery is one hue, light = more; the verdicts are three separate hues. */
  const MASTERY = [
    { key: "mastered", color: "--tc-o3" },
    { key: "practising", color: "--tc-o2" },
    { key: "started", color: "--tc-o1" },
    { key: "notStarted", color: "--tc-none" },
  ];
  const VERDICTS = [
    { key: "self", color: "--tc-s1" },
    { key: "help", color: "--tc-s2" },
    { key: "notyet", color: "--tc-s3" },
    { key: "untried", color: "--tc-none" },
  ];
  const named = (list) => list.map((s) => ({ name: PY.t("tSeries_" + s.key), color: s.color }));

  function masteryChart(students) {
    const series = named(MASTERY);
    const rows = PY.lessons.map((lesson) => {
      const counts = [0, 0, 0, 0];
      for (const s of students) counts[3 - s.view.mastery(lesson).level] += 1;
      return { label: PY.rich(lesson.title), labelText: plain(lesson.title), counts };
    });
    return PY.chart.figure({
      title: PY.t("tChartMastery"),
      note: PY.t("tChartMasteryNote"),
      legend: series,
      plot: PY.chart.stacked({ rows, series }),
      table: { head: [PY.t("tColLesson"), ...series.map((s) => s.name)], rows: rows.map((r) => [r.labelText, ...r.counts.map(String)]) },
    });
  }

  function exerciseChart(students) {
    const series = named(VERDICTS);
    const rows = [];
    const tableRows = [];
    for (const lesson of PY.lessons) {
      const exercises = lesson.blocks.filter((b) => b.t === "exercise");
      if (!exercises.length) continue;
      rows.push({ heading: PY.rich(lesson.title) });
      for (const block of exercises) {
        const counts = [0, 0, 0, 0];
        for (const s of students) {
          const a = s.view.activity(`${lesson.id}/${block.id}`);
          counts[a.done ? (a.help ? 1 : 0) : a.verdict === "notyet" ? 2 : 3] += 1;
        }
        const title = plain(block.title);
        rows.push({ label: PY.rich(block.title), labelText: title, counts });
        tableRows.push([`${plain(lesson.title)} · ${title}`, ...counts.map(String)]);
      }
    }
    return PY.chart.figure({
      title: PY.t("tChartExercises"),
      note: PY.t("tChartExercisesNote"),
      legend: series,
      plot: PY.chart.stacked({ rows, series }),
      table: { head: [PY.t("tColExercise"), ...series.map((s) => s.name)], rows: tableRows },
    });
  }

  function quizChart(students) {
    const stats = [];
    for (const lesson of PY.lessons) {
      for (const block of lesson.blocks) {
        if (block.t !== "quiz") continue;
        for (const q of block.questions) {
          let answered = 0;
          let wrong = 0;
          let sure = 0;
          for (const s of students) {
            const state = s.view.question(q.id);
            if (!state) continue;
            answered += 1;
            if (state.last === "wrong") {
              wrong += 1;
              if (state.confidence === "sure") sure += 1;
            }
          }
          if (wrong) stats.push({ lesson, q, answered, wrong, sure, rate: wrong / answered });
        }
      }
    }
    stats.sort((a, b) => b.rate - a.rate || b.wrong - a.wrong);
    const top = stats.slice(0, 12);
    const tip = (x) => PY.t("tTipWrong", { pct: Math.round(x.rate * 100), wrong: x.wrong, n: x.answered, sure: x.sure });
    const plot = top.length
      ? PY.chart.bars({
          max: 1,
          format: percent,
          rows: top.map((x) => ({
            label: PY.el("span", null, PY.rich(x.q.q), PY.el("span", { class: "tc-sub", text: plain(x.lesson.title) })),
            value: x.rate,
            tip: `${plain(x.q.q)} · ${tip(x)}`,
          })),
        })
      : PY.el("p", { class: "py-muted", text: PY.t("tNone") });
    return PY.chart.figure({
      title: PY.t("tChartQuiz"),
      note: PY.t("tChartQuizNote"),
      plot,
      table: top.length
        ? {
            head: [PY.t("tColQuestion"), PY.t("tColLesson"), PY.t("tColWrong"), PY.t("tColAnswered"), PY.t("tColWrongSure")],
            rows: top.map((x) => [plain(x.q.q), plain(x.lesson.title), percent(x.rate), String(x.answered), String(x.sure)]),
          }
        : null,
    });
  }

  function misconceptionChart(students) {
    const counts = {};
    for (const s of students) for (const m of s.view.misconceptions()) counts[m.tag] = (counts[m.tag] || 0) + 1;
    const rows = Object.entries(counts)
      .filter(([tag]) => PY.MISCONCEPTIONS[tag])
      .sort((a, b) => b[1] - a[1])
      .map(([tag, n]) => {
        const info = PY.MISCONCEPTIONS[tag];
        const lesson = PY.lesson(info.lesson);
        return {
          label: PY.el("span", null, PY.L(info.title), lesson ? PY.el("span", { class: "tc-sub", text: plain(lesson.title) }) : null),
          labelText: PY.L(info.title),
          value: n,
          tip: `${PY.L(info.title)} · ${PY.t("tTipStudents", { n })}`,
        };
      });
    return PY.chart.figure({
      title: PY.t("tChartMisconceptions"),
      note: PY.t("tChartMisconceptionsNote"),
      plot: rows.length ? PY.chart.bars({ rows: rows.slice(0, 10), max: students.length }) : PY.el("p", { class: "py-muted", text: PY.t("tNone") }),
      table: rows.length ? { head: [PY.t("tColMistake"), PY.t("tStudents")], rows: rows.map((r) => [r.labelText, String(r.value)]) } : null,
    });
  }

  function spreadChart(students) {
    const total = students[0].summary.exercises;
    const bins = [{ from: 0, to: 0 }];
    for (let from = 1; from <= total; from += 5) bins.push({ from, to: Math.min(total, from + 4) });
    for (const bin of bins) {
      bin.label = bin.from === bin.to ? String(bin.from) : `${bin.from}–${bin.to}`;
      bin.value = students.filter((s) => s.summary.solved >= bin.from && s.summary.solved <= bin.to).length;
      bin.tip = `${bin.label}: ${PY.t("tTipStudents", { n: bin.value })}`;
    }
    return PY.chart.figure({
      title: PY.t("tChartSpread"),
      note: PY.t("tChartSpreadNote"),
      plot: PY.chart.columns({ bins }),
      table: { head: [PY.t("tColSolved"), PY.t("tStudents")], rows: bins.map((b) => [b.label, String(b.value)]) },
    });
  }

  function confidenceChart(students) {
    const levels = { sure: [0, 0], unsure: [0, 0], guess: [0, 0] };
    for (const s of students) {
      for (const q of allQuestions()) {
        const state = s.view.question(q.id);
        if (!state || !levels[state.confidence]) continue;
        levels[state.confidence][1] += 1;
        if (state.last === "right") levels[state.confidence][0] += 1;
      }
    }
    const rows = Object.entries(levels).map(([level, [right, n]]) => ({
      label: PY.t("conf_" + level),
      value: n ? right / n : 0,
      tip: `${PY.t("conf_" + level)} · ${PY.t("tTipRight", { pct: PY.chart.pct(right, n), right, n })}`,
      right,
      n,
    }));
    return PY.chart.figure({
      title: PY.t("tChartConfidence"),
      note: PY.t("tChartConfidenceNote"),
      plot: rows.some((r) => r.n) ? PY.chart.bars({ rows, max: 1, format: percent }) : PY.el("p", { class: "py-muted", text: PY.t("tNone") }),
      table: { head: [PY.t("tColConfidence"), PY.t("tColRight"), PY.t("tColAnswered")], rows: rows.map((r) => [r.label, percent(r.value), String(r.n)]) },
    });
  }

  function tiles(students) {
    const summaries = students.map((s) => s.summary);
    const answered = summaries.reduce((a, s) => a + s.answered, 0);
    const right = summaries.reduce((a, s) => a + s.right, 0);
    const dates = students.map((s) => s.saved).filter(Boolean).sort((a, b) => a - b);
    const day = (t) => new Date(t).toLocaleDateString(PY.lang === "nl" ? "nl-NL" : "en-GB", { day: "numeric", month: "short" });
    const range = !dates.length ? "–" : day(dates[0]) === day(dates[dates.length - 1]) ? day(dates[0]) : `${day(dates[0])} – ${day(dates[dates.length - 1])}`;
    return PY.chart.tiles([
      { label: PY.t("tStudents"), value: String(students.length) },
      { label: PY.t("tMedianSolved"), value: String(median(summaries.map((s) => s.solved))), note: PY.t("tOf", { n: summaries[0].exercises }) },
      { label: PY.t("tMedianOpened"), value: String(median(summaries.map((s) => s.started))), note: PY.t("tOf", { n: summaries[0].lessons }) },
      { label: PY.t("tQuizRight"), value: answered ? percent(right / answered) : "–", note: PY.t("tOfAnswered", { n: answered }) },
      { label: PY.t("tLastSaved"), value: range },
    ]);
  }

  PY.teacherViews.overview = function (view) {
    const students = PY.teacher.students;
    if (!students.length) {
      PY.fill(view, PY.el("p", { class: "py-muted tc-empty", text: PY.t("tEmpty") }));
      return;
    }
    PY.fill(
      view,
      PY.el("p", { class: "py-muted" }, PY.t("tOverviewIntro")),
      students.length < 5 ? PY.el("p", { class: "py-note is-warn tc-warn" }, PY.t("tSmallGroup")) : null,
      tiles(students),
      PY.el("div", { class: "tc-grid" }, masteryChart(students), spreadChart(students), confidenceChart(students), misconceptionChart(students)),
      quizChart(students),
      exerciseChart(students)
    );
  };
})();
