/* dutch/sources.js: the sources cited on the "Rules" tab of Dutch practice (see js/shared/cite.js).
   The rules are written in dutch/practice.html with "[@id]" citations; this file turns them into
   numbered links and puts the list of sources under the rules. */
Cite.add({
  eans: { authors: "Haeseryn, W., Romijn, K., Geerts, G., de Rooij, J. & van den Toorn, M. C.", year: 1997, title: "Algemene Nederlandse Spraakkunst (2nd edition), online as e-ANS", venue: "Martinus Nijhoff / Wolters Plantyn; Instituut voor de Nederlandse Taal (articles, demonstratives, relative pronouns, conjunctions)", url: "https://e-ans.ivdnt.org/", kind: "book" },
  gramlink: { authors: "Gramlink, Université catholique de Louvain", year: 2010, title: "Het lidwoord: de of het?", venue: "Gramlink-NL, morfologie (rules of thumb by meaning and ending)", url: "https://sites.uclouvain.be/gramlink/Gramlink-NL/morfologie/pdf/m_nl_02_subst_02_lidwoord.pdf", kind: "web" },
  vlaanderen: { authors: "Team Taaladvies, Vlaamse overheid", year: 2024, title: "De of het?", venue: "Taaladviezen: woordgebruik", url: "https://www.vlaanderen.be/taaladvies/taaladviezen/woordgebruik/de-of-het", kind: "web" },
  inburgering: { authors: "Inburgering.org", year: 2024, title: "De and het: gender in Dutch", venue: "Dutch grammar (about two out of three nouns are de-words)", url: "https://inburgering.org/nl/grammar/de-het-gender", kind: "web" },
  woordenlijst: { authors: "Nederlandse Taalunie", year: 2025, title: "Woordenlijst Nederlandse Taal (het Groene Boekje)", venue: "the official spelling list, with the article of every noun", url: "https://woordenlijst.org/", kind: "web" },
});

(function () {
  const rules = document.querySelector("#panel-rules .container");
  if (!rules) return;
  Cite.begin();
  Cite.scan(rules);
  rules.append(Cite.list("du-sources"));
})();
