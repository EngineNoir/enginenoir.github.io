/*
 * js/dutch/sentences.js: fill-in exercises.
 *
 *   DU.makeItem(type) → {id, before, after, answer, why, hint, noun}
 *       one exercise: the sentence is before + ____ + after, answer is one of
 *       de / het / die / dat / deze / dit (in lower case; the page adds the capital).
 *   DU.TYPES          the kinds of exercise, with a label for the settings
 *   DU.patternCount() how many sentence patterns there are (shown on the page)
 *
 * Patterns use placeholders:
 *   {n} noun   {p} plural   {a} article (de/het)   {d} demonstrative   {r} relative pronoun
 * A capital placeholder ({A}, {D}) starts the sentence and gets a capital letter.
 * Exactly one of {a}/{d}/{r} is the blank; the others are filled in.
 */
window.DU = window.DU || {};

(function () {
  const K = {
    thing: ["thing"],
    concrete: ["thing", "animal", "building", "outside"],
    seen: ["thing", "animal", "building", "outside", "person"],
    all: ["thing", "animal", "building", "outside", "person", "body", "idea", "time", "past"],
  };

  /* [kinds, pattern]. Singular and plural patterns are separate because the verb changes. */
  const ARTICLE = [
    [K.thing, "Waar is {a} {n}?"],
    [K.thing, "Ik zoek {a} {n}."],
    [K.thing, "Hoeveel kost {a} {n}?"],
    [K.thing, "{A} {n} is kapot."],
    [K.seen, "Heb jij {a} {n} gezien?"],
    [K.concrete, "Ik vind {a} {n} erg mooi."],
    [["building"], "{A} {n} is vandaag gesloten."],
    [["building", "outside"], "Hoe kom ik bij {a} {n}?"],
    [["building", "outside"], "We hebben afgesproken bij {a} {n}."],
    [["person"], "Ken jij {a} {n} al?"],
    [["person"], "{A} {n} komt morgen op bezoek."],
    [["person"], "Ik heb {a} {n} gisteren gebeld."],
    [["animal"], "{A} {n} slaapt."],
    [["animal"], "Ik geef {a} {n} te eten."],
    [["body"], "Ik heb pijn aan {a} {n}."],
    [["body"], "{A} {n} doet pijn."],
    [["idea"], "Wat vind je van {a} {n}?"],
    [["idea"], "Ik heb een vraag over {a} {n}."],
    [["idea"], "{A} {n} is erg belangrijk voor mij."],
    [["idea"], "Wat weet jij over {a} {n}?"],
    [["time", "past"], "Hoe was {a} {n}?"],
  ];
  const ARTICLE_PLURAL = [
    [K.thing, "Waar zijn {a} {p}?"],
    [K.thing, "{A} {p} zijn nieuw."],
    [K.seen, "Heb jij {a} {p} gezien?"],
    [["person"], "{A} {p} komen morgen op bezoek."],
    [["animal"], "{A} {p} slapen."],
    [["body"], "{A} {p} doen pijn."],
  ];

  // Near (deze/dit) and far (die/dat): the words hier/daar, nu/toen make the distance clear.
  const NEAR = [
    [K.thing, "{D} {n} hier is van mij."],
    [K.thing, "Hoeveel kost {d} {n} hier?"],
    [K.thing, "Ik neem {d} {n} hier, alstublieft."],
    [["animal"], "{D} {n} hier is erg lief."],
    [["person"], "{D} {n} hier is erg aardig."],
    [["building", "outside"], "{D} {n} hier vind ik erg mooi."],
    [["body"], "{D} {n} hier doet pijn."],
    [["time"], "Wat ga je {d} {n} doen?"],
    [["time"], "{D} {n} heb ik het erg druk."],
  ];
  const NEAR_PLURAL = [
    [K.thing, "{D} {p} hier zijn van mij."],
    [["animal"], "{D} {p} hier zijn erg lief."],
    [["person"], "{D} {p} hier zijn erg aardig."],
    [["body"], "{D} {p} hier doen pijn."],
  ];
  const FAR = [
    [K.thing, "{D} {n} daar is van mijn zus."],
    [K.concrete, "Zie je {d} {n} daar?"],
    [K.thing, "Mag ik {d} {n} daar even zien?"],
    [["person"], "Wie is {d} {n} daar?"],
    [["person"], "Ken je {d} {n} daar?"],
    [["building", "outside"], "Wat is {d} {n} daar?"],
    [["time", "past"], "Weet je nog? {D} {n} waren we in Parijs."],
    [["time", "past"], "Ik herinner me {d} {n} nog goed."],
  ];
  const FAR_PLURAL = [
    [K.thing, "{D} {p} daar zijn van mijn zus."],
    [K.concrete, "Zie je {d} {p} daar?"],
    [["person"], "Wie zijn {d} {p} daar?"],
  ];

  // Relative pronoun: de-word → die, het-word → dat, plural → die.
  const RELATIVE = [
    [K.all, "Is dit {a} {n} {r} je bedoelt?"],
    [K.thing, "{A} {n} {r} ik wil, is te duur."],
    [K.thing, "{A} {n} {r} ik gisteren heb gekocht, is al kapot."],
    [K.concrete, "{A} {n} {r} ik gisteren heb gezien, was erg mooi."],
    [["person"], "{A} {n} {r} ik gisteren heb gesproken, was erg vriendelijk."],
    [["person"], "{A} {n} {r} naast ons woont, is erg aardig."],
    [["person"], "Ken jij {a} {n} {r} daar staat?"],
    [["animal"], "{A} {n} {r} in de tuin loopt, is van de buren."],
    [["building", "outside"], "{A} {n} {r} ik bedoel, is hier vlakbij."],
    [["idea"], "{A} {n} {r} je noemt, is erg interessant."],
    [["idea"], "Ik bedoel {a} {n} {r} we gisteren bespraken."],
    [["body"], "{A} {n} {r} pijn doet, is weer wat beter."],
    [["time", "past"], "{A} {n} {r} we samen hadden, was geweldig."],
  ];
  const RELATIVE_PLURAL = [
    [K.thing, "{A} {p} {r} ik wil, zijn te duur."],
    [K.concrete, "{A} {p} {r} ik gisteren heb gezien, waren erg mooi."],
    [["person"], "{A} {p} {r} naast ons wonen, zijn erg aardig."],
    [["animal"], "{A} {p} {r} in de tuin lopen, zijn van de buren."],
  ];

  const art = (n) => n.art;
  const dem = (n, near) => (n.art === "het" ? (near ? "dit" : "dat") : near ? "deze" : "die");
  const rel = (n) => (n.art === "het" ? "dat" : "die");

  const fmtN = (n) => `**${n.art} ${n.word}**`;

  function why(slot, n, plural, near) {
    const base = plural
      ? `**${n.plural}** is a plural (${n.art} ${n.word} → de ${n.plural}).`
      : `**${n.word}** is a ${n.art}-word: ${fmtN(n)} (${n.gloss}).`;
    if (slot === "a") return plural ? base + " Plurals always take **de**." : base;
    if (slot === "d") {
      if (plural) return base + ` Plurals use **${near ? "deze" : "die"}** for ${near ? "near (this/these)" : "far (that/those)"}.`;
      return base + ` ${near ? "Near" : "Far"} + ${n.art}-word → **${dem(n, near)}**.`;
    }
    if (plural) return base + " After a plural the relative pronoun is always **die**.";
    return base + ` After a ${n.art}-word the relative pronoun (who/which/that) is **${rel(n)}**.`;
  }

  /* Fill a pattern; slot is the placeholder letter that becomes the blank. */
  function build(pattern, n, plural, slot, near) {
    const values = {
      n: n.word,
      p: n.plural,
      a: plural ? "de" : art(n),
      d: plural ? (near ? "deze" : "die") : dem(n, near),
      r: plural ? "die" : rel(n),
    };
    const parts = pattern.split(new RegExp(`\\{${slot}\\}`, "i"));
    const capital = new RegExp(`\\{${slot.toUpperCase()}\\}`).test(pattern);
    const fill = (s) =>
      s.replace(/\{([a-zA-Z])\}/g, (_, k) => {
        const v = values[k.toLowerCase()];
        return k === k.toUpperCase() ? DU.cap(v) : v;
      });
    return {
      before: fill(parts[0]),
      after: fill(parts[1]),
      answer: values[slot],
      capital,
      why: why(slot, n, plural, near),
    };
  }

  const fits = (pattern, n, plural) => pattern[0].includes(n.kind) && (!plural || n.plural);

  /* A random noun of a kind that has at least one pattern in the list. */
  function generated(patterns, plural, slots, near, weight) {
    const nouns = DU.nouns.filter((n) => patterns.some((p) => fits(p, n, plural)));
    const [n] = DU.sample(nouns, 1, weight && ((x) => weight(x.id)));
    const pattern = DU.pick(patterns.filter((p) => fits(p, n, plural)));
    const slot = DU.pick(slots);
    const item = build(pattern[1], n, plural, slot, near);
    item.noun = n;
    item.plural = plural;
    item.id = n.id;
    return item;
  }

  DU.TYPES = [
    { id: "article", label: "de or het", make: (w) => generated(ARTICLE, false, ["a"], true, w) },
    { id: "demonstrative", label: "deze / dit (near) and die / dat (far)", make: (w) => {
      const near = Math.random() < 0.5;
      return generated(near ? NEAR : FAR, false, ["d"], near, w);
    } },
    { id: "relative", label: "die or dat as relative pronoun (the man who…, the book that…)", make: (w) =>
      generated(RELATIVE, false, ["r", "r", "r", "a"], true, w) },
    { id: "plural", label: "plurals (de, deze, die)", make: (w) => {
      const r = Math.random();
      if (r < 0.25) return generated(ARTICLE_PLURAL, true, ["a"], true, w);
      if (r < 0.5) return generated(NEAR_PLURAL, true, ["d"], true, w);
      if (r < 0.75) return generated(FAR_PLURAL, true, ["d"], false, w);
      return generated(RELATIVE_PLURAL, true, ["r"], true, w);
    } },
    { id: "phrases", label: "fixed phrases, dit/dat is…, and dat as a conjunction (I think that…)", make: (w) => {
      const [p] = DU.sample(DU.PHRASES, 1, w && ((x) => w(x.id)));
      return Object.assign({}, p);
    } },
  ];

  DU.patternCount = () =>
    [ARTICLE, ARTICLE_PLURAL, NEAR, NEAR_PLURAL, FAR, FAR_PLURAL, RELATIVE, RELATIVE_PLURAL].reduce((s, l) => s + l.length, 0) +
    DU.PHRASES.length;

  /* The forms of one noun, for the back of a flash card. */
  DU.forms = function (n) {
    const rows = [
      ["the", `${n.art} ${n.word}`],
      ["this", `${dem(n, true)} ${n.word}`],
      ["that", `${dem(n, false)} ${n.word}`],
      ["which / who", `${n.art} ${n.word} ${rel(n)} …`],
    ];
    if (n.plural) {
      rows.push(["the (plural)", `de ${n.plural}`]);
      rows.push(["these / those", `deze ${n.plural} / die ${n.plural}`]);
    }
    return rows;
  };
})();
