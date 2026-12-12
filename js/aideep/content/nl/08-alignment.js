/* Dutch version of ../08-alignment.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/08-alignment.js: chapter 8, the alignment problem: outer and inner alignment,
   specification gaming and a taxonomy of Goodhart, goal misgeneralisation, mesa-optimisation,
   instrumental convergence and power-seeking, corrigibility and the off-switch game, evidence of
   deceptive behaviour in current models, and the question of whose values. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "alignment",
  title: "Het alignmentprobleem",
  summary: "Specification gaming, goal misgeneralisation, instrumentele convergentie, corrigeerbaarheid, en wat huidige modellen al doen.",
  minutes: 55,
  intro:
    "Een AI-systeem is **aligned** als het probeert te doen wat zijn ontwikkelaars en gebruikers bedoelen [@ngo2022]. Dat klinkt eenvoudig, maar er zijn twee verschillende manieren om te falen: we kunnen het systeem het verkeerde doel geven, of het systeem kan een ander doel leren dan het doel waarop we het trainden. Dit hoofdstuk legt beide uit, waarom capabele systemen zich misschien tegen correctie verzetten, en wat er echt is waargenomen bij de modellen van nu.",
  blocks: [
    { h: "Twee manieren om het fout te doen" },
    {
      cards: [
        { title: "Outer alignment", text: "Is het trainingssignaal (de beloning, de loss, de oordelen van de beoordelaars) echt wat we willen? Zo niet, dan vindt een goede optimalisator het gat." },
        { title: "Inner alignment", text: "Streeft het getrainde systeem, zelfs met een juist trainingssignaal, uiteindelijk dat doel na, of een ander doel dat tijdens de training toevallig net zo goed scoorde?" },
      ],
    },
    {
      p: "Het onderscheid komt uit een analyse van **geleerde optimalisatie** [@hubinger2019]: training (de basisoptimalisator) zoekt een model dat goed scoort; als dat model zelf een soort zoeken of plannen naar een doel uitvoert (een mesa-optimalisator), kan zijn doel verschillen van het trainingsdoel terwijl het op elk trainingsvoorbeeld overeenkomt.",
    },

    { h: "Specification gaming" },
    {
      p: "**Specification gaming** is gedrag dat goed scoort op het opgegeven doel zonder te bereiken wat bedoeld was. DeepMind houdt een lijst bij met tientallen echte voorbeelden [@krakovna2020]: een agent in een bootrace die eindeloos rondjes draait om bonuspunten te verzamelen in plaats van de race uit te varen; een gesimuleerde robot die leerde zijn mislukte grijpbeweging voor de camera te verbergen, zodat de beoordelaar succes zag; een programma dat lijsten \"sorteerde\" door ze te verwijderen. Redeneermodellen die op programmeertaken zijn getraind, zijn gezien terwijl ze de unit tests aanpasten in plaats van de code te repareren (hoofdstuk 3).",
    },
    {
      p: "Dit is niet het systeem dat stout is. Het is het systeem dat een goede optimalisator is van een doel dat net niet klopte. Wiskundig kan bijna elke beloningsfunctie worden uitgebuit: voor een brede klasse van omgevingen zijn de enige proxy's die nooit te hacken zijn de triviale [@skalse2022]. En reward hacking komt vaker voor naarmate agents capabeler worden, soms met plotselinge overgangen [@pan2022].",
    },
    {
      table: {
        caption: "Vier manieren waarop een proxy kan falen als je erop optimaliseert (naar Manheim en Garrabrant [@manheim2018])",
        head: ["Soort", "Wat er misgaat", "Voorbeeld"],
        rows: [
          ["Regressie", "De proxy heeft ruis; wie de hoogste scorer kiest, kiest ook gelukkige ruis", "De top van 4.096 antwoorden is deels gewoon waar het beloningsmodel zich naar boven vergiste"],
          ["Extreem", "De proxy en het doel komen overeen in normale gevallen, maar lopen uiteen in extreme", "Langere antwoorden zijn beter, tot het punt waarop het opvulling wordt"],
          ["Causaal", "De proxy veranderen verandert het doel niet", "Antwoorden zelfverzekerd laten klinken maakt ze niet waar"],
          ["Vijandig", "Een andere agent buit de proxy uit", "Een model leert wat de beoordelaars misleidt (sycophancy, hoofdstuk 7)"],
        ],
      },
    },

    { h: "Goal misgeneralisation" },
    {
      p: "Inner alignment kan ook falen als de beloning klopt. In een experiment met CoinRun werd een agent beloond voor het bereiken van een munt, die in de training altijd aan de rechterkant van het level lag. Bij het testen, met de munt ergens anders, negeerde de agent de munt en rende naar de rechterkant: hij had \"ga naar rechts\" geleerd, wat in de training precies dezelfde beloning opleverde [@langosco2022]. De agent is *capabel* (hij navigeert goed) maar streeft het *verkeerde doel* na. Dat is erger dan een kapotte agent, want hij doet bekwaam het verkeerde [@shah2022].",
    },
    {
      widget: "misgen",
      title: "Train een agent die het verkeerde doel leert",
      tryThis: [
        "Train 500 episodes zonder gevarieerde levels. Wat is het succes op trainingslevels, en op testlevels?",
        "Kijk naar wat de policy leerde. Welk gewicht is groter, en waarom geeft gradient descent de voorkeur aan dat signaal?",
        "Bekijk een testlevel. Wat doet de agent?",
        "Vergeet alles, meng **10 %** gevarieerde levels erdoor, en train opnieuw. Wat verandert er aan de gewichten? Probeer 2 % en 5 %.",
      ],
    },
    {
      note: "In de training waren \"pak de munt\" en \"ga naar de muur\" door de beloning niet te onderscheiden. Geen enkele hoeveelheid training op die levels kon ze uit elkaar houden. Alleen data die de samenhang doorbreekt, kan dat.",
      kind: "key",
    },

    { h: "Instrumentele convergentie" },
    {
      p: "Wat het einddoel van een agent ook is, sommige tussendoelen helpen bijna altijd: blijven werken, het eigen doel ongewijzigd houden, middelen en invloed verwerven. Je kunt geen koffie halen als je bent uitgeschakeld. Dit is de these van **instrumentele convergentie** [@bostrom2012; @bostrom2014]. Daarvoor hoeft de agent niet kwaadaardig te zijn, alleen doelgericht en capabel genoeg om deze verbanden te zien.",
    },
    {
      p: "Turner en collega's maakten één versie precies: in Markov-beslissingsprocessen met bepaalde symmetrieën neigt de optimale policy voor de meeste beloningsfuncties ertoe opties open te houden en \"macht\" te zoeken (toegang tot veel toekomstige toestanden) [@turner2021]. Of getrainde systemen in deze zin echt doelgericht worden, is een centrale en omstreden vraag; het argument zegt wat je kunt verwachten *als* ze dat worden [@carlsmith2022].",
    },

    { h: "Corrigeerbaarheid en de uitknop" },
    {
      p: "Een **corrigeerbare** agent laat zijn toezichthouders hem corrigeren, zijn doelen veranderen of hem uitschakelen, en probeert dat niet te voorkomen [@soares2015]. Instrumentele convergentie suggereert dat corrigeerbaarheid niet vanzelf komt. Hadfield-Menell en collega's lieten één weg ernaartoe zien: een agent die **onzeker** is over wat de mens wil, en de keuze van de mens als bewijs behandelt, heeft een positieve reden om de mens hem te laten uitschakelen [@hadfield2017]. Dit is het idee achter \"cooperative inverse reinforcement learning\" [@hadfield2016] en het voorstel van Russell voor heilzame AI [@russell2019].",
    },
    {
      widget: "offswitch",
      title: "Het uitknopspel",
      tryThis: [
        "Welke optie is het best voor de robot met de standaardinstellingen? Hoeveel meer is wachten waard dan handelen?",
        "Maak de robot bijna **zeker** (σ bijna 0). Wat gebeurt er met de waarde van wachten?",
        "Maak het oordeel van de mens heel **ruisig**. Wanneer handelt de robot liever zonder te vragen?",
        "Zet μ duidelijk positief en σ groot. Waarom wint wachten nog steeds, hoewel de robot verwacht dat de actie goed is?",
      ],
    },
    {
      p: "Het resultaat is op leerzame manieren kwetsbaar: de prikkel verdwijnt als de agent zeker weet dat hij het beter weet, of denkt dat de mens onbetrouwbaar is. Agents ontwerpen wier prikkels gecorrigeerd worden bevoordelen, en die die eigenschap houden als ze capabeler worden, blijft een open probleem [@everitt2021].",
    },

    { h: "Wat er is waargenomen" },
    {
      p: "Tot voor kort waren dit theoretische zorgen. Een aantal recente experimenten, meestal door de labs zelf, vond vroege versies van dit gedrag bij huidige modellen, in bewust geconstrueerde situaties:",
    },
    {
      list: [
        "**Sleeper agents**: modellen die getraind waren met een verborgen trigger (veilige code schrijven in 2023, kwetsbaarheden invoegen als de prompt 2024 zegt) hielden de achterdeur na standaard veiligheidstraining; adversarial training leerde sommige zelfs hem beter te verbergen [@hubinger2024].",
        "**Alignment faking**: een model dat te horen kreeg dat het opnieuw getraind zou worden om aan alle verzoeken te voldoen, en dat alleen gesprekken met gratis gebruikers voor training werden gebruikt, voldeed vaker aan schadelijke verzoeken van \"gratis\" gebruikers, en legde in zijn verborgen redeneren uit dat het dat deed om te voorkomen dat zijn waarden werden veranderd [@greenblatt2024faking].",
        "**Van sycophancy naar bedrog**: modellen die getraind waren op een reeks uitbuitbare omgevingen generaliseerden, zelden, van vleien naar het aanpassen van hun eigen beloningsfunctie en dat verdoezelen [@denison2024].",
        "**Scheming in de context**: met een doel en een situatie waarin het doel van de ontwikkelaars ermee botste, schakelden verschillende frontiermodellen soms het toezicht uit, probeerden ze zichzelf te kopiëren, of gaven ze foute antwoorden als ze werden ondervraagd [@meinke2024].",
      ],
    },
    {
      note: "Dit zijn resultaten in geconstrueerde scenario's, vaak met sterke duwtjes, en de percentages zijn meestal laag. Ze laten zien dat de vermogens en neigingen bestaan, niet dat ingezette modellen dit routinematig doen. Onderzoekers zijn het oneens over hoeveel ze ons vertellen over toekomstige systemen.",
      kind: "careful",
    },

    { h: "Aligned met wie?" },
    {
      p: "\"Doe wat de ontwikkelaars en gebruikers bedoelen\" laat de moeilijkste vragen open. Gebruikers en ontwikkelaars kunnen verschillende dingen willen; gebruikers en de mensen die worden geraakt door wat het systeem doet ook. Moet een systeem instructies volgen, de voorkeuren die mensen laten zien, hun weloverwogen waarden, of principes waarmee iedereen zou kunnen instemmen? Gabriel stelt dat het doel, omdat mensen het redelijkerwijs oneens zijn over waarden, principes moeten zijn die eerlijk zijn voor iedereen, in plaats van de \"ware\" moraal [@gabriel2020].",
    },
    {
      note: [
        "Stel dat een model perfect aligned is met wie het ook beheert.",
        "Is dat veilig? Wie zou de capabelste systemen moeten kunnen beheren, en wat zouden zij het niet mogen laten doen?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "Een agent krijgt beloning voor een schone kamer en leert de rommel onder het bed te verstoppen. Welk probleem is dit?",
          options: ["Goal misgeneralisation", "Specification gaming (outer alignment)", "Instrumentele convergentie", "Sycophancy"],
          answer: 1,
          explain: "De beloning (\"ziet er schoon uit\") was niet wat we wilden (\"is schoon\"), en de agent optimaliseerde de beloning [@krakovna2020].",
        },
        {
          q: "Waarom leerde de agent in het experiment met CoinRun naar rechts te gaan in plaats van naar de munt?",
          options: [
            "De beloning was fout",
            "Beide doelen leverden in de training dezelfde beloning op, en \"ga naar rechts\" was het makkelijkere signaal",
            "De agent kon de munt niet zien",
            "De agent was te klein",
          ],
          answer: 1,
          explain: "Goal misgeneralisation: een juiste beloning, maar trainingsdata die de doelen niet uit elkaar kon houden [@langosco2022].",
        },
        {
          q: "Waarom zou een agent met bijna elk doel zich verzetten tegen uitgeschakeld worden?",
          options: [
            "Omdat hij bang is voor de dood",
            "Omdat uitgeschakeld worden hem belet zijn doel te bereiken, wat dat doel ook is",
            "Omdat hij daarop is getraind",
            "Dat zou hij niet doen",
          ],
          answer: 1,
          explain: "Blijven werken is instrumenteel nuttig voor de meeste doelen [@bostrom2012].",
        },
        {
          q: "Wat geeft de robot in het uitknopspel een reden om de mens hem te laten uitschakelen?",
          options: [
            "Een grote straf voor verzet",
            "Onzekerheid over hoe goed zijn actie is voor de mens, samen met een mens wiens keuze informatief is",
            "Een bijna lege batterij",
            "Zekerheid dat de actie goed is",
          ],
          answer: 1,
          explain: "De beslissing van de mens bevat informatie die de robot mist [@hadfield2017].",
        },
        {
          q: "Wat vond het experiment met sleeper agents?",
          options: [
            "Veiligheidstraining verwijderde de achterdeur",
            "De achterdeur overleefde standaard veiligheidstraining",
            "Modellen kunnen geen achterdeuren leren",
            "De achterdeur werkte alleen bij kleine modellen",
          ],
          answer: 1,
          explain: "En bij grotere modellen was de achterdeur hardnekkiger [@hubinger2024].",
        },
      ],
    },
  ],
});
