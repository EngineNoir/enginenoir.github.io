/* content/08-ml-vs-llm.js: chapter 8, classic machine learning compared with large language models. */
window.AI = window.AI || {};

(function () {
  const t = (en, nl) => ({ en, nl });

  AI.chapters.push({
    id: "ml-vs-llm",
    title: t("Machine learning vs. LLMs", "Machine learning vs. LLM's"),
    summary: t("What sets a chatbot apart from a classic model, and when to use which.", "Wat een chatbot onderscheidt van een klassiek model, en wanneer je welke gebruikt."),
    minutes: 15,
    intro: t(
      "A large language model is machine learning too, but it differs from a classic model like the ones in chapters 2 to 4 in almost every practical way: size, data, cost, what it outputs, and how you check it.",
      "Een groot taalmodel is ook machine learning, maar het verschilt in bijna alle praktische opzichten van een klassiek model zoals in hoofdstuk 2 tot en met 4: grootte, data, kosten, wat eruit komt, en hoe je het controleert."
    ),
    blocks: [
      { figure: "nested" },
      { h: t("Side by side", "Naast elkaar") },
      {
        table: {
          head: [t("", ""), t("Classic machine learning", "Klassieke machine learning"), t("Large language model (LLM)", "Groot taalmodel (LLM)")],
          rows: [
            [t("Task", "Taak"), t("One narrow task: is this e-mail spam? What will this house cost?", "Eén smalle taak: is deze e-mail spam? Wat gaat dit huis kosten?"), t("General: write, summarise, translate, answer, program, all through text", "Algemeen: schrijven, samenvatten, vertalen, antwoorden, programmeren, allemaal via tekst")],
            [t("Output", "Uitvoer"), t("A class or a number", "Een klasse of een getal"), t("New text, one token at a time, with randomness (chapter 6)", "Nieuwe tekst, token voor token, met toeval (hoofdstuk 6)")],
            [t("Data", "Data"), t("Your own labelled examples: hundreds to millions", "Je eigen gelabelde voorbeelden: honderden tot miljoenen"), t("Trillions of tokens of text, mostly scraped from the internet, plus human feedback", "Biljoenen tokens tekst, grotendeels van internet geschraapt, plus menselijke feedback")],
            [t("Size", "Grootte"), t("A few to a few million weights", "Een paar tot een paar miljoen gewichten"), t("Billions to trillions of weights", "Miljarden tot biljoenen gewichten")],
            [t("Who trains it", "Wie traint het"), t("A school, a company, you, on a normal computer", "Een school, een bedrijf, jij, op een gewone computer"), t("A few companies with huge data centres; others use it through an app or API", "Een paar bedrijven met enorme datacenters; anderen gebruiken het via een app of API")],
            [t("Testing", "Testen"), t("Clear: accuracy on a test set with known answers", "Duidelijk: nauwkeurigheid op een testset met bekende antwoorden"), t("Hard: many possible good answers; benchmarks may have leaked into the training data", "Moeilijk: veel mogelijke goede antwoorden; benchmarks kunnen in de trainingsdata zijn gelekt")],
            [t("Typical failure", "Typische fout"), t("Wrong class for cases unlike the training data", "Verkeerde klasse bij gevallen die niet op de trainingsdata lijken"), t("Fluent, convincing, and false (hallucination); behaviour can change with small changes in the prompt", "Vloeiend, overtuigend en onwaar (hallucinatie); gedrag kan veranderen bij kleine wijzigingen in de prompt")],
            [t("Explaining a decision", "Een beslissing uitleggen"), t("Often possible (simple models), sometimes hard (deep networks)", "Vaak mogelijk (eenvoudige modellen), soms moeilijk (diepe netwerken)"), t("Very hard; an explanation the model writes is itself generated text, not a view inside", "Heel moeilijk; een uitleg die het model schrijft is zelf gegenereerde tekst, geen kijkje naar binnen")],
            [t("Cost per answer", "Kosten per antwoord"), t("Tiny", "Minimaal"), t("Much higher: a large model does billions of calculations per token [@luccioni2024]", "Veel hoger: een groot model doet miljarden berekeningen per token [@luccioni2024]")],
          ],
        },
      },
      { h: t("Which one fits?", "Welke past?") },
      {
        p: t(
          "Not every problem needs an LLM. A model that only has to sort cases into a few classes is often better, cheaper, more predictable and easier to test when it is trained for that one task. An LLM is useful when the input or output is free text and the task is hard to pin down in advance. And sometimes the best answer is no machine learning at all: when a few clear rules do the job, rules are easier to check and to explain.",
          "Niet elk probleem heeft een LLM nodig. Een model dat alleen gevallen in een paar klassen hoeft in te delen, is vaak beter, goedkoper, voorspelbaarder en makkelijker te testen als het voor die ene taak getraind is. Een LLM is nuttig als de invoer of uitvoer vrije tekst is en de taak vooraf moeilijk vast te leggen is. En soms is het beste antwoord helemaal geen machine learning: als een paar duidelijke regels het werk doen, zijn regels makkelijker te controleren en uit te leggen."
        ),
      },
      {
        cards: [
          { title: t("Rules", "Regels"), text: t("Is the password at least 12 characters? Is the student older than 16?", "Is het wachtwoord minstens 12 tekens? Is de leerling ouder dan 16?") },
          { title: t("Classic ML", "Klassieke ML"), text: t("Predict tomorrow's electricity use from weather and the day of the week. Detect damaged products on a conveyor belt.", "Voorspel het stroomverbruik van morgen uit het weer en de dag van de week. Herken beschadigde producten op een lopende band.") },
          { title: t("LLM", "LLM"), text: t("Summarise a long report, draft a letter, explain an error message, translate an informal text.", "Vat een lang rapport samen, schrijf een conceptbrief, leg een foutmelding uit, vertaal een informele tekst.") },
        ],
      },
      {
        note: t(
          "Using an LLM to make decisions about people (grading, hiring, benefits) combines the problems of both columns: the bias of the training data (chapter 4) and answers that are hard to test and explain. Under the EU AI Act many such uses count as **high-risk** and come with strict obligations [@euaiact2024].",
          "Een LLM gebruiken om beslissingen over mensen te nemen (beoordelen, aannemen, uitkeringen) combineert de problemen van beide kolommen: de bias van de trainingsdata (hoofdstuk 4) en antwoorden die moeilijk te testen en uit te leggen zijn. Onder de Europese AI-verordening gelden veel van zulke toepassingen als **hoog risico**, met strenge verplichtingen [@euaiact2024]."
        ),
        kind: "careful",
      },
      {
        quiz: [
          {
            q: t("A school wants to predict which students may need extra help with maths, from their test scores. What fits best?", "Een school wil uit toetsscores voorspellen welke leerlingen misschien extra hulp bij wiskunde nodig hebben. Wat past het best?"),
            options: t(["A large language model", "A small classic model trained on the school's own data, with results checked per group, and a teacher who decides", "No checking needed; the computer knows best"], ["Een groot taalmodel", "Een klein klassiek model getraind op de eigen data van de school, met resultaten per groep gecontroleerd, en een docent die beslist", "Controle is niet nodig; de computer weet het beter"]),
            answer: 1,
            explain: t("A narrow task with numbers as input suits a classic model. And a decision about people needs a person and a check for bias.", "Een smalle taak met getallen als invoer past bij een klassiek model. En een beslissing over mensen heeft een mens nodig en een controle op bias."),
          },
          {
            q: t("Why is testing an LLM harder than testing a spam filter?", "Waarom is een LLM testen moeilijker dan een spamfilter testen?"),
            options: t(["LLMs are always wrong", "There are many possible good answers, outputs vary, and test questions may have been in the training data", "LLMs cannot be tested at all"], ["LLM's zitten altijd fout", "Er zijn veel mogelijke goede antwoorden, de uitvoer varieert, en testvragen kunnen in de trainingsdata hebben gezeten", "LLM's kun je helemaal niet testen"]),
            answer: 1,
            explain: t("A spam filter has one right label per e-mail; open text does not.", "Een spamfilter heeft één goed label per e-mail; open tekst niet."),
          },
        ],
      },
    ],
  });
})();
