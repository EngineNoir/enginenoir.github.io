/* content/02-neuron.js: chapter 2, one artificial neuron. */
window.AI = window.AI || {};

(function () {
  const t = (en, nl) => ({ en, nl });

  AI.chapters.push({
    id: "neuron",
    title: t("One neuron", "Eén neuron"),
    summary: t("Weights, a bias and an activation function. Set them by hand.", "Gewichten, een bias en een activatiefunctie. Stel ze zelf in."),
    minutes: 20,
    intro: t(
      "The building block of every neural network is surprisingly simple: multiply, add up, and decide. Below you play the part of the training algorithm and set the numbers yourself.",
      "De bouwsteen van elk neuraal netwerk is verrassend eenvoudig: vermenigvuldigen, optellen en beslissen. Hieronder speel jij het trainingsalgoritme en stel je de getallen zelf in."
    ),
    blocks: [
      { h: t("Multiply, add up, decide", "Vermenigvuldigen, optellen, beslissen") },
      {
        p: t(
          "An artificial neuron gets a few numbers as input, here the position of a point: `x` and `y`. It multiplies each input by its own **weight**, adds them up, and adds one more number, the **bias**:",
          "Een kunstmatig neuron krijgt een paar getallen als invoer, hier de positie van een punt: `x` en `y`. Het vermenigvuldigt elke invoer met een eigen **gewicht**, telt ze op, en telt er nog één getal bij, de **bias**:"
        ),
      },
      { p: t("`sum = w₁ × x + w₂ × y + b`", "`som = w₁ × x + w₂ × y + b`") },
      {
        p: t(
          "Then an **activation function** turns the sum into the output. The oldest version, the perceptron, uses a *step*: output 1 if the sum is above 0, otherwise 0 [@rosenblatt1958]. Modern networks use smooth functions such as the *sigmoid* (from 0 to 1), *tanh* (from −1 to 1) or *ReLU* (0 for negative sums, otherwise the sum itself).",
          "Daarna maakt een **activatiefunctie** van de som de uitvoer. De oudste versie, het perceptron, gebruikt een *stap*: uitvoer 1 als de som boven 0 ligt, anders 0 [@rosenblatt1958]. Moderne netwerken gebruiken vloeiende functies zoals de *sigmoïde* (van 0 tot 1), *tanh* (van −1 tot 1) of *ReLU* (0 bij een negatieve som, anders de som zelf)."
        ),
      },
      {
        p: t(
          "The idea comes from brain cells, which “fire” when they get enough input from other cells [@mcculloch1943]. But an artificial neuron is a very rough cartoon of a real one. “Neural network” is a name, not a promise that it works like a brain.",
          "Het idee komt van hersencellen, die “vuren” als ze genoeg invoer van andere cellen krijgen [@mcculloch1943]. Maar een kunstmatig neuron is een heel grove schets van een echt neuron. “Neuraal netwerk” is een naam, geen belofte dat het werkt als een brein."
        ),
      },
      { h: t("Be the training algorithm", "Wees het trainingsalgoritme") },
      {
        widget: "neuron",
        title: t("One neuron: set the weights yourself", "Eén neuron: stel de gewichten zelf in"),
        options: { dataset: "blobs" },
        tryThis: [
          t("Move the sliders until (almost) all blue points are on a blue background and all orange points on orange. How high can you get the score?", "Verschuif de schuifjes tot (bijna) alle blauwe punten op een blauwe achtergrond liggen en alle oranje op oranje. Hoe hoog krijg je de score?"),
          t("What does the **bias** do to the line? And what happens if you make both weights twice as big?", "Wat doet de **bias** met de lijn? En wat gebeurt er als je beide gewichten twee keer zo groot maakt?"),
          t("Click a point and follow the sum: why does the neuron put it on that side?", "Klik op een punt en volg de som: waarom zet het neuron het aan die kant?"),
          t("Press **Let it learn**: the neuron adjusts its own weights, a little bit every step, in the direction that makes it less wrong. That is *gradient descent* (next chapter).", "Druk op **Laat het leren**: het neuron past zijn eigen gewichten aan, elke stap een klein beetje, in de richting die het minder fout maakt. Dat is *gradient descent* (volgend hoofdstuk)."),
          t("Now switch the data to **XOR**. Can you, or the neuron, still separate the colours?", "Zet de data nu op **XOR**. Lukt het jou, of het neuron, nog om de kleuren te scheiden?"),
        ],
      },
      {
        note: t(
          "One neuron can only draw **one straight line** (in more dimensions: a flat plane). Everything on one side is blue, everything on the other side orange. Weights turn the line, the bias shifts it.",
          "Eén neuron kan maar **één rechte lijn** trekken (in meer dimensies: een plat vlak). Alles aan de ene kant is blauw, alles aan de andere kant oranje. Gewichten draaien de lijn, de bias verschuift hem."
        ),
      },
      { h: t("The XOR problem", "Het XOR-probleem") },
      {
        p: t(
          "In the XOR data, blue points sit in two opposite corners and orange points in the other two. No single straight line can separate them. In 1969 Minsky and Papert proved limits like this for single-layer perceptrons [@minsky1969]. Many people concluded neural networks were a dead end, and research slowed down for years.",
          "In de XOR-data liggen blauwe punten in twee tegenover elkaar liggende hoeken en oranje punten in de andere twee. Geen enkele rechte lijn kan ze scheiden. In 1969 bewezen Minsky en Papert dit soort grenzen voor perceptrons met één laag [@minsky1969]. Veel mensen concludeerden dat neurale netwerken een doodlopende weg waren, en het onderzoek liep jarenlang terug."
        ),
      },
      {
        p: t(
          "The way out: put several neurons side by side (a *layer*), and feed their outputs into more neurons. Each neuron draws its own line, and the next layer combines the lines into bends, corners and circles. With enough neurons a network can approximate practically any shape [@cybenko1989]. The hard part was finding a way to *train* such a network: that is the next chapter.",
          "De uitweg: zet meerdere neuronen naast elkaar (een *laag*), en stuur hun uitvoer naar nog meer neuronen. Elk neuron trekt zijn eigen lijn, en de volgende laag combineert de lijnen tot bochten, hoeken en cirkels. Met genoeg neuronen kan een netwerk zo goed als elke vorm benaderen [@cybenko1989]. Het moeilijke was een manier vinden om zo'n netwerk te *trainen*: dat is het volgende hoofdstuk."
        ),
      },
      {
        note: t(
          "Why do we need an activation function at all? Without one, a stack of neurons is just a sum of sums, and that is again a straight line. The bend in the activation function is what lets layers build curved shapes. You will test this in the next chapter (choose *linear*).",
          "Waarom hebben we eigenlijk een activatiefunctie nodig? Zonder is een stapel neuronen gewoon een som van sommen, en dat is weer een rechte lijn. De knik in de activatiefunctie zorgt ervoor dat lagen kromme vormen kunnen bouwen. Dat test je in het volgende hoofdstuk (kies *lineair*)."
        ),
        kind: "think",
      },
      {
        quiz: [
          {
            q: t("A neuron has w₁ = 2, w₂ = −1, b = 0.5. What is the weighted sum for the point x = 1, y = 3?", "Een neuron heeft w₁ = 2, w₂ = −1, b = 0,5. Wat is de gewogen som voor het punt x = 1, y = 3?"),
            options: t(["−0.5", "5.5", "1.5"], ["−0,5", "5,5", "1,5"]),
            answer: 0,
            explain: t("2 × 1 + (−1) × 3 + 0.5 = 2 − 3 + 0.5 = −0.5. With a step function the output is 0.", "2 × 1 + (−1) × 3 + 0,5 = 2 − 3 + 0,5 = −0,5. Met een stapfunctie is de uitvoer 0."),
          },
          {
            q: t("Why can one neuron not solve XOR?", "Waarom kan één neuron XOR niet oplossen?"),
            options: t(["It has too few weights to remember the points", "It can only separate the space with one straight line", "XOR needs a bigger learning rate"], ["Het heeft te weinig gewichten om de punten te onthouden", "Het kan de ruimte maar met één rechte lijn verdelen", "XOR heeft een grotere leersnelheid nodig"]),
            answer: 1,
            explain: t("The two classes of XOR are not *linearly separable*. You need at least two lines, so at least two neurons plus one to combine them.", "De twee klassen van XOR zijn niet *lineair scheidbaar*. Je hebt minstens twee lijnen nodig, dus minstens twee neuronen plus één om ze te combineren."),
          },
          {
            q: t("What does the bias do?", "Wat doet de bias?"),
            options: t(["It shifts the line without turning it", "It makes the neuron prefer one class", "It decides how fast the neuron learns"], ["Hij verschuift de lijn zonder hem te draaien", "Hij zorgt dat het neuron een klasse voortrekt", "Hij bepaalt hoe snel het neuron leert"]),
            answer: 0,
            explain: t("Without a bias the line always goes through the middle (0, 0). (The word *bias* here is a technical term; it is not the same as the unfair bias of chapter 4.)", "Zonder bias gaat de lijn altijd door het midden (0, 0). (Het woord *bias* is hier een technische term; het is niet hetzelfde als de oneerlijke bias uit hoofdstuk 4.)"),
          },
        ],
      },
    ],
  });
})();
