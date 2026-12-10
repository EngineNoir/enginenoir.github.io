/* content/03-training.js: chapter 3, gradient descent, backpropagation, and a network to train. */
window.AI = window.AI || {};

(function () {
  const t = (en, nl) => ({ en, nl });

  AI.chapters.push({
    id: "training",
    title: t("Training a network", "Een netwerk trainen"),
    summary: t("Gradient descent, backpropagation, and a live view inside a learning network.", "Gradient descent, backpropagation, en een live kijkje in een lerend netwerk."),
    minutes: 30,
    intro: t(
      "With a few weights you can search by hand. A real network has millions or billions. So how does it find good values? By measuring how wrong it is, and then rolling downhill.",
      "Met een paar gewichten kun je met de hand zoeken. Een echt netwerk heeft er miljoenen of miljarden. Hoe vindt het dan goede waarden? Door te meten hoe fout het zit, en dan naar beneden te rollen."
    ),
    blocks: [
      { h: t("Loss: one number for “how wrong”", "Verlies: één getal voor “hoe fout”") },
      {
        p: t(
          "First the network needs a score that says how bad its answers are: the **loss**. If the network says “90% sure it's blue” and the point is blue, the loss is small. If it says “90% sure it's blue” and the point is orange, the loss is big. Confident mistakes cost the most. The loss over all examples is one number, and training means: **make that number as small as possible**.",
          "Eerst heeft het netwerk een score nodig die zegt hoe slecht zijn antwoorden zijn: het **verlies** (*loss*). Zegt het netwerk “90% zeker blauw” en het punt is blauw, dan is het verlies klein. Zegt het “90% zeker blauw” en het punt is oranje, dan is het verlies groot. Zelfverzekerde fouten kosten het meest. Het verlies over alle voorbeelden is één getal, en trainen betekent: **maak dat getal zo klein mogelijk**."
        ),
      },
      { h: t("Gradient descent: rolling downhill", "Gradient descent: naar beneden rollen") },
      {
        p: t(
          "Imagine the loss as a landscape: every possible setting of the weights is a place, and the height is the loss. You are standing somewhere in the fog and want to reach the lowest valley. You can't see it, but you can feel which way the ground slopes under your feet. So you take a step downhill, and another, and another. The slope is called the **gradient**; the size of your steps is the **learning rate**.",
          "Stel je het verlies voor als een landschap: elke mogelijke instelling van de gewichten is een plek, en de hoogte is het verlies. Je staat ergens in de mist en wilt naar het laagste dal. Je ziet het niet, maar je voelt welke kant de grond onder je voeten op loopt. Dus zet je een stap naar beneden, en nog een, en nog een. De helling heet de **gradiënt**; de grootte van je stappen is de **leersnelheid** (*learning rate*)."
        ),
      },
      {
        widget: "gradient",
        title: t("Gradient descent with one weight", "Gradient descent met één gewicht"),
        tryThis: [
          t("With learning rate 0.1, how many steps does the ball need to settle?", "Hoeveel stappen heeft de bal nodig om tot rust te komen bij leersnelheid 0,1?"),
          t("Try 0.01. And then 1.2 and 1.8. What goes wrong with steps that are too small, and with steps that are too big?", "Probeer 0,01. En dan 1,2 en 1,8. Wat gaat er mis met te kleine stappen, en met te grote?"),
          t("Start at 2.5 and at −2.5. Does the ball always find the lowest point?", "Begin bij 2,5 en bij −2,5. Vindt de bal altijd het laagste punt?"),
        ],
      },
      {
        p: t(
          "Here there is one weight, so the landscape is a line. With two weights it is a real landscape with hills and valleys; with a billion weights it has a billion directions. The idea stays the same. In practice networks use improved versions of this step rule, such as *Adam* [@kingma2014], and compute the slope on a small random batch of examples at a time (*stochastic* gradient descent).",
          "Hier is er één gewicht, dus het landschap is een lijn. Met twee gewichten is het een echt landschap met heuvels en dalen; met een miljard gewichten heeft het een miljard richtingen. Het idee blijft hetzelfde. In de praktijk gebruiken netwerken verbeterde versies van deze stapregel, zoals *Adam* [@kingma2014], en berekenen ze de helling steeds op een klein willekeurig groepje voorbeelden (*stochastische* gradient descent)."
        ),
      },
      { h: t("Backpropagation: who is to blame?", "Backpropagation: wie heeft de schuld?") },
      {
        p: t(
          "To take a step, the network needs the slope for **every** weight: if I make this weight a little bigger, does the loss go up or down, and by how much? **Backpropagation** computes all of those slopes in one pass backwards through the network [@rumelhart1986]. It starts at the output (“the answer was 0.3 too high”) and passes the blame back layer by layer: each neuron gets a share of the error according to how much it contributed. It is the chain rule from calculus, applied very efficiently.",
          "Om een stap te zetten heeft het netwerk de helling nodig voor **elk** gewicht: als ik dit gewicht iets groter maak, gaat het verlies dan omhoog of omlaag, en hoeveel? **Backpropagation** berekent al die hellingen in één keer, achterwaarts door het netwerk [@rumelhart1986]. Het begint bij de uitvoer (“het antwoord was 0,3 te hoog”) en geeft de schuld laag voor laag terug: elk neuron krijgt een deel van de fout, naar hoeveel het eraan heeft bijgedragen. Het is de kettingregel uit de wiskunde, heel efficiënt toegepast."
        ),
      },
      {
        note: t(
          "The network below really is trained with backpropagation and gradient descent, in about a hundred lines of JavaScript (`js/ai/nn.js` on this site). Large models do the same thing, with far more weights and data.",
          "Het netwerk hieronder wordt echt getraind met backpropagation en gradient descent, in ongeveer honderd regels JavaScript (`js/ai/nn.js` op deze site). Grote modellen doen hetzelfde, met veel meer gewichten en data."
        ),
        kind: "example",
        title: t("Not a simulation", "Geen simulatie"),
      },
      { h: t("Train a network and look inside", "Train een netwerk en kijk erin") },
      {
        widget: "trainer",
        title: t("A neural network, learning live", "Een neuraal netwerk dat live leert"),
        options: { kind: "circle", layers: [4, 4] },
        tryThis: [
          t("Press **Train** and watch the background: that is what the network predicts for every point. How many epochs until the test score is above 95%?", "Druk op **Train** en kijk naar de achtergrond: dat is wat het netwerk voor elk punt voorspelt. Na hoeveel epochs is de testscore boven de 95%?"),
          t("Look at the pictures of the neurons in the **first** hidden layer: each one is a straight line, like in chapter 2. The next layers combine them into a circle.", "Bekijk de plaatjes van de neuronen in de **eerste** verborgen laag: elk is een rechte lijn, zoals in hoofdstuk 2. De volgende lagen combineren ze tot een cirkel."),
          t("Point at the plot while paused: you see the numbers flow through the network for that one point.", "Wijs in de grafiek een punt aan terwijl hij op pauze staat: je ziet de getallen voor dat ene punt door het netwerk stromen."),
          t("Remove all hidden layers (−). Can a network with no hidden layer learn the circle? Why not?", "Haal alle verborgen lagen weg (−). Kan een netwerk zonder verborgen laag de cirkel leren? Waarom niet?"),
          t("Choose the **Spiral**. Which network is needed? Try 3 layers of 8, and different activation functions. Try *linear*.", "Kies de **Spiraal**. Welk netwerk is nodig? Probeer 3 lagen van 8, en verschillende activatiefuncties. Probeer *lineair*."),
          t("Set the learning rate to 3. What happens to the loss line?", "Zet de leersnelheid op 3. Wat gebeurt er met de verlieslijn?"),
        ],
      },
      { h: t("Learning by heart: overfitting", "Uit het hoofd leren: overfitting") },
      {
        p: t(
          "The network trains on the **training points** (filled). Whether it really learned the pattern only shows on **test points** (hollow): new points from the same problem that it never trained on. A network with many weights and few examples can learn the training points *by heart*, including their noise and mistakes. Its training loss keeps dropping while its test loss goes up. That is **overfitting**: perfect on the homework, bad on the exam.",
          "Het netwerk traint op de **trainingspunten** (gevuld). Of het het patroon echt geleerd heeft, blijkt pas op **testpunten** (hol): nieuwe punten uit hetzelfde probleem waarop het nooit getraind heeft. Een netwerk met veel gewichten en weinig voorbeelden kan de trainingspunten *uit het hoofd* leren, inclusief hun ruis en fouten. Het trainingsverlies blijft dalen terwijl het testverlies stijgt. Dat is **overfitting**: perfect op het huiswerk, slecht op de toets."
        ),
      },
      {
        widget: "trainer",
        title: t("Make it overfit", "Laat het overfitten"),
        options: { kind: "moons", layers: [8, 8, 8], n: 30, noise: 0.35, rate: 0.3, inside: false },
        tryThis: [
          t("Train for a long time and watch the two loss lines. When do they split?", "Train lang en kijk naar de twee verlieslijnen. Wanneer gaan ze uit elkaar?"),
          t("Raise the number of training points to 300 (this restarts). Does it still overfit?", "Zet het aantal trainingspunten op 300 (dit begint opnieuw). Overfit het nog steeds?"),
          t("Or keep 30 points and add **regularisation** (L2), which pushes all weights toward zero so the shape stays simple.", "Of houd 30 punten en zet **regularisatie** (L2) aan, die alle gewichten richting nul duwt zodat de vorm eenvoudig blijft."),
        ],
      },
      {
        table: {
          caption: t("The settings you choose yourself are called **hyperparameters**. The weights are learned; these are not.", "De instellingen die je zelf kiest heten **hyperparameters**. De gewichten worden geleerd; deze niet."),
          head: [t("Setting", "Instelling"), t("Too small", "Te klein"), t("Too big", "Te groot")],
          rows: [
            [t("Learning rate", "Leersnelheid"), t("learns very slowly, may get stuck", "leert heel langzaam, kan vastlopen"), t("jumps around or blows up", "springt heen en weer of ontploft")],
            [t("Network size", "Grootte van het netwerk"), t("cannot represent the shape (*underfitting*)", "kan de vorm niet maken (*underfitting*)"), t("learns noise by heart if data is scarce (*overfitting*)", "leert ruis uit het hoofd bij weinig data (*overfitting*)")],
            [t("Training time", "Trainingstijd"), t("not finished learning", "nog niet uitgeleerd"), t("starts to overfit; stop when the test loss rises", "begint te overfitten; stop als het testverlies stijgt")],
            [t("Amount of data", "Hoeveelheid data"), t("overfitting, gaps", "overfitting, gaten"), t("rarely a problem, but costs time, energy and money", "zelden een probleem, maar kost tijd, energie en geld")],
          ],
        },
      },
      { h: t("From toy to deep learning", "Van speelgoed naar deep learning") },
      {
        p: t(
          "Image recognisers, speech recognisers and language models are this same recipe, scaled up: inputs become pixels or words instead of two coordinates, and there are many more layers (hence *deep* learning). The breakthrough in 2012 came from training a big network on over a million labelled photos using graphics cards [@krizhevsky2012]. Tricks such as *residual connections* [@he2015] make it possible to train networks with a hundred layers or more.",
          "Beeldherkenners, spraakherkenners en taalmodellen zijn hetzelfde recept, opgeschaald: de invoer is pixels of woorden in plaats van twee coördinaten, en er zijn veel meer lagen (vandaar *deep* learning). De doorbraak in 2012 kwam van het trainen van een groot netwerk op meer dan een miljoen gelabelde foto's met grafische kaarten [@krizhevsky2012]. Trucs zoals *residuele verbindingen* [@he2015] maken het mogelijk netwerken met honderd lagen of meer te trainen."
        ),
      },
      {
        note: t(
          "In our small network you can look at every neuron. In a network with billions of weights that is no longer possible, and the neurons rarely mean one clear thing. That is why large models are called **black boxes**. Making them understandable is a research field of its own (*interpretability*), see for example [@olsson2022].",
          "In ons kleine netwerk kun je elk neuron bekijken. In een netwerk met miljarden gewichten kan dat niet meer, en betekenen de neuronen zelden één duidelijk ding. Daarom heten grote modellen **black boxes**. Ze begrijpelijk maken is een eigen onderzoeksveld (*interpretability*), zie bijvoorbeeld [@olsson2022]."
        ),
        kind: "think",
      },
      {
        quiz: [
          {
            q: t("What does the learning rate decide?", "Wat bepaalt de leersnelheid?"),
            options: t(["How big each step of gradient descent is", "How many neurons the network has", "How many examples it sees"], ["Hoe groot elke stap van gradient descent is", "Hoeveel neuronen het netwerk heeft", "Hoeveel voorbeelden het ziet"]),
            answer: 0,
            explain: t("Too small: slow. Too big: the steps overshoot the valley.", "Te klein: langzaam. Te groot: de stappen schieten over het dal heen."),
          },
          {
            q: t("Training loss keeps going down, test loss goes up. What is happening?", "Het trainingsverlies blijft dalen, het testverlies stijgt. Wat gebeurt er?"),
            options: t(["The learning rate is too small", "The network is overfitting: learning the training points by heart", "The test data is wrong"], ["De leersnelheid is te klein", "Het netwerk overfit: het leert de trainingspunten uit het hoofd", "De testdata is fout"]),
            answer: 1,
            explain: t("Remedies: more data, a smaller network, regularisation, or stop training earlier.", "Oplossingen: meer data, een kleiner netwerk, regularisatie, of eerder stoppen met trainen."),
          },
          {
            q: t("What does backpropagation compute?", "Wat berekent backpropagation?"),
            options: t(["The output of the network", "For every weight: in which direction, and how much, it should change to lower the loss", "Which training examples are wrong"], ["De uitvoer van het netwerk", "Voor elk gewicht: in welke richting, en hoeveel, het moet veranderen om het verlies te verlagen", "Welke trainingsvoorbeelden fout zijn"]),
            answer: 1,
            explain: t("It computes the gradient. Gradient descent then uses it to take the step.", "Het berekent de gradiënt. Gradient descent gebruikt die dan om de stap te zetten."),
          },
        ],
      },
    ],
  });
})();
