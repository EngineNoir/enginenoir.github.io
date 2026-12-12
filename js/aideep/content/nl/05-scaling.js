/* Dutch version of ../05-scaling.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/05-scaling.js: chapter 5, scaling laws and what the training loss measures: power laws,
   compute-optimal training (Chinchilla), loss as compression (cross-entropy, Shannon), forward and
   reverse KL, the debate about emergent abilities, and the bitter lesson. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "scaling",
  title: "Scaling laws en wat een loss meet",
  summary: "Waarom de loss daalt volgens een machtswet, hoe je een computebudget verdeelt, waarom tekst voorspellen compressie is, en of vermogens plotseling opduiken.",
  minutes: 45,
  intro:
    "Veel van de vooruitgang in AI sinds 2019 kwam voort uit een verrassende regelmaat: de loss van een taalmodel daalt geleidelijk en voorspelbaar als je parameters, data en compute toevoegt. Dit hoofdstuk gaat over die regelmaat, over wat de loss eigenlijk meet, en over wat die je niet vertelt.",
  blocks: [
    { h: "Machtswetten" },
    {
      p: "Kaplan en collega's trainden veel taalmodellen van verschillende grootte en vonden dat de testloss een **machtswet** (power law) volgde in modelgrootte, datasetgrootte en compute, over vele ordes van grootte: ruwweg `L(N) ∝ N^(−α)` als data niet de beperking is [@kaplan2020]. Op een log-log-grafiek is een machtswet een rechte lijn. Daardoor kon je goedkoop kleine modellen trainen, de lijn fitten, en voorspellen hoe goed een honderd keer groter model zou zijn voordat je er het geld aan uitgaf.",
    },
    {
      p: "Een machtswet zegt ook iets ontnuchterends: elke even grote stap omlaag in loss kost een constante **factor** meer compute. Het halveren van de reduceerbare loss kan duizend keer zoveel compute kosten, dus vooruitgang langs zo'n lijn vraagt exponentieel groeiende budgetten.",
    },

    { h: "Hoe je een computebudget besteedt" },
    {
      p: "Trainen kost ongeveer `C ≈ 6 · N · D` floating-pointbewerkingen, voor *N* parameters en *D* trainingstokens: twee bewerkingen per parameter per token voor de forward pass, vier voor de backward pass. Bij een vast budget ziet een groter model minder tokens. Hoffmann en collega's fitten de loss als `L(N, D) = E + A / N^α + B / D^β`: een onreduceerbaar deel *E* (de entropie van tekst zelf), plus een deel door te weinig parameters, plus een deel door te weinig data [@hoffmann2022].",
    },
    {
      widget: "scaling",
      title: "Vind het compute-optimale model",
      tryThis: [
        "Kijk naar de linkergrafiek: waarom is de loss een dal, en niet steeds lager voor grotere modellen?",
        "Verhoog het budget met een factor 100. Hoeveel groter wordt het beste model, en hoeveel meer tokens ziet het? Lees het aantal tokens per parameter af.",
        "Waar zitten GPT-3 en Gopher in de rechtergrafiek ten opzichte van de compute-optimale lijn? Chinchilla gebruikte ongeveer evenveel compute als Gopher. Wat deed het anders?",
        "Wijs in de linkergrafiek een model aan dat tien keer te groot is voor het budget. Hoeveel loss geef je weg?",
      ],
    },
    {
      p: "Het antwoord van het artikel: modelgrootte en data moeten met compute ongeveer **even hard** groeien, zo'n 20 tokens per parameter. Eerdere grote modellen waren veel te groot geweest voor hun data. Chinchilla (70 miljard parameters, 1,4 biljoen tokens) versloeg het vier keer grotere Gopher met dezelfde compute [@hoffmann2022].",
    },
    {
      note: "\"Compute-optimaal\" betekent de goedkoopste manier om tot een bepaalde loss te *trainen*. Een model dat miljarden vragen gaat beantwoorden, is goedkoper in *gebruik* als het kleiner is, dus veel recente modellen worden met opzet op veel meer dan 20 tokens per parameter getraind.",
      kind: "careful",
    },

    { h: "Tekst voorspellen is compressie" },
    {
      p: "De loss van een taalmodel is de **kruisentropie**: het gemiddelde van `−log₂ q(next token)` (de kans op het volgende token) over de trainingstekst, in bits per token (of in nats met de natuurlijke logaritme). Shannon liet zien dat de best mogelijke code voor een bron `−log₂ p(x)` bits besteedt aan een symbool *x* [@shannon1948]. Combineer een taalmodel met arithmetic coding, en de bestandsgrootte is precies de kruisentropie van het model. Een betere voorspeller is letterlijk een betere compressor; grote taalmodellen comprimeren tekst, en zelfs beeld en geluid, beter dan standaardtools als gzip [@deletang2023].",
    },
    {
      p: "Kruisentropie valt uiteen in twee delen: `H(p, q) = H(p) + KL(p ‖ q)`. *H(p)* is de echte entropie van tekst, die geen model kan verslaan (de *E* in de formule van Chinchilla). De rest is de **Kullback-Leibler-divergentie** tussen de echte verdeling *p* en het model *q*. Pre-training minimaliseert dus `KL(p ‖ q)`, en dat is belangrijk, want KL is niet symmetrisch.",
    },
    {
      widget: "kl",
      title: "Voorwaartse en omgekeerde KL",
      tryThis: [
        "Vergelijk de twee fits met de bulten ver uit elkaar. Welke legt veel kans waar het doel bijna niets heeft?",
        "Schuif de bulten naar elkaar toe totdat ze samensmelten. Wanneer worden de twee fits hetzelfde?",
        "Maak de rechterbult klein. Welke bult kiest de omgekeerde fit, en kiest die altijd de grootste?",
        "Pre-training minimaliseert de voorwaartse KL. Waarom maakt een voorgetraind model soms vreemde mengsels van stijlen?",
      ],
    },
    {
      p: "Voorwaartse KL `KL(p ‖ q)` straft het model zwaar als het weinig kans geeft aan iets dat echt voorkomt, dus het model spreidt zich uit om alles te dekken: **mass-covering**. Omgekeerde KL `KL(q ‖ p)` straft het model als het dingen maakt die niet voorkomen, dus het kiest één modus: **mode-seeking**. Fine-tunen met reinforcement learning, dat in hoofdstuk 7 aan bod komt, gedraagt zich meer als het tweede: modellen worden gerichter, en minder gevarieerd, dan de tekst waarop ze zijn voorgetraind.",
    },

    { h: "Duiken vermogens plotseling op?" },
    {
      p: "De loss daalt geleidelijk, maar sommige vermogens leken abrupt te verschijnen: bijna nul prestatie bij kleine modellen, en dan een scherpe stijging voorbij een bepaalde grootte. Wei en collega's verzamelden veel van zulke **emergente vermogens** [@wei2022emergent]. Schaeffer en collega's stelden dat veel hiervan door de *maatstaf* komt: als een taak alles-of-niets wordt gescoord (een exact antwoord van vijf cijfers), ziet een geleidelijke verbetering per cijfer eruit als een plotselinge sprong in exacte nauwkeurigheid. Met een continue maatstaf verbeteren dezelfde modellen geleidelijk [@schaeffer2023].",
    },
    {
      p: "Een snelle berekening laat het effect zien. Als elk van 10 cijfers goed is met kans *p*, is het hele antwoord goed met kans *p*¹⁰. Als *p* geleidelijk groeit van 0,5 naar 0,9 naar 0,99, gaat de exacte nauwkeurigheid van 0,1 % naar 35 % naar 90 %. Hetzelfde effect verklaart waarom lange taken van agents mislukken (hoofdstuk 1).",
    },
    {
      note: "Beide kanten hebben een punt. Een geleidelijke loss betekent geen geleidelijk groeiend nut: een model dat een taak van 50 stappen in 40 % in plaats van 4 % van de gevallen goed doet, is een ander product. Voor veiligheid is de vraag of gevaarlijke vermogens kunnen worden **voorspeld** voordat ze er zijn.",
      kind: "think",
    },

    { h: "De bittere les" },
    {
      p: "In 2019 schreef Rich Sutton dat de grootste les van 70 jaar AI-onderzoek is dat algemene methoden die meer rekenkracht benutten (zoeken en leren) uiteindelijk winnen van methoden die menselijke kennis over het probleem inbouwen [@sutton2019bitter]. Schaken, Go, spraakherkenning en computervisie volgden allemaal dat patroon. Scaling laws zijn de kwantitatieve versie van die les. Of die blijft gelden, en of de data eerder opraakt, zijn open vragen.",
    },

    {
      quiz: [
        {
          q: "Wat betekent een rechte lijn op een log-log-grafiek van loss tegen compute?",
          options: [
            "De loss daalt met evenveel voor elke extra FLOP",
            "De loss volgt een machtswet: elke factor meer compute verlaagt de loss met dezelfde factor",
            "De loss daalt niet meer",
            "Het model heeft zijn data uit het hoofd geleerd",
          ],
          answer: 1,
          explain: "Een machtswet `L ∝ C^(−a)` wordt `log L = −a·log C + const`: een rechte lijn [@kaplan2020].",
        },
        {
          q: "Ongeveer hoeveel compute kost het om een model van 1 miljard parameters op 20 miljard tokens te trainen?",
          options: ["2·10¹⁰ FLOP", "1,2·10²⁰ FLOP", "10²⁵ FLOP", "6·10⁹ FLOP"],
          answer: 1,
          explain: "6 · 10⁹ · 2·10¹⁰ = 1,2·10²⁰ FLOP.",
        },
        {
          q: "Chinchilla versloeg Gopher met ongeveer dezelfde compute. Hoe?",
          options: [
            "Het was groter",
            "Het was kleiner, maar getraind op veel meer tokens",
            "Het gebruikte een andere architectuur",
            "Het gebruikte menselijke feedback",
          ],
          answer: 1,
          explain: "70 miljard parameters op 1,4 biljoen tokens, tegen 280 miljard op 300 miljard [@hoffmann2022].",
        },
        {
          q: "Waarom kan geen enkel taalmodel een kruisentropie van nul halen op echte tekst?",
          options: [
            "Door afrondingsfouten",
            "Omdat tekst zelf entropie heeft: het volgende woord is echt onzeker",
            "Omdat modellen te klein zijn",
            "Omdat de tokenizer informatie verliest",
          ],
          answer: 1,
          explain: "Kruisentropie = H(p) + KL(p‖q). Alleen het KL-deel kan naar nul gaan [@shannon1948].",
        },
        {
          q: "Welke fit kiest één bult van een doel met twee bulten?",
          options: ["De fit die de voorwaartse KL(p‖q) minimaliseert", "De fit die de omgekeerde KL(q‖p) minimaliseert", "Beide", "Geen van beide"],
          answer: 1,
          explain: "Omgekeerde KL straft het leggen van kans waar het doel weinig heeft, dus de fit kiest een modus.",
        },
        {
          q: "Waarom lijken sommige vermogens volgens Schaeffer en collega's plotseling op te duiken?",
          options: [
            "Omdat modellen het plotseling begrijpen",
            "Omdat maatstaven van alles-of-niets een geleidelijke verbetering veranderen in een schijnbare sprong",
            "Door bugs in de training",
            "Omdat grotere modellen andere data zien",
          ],
          answer: 1,
          explain: "Met een continue maatstaf is dezelfde verbetering geleidelijk [@schaeffer2023].",
        },
      ],
    },
  ],
});
