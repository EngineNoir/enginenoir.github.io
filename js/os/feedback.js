/*
 * js/os/feedback.js: progress and the feedback page of "Operating systems" (#/feedback).
 *
 * OS.progress is the record of this course (js/shared/progress.js): kept in this browser's
 * localStorage and in the student's progress file. Reported by:
 *   widgets/quiz.js     quiz answers and command tables, skill = the topic id
 *   sim/missions.js     missions done in the simulator, marks "mission:<id>:<system>"
 */
window.OS = window.OS || {};

(function () {
  OS.progress = Progress.create({ course: "os", title: { en: "Operating systems", nl: "Besturingssystemen" } });

  OS.addText({
    navFeedback: { en: "Feedback and review", nl: "Feedback en herhaling" },
    fbQuiz: { en: "Quiz: {title}", nl: "Quiz: {title}" },
    fbCommands: { en: "Commands: {title}", nl: "Opdrachten: {title}" },
    fbMissions: { en: "Missions in the simulator", nl: "Missies in de simulator" },
    fbMissionsLead: { en: "Done on: {list}. Do them on the [desktop simulator](#/desktop).", nl: "Gedaan op: {list}. Doe ze in de [desktopsimulator](#/desktop)." },
    fbNone: { en: "none yet", nl: "nog geen" },
    fbMissed: { en: "Questions to look at again", nl: "Vragen om nog eens te bekijken" },
    fbMissedNone: { en: "None: every question you checked was right the first time.", nl: "Geen: elke vraag die je controleerde was in één keer goed." },
    fbIntro: {
      en: "Which topics went well in the quizzes and command tables, and which to read again. A question counts as \"right the first time\" when your first check was right (showing the answers counts as help).",
      nl: "Welke onderwerpen goed gingen in de quizzen en opdrachtentabellen, en welke je nog eens kunt lezen. Een vraag telt als \"in één keer goed\" als je eerste controle goed was (de antwoorden tonen telt als hulp).",
    },
  });

  OS.skills = () => OS.topics.map((topic) => {
    const practise = [];
    const read = [];
    let heading = null;
    topic.blocks.forEach((b, i) => {
      if (b.h) heading = b;
      if (b.quiz) practise.push({ label: OS.t("fbQuiz", { title: OS.L(b.title || OS.t("quizTitle")) }), href: `#/topic/${topic.id}/quiz-${i}` });
      if (b.commands) {
        practise.push({ label: OS.t("fbCommands", { title: OS.L(b.title || "") }), href: `#/topic/${topic.id}/commands-${i}` });
        if (heading && !read.length) read.push({ label: `${OS.L(topic.title)}: ${OS.L(heading.h)}`, href: `#/topic/${topic.id}/${OS.slug(heading.h)}` });
      }
    });
    if (!practise.length) return null;
    read.unshift({ label: OS.L(topic.title), href: `#/topic/${topic.id}` });
    return { id: topic.id, title: OS.L(topic.title), read: read.slice(0, 2), practise: practise[0], more: practise.slice(1) };
  }).filter(Boolean);

  function missions() {
    const doneOn = (id) => OS.SYSTEMS.filter((s) => OS.progress.marked(`mission:${id}:${s}`));
    const items = OS.sim.MISSIONS.map((m) => {
      const on = doneOn(m.id);
      return {
        label: OS.L(m.text),
        href: "#/desktop",
        state: on.length === OS.SYSTEMS.length ? "done" : on.length ? "half" : "",
        note: on.map(OS.systemName).join(", "),
      };
    });
    const any = OS.SYSTEMS.filter((s) => OS.sim.MISSIONS.some((m) => OS.progress.marked(`mission:${m.id}:${s}`)));
    const box = OS.el("div", null,
      OS.el("p", { class: "pg-note" }, OS.rich(OS.t("fbMissionsLead", { list: any.length ? any.map(OS.systemName).join(", ") : OS.t("fbNone") }))),
      Progress.checklist(items));
    return { title: OS.t("fbMissions"), body: box, after: true };
  }

  /* quiz questions whose first check was wrong (items <topic>:<block>:q<n>, see widgets/quiz.js) */
  function missed() {
    const items = [];
    for (const topic of OS.topics) {
      topic.blocks.forEach((b, i) => {
        if (!b.quiz) return;
        b.quiz.forEach((q, n) => {
          const it = OS.progress.item(`${topic.id}:${i}:q${n}`);
          if (it && it.first === false) items.push({ label: OS.L(q.q), href: `#/topic/${topic.id}/quiz-${i}`, state: it.solved ? "half" : "", note: OS.L(topic.title) });
        });
      });
    }
    return { title: OS.t("fbMissed"), body: items.length ? Progress.checklist(items) : OS.t("fbMissedNone") };
  }

  OS.feedbackPage = function (view, redraw) {
    document.title = `${OS.t("navFeedback")} · ${OS.t("courseTitle")} · EngineNoir`;
    OS.fill(view, Progress.reviewPage(OS.progress, { skills: OS.skills(), intro: OS.t("fbIntro"), sections: [missed(), missions()], onLoad: redraw }));
  };
})();
