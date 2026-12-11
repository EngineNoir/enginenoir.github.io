/*
 * feedback.js: progress and the feedback page of "Number systems" (#/feedback).
 *
 * NB.progress is the record of this course (js/shared/progress.js): kept in this browser's
 * localStorage and in the student's progress file. widgets/practice.js reports every check, hint and solution:
 *
 *   NB.progress.attempt(type, ok, { item })    type: an exercise type of exercises.js
 *   NB.progress.helped(type, { item })
 *
 * One skill per exercise type. Its "read again" links are found in the topics: the section
 * (heading) above the first exercise block that practises the type (mixed blocks of more than three
 * types are left out).
 */
window.NB = window.NB || {};

(function () {
  NB.progress = Progress.create({ course: "numbers", title: { en: "Number systems", nl: "Talstelsels" } });

  NB.addText({
    navFeedback: { en: "Feedback and review", nl: "Feedback en herhaling" },
  });

  /* where a type is explained: [{ topic, heading }], the most specific blocks first */
  function sectionsFor(type) {
    const found = [];
    for (const topic of NB.topics) {
      let heading = null;
      for (const b of topic.blocks) {
        if (b.h) heading = b.h;
        const types = b.exercises && b.exercises.types;
        if (types && types.includes(type) && types.length <= 3) found.push({ topic, heading, size: types.length });
      }
    }
    found.sort((a, b) => a.size - b.size); // a stable sort: course order stays within the same size
    const out = [];
    for (const f of found) {
      if (out.some((o) => o.topic === f.topic)) continue;
      out.push(f);
      if (out.length === 2) break;
    }
    return out;
  }

  NB.skills = function () {
    return Object.keys(NB.exercises.TYPES).map((type) => ({
      id: type,
      title: NB.t("type_" + type),
      read: sectionsFor(type).map(({ topic, heading }) => ({
        label: heading ? `${NB.L(topic.title)}: ${NB.L(heading)}` : NB.L(topic.title),
        href: `#/topic/${topic.id}` + (heading ? "/" + NB.slug(heading) : ""),
      })),
      practise: { href: `#/practice?t=${type}&l=1&n=10` },
    }));
  };

  NB.feedbackPage = function (view) {
    document.title = `${NB.t("navFeedback")} · ${NB.t("courseTitle")} · EngineNoir`;
    const draw = () => NB.fill(view, Progress.reviewPage(NB.progress, { skills: NB.skills(), onLoad: draw }));
    draw();
  };
})();
