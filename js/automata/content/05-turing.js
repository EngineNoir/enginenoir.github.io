/*
 * js/automata/content/05-turing.js: chapter 5, Turing machines.
 */
AU.CHAPTERS.push({
  id: "turing",
  title: { en: "Turing machines", nl: "Turingmachines" },
  summary: { en: "A tape, a head and a table of rules: the model of every computer. Universal machines.", nl: "Een tape, een kop en een tabel met regels: het model van elke computer. Universele machines." },
  lead: {
    en: "In 1936, before electronic computers existed, Alan Turing asked: what can a person compute with pencil and paper, following fixed rules [@turing1936]? His answer, the **Turing machine**, is still the definition of what *computing* means.",
    nl: "In 1936, voordat er elektronische computers bestonden, vroeg Alan Turing zich af: wat kan een mens uitrekenen met potlood en papier, volgens vaste regels [@turing1936]? Zijn antwoord, de **Turingmachine**, is nog steeds de definitie van wat *berekenen* betekent.",
  },
  blocks: [
    { h: { en: "The parts", nl: "De onderdelen" }, id: "parts" },
    {
      list: {
        en: [
          "A **tape**: an endless row of cells, each holding one symbol. Empty cells hold the *blank* (drawn empty here, `_` in the rule table). The input is written on the tape at the start.",
          "A **head** that is always above one cell. It can **read** the symbol there, **write** a new one, and move one cell **left** or **right**.",
          "A **state**, just like in a finite automaton: the machine's \"state of mind\". There are finitely many.",
          "A **rule table**: for each state and each symbol read, *what to write*, *which way to move* and *which state comes next*. When there is no rule, the machine **stops** (halts).",
        ],
        nl: [
          "Een **tape** (band): een eindeloze rij vakjes, met in elk vakje één symbool. Lege vakjes bevatten de *blanco* (hier leeg getekend, `_` in de regeltabel). De invoer staat aan het begin op de tape.",
          "Een **kop** die altijd boven één vakje staat. Hij kan het symbool daar **lezen**, een nieuw symbool **schrijven**, en één vakje naar **links** of **rechts** gaan.",
          "Een **toestand**, net als bij een eindige automaat: de \"gemoedstoestand\" van de machine. Er zijn er eindig veel.",
          "Een **regeltabel**: voor elke toestand en elk gelezen symbool *wat er geschreven wordt*, *welke kant de kop op gaat* en *welke toestand de volgende is*. Is er geen regel, dan **stopt** de machine.",
        ],
      },
    },
    {
      p: {
        en: "The difference with a finite automaton is small but enormous: the machine can **write**, and it can **go back**. The tape is memory without a limit.",
        nl: "Het verschil met een eindige automaat is klein maar enorm: de machine kan **schrijven**, en hij kan **teruggaan**. De tape is geheugen zonder grens.",
      },
    },
    { h: { en: "An example step by step: binary +1", nl: "Een voorbeeld stap voor stap: binair +1" }, id: "example" },
    {
      p: {
        en: "To add 1 to `1011` (11), the machine walks to the right end of the number, then goes back adding 1 with a carry, like you do on paper:",
        nl: "Om 1 op te tellen bij `1011` (11) loopt de machine naar het rechtereinde van het getal, en gaat dan terug terwijl hij 1 optelt met onthouden, zoals je op papier doet:",
      },
    },
    {
      lines: {
        en: [
          "state  tape (head at [ ])   rule used",
          "right  [1]011               read 1: write 1, move right, stay in right",
          "right  1[0]11               read 0: write 0, move right",
          "right  10[1]1               read 1: move right",
          "right  101[1]               read 1: move right",
          "right  1011[_]              blank: the end! move left, go to carry",
          "carry  101[1]               1 + 1 = 10: write 0, move left, keep carrying",
          "carry  10[1]0               1 + 1 = 10: write 0, move left",
          "carry  1[0]00               0 + 1 = 1: write 1, go to halt",
          "halt   1[1]00               no rules: stop. 1100 = 12",
        ],
        nl: [
          "toestand  tape (kop bij [ ])   gebruikte regel",
          "right     [1]011               lees 1: schrijf 1, naar rechts, blijf in right",
          "right     1[0]11               lees 0: schrijf 0, naar rechts",
          "right     10[1]1               lees 1: naar rechts",
          "right     101[1]               lees 1: naar rechts",
          "right     1011[_]              blanco: het einde! naar links, ga naar carry",
          "carry     101[1]               1 + 1 = 10: schrijf 0, naar links, blijf onthouden",
          "carry     10[1]0               1 + 1 = 10: schrijf 0, naar links",
          "carry     1[0]00               0 + 1 = 1: schrijf 1, ga naar halt",
          "halt      1[1]00               geen regels: stop. 1100 = 12",
        ],
      },
    },
    { widget: "turing", program: "increment" },
    {
      note: {
        en: "Choose *aⁿbⁿ checker* in the widget: the machine that does what no finite automaton can (chapter 2). It needs no counter: it crosses off one `a` and one `b` at a time, using the tape as memory.",
        nl: "Kies *aⁿbⁿ-controle* in de widget: de machine die doet wat geen eindige automaat kan (hoofdstuk 2). Hij heeft geen teller nodig: hij streept steeds één `a` en één `b` af en gebruikt de tape als geheugen.",
      },
      kind: "tip",
    },
    { h: { en: "As powerful as any computer", nl: "Zo krachtig als elke computer" }, id: "power" },
    {
      p: {
        en: "It looks primitive, but a Turing machine can compute everything your laptop can: add, multiply, sort, run a chess program, run Python. It may need a gigantic table and billions of steps, but speed is not the point; *what is possible* is. Making the machine fancier does not help either: more tapes, more heads, a two-dimensional tape or a nondeterministic machine can all be simulated by an ordinary one [@sipser2012]. They are sometimes faster, never more powerful.",
        nl: "Het ziet er primitief uit, maar een Turingmachine kan alles uitrekenen wat jouw laptop kan: optellen, vermenigvuldigen, sorteren, een schaakprogramma draaien, Python draaien. Misschien is er een gigantische tabel en zijn er miljarden stappen nodig, maar snelheid is niet het punt; *wat mogelijk is* wel. De machine ingewikkelder maken helpt ook niet: meer tapes, meer koppen, een tweedimensionale tape of een niet-deterministische machine kunnen allemaal door een gewone worden nagedaan [@sipser2012]. Ze zijn soms sneller, nooit krachtiger.",
      },
    },
    {
      note: {
        en: "A real computer has finite memory, so strictly speaking it is a (huge) finite automaton. But its memory is so large that the Turing machine, with unlimited tape, is by far the better model.",
        nl: "Een echte computer heeft eindig geheugen, dus strikt genomen is het een (enorme) eindige automaat. Maar het geheugen is zo groot dat de Turingmachine, met een onbeperkte tape, verreweg het betere model is.",
      },
      kind: "deeper",
    },
    { h: { en: "The universal machine", nl: "De universele machine" }, id: "universal" },
    {
      p: {
        en: "Turing's most important idea: the rule table of a machine can itself be written on a tape, as symbols. Then you can build **one** machine, the **universal Turing machine**, that reads the description of *any* other machine plus its input, and does what that machine would do [@turing1936]. That is the idea behind every computer today: one machine, and the program is just data in memory. Your laptop does not need different hardware for a game and a spreadsheet.",
        nl: "Turings belangrijkste idee: de regeltabel van een machine kan zelf op een tape geschreven worden, als symbolen. Dan kun je **één** machine bouwen, de **universele Turingmachine**, die de beschrijving van *elke* andere machine plus de invoer leest, en doet wat die machine zou doen [@turing1936]. Dat is het idee achter elke computer van nu: één machine, en het programma is gewoon data in het geheugen. Je laptop heeft geen andere hardware nodig voor een spel en een spreadsheet.",
      },
    },
  ],
});
