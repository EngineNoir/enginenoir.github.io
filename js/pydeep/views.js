/*
 * views.js: the pages of "Python in depth".
 *
 *   DP.views.home(view)            introduction and all lessons, per part
 *   DP.views.lesson(view, id)      one lesson, drawn from its blocks
 *   DP.views.review(view)          mixed practice: questions from all lessons, weak topics first
 *   DP.views.projects(view)        project ideas, with which lessons each one needs
 *
 * Lesson blocks (see the top of content/part1.js for every field):
 *   p, h (section, has an id), h3, list, olist, note (kind: tip | warn | deeper | notebook), table,
 *   code (example with recorded output), predict, quiz, bug, order, exercise, links
 */
window.DP = window.DP || {};

(function () {
  const { el } = DP;
  const NOTE_TITLES = { tip: "Tip", warn: "Watch out", deeper: "Going deeper", notebook: "In a notebook" };

  /* the status of every lesson, from the feedback rules (js/shared/review.js) */
  DP.lessonStatus = function () {
    const out = {};
    for (const s of Progress.assess(DP.progress, DP.skills())) out[s.id] = s;
    return out;
  };
  const STATUS_TEXT = { new: "not started", practise: "needs practice", almost: "almost", strong: "going well" };
  DP.statusChip = (status) => el("span", { class: "pg-chip pg-" + status, text: STATUS_TEXT[status] });

  /* ------------------------------------------------------------ blocks */
  const RENDER = {
    p: (b) => el("p", null, DP.rich(b.text)),
    h: (b) => el("h2", { class: "py-section", id: "s-" + b.id, tabindex: "-1" }, DP.rich(b.text)),
    h3: (b) => el("h3", null, DP.rich(b.text)),
    list: (b) => el("ul", { class: "py-list" }, b.items.map((x) => el("li", null, DP.rich(x)))),
    olist: (b) => el("ol", { class: "py-list" }, b.items.map((x) => el("li", null, DP.rich(x)))),
    note: (b) => el("aside", { class: "py-note is-" + (b.kind || "tip") },
      el("p", { class: "py-note-title", text: b.title || NOTE_TITLES[b.kind || "tip"] }),
      [].concat(b.text).map((x) => el("p", null, DP.rich(x)))),
    table: (b) => el("div", { class: "py-table-wrap" }, el("table", { class: "py-table" },
      b.head ? el("thead", null, el("tr", null, b.head.map((h) => el("th", { scope: "col" }, DP.rich(h))))) : null,
      el("tbody", null, b.rows.map((row) => el("tr", null, row.map((c) => el("td", null, DP.rich(String(c))))))))),
    code: (b) => DP.widgets.example(b),
    predict: (b, ctx) => DP.widgets.predict(b, ctx),
    quiz: (b, ctx) => DP.widgets.quiz(b, ctx),
    bug: (b, ctx) => DP.widgets.bug(b, ctx),
    order: (b, ctx) => DP.widgets.order(b, ctx),
    exercise: (b, ctx) => DP.widgets.exercise(b, ctx),
    links: (b) => el("ul", { class: "py-videos dp-links" }, b.items.map(([label, href, note]) =>
      el("li", null, el("a", { class: "py-video", href, target: "_blank", rel: "noopener" },
        el("span", { class: "py-video-icon", "aria-hidden": "true", text: "↗" }),
        el("span", { class: "py-video-text" }, el("strong", { text: label }), note ? el("span", { class: "py-muted", text: note }) : null))))),
  };

  function renderBlock(b, lesson) {
    const render = RENDER[b.t];
    if (!render) return null;
    try {
      return render(b, { lesson, key: `${lesson.id}/${b.id}` });
    } catch (error) {
      console.error(`Block ${lesson.id}/${b.id || b.t}:`, error);
      return el("p", { class: "py-bad", text: "This part could not be shown." });
    }
  }

  /* ------------------------------------------------------------ home */
  DP.views.home = function (view) {
    document.title = "Python in depth · EngineNoir";
    const status = DP.lessonStatus();
    const started = Object.values(status).some((s) => s.status !== "new");
    const next = DP.lessons.find((l) => status[l.id].status === "new") || DP.lessons[0];
    DP.fill(view,
      el("header", { class: "py-home-intro" },
        el("p", { class: "label", text: "Personal project" }),
        el("h1", { tabindex: "-1", text: "Python in depth" }),
        el("p", { class: "py-lead" }, DP.rich("For when you can write Python programs and want to know how the language really works: names and objects, iterators and generators, decorators, context managers, deeper classes and inheritance, bits and bytes, and concurrency.")),
        el("p", null, DP.rich("You should already know variables, loops, functions, lists, dictionaries, files and simple classes (the [Learn Python](../python/learn.html) course covers them). The site runs no Python: you run the code in your own notebook or editor. Every output on these pages was recorded with Python 3.13.")),
        el("div", { class: "py-actions" },
          el("a", { class: "btn", href: `#/lesson/${next.id}`, text: started ? `Go on: ${DP.plain(next.title)}` : "Start with lesson 1" }),
          el("a", { class: "btn btn-outline", href: "#/feedback", text: "Feedback and review" }))),
      el("section", { class: "py-how" },
        el("h2", { text: "How each lesson works" }),
        el("ol", { class: "py-steps" }, [
          ["Read", "Short explanations with examples and what they print."],
          ["Predict", "Say what a program prints before you see it: wrong guesses show what to fix in your head."],
          ["Check", "Quizzes, find-the-bug and put-in-order puzzles, answered on the page."],
          ["Write", "Exercises for your notebook, with a test cell, hints and a model solution."],
          ["Review", "The feedback page shows what is going well, what to practise, and exercise and project ideas that fit."],
        ].map(([title, text], i) => el("li", { class: "py-step" }, el("span", { class: "py-step-n", text: String(i + 1) }), el("strong", { text: title }), el("span", { text: text }))))),
      DP.parts.map((part) => el("section", { class: "py-level" },
        el("h2", { text: part.title }),
        part.text ? el("p", { class: "py-muted" }, DP.rich(part.text)) : null,
        el("div", { class: "py-lesson-grid" }, DP.lessons.filter((l) => l.part === part.id).map((l) =>
          el("a", { class: "card py-lesson-card", href: `#/lesson/${l.id}` },
            el("p", { class: "label", text: `Lesson ${DP.lessonNumber(l)}` }),
            el("h3", null, DP.rich(l.title)),
            el("p", null, DP.rich(l.summary)),
            el("p", { class: "dp-card-status" }, DP.statusChip(status[l.id].status))))))),
      el("section", { class: "py-level" },
        el("h2", { text: "More" }),
        el("ul", { class: "py-list" },
          el("li", null, DP.rich("[Mixed practice](#/review): questions from every lesson, the topics you find hardest first.")),
          el("li", null, DP.rich("[Projects](#/projects): bigger programs that combine the lessons.")),
          el("li", null, DP.rich("[Feedback and review](#/feedback): your overview, and where you save your progress file.")))));
  };

  /* ------------------------------------------------------------ lesson */
  DP.views.lesson = function (view, id) {
    const lesson = DP.lesson(id);
    if (!lesson) return DP.views.notFound(view);
    document.title = `${DP.plain(lesson.title)} · Python in depth · EngineNoir`;
    DP.progress.visit(lesson.id);
    const i = DP.lessons.indexOf(lesson);
    const prev = DP.lessons[i - 1];
    const next = DP.lessons[i + 1];
    const sections = lesson.blocks.filter((b) => b.t === "h");
    const part = DP.partOf(lesson);
    const status = DP.lessonStatus()[lesson.id];

    DP.fill(view,
      el("header", { class: "py-lesson-head" },
        el("p", { class: "label", text: `Lesson ${i + 1}${part ? " · " + part.title : ""}` }),
        el("h1", { tabindex: "-1" }, DP.rich(lesson.title)),
        el("p", { class: "py-lead" }, DP.rich(lesson.intro)),
        el("div", { class: "py-goals" }, el("p", { class: "py-panel-title", text: "After this lesson you can" }), el("ul", null, lesson.goals.map((g) => el("li", null, DP.rich(g))))),
        el("nav", { class: "py-toc", "aria-label": "Sections" }, el("p", { class: "py-panel-title", text: "In this lesson" }),
          el("ol", null, sections.map((s) => el("li", null, el("a", { href: `#/lesson/${lesson.id}/${s.id}` }, DP.rich(s.text))))))),
      el("div", { class: "py-lesson-body" }, lesson.blocks.map((b) => renderBlock(b, lesson))),
      el("footer", { class: "py-lesson-foot" },
        el("p", { class: "py-lesson-summary" }, "This lesson: ", DP.statusChip(status.status), status.items ? ` ${status.why}. ` : " ", el("a", { href: "#/feedback", text: "See your feedback" })),
        el("div", { class: "py-pager" },
          prev ? el("a", { class: "btn btn-outline", href: `#/lesson/${prev.id}` }, "← ", DP.plain(prev.title)) : el("span"),
          next ? el("a", { class: "btn", href: `#/lesson/${next.id}` }, DP.plain(next.title), " →") : el("a", { class: "btn", href: "#/projects", text: "On to the projects →" }))));
  };

  /* ------------------------------------------------------------ mixed practice */
  const WEIGHT = { practise: 4, almost: 2.5, new: 1, strong: 0.6 };

  /* questions that can be answered on the page: quiz questions (one by one), predictions, bugs */
  function questionPool() {
    const pool = [];
    for (const { lesson, block, index } of DP.allBlocks()) {
      if (block.t === "quiz") block.questions.forEach((q, qi) => pool.push({ lesson, index, key: `${lesson.id}/${block.id}/${qi}`, block: { t: "quiz", id: block.id, questions: [q] } }));
      else if (block.t === "predict" || block.t === "bug") pool.push({ lesson, index, key: `${lesson.id}/${block.id}`, block });
    }
    return pool;
  }

  DP.views.review = function (view) {
    document.title = "Mixed practice · Python in depth · EngineNoir";
    const status = DP.lessonStatus();
    const visited = (l) => DP.progress.visited(l.id) || status[l.id].items;
    const anyVisited = DP.lessons.some(visited);
    const pool = questionPool().filter((q) => !anyVisited || visited(q.lesson));
    const scored = pool.map((q) => {
      const st = DP.state(q.key);
      const w = WEIGHT[status[q.lesson.id].status] * (st === "tried" || st === "solved" ? 2.5 : st === "new" ? 1.3 : 0.7);
      return { q, score: Math.random() ** (1 / w) }; // weighted random order
    }).sort((a, b) => b.score - a.score);
    const chosen = [];
    const perLesson = {};
    for (const { q } of scored) {
      if (chosen.length >= 8) break;
      if ((perLesson[q.lesson.id] || 0) >= 2) continue;
      perLesson[q.lesson.id] = (perLesson[q.lesson.id] || 0) + 1;
      chosen.push(q);
    }
    const stamp = Date.now().toString(36);
    DP.fill(view,
      el("header", { class: "py-lesson-head" },
        el("p", { class: "label", text: "Practice" }),
        el("h1", { tabindex: "-1", text: "Mixed practice" }),
        el("p", { class: "py-lead" }, DP.rich(anyVisited
          ? "Eight questions from the lessons you have opened. Topics that need practice and questions you got wrong before come up more often. These answers count for your feedback page too, so you can see a topic improve."
          : "Eight questions from all lessons. Open a few lessons first and this page picks questions from those, with the topics you find hardest first.")),
        el("div", { class: "py-actions" }, el("button", { type: "button", class: "btn btn-outline", text: "New questions", on: { click: () => DP.views.review(view) } }))),
      chosen.map((q) => {
        const section = DP.sectionAbove(q.lesson, q.index);
        return el("div", { class: "dp-review-item" },
          DP.widgets[q.block.t === "quiz" ? "quiz" : q.block.t](q.block, { lesson: q.lesson, key: `review:${stamp}:${q.block.t === "quiz" ? q.key.replace(/\/\d+$/, "") : q.key}` }),
          el("p", { class: "py-muted dp-from" }, "From ", el("a", { href: `#/lesson/${q.lesson.id}${section ? "/" + section.id : ""}` }, DP.plain(q.lesson.title), section ? ": " + DP.plain(section.text) : "")));
      }));
  };

  /* ------------------------------------------------------------ projects */
  DP.projectReadiness = function (project, status) {
    const weak = project.needs.filter((id) => ["new", "practise"].includes(status[id].status));
    return { weak, level: weak.length === 0 ? "ready" : weak.length <= 1 ? "nearly" : "later" };
  };
  const READY_TEXT = { ready: "you're ready for this", nearly: "nearly ready", later: "for later" };

  DP.projectCard = function (project, status, open) {
    const r = DP.projectReadiness(project, status);
    return el("article", { class: "card dp-project", id: "p-" + project.id },
      el("p", { class: "label" }, el("span", { class: "dp-ready is-" + r.level, text: READY_TEXT[r.level] })),
      el("h3", null, DP.rich(project.title)),
      el("p", null, DP.rich(project.summary)),
      el("p", { class: "py-muted" }, "Uses: ", project.needs.map((id, i) => [i ? ", " : "", el("a", { href: `#/lesson/${id}` }, DP.plain(DP.lesson(id).title))])),
      r.weak.length ? el("p", { class: "py-muted" }, "Practise first: ", r.weak.map((id, i) => [i ? ", " : "", el("a", { href: `#/lesson/${id}/practice` }, DP.plain(DP.lesson(id).title))])) : null,
      el("details", { class: "py-details", open: open || null },
        el("summary", { text: "Steps and ideas" }),
        el("ol", { class: "py-list" }, project.steps.map((s) => el("li", null, DP.rich(s)))),
        project.stretch ? [el("p", { class: "py-try-title", text: "Make it harder" }), el("ul", { class: "py-list" }, project.stretch.map((s) => el("li", null, DP.rich(s))))] : null));
  };

  DP.views.projects = function (view) {
    document.title = "Projects · Python in depth · EngineNoir";
    const status = DP.lessonStatus();
    const order = { ready: 0, nearly: 1, later: 2 };
    const list = DP.projects.slice().sort((a, b) => order[DP.projectReadiness(a, status).level] - order[DP.projectReadiness(b, status).level]);
    DP.fill(view,
      el("header", { class: "py-lesson-head" },
        el("p", { class: "label", text: "Projects" }),
        el("h1", { tabindex: "-1", text: "Projects" }),
        el("p", { class: "py-lead" }, DP.rich("Bigger programs that combine several lessons. Each one is split into steps; do them in a notebook first, then move the code to `.py` files when it grows.")),
        el("p", { class: "py-muted" }, DP.rich("*Ready* means the lessons it needs are going well or almost; the list is ordered by that. It is only a suggestion: any project is a good way to practise."))),
      el("div", { class: "dp-projects" }, list.map((p) => DP.projectCard(p, status))));
  };

  DP.views.notFound = function (view) {
    DP.fill(view, el("h1", { tabindex: "-1", text: "Page not found" }), el("p", null, el("a", { href: "#/", text: "Back to the start" })));
  };
})();
