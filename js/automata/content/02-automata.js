/*
 * js/automata/content/02-automata.js: chapter 2, finite automata (DFA, NFA) and their limits.
 */
(function () {
  const M = (id) => AU.BANK.machines.find((x) => x.id === id).m;
  const E = (from, sym, to) => ({ from, sym, to });
  const nfaEndsAb = { states: ["q0", "q1", "q2"], start: "q0", finals: ["q2"], edges: [E("q0", "a", "q0"), E("q0", "b", "q0"), E("q0", "a", "q1"), E("q1", "b", "q2")] };

  AU.CHAPTERS.push({
    id: "automata",
    title: { en: "Finite automata", nl: "Eindige automaten" },
    summary: { en: "Machines with a fixed number of states; reading automaton graphs; DFA and NFA; what they cannot do.", nl: "Machines met een vast aantal toestanden; automaatgrafen lezen; DFA en NFA; wat ze niet kunnen." },
    lead: {
      en: "A **finite automaton** reads its input one character at a time and only remembers which **state** it is in. That is very little memory, and yet it is enough for a lot of real work.",
      nl: "Een **eindige automaat** leest zijn invoer teken voor teken en onthoudt alleen in welke **toestand** hij is. Dat is heel weinig geheugen, en toch is het genoeg voor veel echt werk.",
    },
    blocks: [
      { h: { en: "Machines with states", nl: "Machines met toestanden" }, id: "states" },
      {
        p: {
          en: "Think of a turnstile: it is *locked* or *open*. A coin moves it from locked to open; pushing through moves it back. It does not remember how many coins came before, only its state. Traffic lights, vending machines, the buttons of a microwave and the part of a compiler that cuts code into words (the *lexer*) all work like this.",
          nl: "Denk aan een tourniquet: die is *op slot* of *open*. Een munt brengt hem van op slot naar open; erdoor lopen brengt hem terug. Hij onthoudt niet hoeveel munten er eerder kwamen, alleen zijn toestand. Verkeerslichten, automaten met snoep, de knoppen van een magnetron en het deel van een compiler dat code in woorden knipt (de *lexer*) werken allemaal zo.",
        },
      },
      { h: { en: "Reading an automaton graph", nl: "Een automaatgraaf lezen" }, id: "graph" },
      {
        p: {
          en: "An automaton is drawn as a **graph**: circles with arrows between them. This one reads strings of `a` and `b`:",
          nl: "Een automaat teken je als een **graaf**: cirkels met pijlen ertussen. Deze leest strings van `a` en `b`:",
        },
      },
      { automaton: M("ends-ab"), caption: { en: "Which strings end in q2? Follow the arrows for `aab`: q0 –a→ q1 –a→ q1 –b→ q2.", nl: "Welke strings eindigen in q2? Volg de pijlen voor `aab`: q0 –a→ q1 –a→ q1 –b→ q2." } },
      {
        list: {
          en: [
            "A **circle** is a state. Its name (q0, q1 …) is only a label.",
            "The **arrow from nowhere** points at the **start state** (here q0).",
            "A **double circle** is a **final state** (accepting state). There can be several, or none.",
            "An **arrow with a label** is a **transition**: in state q0, reading `a`, go to q1. A label `a,b` means: for `a` and for `b`. An arrow back to the same state is a loop.",
          ],
          nl: [
            "Een **cirkel** is een toestand. De naam (q0, q1 …) is alleen een label.",
            "De **pijl uit het niets** wijst naar de **begintoestand** (hier q0).",
            "Een **dubbele cirkel** is een **eindtoestand** (accepterende toestand). Er kunnen er meer zijn, of geen.",
            "Een **pijl met een label** is een **overgang**: in toestand q0, bij het lezen van `a`, ga naar q1. Een label `a,b` betekent: voor `a` en voor `b`. Een pijl terug naar dezelfde toestand is een lus.",
          ],
        },
      },
      { h: { en: "Running an automaton", nl: "Een automaat laten lopen" }, id: "run" },
      {
        list: {
          ordered: true,
          en: [
            "Start in the start state.",
            "Read the next character and follow the arrow with that label.",
            "Repeat until the input is finished. If you are now in a final state, the string is **accepted**; otherwise it is **rejected**.",
            "If there is no arrow for a character, the automaton is **stuck** and the string is rejected.",
          ],
          nl: [
            "Begin in de begintoestand.",
            "Lees het volgende teken en volg de pijl met dat label.",
            "Herhaal tot de invoer op is. Sta je nu in een eindtoestand, dan wordt de string **geaccepteerd**; anders wordt hij **afgewezen**.",
            "Is er geen pijl voor een teken, dan loopt de automaat **vast** en wordt de string afgewezen.",
          ],
        },
      },
      {
        widget: "fa",
        machines: [
          { label: { en: "Ends with ab (DFA)", nl: "Eindigt op ab (DFA)" }, m: M("ends-ab"), input: "abaab" },
          { label: { en: "Binary, divisible by 3 (DFA)", nl: "Binair, deelbaar door 3 (DFA)" }, m: M("div3"), input: "1001" },
          { label: { en: "Ends with ab (NFA)", nl: "Eindigt op ab (NFA)" }, m: nfaEndsAb, input: "abaab" },
        ],
      },
      {
        note: {
          en: "The *divisible by 3* automaton is a small miracle: it never knows the number, only the **remainder** after dividing by 3. Reading a bit doubles the number and adds the bit, so the new remainder is (2 × remainder + bit) mod 3. Three states are enough for numbers of any length.",
          nl: "De automaat *deelbaar door 3* is een klein wonder: hij kent het getal nooit, alleen de **rest** na deling door 3. Een bit lezen verdubbelt het getal en telt het bit erbij op, dus de nieuwe rest is (2 × rest + bit) mod 3. Drie toestanden zijn genoeg voor getallen van elke lengte.",
        },
        kind: "deeper",
      },
      { h: { en: "DFA: deterministic", nl: "DFA: deterministisch" }, id: "dfa" },
      {
        p: {
          en: "In a **DFA** (deterministic finite automaton) every state has **at most one** arrow for each character, so there is never a choice. Formally a DFA is five things: a finite set of states *Q*, an alphabet *Σ*, a transition function *δ* (\"in state q, reading a, go to δ(q, a)\"), a start state *q₀* and a set of final states *F* [@sipser2012]. A DFA reads a string of length *n* in exactly *n* steps, with a fixed amount of memory: as fast as anything can be.",
          nl: "In een **DFA** (deterministische eindige automaat) heeft elke toestand **hoogstens één** pijl per teken, dus er is nooit een keuze. Formeel bestaat een DFA uit vijf dingen: een eindige verzameling toestanden *Q*, een alfabet *Σ*, een overgangsfunctie *δ* (\"in toestand q, bij het lezen van a, ga naar δ(q, a)\"), een begintoestand *q₀* en een verzameling eindtoestanden *F* [@sipser2012]. Een DFA leest een string met lengte *n* in precies *n* stappen, met een vaste hoeveelheid geheugen: sneller kan niet.",
        },
      },
      { h: { en: "NFA: several ways at once", nl: "NFA: meerdere wegen tegelijk" }, id: "nfa" },
      {
        p: {
          en: "In an **NFA** (nondeterministic finite automaton) a state may have *several* arrows for the same character, or none. The NFA accepts a string if **at least one** way of following the arrows ends in a final state [@rabin1959]. You can picture it as an automaton that \"guesses\" right, or that is in several states at the same time. Choose *Ends with ab (NFA)* in the widget above: in q0, an `a` can stay in q0 *or* go to q1.",
          nl: "In een **NFA** (niet-deterministische eindige automaat) mag een toestand *meerdere* pijlen hebben voor hetzelfde teken, of geen. De NFA accepteert een string als **minstens één** manier om de pijlen te volgen in een eindtoestand eindigt [@rabin1959]. Je kunt het zien als een automaat die \"goed gokt\", of die in meerdere toestanden tegelijk is. Kies *Eindigt op ab (NFA)* in de widget hierboven: in q0 kan een `a` in q0 blijven *of* naar q1 gaan.",
        },
      },
      { automaton: nfaEndsAb, caption: { en: "An NFA for \"ends with ab\": simpler to design than the DFA, because it can guess where the last `ab` starts.", nl: "Een NFA voor \"eindigt op ab\": makkelijker te ontwerpen dan de DFA, omdat hij kan gokken waar de laatste `ab` begint." } },
      {
        note: {
          en: "An NFA is **not** more powerful than a DFA. With the **subset construction** you can turn every NFA into a DFA: each DFA state is a *set* of NFA states (exactly what the widget shows, like {q0, q1}) [@rabin1959]. The price: an NFA with *k* states can need up to 2ᵏ DFA states.",
          nl: "Een NFA is **niet** krachtiger dan een DFA. Met de **deelverzamelingsconstructie** maak je van elke NFA een DFA: elke DFA-toestand is een *verzameling* NFA-toestanden (precies wat de widget laat zien, zoals {q0, q1}) [@rabin1959]. De prijs: een NFA met *k* toestanden kan tot 2ᵏ DFA-toestanden nodig hebben.",
        },
      },
      { h: { en: "Regular expressions", nl: "Reguliere expressies" }, id: "regex" },
      {
        p: {
          en: "You may know **regular expressions** (regex) from programming: `[0-9]{4}[A-Z]{2}` for a postcode. Kleene's theorem (1956) says that regular expressions, DFAs, NFAs and right-linear grammars (chapter 3) describe exactly the same languages: the **regular languages** [@kleene1951]. A regex engine usually turns your pattern into an automaton and runs it on the text.",
          nl: "Misschien ken je **reguliere expressies** (regex) uit het programmeren: `[0-9]{4}[A-Z]{2}` voor een postcode. De stelling van Kleene (1956) zegt dat reguliere expressies, DFA's, NFA's en rechtslineaire grammatica's (hoofdstuk 3) precies dezelfde talen beschrijven: de **reguliere talen** [@kleene1951]. Een regex-engine maakt van je patroon meestal een automaat en laat die over de tekst lopen.",
        },
      },
      {
        note: {
          en: "The \"regex\" of Python, JavaScript and Java can do more than the theory allows, for example with *backreferences* like `(a+)b\\1`. Those patterns are no longer regular, and checking them can become extremely slow [@cox2007].",
          nl: "De \"regex\" van Python, JavaScript en Java kan meer dan de theorie toestaat, bijvoorbeeld met *terugverwijzingen* zoals `(a+)b\\1`. Die patronen zijn niet meer regulier, en het controleren ervan kan extreem traag worden [@cox2007].",
        },
        kind: "careful",
      },
      { h: { en: "What a finite automaton cannot do", nl: "Wat een eindige automaat niet kan" }, id: "limits" },
      {
        p: {
          en: "Can an automaton check `aⁿbⁿ`: some `a`s followed by *exactly as many* `b`s (`ab`, `aabb`, `aaabbb` …)? No. Suppose it has *k* states. While it reads `a`, `aa`, `aaa`, … up to *k + 1* `a`s, it visits *k + 1* states, so (pigeonhole principle) it must be in the **same state** after, say, `aⁱ` and `aʲ` with *i ≠ j*. From that state, reading `bⁱ` gives the same answer in both cases. But `aⁱbⁱ` is in the language and `aʲbⁱ` is not. So no finite automaton can do it.",
          nl: "Kan een automaat `aⁿbⁿ` controleren: een aantal `a`'s gevolgd door *precies even veel* `b`'s (`ab`, `aabb`, `aaabbb` …)? Nee. Stel dat hij *k* toestanden heeft. Terwijl hij `a`, `aa`, `aaa`, … tot *k + 1* `a`'s leest, bezoekt hij *k + 1* toestanden, dus (ladenprincipe) is hij na bijvoorbeeld `aⁱ` en `aʲ` met *i ≠ j* in **dezelfde toestand**. Vanuit die toestand geeft het lezen van `bⁱ` in beide gevallen hetzelfde antwoord. Maar `aⁱbⁱ` hoort bij de taal en `aʲbⁱ` niet. Dus geen enkele eindige automaat kan het.",
        },
      },
      {
        p: {
          en: "The same argument shows that balanced brackets are not regular: a finite automaton cannot count without limit. This idea is made precise in the **pumping lemma** [@sipser2012]. To count, you need memory that can grow: a **stack** (chapter 4) or a **tape** (chapter 5).",
          nl: "Met dezelfde redenering zie je dat kloppende haakjes niet regulier zijn: een eindige automaat kan niet onbeperkt tellen. Dit idee wordt precies gemaakt in het **pomplemma** [@sipser2012]. Om te tellen heb je geheugen nodig dat kan groeien: een **stapel** (hoofdstuk 4) of een **tape** (hoofdstuk 5).",
        },
      },
    ],
  });
})();
