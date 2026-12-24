/*
 * views.js: the pages of an in-depth course.
 *
 *   Course.views.home(view)            introduction and all lessons, per part
 *   Course.views.lesson(view, id)      one lesson, drawn from its blocks
 *   Course.views.review(view)          mixed practice: questions from all lessons, weak topics first
 *   Course.views.projects(view)        project ideas, with which lessons each one needs
 *
 * Lesson blocks (see the top of content/part1.js for every field):
 *   p, h (section, has an id), h3, list, olist, note (kind: tip | warn | deeper | notebook), table,
 *   code (example with recorded output), predict, quiz, bug, order, exercise, links,
 *   figure and lab (only in courses that define Course.widgets.figure and .lab: js/electronics/, js/godot/)
 */
window.Course = window.Course || {};

(function () {
  const { el, T } = Course;
  const NOTE_TITLES = { tip: "Tip", warn: T("Watch out", "Let op"), deeper: T("Going deeper", "Verder graven"), notebook: Course.t("noteNotebook") };
  /* a text a course may replace: null when its config does not have it */
  const own = (key) => (Course.t(key) === key ? null : Course.t(key));
  const SITE = () => `${Course.config.title} · EngineNoir`;

  /* the status of every lesson, from the feedback rules (js/shared/review.js) */
  Course.lessonStatus = function () {
    const out = {};
    for (const s of Progress.assess(Course.progress, Course.skills())) out[s.id] = s;
    return out;
  };
  const STATUS_TEXT = { new: T("not started", "nog niet begonnen"), practise: T("needs practice", "nog oefenen"), almost: T("almost", "bijna"), strong: T("going well", "gaat goed") };
  Course.statusChip = (status) => el("span", { class: "pg-chip pg-" + status, text: STATUS_TEXT[status] });

  /* ------------------------------------------------------------ blocks */
  const RENDER = {
    p: (b) => el("p", null, Course.rich(b.text)),
    h: (b) => el("h2", { class: "py-section", id: "s-" + b.id, tabindex: "-1" }, Course.rich(b.text)),
    h3: (b) => el("h3", null, Course.rich(b.text)),
    list: (b) => el("ul", { class: "py-list" }, b.items.map((x) => el("li", null, Course.rich(x)))),
    olist: (b) => el("ol", { class: "py-list" }, b.items.map((x) => el("li", null, Course.rich(x)))),
    note: (b) => el("aside", { class: "py-note is-" + (b.kind || "tip") },
      el("p", { class: "py-note-title", text: b.title || NOTE_TITLES[b.kind || "tip"] }),
      [].concat(b.text).map((x) => el("p", null, Course.rich(x)))),
    table: (b) => el("div", { class: "py-table-wrap" }, el("table", { class: "py-table" },
      b.head ? el("thead", null, el("tr", null, b.head.map((h) => el("th", { scope: "col" }, Course.rich(h))))) : null,
      el("tbody", null, b.rows.map((row) => el("tr", null, row.map((c) => el("td", null, Course.rich(String(c))))))))),
    code: (b) => Course.widgets.example(b),
    predict: (b, ctx) => Course.widgets.predict(b, ctx),
    quiz: (b, ctx) => Course.widgets.quiz(b, ctx),
    bug: (b, ctx) => Course.widgets.bug(b, ctx),
    order: (b, ctx) => Course.widgets.order(b, ctx),
    exercise: (b, ctx) => Course.widgets.exercise(b, ctx),
    figure: (b) => Course.widgets.figure(b), // drawings and interactive labs, for courses that define them
    lab: (b) => Course.widgets.lab(b),
    links: (b) => el("ul", { class: "py-videos cr-links" }, b.items.map(([label, href, note]) =>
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
      return el("p", { class: "py-bad", text: T("This part could not be shown.", "Dit deel kon niet worden getoond.") });
    }
  }

  /* ------------------------------------------------------------ home */
  Course.views.home = function (view) {
    document.title = SITE();
    const status = Course.lessonStatus();
    const started = Object.values(status).some((s) => s.status !== "new");
    const next = Course.lessons.find((l) => status[l.id].status === "new") || Course.lessons[0];
    Course.fill(view,
      el("header", { class: "py-home-intro" },
        el("p", { class: "label", text: own("label") || T("Personal project", "Persoonlijk project") }),
        el("h1", { tabindex: "-1", text: Course.config.title }),
        el("p", { class: "py-lead" }, Course.rich(Course.t("homeLead"))),
        [].concat(Course.t("homeIntro")).map((x) => el("p", null, Course.rich(x))),
        el("div", { class: "py-actions" },
          el("a", { class: "btn", href: `#/lesson/${next.id}`, text: started ? T("Go on: ", "Ga verder: ") + Course.plain(next.title) : T("Start with lesson 1", "Begin met les 1") }),
          el("a", { class: "btn btn-outline", href: "#/feedback", text: T("Feedback and review", "Feedback en herhaling") }))),
      el("section", { class: "py-how" },
        el("h2", { text: T("How each lesson works", "Hoe elke les werkt") }),
        el("ol", { class: "py-steps" }, (own("steps") || [
          [T("Read", "Lees"), own("stepRead") || T("Short explanations with examples and what they print.", "Korte uitleg met voorbeelden en wat ze printen.")],
          [T("Predict", "Voorspel"), Course.t("stepPredict")],
          [T("Check", "Controleer"), T("Quizzes, find-the-bug and put-in-order puzzles, answered on the page.", "Quizzen, zoek-de-fout- en zet-op-volgorde-puzzels, die je op de pagina beantwoordt.")],
          [T("Write", "Schrijf"), Course.t("stepWrite")],
          [T("Review", "Herhaal"), T("The feedback page shows what is going well, what to practise, and exercise and project ideas that fit.", "De feedbackpagina laat zien wat goed gaat, wat je moet oefenen, en opgaven en projectideeën die daarbij passen.")],
        ])
          .map(([title, text], i) => el("li", { class: "py-step" }, el("span", { class: "py-step-n", text: String(i + 1) }), el("strong", { text: title }), el("span", { text: text }))))),
      Course.parts.map((part) => el("section", { class: "py-level" },
        el("h2", { text: part.title }),
        part.text ? el("p", { class: "py-muted" }, Course.rich(part.text)) : null,
        el("div", { class: "py-lesson-grid" }, Course.lessons.filter((l) => l.part === part.id).map((l) =>
          el("a", { class: "card py-lesson-card", href: `#/lesson/${l.id}` },
            el("p", { class: "label", text: `${T("Lesson", "Les")} ${Course.lessonNumber(l)}` }),
            el("h3", null, Course.rich(l.title)),
            el("p", null, Course.rich(l.summary)),
            el("p", { class: "cr-card-status" }, Course.statusChip(status[l.id].status))))))),
      el("section", { class: "py-level" },
        el("h2", { text: T("More", "Meer") }),
        el("ul", { class: "py-list" },
          el("li", null, Course.rich(T("[Mixed practice](#/review): questions from every lesson, the topics you find hardest first.", "[Gemengd oefenen](#/review): vragen uit alle lessen, de onderwerpen die je het moeilijkst vindt eerst."))),
          el("li", null, Course.rich(own("moreProjects") || T("[Projects](#/projects): bigger programs that combine the lessons.", "[Projecten](#/projects): grotere programma's die de lessen combineren."))),
          el("li", null, Course.rich(T("[Feedback and review](#/feedback): your overview, and where you save your progress file.", "[Feedback en herhaling](#/feedback): je overzicht, en de plek waar je je voortgangsbestand opslaat."))))));
  };

  /* ------------------------------------------------------------ lesson */
  /* a course that follows a book gives each lesson its chapter: book: "4", or "extra" for a lesson beyond it */
  const bookLabel = (lesson) => (!lesson.book ? "" : lesson.book === "extra" ? T(" · beyond the book", " · buiten het boek") : T(" · book chapter ", " · hoofdstuk ") + lesson.book);

  Course.views.lesson = function (view, id) {
    const lesson = Course.lesson(id);
    if (!lesson) return Course.views.notFound(view);
    document.title = `${Course.plain(lesson.title)} · ${SITE()}`;
    Course.progress.visit(lesson.id);
    const i = Course.lessons.indexOf(lesson);
    const prev = Course.lessons[i - 1];
    const next = Course.lessons[i + 1];
    const sections = lesson.blocks.filter((b) => b.t === "h");
    const part = Course.partOf(lesson);
    const status = Course.lessonStatus()[lesson.id];

    Cite.begin();
    Course.fill(view,
      el("header", { class: "py-lesson-head" },
        el("p", { class: "label", text: `${T("Lesson", "Les")} ${i + 1}${part ? " · " + part.title : ""}${bookLabel(lesson)}` }),
        el("h1", { tabindex: "-1" }, Course.rich(lesson.title)),
        el("p", { class: "py-lead" }, Course.rich(lesson.intro)),
        el("div", { class: "py-goals" }, el("p", { class: "py-panel-title", text: T("After this lesson you can", "Na deze les kun je") }), el("ul", null, lesson.goals.map((g) => el("li", null, Course.rich(g))))),
        el("nav", { class: "py-toc", "aria-label": T("Sections", "Onderdelen") }, el("p", { class: "py-panel-title", text: T("In this lesson", "In deze les") }),
          el("ol", null, sections.map((s) => el("li", null, el("a", { href: `#/lesson/${lesson.id}/${s.id}` }, Course.rich(s.text))))))),
      el("div", { class: "py-lesson-body" }, lesson.blocks.map((b) => renderBlock(b, lesson))),
      Cite.list(),
      el("footer", { class: "py-lesson-foot" },
        el("p", { class: "py-lesson-summary" }, T("This lesson: ", "Deze les: "), Course.statusChip(status.status), status.items ? ` ${status.why}. ` : " ", el("a", { href: "#/feedback", text: T("See your feedback", "Bekijk je feedback") })),
        el("div", { class: "py-pager" },
          prev ? el("a", { class: "btn btn-outline", href: `#/lesson/${prev.id}` }, "← ", Course.plain(prev.title)) : el("span"),
          next ? el("a", { class: "btn", href: `#/lesson/${next.id}` }, Course.plain(next.title), " →") : el("a", { class: "btn", href: "#/projects", text: T("On to the projects →", "Door naar de projecten →") }))));
  };

  /* ------------------------------------------------------------ mixed practice */
  const WEIGHT = { practise: 4, almost: 2.5, new: 1, strong: 0.6 };

  /* questions that can be answered on the page: quiz questions (one by one), predictions, bugs */
  function questionPool() {
    const pool = [];
    for (const { lesson, block, index } of Course.allBlocks()) {
      if (block.t === "quiz") block.questions.forEach((q, qi) => pool.push({ lesson, index, key: `${lesson.id}/${block.id}/${qi}`, block: { t: "quiz", id: block.id, questions: [q] } }));
      else if (block.t === "predict" || block.t === "bug") pool.push({ lesson, index, key: `${lesson.id}/${block.id}`, block });
    }
    return pool;
  }

  Course.views.review = function (view) {
    document.title = `${T("Mixed practice", "Gemengd oefenen")} · ${SITE()}`;
    const status = Course.lessonStatus();
    const visited = (l) => Course.progress.visited(l.id) || status[l.id].items;
    const anyVisited = Course.lessons.some(visited);
    const pool = questionPool().filter((q) => !anyVisited || visited(q.lesson));
    const scored = pool.map((q) => {
      const st = Course.state(q.key);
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
    Cite.begin();
    Course.fill(view,
      el("header", { class: "py-lesson-head" },
        el("p", { class: "label", text: T("Practice", "Oefenen") }),
        el("h1", { tabindex: "-1", text: T("Mixed practice", "Gemengd oefenen") }),
        el("p", { class: "py-lead" }, Course.rich(anyVisited
          ? T("Eight questions from the lessons you have opened. Topics that need practice and questions you got wrong before come up more often. These answers count for your feedback page too, so you can see a topic improve.",
            "Acht vragen uit de lessen die je hebt geopend. Onderwerpen waar je nog op moet oefenen en vragen die je eerder fout had, komen vaker langs. Deze antwoorden tellen ook mee voor je feedbackpagina, zodat je een onderwerp ziet verbeteren.")
          : T("Eight questions from all lessons. Open a few lessons first and this page picks questions from those, with the topics you find hardest first.",
            "Acht vragen uit alle lessen. Open eerst een paar lessen, dan kiest deze pagina vragen uit die lessen, met de onderwerpen die je het moeilijkst vindt eerst."))),
        el("div", { class: "py-actions" }, el("button", { type: "button", class: "btn btn-outline", text: T("New questions", "Nieuwe vragen"), on: { click: () => Course.views.review(view) } }))),
      chosen.map((q) => {
        const section = Course.sectionAbove(q.lesson, q.index);
        return el("div", { class: "cr-review-item" },
          Course.widgets[q.block.t === "quiz" ? "quiz" : q.block.t](q.block, { lesson: q.lesson, key: `review:${stamp}:${q.block.t === "quiz" ? q.key.replace(/\/\d+$/, "") : q.key}` }),
          el("p", { class: "py-muted cr-from" }, T("From ", "Uit "), el("a", { href: `#/lesson/${q.lesson.id}${section ? "/" + section.id : ""}` }, Course.plain(q.lesson.title), section ? ": " + Course.plain(section.text) : "")));
      }),
      Cite.list());
  };

  /* ------------------------------------------------------------ projects */
  Course.projectReadiness = function (project, status) {
    const weak = project.needs.filter((id) => ["new", "practise"].includes(status[id].status));
    return { weak, level: weak.length === 0 ? "ready" : weak.length <= 1 ? "nearly" : "later" };
  };
  const READY_TEXT = { ready: T("you're ready for this", "je bent er klaar voor"), nearly: T("nearly ready", "bijna klaar"), later: T("for later", "voor later") };

  Course.projectCard = function (project, status, open) {
    const r = Course.projectReadiness(project, status);
    return el("article", { class: "card cr-project", id: "p-" + project.id },
      el("p", { class: "label" }, el("span", { class: "cr-ready is-" + r.level, text: READY_TEXT[r.level] })),
      el("h3", null, Course.rich(project.title)),
      el("p", null, Course.rich(project.summary)),
      el("p", { class: "py-muted" }, T("Uses: ", "Gebruikt: "), project.needs.map((id, i) => [i ? ", " : "", el("a", { href: `#/lesson/${id}` }, Course.plain(Course.lesson(id).title))])),
      r.weak.length ? el("p", { class: "py-muted" }, T("Practise first: ", "Oefen eerst: "), r.weak.map((id, i) => [i ? ", " : "", el("a", { href: `#/lesson/${id}/practice` }, Course.plain(Course.lesson(id).title))])) : null,
      el("details", { class: "py-details", open: open || null },
        el("summary", { text: T("Steps and ideas", "Stappen en ideeën") }),
        el("ol", { class: "py-list" }, project.steps.map((s) => el("li", null, Course.rich(s)))),
        project.stretch ? [el("p", { class: "py-try-title", text: T("Make it harder", "Maak het moeilijker") }), el("ul", { class: "py-list" }, project.stretch.map((s) => el("li", null, Course.rich(s))))] : null));
  };

  Course.views.projects = function (view) {
    document.title = `${T("Projects", "Projecten")} · ${SITE()}`;
    const status = Course.lessonStatus();
    const order = { ready: 0, nearly: 1, later: 2 };
    const list = Course.projects.slice().sort((a, b) => order[Course.projectReadiness(a, status).level] - order[Course.projectReadiness(b, status).level]);
    Course.fill(view,
      el("header", { class: "py-lesson-head" },
        el("p", { class: "label", text: T("Projects", "Projecten") }),
        el("h1", { tabindex: "-1", text: T("Projects", "Projecten") }),
        el("p", { class: "py-lead" }, Course.rich(Course.t("projectsLead"))),
        el("p", { class: "py-muted" }, Course.rich(T("*Ready* means the lessons it needs are going well or almost; the list is ordered by that. It is only a suggestion: any project is a good way to practise.", "*Klaar* betekent dat de lessen die het nodig heeft goed of bijna goed gaan; de lijst staat in die volgorde. Het is alleen een suggestie: elk project is een goede manier om te oefenen.")))),
      el("div", { class: "cr-projects" }, list.map((p) => Course.projectCard(p, status))));
  };

  Course.views.notFound = function (view) {
    Course.fill(view, el("h1", { tabindex: "-1", text: T("Page not found", "Pagina niet gevonden") }), el("p", null, el("a", { href: "#/", text: T("Back to the start", "Terug naar het begin") })));
  };
})();
