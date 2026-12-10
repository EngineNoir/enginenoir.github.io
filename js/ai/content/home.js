/*
 * content/home.js: the start page of "How AI learns". Texts are { en, nl }; see app.js for the
 * block types and core.js (AI.rich) for the markup, including [@source] citations.
 */
window.AI = window.AI || {};

(function () {
  const t = (en, nl) => ({ en, nl });

  AI.home = {
    kicker: t("Interactive course", "Interactieve cursus"),
    intro: t(
      "How does a computer learn from examples? What happens inside a neural network, and how does a chatbot write its answers? In this course you train networks yourself, look inside them, and try out the ideas behind language models and transformers. At the end we look at what can go wrong, and who pays the price.",
      "Hoe leert een computer van voorbeelden? Wat gebeurt er in een neuraal netwerk, en hoe schrijft een chatbot zijn antwoorden? In deze cursus train je zelf netwerken, kijk je erin, en probeer je de ideeën achter taalmodellen en transformers uit. Aan het eind kijken we naar wat er mis kan gaan, en wie daarvoor betaalt."
    ),
    blocks: [
      { h: t("How this course works", "Hoe deze cursus werkt") },
      {
        list: [
          t("Every chapter mixes short explanations with **demos you can change**. The demos are the point: try the suggestions under each one.", "Elk hoofdstuk wisselt korte uitleg af met **demo's die je kunt veranderen**. Om die demo's draait het: probeer de suggesties eronder."),
          t("Small numbers in square brackets, like this [@vaswani2017], link to the **sources** at the bottom of the chapter. Click one to jump to it. All sources are also on the [sources page](#/sources).", "Kleine getallen tussen vierkante haken, zoals deze [@vaswani2017], verwijzen naar de **bronnen** onderaan het hoofdstuk. Klik erop om erheen te springen. Alle bronnen staan ook op de [bronnenpagina](#/sources)."),
          t("Everything runs in your own browser. The networks are tiny (a few dozen weights instead of billions), but they learn in **exactly the same way** as the big ones.", "Alles draait in je eigen browser. De netwerken zijn piepklein (een paar dozijn gewichten in plaats van miljarden), maar ze leren op **precies dezelfde manier** als de grote."),
          t("Some demos use numbers that were made up to show an idea clearly. They say so. Made-up is not the same as wrong, but it is not a measurement of a real model either.", "Sommige demo's gebruiken verzonnen getallen om een idee duidelijk te laten zien. Dat staat er dan bij. Verzonnen is niet hetzelfde als fout, maar het is ook geen meting aan een echt model."),
        ],
      },
      {
        note: t(
          "Chapters 1 to 4 build on each other: do them in order. Chapters 5 to 9 can be used on their own, for example chapter 9 for a discussion lesson. Each chapter ends with a few questions to check understanding.",
          "Hoofdstuk 1 tot en met 4 bouwen op elkaar voort: doe ze op volgorde. Hoofdstuk 5 tot en met 9 kun je los gebruiken, bijvoorbeeld hoofdstuk 9 voor een discussieles. Elk hoofdstuk eindigt met een paar vragen om begrip te checken."
        ),
        kind: "key",
        title: t("For teachers", "Voor docenten"),
      },
      { h: t("Want to go further?", "Verder willen?") },
      {
        list: [
          t("A clear animated video series on neural networks, backpropagation and transformers [@threeblue1brown].", "Een heldere geanimeerde videoserie over neurale netwerken, backpropagation en transformers [@threeblue1brown]."),
          t("“The Illustrated Transformer”, a visual walk through the transformer [@alammar2018].", "“The Illustrated Transformer”, een visuele rondleiding door de transformer [@alammar2018]."),
          t("Build a small GPT yourself in Python, step by step [@karpathy2023].", "Bouw zelf stap voor stap een kleine GPT in Python [@karpathy2023]."),
          t("The free textbook *Deep Learning* [@goodfellow2016book] and *Reinforcement Learning: An Introduction* [@sutton2018].", "Het gratis leerboek *Deep Learning* [@goodfellow2016book] en *Reinforcement Learning: An Introduction* [@sutton2018]."),
        ],
      },
    ],
  };
})();
