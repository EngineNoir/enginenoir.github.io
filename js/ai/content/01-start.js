/* content/01-start.js: chapter 1, what AI is and what "learning" means for a computer. */
window.AI = window.AI || {};

(function () {
  const t = (en, nl) => ({ en, nl });

  AI.chapters.push({
    id: "start",
    title: t("Rules or examples?", "Regels of voorbeelden?"),
    summary: t("What AI is, what machine learning adds, and a short history.", "Wat AI is, wat machine learning toevoegt, en een korte geschiedenis."),
    minutes: 15,
    intro: t(
      "A normal program follows rules that a programmer wrote. A learning program finds its own rules in examples. That one difference explains both what modern AI is good at and many of its problems.",
      "Een gewoon programma volgt regels die een programmeur heeft geschreven. Een lerend programma vindt zijn eigen regels in voorbeelden. Dat ene verschil verklaart zowel waar moderne AI goed in is als veel van zijn problemen."
    ),
    blocks: [
      { h: t("Two ways to make a spam filter", "Twee manieren om een spamfilter te maken") },
      {
        p: t(
          "**With rules.** You write: “if the e-mail contains *you have won* or more than three exclamation marks, it is spam”. You know exactly why the filter decides what it decides. But spammers change their wording, and you keep writing new rules.",
          "**Met regels.** Je schrijft: “als de e-mail *je hebt gewonnen* bevat of meer dan drie uitroeptekens, is het spam”. Je weet precies waarom het filter beslist wat het beslist. Maar spammers veranderen hun woorden, en jij blijft nieuwe regels schrijven."
        ),
      },
      {
        p: t(
          "**With examples.** You collect ten thousand e-mails that people marked as *spam* or *not spam*, and let a program find the patterns itself. It may find patterns you never thought of. But it may also learn something you did not want, and it is often hard to say *why* it decides what it decides.",
          "**Met voorbeelden.** Je verzamelt tienduizend e-mails die mensen als *spam* of *geen spam* hebben gemarkeerd, en laat een programma zelf de patronen vinden. Het vindt misschien patronen waar jij nooit aan dacht. Maar het kan ook iets leren wat je niet wilde, en vaak is moeilijk te zeggen *waarom* het beslist wat het beslist."
        ),
      },
      {
        note: t(
          "**Machine learning** = the computer learns the rules from examples (data) instead of a person writing them. The examples decide what it learns, including their mistakes.",
          "**Machine learning** = de computer leert de regels uit voorbeelden (data) in plaats van dat een mens ze schrijft. De voorbeelden bepalen wat hij leert, inclusief hun fouten."
        ),
      },
      { h: t("AI, machine learning, deep learning, LLMs", "AI, machine learning, deep learning, LLM's") },
      {
        p: t(
          "These words are often used as if they mean the same thing. They don't: each is a part of the one before.",
          "Deze woorden worden vaak gebruikt alsof ze hetzelfde betekenen. Dat is niet zo: elk is een deel van het vorige."
        ),
      },
      { figure: "nested", caption: t("Each circle is a part of the one around it. Chapter 8 compares classic machine learning with large language models.", "Elke cirkel is een deel van de cirkel eromheen. Hoofdstuk 8 vergelijkt klassieke machine learning met grote taalmodellen.") },
      { h: t("What “learning” means for a computer", "Wat “leren” betekent voor een computer") },
      {
        p: t(
          "A learning model is a calculation with many adjustable numbers in it, called **weights** (or *parameters*). At the start they are random, so the answers are nonsense. Training repeats four steps, thousands or millions of times:",
          "Een lerend model is een berekening met veel instelbare getallen erin, de **gewichten** (of *parameters*). In het begin zijn ze willekeurig, dus de antwoorden zijn onzin. Trainen herhaalt vier stappen, duizenden of miljoenen keren:"
        ),
      },
      { figure: "loop" },
      {
        p: t(
          "That's all. There is no understanding programmed in: whatever the model “knows” is stored in its weights, as a side effect of becoming less wrong on the examples. You will do this loop by hand in chapter 2 and watch it run in chapter 3.",
          "Dat is alles. Er is geen begrip in geprogrammeerd: wat het model “weet”, zit in zijn gewichten, als bijwerking van steeds minder fout zitten op de voorbeelden. In hoofdstuk 2 doe je deze lus met de hand en in hoofdstuk 3 zie je hem draaien."
        ),
      },
      { h: t("A short history", "Een korte geschiedenis") },
      {
        timeline: [
          { year: 1943, text: t("McCulloch and Pitts describe a simple mathematical model of a brain cell (neuron) [@mcculloch1943].", "McCulloch en Pitts beschrijven een eenvoudig wiskundig model van een hersencel (neuron) [@mcculloch1943].") },
          { year: 1948, text: t("Shannon generates text by picking each next word based on the words before it [@shannon1948]: the idea behind every language model.", "Shannon maakt tekst door elk volgend woord te kiezen op basis van de woorden ervoor [@shannon1948]: het idee achter elk taalmodel.") },
          { year: 1958, text: t("Rosenblatt's *perceptron*: a neuron that learns its weights from examples [@rosenblatt1958].", "Rosenblatts *perceptron*: een neuron dat zijn gewichten leert uit voorbeelden [@rosenblatt1958].") },
          { year: 1969, text: t("Minsky and Papert show what a single layer of perceptrons cannot do [@minsky1969]. Interest and funding drop.", "Minsky en Papert laten zien wat één laag perceptrons niet kan [@minsky1969]. Interesse en geld nemen af.") },
          { year: 1986, text: t("*Backpropagation* makes it practical to train networks with several layers [@rumelhart1986].", "*Backpropagation* maakt het praktisch om netwerken met meerdere lagen te trainen [@rumelhart1986].") },
          { year: 2012, text: t("A deep network trained on graphics cards wins the ImageNet image-recognition contest by a large margin [@krizhevsky2012]. The deep learning boom starts.", "Een diep netwerk, getraind op grafische kaarten, wint de ImageNet-wedstrijd voor beeldherkenning met grote voorsprong [@krizhevsky2012]. De deep-learninggolf begint.") },
          { year: 2014, text: t("Generative adversarial networks (GANs): two networks that train against each other [@goodfellow2014gan].", "Generative adversarial networks (GAN's): twee netwerken die tegen elkaar in trainen [@goodfellow2014gan].") },
          { year: 2016, text: t("AlphaGo, trained partly with reinforcement learning, beats Go champion Lee Sedol [@silver2016].", "AlphaGo, deels getraind met reinforcement learning, verslaat go-kampioen Lee Sedol [@silver2016].") },
          { year: 2017, text: t("“Attention is all you need” introduces the **transformer** [@vaswani2017], the design inside today's language models.", "“Attention is all you need” introduceert de **transformer** [@vaswani2017], het ontwerp in de taalmodellen van nu.") },
          { year: 2020, text: t("GPT-3 (175 billion weights) shows that a bigger model trained on more text can do many tasks from a few examples [@brown2020].", "GPT-3 (175 miljard gewichten) laat zien dat een groter model, getraind op meer tekst, veel taken kan doen na een paar voorbeelden [@brown2020].") },
          { year: 2022, text: t("Training with human feedback turns language models into chat assistants [@ouyang2022]; ChatGPT appears at the end of the year.", "Trainen met menselijke feedback maakt van taalmodellen chatassistenten [@ouyang2022]; eind dat jaar verschijnt ChatGPT.") },
          { year: 2024, text: t("The EU adopts the AI Act, the first broad law on AI [@euaiact2024].", "De EU neemt de AI-verordening aan, de eerste brede wet over AI [@euaiact2024].") },
        ],
      },
      {
        note: t(
          "Most of the ideas are decades old. What changed after 2010 was mainly the amount of **data** (the internet), **computing power** (graphics cards) and **money**. Keep that in mind when someone says AI appeared out of nowhere.",
          "De meeste ideeën zijn tientallen jaren oud. Wat na 2010 veranderde, was vooral de hoeveelheid **data** (internet), **rekenkracht** (grafische kaarten) en **geld**. Denk daaraan als iemand zegt dat AI uit het niets verscheen."
        ),
        kind: "think",
      },
      {
        quiz: [
          {
            q: t("What is the main difference between a normal program and a machine-learning model?", "Wat is het belangrijkste verschil tussen een gewoon programma en een machine-learningmodel?"),
            options: t(
              ["A machine-learning model is always more accurate", "A machine-learning model finds its rules in examples instead of a programmer writing them", "A machine-learning model runs on a graphics card"],
              ["Een machine-learningmodel is altijd nauwkeuriger", "Een machine-learningmodel vindt zijn regels in voorbeelden in plaats van dat een programmeur ze schrijft", "Een machine-learningmodel draait op een grafische kaart"]
            ),
            answer: 1,
            explain: t("It learns from data. That makes it flexible, but it also learns the mistakes and gaps in that data.", "Het leert van data. Dat maakt het flexibel, maar het leert ook de fouten en gaten in die data."),
          },
          {
            q: t("Which is true?", "Wat klopt?"),
            options: t(
              ["Every AI system is a large language model", "Every large language model is a form of machine learning", "Machine learning and AI mean exactly the same"],
              ["Elk AI-systeem is een groot taalmodel", "Elk groot taalmodel is een vorm van machine learning", "Machine learning en AI betekenen precies hetzelfde"]
            ),
            answer: 1,
            explain: t("LLMs ⊂ deep learning ⊂ machine learning ⊂ AI. A chess program with hand-written rules is AI but not machine learning.", "LLM's ⊂ deep learning ⊂ machine learning ⊂ AI. Een schaakprogramma met zelfgeschreven regels is AI maar geen machine learning."),
          },
          {
            q: t("Where is what a trained model “knows” stored?", "Waar zit wat een getraind model “weet”?"),
            options: t(["In its weights: the numbers that were adjusted during training", "In a database of facts the programmers typed in", "In the examples, which it looks up every time"], ["In zijn gewichten: de getallen die tijdens het trainen zijn aangepast", "In een database met feiten die de programmeurs hebben ingetypt", "In de voorbeelden, die het elke keer opzoekt"]),
            answer: 0,
            explain: t("After training the examples are no longer needed: everything is in the weights. (A model can still have memorised parts of its examples; see chapter 9.)", "Na het trainen zijn de voorbeelden niet meer nodig: alles zit in de gewichten. (Een model kan wel stukken van zijn voorbeelden onthouden hebben; zie hoofdstuk 9.)"),
          },
        ],
      },
    ],
  });
})();
