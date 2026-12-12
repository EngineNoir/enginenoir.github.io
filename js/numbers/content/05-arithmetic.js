/* content/05-arithmetic.js: adding, subtracting and multiplying in any base. */
window.NB = window.NB || {};
NB.topics = NB.topics || [];

NB.topics.push({
  id: "arithmetic",
  minutes: 25,
  title: { en: "Arithmetic in any base", nl: "Rekenen in elk grondtal" },
  summary: { en: "Carry, borrow and multiply: the same as at primary school.", nl: "Onthouden, lenen en vermenigvuldigen: net als op de basisschool." },
  intro: {
    en: "You learned column addition with base 10. The good news: exactly the same method works in every base. The only thing that changes is *when* you carry: not at 10, but at the base.",
    nl: "Je hebt cijferend optellen geleerd met grondtal 10. Het goede nieuws: precies dezelfde methode werkt in elk grondtal. Het enige wat verandert is *wanneer* je onthoudt: niet bij 10, maar bij het grondtal.",
  },
  blocks: [
    { h: { en: "Adding", nl: "Optellen" } },
    {
      p: {
        en: "Write the numbers under each other, lined up on the right. Add column by column, from right to left. If a column adds up to the base or more, write down what is left after subtracting the base, and **carry** 1 to the next column. (A column can carry more than 1 when you add more than two numbers.)",
        nl: "Schrijf de getallen onder elkaar, rechts uitgelijnd. Tel kolom voor kolom op, van rechts naar links. Is een kolom samen het grondtal of meer, schrijf dan op wat er overblijft na het grondtal eraf te halen, en **onthoud** 1 voor de volgende kolom. (Je kunt meer dan 1 moeten onthouden als je meer dan twee getallen optelt.)",
      },
    },
    {
      table: {
        caption: { en: "All you need for binary addition", nl: "Alles wat je nodig hebt voor binair optellen" },
        head: [{ en: "Sum", nl: "Som" }, { en: "Result", nl: "Uitkomst" }, { en: "Write", nl: "Schrijf" }, { en: "Carry", nl: "Onthoud" }],
        rows: [
          ["0 + 0", "0", "0", "0"],
          ["0 + 1", "1", "1", "0"],
          ["1 + 1", "2 = 10_2", "0", "1"],
          ["1 + 1 + 1", "3 = 11_2", "1", "1"],
        ],
      },
    },
    { steps: () => NB.num.add(NB.num.parse("1011", 2), NB.num.parse("111", 2), 2), title: { en: "1011_2 + 111_2", nl: "1011_2 + 111_2" } },
    {
      p: {
        en: "In hexadecimal you carry at 16. It helps to think of the digits in decimal: A + F = 10 + 15 = 25 = 16 + 9, so you write 9 and carry 1.",
        nl: "In het hexadecimaal onthoud je bij 16. Het helpt om de cijfers decimaal te denken: A + F = 10 + 15 = 25 = 16 + 9, dus je schrijft 9 en onthoudt 1.",
      },
    },
    { steps: () => NB.num.add(0x3an, 0x2fn, 16), title: { en: "3A_16 + 2F_16", nl: "3A_16 + 2F_16" } },
    { exercises: { types: ["add"], options: { add: { base: "2" } }, count: 3, level: 1 }, title: { en: "Binary addition", nl: "Binair optellen" } },
    { h: { en: "Subtracting", nl: "Aftrekken" } },
    {
      p: {
        en: "Again column by column from the right. If the top digit is too small, **borrow** 1 from the next column. In base 10 that borrowed 1 is worth 10; in base b it is worth b. In binary: borrowing turns a 0 into 10_2 = 2, so 0 − 1 becomes 2 − 1 = 1.",
        nl: "Weer kolom voor kolom van rechts. Is het bovenste cijfer te klein, **leen** dan 1 van de volgende kolom. In grondtal 10 is die geleende 1 tien waard; in grondtal b is hij b waard. In het binair: lenen maakt van een 0 een 10_2 = 2, dus 0 − 1 wordt 2 − 1 = 1.",
      },
    },
    { steps: () => NB.num.sub(NB.num.parse("11010", 2), NB.num.parse("111", 2), 2), title: { en: "11010_2 − 111_2", nl: "11010_2 − 111_2" } },
    { steps: () => NB.num.sub(0x5c2n, 0x1e7n, 16), title: { en: "5C2_16 − 1E7_16", nl: "5C2_16 − 1E7_16" } },
    {
      note: {
        en: "Computers hardly ever subtract like this. They add the negative instead: a − b = a + (−b). How a negative number is written in bits is the next topic.",
        nl: "Computers trekken bijna nooit zo af. Ze tellen in plaats daarvan het negatieve getal op: a − b = a + (−b). Hoe je een negatief getal in bits schrijft is het volgende onderwerp.",
      },
    },
    { exercises: { types: ["sub"], count: 3, level: 1 }, title: { en: "Subtraction", nl: "Aftrekken" } },
    { h: { en: "Multiplying", nl: "Vermenigvuldigen" } },
    {
      p: {
        en: "Long multiplication also works in any base. In binary it is even easier, because you only ever multiply by 0 or 1: for every 1 in the second number, write down the first number, shifted left by as many places as that 1 stands from the right end; then add up those rows.",
        nl: "Cijferend vermenigvuldigen werkt ook in elk grondtal. In het binair is het nog makkelijker, want je vermenigvuldigt alleen met 0 of 1: schrijf voor elke 1 in het tweede getal het eerste getal op, zoveel plaatsen naar links geschoven als die 1 van de rechterkant af staat; tel die rijen daarna op.",
      },
    },
    { steps: () => NB.num.mul(NB.num.parse("1011", 2), NB.num.parse("101", 2), 2), title: { en: "1011_2 × 101_2", nl: "1011_2 × 101_2" } },
    {
      note: {
        en: "Multiplying by the base adds a 0 at the end: 37 × 10 = 370, and 101_2 × 10_2 = 1010_2. In binary that is the same as shifting all bits one place to the left. Dividing by the base and dropping the remainder removes the last digit: 375 ÷ 10 = 37, remainder 5.",
        nl: "Vermenigvuldigen met het grondtal zet een 0 achteraan: 37 × 10 = 370, en 101_2 × 10_2 = 1010_2. In het binair is dat hetzelfde als alle bits één plaats naar links schuiven. Delen door het grondtal zonder de rest haalt het laatste cijfer weg: 375 ÷ 10 = 37, rest 5.",
      },
      kind: "think",
    },
    { exercises: { types: ["mul"], options: { mul: { base: "2" } }, count: 2, level: 1 }, title: { en: "Binary multiplication", nl: "Binair vermenigvuldigen" } },
    { h: { en: "When the answer does not fit", nl: "Als de uitkomst niet past" } },
    {
      p: {
        en: "A computer stores numbers in a fixed number of bits. With 8 bits, 200 + 100 = 300 does not fit, because the maximum is 255. The ninth bit (worth 256) disappears, and what is left is 300 − 256 = 44. This is **overflow**. Processors set a flag (the *carry flag*) when it happens, so that a program can notice it [@intelsdm].",
        nl: "Een computer slaat getallen op in een vast aantal bits. Met 8 bits past 200 + 100 = 300 niet, want het maximum is 255. Het negende bit (256 waard) verdwijnt, en wat overblijft is 300 − 256 = 44. Dit is **overflow**. Processors zetten dan een vlag (de *carry flag*), zodat een programma het kan merken [@intelsdm].",
      },
    },
    {
      widget: "arithmetic",
      title: { en: "Calculator with steps", nl: "Rekenmachine met stappen" },
      options: { a: "11001000", b: "1100100", base: 2, op: "+" },
      tryThis: [
        { en: "This is 200 + 100 in binary. Count the bits of the answer: does it fit in a byte?", nl: "Dit is 200 + 100 in het binair. Tel de bits van de uitkomst: past het in een byte?" },
        { en: "Calculate FF + 1 in base 16, and 777 + 1 in base 8.", nl: "Reken FF + 1 uit in grondtal 16, en 777 + 1 in grondtal 8." },
        { en: "Calculate 1000 − 1 in base 2, 8, 10 and 16. What pattern do you see?", nl: "Reken 1000 − 1 uit in grondtal 2, 8, 10 en 16. Welk patroon zie je?" },
      ],
    },
    { exercises: { types: ["add", "sub", "mul"], count: 3, level: 2 }, title: { en: "Mixed (base 2, 8 or 16)", nl: "Gemengd (grondtal 2, 8 of 16)" } },
  ],
});
