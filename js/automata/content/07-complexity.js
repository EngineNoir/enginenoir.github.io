/*
 * js/automata/content/07-complexity.js: chapter 7, complexity: big O, P and NP.
 */
AU.CHAPTERS.push({
  id: "complexity",
  title: { en: "Complexity", nl: "Complexiteit" },
  summary: { en: "Possible is not the same as fast: big-O notation, the speed of automata and parsers, P and NP.", nl: "Mogelijk is niet hetzelfde als snel: de O-notatie, de snelheid van automaten en parsers, P en NP." },
  lead: {
    en: "Chapter 6 was about what can be computed *at all*. In practice the question is often: can it be computed **before the universe ends**? That is **complexity**.",
    nl: "Hoofdstuk 6 ging over wat *überhaupt* berekend kan worden. In de praktijk is de vraag vaak: kan het berekend worden **voordat het heelal ophoudt**? Dat is **complexiteit**.",
  },
  blocks: [
    { h: { en: "Counting steps: big-O notation", nl: "Stappen tellen: de O-notatie" }, id: "bigo" },
    {
      p: {
        en: "We measure an algorithm by the number of steps it needs, as a function of the size *n* of the input (for example the length of a string). We only care about how fast that number **grows** when *n* gets large, so we ignore constant factors and smaller terms: 3*n*² + 5*n* + 7 steps is **O(n²)**, \"order n squared\". If you double the input, an O(n) algorithm takes twice as long, an O(n²) one four times as long, and an O(2ⁿ) one ... squares its running time.",
        nl: "We meten een algoritme met het aantal stappen dat het nodig heeft, als functie van de grootte *n* van de invoer (bijvoorbeeld de lengte van een string). We letten alleen op hoe snel dat aantal **groeit** als *n* groot wordt, dus constante factoren en kleinere termen negeren we: 3*n*² + 5*n* + 7 stappen is **O(n²)**, \"orde n kwadraat\". Verdubbel je de invoer, dan duurt een O(n)-algoritme twee keer zo lang, een O(n²)-algoritme vier keer zo lang, en een O(2ⁿ)-algoritme ... kwadrateert zijn looptijd.",
      },
    },
    { widget: "growth", title: { en: "Slide n and watch the bottom rows explode", nl: "Schuif met n en zie de onderste rijen ontploffen" } },
    { h: { en: "How fast are automata and parsers?", nl: "Hoe snel zijn automaten en parsers?" }, id: "machines" },
    {
      table: {
        head: { en: ["Task", "Steps for input length n"], nl: ["Taak", "Stappen bij invoerlengte n"] },
        rows: {
          en: [
            ["a DFA checks a string", "O(n), with a fixed amount of memory"],
            ["an NFA with k states, simulated with sets of states", "O(n · k²)"],
            ["parse with any context-free grammar (CYK, Earley)", "O(n³)"],
            ["parse a programming language (LL, LR)", "O(n)"],
            ["a regex with backreferences, in the worst case", "can be exponential"],
          ],
          nl: [
            ["een DFA controleert een string", "O(n), met een vaste hoeveelheid geheugen"],
            ["een NFA met k toestanden, nagedaan met verzamelingen toestanden", "O(n · k²)"],
            ["ontleden met een willekeurige contextvrije grammatica (CYK, Earley)", "O(n³)"],
            ["een programmeertaal ontleden (LL, LR)", "O(n)"],
            ["een regex met terugverwijzingen, in het slechtste geval", "kan exponentieel zijn"],
          ],
        },
      },
    },
    {
      note: {
        en: "This matters in real life. On 2 July 2019 a large part of the web went down for about half an hour because a single regular expression at Cloudflare needed exponentially many backtracking steps on some input [@cloudflare2019]. A real automaton (DFA) would have needed only *n* steps.",
        nl: "Dit doet ertoe in het echt. Op 2 juli 2019 lag een groot deel van het web ongeveer een half uur plat omdat één reguliere expressie bij Cloudflare op sommige invoer exponentieel veel terugzoekstappen nodig had [@cloudflare2019]. Een echte automaat (DFA) had maar *n* stappen nodig gehad.",
      },
      kind: "careful",
    },
    { h: { en: "P and NP", nl: "P en NP" }, id: "pnp" },
    {
      p: {
        en: "Problems with an algorithm of O(n), O(n²), O(n³) or any other power of *n* are called **polynomial**; together they form the class **P**. Roughly: the problems a computer can solve in reasonable time.",
        nl: "Problemen met een algoritme van O(n), O(n²), O(n³) of een andere macht van *n* heten **polynomiaal**; samen vormen ze de klasse **P**. Ruwweg: de problemen die een computer in redelijke tijd kan oplossen.",
      },
    },
    {
      p: {
        en: "**NP** is the class of problems where a proposed solution can be **checked** in polynomial time, even if *finding* one may be hard. A filled-in sudoku is easy to check; a school timetable without clashes is easy to check; a route through all cities of at most 1000 km is easy to check. Finding them seems to require trying an enormous number of possibilities.",
        nl: "**NP** is de klasse problemen waarbij een voorgestelde oplossing in polynomiale tijd **gecontroleerd** kan worden, ook als het *vinden* ervan moeilijk is. Een ingevulde sudoku is makkelijk te controleren; een schoolrooster zonder botsingen is makkelijk te controleren; een route langs alle steden van hoogstens 1000 km is makkelijk te controleren. Ze vinden lijkt te vragen om een enorm aantal mogelijkheden te proberen.",
      },
    },
    {
      list: {
        en: [
          "Every problem in P is also in NP: if you can solve it fast, you can check it fast.",
          "Some problems in NP are **NP-complete**: the hardest of all. If any one of them can be solved in polynomial time, then *every* NP problem can. Stephen Cook (1971) and Leonid Levin showed this for SAT (can a logic formula be made true?); Richard Karp (1972) added 21 more, and today thousands are known, from generalized sudoku to timetabling and the travelling salesman problem [@cook1971; @karp1972].",
          "Is **P = NP**? Nobody knows. Most computer scientists think not. It is one of the seven Millennium Prize Problems of the Clay Mathematics Institute: a correct answer is worth one million dollars [@claypnp].",
        ],
        nl: [
          "Elk probleem in P zit ook in NP: als je het snel kunt oplossen, kun je het ook snel controleren.",
          "Sommige problemen in NP zijn **NP-volledig**: de moeilijkste van allemaal. Als één ervan in polynomiale tijd opgelost kan worden, dan kan *elk* NP-probleem dat. Stephen Cook (1971) en Leonid Levin lieten dit zien voor SAT (kan een logische formule waar gemaakt worden?); Richard Karp (1972) voegde er 21 aan toe, en nu zijn er duizenden bekend, van gegeneraliseerde sudoku tot roosters maken en het handelsreizigersprobleem [@cook1971; @karp1972].",
          "Is **P = NP**? Niemand weet het. De meeste informatici denken van niet. Het is een van de zeven Millennium Prize-problemen van het Clay Mathematics Institute: een correct antwoord is een miljoen dollar waard [@claypnp].",
        ],
      },
    },
    { h: { en: "The whole picture", nl: "Het hele plaatje" }, id: "picture" },
    {
      p: {
        en: "Put the chapters together and you get one map. Regular languages are checked by finite automata in O(n). Context-free languages by pushdown automata, in at most O(n³). Everything decidable by Turing machines that always stop, but possibly only in exponential time or worse. And beyond that, problems like the halting problem that no amount of time will ever solve.",
        nl: "Zet de hoofdstukken bij elkaar en je krijgt één kaart. Reguliere talen worden door eindige automaten gecontroleerd in O(n). Contextvrije talen door stapelautomaten, in hoogstens O(n³). Alles wat beslisbaar is door Turingmachines die altijd stoppen, maar misschien pas in exponentiële tijd of erger. En daarachter problemen zoals het stopprobleem, die met geen enkele hoeveelheid tijd ooit op te lossen zijn.",
      },
    },
    {
      note: {
        en: "This page itself follows the map. It checks grammars with Earley's algorithm, which is O(n³) in the worst case, so strings are limited to 120 characters and every check has a budget of steps. And because grammar equivalence is undecidable, it compares your grammar with the answer by testing hundreds of strings instead of proving it. Now go and [practise](#/practice)!",
        nl: "Deze pagina volgt zelf de kaart. Hij controleert grammatica's met het algoritme van Earley, dat in het slechtste geval O(n³) is, dus strings zijn beperkt tot 120 tekens en elke controle heeft een budget aan stappen. En omdat gelijkwaardigheid van grammatica's onbeslisbaar is, vergelijkt hij jouw grammatica met het antwoord door honderden strings te testen in plaats van het te bewijzen. Ga nu [oefenen](#/practice)!",
      },
      kind: "tip",
    },
  ],
});
