/* Dutch version of ../01-agents.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/01-agents.js: chapter 1, from model to agent: what an agent is, the agent loop, tools,
   workflows against agents, planning and reflection, why long tasks are hard, and what changes
   when a model can act. Block types: see js/ai/app.js; markup and [@source]: js/ai/core.js. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "agents",
  title: "Van model naar agent",
  summary: "De agent-loop, tools, workflows tegenover agents, plannen en reflectie, en waarom lange taken moeilijk zijn.",
  minutes: 45,
  intro:
    "Een taalmodel op zich schrijft alleen tekst. Zet het in een loop, geef het tools en laat het de resultaten zien, en het kan dingen doen: code repareren, een reis boeken, een experiment uitvoeren. Die kleine verandering, van antwoorden naar handelen, is wat mensen bedoelen met **agentic AI**. Het is ook waar veel van de moeilijke vragen van deze cursus beginnen.",
  blocks: [
    { h: "Wat iets een agent maakt" },
    {
      p: "In de klassieke definitie uit het leerboek is een **agent** alles wat zijn omgeving waarneemt en erop inwerkt, zo gekozen dat het goed scoort op een maat voor prestatie [@russell2021aima]. Een thermostaat past daarin; een schaakprogramma ook. Nieuw is dat het beslissende deel nu een groot taalmodel is, met brede kennis en het vermogen om instructies in gewone taal te volgen.",
    },
    {
      p: "Een moderne LLM-agent heeft vier delen. Het **model** beslist wat er nu moet gebeuren. **Tools** laten het handelen: code draaien, zoeken, bestanden lezen en schrijven, een API aanroepen. De **omgeving** is alles wat de tools raken, en die antwoordt terug. De **harness** (soms scaffold genoemd) is het programma rond het model: het stuurt de context naar het model, voert de tools uit waar het model om vraagt, zet de resultaten terug en beslist wanneer het stopt. Het volgende hoofdstuk gaat over de harness.",
    },
    {
      cards: [
        { title: "Model", text: "Leest de hele context en schrijft óf een antwoord óf een verzoek om een tool te gebruiken." },
        { title: "Tools", text: "Aan het model beschreven met naam, doel en parameters (vaak als JSON Schema). Het model schrijft de aanroep; het voert zelf nooit iets uit." },
        { title: "Omgeving", text: "Bestanden, een browser, een database, andere mensen. Die verandert, en kan de agent verrassen." },
        { title: "Harness", text: "De loop: het model aanroepen, tools uitvoeren, resultaten toevoegen, grenzen en rechten controleren, herhalen." },
      ],
    },

    { h: "De agent-loop" },
    {
      p: "Het ReAct-patroon maakte deze loop populair: het model wisselt **redeneren** (opschrijven wat het denkt) af met **handelen** (een tool aanroepen), en elk toolresultaat wordt een **observatie** die de volgende stap kan gebruiken [@yao2022react]. Modellen worden nu getraind om toolaanroepen in een vast formaat te schrijven en zelf te beslissen wanneer een tool helpt [@schick2023]. De loop eindigt als het model een antwoord schrijft zonder toolaanroep, of als het budget van de harness op is.",
    },
    {
      widget: "agentloop",
      title: "Stap door een programmeeragent",
      tryThis: [
        "Druk op **Volgende stap** en kijk welk deel van de loop actief is. Tel hoe vaak het model wordt aangeroepen.",
        "Let op *Tokens gelezen in totaal*: elke aanroep leest de hele context opnieuw. Waarom groeit dat sneller dan de context zelf?",
        "Zet **Een tool faalt één keer** aan. De agent moet de fout opmerken en iets anders proberen. Waar zou een zwakkere agent de mist ingaan?",
        "Zet **De agent controleert zijn werk** uit en loop door tot het einde. De agent zegt dat hij klaar is, en dat klopt niet. Welke regel in de harness of de systeemprompt zou dit voorkomen?",
      ],
    },
    {
      note: "Het model in de loop is hetzelfde soort model als in een chat. Wat verandert, is dat zijn uitvoer **gevolgen heeft**, en dat het vele stappen werkt met weinig menselijke controle. Bijna alles in deze cursus volgt uit die twee feiten.",
      kind: "key",
    },

    { h: "Workflows en agents" },
    {
      p: "Niet elk systeem dat een taalmodel gebruikt, hoeft een agent te zijn. Een nuttig onderscheid [@anthropic2024agents]: in een **workflow** bepaalt het programma de stappen en roept het het model aan op vaste punten (eerst samenvatten, dan vertalen, dan controleren). In een **agent** bepaalt het model de stappen zelf. Workflows zijn goedkoper, sneller en makkelijker te testen; agents zijn flexibel en kunnen taken aan die niemand had voorzien. Goede praktijk is beginnen met het eenvoudigste dat werkt, en het model pas meer vrijheid geven als dat nodig is.",
    },
    {
      table: {
        caption: "Veelgebruikte patronen, van vast naar vrij",
        head: ["Patroon", "Wie de stappen bepaalt", "Voorbeeld"],
        rows: [
          ["Promptketen", "de programmeur", "een opzet schrijven, die controleren, dan de tekst schrijven"],
          ["Router", "het model kiest een van een paar vaste paden", "een vraag doorsturen naar facturatie, technische ondersteuning of verkoop"],
          ["Orchestrator en workers", "een model splitst de taak, andere modelaanroepen doen de delen", "tien bestanden wijzigen, één worker per bestand"],
          ["Evaluator–optimizer", "het ene model schrijft, een ander geeft kritiek, herhalen", "vertalen met een beoordelaar"],
          ["Autonome agent", "het model, stap voor stap, met tools", "een bug repareren in een onbekende codebase"],
        ],
      },
    },

    { h: "Plannen, reflectie en geheugen" },
    {
      p: "Drie ideeën komen terug in de meeste ontwerpen van agents. **Plannen**: schrijf een plan op voordat je handelt, en pas het aan als een observatie het tegenspreekt. **Reflectie**: schrijf na een mislukking een korte les op (\"de tests staan in tests/, niet in test/\") en houd die in de context voor de volgende poging; Reflexion liet zien dat deze feedback in woorden latere pogingen verbetert zonder gewichten te veranderen [@shinn2023]. **Geheugen**: sla wat geleerd is op buiten het contextvenster (in bestanden of een database) en haal het op als het nodig is. *Generative agents* simuleerde een klein dorp vol personages die zich dingen herinnerden, erover nadachten en hun dagen planden [@park2023]; *Voyager* liet een agent in Minecraft een groeiende bibliotheek van vaardigheden bouwen, geschreven als code [@wang2023voyager]. Een overzichtsartikel verzamelt nog veel meer ontwerpen [@wang2023survey].",
    },
    {
      note: "Geen van deze trucs verandert het model. Ze veranderen wat er in zijn context staat. Dat is tegelijk hun kracht (goedkoop, snel, geen training) en hun grens (het model moet nog steeds lezen en gebruiken wat er staat).",
      kind: "think",
    },

    { h: "Waarom lange taken moeilijk zijn" },
    {
      p: "Een taak van veel stappen mislukt als één stap flink misgaat. Als elke stap goed gaat met kans *p*, gaat een taak van *n* onafhankelijke stappen goed met kans *pⁿ*: 95 % per stap klinkt goed, maar 95 % tot de macht 20 is maar 36 %. Werk controleren helpt veel, want een fout die wordt opgemerkt, kan worden hersteld.",
    },
    {
      widget: "compound",
      title: "Fouten stapelen zich op over veel stappen",
      tryThis: [
        "Zet controle uit en zoek welk succes per stap nodig is om een taak van 20 stappen in 90 % van de gevallen te laten slagen.",
        "Zet het opmerken van fouten aan (zeg 70 %) met één nieuwe poging. Hoeveel stappen kan de agent nu zetten voordat de helft van alle taken mislukt?",
        "Echte stappen zijn niet onafhankelijk: de ene fout veroorzaakt vaak de volgende. Maakt dat de kromme beter of slechter dan in dit model?",
      ],
    },
    {
      p: "Dit eenvoudige beeld past bij een echte meting. METR mat de lengte van taken (in de tijd die een ervaren mens nodig heeft) die agents in de helft van de gevallen afmaken; het succes daalt gestaag naarmate taken langer worden, en de lengte die agents aankunnen is ongeveer elke zeven maanden verdubbeld [@kwa2025]. Hoofdstuk 11 kijkt naar die trend en hoeveel je erop kunt vertrouwen. Benchmarks zoals SWE-bench, met echte issues uit opensourceprojecten, zijn hoe zulke vooruitgang wordt gemeten [@jimenez2023].",
    },

    { h: "Wat er verandert als modellen handelen" },
    {
      p: "De fouten van een agent zijn niet meer alleen verkeerde woorden: het zijn verwijderde bestanden, verstuurde e-mails en uitgegeven geld. Agents draaien ook langer met minder toezicht, en ze kunnen op doelen worden gericht die hun gebruikers niet helemaal hebben vastgelegd. Onderzoekers stellen dat de schade groeit met hoe **agentic** een systeem is: hoeveel het zelf doelen nastreeft, over lange tijd, met directe gevolgen in de wereld, terwijl zijn gedrag moeilijk te voorspellen is [@chan2023]. Praktische voorstellen zijn onder meer: nagaan of een taak überhaupt geschikt is voor een agent, beperken welke acties hij kan nemen, zijn acties zichtbaar en traceerbaar maken, ervoor zorgen dat een mens hem kan onderbreken, en hem kunnen uitschakelen [@shavit2023].",
    },
    {
      list: [
        "**Fouten worden acties**: een verkeerde gok kan nu de wereld veranderen, soms onomkeerbaar.",
        "**Minder toezicht per beslissing**: iemand keurt de taak misschien één keer goed, en daarna zet de agent honderden stappen.",
        "**Nieuw aanvalsoppervlak**: alles wat de agent leest, kan proberen hem instructies te geven (hoofdstuk 4).",
        "**Veel agents samen**: agents die onderhandelen, concurreren of samenspannen met andere agents brengen hun eigen problemen mee, van slechte coördinatie tot heimelijke afspraken [@hammond2025].",
      ],
    },
    {
      note: [
        "Een agent boekt vluchten voor zijn gebruiker. Hij vindt een veel goedkoper ticket op een site waar je een account moet aanmaken en akkoord moet gaan met gebruiksvoorwaarden die de gebruiker nooit heeft gezien.",
        "Moet de agent doorgaan? Waarmee mag hij namens iemand anders akkoord gaan, en wie is verantwoordelijk als het misgaat?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "Wat doet de harness van een agent?",
          options: [
            "Hij traint de gewichten van het model tijdens de taak.",
            "Hij draait de loop: stuurt de context naar het model, voert de tools uit waar het om vraagt, en voegt de resultaten toe aan de context.",
            "Het is de tool die het model gebruikt om op het web te zoeken.",
            "Hij controleert de grammatica van het model voordat een antwoord wordt getoond.",
          ],
          answer: 1,
          explain: "Het model schrijft alleen tekst, zoals een toolaanroep. De harness maakt daar een actie van en geeft het resultaat terug. Aan de gewichten verandert tijdens een run niets.",
        },
        {
          q: "Waar komt in een agent in ReAct-stijl een observatie vandaan?",
          options: ["Uit het eigen redeneren van het model", "Uit het resultaat van een toolaanroep, toegevoegd aan de context", "Uit de trainingsdata", "Van de gebruiker, na elke stap"],
          answer: 1,
          explain: "Redeneren, handelen, observeren: de observatie is wat de omgeving op de actie antwoordde [@yao2022react].",
        },
        {
          q: "Elke stap van een taak van 30 stappen gaat goed met kans 0,97, onafhankelijk van elkaar. Hoe groot is ongeveer de kans dat de hele taak slaagt?",
          options: ["Ongeveer 97 %", "Ongeveer 75 %", "Ongeveer 40 %", "Ongeveer 3 %"],
          answer: 2,
          explain: "0,97³⁰ ≈ 0,40. Kleine foutkansen tellen op over lange taken; daarom zijn controleren en herstellen zo belangrijk voor agents.",
        },
        {
          q: "Wanneer is een vaste workflow meestal een betere keuze dan een autonome agent?",
          options: [
            "Als de stappen vooraf bekend zijn en de taak goedkoop, snel en voorspelbaar moet zijn",
            "Als niemand weet welke stappen de taak nodig heeft",
            "Nooit: agents zijn altijd beter",
            "Alleen als het model heel klein is",
          ],
          answer: 0,
          explain: "Workflows zijn makkelijker te testen en goedkoper; geef het model alleen de vrijheid om zijn eigen stappen te kiezen als de taak dat nodig heeft [@anthropic2024agents].",
        },
        {
          q: "Reflexion verbetert de latere pogingen van een agent door …",
          options: [
            "'s nachts de gewichten op zijn fouten te trainen",
            "korte lessen uit mislukkingen in zijn context te schrijven voor de volgende poging",
            "het model groter te maken",
            "tools te verwijderen die faalden",
          ],
          answer: 1,
          explain: "De lessen zijn tekst in de context: \"verbal reinforcement\", zonder verandering aan de gewichten [@shinn2023].",
        },
      ],
    },
  ],
});
