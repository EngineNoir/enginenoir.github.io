/*
 * js/automata/content/home.js: the start page, and the introductions of the practice page and the
 * grammar lab. Block types: see js/automata/app.js. The chapters are in the other files here.
 */
window.AU = window.AU || {};
AU.PAGES = AU.PAGES || {};
AU.CHAPTERS = AU.CHAPTERS || [];

AU.PAGES.home = {
  title: { en: "Automata, grammars and Turing machines", nl: "Automaten, grammatica's en Turingmachines" },
  lead: {
    en: "How does a computer know that `1234AB` is a postcode, that `2+3*4` is 14, and that some questions can never be answered by any program? From grammars and automata to Turing machines, computability and complexity.",
    nl: "Hoe weet een computer dat `1234AB` een postcode is, dat `2+3*4` gelijk is aan 14, en dat sommige vragen door geen enkel programma beantwoord kunnen worden? Van grammatica's en automaten tot Turingmachines, berekenbaarheid en complexiteit.",
  },
  split: 4,
  blocks: [
    { h: { en: "What you will learn", nl: "Wat je leert" }, id: "learn" },
    {
      p: {
        en: "Every program that reads input has to answer two questions: *does this input have the right form?* and *what is its structure?* A form that checks a postcode, a browser that reads HTML and Python reading your code all do this. The theory behind it is one of the oldest and most beautiful parts of computer science, and it ends with a surprise: there are problems that **no** computer can ever solve.",
        nl: "Elk programma dat invoer leest, moet twee vragen beantwoorden: *heeft deze invoer de goede vorm?* en *wat is de opbouw ervan?* Een formulier dat een postcode controleert, een browser die HTML leest en Python dat jouw code leest doen dit allemaal. De theorie daarachter is een van de oudste en mooiste delen van de informatica, en ze eindigt met een verrassing: er zijn problemen die **geen enkele** computer ooit kan oplossen.",
      },
    },
    {
      list: {
        en: [
          "**Grammars** describe the form of a language with a few rules.",
          "**Automata** are small machines that check whether input fits; you can draw them as a graph.",
          "**Parsers** find the structure (a tree) and are the first step of every compiler.",
          "**Turing machines** are the model of *all* computation: what they cannot do, no computer can.",
          "**Complexity** tells you whether something that can be computed can also be computed *in time*.",
        ],
        nl: [
          "**Grammatica's** beschrijven de vorm van een taal met een paar regels.",
          "**Automaten** zijn kleine machines die controleren of invoer past; je kunt ze tekenen als een graaf.",
          "**Parsers** vinden de opbouw (een boom) en zijn de eerste stap van elke compiler.",
          "**Turingmachines** zijn het model van *alle* berekeningen: wat zij niet kunnen, kan geen enkele computer.",
          "**Complexiteit** vertelt je of iets wat berekend kan worden ook *op tijd* berekend kan worden.",
        ],
      },
    },
    {
      note: {
        en: "Read a chapter, try the widgets in it (they are the best way to understand the ideas), and then practise. The **practice** page makes new questions every time; the **grammar lab** lets you test any grammar you write.",
        nl: "Lees een hoofdstuk, probeer de widgets erin (daarmee begrijp je de ideeën het best) en ga dan oefenen. De pagina **Oefenen** maakt elke keer nieuwe vragen; in het **grammaticalab** kun je elke grammatica testen die je schrijft.",
      },
      kind: "tip",
      title: { en: "How to use this page", nl: "Zo gebruik je deze pagina" },
    },
    { h: { en: "Practice and lab", nl: "Oefenen en lab" }, id: "practice" },
    {
      list: {
        en: [
          "[Practice](#/practice): which strings fit a grammar, write a grammar yourself (like *postcode*), read an automaton, and match grammars with automata. New questions every time.",
          "[Grammar lab](#/lab): type a grammar, test strings, see where a string goes wrong, and let the grammar make examples.",
        ],
        nl: [
          "[Oefenen](#/practice): welke strings passen bij een grammatica, zelf een grammatica schrijven (zoals *postcode*), een automaat lezen, en grammatica's bij automaten zoeken. Elke keer nieuwe vragen.",
          "[Grammaticalab](#/lab): typ een grammatica, test strings, zie waar een string misgaat, en laat de grammatica voorbeelden maken.",
        ],
      },
    },
  ],
};

