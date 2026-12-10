/* content/07-transformers.js: chapter 7, the transformer ("Attention is all you need"):
   attention step by step, heads, positional encoding, the architecture, and scale. */
window.AI = window.AI || {};

(function () {
  const t = (en, nl) => ({ en, nl });

  AI.chapters.push({
    id: "transformers",
    title: t("Transformers: attention is all you need", "Transformers: attention is all you need"),
    summary: t("Attention step by step, attention heads, positional encoding and the full architecture.", "Attention stap voor stap, attention-heads, positionele codering en de hele architectuur."),
    minutes: 45,
    intro: t(
      "In 2017 eight researchers at Google published a paper with a bold title: “Attention is all you need” [@vaswani2017]. The design it introduced, the **transformer**, is the T in GPT and sits inside practically every large language model today.",
      "In 2017 publiceerden acht onderzoekers bij Google een artikel met een gedurfde titel: “Attention is all you need” [@vaswani2017]. Het ontwerp dat ze introduceerden, de **transformer**, is de T in GPT en zit in vrijwel elk groot taalmodel van nu."
    ),
    blocks: [
      { h: t("The problem: words far apart", "Het probleem: woorden ver uit elkaar") },
      {
        p: t(
          "Read this sentence: *The animal didn't cross the street because **it** was too tired.* What does *it* refer to? To you that is obvious: tired animals don't cross streets. Now change one word: *…because **it** was too wide.* Now *it* is the street [@uszkoreit2017]. To understand a word you sometimes need a word much further on in the sentence.",
          "Lees deze zin: *The animal didn't cross the street because **it** was too tired.* (Het dier stak de straat niet over omdat **het** te moe was.) Waar verwijst *it* naar? Voor jou is dat duidelijk: moe dier steekt niet over. Verander nu één woord: *…because **it** was too wide* (te breed). Nu is *it* de straat [@uszkoreit2017]. Om een woord te begrijpen heb je soms een woord nodig dat veel verderop in de zin staat."
        ),
      },
      {
        p: t(
          "Before 2017, language networks read text one word at a time and kept a running summary (recurrent networks, such as the LSTM [@hochreiter1997]). Information from early words faded along the way, and the word-by-word reading made training slow, because it could not be split over many processors. **Attention** was invented to let a translation model look back at any word of the input directly [@bahdanau2014]. The transformer's bold step was to drop the word-by-word reading entirely and use attention for everything.",
          "Vóór 2017 lazen taalnetwerken tekst woord voor woord en hielden ze een lopende samenvatting bij (recurrente netwerken, zoals de LSTM [@hochreiter1997]). Informatie van vroege woorden vervaagde onderweg, en het woord-voor-woord lezen maakte trainen traag, omdat het niet over veel processors verdeeld kon worden. **Attention** werd bedacht zodat een vertaalmodel direct naar elk woord van de invoer kon terugkijken [@bahdanau2014]. De gedurfde stap van de transformer was het woord-voor-woord lezen helemaal te schrappen en voor alles attention te gebruiken."
        ),
      },
      {
        note: t(
          "In Dutch this example has no ambiguity at all: *het dier … omdat **het** te moe was* versus *de straat … omdat **die** te breed was*. Grammar gives the answer. Languages hide information in different places, and a model has to learn all of them.",
          "In het Nederlands is dit voorbeeld helemaal niet dubbelzinnig: *het dier … omdat **het** te moe was* tegenover *de straat … omdat **die** te breed was*. De grammatica geeft het antwoord. Talen verstoppen informatie op verschillende plekken, en een model moet die allemaal leren."
        ),
        kind: "think",
        title: t("And in Dutch?", "En in het Nederlands?"),
      },
      { h: t("Attention, step by step", "Attention, stap voor stap") },
      {
        p: t(
          "In self-attention every token makes three vectors from its own vector, each with its own learned weights:",
          "Bij self-attention maakt elk token drie vectoren uit zijn eigen vector, elk met eigen geleerde gewichten:"
        ),
      },
      {
        list: [
          t("a **query** *q*: “what am I looking for?”", "een **query** *q*: “waar zoek ik naar?”"),
          t("a **key** *k*: “what do I have to offer?”", "een **key** *k*: “wat heb ik te bieden?”"),
          t("a **value** *v*: “what I pass on if you pick me”", "een **value** *v*: “wat ik doorgeef als je mij kiest”"),
        ],
      },
      {
        p: t(
          "Then, for one token: multiply its query with every key (a *dot product*: multiply the numbers pairwise and add them up). A high result means a good match. Divide by √d, the square root of the vector length, to keep the numbers in a workable range. Softmax turns the results into weights that add up to 100%. Finally the token takes the weighted mix of all values. In one formula, from section 3.2 of the paper [@vaswani2017]:",
          "Dan, voor één token: vermenigvuldig zijn query met elke key (een *inproduct*: vermenigvuldig de getallen paarsgewijs en tel ze op). Een hoge uitkomst betekent een goede match. Deel door √d, de wortel van de lengte van de vector, om de getallen in een werkbaar bereik te houden. Softmax maakt van de uitkomsten gewichten die samen 100% zijn. Ten slotte neemt het token de gewogen mix van alle values. In één formule, uit paragraaf 3.2 van het artikel [@vaswani2017]:"
        ),
      },
      { p: t("`Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V`", "`Attention(Q, K, V) = softmax(Q·Kᵀ / √d) · V`") },
      {
        widget: "attention",
        title: t("Attention calculator and heads", "Attention-rekenmachine en heads"),
        tryThis: [
          t("Pick the word **it** and follow the sums. Which word gets most attention? Now change the last word to **wide**.", "Kies het woord **it** en volg de sommen. Welk woord krijgt de meeste attention? Verander nu het laatste woord in **wide**."),
          t("Check one row of the table yourself: multiply the query and a key number by number, add up, divide by 2.", "Controleer zelf één rij van de tabel: vermenigvuldig de query en een key getal voor getal, tel op, deel door 2."),
          t("Switch to head 2 and head 3. Each head looks for something different; a real model has many heads per layer and many layers.", "Wissel naar head 2 en head 3. Elke head zoekt naar iets anders; een echt model heeft veel heads per laag en veel lagen."),
          t("Turn on the **causal mask** and look at the matrix. What changes for the word **it**? Why would a model that writes text need this mask?", "Zet het **causale masker** aan en kijk naar de matrix. Wat verandert er voor het woord **it**? Waarom heeft een model dat tekst schrijft dit masker nodig?"),
        ],
      },
      {
        p: t(
          "In this demo the vectors were made by hand, with four numbers that have a name. In a trained model they have hundreds of numbers, nobody chose what they mean, and the meaning is usually spread over many numbers. Researchers have found heads in trained models that, for example, attend to the previous word, or link a pronoun to the noun it refers to [@clark2019], and heads that copy patterns that appeared earlier in the text [@olsson2022].",
          "In deze demo zijn de vectoren met de hand gemaakt, met vier getallen die een naam hebben. In een getraind model hebben ze honderden getallen, heeft niemand gekozen wat ze betekenen, en is de betekenis meestal over veel getallen verspreid. Onderzoekers vonden in getrainde modellen heads die bijvoorbeeld naar het vorige woord kijken, of een voornaamwoord koppelen aan het zelfstandig naamwoord waar het naar verwijst [@clark2019], en heads die patronen kopiëren die eerder in de tekst voorkwamen [@olsson2022]."
        ),
      },
      {
        note: t(
          "Every token attends to every other token, so a text twice as long needs four times as many attention scores. That is one reason why the length of the context a model can handle is limited, and why long inputs cost more.",
          "Elk token kijkt naar elk ander token, dus een twee keer zo lange tekst heeft vier keer zoveel attention-scores nodig. Dat is één reden waarom de lengte van de context die een model aankan beperkt is, en waarom lange invoer meer kost."
        ),
        kind: "think",
      },
      { h: t("Word order: positional encoding", "Woordvolgorde: positionele codering") },
      {
        p: t(
          "Attention compares every token with every other token, but it does not see the order: *dog bites man* and *man bites dog* would look the same. So the transformer adds a pattern to every token's vector that depends on its position. The original paper uses waves of different speeds (section 3.5) [@vaswani2017]:",
          "Attention vergelijkt elk token met elk ander token, maar ziet de volgorde niet: *hond bijt man* en *man bijt hond* zouden er hetzelfde uitzien. Daarom telt de transformer bij de vector van elk token een patroon op dat afhangt van zijn positie. Het oorspronkelijke artikel gebruikt golven van verschillende snelheden (paragraaf 3.5) [@vaswani2017]:"
        ),
      },
      {
        widget: "posenc",
        title: t("Positional encoding as a heatmap", "Positionele codering als heatmap"),
        tryThis: [
          t("Each row is one position. Why do the left columns change colour much faster than the right columns?", "Elke rij is één positie. Waarom veranderen de linkerkolommen veel sneller van kleur dan de rechter?"),
          t("Move the position slider. Which positions look most like the chosen one?", "Verschuif de positie. Welke posities lijken het meest op de gekozen positie?"),
        ],
      },
      { h: t("The whole architecture", "De hele architectuur") },
      {
        p: t(
          "Attention is one part of a **block**. A transformer stacks many identical blocks, each with its own weights. The original transformer was made for translation and had two halves: an **encoder** that reads the sentence to translate, and a **decoder** that writes the translation word by word. GPT-style chat models keep only the decoder half [@radford2018]; BERT keeps only the encoder half, which suits understanding and classifying text [@devlin2018]. Click through the diagram, which follows Figure 1 of the paper.",
          "Attention is één onderdeel van een **blok**. Een transformer stapelt veel identieke blokken, elk met eigen gewichten. De oorspronkelijke transformer was gemaakt voor vertalen en had twee helften: een **encoder** die de te vertalen zin leest, en een **decoder** die de vertaling woord voor woord schrijft. GPT-achtige chatmodellen houden alleen de decoderhelft over [@radford2018]; BERT houdt alleen de encoderhelft over, wat past bij tekst begrijpen en indelen [@devlin2018]. Klik door het diagram, dat figuur 1 van het artikel volgt."
        ),
      },
      {
        widget: "architecture",
        title: t("Inside a transformer", "In een transformer"),
        tryThis: [
          t("Find the three places where attention is used in the original version. How do they differ?", "Zoek de drie plekken waar attention gebruikt wordt in de oorspronkelijke versie. Hoe verschillen ze?"),
          t("Switch to decoder-only. Which part disappeared, and why is it not needed for a chatbot?", "Wissel naar alleen-decoder. Welk onderdeel verdween, en waarom is dat niet nodig voor een chatbot?"),
          t("Which block is the small neural network from chapter 3?", "Welk blok is het kleine neurale netwerk uit hoofdstuk 3?"),
        ],
      },
      { h: t("Bigger, and bigger", "Groter, en groter") },
      {
        p: t(
          "The original transformer had about 65 million weights (213 million for the big version) and trained for a few days on eight graphics cards [@vaswani2017]. Because a transformer processes all tokens at once, it can be trained on many processors in parallel, and it keeps improving as it gets bigger and sees more data, in a surprisingly predictable way [@kaplan2020]. GPT-3 had 175 billion weights [@brown2020]. Newer models are larger still, and most companies no longer publish the details.",
          "De oorspronkelijke transformer had ongeveer 65 miljoen gewichten (213 miljoen voor de grote versie) en trainde een paar dagen op acht grafische kaarten [@vaswani2017]. Omdat een transformer alle tokens tegelijk verwerkt, kan hij parallel op veel processors getraind worden, en hij blijft beter worden naarmate hij groter wordt en meer data ziet, op een verrassend voorspelbare manier [@kaplan2020]. GPT-3 had 175 miljard gewichten [@brown2020]. Nieuwere modellen zijn nog groter, en de meeste bedrijven publiceren de details niet meer."
        ),
      },
      {
        note: t(
          "Nothing in the architecture “knows” grammar, facts or reasoning. Those abilities come from training a very large network on a very large amount of text to predict the next token. Whether that amounts to understanding is a question researchers still disagree about; see for example the critical paper by Bender, Gebru and colleagues [@bender2021].",
          "Niets in de architectuur “kent” grammatica, feiten of redeneren. Die vaardigheden ontstaan door een heel groot netwerk op een heel grote hoeveelheid tekst te trainen om het volgende token te voorspellen. Of dat neerkomt op begrijpen, is een vraag waar onderzoekers het nog steeds oneens over zijn; zie bijvoorbeeld het kritische artikel van Bender, Gebru en collega's [@bender2021]."
        ),
        kind: "discuss",
      },
      {
        quiz: [
          {
            q: t("In attention, what decides how much attention token A pays to token B?", "Wat bepaalt bij attention hoeveel aandacht token A aan token B geeft?"),
            options: t(["How close B is to A in the sentence", "How well A's query matches B's key (their dot product, after softmax)", "How often B appears in the training data"], ["Hoe dicht B bij A in de zin staat", "Hoe goed de query van A past bij de key van B (hun inproduct, na softmax)", "Hoe vaak B in de trainingsdata voorkomt"]),
            answer: 1,
            explain: t("Distance plays no direct role; that's why positional encoding is added.", "Afstand speelt geen directe rol; daarom wordt positionele codering toegevoegd."),
          },
          {
            q: t("Why does a text-writing model use a causal mask?", "Waarom gebruikt een model dat tekst schrijft een causaal masker?"),
            options: t(["So a token cannot look at the tokens after it, which do not exist yet while writing", "To save memory", "To hide private information"], ["Zodat een token niet naar de tokens erna kan kijken, die tijdens het schrijven nog niet bestaan", "Om geheugen te besparen", "Om privégegevens te verbergen"]),
            answer: 0,
            explain: t("During training the whole sentence is known, so the mask stops the model from cheating by looking at the answer.", "Tijdens het trainen is de hele zin bekend, dus het masker voorkomt dat het model spiekt door naar het antwoord te kijken."),
          },
          {
            q: t("Which part of the original transformer do GPT-style chat models leave out?", "Welk deel van de oorspronkelijke transformer laten GPT-achtige chatmodellen weg?"),
            options: t(["The decoder", "The encoder (and the encoder–decoder attention)", "The feed-forward layers"], ["De decoder", "De encoder (en de encoder-decoder-attention)", "De feed-forward-lagen"]),
            answer: 1,
            explain: t("There is no separate input sentence to translate: the prompt and the answer are one stream of tokens.", "Er is geen aparte invoerzin om te vertalen: de prompt en het antwoord zijn één stroom tokens."),
          },
        ],
      },
    ],
  });
})();
