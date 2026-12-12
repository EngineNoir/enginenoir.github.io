/* Dutch version of ../10-interpretability.js: the same lessons with the texts translated (code, ids and answers are identical; tools/nl-check.js checks this). */
/* content/10-interpretability.js: chapter 10, looking inside models: features and circuits,
   superposition, sparse autoencoders and dictionary learning, attribution graphs, linear probes
   and their pitfalls, and steering with activation vectors. */
window.AI = window.AI || {};

AI.chapters.push({
  id: "interpretability",
  title: "Naar binnen kijken: interpreteerbaarheid",
  summary: "Features, circuits en superpositie; sparse autoencoders; probes die een richting van waarheid vinden; en een model sturen door zijn activaties te bewerken.",
  minutes: 50,
  intro:
    "Een model van buitenaf testen vertelt je wat het doet op de invoer die je probeerde. Als we zijn interne berekening konden lezen, konden we nagaan *waarom* het een antwoord geeft, en misleiding of gevaarlijke plannen opmerken die nooit in zijn uitvoer verschijnen. Onderzoek naar **interpreteerbaarheid** probeert dat mogelijk te maken. Het heeft echte vooruitgang geboekt, en is nog ver verwijderd van een volledige lezing van een groot model.",
  blocks: [
    { h: "Features en circuits" },
    {
      p: "Het **circuits**-programma begint met drie beweringen: netwerken stellen betekenisvolle **features** voor als richtingen in hun activatieruimte; features zijn met gewichten verbonden tot **circuits** die iets begrijpelijks berekenen; en vergelijkbare features en circuits verschijnen in verschillende modellen [@olah2020]. In beeldmodellen traceerden onderzoekers detectoren voor krommen, en hoe die zijn opgebouwd uit detectoren voor randen in eerdere lagen. Induction heads (hoofdstuk 6) zijn een circuit in taalmodellen.",
    },
    {
      p: "Er duikt meteen een moeilijkheid op: losse neuronen zijn vaak **polysemantisch**. Eén neuron kan reageren op kattengezichten, de voorkant van auto's en het woord \"belasting\". Als features neuronen waren, zou dat nergens op slaan.",
    },

    { h: "Superpositie" },
    {
      p: "Elhage en collega's stelden een verklaring voor: een netwerk wil meer features voorstellen dan het dimensies heeft. Als features **sparse** zijn (elk is maar zelden actief), kan het ze opslaan in **superpositie**, als bijna loodrechte richtingen die een beetje overlappen. De overlap veroorzaakt interferentie als twee features tegelijk actief zijn, maar als dat zelden gebeurt, is de ruil het waard [@elhage2022]. In hun speelgoedmodellen slaan kleine netwerken 5 features op in 2 dimensies, als een vijfhoek.",
    },
    {
      widget: "superposition",
      title: "Kijk hoe een klein netwerk superpositie leert",
      tryThis: [
        "Zet de sparsity op **0** (elke feature altijd actief) en train. Hoeveel features worden opgeslagen, en hoe?",
        "Zet de sparsity op **0,9** en train opnieuw. Hoeveel features slaat het netwerk nu op in 2 dimensies? Welke vorm vormen de pijlen?",
        "Probeer waarden ertussenin. Is de verandering geleidelijk of plotseling?",
        "Druk een paar keer op *nieuwe willekeurige start* bij hoge sparsity. Vindt het netwerk altijd dezelfde opstelling?",
      ],
    },
    {
      p: "Superpositie verklaart polysemantische neuronen: een neuron is geen feature, maar een basisrichting waar veel featurerichtingen deels langs wijzen. Het betekent ook dat we een andere manier nodig hebben om de echte features te vinden.",
    },

    { h: "Sparse autoencoders" },
    {
      p: "Een **sparse autoencoder** (SAE) wordt getraind om de activaties van een model te reconstrueren als een sparse combinatie van veel meer richtingen dan de activatie dimensies heeft: `x ≈ Σ fᵢ(x) · dᵢ`, waarbij de meeste *fᵢ(x)* nul zijn. Dit is **dictionary learning**. Toegepast op een kleine transformer vond het duizenden features die veel beter te interpreteren waren dan neuronen: Arabisch schrift, DNA-sequenties, base64, juridische taal [@bricken2023]. Opgeschaald naar een model in productie vond het miljoenen features, ook abstracte: code met beveiligingslekken, slijmerige lof, misleiding, een feature voor de Golden Gate Bridge die reageert op afbeeldingen en tekst in veel talen. Een feature hoger zetten verandert het gedrag van het model op de bijbehorende manier [@templeton2024].",
    },
    {
      p: "Features zijn de woordenschat; de volgende stap is de grammatica. **Attribution graphs** traceren welke features welke veroorzaken, voor één specifieke prompt, door de lagen van het model heen. Hiermee zagen onderzoekers een model het rijm aan het einde van een dichtregel plannen voordat het de regel schreef, en intern in twee stappen redeneren (\"de hoofdstad van de staat waarin Dallas ligt\" → Texas → Austin) [@lindsey2025].",
    },
    {
      note: "Het is niet gegarandeerd dat SAE-features de \"ware\" features van het model zijn. Ze hangen af van de grootte van het woordenboek en keuzes in de training, ze laten een deel van de activatie onverklaard, en sommige features zijn moeilijk te interpreteren. Zie ze als een nuttige lens, niet als de waarheid.",
      kind: "careful",
    },

    { h: "Probes: wat stelt het model voor?" },
    {
      p: "Een **lineaire probe** is een eenvoudige classifier die op de interne activaties van een model wordt getraind om een eigenschap te voorspellen, zoals of een bewering waar is [@alain2016]. Als een lineaire probe slaagt, is de informatie lineair beschikbaar in het model. Verschillende studies vonden een richting die ware van onware beweringen scheidt, en die over onderwerpen heen generaliseert [@marks2023]; één methode vindt zo'n richting zonder enig label, met alleen logische consistentie tussen een bewering en haar ontkenning [@burns2022].",
    },
    {
      widget: "probe",
      title: "Train een waarheidsprobe, en hou jezelf voor de gek",
      tryThis: [
        "Train de probe op data zonder verstorende factor. Wat zijn de trainings- en testnauwkeurigheid, en de hoek met de echte richting van waarheid?",
        "Zet de **verstorende factor** aan (de meeste ware beweringen in de training gaan over aardrijkskunde) en train opnieuw. De trainingsnauwkeurigheid ziet er goed uit. Wat gebeurde er met de hoek en de testnauwkeurigheid?",
        "Kies een onware bewering en stuur haar activatie langs de richting van de probe. Wanneer noemt de probe haar waar? Maakt dat de bewering waar?",
      ],
    },
    {
      p: "Probes hebben twee klassieke valkuilen. Een probe kan een **samenhangende** eigenschap oppikken in plaats van de bedoelde, zoals de demo laat zien. En als een probe informatie vindt, laat dat niet zien dat het model die **gebruikt**. Daarvoor heb je een ingreep nodig: verander de activatie langs de richting en kijk of het gedrag van het model verandert.",
    },

    { h: "Sturen" },
    {
      p: "Die ingreep kan ook een gereedschap zijn. **Activation steering** telt een vector op bij de activaties van het model terwijl het draait, bijvoorbeeld het verschil tussen de activaties voor \"liefde\" en \"haat\", om de uitvoer in een richting te duwen zonder enige training [@turner2023steer]. **Representation engineering** gebruikt zulke richtingen zowel om concepten als eerlijkheid uit een model te lezen als om ze te sturen [@zou2023repe]. Deze methoden zijn goedkoop en soms effectief, en ze zijn ook bewijs dat de gevonden richtingen causaal door het model worden gebruikt.",
    },
    {
      note: [
        "Stel je een perfecte leugendetector voor AI-modellen voor: een probe die oplicht als het model iets zegt dat het als onwaar voorstelt.",
        "Wat zou je ermee kunnen doen? Zou je het model ertegen trainen? (Denk terug aan het meelezen van de chain of thought in hoofdstuk 3.)",
      ],
      kind: "discuss",
    },

    {
      quiz: [
        {
          q: "Waarom kan een netwerk meer features opslaan dan het dimensies heeft?",
          options: [
            "Omdat het verborgen extra dimensies heeft",
            "Omdat sparse features zelden samen actief zijn, zodat overlappende richtingen elkaar zelden storen",
            "Omdat het features vergeet die het niet nodig heeft",
            "Dat kan het niet",
          ],
          answer: 1,
          explain: "Superpositie [@elhage2022].",
        },
        {
          q: "Wat is een polysemantisch neuron?",
          options: [
            "Een neuron dat nooit actief wordt",
            "Een neuron dat reageert op verschillende dingen die niets met elkaar te maken hebben",
            "Een neuron in de uitvoerlaag",
            "Een neuron dat precies één feature voorstelt",
          ],
          answer: 1,
          explain: "Superpositie is één verklaring: verschillende featurerichtingen liggen deels langs dat neuron.",
        },
        {
          q: "Wat doet een sparse autoencoder?",
          options: [
            "Hij comprimeert de trainingsdata",
            "Hij herschrijft activaties als een sparse combinatie van veel geleerde richtingen (features)",
            "Hij verwijdert neuronen",
            "Hij maakt het model kleiner",
          ],
          answer: 1,
          explain: "Dictionary learning op activaties [@bricken2023].",
        },
        {
          q: "Een probe voorspelt waarheid met 97 % nauwkeurigheid op zijn trainingsdata. Wat zou je nog meer controleren?",
          options: [
            "Niets: 97 % is genoeg",
            "Of hij werkt op data zonder dezelfde samenhangen, en of het veranderen van de activatie langs de probe het gedrag van het model verandert",
            "Of het model groot is",
            "Of de probe lineair is",
          ],
          answer: 1,
          explain: "Probes kunnen zich vastklampen aan verstorende factoren, en informatie die je kunt aflezen, wordt niet per se gebruikt [@alain2016].",
        },
        {
          q: "Wat is activation steering?",
          options: [
            "Het model opnieuw trainen met nieuwe data",
            "Een richting optellen bij de interne activaties van het model terwijl het draait, om zijn gedrag te veranderen",
            "Kiezen op welke GPU het model draait",
            "De prompt bewerken",
          ],
          answer: 1,
          explain: "Bijvoorbeeld een vector \"liefde min haat\" optellen [@turner2023steer].",
        },
      ],
    },
  ],
});
