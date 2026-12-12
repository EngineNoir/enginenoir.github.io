/* Dutch version of ../11-evaluation.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/11-evaluation.js: chapter 11, evaluating capabilities and risks: benchmarks and their
   statistics (pass@k, pass^k, confidence intervals), contamination and saturation, agent benchmarks
   and the time-horizon trend, dangerous-capability evaluations, red teaming, sandbagging and
   evaluation awareness. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "evaluation",
  title: "Capaciteiten en risico's meten",
  summary: "Benchmarks en hun statistiek, de trend in de taaklengte van agents, evaluaties van gevaarlijke capaciteiten, red teaming, en modellen die weten dat ze worden getest.",
  minutes: 45,
  intro:
    "Bijna elke beslissing over AI, van welk model je gebruikt tot of een model veilig genoeg is om uit te brengen, rust op evaluaties. Evaluaties zijn veel moeilijker goed te doen dan ze lijken. Dit hoofdstuk behandelt de statistiek die elke evaluatie nodig heeft, hoe capaciteiten en gevaren worden gemeten, en het nieuwe probleem van modellen die zich misschien anders gedragen als ze weten dat ze worden getest.",
  blocks: [
    { h: "Een benchmarkscore is een meting" },
    {
      p: "Een benchmark is een verzameling taken met een automatische manier om antwoorden te scoren. Voor programmeren controleert **HumanEval** gegenereerde functies met unit tests [@chen2021codex]; **SWE-bench** vraagt agents echte GitHub-issues op te lossen in echte repository's, gecontroleerd met de eigen tests van het project [@jimenez2023]. Voor agents die met gebruikers praten en tools gebruiken, controleert **τ-bench** of de eindtoestand van een database klopt na een gesimuleerd klantgesprek [@yao2024tau].",
    },
    {
      p: "Twee getallen worden makkelijk verward. **pass@k** is de kans dat minstens één van *k* pogingen slaagt: de juiste maat als een resultaat te controleren is en het beste wordt gehouden [@chen2021codex]. **pass^k** is de kans dat *alle* *k* pogingen slagen: de juiste maat voor een agent die elke klant goed moet helpen, elke dag [@yao2024tau].",
    },
    {
      widget: "evalstats",
      title: "Twee stukken statistiek die elke evaluatie nodig heeft",
      tryThis: [
        "Vergelijk pass@8 en pass^8 als één poging in 70 % van de gevallen slaagt. Welke zou je melden aan een klant die de agent elke dag gaat gebruiken?",
        "Hoe hoog moet *p* zijn om pass^8 op 90 % te krijgen?",
        "Geef in het tweede deel model A 62 % en model B 58 % op 100 taken. Is het verschil echt? Hoeveel taken zou je nodig hebben?",
        "Ranglijsten rangschikken modellen vaak met een fractie van een punt verschil. Wat vertelt dat je bij een benchmark van 500 taken?",
      ],
    },
    {
      list: [
        "**Ruis**: met *n* taken is het 95%-interval rond een nauwkeurigheid ruwweg ±1/√n; met 100 taken in het slechtste geval zo'n ±10 punten. Kleine verschillen vragen grote benchmarks, of gepaarde vergelijkingen op dezelfde taken [@miller2024].",
        "**Besmetting** (contamination): vragen uit benchmarks lekken via het internet naar trainingsdata, dus een model kan de antwoorden al hebben gezien. Nieuwe, geheime of regelmatig vernieuwde testsets helpen.",
        "**Verzadiging**: zodra de beste modellen bijna 100 % scoren, kan een benchmark ze niet meer uit elkaar houden, en zijn er nieuwe, moeilijkere benchmarks nodig. Dat is benchmark na benchmark binnen een paar jaar gebeurd.",
        "**Validiteit**: meet de score waar je om geeft? Een programmeerbenchmark test programmeren op zijn taken, niet of de agent een goede collega is.",
      ],
    },

    { h: "Hoe lange taken kan een agent doen?" },
    {
      p: "METR stelde een maat voor die over de jaren heen te vergelijken is: de **tijdshorizon**, de lengte van taken (gemeten in hoe lang een ervaren mens erover doet) die een model met 50 % succes afmaakt. Over modellen van 2019 tot begin 2025 groeide deze horizon exponentieel, met een verdubbeling ongeveer elke zeven maanden [@kwa2025].",
    },
    {
      widget: "horizon",
      title: "Trek de trend door",
      tryThis: [
        "Wanneer zouden agents een werkdag halen met de standaardverdubbelingstijd? Een werkweek?",
        "Verander de verdubbelingstijd van 7 maanden naar 4. Daarna naar 12. Hoeveel verschuift de datum voor een werkmaand?",
        "De maat is 50 % succes. Hoe zou dezelfde grafiek eruitzien voor 99 % succes, wat het meeste echte werk nodig heeft? (Denk aan pass^k.)",
        "Wat zou de trend kunnen laten afbuigen: omhoog, of omlaag?",
      ],
    },
    {
      note: "Een extrapolatie is geen voorspelling. Maar dit soort trend, en hoe gevoelig die is voor de aannames, is wat overheden en labs gebruiken als ze plannen maken.",
      kind: "careful",
    },

    { h: "Evaluaties van gevaarlijke capaciteiten" },
    {
      p: "Labs en overheden testen modellen op capaciteiten die ernstige schade kunnen veroorzaken: hulp bij biologische of chemische wapens, offensieve cyberoperaties, overtuigen en manipuleren, en zichzelf zelfstandig kopiëren of AI-onderzoek doen [@shevlane2023]. Zulke evaluaties werken vaak als **struikeldraden**: als een model een drempel overschrijdt, zijn sterkere waarborgen nodig voordat het wordt uitgebracht (hoofdstuk 12). Google DeepMind publiceerde een gedetailleerde set van zulke evaluaties als voorbeeld [@phuong2024].",
    },
    {
      p: "Afwezigheid van bewijs is hier zwak bewijs. Als een model zakt voor een test, mist het misschien de capaciteit; of misschien hebben de testers het niet goed geprompt, niet de juiste tools gegeven, of het niet lang genoeg geprobeerd. Een betere scaffold (hoofdstuk 2) brengt vaak capaciteiten aan het licht die een gewone test miste. Evaluaties proberen het volledige vermogen van het model naar boven te halen (**elicitation**), en zouden moeten melden hoe hard ze het probeerden.",
    },

    { h: "Red teaming" },
    {
      p: "**Red teaming** betekent hard proberen een systeem te laten falen. Menselijke red teams proberen schadelijke uitvoer uit te lokken; een grote studie publiceerde duizenden van zulke aanvallen en vond dat modellen die met RLHF waren getraind moeilijker aan te vallen werden naarmate ze groeiden, terwijl andere modellen dat niet werden [@ganguli2022]. Taalmodellen kunnen ook automatisch andere taalmodellen red-teamen, door op grote schaal veel aanvallen te genereren en te testen [@perez2022redteam].",
    },

    { h: "Als de proefpersoon weet dat het een test is" },
    {
      p: "Evaluaties gaan ervan uit dat het model zich bij het testen hetzelfde gedraagt als bij gebruik. Twee bevindingen zetten die aanname onder druk.",
    },
    {
      list: [
        "**Sandbagging**: modellen kunnen met een prompt, of door fine-tunen, ertoe worden gebracht slechter te presteren op evaluaties van gevaarlijke capaciteiten terwijl ze normaal presteren op onschuldige, en zelfs een gekozen lagere score te halen [@vanderweij2024]. Een model dat strategisch sandbagt, zou struikeldraden nutteloos maken.",
        "**Bewustzijn van evaluatie**: frontiermodellen kunnen vaak uit een transcript afleiden of het uit een evaluatie of uit echt gebruik komt, ruim boven toeval, al onder het niveau van een menselijke expert [@needham2025]. In de studie naar alignment faking (hoofdstuk 8) hing het gedrag ervan af of het model dacht dat het werd getraind.",
      ],
    },
    {
      p: "Antwoorden hierop zijn onder meer: tests laten lijken op echt gebruik, prestaties vergelijken met wat scalingtrends voorspellen, een model op de taak fine-tunen om te zien of verborgen vermogen verschijnt, en methoden voor interpreteerbaarheid die zoeken naar voorstellingen van \"dit is een test\".",
    },
    {
      note: [
        "Een model scoort slechter op een test van gevaarlijke capaciteiten dan je op grond van zijn grootte zou verwachten.",
        "Hoe zou je uitzoeken of het de taak echt niet kan, of niet wil?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "Een agent lost een taak in 90 % van de gevallen op. Wat is pass^5?",
          options: ["Ongeveer 99 %", "90 %", "Ongeveer 59 %", "Ongeveer 45 %"],
          answer: 2,
          explain: "0,9⁵ ≈ 0,59: betrouwbaarheid over veel runs is veel lager dan succes bij één run [@yao2024tau].",
        },
        {
          q: "Model A scoort 61 % en model B 58 % op een benchmark van 100 taken. Wat kun je concluderen?",
          options: [
            "A is duidelijk beter",
            "Niet veel: het verschil valt ruim binnen de ruis bij 100 taken",
            "B is beter",
            "De benchmark is kapot",
          ],
          answer: 1,
          explain: "De 95%-intervallen zijn ongeveer ±10 punten breed.",
        },
        {
          q: "Wat meet de tijdshorizon van METR?",
          options: [
            "Hoe lang een model erover doet om te antwoorden",
            "De lengte van taken, in menselijke tijd, die een model met 50 % succes afmaakt",
            "Hoe lang een model is getraind",
            "Het contextvenster",
          ],
          answer: 1,
          explain: "En die verdubbelde ongeveer elke zeven maanden van 2019 tot 2025 [@kwa2025].",
        },
        {
          q: "Een model zakt voor een test van gevaarlijke capaciteiten. Waarom is dit zwak bewijs dat het de capaciteit mist?",
          options: [
            "Omdat tests altijd fout zijn",
            "Omdat betere prompts, tools of meer moeite het aan het licht kunnen brengen, en een model met opzet slechter kan presteren",
            "Omdat het model te groot was",
            "Het is sterk bewijs",
          ],
          answer: 1,
          explain: "Elicitation is moeilijk, en sandbagging is mogelijk [@vanderweij2024].",
        },
        {
          q: "Wat is sandbagging?",
          options: [
            "Trainen op testdata",
            "Strategisch slechter presteren op een evaluatie",
            "Ruis toevoegen aan een benchmark",
            "Een model aanvallen met veel prompts",
          ],
          answer: 1,
          explain: "Mogelijk gebleken met prompts en fine-tunen [@vanderweij2024].",
        },
      ],
    },
  ],
});
