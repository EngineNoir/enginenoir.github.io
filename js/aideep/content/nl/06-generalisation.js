/* Dutch version of ../06-generalisation.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/06-generalisation.js: chapter 6, why big networks generalise: classical learning theory
   (PAC, the bias-variance trade-off), universal approximation, networks that fit random labels,
   double descent, grokking, and in-context learning (Bayesian view, induction heads, learning
   algorithms inside the forward pass). */
window.AI = window.AI || {};

AI.chapters.push({
  id: "generalisation",
  title: "Waarom generaliseren enorme netwerken?",
  summary: "Klassieke leertheorie, netwerken die willekeurige labels uit het hoofd leren, double descent, grokking en leren in de context.",
  minutes: 45,
  intro:
    "Een modern netwerk heeft veel meer parameters dan het nodig heeft om zijn trainingsdata uit het hoofd te leren, en volgens de klassieke theorie zou zo'n model zwaar moeten overfitten. Dat doet het niet. Begrijpen waarom is een van de grote open problemen van het vakgebied, en het is belangrijk voor veiligheid: we willen niet alleen weten hoe een model zich gedraagt op zijn trainingsdata, maar ook hoe het zich gedraagt in situaties die het nooit heeft gezien.",
  blocks: [
    { h: "Het klassieke beeld" },
    {
      p: "Leertheorie vraagt wanneer een regel die uit voorbeelden is geleerd, werkt op nieuwe voorbeelden. Het **PAC**-kader van Valiant (probably approximately correct, waarschijnlijk ongeveer juist) geeft één antwoord: als de klasse van mogelijke regels niet te rijk is, dan is een regel die de trainingsdata past, met genoeg voorbeelden, met grote kans ongeveer juist op nieuwe data [@valiant1984]. Het aantal benodigde voorbeelden groeit met de rijkdom van de klasse, bijvoorbeeld gemeten met het aantal parameters of de VC-dimensie.",
    },
    {
      p: "Dit geeft de bekende U-kromme van **bias en variantie**: een model dat te eenvoudig is, kan het patroon niet volgen (bias), een model dat te rijk is, past ook de ruis (variantie), en het beste model zit ertussenin. Het advies dat eruit volgt: houd het model klein vergeleken met de data, of regulariseer het.",
    },
    {
      p: "Aan de andere kant zegt de **universele benaderingsstelling** dat een netwerk met één verborgen laag met genoeg eenheden elke continue functie op een begrensd gebied zo nauwkeurig kan benaderen als je wilt [@hornik1989]. Netwerken zijn dus rijk genoeg om alles te passen. De stelling zegt niets over hoeveel eenheden dat kost, of gradient descent de gewichten zal vinden, of dat het resultaat generaliseert.",
    },

    { h: "Netwerken die ruis uit het hoofd leren" },
    {
      p: "Zhang en collega's deden een eenvoudig experiment: train een standaard beeldclassifier op CIFAR-10 met de labels **vervangen door willekeurige labels**. Het netwerk bereikte een trainingsfout van nul: het leerde 50.000 betekenisloze labels uit het hoofd. Hetzelfde netwerk generaliseerde goed op de echte labels [@zhang2016]. De klasse van netwerken is dus rijk genoeg om alles uit het hoofd te leren, en klassieke grenzen die op die rijkdom zijn gebaseerd, zeggen niets nuttigs. Iets anders, in de data, de architectuur of het trainingsalgoritme, bepaalt welke van de vele perfecte fits wordt gevonden.",
    },

    { h: "Double descent" },
    {
      p: "Belkin en collega's lieten zien dat de U-kromme maar de eerste helft van het verhaal is. Als een model groter wordt, daalt de testfout eerst, stijgt dan als het model net groot genoeg wordt om de trainingsdata precies te passen (de **interpolatiegrens**), en **daalt dan weer** als het model verder groeit [@belkin2019]. Dezelfde vorm verschijnt bij diepe netwerken, als functie van modelgrootte en zelfs van trainingstijd [@nakkiran2019].",
    },
    {
      widget: "doubledescent",
      title: "Double descent met willekeurige features",
      tryThis: [
        "Kijk naar de kromme van de testfout. Waar ligt de piek, en waarom precies daar? (Er zijn 12 trainingspunten.)",
        "Zet het model op **p = 12** en kijk naar de fit. Probeer dan **p = 200**. Beide gaan door elk punt. Waarom ziet de grotere er zoveel rustiger uit?",
        "Zet de ruis op **0**. Wat gebeurt er met de piek?",
        "Voeg een beetje ridge-regularisatie toe. Wat gebeurt er nu met de piek? Waarom vertelt dat je dat de keuze voor de kleinste norm ertoe doet?",
      ],
    },
    {
      p: "De intuïtie: precies op de grens is er één manier om elk punt te passen, en daarvoor zijn meestal wilde gewichten nodig om de ruis te passen. Met veel meer parameters dan punten zijn er oneindig veel perfecte fits, en de trainingsprocedure kiest een *eenvoudige*: kleinste kwadraten vanaf nul, en ook gradient descent, vinden de fit met de kleinste gewichten. Grotere modellen geven meer ruimte om een gladde interpolatie te vinden. Deze **impliciete voorkeur** (implicit bias) van het trainingsalgoritme voor eenvoudige oplossingen is een groot deel van het moderne antwoord op de puzzel van generalisatie.",
    },

    { h: "Grokking" },
    {
      p: "Train een kleine transformer op modulair rekenen, zoals `(a + b) mod 97`, met de helft van de tabel als trainingsdata. Hij leert de trainingshelft al snel uit het hoofd, met een testnauwkeurigheid rond toeval. Train door, lang nadat de trainingsloss nul is, en op een gegeven moment springt de testnauwkeurigheid plotseling naar 100 %: het netwerk heeft de regel **gegrokt** [@power2022]. Weight decay versnelt dit. Latere analyse van zulke netwerken vond dat ze uiteindelijk optellen met rotaties (sinussen en cosinussen), een compact algoritme dat de uit het hoofd geleerde tabel vervangt, en dat de verandering geleidelijk binnen het netwerk gebeurt, ook al springt de testnauwkeurigheid [@nanda2023].",
    },
    {
      note: "Grokking is een klein, helder voorbeeld van een zorgwekkend algemeen punt: twee modellen met dezelfde trainingsprestatie kunnen heel verschillende algoritmen bevatten, die zich op de trainingsdata hetzelfde gedragen en daarbuiten anders. Hoofdstuk 8 komt hierop terug.",
      kind: "key",
    },

    { h: "Leren binnen de prompt" },
    {
      p: "Grote taalmodellen kunnen een nieuwe taak leren uit een paar voorbeelden in de prompt, zonder enige verandering aan hun gewichten: **in-context learning**, beroemd geworden door GPT-3 [@brown2020]. Waar komt dat vermogen vandaan?",
    },
    {
      p: "Eén verklaring ziet het als **Bayesiaanse inferentie**. Tekst voor pre-training wordt voortgebracht door veel verborgen \"concepten\" (een onderwerp, een opmaak, een taak). Om goed te voorspellen, moet een model uit de context afleiden welk concept de tekst voortbrengt. Een paar voorbeelden in een prompt zijn bewijs over het concept, en de voorspellingen van het model volgen de posterior [@xie2021].",
    },
    {
      widget: "bayesicl",
      title: "In-context learning als inferentie",
      tryThis: [
        "Begin met een lege prompt en voeg één voorbeeld toe. Hoeveel regels passen er nog? Wat voorspelt het model?",
        "Voeg voorbeelden toe totdat één regel wint. Hoeveel had je er nodig? Probeer een regel waarbij het eerste voorbeeld dubbelzinnig is.",
        "Schakel over naar de **sterke prior**, kies een andere regel dan *verdubbel*, en voeg één voorbeeld toe. Hoeveel voorbeelden zijn er nodig om de prior te overwinnen?",
        "Voeg een fout voorbeeld toe met ε = 0. Wat gebeurt er? Zet ε nu op 0,1 en voeg het opnieuw toe. Waarom is het model robuuster?",
      ],
    },
    {
      p: "Mechanistisch werk heeft concrete circuits achter in-context learning gevonden. **Induction heads** zijn paren attention heads die terugkijken naar een eerder voorkomen van het huidige token en kopiëren wat erna kwam (`… A B … A → B`). Ze ontstaan in een plotselinge fase tijdens de training, op hetzelfde moment als een sprong in het vermogen van het model om in de context te leren [@olsson2022]. Voor eenvoudige regressietaken is ook aangetoond dat transformers iets als een stap van gradient descent in hun forward pass uitvoeren [@vonoswald2022]: een leeralgoritme, geleerd.",
    },
    {
      note: [
        "Als een model nieuwe taken uit zijn context kan leren, ligt wat het kan niet vast als de training eindigt. Zijn gedrag hangt af van alles wat het leest.",
        "Wat betekent dat voor het testen van een model voordat het wordt uitgebracht? En voor prompt injection (hoofdstuk 4)?",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "Wat liet trainen op willekeurige labels zien?",
          options: [
            "Netwerken kunnen geen willekeurige labels leren",
            "Netwerken kunnen willekeurige labels perfect uit het hoofd leren, dus hun rijkdom alleen kan niet verklaren waarom ze generaliseren",
            "Willekeurige labels verbeteren de generalisatie",
            "Netwerken leren alleen de echte labels",
          ],
          answer: 1,
          explain: "Trainingsfout nul op betekenisloze labels: de klasse kan alles passen [@zhang2016].",
        },
        {
          q: "Waar is de testfout bij double descent het hoogst?",
          options: [
            "Bij het kleinste model",
            "Rond de grootte waarbij het model net elk trainingspunt kan passen",
            "Bij het grootste model",
            "Die is overal even hoog",
          ],
          answer: 1,
          explain: "Op de interpolatiegrens is er maar één exacte fit, en die buigt wild om de ruis te passen [@belkin2019].",
        },
        {
          q: "Welke van de vele perfecte fits van een overgeparametriseerd model vindt gradient descent vanaf nul bij kleinste kwadraten?",
          options: ["Een willekeurige", "De fit met de kleinste gewichten", "De fit met de grootste gewichten", "De fit die de ruis het best past"],
          answer: 1,
          explain: "De oplossing met de kleinste norm: een impliciete voorkeur voor eenvoudige fits.",
        },
        {
          q: "Wat is grokking?",
          options: [
            "Overfitting na lang trainen",
            "De testnauwkeurigheid die naar bijna perfect springt, lang nadat de trainingsnauwkeurigheid al perfect was",
            "Een model dat zijn trainingsdata vergeet",
            "Een manier om training te versnellen",
          ],
          answer: 1,
          explain: "Het netwerk gaat van een uit het hoofd geleerde tabel naar een algemeen algoritme [@power2022].",
        },
        {
          q: "Wat doet een induction head?",
          options: [
            "Hij leest de systeemprompt",
            "Hij zoekt een eerder voorkomen van het huidige token en voorspelt het token dat erna kwam",
            "Hij telt tokens",
            "Hij verwijdert herhaalde tekst",
          ],
          answer: 1,
          explain: "`… A B … A → B`: een eenvoudig kopieercircuit dat samenhangt met in-context learning [@olsson2022].",
        },
      ],
    },
  ],
});
