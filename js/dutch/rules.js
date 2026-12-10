/*
 * js/dutch/rules.js: which rule of thumb explains a noun's article.
 *
 *   DU.ruleFor(noun) → {art, text, exception}  or a "learn it by heart" note.
 *
 * The rules are tried in order; the first one that matches wins. When a rule predicts the
 * other article, the word is shown as an exception to that rule. The same rules are
 * explained in words on the "Rules" tab of the page (dutch/practice.html).
 */
window.DU = window.DU || {};

(function () {
  // Words that are a rule on their own: everything else is matched by the ending.
  const LANGUAGES = ["Nederlands", "Engels", "Frans", "Duits"];
  const COMPASS = ["noorden", "zuiden", "oosten", "westen"];
  const METALS = ["goud", "zilver", "ijzer", "staal"];
  const COLOURS = ["rood", "blauw", "groen"];
  const INFINITIVES = ["eten", "drinken", "zwemmen", "lezen", "koken", "leven", "vertrouwen"];
  const SEASONS = ["zomer", "winter", "herfst", "lente", "voorjaar", "najaar"];
  const DAYPARTS = ["ochtend", "middag", "avond", "nacht", "dag", "week", "maand"];

  /* rule: [test(noun), article it predicts, explanation]. Order matters. */
  const RULES = [
    [(n) => /je$/.test(n.word), "het", "Words ending in **-je** (diminutives, little things) are always **het**: het meisje, het kopje, het hondje."],
    [(n) => n.kind === "person", "de", "Nouns for people are almost always **de**: de man, de leraar, de buurvrouw. Exceptions: **het kind**, **het lid**, and every diminutive (het meisje)."],
    [(n) => LANGUAGES.includes(n.word), "het", "Languages are **het**: het Nederlands, het Engels."],
    [(n) => COMPASS.includes(n.word), "het", "The points of the compass are **het**: het noorden, het zuiden."],
    [(n) => METALS.includes(n.word), "het", "Metals and materials are usually **het**: het goud, het ijzer, het hout, het plastic."],
    [(n) => COLOURS.includes(n.word), "het", "A colour used as a noun is **het**: het rood, het blauw."],
    [(n) => INFINITIVES.includes(n.word), "het", "A verb used as a noun (the full infinitive) is always **het**: het eten, het zwemmen, het leven."],
    [(n) => SEASONS.includes(n.word), "de", "Seasons are **de**: de zomer, de winter. Exceptions: **het voorjaar** and **het najaar** (they end in *jaar*, and het jaar is a het-word)."],
    [(n) => DAYPARTS.includes(n.word), "de", "Days, weeks, months and parts of the day are **de**: de dag, de week, de ochtend."],
    [(n) => /(heid)$/.test(n.word), "de", "Words ending in **-heid** are always **de**: de vrijheid, de waarheid."],
    [(n) => /\w{3,}ing$/.test(n.word), "de", "Words ending in **-ing** (made from a verb) are **de**: de vergadering, de oefening, de rekening."],
    [(n) => /(tie|sie)$/.test(n.word), "de", "Words ending in **-tie** / **-sie** are **de**: de informatie, de televisie."],
    [(n) => /teit$/.test(n.word), "de", "Words ending in **-teit** are **de**: de universiteit, de kwaliteit."],
    [(n) => /\w{3,}nis$/.test(n.word), "de", "Words ending in **-nis** are mostly **de**: de geschiedenis, de kennis, de gevangenis."],
    [(n) => /schap$/.test(n.word), "de", "Words ending in **-schap** are mostly **de**: de vriendschap, de wetenschap. Exceptions: **het landschap**, **het gezelschap**, **het gereedschap**."],
    [(n) => /\w{2,}iek$/.test(n.word), "de", "Words ending in **-iek** are **de**: de muziek, de politiek, de fabriek. Exception: **het publiek**."],
    [(n) => /\w{3,}(ij|erij)$/.test(n.word), "de", "Words ending in a stressed **-ij** are mostly **de**: de bakkerij, de batterij. Exception: **het schilderij**."],
    [(n) => /\w{2,}tuur$/.test(n.word), "de", "Words ending in **-tuur** are **de**: de natuur, de cultuur, de temperatuur."],
    [(n) => /(theek)$/.test(n.word), "de", "Words ending in **-theek** are **de**: de bibliotheek, de apotheek."],
    [(n) => /\w{3,}(ie)$/.test(n.word), "de", "Longer words ending in **-ie** are mostly **de**: de familie, de energie, de ruzie."],
    [(n) => /\w{2,}(te|de)$/.test(n.word), "de", "Words ending in **-te** or **-de** (often made from an adjective) are mostly **de**: de hoogte, de warmte, de liefde. Exceptions: **het einde**, **het gebergte**."],
    [(n) => /\w{3,}ment$/.test(n.word), "het", "Words ending in **-ment** are **het**: het document, het instrument, het moment."],
    [(n) => /isme$/.test(n.word), "het", "Words ending in **-isme** are **het**: het toerisme, het racisme."],
    [(n) => /\w{2,}um$/.test(n.word), "het", "Latin words ending in **-um** are **het**: het museum, het centrum. Exception: **de datum**."],
    [(n) => /^(ge|be|ver|ont)\w{3,}$/.test(n.word), "het", "Nouns starting with **ge-**, **be-**, **ver-** or **ont-** without a de-ending are often **het**: het gebouw, het gesprek, het begin, het verhaal, het ontbijt."],
  ];

  let byWord = null; // word → noun, built on first use, for the compound rule

  // Words that only look like compounds (spi+egel, kant+oor, af+tand, verande+ring ...).
  const NOT_COMPOUNDS = new Set([
    "spiegel", "postzegel", "kantoor", "afstand", "burgemeester", "antwoord", "aanrecht",
    "vergadering", "ervaring", "regering", "verandering", "verzekering",
  ]);

  function compound(n) {
    if (NOT_COMPOUNDS.has(n.word)) return null;
    if (!byWord) {
      byWord = new Map();
      for (const x of DU.nouns) if (!/je$/.test(x.word)) byWord.set(x.word, x);
    }
    // The longest known word at the end, with at least 3 letters before it.
    for (let i = 3; i <= n.word.length - 3; i++) {
      const tail = byWord.get(n.word.slice(i));
      if (tail && tail.art === n.art) return tail;
    }
    return null;
  }

  DU.ruleFor = function (n) {
    // Diminutives first, then the compound rule (the last part decides), then the others.
    const tail = /je$/.test(n.word) ? null : compound(n);
    if (tail) {
      return {
        art: n.art,
        exception: false,
        text: `A compound takes the article of its **last part**: ${tail.art} ${tail.word} → ${n.art} ${n.word}.`,
      };
    }
    for (const [test, art, text] of RULES) {
      if (test(n)) return { art, exception: art !== n.art, text };
    }
    return null;
  };
})();
