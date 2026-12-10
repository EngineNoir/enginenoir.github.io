/* content/09-risks.js: chapter 9, risks and controversies: alignment, data workers, copyright and
   plagiarism, algorithmic bias, hallucination, privacy, energy, and rules. Court cases: the status is
   in the note of each source (js/ai/sources.js), with the date it was checked. */
window.AI = window.AI || {};

(function () {
  const t = (en, nl) => ({ en, nl });

  AI.chapters.push({
    id: "risks",
    title: t("Risks and controversies", "Risico's en controverses"),
    summary: t("Alignment, data workers, copyright and plagiarism, algorithmic bias, energy and rules.", "Alignment, datawerkers, auteursrecht en plagiaat, algoritmische bias, energie en regels."),
    minutes: 50,
    intro: t(
      "AI systems are built by people, from data made by people, and used on people. That brings questions that are not only technical. This chapter collects the main debates, with real cases and sources. Where people disagree, it shows more than one side: make up your own mind.",
      "AI-systemen worden gebouwd door mensen, uit data die door mensen is gemaakt, en worden op mensen toegepast. Dat roept vragen op die niet alleen technisch zijn. Dit hoofdstuk verzamelt de belangrijkste discussies, met echte gevallen en bronnen. Waar mensen het oneens zijn, laat het meer dan één kant zien: vorm je eigen oordeel."
    ),
    blocks: [
      /* ---------------------------------------------------------------- alignment */
      { h: t("Alignment: does it do what we meant?", "Alignment: doet het wat we bedoelden?") },
      {
        p: t(
          "**Alignment** is the problem of making an AI system pursue what people actually intend, and not just the goal that was written down. You saw the small version in chapter 5: the agent with the coin did exactly what its reward said, and nothing that its designer wanted. In 2016 researchers listed concrete ways this goes wrong, such as reward hacking, harmful side effects and unsafe exploration [@amodei2016]. Many real examples have been collected since [@krakovna2020].",
          "**Alignment** is het probleem om een AI-systeem te laten nastreven wat mensen echt bedoelen, en niet alleen het doel dat is opgeschreven. De kleine versie zag je in hoofdstuk 5: de agent met de munt deed precies wat zijn beloning zei, en niets van wat zijn ontwerper wilde. In 2016 zetten onderzoekers concrete manieren op een rij waarop dit misgaat, zoals reward hacking, schadelijke bijwerkingen en onveilig verkennen [@amodei2016]. Sindsdien zijn er veel echte voorbeelden verzameld [@krakovna2020]."
        ),
      },
      {
        p: t(
          "For chat models, the goal is set with human feedback (chapter 5). But people who rate answers prefer answers that *sound* good, are confident and agree with them. A model can learn to please the raters instead of being right or honest. Methods such as written principles [@bai2022] try to make the goals more explicit, but nobody has a complete solution yet.",
          "Bij chatmodellen wordt het doel gezet met menselijke feedback (hoofdstuk 5). Maar mensen die antwoorden beoordelen, geven de voorkeur aan antwoorden die goed *klinken*, zelfverzekerd zijn en hen gelijk geven. Een model kan leren de beoordelaars tevreden te stellen in plaats van gelijk te hebben of eerlijk te zijn. Methoden zoals opgeschreven principes [@bai2022] proberen de doelen explicieter te maken, maar niemand heeft nog een volledige oplossing."
        ),
      },
      {
        note: [
          t(
            "Researchers disagree about **which** risks deserve the most attention. Some, like Stuart Russell, warn that ever more capable systems with the wrong goals could become very hard to control, and argue for designing AI that stays uncertain about what we want [@russell2019]. Others argue that talk about future super-intelligence distracts from harm that is happening now: bias, exploitation of workers, surveillance and concentration of power [@bender2021].",
            "Onderzoekers zijn het oneens over **welke** risico's de meeste aandacht verdienen. Sommigen, zoals Stuart Russell, waarschuwen dat steeds capabelere systemen met de verkeerde doelen heel moeilijk te beheersen kunnen worden, en pleiten voor AI die onzeker blijft over wat wij willen [@russell2019]. Anderen vinden dat praten over toekomstige superintelligentie afleidt van schade die nu al gebeurt: bias, uitbuiting van werkers, surveillance en machtsconcentratie [@bender2021]."
          ),
          t("Many people think both deserve attention. What do you think, and why?", "Veel mensen vinden dat beide aandacht verdienen. Wat vind jij, en waarom?"),
        ],
        kind: "discuss",
      },

      /* ---------------------------------------------------------------- data workers */
      { h: t("The people behind the data", "De mensen achter de data") },
      {
        p: t(
          "Labels, ratings and safety filters are made by people. Much of that work is outsourced to workers in lower-wage countries, through platforms that pay per task, with little security and often without the workers knowing who the client is. Anthropologist Mary Gray and computer scientist Siddharth Suri call this **ghost work** [@gray2019].",
          "Labels, beoordelingen en veiligheidsfilters worden door mensen gemaakt. Veel van dat werk wordt uitbesteed aan werkers in lagelonenlanden, via platforms die per taak betalen, met weinig zekerheid en vaak zonder dat de werkers weten wie de opdrachtgever is. Antropoloog Mary Gray en informaticus Siddharth Suri noemen dit **ghost work** (spookwerk) [@gray2019]."
        ),
      },
      {
        p: t(
          "In 2023 *TIME* reported that, to make ChatGPT less toxic, workers in Kenya employed by the outsourcing company Sama were paid less than $2 an hour to read and label tens of thousands of text passages describing violence, abuse and other extreme content. Several said the work had harmed their mental health [@perrigo2023]. The filters that make chatbots safer for users were built on this work.",
          "In 2023 berichtte *TIME* dat werkers in Kenia, in dienst van het uitbestedingsbedrijf Sama, minder dan $2 per uur kregen om tienduizenden tekstfragmenten over geweld, misbruik en ander extreem materiaal te lezen en te labelen, om ChatGPT minder giftig te maken. Een aantal van hen zei dat het werk hun mentale gezondheid had geschaad [@perrigo2023]. De filters die chatbots veiliger maken voor gebruikers, zijn op dit werk gebouwd."
        ),
      },
      {
        note: t(
          "Who should be responsible for the working conditions of data workers: the AI company, the outsourcing company, or the country where they work? What would fair pay and fair conditions look like?",
          "Wie zou verantwoordelijk moeten zijn voor de arbeidsomstandigheden van datawerkers: het AI-bedrijf, het uitbestedingsbedrijf, of het land waar ze werken? Hoe zouden eerlijk loon en eerlijke omstandigheden eruitzien?"
        ),
        kind: "discuss",
      },

      /* ---------------------------------------------------------------- copyright */
      { h: t("Copyright and plagiarism", "Auteursrecht en plagiaat") },
      {
        p: t(
          "Language and image models are trained on huge collections of text and pictures, largely copied from the internet without asking the makers. Writers, artists, photographers and news organisations argue that this uses their work without permission or payment, to build products that compete with them. AI companies argue that learning patterns from works is allowed, like a person who learns by reading, and that the models do not store copies. Courts in different countries are now deciding, case by case:",
          "Taal- en beeldmodellen worden getraind op enorme verzamelingen tekst en beelden, grotendeels van internet gekopieerd zonder het de makers te vragen. Schrijvers, kunstenaars, fotografen en nieuwsorganisaties vinden dat hun werk zo zonder toestemming of betaling wordt gebruikt, om producten te bouwen die met hen concurreren. AI-bedrijven vinden dat het leren van patronen uit werken mag, zoals een mens die leert door te lezen, en dat de modellen geen kopieën opslaan. Rechters in verschillende landen beslissen nu, zaak voor zaak:"
        ),
      },
      {
        table: {
          head: [t("Case", "Zaak"), t("About", "Waarover"), t("Where it stands", "Stand van zaken")],
          rows: [
            [t("*The New York Times* v. OpenAI and Microsoft (US, from 2023)", "*The New York Times* tegen OpenAI en Microsoft (VS, vanaf 2023)"), t("Millions of news articles used for training; the newspaper showed chatbot answers that repeated its articles almost word for word.", "Miljoenen nieuwsartikelen gebruikt voor training; de krant liet chatbotantwoorden zien die haar artikelen bijna woordelijk herhaalden."), t("Still before the court (no final ruling) [@nyt2023].", "Nog bij de rechter (geen eindvonnis) [@nyt2023].")],
            [t("*Bartz* v. Anthropic (US)", "*Bartz* tegen Anthropic (VS)"), t("Authors sued over books used for training, including books downloaded from pirate sites.", "Schrijvers klaagden aan over boeken die voor training werden gebruikt, ook boeken van piraterijsites."), t("The judge found training on lawfully bought books to be fair use, but not keeping pirated copies; the case was settled for at least $1.5 billion [@bartz2025].", "De rechter vond trainen op legaal gekochte boeken fair use, maar het bewaren van illegale kopieën niet; de zaak werd geschikt voor minstens $1,5 miljard [@bartz2025].")],
            [t("Getty Images v. Stability AI (UK)", "Getty Images tegen Stability AI (VK)"), t("Millions of photos used to train an image generator; some generated images showed a distorted Getty watermark.", "Miljoenen foto's gebruikt om een beeldgenerator te trainen; sommige gemaakte beelden toonden een vervormd Getty-watermerk."), t("Stability AI won most of the copyright claims; Getty won a small part on trademarks [@getty2025].", "Stability AI won de meeste auteursrechtclaims; Getty won een klein deel over merkenrecht [@getty2025].")],
          ],
        },
      },
      {
        p: t(
          "Part of the argument is technical: does a model contain copies? Mostly not, but not never. Researchers extracted hundreds of word-for-word passages from GPT-2's training data, including names, phone numbers and code, by asking the model the right questions [@carlini2021]. Text that appears many times in the training data is more likely to be memorised.",
          "Een deel van de discussie is technisch: bevat een model kopieën? Meestal niet, maar niet nooit. Onderzoekers haalden honderden woordelijke passages uit de trainingsdata van GPT-2, waaronder namen, telefoonnummers en code, door het model de juiste vragen te stellen [@carlini2021]. Tekst die vaak in de trainingsdata voorkomt, wordt eerder onthouden."
        ),
      },
      {
        p: t(
          "**At school** the question is different: when is using AI for an assignment plagiarism? That depends on the rules of your school and teacher. Handing in generated text as your own work, without saying so, usually counts as fraud. And note: tools that claim to *detect* AI-written text are unreliable. In one study, detectors flagged more than half of the essays written by non-native English speakers as AI-generated, while they were written by people [@liang2023]. A detector score alone is no proof.",
          "**Op school** is de vraag een andere: wanneer is AI gebruiken voor een opdracht plagiaat? Dat hangt af van de regels van je school en docent. Gegenereerde tekst inleveren als eigen werk, zonder het te melden, geldt meestal als fraude. En let op: hulpmiddelen die beweren AI-tekst te *herkennen* zijn onbetrouwbaar. In één onderzoek markeerden detectors meer dan de helft van de essays van niet-moedertaalsprekers van het Engels als AI-tekst, terwijl ze door mensen waren geschreven [@liang2023]. Een detectorscore alleen is geen bewijs."
        ),
      },

      /* ---------------------------------------------------------------- bias */
      { h: t("Algorithmic bias: unfair by design or by data", "Algoritmische bias: oneerlijk door ontwerp of door data") },
      {
        p: t(
          "Chapter 4 showed how a model can work worse for a group that was rare in its training data. In the real world the consequences can be serious, especially when models help decide about benefits, policing, hiring or healthcare. A survey of the many forms of bias is in [@mehrabi2021].",
          "Hoofdstuk 4 liet zien hoe een model slechter kan werken voor een groep die zeldzaam was in de trainingsdata. In de echte wereld kunnen de gevolgen ernstig zijn, vooral als modellen meebeslissen over uitkeringen, politie, sollicitaties of zorg. Een overzicht van de vele vormen van bias staat in [@mehrabi2021]."
        ),
      },
      {
        cards: [
          {
            title: t("The childcare benefits scandal (NL)", "De toeslagenaffaire (NL)"),
            text: t(
              "The Dutch tax authority wrongly treated tens of thousands of parents as fraudsters and demanded large sums back, ruining many families. A risk-scoring model used **Dutch nationality yes/no** as a risk factor, and people with a migration background were hit hard. The government resigned in January 2021 [@amnesty2021].",
              "De Belastingdienst behandelde tienduizenden ouders ten onrechte als fraudeurs en eiste grote bedragen terug, waardoor veel gezinnen kapot gingen. Een risicomodel gebruikte **Nederlandse nationaliteit ja/nee** als risicofactor, en mensen met een migratieachtergrond werden hard geraakt. Het kabinet trad in januari 2021 af [@amnesty2021]."
            ),
          },
          {
            title: t("COMPAS (US)", "COMPAS (VS)"),
            text: t(
              "A risk score that helps judges decide on bail. ProPublica found that Black defendants who did *not* reoffend were almost twice as likely as white defendants to have been labelled high-risk [@angwin2016]. The maker answered that the scores were equally accurate for both groups. Both can be true: when groups differ in base rates, these fairness measures cannot all be met at once [@kleinberg2016].",
              "Een risicoscore die rechters helpt beslissen over voorlopige vrijlating. ProPublica ontdekte dat zwarte verdachten die *niet* opnieuw in de fout gingen bijna twee keer zo vaak als witte verdachten als hoog risico waren aangemerkt [@angwin2016]. De maker antwoordde dat de scores voor beide groepen even nauwkeurig waren. Beide kunnen waar zijn: als groepen verschillen in basiskans, kunnen deze eerlijkheidsmaten niet allemaal tegelijk gehaald worden [@kleinberg2016]."
            ),
          },
          {
            title: t("Health care (US)", "Zorg (VS)"),
            text: t(
              "An algorithm used for millions of patients picked people for extra care based on predicted healthcare **costs**. Because less had been spent on Black patients with the same needs, they had to be much sicker to be selected [@obermeyer2019].",
              "Een algoritme dat voor miljoenen patiënten werd gebruikt, koos mensen voor extra zorg op basis van voorspelde zorg**kosten**. Omdat er aan zwarte patiënten met dezelfde behoefte minder was uitgegeven, moesten zij veel zieker zijn om gekozen te worden [@obermeyer2019]."
            ),
          },
          {
            title: t("Faces (worldwide)", "Gezichten (wereldwijd)"),
            text: t(
              "Commercial face-analysis systems made by far the most mistakes for darker-skinned women [@buolamwini2018]. Language models absorb stereotypes from their training text too [@bender2021].",
              "Commerciële systemen voor gezichtsanalyse maakten veruit de meeste fouten bij vrouwen met een donkere huid [@buolamwini2018]. Taalmodellen nemen ook stereotypen over uit hun trainingstekst [@bender2021]."
            ),
          },
        ],
      },
      {
        note: t(
          "The COMPAS debate shows that “fair” has more than one mathematical meaning, and that you cannot always have all of them. Choosing between them is not a technical decision but a moral and political one. Who should make it?",
          "Het COMPAS-debat laat zien dat “eerlijk” meer dan één wiskundige betekenis heeft, en dat je ze niet altijd allemaal kunt hebben. Daartussen kiezen is geen technische beslissing maar een morele en politieke. Wie zou die moeten nemen?"
        ),
        kind: "discuss",
      },

      /* ---------------------------------------------------------------- hallucination, privacy, energy */
      { h: t("Made-up facts, privacy and energy", "Verzonnen feiten, privacy en energie") },
      {
        p: t(
          "**Hallucination.** Language models produce text that is likely, not text that is checked (chapter 6). They can invent sources, quotes, court cases and facts, in a confident tone [@ji2023]. Use them as a starting point, not as a source: check claims somewhere else.",
          "**Hallucinatie.** Taalmodellen maken tekst die waarschijnlijk is, niet tekst die gecontroleerd is (hoofdstuk 6). Ze kunnen bronnen, citaten, rechtszaken en feiten verzinnen, op zelfverzekerde toon [@ji2023]. Gebruik ze als beginpunt, niet als bron: controleer beweringen ergens anders."
        ),
      },
      {
        p: t(
          "**Privacy.** Whatever was in the training data can sometimes come out again, including personal data [@carlini2021]. And what you type into a chatbot may be stored and, depending on the service and settings, used to train future models. Don't paste in personal data about yourself or others.",
          "**Privacy.** Wat in de trainingsdata zat, kan er soms weer uitkomen, ook persoonsgegevens [@carlini2021]. En wat je in een chatbot typt, kan worden opgeslagen en, afhankelijk van de dienst en de instellingen, gebruikt om toekomstige modellen te trainen. Plak geen persoonsgegevens over jezelf of anderen erin."
        ),
      },
      {
        p: t(
          "**Energy and water.** Training large models takes a great deal of electricity. In 2019, one extreme experiment that searched through many model designs was estimated to emit about as much CO₂ as five cars over their entire lifetime [@strubell2019]. Using the models costs energy too, every time: generating text or images costs much more energy per task than a small model made for one task [@luccioni2024]. Data centres also use water for cooling. The exact numbers for today's largest models are mostly not published.",
          "**Energie en water.** Grote modellen trainen kost heel veel elektriciteit. In 2019 werd van één extreem experiment, dat veel modelontwerpen doorzocht, geschat dat het ongeveer evenveel CO₂ uitstootte als vijf auto's in hun hele levensduur [@strubell2019]. De modellen gebruiken kost ook energie, elke keer weer: tekst of beelden genereren kost per taak veel meer energie dan een klein model dat voor één taak gemaakt is [@luccioni2024]. Datacenters gebruiken ook water voor koeling. De precieze cijfers voor de grootste modellen van nu worden meestal niet gepubliceerd."
        ),
      },

      /* ---------------------------------------------------------------- rules */
      { h: t("Rules: the EU AI Act", "Regels: de Europese AI-verordening") },
      {
        p: t(
          "The European Union adopted the **AI Act** in 2024, the first broad law on AI [@euaiact2024]. It sorts uses by risk. Some uses are **banned**, such as social scoring by governments and AI that manipulates people in harmful ways. **High-risk** uses, such as AI in education, hiring, credit, benefits and law enforcement, must meet requirements for data quality, documentation, human oversight and accuracy. For chatbots and generated media, people must be told they are dealing with AI. The rules apply in phases from 2025 onwards; check the current timetable, as the EU has proposed changes to some deadlines.",
          "De Europese Unie nam in 2024 de **AI-verordening** (AI Act) aan, de eerste brede wet over AI [@euaiact2024]. Die deelt toepassingen in naar risico. Sommige toepassingen zijn **verboden**, zoals sociale scores door overheden en AI die mensen op schadelijke wijze manipuleert. Toepassingen met **hoog risico**, zoals AI in onderwijs, sollicitaties, kredietverlening, uitkeringen en opsporing, moeten voldoen aan eisen voor datakwaliteit, documentatie, menselijk toezicht en nauwkeurigheid. Bij chatbots en gegenereerde media moeten mensen te horen krijgen dat ze met AI te maken hebben. De regels gaan vanaf 2025 in fasen in; controleer het actuele tijdpad, want de EU heeft wijzigingen in sommige termijnen voorgesteld."
        ),
      },

      /* ---------------------------------------------------------------- discussion */
      { h: t("Questions for discussion", "Vragen voor een discussie") },
      {
        ordered: true,
        list: [
          t("Your school wants to use AI to flag students who might drop out. List what could go wrong, using chapters 4 and 9. Under what conditions, if any, would you agree?", "Je school wil AI gebruiken om leerlingen aan te wijzen die misschien uitvallen. Noem wat er mis kan gaan, met hoofdstuk 4 en 9. Onder welke voorwaarden zou je akkoord gaan, als je dat al zou doen?"),
          t("Should artists and writers be asked for permission, or be paid, when their work is used to train a model? What would change if they were?", "Moeten kunstenaars en schrijvers om toestemming gevraagd worden, of betaald worden, als hun werk gebruikt wordt om een model te trainen? Wat zou er veranderen als dat zo was?"),
          t("A teacher's AI detector says your essay is 90% AI-written, but you wrote it yourself. What should happen next? What does the study by Liang and colleagues say about this?", "De AI-detector van een docent zegt dat je essay voor 90% door AI geschreven is, maar je hebt het zelf geschreven. Wat moet er nu gebeuren? Wat zegt het onderzoek van Liang en collega's hierover?"),
          t("Is it a problem that only a few large companies can afford to train the biggest models? Why, or why not?", "Is het een probleem dat maar een paar grote bedrijven het zich kunnen veroorloven om de grootste modellen te trainen? Waarom wel of niet?"),
          t("Pick one risk from this chapter. Who is harmed, who benefits, and who decides?", "Kies één risico uit dit hoofdstuk. Wie wordt benadeeld, wie heeft er voordeel van, en wie beslist?"),
        ],
      },
      {
        quiz: [
          {
            q: t("What is the alignment problem, in one sentence?", "Wat is het alignmentprobleem, in één zin?"),
            options: t(["AI systems are not yet fast enough", "Getting an AI system to pursue what people actually intend, not just the goal that was written down", "Making AI available in every language"], ["AI-systemen zijn nog niet snel genoeg", "Een AI-systeem laten nastreven wat mensen echt bedoelen, niet alleen het doel dat is opgeschreven", "AI in elke taal beschikbaar maken"]),
            answer: 1,
            explain: t("The coin in chapter 5 is the small version of this problem.", "De munt in hoofdstuk 5 is de kleine versie van dit probleem."),
          },
          {
            q: t("Why is an AI-detector score not enough to accuse someone of fraud?", "Waarom is een AI-detectorscore niet genoeg om iemand van fraude te beschuldigen?"),
            options: t(["Detectors are always right, but slow", "Detectors make many mistakes, and more often wrongly flag text by non-native writers", "Detectors only work in English"], ["Detectors hebben altijd gelijk, maar zijn traag", "Detectors maken veel fouten, en wijzen tekst van niet-moedertaalschrijvers vaker ten onrechte aan", "Detectors werken alleen in het Engels"]),
            answer: 1,
            explain: t("See [@liang2023]. A wrong accusation can do real harm.", "Zie [@liang2023]. Een onterechte beschuldiging kan echte schade doen."),
          },
          {
            q: t("In the childcare benefits scandal, what made the risk model discriminatory?", "Wat maakte het risicomodel in de toeslagenaffaire discriminerend?"),
            options: t(["It used nationality as a risk factor", "It used too little data", "It was a language model"], ["Het gebruikte nationaliteit als risicofactor", "Het gebruikte te weinig data", "Het was een taalmodel"]),
            answer: 0,
            explain: t("Amnesty International calls it discrimination based on nationality and ethnicity [@amnesty2021].", "Amnesty International noemt het discriminatie op grond van nationaliteit en etniciteit [@amnesty2021]."),
          },
        ],
      },
    ],
  });
})();
