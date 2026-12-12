/* Dutch version of ../12-governance.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/12-governance.js: chapter 12, governance and the wider debate: kinds of risk, compute as a
   lever and training-compute thresholds, the EU AI Act, frontier safety policies of developers,
   provenance and watermarking, differing views on AI risk, and the question of AI welfare. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "governance",
  title: "Beleid en het grotere geheel",
  summary: "Soorten risico, drempels voor compute, de EU AI Act, de veiligheidsbeleidsregels van ontwikkelaars, en de meningsverschillen die het vakgebied vormen.",
  minutes: 40,
  intro:
    "Technisch veiligheidswerk helpt alleen als het wordt gebruikt. Wie beslist wanneer een model veilig genoeg is om uit te brengen, en op grond van welk bewijs? Dit laatste hoofdstuk kijkt naar de belangrijkste hefbomen voor beleid, naar hoe ver serieuze mensen uit elkaar liggen over de grootte van de risico's, en naar een vraag die nu misschien vreemd klinkt: of AI-systemen zelf moreel van belang zouden kunnen zijn.",
  blocks: [
    { h: "Wat zijn de risico's?" },
    {
      p: "Het International AI Safety Report deelt de risico's van AI voor algemene doeleinden in drie soorten in [@bengio2025report]:",
    },
    {
      cards: [
        { title: "Kwaadwillig gebruik", text: "Mensen die AI gebruiken om schade aan te richten: fraude en oplichting, deepfakes zonder toestemming, desinformatie, cyberaanvallen, hulp bij wapens." },
        { title: "Storingen", text: "AI die niet werkt zoals bedoeld: foute of bevooroordeelde uitvoer waarop wordt vertrouwd, en verlies van controle over systemen die doelen nastreven die niemand wilde (hoofdstuk 8)." },
        { title: "Systemische risico's", text: "Bredere gevolgen: voor banen en de arbeidsmarkt, concentratie van macht bij een paar bedrijven of landen, privacy, het milieu, en het informatielandschap." },
      ],
    },
    {
      p: "Eerder werk bracht veel huidige schade door taalmodellen gedetailleerd in kaart, zoals discriminatie, desinformatie en milieukosten [@weidinger2021], en waarschuwde voor de kosten en risico's van steeds grotere modellen die op ongefilterde webtekst zijn getraind [@bender2021]. Ander werk richt zich op catastrofale risico's, waaronder bewust misbruik, AI-wedlopen tussen bedrijven of landen, ongelukken in organisaties en ontspoorde AI [@hendrycks2023]. Deze zorgen worden vaak als rivalen gepresenteerd. Ze hebben veel gemeen: beide vragen wie deze systemen beheert, hoe ze worden getest, en wie de kosten draagt als ze falen.",
    },

    { h: "Compute als hefboom" },
    {
      p: "Data en algoritmen zijn moeilijk waar te nemen en makkelijk te kopiëren. De chips en datacenters die nodig zijn om frontiermodellen te trainen niet: die zijn fysiek, duur, gemaakt door een handvol bedrijven en te tellen. Daardoor is **compute** een aantrekkelijk aangrijpingspunt voor beleid: om te zien wie grote modellen traint, om middelen te verdelen, en om regels te handhaven, bijvoorbeeld via exportbeperkingen op geavanceerde chips [@sastry2024].",
    },
    {
      widget: "compute",
      title: "Hoe groot is een trainingsrun?",
      tryThis: [
        "Stel een model van 70 miljard parameters in met compute-optimale data. Zit het boven de EU-grens?",
        "Hoeveel parameters heeft een compute-optimaal model nodig om over 10²⁵ FLOP te gaan? En over 10²⁶?",
        "Kijk naar het geschatte aantal GPU-uren en de kosten. Waarom treft een grens in FLOP maar een handvol ontwikkelaars?",
        "Een grens op trainingscompute is makkelijk te meten. Wat mist die? Denk aan een klein model dat voor één gevaarlijk doel is getraind, of een model dat veel capabeler wordt met een betere harness.",
      ],
    },

    { h: "De EU AI Act" },
    {
      p: "De EU AI Act is de eerste brede wet over AI [@euaiact2024]. Het grootste deel regelt *toepassingen* van AI naar risico: sommige praktijken zijn verboden (zoals sociale scores door overheden), toepassingen met \"hoog risico\" (bij werving, onderwijs, krediet of rechtshandhaving) vragen risicobeheer, documentatie en menselijk toezicht, en sommige systemen moeten transparant zijn (mensen moeten weten wanneer ze met een chatbot praten of een deepfake zien).",
    },
    {
      p: "De wet heeft ook regels voor **AI-modellen voor algemene doeleinden** zelf: technische documentatie, informatie voor ontwikkelaars die erop bouwen, een beleid over auteursrecht, en een samenvatting van de trainingsdata. Modellen met **systeemrisico**, dat wordt vermoed als de training meer dan 10²⁵ FLOP gebruikte, moeten die risico's daarnaast evalueren en beperken, onder meer met adversarial testing, ernstige incidenten melden, en zorgen voor cyberbeveiliging.",
    },

    { h: "Het eigen veiligheidsbeleid van ontwikkelaars" },
    {
      p: "Een aantal ontwikkelaars heeft beleid gepubliceerd dat de waarborgen die ze gebruiken koppelt aan de capaciteiten die hun modellen laten zien. De **Responsible Scaling Policy** van Anthropic definieert AI Safety Levels: als evaluaties laten zien dat een model een capaciteitsdrempel nadert (bijvoorbeeld betekenisvolle hulp bij massavernietigingswapens), moeten sterkere waarborgen voor beveiliging en inzet aanwezig zijn voordat het verder wordt getraind of uitgebracht [@anthropic2023rsp]. Het **Frontier Safety Framework** van Google DeepMind werkt op een vergelijkbare manier met \"critical capability levels\" [@deepmind2024fsf]. Dit beleid rekent erop dat evaluaties van gevaarlijke capaciteiten (hoofdstuk 11) werken, en het is vrijwillig: hoe sterk het is, hangt ervan af of het wordt volgehouden als het duur wordt.",
    },
    {
      p: "Er worden andere hulpmiddelen ontwikkeld om AI-gegenereerde inhoud te volgen. Eén is **watermerken**: het model geeft bij elke stap een lichte voorkeur aan een pseudowillekeurige \"groene lijst\" van tokens, wat onzichtbaar is voor lezers maar statistisch te detecteren in een tekst die lang genoeg is [@kirchenbauer2023]. Watermerken kunnen worden verzwakt door te parafraseren, en werken alleen als de ontwikkelaar van het model ze toepast.",
    },

    { h: "Hoe bezorgd moeten we zijn?" },
    {
      p: "Experts zijn het oneens, en het meningsverschil loopt niet tussen de geïnformeerden en de ongeïnformeerden.",
    },
    {
      list: [
        "Veel vooraanstaande onderzoekers stellen dat AI binnenkort de menselijke vermogens op veel gebieden kan overtreffen, dat we de technische middelen missen om ervoor te zorgen dat zulke systemen veilig blijven, en dat overheden nu moeten handelen, bijvoorbeeld door veiligheidsonderbouwingen (safety cases) te eisen en een groot deel van het AI-onderzoek aan veiligheid te besteden [@bengio2024science].",
        "Anderen stellen dat AI een \"normale technologie\" is: ingrijpend, zoals elektriciteit of het internet, maar langzaam ingevoerd vanwege de tijd die organisaties en de samenleving nodig hebben om te veranderen; de risico's ervan worden het best aangepakt door de instellingen die we al hebben, en speculatieve scenario's leiden af van echte problemen [@narayanan2025].",
        "Agents voegen een verdere zorg toe: schade die niemand in het bijzonder bedoelde, voortkomend uit veel systemen die met weinig menselijk toezicht handelen [@chan2023], en uit de interactie tussen veel AI-agents, die kan falen op manieren waarop losse agents dat niet doen [@hammond2025].",
      ],
    },
    {
      note: "Op veel punten vindt het International AI Safety Report dat het bewijs echt onzeker is, en dat beleidsmakers beslissingen zullen moeten nemen voordat het vaststaat: wachten op zekerheid kan betekenen dat je te laat handelt, en vroeg handelen kan betekenen dat je op verkeerde aannames handelt [@bengio2025report].",
      kind: "key",
    },

    { h: "Kunnen AI-systemen moreel van belang zijn?" },
    {
      p: "Een laatste vraag. Als toekomstige AI-systemen bewust waren, of in moreel relevante zin eigen belangen hadden, zouden we verplichtingen tegenover hen hebben. Een groep filosofen en onderzoekers stelde dat daar in de nabije toekomst een realistische kans op is, en dat ontwikkelaars zich nu moeten gaan voorbereiden: de vraag erkennen, hun systemen beoordelen op tekenen van bewustzijn en robuuste handelingsbekwaamheid, en beleid maken om ze zo nodig gepast te behandelen [@long2024]. Ze beweren niet dat huidige systemen bewust zijn. Hun punt is dat we niet moeten wachten tot we het zeker weten, want dat weten we misschien nooit.",
    },
    {
      note: [
        "Eerdere hoofdstukken behandelden AI-systemen als gereedschap dat gecontroleerd, gemonitord, gecorrigeerd en uitgeschakeld moet worden.",
        "Als er een echte kans was dat een AI-systeem eigen belangen had, zou dat hier iets aan veranderen? Welke veiligheidsmethoden zouden nog prima zijn, en welke zou je willen heroverwegen?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "Waarom is compute een nuttige hefboom voor het besturen van AI?",
          options: [
            "Omdat het gratis is",
            "Omdat chips en datacenters fysiek, geconcentreerd en meetbaar zijn",
            "Omdat algoritmen er niet toe doen",
            "Omdat het makkelijk te kopiëren is",
          ],
          answer: 1,
          explain: "Anders dan data en algoritmen kan compute worden geteld en gecontroleerd [@sastry2024].",
        },
        {
          q: "Boven welke trainingscompute vermoedt de EU AI Act dat een model voor algemene doeleinden systeemrisico heeft?",
          options: ["10¹⁸ FLOP", "10²² FLOP", "10²⁵ FLOP", "10³⁰ FLOP"],
          answer: 2,
          explain: "10²⁵ FLOP, met extra verplichtingen voor evaluatie, risicobeperking en het melden van incidenten [@euaiact2024].",
        },
        {
          q: "Wat hebben responsible scaling policies en frontier safety frameworks gemeen?",
          options: [
            "Ze verbieden grote modellen",
            "Ze koppelen vereiste waarborgen aan capaciteitsdrempels die met evaluaties worden gemeten",
            "Het zijn wetten",
            "Ze gaan alleen over beeldmodellen",
          ],
          answer: 1,
          explain: "Als een model een gevaarlijke capaciteit nadert, zijn eerst sterkere waarborgen nodig [@anthropic2023rsp; @deepmind2024fsf].",
        },
        {
          q: "Hoe werkt het watermerk van Kirchenbauer en collega's?",
          options: [
            "Een zichtbaar logo in de tekst",
            "Het model geeft een lichte voorkeur aan een pseudowillekeurige set tokens, statistisch te detecteren",
            "Een verborgen boodschap in het eerste woord",
            "Het slaat elk antwoord op in een database",
          ],
          answer: 1,
          explain: "Onzichtbaar voor lezers, te detecteren in langere teksten, verzwakt door parafraseren [@kirchenbauer2023].",
        },
        {
          q: "Wat betoogt het artikel \"Taking AI welfare seriously\"?",
          options: [
            "Dat huidige AI-systemen bewust zijn",
            "Dat er een realistische kans is op moreel relevante AI-systemen binnenkort, dus ontwikkelaars moeten zich nu voorbereiden",
            "Dat welzijn van AI onmogelijk is",
            "Dat AI-systemen zouden moeten stemmen",
          ],
          answer: 1,
          explain: "Ze pleiten voor voorbereiden onder onzekerheid, zonder te beweren dat huidige systemen bewust zijn [@long2024].",
        },
      ],
    },
  ],
});