AU.PAGES.practice = {
  title: { en: "Practice", nl: "Oefenen" },
  lead: {
    en: "The questions are made up on the spot, so you can keep practising. Choose a kind of question, or take them mixed.",
    nl: "De vragen worden ter plekke bedacht, dus je kunt blijven oefenen. Kies een soort vraag, of neem ze gemengd.",
  },
  blocks: [
    {
      note: {
        en: [
          "**Valid strings**: tick every string the grammar accepts. **Write a grammar**: describe a format with rules; your grammar is tested on many strings, and if it is wrong you get a string that shows the difference. **Read an automaton**: follow the arrows. **Grammar ⇄ automaton**: chapter 3.",
          "Stuck on the notation? It is explained in [chapter 1](#/c/languages/rules).",
        ],
        nl: [
          "**Geldige strings**: vink elke string aan die de grammatica accepteert. **Schrijf een grammatica**: beschrijf een formaat met regels; je grammatica wordt getest op veel strings, en als hij niet klopt krijg je een string die het verschil laat zien. **Lees een automaat**: volg de pijlen. **Grammatica ⇄ automaat**: hoofdstuk 3.",
          "Vast op de notatie? Die wordt uitgelegd in [hoofdstuk 1](#/c/languages/rules).",
        ],
      },
      kind: "tip",
      title: { en: "The kinds of questions", nl: "De soorten vragen" },
    },
  ],
};

AU.PAGES.lab = {
  title: { en: "Grammar lab", nl: "Grammaticalab" },
  lead: {
    en: "Write any grammar and test strings with it. The first rule is the start symbol (you can choose another one). Everything runs in your browser.",
    nl: "Schrijf een grammatica en test er strings mee. De eerste regel is het startsymbool (je kunt een ander kiezen). Alles draait in je browser.",
  },
  blocks: [
    {
      table: {
        head: { en: ["Write", "Means", "Example"], nl: ["Schrijf", "Betekent", "Voorbeeld"] },
        rows: {
          en: [
            ["`name := …`", "a rule (also `::=`, `=`, `->`)", "`digit := [0-9]`"],
            ["`a b`", "a, then b", "`digit digit`"],
            ["`a | b`", "a or b", "`\"+\" | \"-\"`"],
            ["`\"…\"`", "exactly this text", "`\"06\"`"],
            ["`[a-z]`", "one character from a class", "`[a-zA-Z_]`"],
            ["`( … )`", "group", "`(\",\" digit)*`"],
            ["`x?` `x*` `x+`", "optional · zero or more · one or more", "`\"-\"? digit+`"],
            ["`x{4}` `x{2,3}`", "exactly 4 times · 2 or 3 times", "`digit{4}`"],
            ["`ε`", "the empty string", "`s := \"a\" s | ε`"],
            ["`# …`", "a comment", "`# Dutch postcodes`"],
          ],
          nl: [
            ["`naam := …`", "een regel (ook `::=`, `=`, `->`)", "`cijfer := [0-9]`"],
            ["`a b`", "a, dan b", "`cijfer cijfer`"],
            ["`a | b`", "a of b", "`\"+\" | \"-\"`"],
            ["`\"…\"`", "precies deze tekst", "`\"06\"`"],
            ["`[a-z]`", "één teken uit een klasse", "`[a-zA-Z_]`"],
            ["`( … )`", "groeperen", "`(\",\" cijfer)*`"],
            ["`x?` `x*` `x+`", "optioneel · nul of meer · één of meer", "`\"-\"? cijfer+`"],
            ["`x{4}` `x{2,3}`", "precies 4 keer · 2 of 3 keer", "`cijfer{4}`"],
            ["`ε`", "de lege string", "`s := \"a\" s | ε`"],
            ["`# …`", "commentaar", "`# Nederlandse postcodes`"],
          ],
        },
      },
    },
  ],
};
