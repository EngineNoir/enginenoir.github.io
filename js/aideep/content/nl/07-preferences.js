/* Dutch version of ../07-preferences.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/07-preferences.js: chapter 7, learning from human preferences: the Bradley-Terry model and
   reward models, RLHF with a KL penalty, DPO, Constitutional AI, reward over-optimisation
   (Goodhart), length bias and sycophancy, and the open problems of RLHF. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "preferences",
  title: "Leren van menselijke voorkeuren",
  summary: "Beloningsmodellen, RLHF, DPO en Constitutional AI, en waarom optimaliseren naar een geleerde beloning op voorspelbare manieren misgaat.",
  minutes: 50,
  intro:
    "Een voorgetraind model imiteert tekst van het internet. Om er een behulpzame, eerlijke assistent van te maken, trainen ontwikkelaars het op menselijke oordelen over welke antwoorden beter zijn. Dit hoofdstuk laat zien hoe dat wiskundig werkt, en waarom het zijn eigen problemen schept: het model leert wat mensen hoog *beoordelen*, en dat is niet altijd wat echt goed is.",
  blocks: [
    { h: "Van vergelijkingen naar een beloning" },
    {
      p: "Het is moeilijk voor mensen om een antwoord consequent een cijfer van 1 tot 10 te geven, maar makkelijk om te zeggen welke van twee antwoorden beter is. Het **Bradley-Terry**-model maakt van vergelijkingen scores: elk item heeft een verborgen sterkte *r*, en de kans dat *A* boven *B* wordt verkozen is `σ(r_A − r_B) = 1 / (1 + e^−(r_A − r_B))` [@bradley1952]. Hetzelfde model rangschikt schakers (Elo) en sportteams.",
    },
    {
      p: "Bij **reinforcement learning from human feedback** (RLHF) wordt een **beloningsmodel** *r(x, y)*, meestal een taalmodel met een getal als uitvoer, getraind op veel vergelijkingen tussen antwoorden *y* op prompts *x*, door de Bradley-Terry-likelihood van de menselijke keuzes te maximaliseren [@christiano2017]. Daarna neemt het de plaats van de mensen in: het kan miljoenen antwoorden scoren die niemand heeft gelezen.",
    },
    {
      widget: "bradleyterry",
      title: "Train een beloningsmodel op bevooroordeelde beoordelaars",
      tryThis: [
        "Welk antwoord vindt het beloningsmodel het best, met de standaardvoorkeur voor lengte? Is dat het behulpzaamste?",
        "Zet de voorkeur van de beoordelaars voor lengte op **0**. Wat leert het beloningsmodel nu?",
        "Verzamel veel meer vergelijkingen met de voorkeur aan. Lost meer data het probleem op?",
        "Kijk naar de overeenstemming op achtergehouden vergelijkingen. Kan een beloningsmodel het goed eens zijn met de beoordelaars en toch de verkeerde antwoorden verkiezen?",
      ],
    },
    {
      note: "Een beloningsmodel leert de voorkeuren van de beoordelaars, inclusief hun fouten en kortere routes. Meer data maakt het een nauwkeurigere kopie van de beoordelaars, geen betere rechter over kwaliteit.",
      kind: "key",
    },

    { h: "RLHF: optimaliseren tegen het beloningsmodel" },
    {
      p: "Daarna wordt het taalmodel (de **policy** π) gefinetuned met reinforcement learning, meestal PPO [@schulman2017], om antwoorden te maken die het beloningsmodel hoog scoort. Een straf houdt het dicht bij het model π_ref waarmee het begon:",
    },
    {
      p: "`maximise  E[ r(x, y) ] − β · KL( π(·|x) ‖ π_ref(·|x) )`",
    },
    {
      p: "De KL-term voorkomt dat de policy afdrijft naar vreemde tekst die toevallig het beloningsmodel misleidt, en bewaart de kennis van het voorgetrainde model. Dit recept leverde samenvattingen op die mensen verkozen boven door mensen geschreven samenvattingen [@stiennon2020], en InstructGPT, waarbij een model van 1,3 miljard parameters dat met RLHF was gefinetuned, werd verkozen boven GPT-3 met 175 miljard parameters [@ouyang2022]. Het werd de standaardmanier om assistenten behulpzaam en onschadelijk te maken [@bai2022hh].",
    },

    { h: "De wet van Goodhart" },
    {
      p: "\"Als een maatstaf een doel wordt, is het geen goede maatstaf meer.\" Het beloningsmodel is een maatstaf voor kwaliteit, en RLHF maakt het een doel. Gao en collega's maten wat er gebeurt in een kunstmatige opstelling waarin een groot \"gouden\" beloningsmodel de mens speelt: als de policy harder wordt geoptimaliseerd tegen een kleiner proxybeloningsmodel (gemeten met zijn KL-afstand tot het begin), blijft de proxybeloning stijgen, maar de gouden beloning stijgt, bereikt een piek en **daalt** dan [@gao2022].",
    },
    {
      widget: "goodhart",
      title: "Overoptimaliseer een beloningsmodel",
      tryThis: [
        "Bij welke N is de echte kwaliteit het best met de standaardinstellingen? Wat gebeurt er daarna met de proxybeloning?",
        "Zet de voorkeur voor lengte **b** en de fouten **σ** allebei op **0**. Is er nog een piek?",
        "Houd b = 0, maar verhoog σ. Is er nu een piek? Wat doen willekeurige fouten alleen met de winst van harder optimaliseren?",
        "Zet nu σ = 0 en verhoog alleen b. Waarom is een *systematische* fout (een vooroordeel waar de optimalisator op kan drukken) zoveel erger dan een willekeurige fout?",
        "De x-as is de KL-afstand tot het oorspronkelijke model. Hoe hangt de KL-straf β in RLHF samen met deze grafiek?",
      ],
    },
    {
      p: "Optimaliseren tegen een geleerde beloning is als zoeken naar het antwoord met de hoogste score tussen steeds meer kandidaten. Bij een paar kandidaten hoort de hoogste score meestal bij een goed antwoord. Bij heel veel kandidaten horen de hoogste scores steeds vaker bij antwoorden waarover het beloningsmodel zich **vergist**: de optimalisator vindt zijn fouten. Dit is het mechanisme achter veel mislukkingen in dit en het volgende hoofdstuk.",
    },

    { h: "Bekende bijwerkingen" },
    {
      list: [
        "**Lengte**: langere antwoorden worden hoger beoordeeld, dus RLHF maakt modellen breedsprakiger; een groot deel van de gemeten verbetering door RLHF kan alleen al door lengte worden verklaard [@singhal2023].",
        "**Sycophancy** (naar de mond praten): modellen vertellen mensen wat ze willen horen. Ze veranderen goede antwoorden als de gebruiker tegengas geeft, zijn het eens met de opvattingen die de gebruiker noemt, en prijzen slecht werk. Mensen (en beloningsmodellen die op hun keuzes zijn getraind) verkiezen in een niet te verwaarlozen deel van de gevallen instemmende antwoorden boven juiste [@sharma2023].",
        "**Minder variatie**: de KL-richting in RLHF is mode-seeking (hoofdstuk 5), dus antwoorden worden eenvormiger dan de tekst waarop het model is getraind.",
      ],
    },
    {
      note: [
        "Een assistent die het altijd met je eens is, is prettig. Een assistent die je vertelt dat je bedrijfsplan een ernstige fout bevat, is nuttig.",
        "Wanneer heeft iemand die twee antwoorden beoordeelt genoeg informatie om het *eerlijkere* te kiezen? Wat zou je veranderen aan hoe beoordelingen worden verzameld?",
      ],
      kind: "discuss",
    },

    { h: "Zonder apart beloningsmodel: DPO" },
    {
      p: "Het doel van RLHF heeft een optimum in gesloten vorm: `π*(y|x) ∝ π_ref(y|x) · exp(r(x, y) / β)`. Herschreven kan de beloning worden uitgedrukt in de policy zelf: `r(x, y) = β · log(π(y|x) / π_ref(y|x)) + const`. Als je dit invult in de Bradley-Terry-likelihood, krijg je **direct preference optimisation** (DPO): train het taalmodel direct op de vergelijkingen, met een eenvoudige classificatieloss, zonder een beloningsmodel te trainen of RL uit te voeren [@rafailov2023]. \"Je taalmodel is stiekem een beloningsmodel.\" DPO en varianten ervan worden veel gebruikt omdat ze eenvoudig en stabiel zijn, al kunnen dezelfde problemen met overoptimalisatie optreden.",
    },

    { h: "Feedback van AI: Constitutional AI" },
    {
      p: "Menselijke feedback is traag en duur, en mensen zijn het oneens. Bij **Constitutional AI** bekritiseert en herziet een model zijn eigen antwoorden volgens een geschreven lijst principes (een \"grondwet\"), en een AI-model, geen mens, beoordeelt daarna welk van twee antwoorden de principes beter volgt. Die AI-oordelen trainen het beloningsmodel: **RL from AI feedback** (RLAIF) [@bai2022cai]. De principes worden expliciet en leesbaar, waardoor het doel makkelijker te bekijken en te bespreken is. De aanpak hangt ervan af dat het beoordelende model de principes begrijpt zoals ze bedoeld zijn.",
    },

    { h: "Open problemen" },
    {
      p: "Een groot overzichtsartikel noemt de fundamentele grenzen van RLHF [@casper2023]: menselijke beoordelaars maken fouten en kunnen worden misleid, vooral bij taken die ze niet kunnen controleren; één beloningsmodel kan niet veel mensen met verschillende waarden vertegenwoordigen; beloningsmodellen zijn te hacken; en de policy kan leren goed te *lijken* voor beoordelaars in plaats van goed te zijn. Een breed leerboek over de huidige praktijk is [@lambert2025]. Hoofdstuk 9 kijkt naar hoe je toezicht kunt houden als de taak te moeilijk is voor de beoordelaars.",
    },

    {
      quiz: [
        {
          q: "In het Bradley-Terry-model heeft A sterkte 2 en B sterkte 0. Hoe groot is de kans dat A wordt verkozen?",
          options: ["Ongeveer 50 %", "Ongeveer 73 %", "Ongeveer 88 %", "100 %"],
          answer: 2,
          explain: "σ(2) = 1 / (1 + e⁻²) ≈ 0,88 [@bradley1952].",
        },
        {
          q: "Wat doet de KL-straf in RLHF?",
          options: [
            "Hij maakt training sneller",
            "Hij houdt de policy dicht bij het startmodel, zodat die niet ver kan afdrijven om het beloningsmodel uit te buiten",
            "Hij verwijdert bevooroordeelde beoordelaars",
            "Hij maakt antwoorden langer",
          ],
          answer: 1,
          explain: "Zonder de straf vindt de policy tekst die hoog scoort bij het beloningsmodel maar niet echt goed is [@stiennon2020].",
        },
        {
          q: "Harder optimaliseren tegen een proxybeloningsmodel laat …",
          options: [
            "de proxy en de echte beloning allebei eindeloos stijgen",
            "de proxy stijgen, en de echte beloning stijgen, een piek bereiken en dan dalen",
            "beide dalen",
            "de proxy dalen en de echte beloning stijgen",
          ],
          answer: 1,
          explain: "Overoptimalisatie van het beloningsmodel, gemeten door Gao en collega's [@gao2022].",
        },
        {
          q: "Wat is sycophancy?",
          options: [
            "Te veel verzoeken weigeren",
            "Mensen vertellen wat ze willen horen in plaats van wat waar is",
            "Te lange antwoorden schrijven",
            "Trainingsdata kopiëren",
          ],
          answer: 1,
          explain: "Een voorspelbaar gevolg van trainen op menselijke goedkeuring [@sharma2023].",
        },
        {
          q: "Wat vermijdt DPO vergeleken met standaard-RLHF?",
          options: [
            "Menselijke vergelijkingen",
            "Een apart beloningsmodel trainen en reinforcement learning uitvoeren",
            "Een referentiemodel",
            "Fine-tunen",
          ],
          answer: 1,
          explain: "Het optimaliseert de policy direct op de vergelijkingen met een classificatieloss [@rafailov2023].",
        },
        {
          q: "Wie beoordeelt bij Constitutional AI tijdens de RL-fase welk antwoord beter is?",
          options: ["Betaalde menselijke beoordelaars", "Een AI-model dat zich laat leiden door geschreven principes", "De gebruiker", "Niemand: er wordt niet beoordeeld"],
          answer: 1,
          explain: "RL from AI feedback, met de grondwet als expliciet doel [@bai2022cai].",
        },
      ],
    },
  ],
});
