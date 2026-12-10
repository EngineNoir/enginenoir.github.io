/* content/06-language.js: chapter 6, how a language model turns text into predictions:
   tokens, word vectors, next-token prediction, and sampling (temperature, top-k, top-p). */
window.AI = window.AI || {};

(function () {
  const t = (en, nl) => ({ en, nl });

  AI.chapters.push({
    id: "language",
    title: t("Predicting the next word", "Het volgende woord voorspellen"),
    summary: t("Tokens, word vectors, a word-chain model, and temperature, top-k and top-p.", "Tokens, woordvectoren, een woordkettingmodel, en temperatuur, top-k en top-p."),
    minutes: 35,
    intro: t(
      "A large language model (LLM) does one thing over and over: given the text so far, give a chance to every possible next token, pick one, and repeat. Everything a chatbot writes comes out of that loop.",
      "Een groot taalmodel (LLM) doet steeds één ding: geef, gegeven de tekst tot nu toe, elk mogelijk volgend token een kans, kies er één, en herhaal. Alles wat een chatbot schrijft, komt uit die lus."
    ),
    blocks: [
      { h: t("From text to tokens", "Van tekst naar tokens") },
      {
        p: t(
          "A network computes with numbers, not letters. So text is first cut into **tokens**: whole words, pieces of words, or single characters, each with a number. Most models learn their pieces with **byte-pair encoding**: start with single characters and keep gluing together the pair that occurs most often [@sennrich2016]. Common words become one token; rare words are built from pieces.",
          "Een netwerk rekent met getallen, niet met letters. Daarom wordt tekst eerst in **tokens** geknipt: hele woorden, stukjes van woorden, of losse tekens, elk met een nummer. De meeste modellen leren hun stukjes met **byte-pair encoding**: begin met losse tekens en plak steeds het paar dat het vaakst voorkomt aan elkaar [@sennrich2016]. Veelvoorkomende woorden worden één token; zeldzame woorden worden uit stukjes opgebouwd."
        ),
      },
      {
        widget: "bpe",
        title: t("A tokenizer that learns its pieces", "Een tokenizer die zijn stukjes leert"),
        tryThis: [
          t("Set the number of merges to 0, then raise it one at a time. Which pairs are glued first, and why those?", "Zet het aantal samenvoegingen op 0 en verhoog het dan stap voor stap. Welke paren worden het eerst samengevoegd, en waarom die?"),
          t("Type a word that is not in the training text. How is it cut up?", "Typ een woord dat niet in de trainingstekst staat. Hoe wordt het geknipt?"),
          t("Paste a sentence in another language into the training text. What changes?", "Plak een zin in een andere taal in de trainingstekst. Wat verandert er?"),
        ],
      },
      {
        note: t(
          "Because a model sees tokens and not letters, simple letter tasks can be surprisingly hard for it, such as counting the letters in a word or spelling it backwards. Languages that were rare in the training text are cut into more, smaller pieces, which makes them slower and more expensive to use.",
          "Omdat een model tokens ziet en geen letters, kunnen eenvoudige lettertaken verrassend moeilijk voor het zijn, zoals de letters in een woord tellen of het achterstevoren spellen. Talen die zeldzaam waren in de trainingstekst worden in meer, kleinere stukjes geknipt, waardoor ze trager en duurder in gebruik zijn."
        ),
        kind: "think",
      },
      { h: t("From tokens to vectors", "Van tokens naar vectoren") },
      {
        p: t(
          "Each token number is then looked up in a big table that turns it into a **vector**: a list of hundreds or thousands of numbers (an *embedding*). Those numbers are learned during training. Tokens that are used in similar ways end up with similar vectors, and directions in this space can even carry meaning: in the famous word2vec example, the vector for *king − man + woman* lands near *queen* [@mikolov2013]. Such vectors also absorb the stereotypes in the text they were learned from.",
          "Elk tokennummer wordt dan opgezocht in een grote tabel die er een **vector** van maakt: een lijst van honderden of duizenden getallen (een *embedding*). Die getallen worden tijdens het trainen geleerd. Tokens die op een vergelijkbare manier gebruikt worden, krijgen vergelijkbare vectoren, en richtingen in die ruimte kunnen zelfs betekenis dragen: in het bekende word2vec-voorbeeld komt de vector van *koning − man + vrouw* uit bij *koningin* [@mikolov2013]. Zulke vectoren nemen ook de stereotypen over uit de tekst waarmee ze geleerd zijn."
        ),
      },
      { h: t("A word-chain model", "Een woordkettingmodel") },
      {
        p: t(
          "The simplest language model just counts: after *the cat*, which word came next how often? Claude Shannon already made text this way in 1948 [@shannon1948]. Below, a model counts the words in about thirty short sentences and writes by picking the next word based on those counts.",
          "Het eenvoudigste taalmodel telt gewoon: welk woord kwam na *de kat* hoe vaak? Claude Shannon maakte al in 1948 tekst op deze manier [@shannon1948]. Hieronder telt een model de woorden in een dertigtal korte zinnen en schrijft het door het volgende woord te kiezen op basis van die tellingen."
        ),
      },
      {
        widget: "ngram",
        title: t("Write with a word-chain model", "Schrijf met een woordkettingmodel"),
        tryThis: [
          t("With **0** words of context: is it a sentence? With **1**? With **2**?", "Met **0** woorden context: is het een zin? Met **1**? Met **2**?"),
          t("With 2 words of context, compare the generated text with the training text (at the bottom). How much is copied word for word?", "Vergelijk met 2 woorden context de gemaakte tekst met de trainingstekst (onderaan). Hoeveel is woord voor woord gekopieerd?"),
          t("**Fill the gap**: try sentences with ___ in different places. When does the word after the gap help?", "**Vul het gat**: probeer zinnen met ___ op verschillende plekken. Wanneer helpt het woord na het gat?"),
        ],
      },
      {
        p: t(
          "A count table has two big problems. With a longer context, almost every combination of words is new, so there is nothing to count. And it cannot see that *dog* and *puppy* are similar. A neural language model solves both: it does not look up counts, it *computes* the chances from the word vectors, so it can generalise to combinations it never saw. And with a transformer (next chapter) the context can be thousands of tokens long.",
          "Een teltabel heeft twee grote problemen. Met een langere context is bijna elke combinatie van woorden nieuw, dus er valt niets te tellen. En hij kan niet zien dat *hond* en *puppy* op elkaar lijken. Een neuraal taalmodel lost beide op: het zoekt geen tellingen op maar *berekent* de kansen uit de woordvectoren, dus het kan generaliseren naar combinaties die het nooit zag. En met een transformer (volgend hoofdstuk) kan de context duizenden tokens lang zijn."
        ),
      },
      { h: t("Temperature, top-k and top-p", "Temperatuur, top-k en top-p") },
      {
        p: t(
          "The model's last layer gives every token in its vocabulary a score, a *logit*. The **softmax** function turns the scores into chances that add up to 100%. Then one token is drawn at random according to those chances. Three settings change how that draw works:",
          "De laatste laag van het model geeft elk token in zijn woordenschat een score, een *logit*. De **softmax**-functie maakt van de scores kansen die samen 100% zijn. Dan wordt er willekeurig één token getrokken volgens die kansen. Drie instellingen veranderen hoe die trekking werkt:"
        ),
      },
      {
        table: {
          head: [t("Setting", "Instelling"), t("What it does", "Wat het doet"), t("Effect", "Effect")],
          rows: [
            [t("**Temperature** T", "**Temperatuur** T"), t("Divide all scores by T before softmax [@hinton2015].", "Deel alle scores door T vóór de softmax [@hinton2015]."), t("T < 1: the likely tokens get even likelier: safer, more repetitive. T > 1: the chances become more equal: more surprising, more mistakes. T close to 0: always the most likely token.", "T < 1: waarschijnlijke tokens worden nog waarschijnlijker: veiliger, eentoniger. T > 1: de kansen worden gelijker: verrassender, meer fouten. T dicht bij 0: altijd het waarschijnlijkste token.")],
            [t("**Top-k**", "**Top-k**"), t("Keep only the k most likely tokens [@fan2018].", "Houd alleen de k waarschijnlijkste tokens over [@fan2018]."), t("Removes the long tail of unlikely tokens, but k is the same whether the model is sure or not.", "Haalt de lange staart van onwaarschijnlijke tokens weg, maar k is hetzelfde of het model nu zeker is of niet.")],
            [t("**Top-p** (nucleus)", "**Top-p** (nucleus)"), t("Keep the smallest group of tokens that together has at least chance p [@holtzman2019].", "Houd de kleinste groep tokens over die samen minstens kans p heeft [@holtzman2019]."), t("Adapts: when the model is sure, few tokens remain; when it is unsure, more.", "Past zich aan: als het model zeker is, blijven er weinig tokens over; als het twijfelt, meer.")],
          ],
        },
      },
      {
        widget: "sampling",
        title: t("Sampling the next word", "Het volgende woord trekken"),
        tryThis: [
          t("Pick 100 times at temperature 1. Then at 0.2 and at 2.5. What happens to the counts?", "Kies 100 keer bij temperatuur 1. Dan bij 0,2 en bij 2,5. Wat gebeurt er met de tellingen?"),
          t("Choose the France prompt. Why does temperature hardly matter there, until it gets very high?", "Kies de zin over Frankrijk. Waarom maakt de temperatuur daar weinig uit, tot hij heel hoog wordt?"),
          t("Set top-p to 0.8 and switch between the prompts. How many words remain for each? Compare with top-k = 3.", "Zet top-p op 0,8 en wissel tussen de zinnen. Hoeveel woorden blijven er telkens over? Vergelijk met top-k = 3."),
          t("Go back to the word-chain model above: it has the same temperature and top-k sliders.", "Ga terug naar het woordkettingmodel hierboven: dat heeft dezelfde schuifjes voor temperatuur en top-k."),
        ],
      },
      {
        note: t(
          "Because a token is drawn at random, the same question can get a different answer each time. And nothing in this loop checks whether a sentence is **true**: the model picks what is *likely* to come next. A fluent, likely-sounding sentence can be completely false. That is one reason why language models “hallucinate” [@ji2023].",
          "Omdat er willekeurig een token wordt getrokken, kan dezelfde vraag elke keer een ander antwoord krijgen. En niets in deze lus controleert of een zin **waar** is: het model kiest wat *waarschijnlijk* volgt. Een vloeiende, aannemelijk klinkende zin kan helemaal onwaar zijn. Dat is één reden waarom taalmodellen “hallucineren” [@ji2023]."
        ),
        kind: "careful",
      },
      {
        quiz: [
          {
            q: t("You want a model to give the same, most likely answer every time. Which setting?", "Je wilt dat een model elke keer hetzelfde, waarschijnlijkste antwoord geeft. Welke instelling?"),
            options: t(["Temperature close to 0", "Temperature 2", "Top-p = 1"], ["Temperatuur dicht bij 0", "Temperatuur 2", "Top-p = 1"]),
            answer: 0,
            explain: t("A very low temperature makes the biggest score win almost always (this is also called *greedy* decoding).", "Een heel lage temperatuur laat de grootste score bijna altijd winnen (dit heet ook *greedy* decoderen)."),
          },
          {
            q: t("What is the difference between top-k and top-p?", "Wat is het verschil tussen top-k en top-p?"),
            options: t(["Top-k keeps a fixed number of tokens; top-p keeps as many as needed to reach a total chance p", "Top-k is for images, top-p for text", "There is no difference"], ["Top-k houdt een vast aantal tokens over; top-p zoveel als nodig om samen kans p te halen", "Top-k is voor beelden, top-p voor tekst", "Er is geen verschil"]),
            answer: 0,
            explain: t("So top-p keeps few options when the model is sure, and more when it is not.", "Daardoor houdt top-p weinig opties over als het model zeker is, en meer als het twijfelt."),
          },
          {
            q: t("Why can a language model state something false with confidence?", "Waarom kan een taalmodel iets onwaars zelfverzekerd beweren?"),
            options: t(["Because it is programmed to lie", "Because it picks tokens that are likely to follow, and likely is not the same as true", "Because the temperature is always too high"], ["Omdat het geprogrammeerd is om te liegen", "Omdat het tokens kiest die waarschijnlijk volgen, en waarschijnlijk is niet hetzelfde als waar", "Omdat de temperatuur altijd te hoog staat"]),
            answer: 1,
            explain: t("Nothing in next-token prediction checks facts. Some systems add a search step or sources, but the core loop stays the same.", "Niets in volgend-token-voorspelling controleert feiten. Sommige systemen voegen een zoekstap of bronnen toe, maar de kernlus blijft hetzelfde."),
          },
        ],
      },
    ],
  });
})();
