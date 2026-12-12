/*
 * feedback.js: the feedback page of an in-depth course (#/feedback), on top of the shared page of
 * js/shared/review.js (what is going well, what needs practice, next steps, the progress file).
 *
 * One skill per lesson. Its "read again" links go to the sections of the questions that went
 * wrong (or to the lesson), its "practise" link to the lesson's practice section.
 *
 * Added by this course:
 *   - Ideas to look at again: misconceptions noted by wrong answers (content/tags.js)
 *   - Reading and writing code: how each kind of question goes, with a short analysis
 *   - Extra exercises: ideas from the lessons that need practice most (lesson.ideas)
 *   - Projects that fit: projects whose lessons are going well (content/projects.js)
 *   - The exercises (Course.t("exercises")): a checklist of every exercise and the verdict given
 * The totals at the top: questions answered, right the first time, exercises solved (Course.t("exercises")).
 */
window.Course = window.Course || {};

(function () {
  const { el, T } = Course;
  const P = Course.progress;

  /* the block (and lesson) a kept item key belongs to: "<lesson>/<block>" or "<lesson>/<block>/<question>" */
  function blockOf(key) {
    const [lessonId, blockId] = String(key).split("/");
    const lesson = Course.lesson(lessonId);
    if (!lesson) return null;
    const index = lesson.blocks.findIndex((b) => b.id === blockId);
    return index < 0 ? null : { lesson, block: lesson.blocks[index], index };
  }

  /* sections with questions that were not right the first time, the latest first */
  function missedSections(lesson) {
    const found = Object.entries(P.data.items)
      .filter(([key, it]) => it.skill === lesson.id && it.first === false)
      .sort((a, b) => (b[1].at || 0) - (a[1].at || 0))
      .map(([key]) => blockOf(key))
      .filter(Boolean)
      .map((x) => Course.sectionAbove(x.lesson, x.index))
      .filter((section) => section && section.id !== "practice"); // exercises: "practise" links there already
    return [...new Set(found)].slice(0, 2);
  }

  Course.skills = function () {
    return Course.lessons.map((lesson) => {
      const missed = missedSections(lesson);
      return {
        id: lesson.id,
        title: lesson.title,
        read: missed.length
          ? missed.map((s) => ({ label: `${Course.plain(lesson.title)}: ${Course.plain(s.text)}`, href: `#/lesson/${lesson.id}/${s.id}` }))
          : [{ label: Course.plain(lesson.title), href: `#/lesson/${lesson.id}` }],
        practise: { href: `#/lesson/${lesson.id}/practice` },
      };
    });
  };

  /* ------------------------------------------------------------ misconceptions */
  function misconceptions() {
    const miss = (P.extra.miss && typeof P.extra.miss === "object") ? P.extra.miss : {};
    const list = Object.entries(miss).filter(([tag, n]) => n > 0 && Course.tags[tag]).sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (!list.length) return null;
    return {
      title: T("Ideas to look at again", "Ideeën om nog eens naar te kijken"),
      body: el("div", null,
        el("p", { class: "py-muted", text: T("Wrong answers often come from one idea that is slightly off. These came up in your answers (the most often first):", "Foute antwoorden komen vaak door één idee dat net niet klopt. Deze kwamen voor in je antwoorden (de vaakste eerst):") }),
        el("ul", { class: "pg-list is-almost" }, list.map(([tag, n]) => {
          const t = Course.tags[tag];
          return el("li", null,
            el("span", { class: "pg-topic" }, Course.rich(t.title)),
            el("span", { class: "pg-why", text: n === 1 ? T("once", "één keer") : T(`${n} times`, `${n} keer`) }),
            el("span", null, Course.rich(t.text)),
            t.href ? el("span", { class: "pg-links" }, el("a", { href: t.href, text: T("Read about it", "Lees erover") })) : null);
        }))),
    };
  }

  /* ------------------------------------------------------------ per kind of question */
  const KINDS = [
    ["predict", T("Predicting output", "Uitvoer voorspellen"), "reading"],
    ["bug", T("Finding bugs", "Fouten zoeken"), "reading"],
    ["quiz", T("Quiz questions", "Quizvragen"), "ideas"],
    ["order", T("Putting code in order", "Code op volgorde zetten"), "structure"],
    ["exercise", Course.t("exercises"), "writing"],
  ];

  function kinds() {
    const sums = {};
    for (const [key, it] of Object.entries(P.data.items)) {
      if (it.first === null) continue;
      const found = blockOf(key);
      if (!found) continue;
      const s = (sums[found.block.t] = sums[found.block.t] || { items: 0, first: 0 });
      s.items++;
      if (it.first) s.first++;
    }
    const rows = KINDS.filter(([k]) => sums[k]);
    if (!rows.length) return null;
    const rate = (k) => (sums[k] ? sums[k].first / sums[k].items : null);
    const reading = ["predict", "bug"].filter((k) => sums[k]);
    const readRate = reading.length ? reading.reduce((a, k) => a + sums[k].first, 0) / reading.reduce((a, k) => a + sums[k].items, 0) : null;
    const writeRate = rate("exercise");
    const notes = [];
    if (readRate != null && writeRate != null) {
      if (readRate - writeRate > 0.25) notes.push(T(`You read code better than you write it. That is normal: write more. Do the ${Course.t("exercises").toLowerCase()} without hints first, and use the *Take it further* ideas under them.`, `Je leest code beter dan je het schrijft. Dat is normaal: schrijf meer. Maak de ${Course.t("exercises").toLowerCase()} eerst zonder hints, en gebruik de ideeën onder *Ga verder*.`));
      else if (writeRate - readRate > 0.25) notes.push(T("You write working code, but predicting what code does goes less well. Before you run an example, say what it will print, and trace it line by line on paper.", "Je schrijft werkende code, maar voorspellen wat code doet gaat minder goed. Zeg voordat je een voorbeeld draait wat het zal printen, en volg het regel voor regel op papier."));
      else notes.push(T("Reading and writing code go about equally well.", "Code lezen en schrijven gaan ongeveer even goed."));
    } else if (readRate != null && sums.exercise == null) notes.push(T(`You haven't marked any ${Course.t("exercises").toLowerCase()} yet. Reading code is only half of it: try the exercises in the practice sections and say how they went.`, `Je hebt nog geen ${Course.t("exercises").toLowerCase()} afgevinkt. Code lezen is maar de helft: probeer de opgaven in de oefenonderdelen en geef aan hoe het ging.`));
    if (sums.predict && rate("predict") < 0.5) notes.push(T("Many predictions were off. Look at the *Ideas to look at again* above: they are often the reason.", "Veel voorspellingen klopten niet. Kijk naar de *Ideeën om nog eens naar te kijken* hierboven: die zijn vaak de oorzaak."));
    if (sums.quiz && rate("quiz") >= 0.8 && readRate != null && readRate < 0.6) notes.push(T("You know the ideas (quiz) but tracing real code is harder: slow down and follow the code one line at a time.", "Je kent de ideeën (quiz), maar echte code volgen is lastiger: doe het rustig aan en volg de code regel voor regel."));

    return {
      title: T("Reading and writing code", "Code lezen en schrijven"),
      body: el("div", null,
        el("div", { class: "pg-table-wrap" }, el("table", { class: "pg-table" },
          el("thead", null, el("tr", null, [T("Kind of question", "Soort vraag"), T("Answered", "Beantwoord"), T("Right the first time", "In één keer goed")].map((h) => el("th", { scope: "col", text: h })))),
          el("tbody", null, rows.map(([k, label]) => {
            const pct = Math.round(rate(k) * 100);
            const status = pct >= 80 ? "strong" : pct >= 50 ? "almost" : "practise";
            const fill = el("span", { class: "pg-meter-fill pg-" + status });
            fill.style.width = pct + "%";
            return el("tr", null, el("th", { scope: "row", text: label }), el("td", { text: String(sums[k].items) }),
              el("td", null, el("span", { class: "pg-meter", role: "img", "aria-label": pct + "%" }, fill), ` ${pct}%`));
          })))),
        notes.map((n) => el("p", null, Course.rich(n)))),
    };
  }

  /* ------------------------------------------------------------ extra exercises */
  function extraExercises(stats) {
    const order = { practise: 0, almost: 1, new: 2, strong: 3 };
    const pick = stats.filter((s) => s.status !== "strong" && Course.lesson(s.id).ideas)
      .sort((a, b) => order[a.status] - order[b.status] || (a.status === "new" ? a.order - b.order : a.score - b.score))
      .slice(0, 3);
    if (!pick.length) {
      const all = stats.filter((s) => Course.lesson(s.id).ideas).slice(-2);
      if (!all.length) return null;
      pick.push(...all);
    }
    return {
      title: T("Extra exercises for you", "Extra opgaven voor jou"),
      body: el("div", null,
        el("p", { class: "py-muted", text: Course.t("extraIntro") }),
        pick.map((s) => {
          const lesson = Course.lesson(s.id);
          return el("div", { class: "cr-ideas" },
            el("h3", null, el("a", { href: `#/lesson/${lesson.id}` }, Course.rich(lesson.title)), " ", Course.statusChip(s.status)),
            el("ul", { class: "py-list" }, lesson.ideas.map((x) => el("li", null, Course.rich(x)))));
        })),
    };
  }

  /* ------------------------------------------------------------ projects */
  function projects() {
    const status = Course.lessonStatus();
    const started = Object.values(status).filter((s) => s.status !== "new").length;
    const order = { ready: 0, nearly: 1, later: 2 };
    const list = Course.projects.map((p) => ({ p, r: Course.projectReadiness(p, status) }))
      .filter((x) => x.r.level !== "later")
      .sort((a, b) => order[a.r.level] - order[b.r.level] || b.p.needs.length - a.p.needs.length)
      .slice(0, 3);
    return {
      title: T("Projects that fit where you are", "Projecten die passen bij waar je nu bent"),
      after: false,
      body: el("div", null,
        !started ? el("p", { class: "py-muted" }, Course.rich(T("Do a few lessons first; then this part suggests projects that use what is going well. All projects: [Projects](#/projects).", "Doe eerst een paar lessen; dan stelt dit deel projecten voor die gebruiken wat goed gaat. Alle projecten: [Projecten](#/projects)."))) :
          list.length ? [el("p", { class: "py-muted" }, Course.rich(T("These use lessons that are going well (or need only one more). All projects: [Projects](#/projects).", "Deze gebruiken lessen die goed gaan (of waar er nog maar één van nodig is). Alle projecten: [Projecten](#/projects)."))), el("div", { class: "cr-projects" }, list.map((x) => Course.projectCard(x.p, status)))] :
            el("p", { class: "py-muted" }, Course.rich(T("No project fits yet: every project needs a few lessons that are going well. Keep practising, or pick one anyway from [Projects](#/projects).", "Er past nog geen project: elk project heeft een paar lessen nodig die goed gaan. Blijf oefenen, of kies er toch een uit [Projecten](#/projects).")))),
    };
  }

  /* ------------------------------------------------------------ the exercises, one by one */
  function exerciseList() {
    const VERDICT = { own: ["done", T("solved on your own", "zelf opgelost")], help: ["half", T("solved with help", "opgelost met hulp")], notyet: ["", T("not yet", "nog niet")] };
    const items = [];
    for (const lesson of Course.lessons) for (const b of lesson.blocks) {
      if (b.t !== "exercise") continue;
      const v = VERDICT[P.marked(`v:${lesson.id}/${b.id}`)];
      items.push({ label: `${Course.lessonNumber(lesson)}. ${Course.plain(b.title)}`, href: `#/lesson/${lesson.id}/practice`, state: v ? v[0] : "", note: v ? v[1] : null });
    }
    const done = items.filter((x) => x.state).length;
    return { title: T(`${Course.t("exercises")} (${done} of ${items.length} solved)`, `${Course.t("exercises")} (${done} van ${items.length} opgelost)`), after: true, body: Progress.checklist(items) };
  }

  Course.views.feedback = function (view) {
    document.title = `${T("Feedback and review", "Feedback en herhaling")} · ${Course.config.title} · EngineNoir`;
    const draw = () => {
      const skills = Course.skills();
      const stats = Progress.assess(P, skills);
      const tot = P.totals();
      const exercises = Course.allBlocks().filter((x) => x.block.t === "exercise");
      const solved = exercises.filter((x) => ["own", "help"].includes(P.marked(`v:${x.lesson.id}/${x.block.id}`))).length;
      Course.fill(view, Progress.reviewPage(P, {
        skills,
        sums: [
          [tot.items, T("questions and exercises answered", "vragen en opgaven beantwoord")],
          [tot.items ? Math.round((tot.first / tot.items) * 100) + "%" : "–", T("right the first time", "in één keer goed")],
          [`${solved} / ${exercises.length}`, `${Course.t("exercises").toLowerCase()} ${T("solved", "opgelost")}`],
        ],
        intro: T("What you did in this course, what is going well, what to practise next, and exercises and projects that fit. It is worked out from your answers in this browser and the progress files you loaded.", "Wat je in deze cursus hebt gedaan, wat goed gaat, wat je nu het best kunt oefenen, en opgaven en projecten die daarbij passen. Het is berekend uit je antwoorden in deze browser en de voortgangsbestanden die je laadde."),
        sections: [misconceptions(), kinds(), extraExercises(stats), projects(), exerciseList()].filter(Boolean),
        onLoad: draw,
      }));
    };
    draw();
  };
})();
