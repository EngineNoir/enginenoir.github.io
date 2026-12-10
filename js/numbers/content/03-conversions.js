/* content/03-conversions.js: from decimal to any base, and between any two bases. */
window.NB = window.NB || {};
NB.topics = NB.topics || [];

NB.topics.push({
  id: "conversions",
  minutes: 25,
  title: { en: "Converting between bases", nl: "Omrekenen tussen grondtallen" },
  summary: { en: "Repeated division, and going via decimal.", nl: "Herhaald delen, en via het decimaal." },
  intro: {
    en: "You already know how to go from any base to decimal: multiply each digit by its place value and add. This topic shows the way back, from decimal to any base, and how to convert between two bases that are not decimal.",
    nl: "Je weet al hoe je van elk grondtal naar decimaal gaat: vermenigvuldig elk cijfer met zijn plaatswaarde en tel op. Dit onderwerp laat de weg terug zien, van decimaal naar elk grondtal, en hoe je omrekent tussen twee grondtallen die geen van beide decimaal zijn.",
  },
  blocks: [
    { h: { en: "Decimal to any base: keep dividing", nl: "Decimaal naar elk grondtal: blijven delen" } },
    {
      p: {
        en: "Divide the number by the base. The **remainder** is the last digit (the ones). Then divide the quotient by the base again: that remainder is the next digit. Keep going until the quotient is 0. Then read the remainders **from bottom to top**.",
        nl: "Deel het getal door het grondtal. De **rest** is het laatste cijfer (de eenheden). Deel daarna het quotiënt (de uitkomst zonder rest) opnieuw door het grondtal: die rest is het volgende cijfer. Ga door tot het quotiënt 0 is. Lees dan de resten **van onder naar boven**.",
      },
    },
    { steps: () => NB.num.fromDecimal(157n, 2), title: { en: "157 to binary", nl: "157 naar binair" } },
    {
      note: {
        en: "Why does this work? Dividing 157 by 10 gives 15 remainder **7**: the remainder is exactly the last digit, and 15 is what is left when you remove it. Dividing by 2 does the same in binary: the remainder is the last bit, and the quotient is the number with that bit removed. So each division peels off one digit, starting at the right.",
        nl: "Waarom werkt dit? 157 delen door 10 geeft 15 rest **7**: de rest is precies het laatste cijfer, en 15 is wat er overblijft als je dat cijfer weghaalt. Delen door 2 doet hetzelfde in het binair: de rest is het laatste bit, en het quotiënt is het getal zonder dat bit. Elke deling haalt dus één cijfer los, van rechts beginnend.",
      },
      kind: "think",
      title: { en: "Why it works", nl: "Waarom het werkt" },
    },
    {
      p: {
        en: "In bases above 10 a remainder can be 10 or more. Then you write it as a letter: 10 = A, 11 = B, …, 15 = F.",
        nl: "In grondtallen boven de 10 kan een rest 10 of meer zijn. Dan schrijf je hem als letter: 10 = A, 11 = B, …, 15 = F.",
      },
    },
    { steps: () => NB.num.fromDecimal(2024n, 16), title: { en: "2024 to hexadecimal", nl: "2024 naar hexadecimaal" } },
    { steps: () => NB.num.fromDecimal(100n, 3), title: { en: "100 to base 3", nl: "100 naar grondtal 3" } },
    { h: { en: "Another way for binary: subtract powers of 2", nl: "Een andere manier voor binair: machten van 2 aftrekken" } },
    {
      p: {
        en: "Write the place values 128, 64, 32, 16, 8, 4, 2, 1. Start at the left: does the place value fit in what is left of your number? Then write 1 and subtract it; otherwise write 0. For 157: 128 fits (29 left), 64 no, 32 no, 16 fits (13 left), 8 fits (5 left), 4 fits (1 left), 2 no, 1 fits. That gives 10011101_2, the same as above.",
        nl: "Schrijf de plaatswaarden 128, 64, 32, 16, 8, 4, 2, 1 op. Begin links: past de plaatswaarde in wat er over is van je getal? Schrijf dan 1 en trek hem af; anders schrijf je 0. Voor 157: 128 past (29 over), 64 nee, 32 nee, 16 past (13 over), 8 past (5 over), 4 past (1 over), 2 nee, 1 past. Dat geeft 10011101_2, hetzelfde als hierboven.",
      },
    },
    {
      table: {
        head: ["128", "64", "32", "16", "8", "4", "2", "1"],
        rows: [["1", "0", "0", "1", "1", "1", "0", "1"]],
      },
    },
    { exercises: { types: ["convert"], options: { convert: { from: "10", to: "common" } }, count: 4, level: 1 }, title: { en: "From decimal", nl: "Vanuit decimaal" } },
    { h: { en: "Between two other bases: go via decimal", nl: "Tussen twee andere grondtallen: via het decimaal" } },
    {
      p: {
        en: "To convert from base 3 to base 5, you do not need a new method. Use the two you know: first from base 3 to decimal (place values), then from decimal to base 5 (repeated division).",
        nl: "Om van grondtal 3 naar grondtal 5 te gaan heb je geen nieuwe methode nodig. Gebruik de twee die je kent: eerst van grondtal 3 naar decimaal (plaatswaarden), dan van decimaal naar grondtal 5 (herhaald delen).",
      },
    },
    { steps: () => NB.num.convert("2112", 3, 5), title: { en: "2112_3 to base 5", nl: "2112_3 naar grondtal 5" } },
    {
      note: {
        en: "Between binary, octal and hexadecimal there is a much faster way that skips decimal completely. That is the next topic.",
        nl: "Tussen binair, octaal en hexadecimaal bestaat een veel snellere manier, waarbij je het decimaal helemaal overslaat. Dat is het volgende onderwerp.",
      },
    },
    {
      widget: "converter",
      title: { en: "Converter with steps", nl: "Omrekenen met stappen" },
      options: { value: "157", from: 10, to: 2 },
      tryThis: [
        { en: "Convert your year of birth to binary and to hexadecimal.", nl: "Reken je geboortejaar om naar binair en naar hexadecimaal." },
        { en: "Convert 255 to base 2, base 4 and base 16. What do you notice?", nl: "Reken 255 om naar grondtal 2, grondtal 4 en grondtal 16. Wat valt je op?" },
        { en: "Convert 1000 to base 7, then press swap. What happens?", nl: "Reken 1000 om naar grondtal 7 en druk dan op omdraaien. Wat gebeurt er?" },
      ],
    },
    { exercises: { types: ["convert"], options: { convert: { from: "common", to: "common" } }, count: 4, level: 2 }, title: { en: "Mixed conversions", nl: "Gemengd omrekenen" } },
    { exercises: { types: ["convert"], options: { convert: { from: "any", to: "any" } }, count: 3, level: 1 }, title: { en: "Any base", nl: "Elk grondtal" } },
  ],
});
