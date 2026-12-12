/*
 * text.js: the fixed interface texts of "AI in depth" (English and Dutch), and which course this is.
 *
 * "AI in depth" runs on the engine of "How AI learns": js/ai/core.js (helpers, citations),
 * js/ai/app.js (menu, routing, chapters, sources page), js/ai/feedback.js (progress and feedback
 * page) and js/ai/widgets/quiz.js. That engine reads its words through AI.t(key); this file gives
 * them for this course. Each text is { en, nl }; AI.L picks the one for the page (aideep/learn.html or learn_nl.html).
 * Widgets keep their own texts at the top of their file.
 */
window.AI = window.AI || {};

/* read by js/ai/feedback.js: the progress of this course is kept under "aideep" */
AI.course = { id: "aideep", title: { en: "AI in depth", nl: "AI verdiept" } };

AI.addText({
  /* ---------------------------------------------------------------- page and menu */
  courseTitle: { en: "AI in depth", nl: "AI verdiept" },
  chapters: { en: "Chapters", nl: "Hoofdstukken" },
  chapterN: { en: "Chapter {n}", nl: "Hoofdstuk {n}" },
  navSources: { en: "All sources", nl: "Alle bronnen" },
  menu: { en: "Menu", nl: "Menu" },
  previous: { en: "Previous", nl: "Vorige" },
  next: { en: "Next", nl: "Volgende" },
  notFound: { en: "This page does not exist.", nl: "Deze pagina bestaat niet." },
  backHome: { en: "Back to the start", nl: "Terug naar het begin" },
  minutes: { en: "about {n} min", nl: "ongeveer {n} min" },
  inThisChapter: { en: "In this chapter", nl: "In dit hoofdstuk" },
  chapterSources: { en: "Sources for this chapter", nl: "Bronnen bij dit hoofdstuk" },
  allSourcesTitle: { en: "All sources", nl: "Alle bronnen" },
  allSourcesIntro:
    { en: "Every source used in this course, grouped by kind. Almost all papers are free to read on arXiv or on the authors' own sites. The field moves fast: a 2023 result may have been refined since, so look for newer work that cites it.", nl: "Elke bron die in deze cursus wordt gebruikt, gegroepeerd per soort. Bijna alle artikelen zijn gratis te lezen op arXiv of op de eigen sites van de auteurs. Het vakgebied gaat snel: een resultaat uit 2023 kan inmiddels zijn verfijnd, dus zoek naar nieuwer werk dat ernaar verwijst. De bronnen zijn bijna allemaal in het Engels." },
  citedIn: { en: "Used in:", nl: "Gebruikt in:" },
  sourceN: { en: "source {n}", nl: "bron {n}" },
  kind_paper: { en: "paper", nl: "artikel" },
  kind_book: { en: "book", nl: "boek" },
  kind_article: { en: "news", nl: "nieuws" },
  kind_report: { en: "report", nl: "rapport" },
  kind_law: { en: "law", nl: "wet" },
  kind_video: { en: "video", nl: "video" },
  kind_web: { en: "web", nl: "web" },
  kindsTitle_paper: { en: "Research papers", nl: "Wetenschappelijke artikelen" },
  kindsTitle_book: { en: "Books", nl: "Boeken" },
  kindsTitle_article: { en: "Journalism", nl: "Journalistiek" },
  kindsTitle_report: { en: "Reports and policies", nl: "Rapporten en beleid" },
  kindsTitle_law: { en: "Law", nl: "Wetgeving" },
  kindsTitle_video: { en: "Videos", nl: "Video's" },
  kindsTitle_web: { en: "Web pages and blogs", nl: "Webpagina's en blogs" },
  interactive: { en: "Try it", nl: "Probeer het" },
  tryThis: { en: "Things to try", nl: "Dingen om te proberen" },
  think: { en: "Think about it", nl: "Denk erover na" },
  discuss: { en: "Discuss", nl: "Bespreek" },
  keyIdea: { en: "Key idea", nl: "Kernidee" },
  careful: { en: "Watch out", nl: "Let op" },
  example: { en: "Example", nl: "Voorbeeld" },
  quizTitle: { en: "Check yourself", nl: "Test jezelf" },
  illustrative: { en: "illustration", nl: "illustratie" },

  /* ---------------------------------------------------------------- shared by widgets */
  reset: { en: "Start over", nl: "Opnieuw beginnen" },
  run: { en: "Run", nl: "Start" },
});
