/*
 * text.js: the fixed interface texts of "AI in depth" (English only), and which course this is.
 *
 * "AI in depth" runs on the engine of "How AI learns": js/ai/core.js (helpers, citations),
 * js/ai/app.js (menu, routing, chapters, sources page), js/ai/feedback.js (progress and feedback
 * page) and js/ai/widgets/quiz.js. That engine reads its words through AI.t(key); this file gives
 * them for this course. Texts are plain English strings (AI.L leaves strings as they are).
 * Widgets keep their own texts at the top of their file.
 */
window.AI = window.AI || {};

/* read by js/ai/feedback.js: the progress of this course is kept under "aideep" */
AI.course = { id: "aideep", title: "AI in depth" };

AI.addText({
  /* ---------------------------------------------------------------- page and menu */
  courseTitle: "AI in depth",
  chapters: "Chapters",
  chapterN: "Chapter {n}",
  navSources: "All sources",
  menu: "Menu",
  previous: "Previous",
  next: "Next",
  notFound: "This page does not exist.",
  backHome: "Back to the start",
  minutes: "about {n} min",
  inThisChapter: "In this chapter",
  chapterSources: "Sources for this chapter",
  allSourcesTitle: "All sources",
  allSourcesIntro:
    "Every source used in this course, grouped by kind. Almost all papers are free to read on arXiv or on the authors' own sites. The field moves fast: a 2023 result may have been refined since, so look for newer work that cites it.",
  citedIn: "Used in:",
  sourceN: "source {n}",
  kind_paper: "paper",
  kind_book: "book",
  kind_article: "news",
  kind_report: "report",
  kind_law: "law",
  kind_video: "video",
  kind_web: "web",
  kindsTitle_paper: "Research papers",
  kindsTitle_book: "Books",
  kindsTitle_article: "Journalism",
  kindsTitle_report: "Reports and policies",
  kindsTitle_law: "Law",
  kindsTitle_video: "Videos",
  kindsTitle_web: "Web pages and blogs",
  interactive: "Try it",
  tryThis: "Things to try",
  think: "Think about it",
  discuss: "Discuss",
  keyIdea: "Key idea",
  careful: "Watch out",
  example: "Example",
  quizTitle: "Check yourself",
  illustrative: "illustration",

  /* ---------------------------------------------------------------- shared by widgets */
  reset: "Start over",
  run: "Run",
});
