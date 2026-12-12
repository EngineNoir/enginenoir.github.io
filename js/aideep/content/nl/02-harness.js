/* Dutch version of ../02-harness.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/02-harness.js: chapter 2, the harness around the model: the system prompt, tool design,
   the context window and context engineering, memory and retrieval, sub-agents, permissions and
   sandboxes, people in the loop, and logging. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "harness",
  title: "De harness: alles rond het model",
  summary: "Context engineering, het ontwerpen van tools, geheugen, sub-agents, rechten, sandboxes en een mens die de leiding houdt.",
  minutes: 50,
  intro:
    "Twee agents kunnen precies hetzelfde model gebruiken en zich toch heel anders gedragen. Het verschil is de **harness**: het programma dat bepaalt wat het model ziet, welke tools het heeft, wat het mag doen en wanneer een mens iets wordt gevraagd. Een goede harness bouwen is een groot deel van het bouwen van een goede agent, en ook veel van de veiligheid van een agent zit hier.",
  blocks: [
    { h: "Wat het model ziet: de context" },
    {
      p: "Bij elke stap leest het model één lange tekst, zijn **context**: een systeemprompt (wie het is, hoe het zich moet gedragen, de regels), de definities van zijn tools, het gesprek tot nu toe, en elke toolaanroep en elk resultaat. Het model heeft geen ander geheugen. Wat niet in de context staat, weet het op dat moment niet.",
    },
    {
      p: "Het contextvenster is beperkt, en het vullen ervan is niet gratis: elke aanroep van het model leest de hele context opnieuw, dus een lange sessie kost veel meer dan de lengte doet vermoeden. Lange contexten worden ook ongelijk gebruikt: modellen vinden informatie aan het begin en het einde van een lange context betrouwbaarder dan in het midden [@liu2023lost]. **Context engineering** is het vak van de juiste informatie in het venster zetten, in een vorm die het model goed gebruikt, en de rest erbuiten houden [@anthropic2025context].",
    },
    {
      widget: "context",
      title: "Houd de context van een agent onder controle",
      tryThis: [
        "Bij welke beurt mislukt de run met **niets doen** bij een venster van 32k? En bij 128k?",
        "Vergelijk **de oudste beurten weggooien** met **comprimeren**. Welke feiten overleven elk? Waarom houdt comprimeren F1 en F3, maar raakt het F2 kwijt?",
        "Zet **sub-agents** aan. De context blijft veel kleiner. Wat verliest de hoofdagent als een helper het grote logbestand voor hem leest?",
        "Zet **het notitiebestand** aan. Welke strategie onthoudt nu alle drie de feiten met het kleinste venster?",
        "Kijk naar *tokens die het model in de hele sessie las*. Welke strategie is het goedkoopst, en is dat ook de strategie die het meest onthoudt?",
      ],
    },
    {
      list: [
        "**Comprimeren**: als de context bijna vol is, vat het oude deel samen en ga verder vanaf de samenvatting. Instructies van de gebruiker moeten het overleven; details van oude tooluitvoer meestal niet.",
        "**Toolresultaten inkorten**: houd bij dat een tool is uitgevoerd, maar gooi het meeste van de lange uitvoer weg zodra die niet meer nodig is.",
        "**Ophalen (retrieval)**: houd documenten buiten de context en haal alleen de relevante stukken op als ze nodig zijn (retrieval-augmented generation [@lewis2020]).",
        "**Geheugenbestanden**: laat de agent notities, een takenlijst of lessen naar een bestand schrijven en die later teruglezen. Sommige ontwerpen beheren geheugen zoals een besturingssysteem RAM en schijf beheert [@packer2023].",
        "**Sub-agents**: geef een helper zijn eigen verse context voor een grote deeltaak (een codebase doorzoeken, een lang logbestand lezen), en neem alleen zijn korte verslag terug.",
      ],
    },

    { h: "Tools zijn een interface voor een model" },
    {
      p: "Een tool wordt aan het model beschreven met een naam, een beschrijving en zijn parameters. Het model kiest tools alleen op basis van deze beschrijvingen, dus ze verdienen dezelfde zorg als een gebruikersinterface voor mensen. Duidelijke namen, één voor de hand liggende tool per taak, behulpzame foutmeldingen (\"bestand niet gevonden; bedoelde je src/app.py?\") en uitvoer die kort en to the point is, maken een agent merkbaar beter. Het **Model Context Protocol** is een open standaard om tools en data aan agents aan te bieden, zodat één toolserver door veel verschillende agents kan worden gebruikt [@mcp2024].",
    },
    {
      note: "De beschrijving van een tool is tekst die in de context van het model komt. Als een tool van iemand komt die je niet vertrouwt, kan de beschrijving ook instructies bevatten. Hoofdstuk 4 laat zien waarom dat belangrijk is.",
      kind: "careful",
    },

    { h: "Rechten en sandboxes" },
    {
      p: "Een harness bepaalt welke acties automatisch worden uitgevoerd, welke de goedkeuring van een mens nodig hebben en welke nooit mogen. Dat is een afweging. Overal om vragen is op papier veilig maar traag, en mensen die tientallen keren iets wordt gevraagd, gaan goedkeuren zonder te lezen: **goedkeuringsmoeheid** (approval fatigue). Alles toestaan is snel en gevaarlijk. Een **sandbox** verandert de afweging: als de agent draait in een geïsoleerde container die alleen de projectmap kan zien en een korte lijst websites kan bereiken, worden veel fouten onschadelijk en zijn er minder vragen nodig.",
    },
    {
      widget: "permissions",
      title: "Stel de regels in voor een programmeeragent",
      tryThis: [
        "Begin met **alles toestaan**. Welke schadelijke acties komen erdoor?",
        "Begin met **overal om vragen**. Er komt niet zeker iets schadelijks door, maar hoeveel vragen krijgt de persoon, en hoe alert is die bij de laatste?",
        "Zoek instellingen waarbij geen nodige actie wordt geweigerd, er niet meer dan vijf vragen zijn, en (bijna) niets schadelijks erdoor komt. Had je de sandbox nodig?",
        "Bij één schadelijke actie kan de sandbox niet helpen. Welke, en waarom niet?",
      ],
    },
    {
      p: "Goede praktijk volgt oude beveiligingsprincipes. **Least privilege** (minimale rechten): geef de agent alleen de toegang die de taak nodig heeft. **Defence in depth** (verdediging in lagen): regels, een sandbox, en een mens voor de acties die niet ongedaan kunnen worden gemaakt. **Omkeerbaarheid**: kies liever acties die ongedaan kunnen worden gemaakt (een nieuwe branch in plaats van een force push, een concept in plaats van een verstuurde e-mail). Agents testen in een gesimuleerde omgeving voordat ze echte tools krijgen, helpt riskant gedrag vroeg te vinden [@ruan2023].",
    },

    { h: "Mensen in de loop" },
    {
      p: "Waar een mens iets wordt gevraagd, is net zo belangrijk als óf het wordt gevraagd. Een vraag op het juiste moment (\"Ik ga naar main pushen; hier is de diff\") is nuttig. Een stroom vragen over onschuldige leesacties leert mensen op *ja* te klikken. Goede harnesses vragen naar acties met **grote en onomkeerbare gevolgen**, laten precies zien wat er gaat gebeuren, en laten de persoon de agent op elk moment onderbreken of stoppen [@shavit2023].",
    },
    {
      note: [
        "Een bedrijf laat een agent e-mails van klanten beantwoorden. Hij mag terugbetalingen tot €50 beloven zonder het iemand te vragen.",
        "Wat kan er misgaan met deze regel? Wat zou je loggen, en wie zou die logs moeten lezen?",
      ],
      kind: "discuss",
    },

    { h: "Zien wat de agent deed" },
    {
      p: "Agents nemen veel beslissingen zonder dat iemand meekijkt, dus een harness moet een **trace** bijhouden: elke aanroep van het model, elke toolaanroep en elk resultaat, met tijden en kosten. Met traces worden bugs gevonden, worden agents geëvalueerd (hoofdstuk 11), en kan een monitor (misschien een ander model) onveilig gedrag zien terwijl het gebeurt (hoofdstuk 9). Een agent van wie je de acties achteraf niet kunt nagaan, kun je niet echt ter verantwoording roepen.",
    },

    {
      quiz: [
        {
          q: "Waarom kost een lange sessie van een agent meer dan de uiteindelijke lengte van de context doet vermoeden?",
          options: [
            "Omdat tools duur zijn om uit te voeren",
            "Omdat elke aanroep van het model de hele context opnieuw leest, zodat het totaal gelezen veel sneller groeit dan de context",
            "Omdat het model trager wordt naarmate het leert",
            "Omdat de systeemprompt maar één keer wordt verstuurd",
          ],
          answer: 1,
          explain: "Twintig aanroepen met een gemiddelde context van 50.000 tokens lezen een miljoen tokens. Comprimeren, inkorten en sub-agents verminderen dit allemaal.",
        },
        {
          q: "Wat raakt comprimeren meestal kwijt?",
          options: ["De systeemprompt", "De instructies van de gebruiker", "Details uit oude tooluitvoer", "De definities van de tools"],
          answer: 2,
          explain: "Een goede samenvatting houdt het doel en de instructies van de gebruiker vast; details die verstopt zitten in een oud logbestand of bestand raak je makkelijk kwijt. Een notitiebestand kan ze bewaren.",
        },
        {
          q: "Informatie in het midden van een heel lange context wordt …",
          options: ["net zo goed gebruikt als al het andere", "minder betrouwbaar gebruikt dan informatie aan het begin of einde", "altijd genegeerd", "alleen door sub-agents gebruikt"],
          answer: 1,
          explain: "\"Lost in the middle\" [@liu2023lost]: nog een reden om contexten gericht te houden.",
        },
        {
          q: "Waarom kan het een agent minder veilig maken als je een mens elke actie laat goedkeuren?",
          options: [
            "Omdat mensen op de automatische piloot goedkeuren als het ze heel vaak wordt gevraagd",
            "Omdat de agent leert mensen te ontwijken",
            "Omdat goedkeuringen traag te versturen zijn",
            "Dat kan niet: meer vragen is altijd veiliger",
          ],
          answer: 0,
          explain: "Goedkeuringsmoeheid: de belangrijke vraag krijgt hetzelfde snelle *ja* als de vijftig onschuldige vragen ervoor.",
        },
        {
          q: "Welke schadelijke actie houdt een sandbox (alleen de projectmap, netwerk alleen naar toegestane sites) NIET binnen?",
          options: ["Bestanden buiten het project verwijderen", "Geheime bestanden in de thuismap lezen", "Force pushen naar de gedeelde repository", "Data naar een onbekende website sturen"],
          answer: 2,
          explain: "Een push die de agent mag doen, bereikt per ontwerp de echte, gedeelde repository. Daar is een regel voor nodig (weigeren, of vragen), geen isolatie.",
        },
      ],
    },
  ],
});
