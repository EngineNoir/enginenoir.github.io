/*
 * js/ai/feedback.js: progress and the feedback page of "How AI learns" (#/feedback), and of
 * "AI in depth", which uses the same engine (it sets AI.course = { id, title } first).
 *
 * AI.progress is the record of this course (js/shared/progress.js): kept in this browser's
 * localStorage and in the student's progress file. widgets/quiz.js reports the answers: skill = the chapter id,
 * item = <chapter id>:q<number> (kept in the file, so the page can list the questions to look at again).
 */
window.AI = window.AI || {};

(function () {
  // Another course on this engine ("AI in depth", js/aideep/) sets AI.course before this file.
  const course = AI.course || { id: "ai", title: { en: "How AI learns", nl: "Hoe AI leert" } };
  AI.progress = Progress.create({ course: course.id, title: course.title });

  AI.addText({
    navFeedback: { en: "Feedback and review", nl: "Feedback en herhaling" },
    fbQuiz: { en: "The quiz of this chapter", nl: "De quiz van dit hoofdstuk" },
    fbMissed: { en: "Questions to look at again", nl: "Vragen om nog eens te bekijken" },
    fbMissedNone: { en: "None: every question you answered was right the first time.", nl: "Geen: elke vraag die je beantwoordde was in één keer goed." },
    fbIntro: {
      en: "Which chapters went well in the quizzes, and which to read again. A question counts as \"right the first time\" when your first answer was right.",
      nl: "Welke hoofdstukken goed gingen in de quizzen, en welke je nog eens kunt lezen. Een vraag telt als \"in één keer goed\" als je eerste antwoord goed was.",
    },
  });

  const quizOf = (c) => {
    for (const b of c.blocks) if (b.quiz) return b.quiz;
    return null;
  };

  AI.skills = () => AI.chapters.filter(quizOf).map((c) => ({
    id: c.id,
    title: AI.L(c.title),
    read: [{ label: AI.L(c.title), href: `#/chapter/${c.id}` }],
    practise: { label: AI.t("fbQuiz"), href: `#/chapter/${c.id}/quiz` },
  }));

  /* every question whose first answer was wrong, with a link to its chapter */
  function missed() {
    const items = [];
    for (const c of AI.chapters) {
      const quiz = quizOf(c);
      if (!quiz) continue;
      quiz.forEach((q, n) => {
        const it = AI.progress.item(`${c.id}:q${n}`);
        if (it && it.first === false) items.push({ label: AI.L(q.q), href: `#/chapter/${c.id}/quiz`, state: it.solved ? "half" : "", note: AI.L(c.title) });
      });
    }
    return { title: AI.t("fbMissed"), body: items.length ? Progress.checklist(items) : AI.t("fbMissedNone") };
  }

  AI.feedbackPage = function (view, redraw) {
    document.title = `${AI.t("navFeedback")} · ${AI.t("courseTitle")} · EngineNoir`;
    AI.fill(view, Progress.reviewPage(AI.progress, { skills: AI.skills(), intro: AI.t("fbIntro"), sections: [missed()], onLoad: redraw }));
  };
})();
