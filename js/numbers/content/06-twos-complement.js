/* content/06-twos-complement.js: negative numbers in bits. */
window.NB = window.NB || {};
NB.topics = NB.topics || [];

NB.topics.push({
  id: "twos-complement",
  minutes: 30,
  title: { en: "Negative numbers: two's complement", nl: "Negatieve getallen: two's complement" },
  summary: { en: "How a minus sign is stored without a minus sign.", nl: "Hoe je een minteken opslaat zonder minteken." },
  intro: {
    en: "Bits are only 0 and 1: there is no minus sign. Still, computers work with negative numbers all the time. Almost every computer today uses the same clever trick for this: **two's complement** [@n2412].",
    nl: "Bits zijn alleen 0 en 1: er is geen minteken. Toch werken computers de hele tijd met negatieve getallen. Bijna elke computer gebruikt daar nu dezelfde slimme truc voor: **two's complement** (de tweecomplementnotatie) [@n2412].",
  },
  blocks: [
    { h: { en: "A first idea: a sign bit", nl: "Een eerste idee: een tekenbit" } },
    {
      p: {
        en: "The simplest idea: use the first bit as a sign (0 = plus, 1 = minus) and the other bits for the size. So with 8 bits, 5 = `00000101` and −5 = `10000101`. This is called *sign and magnitude*. It has two problems: there are two zeros (`00000000` and `10000000`), and normal binary addition gives the wrong answer: `00000101 + 10000101` = `10001010` = −10 instead of 0.",
        nl: "Het simpelste idee: gebruik het eerste bit als teken (0 = plus, 1 = min) en de andere bits voor de grootte. Met 8 bits is 5 dan `00000101` en −5 `10000101`. Dit heet *teken en grootte*. Het heeft twee problemen: er zijn twee nullen (`00000000` en `10000000`), en gewoon binair optellen geeft het verkeerde antwoord: `00000101 + 10000101` = `10001010` = −10 in plaats van 0.",
      },
    },
    { h: { en: "Two's complement: the first bit counts negative", nl: "Two's complement: het eerste bit telt negatief" } },
    {
      p: {
        en: "In two's complement every bit keeps its normal place value, with one change: the first (leftmost) bit counts **negative**. With 8 bits the place values are −128, 64, 32, 16, 8, 4, 2, 1.",
        nl: "In two's complement houdt elk bit zijn gewone plaatswaarde, met één verandering: het eerste (meest linkse) bit telt **negatief**. Met 8 bits zijn de plaatswaarden −128, 64, 32, 16, 8, 4, 2, 1.",
      },
    },
    {
      table: {
        head: [{ en: "Bits", nl: "Bits" }, { en: "Calculation", nl: "Berekening" }, { en: "Value", nl: "Waarde" }],
        rows: [
          ["`00000101`", "4 + 1", "5"],
          ["`01111111`", "64 + 32 + 16 + 8 + 4 + 2 + 1", { en: "127 (the largest)", nl: "127 (het grootste)" }],
          ["`10000000`", "−128", { en: "−128 (the smallest)", nl: "−128 (het kleinste)" }],
          ["`11111011`", "−128 + 64 + 32 + 16 + 8 + 2 + 1", "−5"],
          ["`11111111`", "−128 + 127", "−1"],
        ],
      },
    },
    {
      note: {
        en: "If the first bit is 1, the number is negative; if it is 0, the number is zero or positive. So you can still see the sign at a glance, but the other bits do not simply give the size.",
        nl: "Is het eerste bit 1, dan is het getal negatief; is het 0, dan is het getal nul of positief. Je ziet het teken dus nog steeds in één oogopslag, maar de andere bits geven niet zomaar de grootte.",
      },
    },
    {
      widget: "bits",
      title: { en: "Bits with a negative first bit", nl: "Bits met een negatief eerste bit" },
      options: { width: 8, signed: true, value: -5 },
      tryThis: [
        { en: "Make −1. Which bits are on?", nl: "Maak −1. Welke bits staan aan?" },
        { en: "Make 127 and press +1. What happens?", nl: "Maak 127 en druk op +1. Wat gebeurt er?" },
        { en: "Turn off *Count the first bit as negative*. Which unsigned number has the same bits as −5?", nl: "Zet *Tel het eerste bit negatief* uit. Welk getal zonder teken heeft dezelfde bits als −5?" },
        { en: "Make 6, then press *Flip all bits* and then +1. Which number do you get?", nl: "Maak 6, druk op *Draai alle bits om* en dan op +1. Welk getal krijg je?" },
      ],
    },
    {
      table: {
        caption: { en: "Range of n-bit two's complement: from −2^{n−1} to 2^{n−1} − 1", nl: "Bereik van n-bits two's complement: van −2^{n−1} tot en met 2^{n−1} − 1" },
        head: [{ en: "Bits", nl: "Bits" }, { en: "Smallest", nl: "Kleinste" }, { en: "Largest", nl: "Grootste" }],
        rows: [
          ["4", "−8", "7"],
          ["8", "−128", "127"],
          ["16", "−32 768", "32 767"],
          ["32", "−2 147 483 648", "2 147 483 647"],
        ],
      },
    },
    { h: { en: "Making a number negative: invert and add 1", nl: "Een getal negatief maken: omkeren en 1 erbij" } },
    {
      p: {
        en: "To write −x, write x in binary with the right number of bits, **invert** every bit (0 becomes 1, 1 becomes 0), and **add 1**. The same recipe works the other way: invert and add 1 to a negative number to find its size.",
        nl: "Om −x te schrijven, schrijf je x binair met het juiste aantal bits, **keer** je elk bit **om** (0 wordt 1, 1 wordt 0) en **tel** je er **1 bij op**. Hetzelfde recept werkt andersom: keer een negatief getal om en tel er 1 bij op om zijn grootte te vinden.",
      },
    },
    { steps: () => NB.num.twosEncode(-42n, 8), title: { en: "−42 in 8 bits", nl: "−42 in 8 bits" } },
    { steps: () => NB.num.twosDecode("11010110"), title: { en: "11010110 back to decimal", nl: "11010110 terug naar decimaal" } },
    {
      note: {
        en: "Why does this work? Inverting all bits of x gives (2^n − 1) − x: every 1 becomes 0 and every 0 becomes 1, which is the same as subtracting x from a row of n 1s (with 8 bits: `11111111` = 255 = 2^8 − 1). Adding 1 gives 2^n − x. And with n bits, 2^n is the same as 0 (it is one bit too many and falls off), so 2^n − x behaves exactly like −x.",
        nl: "Waarom werkt dit? Alle bits van x omkeren geeft (2^n − 1) − x: elke 1 wordt 0 en elke 0 wordt 1, en dat is hetzelfde als x aftrekken van een rij van n enen (met 8 bits: `11111111` = 255 = 2^8 − 1). Er 1 bij optellen geeft 2^n − x. En met n bits is 2^n hetzelfde als 0 (het is één bit te veel en valt eraf), dus 2^n − x gedraagt zich precies als −x.",
      },
      kind: "think",
      title: { en: "Why it works", nl: "Waarom het werkt" },
    },
    { exercises: { types: ["twosEncode"], count: 3, level: 1 }, title: { en: "Number to two's complement", nl: "Getal naar two's complement" } },
    { exercises: { types: ["twosDecode"], count: 3, level: 2 }, title: { en: "Two's complement to number", nl: "Two's complement naar getal" } },
    { h: { en: "Why everyone uses it: adding just works", nl: "Waarom iedereen het gebruikt: optellen werkt gewoon" } },
    {
      p: {
        en: "The great thing about two's complement is that the processor does not need to know whether a number is negative. Normal binary addition gives the right answer, as long as you ignore the bit that falls off at the left. Example with 4 bits: −3 + 5. −3 = `1101`, 5 = `0101`.",
        nl: "Het mooie van two's complement is dat de processor niet hoeft te weten of een getal negatief is. Gewoon binair optellen geeft het juiste antwoord, zolang je het bit negeert dat er links af valt. Voorbeeld met 4 bits: −3 + 5. −3 = `1101`, 5 = `0101`.",
      },
    },
    { steps: () => NB.num.add(0b1101n, 0b0101n, 2), title: { en: "1101_2 + 0101_2 (4 bits)", nl: "1101_2 + 0101_2 (4 bits)" } },
    {
      p: {
        en: "The answer has 5 bits: `10010`. Only 4 fit, so the leftmost 1 falls off, and we keep `0010` = 2. Indeed −3 + 5 = 2. Subtracting is the same: a − b = a + (−b), so the processor only needs to be able to add and to invert bits.",
        nl: "De uitkomst heeft 5 bits: `10010`. Er passen er maar 4, dus de meest linkse 1 valt eraf, en we houden `0010` = 2. Inderdaad: −3 + 5 = 2. Aftrekken gaat net zo: a − b = a + (−b), dus de processor hoeft alleen te kunnen optellen en bits om te keren.",
      },
    },
    {
      note: {
        en: "Overflow looks different with signed numbers. In 8 bits, 127 + 1 = `10000000` = −128: two positive numbers give a negative answer. In 2014 the YouTube view counter of the video *Gangnam Style* came close to 2 147 483 647, the largest 32-bit signed number; YouTube switched to 64-bit counters before it overflowed [@npr2014].",
        nl: "Overflow ziet er bij getallen met teken anders uit. In 8 bits is 127 + 1 = `10000000` = −128: twee positieve getallen geven een negatieve uitkomst. In 2014 kwam de weergaveteller van YouTube voor de video *Gangnam Style* dicht bij 2 147 483 647, het grootste 32-bits getal met teken; YouTube stapte over op 64-bitstellers voordat hij overliep [@npr2014].",
      },
      kind: "careful",
    },
    { h: { en: "More bits: sign extension", nl: "Meer bits: tekenuitbreiding" } },
    {
      p: {
        en: "To store an 8-bit number in 16 bits, copy the first bit into all the new places on the left. 5 = `00000101` becomes `0000000000000101`; −5 = `11111011` becomes `1111111111111011`. Check it: the value stays the same. Adding 0s in front of a negative number would turn it into a large positive number.",
        nl: "Om een 8-bitsgetal in 16 bits op te slaan kopieer je het eerste bit naar alle nieuwe plaatsen links. 5 = `00000101` wordt `0000000000000101`; −5 = `11111011` wordt `1111111111111011`. Controleer het: de waarde blijft gelijk. Nullen voor een negatief getal zetten zou er een groot positief getal van maken.",
      },
    },
    {
      widget: "twos",
      title: { en: "Two's complement both ways", nl: "Two's complement heen en terug" },
      options: { value: "-42", bits: 8, bitsText: "11010110" },
      tryThis: [
        { en: "Write −1 with 4, 8 and 16 bits. What do you see?", nl: "Schrijf −1 met 4, 8 en 16 bits. Wat zie je?" },
        { en: "Try to write 200 with 8 bits. Why does it not work?", nl: "Probeer 200 te schrijven met 8 bits. Waarom lukt dat niet?" },
        { en: "Decode `1000` (4 bits) and `10000000` (8 bits). Compare the answers with the table of ranges above.", nl: "Ontcijfer `1000` (4 bits) en `10000000` (8 bits). Vergelijk de antwoorden met de tabel met bereiken hierboven." },
      ],
    },
    { exercises: { types: ["twosEncode", "twosDecode"], count: 4, level: 2 }, title: { en: "Mixed", nl: "Gemengd" } },
  ],
});
