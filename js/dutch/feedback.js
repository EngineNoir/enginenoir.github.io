/*
 * js/dutch/feedback.js: the Feedback tab of the Dutch practice page.
 *
 * Skills (reported by app.js with DU.record.attempt):
 *   card:<kind>   flash cards, per kind of word (the "Words" choice of the flash cards)
 *   fill:<type>   fill-in sentences, per type (DU.TYPES)
 * Links go to a rule (#rules/<article id>) and to practice of just that part (#cards/<kind>, #fill/<type>).
 */
window.DU = window.DU || {};

(function () {
  const KINDS = [
    ["thing", "things, food, clothes"],
    ["person", "people"],
    ["animal", "animals"],
    ["body", "body"],
    ["building", "buildings and rooms"],
    ["outside", "outside, nature"],
    ["idea", "abstract words"],
    ["time", "time"],
  ];
  const RULES = {
    check: "Which one? A quick check",
    dehet: "de or het?",
    demonstrative: "deze, dit, die, dat: this and that",
    ditis: "dit is, dat zijn: pointing at something as a whole",
    relative: "die and dat: who, which, that",
    conjunction: "dat as a conjunction: I think that…",
  };
  const FILL_RULES = {
    article: ["dehet"],
    demonstrative: ["demonstrative", "check"],
    relative: ["relative"],
    plural: ["demonstrative", "check"],
    phrases: ["ditis", "conjunction"],
  };
  const rule = (id) => ({ label: RULES[id], href: "#rules/rule-" + id });

  /* the skill of a flash card (the noun's kind; "past" belongs to time) */
  DU.cardSkill = (noun) => "card:" + (noun.kind === "past" ? "time" : noun.kind);
  DU.fillSkill = (type) => "fill:" + type;

  DU.skills = () => [
    ...KINDS.map(([kind, label]) => ({
      id: "card:" + kind,
      title: `de or het: ${label}`,
      read: [rule("dehet")],
      practise: { label: "Flash cards: " + label, href: "#cards/" + kind },
      min: 5,
    })),
    ...DU.TYPES.map((t) => ({
      id: DU.fillSkill(t.id),
      title: "Fill in: " + t.label,
      read: (FILL_RULES[t.id] || ["check"]).map(rule),
      practise: { label: "Sentences: " + t.label.split(" (")[0], href: "#fill/" + t.id },
      min: 5,
    })),
  ];

  DU.drawFeedback = function (box) {
    const draw = () => DU.fill(box, Progress.reviewPage(DU.record, {
      skills: DU.skills(),
      onLoad: draw,
      intro: "Which words and sentences go well, and which to practise. A card or sentence counts as \"right the first time\" when you chose the right word (\"I don't know\" counts as help).",
    }));
    draw();
  };
})();
