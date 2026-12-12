/*
 * widgets/debate.js: debate as a way to check work you cannot redo yourself (Irving et al. 2018).
 *
 * Sixteen numbers are added in a tree of 15 additions (pairs, then pairs of pairs, …). Two
 * debaters give different totals. One is honest; the other changed one addition somewhere and
 * adjusted every sum above it so that its story is consistent. You, the judge, may check only ONE
 * addition yourself.
 *
 * Checking one addition at random finds the lie with probability 1 in 15. In a debate you can ask
 * both debaters for the two parts of a sum they disagree about: they must then disagree about at
 * least one part. Follow the disagreement down; after at most 4 questions you reach an addition
 * where they agree about both parts but not about the sum. Check that one, and you know who lied.
 * The same idea, scaled up: a weak judge can supervise strong debaters if lying is harder to
 * defend than the truth. Whether that holds for real models is an open research question.
 *
 *   AI.widgets.debate() → element
 */
window.AI = window.AI || {};
AI.widgets = AI.widgets || {};

AI.addText({
  dbNumbers: { en: "The sixteen numbers", nl: "De zestien getallen" },
  dbNew: { en: "New debate", nl: "Nieuw debat" },
  dbHere: { en: "Now discussing: {what}", nl: "Nu besproken: {what}" },
  dbAll: { en: "the total of all 16 numbers", nl: "het totaal van alle 16 getallen" },
  dbRange: { en: "the sum of numbers {a} to {b}", nl: "de som van getal {a} tot {b}" },
  dbSays: { en: "{who} says {v}", nl: "{who} zegt {v}" },
  dbLeft: { en: "Dig into numbers {a}–{b}", nl: "Duik in getal {a}–{b}" },
  dbCheck: { en: "Check this addition yourself", nl: "Controleer deze optelling zelf" },
  dbParts: { en: "Their claims for the two halves:", nl: "Hun beweringen over de twee helften:" },
  dbAgreeBoth: { en: "They agree about both halves but not about the sum: one of them added wrongly here. Check it.", nl: "Ze zijn het eens over beide helften, maar niet over de som: een van hen heeft hier verkeerd opgeteld. Controleer het." },
  dbSame: { en: "They agree about this part. Go back up and ask about the other half.", nl: "Ze zijn het eens over dit deel. Ga terug naar boven en vraag naar de andere helft." },
  dbVerdict: { en: "{l} + {r} = {sum}. {liar} lied. You found it with {q} questions and one check.", nl: "{l} + {r} = {sum}. {liar} loog. Je vond het met {q} vragen en één controle." },
  dbWrongCheck: { en: "You checked an addition where both agree with the numbers you can see: nothing found, and your one check is used. Start a new debate and follow the disagreement.", nl: "Je controleerde een optelling waarbij beide het eens zijn met de getallen die je kunt zien: niets gevonden, en je ene controle is op. Begin een nieuw debat en volg het meningsverschil." },
  dbUp: { en: "Back to the total", nl: "Terug naar het totaal" },
});

