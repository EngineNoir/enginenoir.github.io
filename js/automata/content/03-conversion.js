/*
 * js/automata/content/03-conversion.js: chapter 3, converting right-linear grammars to automata and back.
 */
(function () {
  const g = 'S := "a" S | "b" A\nA := "a" A | "b" | ε';
  const m = AU.FA.fromGrammar(AU.Grammar.parse(g));

  AU.CHAPTERS.push({
    id: "conversion",
    title: { en: "Grammars ⇄ automata", nl: "Grammatica's ⇄ automaten" },
    summary: { en: "Right-linear grammars; turning a grammar into an automaton and an automaton into a grammar.", nl: "Rechtslineaire grammatica's; een grammatica omzetten in een automaat en een automaat in een grammatica." },
    lead: {
      en: "Grammars *describe* a language, automata *check* it. For regular languages you can go from one to the other with a few simple rules, in both directions.",
      nl: "Grammatica's *beschrijven* een taal, automaten *controleren* hem. Voor reguliere talen kun je met een paar eenvoudige regels van het ene naar het andere, in beide richtingen.",
    },
    blocks: [
      { h: { en: "Right-linear grammars", nl: "Rechtslineaire grammatica's" }, id: "linear" },
      {
        p: {
          en: "A grammar is **right-linear** when every alternative has one of three forms:",
          nl: "Een grammatica is **rechtslineair** als elk alternatief een van deze drie vormen heeft:",
        },
      },
      {
        table: {
          head: { en: ["Alternative", "Read it as", "In the automaton"], nl: ["Alternatief", "Lees het als", "In de automaat"] },
          rows: {
            en: [
              ["`A := \"a\" B`", "read `a`, then continue as B", "an arrow A –a→ B"],
              ["`A := \"a\"`", "read `a`, and then stop", "an arrow A –a→ F to an extra final state F"],
              ["`A := ε`", "you may stop here", "A is a final state (double circle)"],
            ],
            nl: [
              ["`A := \"a\" B`", "lees `a`, ga dan verder als B", "een pijl A –a→ B"],
              ["`A := \"a\"`", "lees `a`, en stop dan", "een pijl A –a→ F naar een extra eindtoestand F"],
              ["`A := ε`", "je mag hier stoppen", "A is een eindtoestand (dubbele cirkel)"],
            ],
          },
        },
      },
      {
        p: {
          en: "The name always stands at the right end (hence *right*-linear), and there is at most one. Reading such a grammar is like walking through an automaton: the name tells you where you are, the character tells you what you read on the way.",
          nl: "De naam staat altijd helemaal rechts (vandaar *rechts*lineair), en er is er hoogstens één. Zo'n grammatica lezen is als door een automaat lopen: de naam vertelt waar je bent, het teken vertelt wat je onderweg leest.",
        },
      },
      { h: { en: "From grammar to automaton", nl: "Van grammatica naar automaat" }, id: "g2a" },
      {
        list: {
          ordered: true,
          en: [
            "Every name becomes a **state** [@hopcroft2006]. The start symbol becomes the **start state**.",
            "Every alternative `A := \"a\" B` becomes an **arrow** from A to B with label `a`.",
            "Every alternative `A := \"a\"` becomes an arrow with label `a` from A to one extra **final state** F (add F only if you need it).",
            "Every name with an alternative `ε` becomes a **final state**.",
          ],
          nl: [
            "Elke naam wordt een **toestand** [@hopcroft2006]. Het startsymbool wordt de **begintoestand**.",
            "Elk alternatief `A := \"a\" B` wordt een **pijl** van A naar B met label `a`.",
            "Elk alternatief `A := \"a\"` wordt een pijl met label `a` van A naar één extra **eindtoestand** F (voeg F alleen toe als je hem nodig hebt).",
            "Elke naam met een alternatief `ε` wordt een **eindtoestand**.",
          ],
        },
      },
      { grammar: g },
      { automaton: m, caption: { en: "S –a→ S and S –b→ A from the first rule; A –a→ A, A –b→ F and A final from the second. The language: strings of `a` and `b` with one or two `b`s, where a second `b` must be the last character.", nl: "S –a→ S en S –b→ A uit de eerste regel; A –a→ A, A –b→ F en A eindtoestand uit de tweede. De taal: strings van `a` en `b` met één of twee `b`'s, waarbij een tweede `b` het laatste teken moet zijn." } },
      { h: { en: "From automaton to grammar", nl: "Van automaat naar grammatica" }, id: "a2g" },
      {
        p: {
          en: "The other way round uses the same table backwards: every state becomes a name, every arrow A –a→ B becomes an alternative `\"a\" B` in the rule of A, and every final state gets the alternative `ε`. A **dead state** (a state from which you can never reach a final state) can be left out, together with the arrows to it: a string that goes there is rejected anyway.",
          nl: "Andersom gebruik je dezelfde tabel achterstevoren: elke toestand wordt een naam, elke pijl A –a→ B wordt een alternatief `\"a\" B` in de regel van A, en elke eindtoestand krijgt het alternatief `ε`. Een **dode toestand** (een toestand vanwaar je nooit meer in een eindtoestand komt) kun je weglaten, samen met de pijlen ernaartoe: een string die daar terechtkomt, wordt toch afgewezen.",
        },
      },
      { widget: "convert" },
      {
        note: {
          en: "Notice that the conversion goes step by step, without any creativity. That is exactly why a computer can do it, and tools do: a *lexer generator* (like lex or flex) takes patterns and builds the automaton for you, and regex engines turn a pattern into an NFA (Thompson's construction, 1968) [@flex; @thompson1968].",
          nl: "Merk op dat de omzetting stap voor stap gaat, zonder creativiteit. Daarom kan een computer het, en gereedschap doet het ook: een *lexergenerator* (zoals lex of flex) neemt patronen en bouwt de automaat voor je, en regex-engines maken van een patroon een NFA (de constructie van Thompson, 1968) [@flex; @thompson1968].",
        },
        kind: "deeper",
      },
      { h: { en: "Other regular grammars", nl: "Andere reguliere grammatica's" }, id: "other" },
      {
        p: {
          en: "The postcode grammar of chapter 1 is not right-linear (`postcode := number number …` has several names in a row), yet a postcode is clearly regular. You can always rewrite such a grammar. A class like `[0-9]` simply becomes ten arrows, which a picture shows as one arrow labelled `0-9`. And repetition becomes a loop: `S := \"a\"* \"b\"` is the same as `S := \"a\" S | \"b\"`.",
          nl: "De postcodegrammatica uit hoofdstuk 1 is niet rechtslineair (`postcode := cijfer cijfer …` heeft meerdere namen achter elkaar), maar een postcode is duidelijk regulier. Zo'n grammatica kun je altijd herschrijven. Een klasse zoals `[0-9]` wordt gewoon tien pijlen, die je in een plaatje tekent als één pijl met label `0-9`. En herhaling wordt een lus: `S := \"a\"* \"b\"` is hetzelfde als `S := \"a\" S | \"b\"`.",
        },
      },
      {
        grammar: {
          en: 'P1 := [0-9] P2\nP2 := [0-9] P3\nP3 := [0-9] P4\nP4 := [0-9] L1\nL1 := [a-zA-Z] L2\nL2 := [a-zA-Z]',
          nl: 'P1 := [0-9] P2\nP2 := [0-9] P3\nP3 := [0-9] P4\nP4 := [0-9] L1\nL1 := [a-zA-Z] L2\nL2 := [a-zA-Z]',
        },
        caption: { en: "The postcode, right-linear: a chain of seven states (with the extra final state).", nl: "De postcode, rechtslineair: een ketting van zeven toestanden (met de extra eindtoestand)." },
      },
      {
        note: {
          en: "Careful: a grammar that is *not* right-linear may describe a language that is not regular at all. `s := \"a\" s \"b\" | ε` has a name in the middle, and its language aⁿbⁿ needs counting (chapter 2). No automaton exists for it, so this conversion is impossible.",
          nl: "Let op: een grammatica die *niet* rechtslineair is, kan een taal beschrijven die helemaal niet regulier is. `s := \"a\" s \"b\" | ε` heeft een naam in het midden, en zijn taal aⁿbⁿ vraagt om tellen (hoofdstuk 2). Er bestaat geen automaat voor, dus deze omzetting is onmogelijk.",
        },
        kind: "careful",
      },
    ],
  });
})();
