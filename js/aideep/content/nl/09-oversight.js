/* Dutch version of ../09-oversight.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/09-oversight.js: chapter 9, supervising systems that may know more than we do: scalable
   oversight (debate, recursive reward modelling, iterated amplification, sandwiching),
   weak-to-strong generalisation, and AI control (trusted monitoring, auditing, deferring). */
window.AI = window.AI || {};

AI.chapters.push({
  id: "oversight",
  title: "Toezicht en controle",
  summary: "Hoe een zwakkere toezichthouder een sterker systeem kan controleren, en hoe je veilig blijft, zelfs als een model niet aligned is.",
  minutes: 45,
  intro:
    "Leren van menselijke feedback (hoofdstuk 7) werkt alleen als mensen goede antwoorden van slechte kunnen onderscheiden. Wat gebeurt er als een model code schrijft die te lang is om na te kijken, of discussieert over een vakgebied dat de beoordelaars niet kennen? Dit hoofdstuk bekijkt twee antwoorden. **Schaalbaar toezicht** (scalable oversight) probeert menselijk oordeel verder te laten reiken. **AI-controle** (AI control) vraagt hoe je veilig blijft, zelfs als het model stiekem tegen ons werkt.",
  blocks: [
    { h: "Het toezichtprobleem" },
    {
      p: "Toezicht wordt moeilijker naarmate modellen capabeler worden: beoordelaars missen subtiele bugs, kunnen beweringen over onderzoek niet nagaan, en laten zich overtuigen door zelfverzekerde foute antwoorden. Trainen op hun oordelen beloont dan antwoorden die voor hen goed *lijken*. Concreet onderzoek naar dit probleem begon met voorstellen in een artikel uit 2016 [@amodei2016]; sindsdien zijn er verschillende aanpakken ontwikkeld.",
    },

    { h: "Debat" },
    {
      p: "Bij **debat** verdedigen twee AI-systemen tegengestelde kanten voor een menselijke rechter. De hoop is dat overtuigend liegen moeilijker is dan een leugen weerleggen: elke debater heeft er belang bij de fouten van de ander aan te wijzen, dus de rechter hoeft alleen het ene belangrijkste meningsverschil te beoordelen, niet het hele betoog [@irving2018]. In termen van complexiteitstheorie kan een rechter die alleen kleine stappen kan controleren, via debat veel moeilijkere vragen beslissen.",
    },
    {
      widget: "debate",
      title: "Vind de leugen met één controle",
      tryThis: [
        "Twee debaters zijn het oneens over het totaal van 16 getallen. Je kunt maar één optelling zelf controleren. Als je er willekeurig een koos, hoe groot zou je kans dan zijn om de leugenaar te betrappen?",
        "Vraag naar de helften. Over minstens één moeten ze het oneens zijn. Volg dat meningsverschil naar beneden. Hoeveel vragen had je nodig?",
        "Begin een nieuw debat en speel opnieuw. Is het altijd hetzelfde aantal vragen? Waarom?",
        "Dit werkt omdat elke bewering kan worden opgesplitst in kleinere beweringen die te controleren zijn. Welke soorten vragen in het echte leven kun je niet zo opsplitsen?",
      ],
    },
    {
      p: "Experimenten met echte modellen gaven gemengde maar bemoedigende resultaten. In één studie beantwoordden rechters die een verhaal zelf niet konden lezen, vragen erover nauwkeuriger als twee modellen debatteerden dan als één model alleen argumenteerde, en meer nog als de debaters overtuigender waren [@khan2024].",
    },

    { h: "Taken opsplitsen" },
    {
      list: [
        "**Recursive reward modelling**: gebruik AI-assistenten, getraind met toezicht op makkelijkere taken, om mensen te helpen moeilijkere taken te beoordelen, en herhaal [@leike2018].",
        "**Iterated amplification**: iemand die veel kopieën van het huidige model kan aanroepen voor hulp bij deelvragen, is sterker dan elk van beide alleen; train het model om dat team te imiteren, en herhaal [@christiano2018ida].",
        "**Sandwiching**: om zulke methoden nu te testen, kies je taken waarin het model beter is dan gewone mensen maar slechter dan experts. Kunnen niet-experts, met hulp van de methode, net zo goed toezicht houden op het model als experts zouden doen [@bowman2022]?",
      ],
    },

    { h: "Generalisatie van zwak naar sterk" },
    {
      p: "Eén manier om het toekomstige probleem nu al te bestuderen: gebruik een **klein** model om toezicht te houden op een **groot** model. OpenAI finetunede modellen van het niveau van GPT-4 op labels die waren gemaakt door veel kleinere modellen. De sterke leerlingen deden het beter dan hun zwakke leraren en overbrugden een deel van het verschil met trainen op echte labels, dus ze kopieerden niet gewoon de fouten van de leraren. Maar ze overbrugden lang niet alles [@burns2023]. Als toekomstige mensen de zwakke leraren zijn, is dat resterende verschil het probleem.",
    },

    { h: "AI-controle: veiligheid zonder vertrouwen" },
    {
      p: "Alignment probeert een model de juiste dingen te laten *willen*. **AI-controle** neemt een ander standpunt in: neem aan dat het capabelste model misschien niet aligned is en schade probeert aan te richten, en ontwerp de inzet zo dat het niet kan slagen, zelfs als het dat probeert [@greenblatt2024control]. Controle wordt geëvalueerd als een beveiligingssysteem: een **red team** speelt het model en zoekt de beste aanval; een **blue team** ontwerpt het protocol.",
    },
    {
      p: "In de oorspronkelijke experimenten lost een sterk, onbetrouwbaar model (GPT-4) programmeerproblemen op, en stopt er misschien achterdeuren in (code die de tests doorstaat maar faalt op een geheime invoer). Het blauwe team heeft een zwakker **vertrouwd** model (GPT-3.5) en een klein budget aan vertrouwd menselijk werk. Een eenvoudig protocol: het vertrouwde model beoordeelt hoe verdacht elke oplossing eruitziet; mensen **controleren** de paar meest verdachte; voor de volgende meest verdachte gebruikt het protocol in plaats daarvan de eigen (slechtere) oplossing van het vertrouwde model (**uitwijken naar het vertrouwde model**, defer to trusted).",
    },
    {
      widget: "control",
      title: "Draai een controleprotocol tegen een red team",
      tryThis: [
        "Wat is het beste plan van het rode team met de standaardinstellingen: veel achterdeuren of heel weinig? Waarom?",
        "Zet *uitwijken* op **0 %**. Hoe veilig is het protocol met alleen controleren? Verhoog het nu stap voor stap. Wat kost elke stap aan bruikbaarheid?",
        "Kijk naar de grafiek van veiligheid tegen bruikbaarheid. Waar zou je het protocol instellen als één achterdeur in productie een ramp zou zijn?",
        "Maak de vertrouwde monitor beter (verhoog d). Wat helpt meer: een betere monitor, of twee keer zoveel controlebudget?",
      ],
    },
    {
      p: "Controle heeft een aantrekkelijke eigenschap: het vereist niet dat alignment is opgelost of dat we de binnenkant van het model begrijpen. Het vereist dat toezicht en controle sterk genoeg zijn vergeleken met het vermogen van het model om er iets langs te smokkelen, en dat wordt waarschijnlijk moeilijker naarmate modellen capabeler worden. De chain of thought van een redeneermodel lezen (hoofdstuk 3) is een van de veelbelovendste signalen voor toezicht die er nu zijn [@korbak2025].",
    },
    {
      note: "Controle en alignment vullen elkaar aan; het zijn geen rivalen. Alignment verlaagt de kans dat een model aanvalt; controle beperkt de schade als het dat doet. Beveiliging werkt op dezelfde manier: je neemt betrouwbare mensen aan en houdt toch logs en sloten bij.",
      kind: "key",
    },
    {
      note: [
        "AI-controle gaat ervan uit dat een AI misschien tegen ons werkt, en behandelt het als een tegenstander.",
        "Is dat een redelijk standpunt tegenover huidige modellen? Verandert dat als modellen misschien eigen belangen hebben (hoofdstuk 12)?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "Waarom kan debat een rechter helpen die het hele betoog niet kan controleren?",
          options: [
            "Omdat de debaters het met elkaar eens zijn",
            "Omdat de eerlijke debater de rechter kan wijzen op de ene stap waar het betoog van de leugenaar faalt",
            "Omdat de rechter de antwoorden ziet",
            "Omdat langere betogen overtuigender zijn",
          ],
          answer: 1,
          explain: "De rechter beoordeelt alleen het belangrijkste meningsverschil [@irving2018].",
        },
        {
          q: "Zestien getallen worden opgeteld in 15 optellingen. Hoeveel vragen heb je hoogstens nodig als je het meningsverschil naar beneden volgt, voor je ene controle?",
          options: ["15", "8", "4", "1"],
          answer: 2,
          explain: "Elke vraag halveert het bereik: 16 → 8 → 4 → 2 → 1 getallen, dus 4 vragen.",
        },
        {
          q: "Wat vonden de experimenten van zwak naar sterk?",
          options: [
            "Sterke leerlingen kopieerden alleen de zwakke leraren",
            "Sterke leerlingen versloegen hun zwakke leraren, maar overbrugden maar een deel van het verschil met echte labels",
            "Zwakke leraren maakten sterke leerlingen slechter dan de leraren",
            "Sterke leerlingen haalden de volledige prestatie",
          ],
          answer: 1,
          explain: "Bemoedigend maar onvolledig [@burns2023].",
        },
        {
          q: "Waar gaat AI-controle van uit?",
          options: [
            "Dat het model aligned is",
            "Dat het model misschien niet aligned is en schade probeert aan te richten",
            "Dat er geen mensen bij betrokken zijn",
            "Dat alle modellen zwak zijn",
          ],
          answer: 1,
          explain: "Het protocol moet veilig zijn, zelfs tegen een model dat het actief probeert te ondermijnen [@greenblatt2024control].",
        },
        {
          q: "Wat betekent *uitwijken naar het vertrouwde model* bij vertrouwd toezicht?",
          options: [
            "Voor elke taak een mens vragen",
            "Voor verdachte oplossingen in plaats daarvan de eigen oplossing van het zwakkere vertrouwde model gebruiken",
            "Het sterke model zichzelf laten controleren",
            "De inzet stoppen",
          ],
          answer: 1,
          explain: "Het gooit wat nuttig werk weg in ruil voor veiligheid: de afweging tussen veiligheid en bruikbaarheid.",
        },
      ],
    },
  ],
});