AI.widgets.debate = function () {
  let s;
  function newGame() {
    const rnd = AI.rng(Math.floor(Math.random() * 1e9));
    const leaves = Array.from({ length: 16 }, () => 10 + rnd.int(90));
    // tree: node k covers leaves [lo, hi); 1 is the root, children 2k and 2k+1, leaves 16…31
    const truth = Array(32).fill(0);
    for (let k = 16; k < 32; k++) truth[k] = leaves[k - 16];
    for (let k = 15; k >= 1; k--) truth[k] = truth[2 * k] + truth[2 * k + 1];
    const liarNode = 1 + rnd.int(15);
    const delta = (1 + rnd.int(9)) * (rnd() < 0.5 ? -1 : 1);
    const lie = truth.slice();
    for (let k = liarNode; k >= 1; k = Math.floor(k / 2)) lie[k] += delta;
    const honestIsA = rnd() < 0.5;
    s = { leaves, A: honestIsA ? truth : lie, B: honestIsA ? lie : truth, truth, liarNode, honestIsA, node: 1, questions: 0, done: false, msg: "" };
    draw();
  }

  const range = (k) => {
    let lo = k;
    let hi = k;
    while (lo < 16) ((lo = 2 * lo), (hi = 2 * hi + 1));
    return [lo - 15, hi - 15];
  };
  const label = (k) => (k === 1 ? AI.t("dbAll") : AI.t("dbRange", { a: range(k)[0], b: range(k)[1] }));

  const nums = AI.el("p", { class: "ad-numbers" });
  const here = AI.el("p", { class: "ad-subtitle" });
  const claims = AI.el("div", { class: "ad-claims" });
  const parts = AI.el("div", { class: "ad-claims" });
  const actions = AI.el("div", { class: "ai-actions" });
  const msg = AI.el("p", { class: "ai-stat", attrs: { "aria-live": "polite" } });

  const claim = (who, v, other) => AI.el("span", { class: "ad-claim " + (v === other ? "is-agree" : "is-disagree") }, AI.t("dbSays", { who, v }));

  function draw() {
    const k = s.node;
    AI.fill(nums, s.leaves.map((v, i) => AI.el("code", { class: range(k)[0] <= i + 1 && i + 1 <= range(k)[1] ? "is-in" : "", text: String(v) })));
    here.textContent = AI.t("dbHere", { what: label(k) });
    AI.fill(claims, claim("A", s.A[k], s.B[k]), claim("B", s.B[k], s.A[k]));
    AI.fill(actions);
    AI.fill(parts);
    if (k < 16 && !s.done) {
      const L = 2 * k;
      const R = 2 * k + 1;
      parts.append(
        AI.el("p", { class: "ai-small ai-muted", text: AI.t("dbParts") }),
        AI.el("p", null, label(L), ": ", claim("A", s.A[L], s.B[L]), " ", claim("B", s.B[L], s.A[L])),
        AI.el("p", null, label(R), ": ", claim("A", s.A[R], s.B[R]), " ", claim("B", s.B[R], s.A[R]))
      );
      const go = (c) => {
        s.node = c;
        s.questions += 1;
        s.msg = s.A[c] === s.B[c] ? AI.t("dbSame") : "";
        draw();
      };
      actions.append(
        AI.button(AI.t("dbLeft", { a: range(L)[0], b: range(L)[1] }), () => go(L), "btn-outline"),
        AI.button(AI.t("dbLeft", { a: range(R)[0], b: range(R)[1] }), () => go(R), "btn-outline"),
        AI.button(AI.t("dbCheck"), () => {
          s.done = true;
          if (k === s.liarNode) {
            const liar = s.honestIsA ? "B" : "A";
            s.msg = AI.t("dbVerdict", { l: s.truth[L], r: s.truth[R], sum: s.truth[k], liar, q: s.questions });
          } else s.msg = AI.t("dbWrongCheck");
          draw();
        })
      );
      if (!s.msg && s.A[k] !== s.B[k] && s.A[L] === s.B[L] && s.A[R] === s.B[R]) s.msg = AI.t("dbAgreeBoth");
    }
    if (k !== 1 && !s.done) actions.append(AI.button(AI.t("dbUp"), () => ((s.node = 1), (s.msg = ""), draw()), "btn-outline"));
    actions.append(AI.button(AI.t("dbNew"), newGame, "btn-outline"));
    msg.textContent = s.msg;
    msg.className = "ai-stat " + (s.done ? (s.msg === AI.t("dbWrongCheck") ? "ad-bad" : "ad-good") : "");
  }

  const root = AI.el("div", { class: "ad-layout" }, AI.el("div", null, AI.el("p", { class: "ad-subtitle", text: AI.t("dbNumbers") }), nums), here, claims, parts, msg, actions);
  newGame();
  root.test = { state: () => s, newGame };
  return root;
};
