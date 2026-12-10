/*
 * teacher/students.js: the students tab. A sortable table of all students (with a CSV
 * download and "hide names" for the projector), and one page per student.
 *
 *   PY.teacherViews.students(view)
 *   PY.teacherViews.student(view, id)
 *   PY.teacherName(student)   the name, or "Student 3" while names are hidden
 */
window.PY = window.PY || {};
PY.teacherViews = PY.teacherViews || {};

(function () {
  const state = { hideNames: false, sort: "name", ascending: true };
  const plain = (text) => String(PY.L(text)).replace(/[`*]/g, "");
  const locale = () => (PY.lang === "nl" ? "nl-NL" : "en-GB");
  const when = (t) => (t ? new Date(t).toLocaleString(locale(), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "–");
  const averageMastery = (s) => PY.lessons.reduce((sum, lesson) => sum + s.view.mastery(lesson).score, 0) / PY.lessons.length;
  const quizShare = (s) => (s.summary.answered ? s.summary.right / s.summary.answered : -1);

  PY.teacherName = (student) => (state.hideNames ? PY.t("tPseudonym", { n: student.id }) : student.name);

  /* The columns of the table: heading, value for sorting, text in the cell. */
  const COLUMNS = [
    { id: "name", head: "tColName", value: (s) => PY.teacherName(s).toLowerCase(), text: (s) => PY.teacherName(s) },
    { id: "saved", head: "tColSaved", value: (s) => s.saved, text: (s) => when(s.saved) },
    { id: "opened", head: "tColOpened", value: (s) => s.summary.started, text: (s) => `${s.summary.started} / ${s.summary.lessons}` },
    { id: "self", head: "tColSolvedSelf", value: (s) => s.summary.solvedSelf, text: (s) => String(s.summary.solvedSelf) },
    { id: "help", head: "tColSolvedHelp", value: (s) => s.summary.solvedHelp, text: (s) => String(s.summary.solvedHelp) },
    { id: "notyet", head: "tColNotYet", value: (s) => s.summary.notYet, text: (s) => String(s.summary.notYet) },
    { id: "quiz", head: "tColQuiz", value: quizShare, text: (s) => (s.summary.answered ? `${s.summary.right} / ${s.summary.answered}` : "–") },
    { id: "mastery", head: "tColMastery", value: averageMastery, text: (s) => `${Math.round(averageMastery(s) * 100)}%` },
    { id: "open", head: "tColOpen", value: (s) => s.summary.misconceptions, text: (s) => String(s.summary.misconceptions) },
    { id: "files", head: "tColFiles", value: (s) => s.files.length, text: (s) => String(s.files.length) },
  ];

  function sorted() {
    const column = COLUMNS.find((c) => c.id === state.sort) || COLUMNS[0];
    const list = PY.teacher.students.slice().sort((a, b) => {
      const x = column.value(a);
      const y = column.value(b);
      return (x < y ? -1 : x > y ? 1 : 0) || a.id - b.id;
    });
    return state.ascending ? list : list.reverse();
  }

  function csv() {
    const cell = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [COLUMNS.map((c) => cell(PY.t(c.head))).join(";")];
    for (const s of sorted()) lines.push(COLUMNS.map((c) => cell(c.text(s))).join(";"));
    // The byte order mark makes Excel read the accents correctly; ";" is what Excel expects in Dutch.
    PY.download(`python-class-${PY.progressData.dateStamp(new Date())}.csv`, "﻿" + lines.join("\r\n") + "\r\n", "text/csv");
  }

  PY.teacherViews.students = function (view) {
    const students = PY.teacher.students;
    if (!students.length) {
      PY.fill(view, PY.el("p", { class: "py-muted tc-empty", text: PY.t("tEmpty") }));
      return;
    }
    const hide = PY.el("input", { type: "checkbox", checked: state.hideNames });
    hide.addEventListener("change", () => {
      state.hideNames = hide.checked;
      PY.teacherViews.students(view);
    });

    const head = COLUMNS.map((c) => {
      const active = state.sort === c.id;
      const button = PY.el("button", {
        class: "tc-sort",
        type: "button",
        text: PY.t(c.head),
        attrs: { "aria-label": PY.t("tSortBy", { col: PY.t(c.head) }) },
        on: {
          click: () => {
            state.ascending = active ? !state.ascending : c.id === "name";
            state.sort = c.id;
            PY.teacherViews.students(view);
          },
        },
      });
      return PY.el("th", { scope: "col", attrs: { "aria-sort": active ? (state.ascending ? "ascending" : "descending") : null } }, button);
    });

    const rows = sorted().map((s) =>
      PY.el(
        "tr",
        null,
        COLUMNS.map((c, i) => (i ? PY.el("td", { text: c.text(s) }) : PY.el("th", { scope: "row" }, PY.el("a", { href: `#/student/${s.id}`, text: c.text(s) }))))
      )
    );

    PY.fill(
      view,
      PY.el("p", { class: "py-muted", text: PY.t("tStudentsIntro") }),
      PY.el(
        "div",
        { class: "py-actions" },
        PY.el("label", { class: "tc-check" }, hide, " ", PY.t("tHideNames")),
        PY.el("button", { class: "btn btn-outline", type: "button", text: PY.t("tDownloadCsv"), on: { click: csv } })
      ),
      PY.el("div", { class: "py-table-wrap" }, PY.el("table", { class: "py-table tc-table tc-students" }, PY.el("thead", null, PY.el("tr", null, head)), PY.el("tbody", null, rows)))
    );
  };

  /* ------------------------------------------------------------------ one student */

  const VERDICT = {
    self: { symbol: "✓", color: "--tc-s1" },
    help: { symbol: "✓", color: "--tc-s2" },
    notyet: { symbol: "✗", color: "--tc-s3" },
    untried: { symbol: "·", color: "--tc-none" },
  };

  function exerciseChip(lesson, block, activity) {
    const key = activity.done ? (activity.help ? "help" : "self") : activity.verdict === "notyet" ? "notyet" : "untried";
    const extra = activity.sawSolution || activity.hints ? ` (${PY.t("tHelpUsed")})` : "";
    const label = `${plain(block.title)}: ${PY.t("tSeries_" + key)}${extra}`;
    const chip = PY.el("span", { class: `tc-ex is-${key}`, text: VERDICT[key].symbol, attrs: { title: label, "aria-label": label, role: "img" } });
    return chip;
  }

  function legend() {
    return PY.el(
      "p",
      { class: "tc-ex-legend py-muted" },
      PY.t("tExercisesLegend"),
      Object.keys(VERDICT).map((key) => PY.el("span", null, " ", PY.el("span", { class: `tc-ex is-${key}`, text: VERDICT[key].symbol, attrs: { "aria-hidden": "true" } }), " ", PY.t("tSeries_" + key)))
    );
  }

  PY.teacherViews.student = function (view, id) {
    const list = sorted();
    const index = list.findIndex((s) => s.id === id);
    const s = list[index];
    if (!s) {
      PY.fill(view, PY.el("p", { class: "py-muted", text: PY.t("tNotFound") }), PY.el("a", { href: "#/students", text: PY.t("tBack") }));
      return;
    }
    const prev = list[index - 1];
    const next = list[index + 1];
    const sum = s.summary;

    const lessonRows = PY.lessons.map((lesson) => {
      const m = s.view.mastery(lesson);
      const exercises = lesson.blocks.filter((b) => b.t === "exercise");
      const small = lesson.blocks.filter((b) => b.t === "parsons" || b.t === "predict");
      const smallDone = small.filter((b) => s.view.activity(`${lesson.id}/${b.id}`).done).length;
      const questions = lesson.blocks.filter((b) => b.t === "quiz").flatMap((b) => b.questions);
      const right = questions.filter((q) => (s.view.question(q.id) || {}).last === "right").length;
      const answered = questions.filter((q) => s.view.question(q.id)).length;
      const meter = PY.el("span", { class: "py-meter", attrs: { role: "img", "aria-label": `${Math.round(m.score * 100)}%` } }, PY.el("span", { class: "py-meter-fill" }));
      meter.firstChild.style.width = `${Math.round(m.score * 100)}%`;
      return PY.el(
        "tr",
        null,
        PY.el("th", { scope: "row" }, PY.rich(lesson.title), PY.el("span", { class: "tc-sub", text: PY.t("mastery_" + m.level) })),
        PY.el("td", { class: "tc-mastery" }, meter, PY.el("span", { text: ` ${Math.round(m.score * 100)}%` })),
        PY.el("td", null, exercises.length ? exercises.map((b) => exerciseChip(lesson, b, s.view.activity(`${lesson.id}/${b.id}`))) : "–"),
        PY.el("td", { text: questions.length ? `${right} / ${questions.length}${answered > right ? ` (${answered - right} ✗)` : ""}` : "–" }),
        PY.el("td", { text: small.length ? `${smallDone} / ${small.length}` : "–" })
      );
    });

    const mistakes = s.view.misconceptions().filter((m) => PY.MISCONCEPTIONS[m.tag]);
    const wrongNow = [];
    for (const lesson of PY.lessons) {
      for (const b of lesson.blocks) {
        if (b.t !== "quiz") continue;
        for (const q of b.questions) {
          const st = s.view.question(q.id);
          if (st && st.last === "wrong") wrongNow.push({ lesson, q, st });
        }
      }
    }
    const projects = PY.projects
      .map((p) => ({ p, done: p.milestones.filter((_, i) => s.view.project(p.id)[i]).length }))
      .filter((x) => x.done);

    PY.fill(
      view,
      PY.el(
        "nav",
        { class: "tc-student-nav", attrs: { "aria-label": PY.t("tTabStudents") } },
        PY.el("a", { href: "#/students", text: "← " + PY.t("tBack") }),
        PY.el(
          "span",
          null,
          prev ? PY.el("a", { href: `#/student/${prev.id}`, attrs: { "aria-label": PY.t("tPrev") }, text: "‹ " + PY.teacherName(prev) }) : null,
          prev && next ? " · " : null,
          next ? PY.el("a", { href: `#/student/${next.id}`, attrs: { "aria-label": PY.t("tNext") }, text: PY.teacherName(next) + " ›" }) : null
        )
      ),
      PY.el("h2", { class: "tc-student-name", text: PY.teacherName(s) }),
      PY.el("p", { class: "py-muted", text: PY.t("tFrom", { n: s.files.length, date: when(s.saved) }) }),
      PY.chart.tiles([
        { label: PY.t("tColOpened"), value: String(sum.started), note: PY.t("tOf", { n: sum.lessons }) },
        { label: PY.t("tColSolvedSelf"), value: String(sum.solvedSelf), note: PY.t("tOf", { n: sum.exercises }) },
        { label: PY.t("tColSolvedHelp"), value: String(sum.solvedHelp) },
        { label: PY.t("tColNotYet"), value: String(sum.notYet) },
        { label: PY.t("tColQuiz"), value: sum.answered ? `${PY.chart.pct(sum.right, sum.answered)}%` : "–", note: PY.t("tOfAnswered", { n: sum.answered }) },
      ]),
      PY.el("h3", { text: PY.t("tPerLesson") }),
      legend(),
      PY.el(
        "div",
        { class: "py-table-wrap" },
        PY.el(
          "table",
          { class: "py-table tc-table tc-lessons" },
          PY.el(
            "thead",
            null,
            PY.el("tr", null, [PY.t("tColLesson"), PY.t("tColMastery"), PY.t("tColExercise"), PY.t("quiz"), PY.t("tPuzzles")].map((h) => PY.el("th", { scope: "col", text: h })))
          ),
          PY.el("tbody", null, lessonRows)
        )
      ),
      PY.el(
        "div",
        { class: "tc-grid" },
        PY.el(
          "section",
          null,
          PY.el("h3", { text: PY.t("tOpenMistakes") }),
          mistakes.length
            ? PY.el(
                "ul",
                { class: "tc-list" },
                mistakes.map((m) => {
                  const info = PY.MISCONCEPTIONS[m.tag];
                  const lesson = PY.lesson(info.lesson);
                  return PY.el("li", null, PY.el("strong", { text: PY.L(info.title) }), PY.el("span", { class: "py-muted", text: ` · ${PY.t("tSeenTimes", { n: m.count - m.cleared })}${lesson ? " · " + plain(lesson.title) : ""}` }));
                })
              )
            : PY.el("p", { class: "py-muted", text: PY.t("tNoMistakes") })
        ),
        PY.el(
          "section",
          null,
          PY.el("h3", { text: PY.t("tWrongNow") }),
          wrongNow.length
            ? PY.el(
                "ul",
                { class: "tc-list" },
                wrongNow.map((w) => PY.el("li", null, PY.rich(w.q.q), PY.el("span", { class: "py-muted", text: ` · ${plain(w.lesson.title)}${w.st.confidence ? " · " + PY.t("conf_" + w.st.confidence) : ""}` })))
              )
            : PY.el("p", { class: "py-muted", text: PY.t("tNoWrong") })
        ),
        PY.el(
          "section",
          null,
          PY.el("h3", { text: PY.t("tProjects") }),
          projects.length
            ? PY.el("ul", { class: "tc-list" }, projects.map((x) => PY.el("li", null, PY.el("strong", null, PY.rich(x.p.title)), PY.el("span", { class: "py-muted", text: " · " + PY.t("tMilestones", { done: x.done, n: x.p.milestones.length }) }))))
            : PY.el("p", { class: "py-muted", text: PY.t("tNoProjects") })
        )
      ),
      PY.el("details", { class: "tc-files" }, PY.el("summary", { text: `${PY.t("tColFiles")} (${s.files.length})` }), PY.el("ul", null, s.files.map((f) => PY.el("li", { text: f }))))
    );
  };
})();
