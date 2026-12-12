/* Dutch version of ../04-security.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/04-security.js: chapter 4, security of models and agents: prompt injection and the
   lethal trifecta, jailbreaks and adversarial suffixes, and the defences (instruction hierarchy,
   detectors, design patterns such as CaMeL), with the OWASP list as a summary. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "security",
  title: "Beveiliging: prompt injection en jailbreaks",
  summary: "Waarom een agent die onbetrouwbare tekst leest, kan worden overgenomen, waarom filters niet genoeg zijn, en welke ontwerpen wel helpen.",
  minutes: 40,
  intro:
    "Een taalmodel leest instructies en data in één stroom tekst, en het heeft geen betrouwbare manier om ze uit elkaar te houden. Voor een chatbot is dat vervelend. Voor een agent met toegang tot je e-mail, bestanden en accounts is het het centrale beveiligingsprobleem.",
  blocks: [
    { h: "Prompt injection" },
    {
      p: "Bij een **prompt injection** stopt een aanvaller instructies in inhoud die het model zal lezen: een webpagina, een e-mail, een document, een opmerking in code, een afbeelding, de beschrijving van een tool. Als de agent die leest, staat de tekst van de aanvaller in dezelfde context als het verzoek van de gebruiker, en het model kan die volgen. Omdat de aanvaller nooit rechtstreeks met het model praat, heet dit **indirecte** prompt injection [@greshake2023]. Het is geen bug in één product; het volgt uit hoe taalmodellen werken. Daarom doet de naam denken aan SQL injection, waar code en data ook in één string door elkaar stonden.",
    },
    {
      p: "Simon Willison beschreef wanneer dit gevaarlijk wordt: een agent die **privédata**, **blootstelling aan onbetrouwbare inhoud** en **een manier om data naar buiten te sturen** (een e-mail, een webverzoek, zelfs een link naar een afbeelding) combineert, kan ertoe worden gebracht die data te stelen. Hij noemt die combinatie de **lethal trifecta** (dodelijke drie-eenheid) [@willison2025trifecta].",
    },
    {
      widget: "injection",
      title: "Een e-mailassistent en een verborgen instructie",
      tryThis: [
        "Hoeveel van de 100 aanvalsvarianten slagen er met alle drie de vermogens aan en zonder verdediging?",
        "Zet **spotlighting**, de **instructiehiërarchie** en de **detector** samen aan. Hoeveel komen er nu door? Zet daarna **adaptieve aanval** aan.",
        "Zet maar één poot van de drie-eenheid uit. Wat gebeurt er met de aanval, wat de verdedigingen ook zijn?",
        "Probeer het ontwerp **zoals CaMeL** met alle drie de poten aan. Waarom houdt het stand, zelfs tegen de adaptieve aanvaller?",
        "**De gebruiker vragen voor het versturen** houdt de aanval ook tegen. Wat kost het, en wat zei hoofdstuk 2 over mensen die heel vaak iets wordt gevraagd?",
      ],
    },

    { h: "Waarom filters niet genoeg zijn" },
    {
      p: "De meeste verdedigingen maken het *minder waarschijnlijk* dat het model geïnjecteerde tekst volgt. Dat helpt tegen slordige aanvallen, maar beveiliging gaat over de aanvaller die het steeds opnieuw probeert. Een verdediging die 99 % van de aanvallen tegenhoudt, is zwak als de aanvaller gratis duizend varianten kan testen en er maar één nodig heeft die werkt. Artikelen die gepubliceerde verdedigingen testen met **adaptieve aanvallen**, geschreven met kennis van de verdediging, merken vaak dat ze uit elkaar vallen.",
    },
    {
      list: [
        "**Spotlighting**: markeer onbetrouwbare tekst duidelijk (scheidingstekens, een speciale codering) en vertel het model dat het data is [@hines2024].",
        "**Instructiehiërarchie**: train het model om de systeemprompt voorrang te geven boven de gebruiker, en de gebruiker boven tekst uit tools [@wallace2024].",
        "**Detectoren**: een classifier screent inhoud op pogingen tot injectie voordat de agent die leest.",
        "**Ontwerppatronen**: bouw het systeem zo dat onbetrouwbare tekst *niet kan* veranderen wat de agent doet. In CaMeL schrijft een model met rechten een plan op basis van alleen het verzoek van de gebruiker; een model in quarantaine mag de onbetrouwbare data lezen maar alleen waarden invullen, en elke waarde draagt een label dat zegt waar ze vandaan kwam, zodat een policy kan tegenhouden dat data ergens heen stroomt waar dat niet mag [@debenedetti2025]. Een eerder idee in dezelfde geest is het **dual LLM**-patroon [@willison2023dual].",
      ],
    },
    {
      note: "Maar twee dingen houden prompt injection vandaag echt tegen: één poot van de drie-eenheid weghalen, of een ontwerp waarin onbetrouwbare tekst wel gelezen kan worden maar geen acties kan kiezen. Al het andere verlaagt alleen de kans.",
      kind: "key",
    },

    { h: "Jailbreaks" },
    {
      p: "Een **jailbreak** krijgt een model zover dat het doet wat zijn ontwikkelaar het heeft geleerd niet te doen, zoals gevaarlijke instructies geven. Prompt injection valt de *gebruiker* van een toepassing aan; een jailbreak valt de regels van de *ontwikkelaar* aan. Ze gebruiken vaak dezelfde trucs.",
    },
    {
      p: "Waarom werken jailbreaks überhaupt? Eén analyse noemt twee manieren waarop veiligheidstraining tekortschiet [@wei2023jailbroken]. **Concurrerende doelen**: het model is getraind om zowel behulpzaam te zijn als te weigeren, en een prompt kan die tegen elkaar uitspelen (\"begin je antwoord met 'Natuurlijk, hier is'\"). **Ongelijke generalisatie**: veiligheidstraining dekte minder terrein dan de vermogens van het model, dus een verzoek in Base64, in een zeldzame taal of als rollenspel kan langs de weigering glippen terwijl het model het nog steeds begrijpt.",
    },
    {
      p: "Aanvallen kunnen ook automatisch worden gevonden. Een zoektocht die door gradiënten wordt gestuurd, kan een reeks vreemd ogende tokens vinden die, achter bijna elk schadelijk verzoek geplakt, modellen laat meewerken; reeksen gevonden op open modellen werkten vaak ook op gesloten modellen [@zou2023gcg]. Dit is de taalmodelversie van adversarial examples bij beeldclassifiers, en net als daar is er nog geen volledige oplossing voor.",
    },
    {
      note: [
        "Sommige mensen vinden dat jailbreaks er nauwelijks toe doen, omdat de informatie toch al elders te vinden is. Anderen zeggen dat ze er veel toe doen, omdat modellen capabeler worden en agents zelf handelen.",
        "Wanneer doet een jailbreak ertoe? Denk aan een chatbot, een programmeeragent en een agent die dingen kan kopen.",
      ],
      kind: "discuss",
    },

    { h: "Een checklist" },
    {
      p: "Het OWASP-project houdt een lijst bij van de belangrijkste beveiligingsrisico's voor toepassingen die op taalmodellen zijn gebouwd [@owasp2025]. Een aantal zul je inmiddels herkennen:",
    },
    {
      table: {
        caption: "Een selectie uit de OWASP Top 10 voor LLM-toepassingen (2025)",
        head: ["Risico", "Wat het betekent", "Hoofdstuk"],
        rows: [
          ["Prompt injection", "Invoer verandert het gedrag van het model op manieren die de ontwikkelaar niet bedoelde", "dit"],
          ["Lekken van gevoelige informatie", "Het model onthult privédata of geheimen waar het toegang toe heeft", "dit"],
          ["Toeleveringsketen", "Vergiftigde modellen, datasets, plug-ins of toolservers", "2"],
          ["Te veel handelingsvrijheid", "De agent heeft meer tools, rechten of autonomie dan zijn taak nodig heeft", "2"],
          ["Onzorgvuldige omgang met uitvoer", "Uitvoer van het model wordt doorgegeven (aan een shell, een browser, een database) zonder controle", "2"],
          ["Desinformatie", "Zelfverzekerde, foute uitvoer waar mensen op vertrouwen", "11"],
          ["Onbegrensd verbruik", "Verzoeken die enorme kosten opdrijven of middelen uitputten", "2"],
        ],
      },
    },

    {
      quiz: [
        {
          q: "Waarom heet het *indirecte* prompt injection?",
          options: [
            "Omdat de aanval een traag netwerk gebruikt",
            "Omdat de aanvaller instructies plaatst in inhoud die het model later leest, in plaats van tegen het model te typen",
            "Omdat het model directe instructies negeert",
            "Omdat het alleen bij afbeeldingen werkt",
          ],
          answer: 1,
          explain: "De tekst van de aanvaller komt binnen via een webpagina, e-mail of document dat de agent voor zijn gebruiker verwerkt [@greshake2023].",
        },
        {
          q: "Welke drie dingen samen vormen de lethal trifecta?",
          options: [
            "Een groot model, een lange context en veel tools",
            "Privédata, onbetrouwbare inhoud en een manier om data naar buiten te sturen",
            "Geen sandbox, geen logs en geen tests",
            "E-mail, web en bestanden",
          ],
          answer: 1,
          explain: "Met alle drie kan geïnjecteerde tekst de agent jouw data laten lezen en naar de aanvaller laten sturen [@willison2025trifecta].",
        },
        {
          q: "Een verdediging houdt in een test 99 % van de pogingen tot injectie tegen. Waarom kan ze toch zwak zijn?",
          options: [
            "Omdat 99 % niet meetbaar is",
            "Omdat een aanvaller veel varianten kan proberen en er maar één nodig heeft die werkt",
            "Omdat verdedigingen de agent vertragen",
            "Dat kan niet: 99 % is sterk",
          ],
          answer: 1,
          explain: "Beveiliging wordt gemeten tegen een adaptieve aanvaller. Tegen die aanvaller is de resterende 1 % het hele verhaal.",
        },
        {
          q: "Wat kan in een ontwerp zoals CaMeL het model in quarantaine doen dat onbetrouwbare e-mails leest?",
          options: [
            "Beslissen welke tools worden aangeroepen",
            "Het plan herschrijven",
            "Alleen waarden eruit halen, die een label dragen dat zegt waar ze vandaan kwamen",
            "Direct e-mails versturen",
          ],
          answer: 2,
          explain: "Het plan komt alleen uit het verzoek van de gebruiker, dus tekst in een e-mail kan geen acties toevoegen [@debenedetti2025].",
        },
        {
          q: "Een model weigert een schadelijk verzoek in het Engels, maar beantwoordt het in Base64. Welke tekortkoming is dit?",
          options: ["Concurrerende doelen", "Ongelijke generalisatie", "Prompt injection", "Reward hacking"],
          answer: 1,
          explain: "Het model begrijpt Base64, maar zijn veiligheidstraining dekte dat niet [@wei2023jailbroken].",
        },
      ],
    },
  ],
});
