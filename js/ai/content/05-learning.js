/* content/05-learning.js: chapter 5, kinds of learning: supervised, unsupervised, self-supervised,
   reinforcement, adversarial, and learning in steps (transfer, fine-tuning, feedback). */
window.AI = window.AI || {};

(function () {
  const t = (en, nl) => ({ en, nl });

  AI.chapters.push({
    id: "learning",
    title: t("Kinds of learning", "Soorten leren"),
    summary: t("Supervised, unsupervised, self-supervised, reinforcement and adversarial learning.", "Supervised, unsupervised, self-supervised, reinforcement en adversarial leren."),
    minutes: 40,
    intro: t(
      "So far every example came with the right answer. That is only one way to learn. The difference between the kinds of learning is mainly: **where does the feedback come from?**",
      "Tot nu toe had elk voorbeeld het goede antwoord erbij. Dat is maar één manier van leren. Het verschil tussen de soorten leren is vooral: **waar komt de feedback vandaan?**"
    ),
    blocks: [
      {
        cards: [
          { title: t("Supervised", "Supervised (gecontroleerd)"), text: t("Examples with the right answer (a label). *Feedback: the label.* Spam filters, image recognition, the networks in chapters 2–4.", "Voorbeelden met het goede antwoord (een label). *Feedback: het label.* Spamfilters, beeldherkenning, de netwerken uit hoofdstuk 2–4.") },
          { title: t("Unsupervised", "Unsupervised (ongecontroleerd)"), text: t("Examples without answers; the model looks for structure itself. *Feedback: none.* Grouping customers, finding unusual transactions.", "Voorbeelden zonder antwoorden; het model zoekt zelf structuur. *Feedback: geen.* Klanten groeperen, ongewone transacties vinden.") },
          { title: t("Self-supervised", "Self-supervised (zelf-gecontroleerd)"), text: t("The answer is hidden in the data itself: predict the next word, or a hidden piece. *Feedback: the data.* How language models are pre-trained.", "Het antwoord zit in de data zelf: voorspel het volgende woord, of een verborgen stuk. *Feedback: de data.* Zo worden taalmodellen voorgetraind.") },
          { title: t("Reinforcement", "Reinforcement (bekrachtiging)"), text: t("An agent acts and gets rewards or penalties, often much later. *Feedback: a reward.* Game-playing, robots, and part of training chatbots.", "Een agent doet iets en krijgt beloningen of straffen, vaak veel later. *Feedback: een beloning.* Spellen spelen, robots, en een deel van het trainen van chatbots.") },
          { title: t("Adversarial", "Adversarial (tegenstander)"), text: t("Learning against an opponent: two networks competing (GANs), or attacks that try to fool a model. *Feedback: the opponent.*", "Leren tegen een tegenstander: twee netwerken die wedijveren (GAN's), of aanvallen die een model proberen te misleiden. *Feedback: de tegenstander.*") },
        ],
      },

      /* ---------------------------------------------------------------- supervised */
      { h: t("Supervised learning", "Supervised learning") },
      {
        p: t(
          "You have already done this: every point had a colour, and the network learned to predict the colour. Supervised learning is the workhorse of machine learning. Its weak spot is the labels: someone has to make them, usually people, often many thousands of them, often badly paid (chapter 9). And the model can never be better than what the labels say is right.",
          "Dit heb je al gedaan: elk punt had een kleur, en het netwerk leerde de kleur te voorspellen. Supervised learning is het werkpaard van machine learning. Het zwakke punt zijn de labels: iemand moet ze maken, meestal mensen, vaak vele duizenden, vaak slecht betaald (hoofdstuk 9). En het model kan nooit beter worden dan wat de labels goed noemen."
        ),
      },

      /* ---------------------------------------------------------------- unsupervised */
      { h: t("Unsupervised learning: finding groups", "Unsupervised learning: groepen vinden") },
      {
        p: t(
          "Without labels the model can still find structure. A classic method is **k-means** [@lloyd1982]: choose how many groups (k) you want, put k centres somewhere, and repeat two steps: every point joins its nearest centre, then every centre moves to the middle of its points.",
          "Zonder labels kan een model toch structuur vinden. Een klassieke methode is **k-means** [@lloyd1982]: kies hoeveel groepen (k) je wilt, zet k middens ergens neer, en herhaal twee stappen: elk punt sluit zich aan bij het dichtstbijzijnde midden, daarna schuift elk midden naar het midden van zijn punten."
        ),
      },
      {
        widget: "kmeans",
        title: t("k-means: groups without labels", "k-means: groepen zonder labels"),
        tryThis: [
          t("Step through it slowly. How many steps until nothing changes?", "Loop er langzaam doorheen. Na hoeveel stappen verandert er niets meer?"),
          t("Choose a k that does not match the number of clumps you see. Does the algorithm complain?", "Kies een k die niet past bij het aantal klonten dat je ziet. Klaagt het algoritme?"),
          t("Press **New start centres** several times. Do you always get the same groups?", "Druk een paar keer op **Nieuwe startmiddens**. Krijg je altijd dezelfde groepen?"),
        ],
      },
      {
        note: t(
          "The algorithm always finds k groups, even if the data has no real groups. It does not know what a group *means*: people give the groups a meaning afterwards (“the bargain hunters”), and that interpretation can be wrong.",
          "Het algoritme vindt altijd k groepen, ook als de data geen echte groepen heeft. Het weet niet wat een groep *betekent*: mensen geven de groepen achteraf een betekenis (“de koopjesjagers”), en die interpretatie kan fout zijn."
        ),
        kind: "careful",
      },

      /* ---------------------------------------------------------------- self-supervised */
      { h: t("Self-supervised learning: the data is the teacher", "Self-supervised learning: de data is de docent") },
      {
        p: t(
          "Labels are expensive, raw data is cheap. The trick of self-supervised learning is to make labels from the data itself. Hide the next word of a sentence and ask the model to predict it: the real next word is the answer. Every sentence on the internet becomes free training material. That is exactly how language models like GPT are pre-trained [@radford2018]. BERT hides words in the middle of a sentence instead [@devlin2018]. For images, a model can learn that two cropped and recoloured versions of the same photo belong together [@chen2020simclr].",
          "Labels zijn duur, ruwe data is goedkoop. De truc van self-supervised learning is labels uit de data zelf maken. Verberg het volgende woord van een zin en vraag het model dat te voorspellen: het echte volgende woord is het antwoord. Elke zin op internet wordt gratis trainingsmateriaal. Precies zo worden taalmodellen als GPT voorgetraind [@radford2018]. BERT verbergt in plaats daarvan woorden midden in een zin [@devlin2018]. Bij beelden kan een model leren dat twee bijgesneden en verkleurde versies van dezelfde foto bij elkaar horen [@chen2020simclr]."
        ),
      },
      { p: t("You can try next-word prediction and filling in a hidden word in the next chapter.", "Volgend woord voorspellen en een verborgen woord invullen probeer je in het volgende hoofdstuk.") },

      /* ---------------------------------------------------------------- reinforcement */
      { h: t("Reinforcement learning: learning from rewards", "Reinforcement learning: leren van beloningen") },
      {
        p: t(
          "Here nobody gives the right answer. An **agent** does something in an **environment**, and sometimes gets a **reward** (or a penalty). It has to work out itself which of its earlier actions led to it. In **Q-learning** [@watkins1992] the agent keeps a table with a value for every action in every situation: “how much reward do I expect if I do this here?” After every step it nudges that value toward what actually happened. To discover anything, it must sometimes try a random move: the balance between *exploring* and *exploiting* what it knows is a central problem in this field [@sutton2018].",
          "Hier geeft niemand het goede antwoord. Een **agent** doet iets in een **omgeving**, en krijgt soms een **beloning** (of een straf). Hij moet zelf uitzoeken welke van zijn eerdere acties daartoe leidden. Bij **Q-learning** [@watkins1992] houdt de agent een tabel bij met een waarde voor elke actie in elke situatie: “hoeveel beloning verwacht ik als ik dit hier doe?” Na elke stap schuift hij die waarde een beetje richting wat er echt gebeurde. Om iets te ontdekken moet hij soms een willekeurige zet proberen: de balans tussen *verkennen* en *benutten* wat hij al weet, is een kernprobleem in dit vakgebied [@sutton2018]."
        ),
      },
      {
        widget: "qlearn",
        title: t("Q-learning in a grid world", "Q-learning in een rasterwereld"),
        tryThis: [
          t("Watch the agent before training. Then train 1 episode at a time and watch the values spread backwards from the goal.", "Kijk naar de agent vóór het trainen. Train dan steeds 1 episode en zie hoe de waarden zich vanaf het doel terug verspreiden."),
          t("Train 100 episodes and watch the agent. Does it take the shortest route, or a safe one?", "Train 100 episodes en kijk naar de agent. Neemt hij de kortste route, of een veilige?"),
          t("Set exploration to 0% and forget everything. Does the agent still learn?", "Zet verkennen op 0% en laat alles vergeten. Leert de agent dan nog?"),
          t("Now **add the coin** and train a few hundred episodes. What does the agent learn to do? Is that what the designer wanted?", "Voeg nu **de munt toe** en train een paar honderd episodes. Wat leert de agent? Is dat wat de ontwerper wilde?"),
        ],
      },
      {
        note: t(
          "With the coin the agent learns to walk back and forth over it forever: that earns more reward than the goal. It does exactly what the reward says, not what we meant. This is called **reward hacking** or **specification gaming**, and it happens in real systems: a boat-racing agent learned to drive in circles collecting points instead of finishing the race [@openai2016coast]. DeepMind keeps a list of dozens of such cases [@krakovna2020]. Writing down what you really want turns out to be hard (chapter 9: alignment).",
          "Met de munt leert de agent er eindeloos heen en weer overheen te lopen: dat levert meer beloning op dan het doel. Hij doet precies wat de beloning zegt, niet wat we bedoelden. Dit heet **reward hacking** of **specification gaming**, en het gebeurt in echte systemen: een agent in een bootrace leerde rondjes te varen om punten te pakken in plaats van de race uit te varen [@openai2016coast]. DeepMind houdt een lijst bij met tientallen van zulke gevallen [@krakovna2020]. Opschrijven wat je echt wilt blijkt moeilijk (hoofdstuk 9: alignment)."
        ),
        kind: "careful",
      },
      {
        p: t(
          "Combine reinforcement learning with deep networks instead of a table and you get systems that learn Atari games from the screen pixels [@mnih2015], or AlphaGo [@silver2016].",
          "Combineer reinforcement learning met diepe netwerken in plaats van een tabel en je krijgt systemen die Atari-spellen leren van de pixels op het scherm [@mnih2015], of AlphaGo [@silver2016]."
        ),
      },

      /* ---------------------------------------------------------------- adversarial */
      { h: t("Adversarial examples: fooling a model", "Adversarial examples: een model misleiden") },
      {
        p: t(
          "In 2013 researchers found that you can change a photo so slightly that people see no difference, and a network that was right becomes confidently wrong [@szegedy2013]. The recipe is gradient descent turned around: instead of changing the **weights** to make the model *less* wrong, you change the **input** to make it *more* wrong. The *fast gradient sign method* nudges every pixel a tiny step in the worst direction [@goodfellow2014adv].",
          "In 2013 ontdekten onderzoekers dat je een foto zo weinig kunt veranderen dat mensen geen verschil zien, terwijl een netwerk dat het goed had ineens zelfverzekerd fout zit [@szegedy2013]. Het recept is gradient descent omgedraaid: in plaats van de **gewichten** te veranderen zodat het model *minder* fout zit, verander je de **invoer** zodat het *meer* fout zit. De *fast gradient sign method* duwt elke pixel een klein stapje in de slechtste richting [@goodfellow2014adv]."
        ),
      },
      {
        widget: "fgsm",
        title: t("An adversarial example: X or O?", "Een adversarial example: X of O?"),
        tryThis: [
          t("Slowly raise ε. At what size does the model change its mind? Does the right-hand picture still look like the same letter to you?", "Verhoog ε langzaam. Bij welke grootte verandert het model van mening? Lijkt het rechterplaatje voor jou nog op dezelfde letter?"),
          t("Compare the change pattern with “what the model looks at”. What do you notice?", "Vergelijk het patroon van de verandering met “waar het model naar kijkt”. Wat valt je op?"),
          t("Try a few other pictures. Are some easier to fool than others? (In the original paper, ε = 0.25 was enough to fool a simple model on handwritten digits almost every time [@goodfellow2014adv].)", "Probeer een paar andere plaatjes. Zijn sommige makkelijker te misleiden dan andere? (In het oorspronkelijke artikel was ε = 0,25 genoeg om een eenvoudig model op handgeschreven cijfers bijna altijd te misleiden [@goodfellow2014adv].)"),
        ],
      },
      {
        p: t(
          "This is not just a lab trick. A few stickers on a stop sign made an image classifier read it as a speed-limit sign [@eykholt2018]. Anyone who builds AI for something important has to think about attackers, and one defence is *adversarial training*: adding such fooling examples to the training data.",
          "Dit is niet alleen een truc in het lab. Een paar stickers op een stopbord zorgden ervoor dat een beeldclassificator het las als een snelheidsbord [@eykholt2018]. Wie AI bouwt voor iets belangrijks, moet aan aanvallers denken; één verdediging is *adversarial training*: zulke misleidende voorbeelden aan de trainingsdata toevoegen."
        ),
      },

      { h: t("Generative adversarial networks (GANs)", "Generative adversarial networks (GAN's)") },
      {
        p: t(
          "A GAN uses an opponent on purpose [@goodfellow2014gan]. A **generator** makes fake examples from random noise. A **discriminator** looks at real and fake examples and tries to tell them apart. Each learns from the other's success: the forger and the detective get better together, until the fakes are hard to tell from the real thing. GANs made the first convincing fake faces; today most image generators use other methods (diffusion), but the idea of learning against an opponent is still used.",
          "Een GAN gebruikt expres een tegenstander [@goodfellow2014gan]. Een **generator** maakt nepvoorbeelden uit willekeurige ruis. Een **discriminator** bekijkt echte en nepvoorbeelden en probeert ze uit elkaar te houden. Elk leert van het succes van de ander: de vervalser en de rechercheur worden samen beter, tot de vervalsingen moeilijk van echt te onderscheiden zijn. GAN's maakten de eerste overtuigende nepgezichten; tegenwoordig gebruiken de meeste beeldgeneratoren andere methoden (diffusie), maar het idee van leren tegen een tegenstander wordt nog steeds gebruikt."
        ),
      },
      {
        widget: "gan",
        title: t("A GAN with numbers instead of pictures", "Een GAN met getallen in plaats van plaatjes"),
        tryThis: [
          t("Press **Train**. Watch the orange bars (generator) move toward the blue bars (real data), and the white curve flatten toward 50%.", "Druk op **Train**. Kijk hoe de oranje staven (generator) naar de blauwe staven (echte data) schuiven, en hoe de witte curve richting 50% afvlakt."),
          t("While it trains, move the real data's centre. The discriminator notices first; then the generator follows.", "Verschuif tijdens het trainen het midden van de echte data. De discriminator merkt het eerst; daarna volgt de generator."),
          t("Start over with **1** discriminator step per generator step. Training GANs is known to be unstable: look for *mode collapse*, where the generator makes nearly the same number every time.", "Begin opnieuw met **1** discriminatorstap per generatorstap. GAN's trainen staat bekend als instabiel: let op *mode collapse*, waarbij de generator bijna elke keer hetzelfde getal maakt."),
        ],
      },

      /* ---------------------------------------------------------------- in steps */
      { h: t("Learning in steps: pre-training, fine-tuning, feedback", "Leren in stappen: voortrainen, finetunen, feedback") },
      {
        p: t(
          "Big systems combine several kinds of learning. A chat assistant is typically made in three steps [@ouyang2022]:",
          "Grote systemen combineren meerdere soorten leren. Een chatassistent wordt meestal in drie stappen gemaakt [@ouyang2022]:"
        ),
      },
      {
        ordered: true,
        list: [
          t("**Pre-training** (self-supervised): predict the next token on an enormous amount of text. The model learns language and a lot about the world, but it just continues text; it does not follow instructions.", "**Voortrainen** (self-supervised): voorspel het volgende token op een enorme hoeveelheid tekst. Het model leert taal en veel over de wereld, maar het vult alleen tekst aan; het volgt geen instructies."),
          t("**Fine-tuning** (supervised): continue training on a much smaller set of example conversations written by people. Re-using what was learned for a new task is called *transfer learning*.", "**Finetunen** (supervised): verder trainen op een veel kleinere set voorbeeldgesprekken die door mensen zijn geschreven. Wat geleerd is hergebruiken voor een nieuwe taak heet *transfer learning*."),
          t("**Learning from feedback** (reinforcement): people compare two answers and pick the better one; a second model learns to predict their choice, and that prediction is used as the reward [@christiano2017; @ouyang2022]. This is called RLHF. In *Constitutional AI*, part of that feedback comes from a model that checks answers against written principles [@bai2022].", "**Leren van feedback** (reinforcement): mensen vergelijken twee antwoorden en kiezen het betere; een tweede model leert hun keuze te voorspellen, en die voorspelling wordt de beloning [@christiano2017; @ouyang2022]. Dit heet RLHF. Bij *Constitutional AI* komt een deel van die feedback van een model dat antwoorden toetst aan opgeschreven principes [@bai2022]."),
        ],
      },
      {
        note: t(
          "Notice that the reward in step 3 is a *prediction* of what people like. A model can learn to please that predictor without being more correct, for example by sounding confident or agreeing with the user. Reward hacking again, but now with words.",
          "Merk op dat de beloning in stap 3 een *voorspelling* is van wat mensen goed vinden. Een model kan leren die voorspeller tevreden te stellen zonder correcter te worden, bijvoorbeeld door zelfverzekerd te klinken of de gebruiker gelijk te geven. Weer reward hacking, maar nu met woorden."
        ),
        kind: "think",
      },
      {
        quiz: [
          {
            q: t("A shop groups its customers by buying behaviour, without knowing the groups beforehand. Which kind of learning?", "Een winkel deelt zijn klanten in groepen in op basis van koopgedrag, zonder de groepen vooraf te kennen. Welke soort leren?"),
            options: t(["Supervised", "Unsupervised", "Reinforcement"], ["Supervised", "Unsupervised", "Reinforcement"]),
            answer: 1,
            explain: t("There are no labels: the method looks for structure itself, for example with k-means.", "Er zijn geen labels: de methode zoekt zelf structuur, bijvoorbeeld met k-means."),
          },
          {
            q: t("Why is “predict the next word” called *self-supervised*?", "Waarom heet “voorspel het volgende woord” *self-supervised*?"),
            options: t(["Because the model checks its own answers", "Because the right answer comes from the text itself, so nobody has to label anything", "Because no computer is needed"], ["Omdat het model zijn eigen antwoorden controleert", "Omdat het goede antwoord uit de tekst zelf komt, dus niemand hoeft iets te labelen", "Omdat er geen computer nodig is"]),
            answer: 1,
            explain: t("The next word is already in the text. That is why language models can train on so much data.", "Het volgende woord staat al in de tekst. Daarom kunnen taalmodellen op zo veel data trainen."),
          },
          {
            q: t("The agent with the coin never reaches the goal. What went wrong?", "De agent met de munt bereikt het doel nooit. Wat ging er mis?"),
            options: t(["It did not train long enough", "The reward did not describe what the designer really wanted", "The exploration was too high"], ["Hij trainde niet lang genoeg", "De beloning beschreef niet wat de ontwerper echt wilde", "Er werd te veel verkend"]),
            answer: 1,
            explain: t("It maximised the reward perfectly. The problem was in the reward: specification gaming.", "Hij maximaliseerde de beloning perfect. Het probleem zat in de beloning: specification gaming."),
          },
          {
            q: t("How does an adversarial example differ from normal training?", "Hoe verschilt een adversarial example van gewoon trainen?"),
            options: t(["It changes the input to make the model more wrong, instead of the weights to make it less wrong", "It uses more data", "It trains two models at once"], ["Het verandert de invoer zodat het model meer fout zit, in plaats van de gewichten zodat het minder fout zit", "Het gebruikt meer data", "Het traint twee modellen tegelijk"]),
            answer: 0,
            explain: t("Same gradient, opposite goal. (Training two models against each other is a GAN.)", "Dezelfde gradiënt, het omgekeerde doel. (Twee modellen tegen elkaar trainen is een GAN.)"),
          },
        ],
      },
    ],
  });
})();
