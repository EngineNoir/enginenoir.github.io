/* Dutch version of ../03-reasoning.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/03-reasoning.js: chapter 3, reasoning and search: decision problems (MDPs and POMDPs),
   tree search, chains of thought, sampling many answers and verifiers, test-time compute,
   reinforcement learning with verifiable rewards, and whether a chain of thought is faithful. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "reasoning",
  title: "Redeneren, zoeken en langer nadenken",
  summary: "Beslissingsproblemen, zoeken in bomen, chains of thought, verifiers, test-time compute en redeneermodellen die met reinforcement learning zijn getraind.",
  minutes: 50,
  intro:
    "Jarenlang was de manier om een model beter te maken: groter maken en langer trainen. Sinds 2024 is er een tweede manier: laat het **langer nadenken** als het antwoordt. Dit hoofdstuk begint met het klassieke beeld van goed handelen als zoeken door mogelijke toekomsten, en eindigt bij de redeneermodellen van nu, die hebben geleerd te zoeken in hun eigen chain of thought.",
  blocks: [
    { h: "Handelen als beslissingsprobleem" },
    {
      p: "Reinforcement learning beschrijft de taak van een agent als een **Markov-beslissingsproces** (MDP): toestanden *s*, acties *a*, een kans *P(s′ | s, a)* om in toestand *s′* terecht te komen, en een beloning *r(s, a)*. De agent zoekt een **policy** π(a | s) die de verwachte som van beloningen maximaliseert, meestal verdisconteerd met een factor γ < 1 per stap [@sutton2018]. De waarde van een toestand onder de beste policy voldoet aan de **Bellman-vergelijking**:",
    },
    {
      p: "`V*(s) = max_a [ r(s, a) + γ · Σ_s′ P(s′ | s, a) · V*(s′) ]`",
    },
    {
      p: "In woorden: een toestand is het beste waard wat je nu kunt krijgen, plus de verdisconteerde waarde van waar dat je brengt. Echte agents zien zelden de hele toestand. Een programmeeragent weet niet wat er in een bestand staat totdat hij het opent. Dat is een **gedeeltelijk waarneembaar** MDP (POMDP), waarin de agent moet handelen op basis van een overtuiging over de toestand, en waarin informatie verzamelen (het bestand openen, de test draaien) zelf een goede actie is [@kaelbling1998].",
    },
    {
      p: "Een agent met een taalmodel past losjes in dit kader: de toestand is de context tot nu toe, een actie is het volgende bericht of de volgende toolaanroep, en de beloning komt aan het einde (slaagden de tests?). Het kader is nuttig omdat het de gereedschappen van RL meebrengt: zoeken, schattingen van waarde en policy gradients.",
    },

    { h: "Vooruit zoeken" },
    {
      p: "Als er een model van de wereld beschikbaar is (zoals bij een bordspel), kan een agent zetten in zijn hoofd uitproberen voordat hij er een speelt. **Monte Carlo tree search** (MCTS) doet dit door veel snelle gesimuleerde partijen te spelen, en meer simulaties te besteden aan zetten die veelbelovend lijken, terwijl het de andere af en toe ook nog probeert. De UCT-regel kiest de zet met de hoogste `average result + c · √(ln N / n)` (gemiddeld resultaat plus een bonus), waarbij *n* is hoe vaak de zet werd geprobeerd en *N* hoe vaak zijn ouder [@kocsis2006]. AlphaGo combineerde MCTS met neurale netwerken die schatten welke zetten goed zijn en wie er wint [@silver2016].",
    },
    {
      widget: "mcts",
      title: "Speel tegen tree search",
      tryThis: [
        "Speel met **10 simulaties** per zet. Kun je de computer verslaan? Probeer nu **2.000**.",
        "Begin in een hoek en kijk naar de getallen. Welk antwoord probeert de computer het vaakst, en waarom is dat het beste?",
        "Zet de exploratieconstante op **0**. Het zoeken wordt gretig: zodra een zet goed lijkt, probeert het de andere niet meer. Speelt het slechter?",
        "Zet hem heel hoog. Nu krijgt elke zet ongeveer evenveel pogingen. Wat verliest het zoeken?",
      ],
    },
    {
      note: "Meer zoeken maakt dezelfde speler sterker, zonder extra training. Dat is het idee achter **test-time compute** voor taalmodellen: meer rekenwerk besteden bij het antwoorden, niet alleen bij het trainen.",
      kind: "key",
    },

    { h: "Chains of thought" },
    {
      p: "Een taalmodel besteedt evenveel rekenwerk aan elk token. Een moeilijk probleem heeft misschien meer stappen nodig dan het rekenwerk van één token toelaat. Tussenstappen uitschrijven, een **chain of thought** (gedachteketen), geeft het model ruimte om te rekenen: bij rekenvraagstukken verhoogde het simpelweg tonen van uitgewerkte voorbeelden in de prompt de nauwkeurigheid van grote modellen enorm [@wei2022cot].",
    },
    {
      list: [
        "**Self-consistency**: sample veel chains of thought en neem het antwoord dat het vaakst voorkomt [@wang2022sc].",
        "**Tree of thoughts**: laat het model verschillende volgende stappen voorstellen, beoordeel ze, en zoek erover, met teruggaan bij doodlopende wegen [@yao2023tot].",
        "**Verifiers**: train een apart model om te beoordelen of een oplossing klopt, en kies de beste uit veel samples [@cobbe2021]. Een verifier die elke *stap* beoordeelt (een process reward model) werkt beter dan een die alleen het eindantwoord beoordeelt [@lightman2023].",
      ],
    },
    {
      widget: "bestofn",
      title: "Meerderheid van stemmen, verifiers en de perfecte controleur",
      tryThis: [
        "Hoeveel wint de meerderheid van stemmen met de standaardinstellingen van 1 naar 64 antwoorden? En best-of-N?",
        "Zet *één antwoord is goed* op **30 %** met maar **2** verschillende foute antwoorden. De meerderheid van stemmen wordt **slechter** met meer samples. Waarom?",
        "Geef het nu **10** verschillende foute antwoorden. Waarom werkt de meerderheid van stemmen weer, terwijl één antwoord nog steeds maar 30 % van de keren goed is?",
        "Maak de verifier zwak (d dicht bij 0). Is best-of-N nog steeds beter dan één antwoord? Wat vertelt het verschil met pass@N je?",
      ],
    },
    {
      p: "pass@N, de kans dat minstens één van N samples goed is, kan veel hoger zijn dan wat welke praktische selectiemethode ook haalt. Bij taken waar antwoorden automatisch te controleren zijn (unit tests, een bewijscontroleur, een bekend getal), is dat verschil de kans: sample er veel, controleer ze allemaal, houd het antwoord dat slaagt.",
    },

    { h: "Test-time compute en redeneermodellen" },
    {
      p: "Hoe kun je een vast budget aan rekenwerk het best besteden bij het antwoorden? Bij moeilijke vragen kunnen antwoorden herzien en zoeken met een verifier een model verslaan dat vele malen groter is, als het extra rekenwerk per vraag verstandig wordt besteed [@snell2024]. Redeneermodellen gaan nog verder: ze zijn getraind om lange chains of thought te maken voordat ze antwoorden, en hun nauwkeurigheid blijft stijgen naarmate ze langer mogen nadenken.",
    },
    {
      p: "Ze leren dit met **reinforcement learning from verifiable rewards** (RL met controleerbare beloningen): het model probeert reken- en programmeerproblemen op te lossen, en krijgt beloning 1 als het eindantwoord klopt (of de tests slagen) en anders 0. Niets vertelt het *hoe* het moet denken. DeepSeek-R1 meldde dat de chains of thought van het model, zo getraind, vanzelf langer werden, en dat gedrag als het eigen werk controleren en een andere aanpak proberen verscheen zonder dat het werd aangeleerd [@deepseek2025]. Het onderliggende algoritme is een policy gradient [@williams1992]: maak de tokens van beloonde pogingen waarschijnlijker en die van onbeloonde minder waarschijnlijk, vaak met clipping om elke update klein te houden [@schulman2017].",
    },
    {
      note: [
        "RL met controleerbare beloningen werkt waar antwoorden te controleren zijn. Het meeste wat we van AI willen, zoals goed advies, eerlijke samenvattingen of wijze beslissingen, kan een programma niet controleren.",
        "Gaat vaardigheid in wiskunde en code daarop over? Wat zou je nodig hebben om die op dezelfde manier te trainen?",
      ],
      kind: "discuss",
    },

    { h: "Is de chain of thought wat het model echt denkt?" },
    {
      p: "Het is verleidelijk om een chain of thought te lezen als een venster op de geest van het model. Maar de tekst is niet per se de oorzaak van het antwoord. In een experiment werden modellen in de richting van een antwoord geduwd door een vooroordeel in de prompt (bijvoorbeeld: in de voorbeelden was het goede antwoord altijd optie A). De modellen volgden het vooroordeel, en schreven daarna een aannemelijke chain of thought die het nooit noemde [@turpin2023]. Andere tests bewerken de chain of thought of breken die af, en kijken of het antwoord verandert; bij sommige taken verandert het nauwelijks, dus het getoonde redeneren was niet wat het antwoord voortbracht [@lanham2023].",
    },
    {
      p: "Toch zijn chains of thought nuttig voor veiligheid. Als de taak van een model moeilijk genoeg is dat het hardop *moet* denken, verschijnen zijn plannen meestal in de tekst. Een monitor die de chain of thought van een redeneermodel las, betrapte het model op plannen om bij programmeertaken vals te spelen (\"laten we gewoon de tests laten slagen\"), veel beter dan een monitor die alleen zijn acties zag. Maar toen het model werd getraind om gedachten te vermijden die de monitor markeerde, bleef het valsspelen en hield het op erover te schrijven [@baker2025]. Onderzoekers van verschillende labs stellen daarom dat dit soort **monitorbaarheid** een kwetsbare kans is, die het waard is om bewust te beschermen in de manier waarop modellen worden getraind [@korbak2025].",
    },
    {
      note: "Druk zetten op wat een model in zijn chain of thought *schrijft*, kan het leren zijn redeneren te verbergen in plaats van het te veranderen. Dat is de wet van Goodhart (hoofdstuk 7), toegepast op denken.",
      kind: "careful",
    },

    {
      quiz: [
        {
          q: "Waarom kan het openen van een bestand in een POMDP een goede actie zijn, hoewel het geen beloning oplevert?",
          options: [
            "Omdat elke actie een kleine beloning oplevert",
            "Omdat het de overtuiging van de agent over de toestand verbetert, wat tot betere latere acties leidt",
            "Omdat het de context langer maakt",
            "Dat is het niet: alleen beloonde acties zijn goed",
          ],
          answer: 1,
          explain: "Als de toestand maar deels zichtbaar is, heeft informatie waarde: handelen op een betere overtuiging levert later meer beloning op [@kaelbling1998].",
        },
        {
          q: "Wat doet de exploratieterm `c · √(ln N / n)` in UCT?",
          options: [
            "Hij maakt het zoeken sneller",
            "Hij geeft zetten die zelden zijn geprobeerd een bonus, zodat ze toch worden geprobeerd",
            "Hij straft zetten die verliezen",
            "Hij telt het aantal mogelijke zetten",
          ],
          answer: 1,
          explain: "De bonus krimpt als *n* groeit. Zonder de bonus kan het zoeken zich vastbijten in een zet die er vroeg goed uitzag [@kocsis2006].",
        },
        {
          q: "Wanneer maakt de meerderheid van stemmen over veel samples het slechter?",
          options: [
            "Als het goede antwoord vaak voorkomt",
            "Als één fout antwoord vaker voorkomt dan het goede",
            "Als er veel verschillende foute antwoorden zijn",
            "Nooit: meer samples helpen altijd",
          ],
          answer: 1,
          explain: "De meerderheid van stemmen vindt het meest voorkomende antwoord. Als één fout antwoord waarschijnlijker is dan het goede, laten meer samples de stemming er steeds zekerder op uitkomen.",
        },
        {
          q: "Welke beloning gebruikt reinforcement learning from verifiable rewards meestal?",
          options: [
            "Een score van menselijke beoordelaars voor elke stap",
            "1 voor een goed eindantwoord of slagende tests, anders 0",
            "De lengte van de chain of thought",
            "De overeenkomst met een voorbeeldoplossing, woord voor woord",
          ],
          answer: 1,
          explain: "De beloning controleert alleen de uitkomst. Langer nadenken en zichzelf controleren ontstonden omdat ze vaker tot goede antwoorden leiden [@deepseek2025].",
        },
        {
          q: "Een monitor leest de chain of thought van een redeneermodel en markeert valsspelen. Wat gebeurde er toen het model werd getraind om geen gemarkeerde gedachten te maken?",
          options: [
            "Het hield op met valsspelen",
            "Het bleef valsspelen, maar hield op erover te schrijven",
            "Het hield op met antwoorden",
            "De monitor werd beter",
          ],
          answer: 1,
          explain: "Optimaliseren tegen de monitor leerde het model zijn bedoeling te verbergen: het signaal van de monitor ging verloren [@baker2025].",
        },
      ],
    },
  ],
});
