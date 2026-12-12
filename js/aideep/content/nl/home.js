/* Dutch version of ../home.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/*
 * content/home.js: the start page of "AI in depth". Texts are plain strings: the Dutch version is
 * content/nl/home.js.
 * See js/ai/app.js for the block types and js/ai/core.js (AI.rich) for the markup.
 */
window.AI = window.AI || {};

AI.home = {
  kicker: "Interactieve cursus, gevorderd",
  intro:
    "Taalmodellen beantwoorden niet meer alleen vragen: ze schrijven en draaien code, browsen op het web en werken urenlang aan een taak. Deze cursus gaat over wat daarvoor nodig is en welke risico's het meebrengt. Hoe is een agent gebouwd, en wat doet het programma rond het model? Waarom helpt langer nadenken? Waarom gelden scaling laws, en waarom generaliseren enorme netwerken überhaupt? Hoe trainen we een model op menselijke voorkeuren, waarom gaat dat op voorspelbare manieren mis, en wat betekent het dat een AI-systeem aligned is? En hoe kunnen we systemen controleren, erin kijken, evalueren en besturen als ze misschien capabeler worden dan de mensen die er toezicht op houden?",
  blocks: [
    { h: "Voordat je begint" },
    {
      p: "Deze cursus bouwt voort op de cursus *Hoe AI leert* op deze site (zie het menu bovenaan). Hij gaat ervan uit dat je weet wat een neuraal netwerk, gradient descent, een taalmodel en attention zijn, en dat je niet bang bent voor een formule af en toe. Elke formule wordt ook in woorden uitgelegd.",
    },
    { h: "Hoe deze cursus werkt" },
    {
      list: [
        "Elk hoofdstuk wisselt uitleg af met **demo's die je kunt veranderen**: een programmeeragent die je kunt laten vastlopen, een contextvenster dat je moet beheren, een beloningsmodel dat je kunt misleiden, een red team waartegen je speelt, een klein netwerk dat meer features opslaat dan het neuronen heeft. Probeer de suggesties onder elke demo.",
        "Getallen tussen vierkante haken, zoals deze [@ngo2022], verwijzen naar de **bronnen** onderaan het hoofdstuk. Alle bronnen staan ook op de [bronnenpagina](#/sources). Veel ervan zijn wetenschappelijke artikelen; de meeste zijn gratis te lezen. Ze zijn bijna allemaal in het Engels.",
        "Een aantal demo's gebruikt verzonnen getallen om een idee duidelijk te laten zien. Dat staat er dan bij. Het effect dat ze tonen is echt; de precieze getallen zijn geen metingen aan een echt model.",
        "Dit vakgebied beweegt snel. Sommige resultaten hier zullen worden ingehaald, en over een aantal vragen zijn serieuze onderzoekers het oneens. Waar dat zo is, zegt het hoofdstuk dat, en geeft het de belangrijkste standpunten.",
      ],
    },
    { h: "Vier delen" },
    {
      cards: [
        { title: "Agents (hoofdstuk 1 tot 4)", text: "Van een model naar een agent; de harness eromheen (context, tools, rechten, sandboxes); redeneren en zoeken tijdens het gebruik; en de beveiliging van agents die onbetrouwbare tekst lezen." },
        { title: "Fundamenten (hoofdstuk 5 en 6)", text: "Scaling laws en wat een loss echt meet; waarom overgeparametriseerde netwerken generaliseren, double descent, grokking en in-context learning." },
        { title: "Alignment (hoofdstuk 7 en 8)", text: "Leren van menselijke voorkeuren en hoe dat misgaat; specification gaming, goal misgeneralisation, instrumentele convergentie en corrigeerbaarheid." },
        { title: "Veiligheid in de praktijk (hoofdstuk 9 tot 12)", text: "Schaalbaar toezicht en AI-controle; interpreteerbaarheid; capaciteiten en risico's evalueren; en beleid." },
      ],
    },
    {
      note: "Hoofdstuk 1 en 2 vormen de basis voor hoofdstuk 3 en 4, en hoofdstuk 7 is de basis voor hoofdstuk 8 en 9. Verder kun je de hoofdstukken los lezen. Hoofdstuk 12 werkt goed als discussieles.",
      kind: "key",
      title: "Volgorde",
    },
    { h: "Verder lezen?" },
    {
      list: [
        "Het standaardleerboek over AI als het bouwen van agents [@russell2021aima], en het gratis leerboek over reinforcement learning [@sutton2018].",
        "Een boek lang betoog over waarom alignment moeilijk is [@russell2019], en een breed, leesbaar overzicht van het vakgebied alignment [@ji2023].",
        "Het International AI Safety Report, geschreven door zo'n honderd experts, over wat AI voor algemene doeleinden kan en welke risico's dat meebrengt [@bengio2025report].",
      ],
    },
  ],
};
