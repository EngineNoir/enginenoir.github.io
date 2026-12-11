/*
 * feedback.js: the feedback part of "My progress" (#/progress): what is going well, what needs
 * practice (with links to the sections of the lessons), and what to do next.
 *
 *   PY.feedback() → { strong: [lesson], practise: [{ lesson, weak: [...] }], fresh: [lesson], due }
 *   PY.feedbackView() → element
 *
 * A lesson needs practice when one of its exercises, puzzles, predictions or quiz questions went
 * wrong or needed help: an exercise not solved yet or solved with help, a puzzle with many tries,
 * a wrong prediction, a quiz question that was wrong last time or was a guess.
 */
window.PY = window.PY || {};

(function () {
  Object.assign(PY.TEXT, {
    fbTitle: { en: "Feedback", nl: "Feedback" },
    fbIntro: {
      en: "What is going well, what to practise, and what to do next. It only knows what you did on this page since you opened it, plus the progress files you loaded.",
      nl: "Wat goed gaat, wat je kunt oefenen, en wat je nu het best kunt doen. Deze pagina weet alleen wat je hier hebt gedaan sinds je hem opende, plus de voortgangsbestanden die je laadde.",
    },
    fbNext: { en: "What to do next", nl: "Wat je nu kunt doen" },
    fbStrong: { en: "Going well", nl: "Gaat goed" },
    fbPractise: { en: "Needs more practice", nl: "Hier moet je nog op oefenen" },
    fbNoneStrong: { en: "Nothing mastered yet: finish the exercises and quiz of a lesson.", nl: "Nog niets beheerst: maak de opgaven en de quiz van een les af." },
    fbNonePractise: { en: "Nothing here: nothing you tried went wrong.", nl: "Niets: wat je hebt geprobeerd, ging niet mis." },
    fbDue: { en: "Do the **review**: {n} question(s) are due to come back.", nl: "Doe de **herhaling**: {n} vraag/vragen komen vandaag terug." },
    fbDoPractise: { en: "Go back to **{lesson}**: {what}.", nl: "Ga terug naar **{lesson}**: {what}." },
    fbDoMistake: { en: "Look at the mistake that keeps coming back: **{title}**.", nl: "Bekijk de fout die steeds terugkomt: **{title}**." },
    fbDoNew: { en: "Start the next lesson: **{lesson}**.", nl: "Begin aan de volgende les: **{lesson}**." },
    fbDoFinish: { en: "Finish **{lesson}**: {done} of {total} parts done.", nl: "Maak **{lesson}** af: {done} van {total} onderdelen gedaan." },
    fbDoneAll: { en: "Everything you started is going well. Try a [project](#/projects).", nl: "Alles waar je aan begon gaat goed. Probeer een [project](#/projects)." },
    fbW_notyet: { en: "exercise not solved yet", nl: "opgave nog niet opgelost" },
    fbW_help: { en: "exercise solved with help", nl: "opgave opgelost met hulp" },
    fbW_parsons: { en: "puzzle needed many tries", nl: "puzzel kostte veel pogingen" },
    fbW_predict: { en: "prediction was wrong", nl: "voorspelling klopte niet" },
    fbW_quiz: { en: "quiz question wrong", nl: "quizvraag fout" },
    fbW_guess: { en: "quiz question guessed", nl: "quizvraag gegokt" },
    fbIn: { en: "in “{section}”", nl: "in “{section}”" },
    fbOpen: { en: "Open the lesson", nl: "Open de les" },
  });

  /* the weak parts of one lesson: [{ kind, section: { id, text } | null }] */
  function weakParts(lesson) {
    const out = [];
    let section = null;
    lesson.blocks.forEach((b, i) => {
      if (b.t === "h") section = { id: `${lesson.id}-${b.id || i}`, text: b.text };
      const a = b.id ? PY.store.activity(`${lesson.id}/${b.id}`) : null;
      if (b.t === "exercise" && a.attempts && !a.done) out.push({ kind: "notyet", section });
      else if (b.t === "exercise" && a.done && a.help) out.push({ kind: "help", section });
      else if (b.t === "parsons" && ((a.done && a.help) || (!a.done && a.attempts > 2))) out.push({ kind: "parsons", section });
      else if (b.t === "predict" && a.done && a.right === false) out.push({ kind: "predict", section });
      else if (b.t === "quiz") {
        for (const q of b.questions) {
          const s = PY.store.question(q.id);
          if (s && s.last === "wrong") out.push({ kind: "quiz", section });
          else if (s && s.confidence === "guess") out.push({ kind: "guess", section });
        }
      }
    });
    return out;
  }

  PY.feedback = function () {
    const strong = [];
    const practise = [];
    const fresh = [];
    const unfinished = [];
    for (const lesson of PY.lessons) {
      const m = PY.store.mastery(lesson);
      const weak = weakParts(lesson);
      if (weak.length) practise.push({ lesson, weak, m });
      else if (m.level === 3) strong.push(lesson);
      else if (m.done > 0) unfinished.push({ lesson, m });
      else fresh.push(lesson);
    }
    practise.sort((a, b) => b.weak.length - a.weak.length);
    return { strong, practise, unfinished, fresh, due: PY.reviewQueue().length };
  }

  const lessonHref = (lesson, section) => `#/lesson/${lesson.id}` + (section ? "/" + section.id : "");
  const plain = (text) => String(PY.L(text)).replace(/[*`]/g, "");

  function describe(weak) {
    // "exercise not solved yet in “Loops”, quiz question wrong" (each kind and section once)
    const seen = new Set();
    const parts = [];
    for (const w of weak) {
      const key = w.kind + "|" + (w.section ? w.section.id : "");
      if (seen.has(key)) continue;
      seen.add(key);
      parts.push(PY.t("fbW_" + w.kind) + (w.section ? " " + PY.t("fbIn", { section: plain(w.section.text) }) : ""));
    }
    return parts.slice(0, 3).join(", ");
  }

  function sectionLinks(lesson, weak) {
    const sections = [];
    for (const w of weak) if (w.section && !sections.some((s) => s.id === w.section.id)) sections.push(w.section);
    return PY.el("span", { class: "py-fb-links" },
      PY.el("a", { href: lessonHref(lesson), text: PY.t("fbOpen") }),
      sections.slice(0, 3).map((s) => PY.el("a", { href: lessonHref(lesson, s) }, PY.rich(s.text))));
  }

  PY.feedbackView = function () {
    const f = PY.feedback();
    const next = [];
    if (f.due) next.push(PY.el("li", null, PY.el("a", { href: "#/review" }, PY.rich(PY.t("fbDue", { n: f.due })))));
    for (const p of f.practise.slice(0, 2)) next.push(PY.el("li", null, PY.rich(PY.t("fbDoPractise", { lesson: plain(p.lesson.title), what: describe(p.weak) })), " ", sectionLinks(p.lesson, p.weak)));
    const mistake = PY.store.misconceptions()[0];
    const info = mistake && PY.MISCONCEPTIONS[mistake.tag];
    const mLesson = info && PY.lesson(info.lesson);
    if (info && next.length < 4) next.push(PY.el("li", null, PY.rich(PY.t("fbDoMistake", { title: plain(info.title) })), " ", mLesson ? sectionLinks(mLesson, []) : null));
    for (const u of f.unfinished) if (next.length < 4) next.push(PY.el("li", null, PY.rich(PY.t("fbDoFinish", { lesson: plain(u.lesson.title), done: u.m.done, total: u.m.total })), " ", sectionLinks(u.lesson, [])));
    if (f.fresh.length && next.length < 4) next.push(PY.el("li", null, PY.rich(PY.t("fbDoNew", { lesson: plain(f.fresh[0].title) })), " ", sectionLinks(f.fresh[0], [])));
    if (!next.length) next.push(PY.el("li", null, PY.rich(PY.t("fbDoneAll"))));

    return PY.el("section", { class: "py-feedback" },
      PY.el("h2", { text: PY.t("fbTitle") }),
      PY.el("p", { class: "py-muted" }, PY.rich(PY.t("fbIntro"))),
      PY.el("h3", { text: PY.t("fbNext") }),
      PY.el("ol", { class: "py-fb-next" }, next),
      PY.el("h3", { text: PY.t("fbPractise") }),
      f.practise.length
        ? PY.el("ul", { class: "py-fb-list is-practise" }, f.practise.map((p) => PY.el("li", null,
            PY.el("strong", null, PY.rich(p.lesson.title)), PY.el("span", { class: "py-muted", text: describe(p.weak) }), sectionLinks(p.lesson, p.weak))))
        : PY.el("p", { class: "py-muted", text: PY.t("fbNonePractise") }),
      PY.el("h3", { text: PY.t("fbStrong") }),
      f.strong.length
        ? PY.el("ul", { class: "py-fb-list is-strong" }, f.strong.map((l) => PY.el("li", null, PY.el("a", { href: lessonHref(l) }, PY.rich(l.title)))))
        : PY.el("p", { class: "py-muted", text: PY.t("fbNoneStrong") }));
  };
})();
