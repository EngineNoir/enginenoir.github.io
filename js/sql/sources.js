/* sql/sources.js: the sources cited in "SQL murder mysteries" (see js/shared/cite.js for the format). */
Cite.add({
  codd1970: { authors: "Codd, E. F.", year: 1970, title: "A relational model of data for large shared data banks", venue: "Communications of the ACM, 13(6), 377–387", url: "https://doi.org/10.1145/362384.362685", kind: "paper" },
  chamberlin1974: { authors: "Chamberlin, D. D. & Boyce, R. F.", year: 1974, title: "SEQUEL: a structured English query language", venue: "Proceedings of the 1974 ACM SIGFIDET workshop, 249–264 (the language that became SQL)", url: "https://doi.org/10.1145/800296.811515", kind: "paper" },
  silberschatz2019: { authors: "Silberschatz, A., Korth, H. F. & Sudarshan, S.", year: 2019, title: "Database system concepts (7th edition)", venue: "McGraw-Hill (keys, joins, grouping)", url: "https://search.worldcat.org/search?q=bn:9780078022159", kind: "book" },
  sqliteselect: { authors: "SQLite", year: 2025, title: "SELECT", venue: "SQLite documentation (FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT)", url: "https://www.sqlite.org/lang_select.html", kind: "docs" },
  sqlitekeywords: { authors: "SQLite", year: 2025, title: "SQLite keywords", venue: "SQLite documentation (keywords ignore case; 'text' is a string, \"name\" an identifier)", url: "https://www.sqlite.org/lang_keywords.html", kind: "docs" },
  sqliteexpr: { authors: "SQLite", year: 2025, title: "SQL language expressions", venue: "SQLite documentation (LIKE, IN, BETWEEN, CAST)", url: "https://www.sqlite.org/lang_expr.html", kind: "docs" },
  sqliteagg: { authors: "SQLite", year: 2025, title: "Built-in aggregate functions", venue: "SQLite documentation (count, sum, avg, min, max)", url: "https://www.sqlite.org/lang_aggfunc.html", kind: "docs" },
  sqlitetypes: { authors: "SQLite", year: 2025, title: "Datatypes in SQLite", venue: "SQLite documentation (how text and numbers are compared)", url: "https://www.sqlite.org/datatype3.html", kind: "docs" },
  sqlitedate: { authors: "SQLite", year: 2025, title: "Date and time functions", venue: "SQLite documentation (dates as ISO 8601 text: YYYY-MM-DD HH:MM)", url: "https://www.sqlite.org/lang_datefunc.html", kind: "docs" },
  sqlitecomment: { authors: "SQLite", year: 2025, title: "SQL comment syntax", venue: "SQLite documentation", url: "https://www.sqlite.org/lang_comment.html", kind: "docs" },
  sqlitedeployed: { authors: "SQLite", year: 2025, title: "Most widely deployed and used database engine", venue: "SQLite documentation", url: "https://www.sqlite.org/mostdeployed.html", kind: "docs" },
  iso8601: { authors: "ISO", year: 2019, title: "ISO 8601: date and time format", venue: "International Organization for Standardization", url: "https://www.iso.org/iso-8601-date-and-time-format.html", kind: "standard" },
  rfc4180: { authors: "Shafranovich, Y.", year: 2005, title: "Common format and MIME type for comma-separated values (CSV) files", venue: "RFC 4180 (an optional header line with the column names)", url: "https://www.rfc-editor.org/rfc/rfc4180", kind: "standard" },
});

// "[@id]" in any text of this course becomes a numbered citation
SQ.rich = Cite.wrap(SQ.rich, SQ.L);
