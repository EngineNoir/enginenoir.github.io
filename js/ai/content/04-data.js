/* content/04-data.js: chapter 4, the training data decides what a model learns (and whom it fails). */
window.AI = window.AI || {};

(function () {
  const t = (en, nl) => ({ en, nl });

  AI.chapters.push({
    id: "data",
    title: t("The data decides", "De data beslist"),
    summary: t("Gaps, mistakes and imbalance in data, and how they become unfair results.", "Gaten, fouten en scheefheid in data, en hoe die tot oneerlijke uitkomsten leiden."),
    minutes: 25,
    intro: t(
      "A model can only learn what is in its examples. Same network, same training, different data: a different model. In this chapter you change the data, not the network.",
      "Een model kan alleen leren wat in zijn voorbeelden zit. Zelfde netwerk, zelfde training, andere data: een ander model. In dit hoofdstuk verander je de data, niet het netwerk."
    ),
    blocks: [
      { h: t("Three ways data can let you down", "Drie manieren waarop data je in de steek laat") },
      {
        cards: [
          { title: t("Too little", "Te weinig"), text: t("With few examples a network fills in the gaps with guesses, or learns the examples by heart.", "Met weinig voorbeelden vult een netwerk de gaten met gokken, of leert het de voorbeelden uit het hoofd.") },
          { title: t("Wrong labels", "Verkeerde labels"), text: t("People who label data make mistakes, disagree, or carry their own prejudices. The network copies them.", "Mensen die data labelen maken fouten, zijn het oneens, of hebben hun eigen vooroordelen. Het netwerk neemt ze over.") },
          { title: t("Gaps", "Gaten"), text: t("If a kind of case is missing from the data, the model has never seen it, but it will still give an answer, often a confident one.", "Als een soort geval in de data ontbreekt, heeft het model het nooit gezien, maar het geeft toch een antwoord, vaak een zelfverzekerd.") },
        ],
      },
      {
        widget: "trainer",
        title: t("Same network, different data", "Zelfde netwerk, andere data"),
        options: { kind: "circle", layers: [6, 6], missing: true, compact: true, inside: false },
        tryThis: [
          t("Train with the **gap** switched on: there is no training data on the right. Look at what the network predicts in the shaded area, and at the hollow test points there.", "Train met het **gat** aan: rechts is geen trainingsdata. Kijk wat het netwerk voorspelt in het gearceerde gebied, en naar de holle testpunten daar."),
          t("Press **New random weights** a few times and train again. Does it fill the gap the same way every time?", "Druk een paar keer op **Nieuwe willekeurige gewichten** en train opnieuw. Vult het het gat elke keer op dezelfde manier?"),
          t("Switch the gap off and set **wrong labels** to 30%. Does the network learn the mistakes, or the pattern underneath?", "Zet het gat uit en zet **verkeerde labels** op 30%. Leert het netwerk de fouten, of het patroon eronder?"),
          t("Use only 20 training points. Compare train and test accuracy.", "Gebruik maar 20 trainingspunten. Vergelijk de trainings- en testscore."),
        ],
      },
      {
        note: t(
          "Where the model has never seen data it still answers, and the background colour often looks just as certain there as elsewhere. A model's confidence is **not** a measure of whether it knows. This returns with language models, which can make things up fluently (chapter 9).",
          "Waar het model nooit data heeft gezien, geeft het toch antwoord, en de achtergrondkleur ziet er daar vaak net zo zeker uit als elders. De zekerheid van een model is **geen** maat voor of het iets weet. Dit komt terug bij taalmodellen, die vloeiend dingen kunnen verzinnen (hoofdstuk 9)."
        ),
        kind: "careful",
      },
      { h: t("When a group is missing", "Als een groep ontbreekt") },
      {
        p: t(
          "Gaps are rarely random. Data is collected by people, in a particular place and time, often from whoever was easiest to reach. Face photos online, for instance, show more people with lighter skin. In 2018 Joy Buolamwini and Timnit Gebru tested commercial face-analysis systems: for lighter-skinned men they guessed gender wrong in at most 0.8% of cases; for darker-skinned women in up to 34.7% [@buolamwini2018].",
          "Gaten zijn zelden toeval. Data wordt verzameld door mensen, op een bepaalde plek en tijd, vaak bij wie het makkelijkst te bereiken was. Gezichtsfoto's online laten bijvoorbeeld meer mensen met een lichte huid zien. In 2018 testten Joy Buolamwini en Timnit Gebru commerciële systemen voor gezichtsanalyse: bij mannen met een lichte huid zaten ze in hooguit 0,8% van de gevallen fout met het geslacht; bij vrouwen met een donkere huid tot 34,7% [@buolamwini2018]."
        ),
      },
      {
        widget: "biaslab",
        title: t("Bias lab: who is in the training data?", "Biaslab: wie zit er in de trainingsdata?"),
        tryThis: [
          t("Start at 5% group B. Compare the error rates of group A and group B. Then look at the **overall** error rate: would you notice the problem if that was the only number you saw?", "Begin bij 5% groep B. Vergelijk de foutpercentages van groep A en groep B. Kijk dan naar het **totale** foutpercentage: zou je het probleem zien als dat het enige getal was dat je zag?"),
          t("Slowly raise the share of group B. At what share are the two error rates about equal?", "Verhoog langzaam het aandeel van groep B. Bij welk aandeel zijn de twee foutpercentages ongeveer gelijk?"),
          t("Group B follows a different rule than group A. What does the model do with group B when it has hardly seen it?", "Groep B volgt een andere regel dan groep A. Wat doet het model met groep B als het die nauwelijks heeft gezien?"),
        ],
      },
      {
        p: t(
          "This is why it matters to measure results **per group** and not only on average. The overall score is dominated by the biggest group. A system can be “95% accurate” and still be wrong for one in three people of a smaller group.",
          "Daarom is het belangrijk om resultaten **per groep** te meten en niet alleen gemiddeld. De totaalscore wordt bepaald door de grootste groep. Een systeem kan “95% nauwkeurig” zijn en toch bij één op de drie mensen uit een kleinere groep fout zitten."
        ),
      },
      { h: t("Where bias comes from", "Waar bias vandaan komt") },
      {
        p: t(
          "Suresh and Guttag describe how harm can enter at every step, from collecting data to using the model [@suresh2021]. A few of them:",
          "Suresh en Guttag beschrijven hoe schade bij elke stap kan ontstaan, van data verzamelen tot het model gebruiken [@suresh2021]. Een paar daarvan:"
        ),
      },
      {
        table: {
          head: [t("Source", "Bron"), t("What happens", "Wat er gebeurt"), t("Example", "Voorbeeld")],
          rows: [
            [t("Historical bias", "Historische bias"), t("The data correctly reflects an unfair world, and the model learns to repeat it.", "De data geeft een oneerlijke wereld correct weer, en het model leert die te herhalen."), t("A hiring model trained on past hires prefers the kind of people who were hired before.", "Een sollicitatiemodel, getraind op eerdere aannames, kiest liever het soort mensen dat eerder werd aangenomen.")],
            [t("Representation bias", "Representatiebias"), t("Some groups are missing or rare in the data.", "Sommige groepen ontbreken of zijn zeldzaam in de data."), t("Face analysis that works worse on darker-skinned women [@buolamwini2018].", "Gezichtsanalyse die slechter werkt bij vrouwen met een donkere huid [@buolamwini2018].")],
            [t("Measurement bias", "Meetbias"), t("What is measured is not what you care about (a *proxy*).", "Wat gemeten wordt is niet waar het om gaat (een *proxy*)."), t("A US health algorithm used past healthcare **costs** as a stand-in for **need**. Because less money had been spent on Black patients, they were judged healthier than equally sick white patients [@obermeyer2019].", "Een Amerikaans zorgalgoritme gebruikte eerdere zorg**kosten** als maat voor zorg**behoefte**. Omdat er minder geld aan zwarte patiënten was uitgegeven, werden ze gezonder ingeschat dan even zieke witte patiënten [@obermeyer2019].")],
            [t("Deployment bias", "Gebruiksbias"), t("The model is used for something it was not made for, or its output is trusted too much.", "Het model wordt gebruikt voor iets waar het niet voor gemaakt is, of de uitkomst wordt te veel vertrouwd."), t("A risk score meant to *help* officials is treated as the final decision.", "Een risicoscore die ambtenaren moet *helpen*, wordt behandeld als de eindbeslissing.")],
          ],
        },
      },
      {
        note: t(
          "Leaving out a sensitive column (such as nationality or skin colour) is not enough. Other columns, like postcode, school or name, can carry the same information, and the model will find it. Chapter 9 discusses real cases, including the Dutch childcare benefits scandal.",
          "Een gevoelige kolom weglaten (zoals nationaliteit of huidskleur) is niet genoeg. Andere kolommen, zoals postcode, school of naam, kunnen dezelfde informatie bevatten, en het model vindt die. Hoofdstuk 9 bespreekt echte gevallen, waaronder de toeslagenaffaire."
        ),
        kind: "careful",
      },
      {
        quiz: [
          {
            q: t("A model is 96% accurate overall. What should you check before you trust it?", "Een model is in totaal 96% nauwkeurig. Wat moet je controleren voordat je het vertrouwt?"),
            options: t(["Nothing, 96% is very good", "How accurate it is for each group of people it will be used on", "Whether it uses a neural network"], ["Niets, 96% is heel goed", "Hoe nauwkeurig het is voor elke groep mensen waarop het gebruikt wordt", "Of het een neuraal netwerk gebruikt"]),
            answer: 1,
            explain: t("An average hides differences. A small group with many mistakes hardly changes the overall score.", "Een gemiddelde verbergt verschillen. Een kleine groep met veel fouten verandert de totaalscore nauwelijks."),
          },
          {
            q: t("What does a model do with a kind of input that was missing from its training data?", "Wat doet een model met een soort invoer die in zijn trainingsdata ontbrak?"),
            options: t(["It refuses to answer", "It gives an answer anyway, which can be wrong and still look confident", "It always answers “I don't know”"], ["Het weigert te antwoorden", "Het geeft toch een antwoord, dat fout kan zijn en er toch zeker uitziet", "Het antwoordt altijd “ik weet het niet”"]),
            answer: 1,
            explain: t("A model has no built-in sense of what it has never seen.", "Een model heeft geen ingebouwd besef van wat het nooit heeft gezien."),
          },
          {
            q: t("The health algorithm in the table predicted costs, not need. What kind of bias is that?", "Het zorgalgoritme in de tabel voorspelde kosten, niet behoefte. Wat voor bias is dat?"),
            options: t(["Measurement bias: the wrong thing was measured", "Representation bias: a group was missing", "Overfitting"], ["Meetbias: het verkeerde werd gemeten", "Representatiebias: er ontbrak een groep", "Overfitting"]),
            answer: 0,
            explain: t("Cost was used as a *proxy* for need, but the two differ between groups [@obermeyer2019].", "Kosten werden gebruikt als *proxy* voor behoefte, maar die twee verschillen tussen groepen [@obermeyer2019]."),
          },
        ],
      },
    ],
  });
})();
