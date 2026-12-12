/* content/01-place-value.js: digits, places and bases. */
window.NB = window.NB || {};
NB.topics = NB.topics || [];

NB.topics.push({
  id: "place-value",
  minutes: 20,
  title: { en: "Counting and place value", nl: "Tellen en plaatswaarde" },
  summary: { en: "What a base is, and why 10 is not special.", nl: "Wat een grondtal is, en waarom 10 niet bijzonder is." },
  intro: {
    en: "We count in tens, probably because we have ten fingers [@ifrah2000]. But the way we write numbers works just as well with two digits, sixteen digits, or any other number of digits. Computers use two.",
    nl: "Wij tellen in tientallen, waarschijnlijk omdat we tien vingers hebben [@ifrah2000]. Maar de manier waarop we getallen schrijven werkt net zo goed met twee cijfers, zestien cijfers of elk ander aantal. Computers gebruiken er twee.",
  },
  blocks: [
    { h: { en: "Digits and places", nl: "Cijfers en plaatsen" } },
    {
      p: {
        en: "In 407 the 4 does not mean four: it means four hundreds. Where a digit stands decides what it is worth. This is called **place value**. Reading from the right, the places are worth 1, 10, 100, 1000, …: every place is worth ten times the place to its right.",
        nl: "In 407 betekent de 4 niet vier: hij betekent vier honderdtallen. Waar een cijfer staat, bepaalt wat het waard is. Dat heet **plaatswaarde**. Van rechts naar links zijn de plaatsen 1, 10, 100, 1000, … waard: elke plaats is tien keer zoveel waard als de plaats rechts ervan.",
      },
    },
    { formula: "407 = 4 × 100 + 0 × 10 + 7 × 1 = 4 × 10^2 + 0 × 10^1 + 7 × 10^0" },
    {
      p: {
        en: "The number 10 here is the **base** (also called the radix). We have ten digits, 0 to 9. When a place is full (after 9), it goes back to 0 and the next place goes up by one. That is what happens when 9 becomes 10, or 199 becomes 200.",
        nl: "Het getal 10 is hier het **grondtal** (ook wel basis of radix). We hebben tien cijfers, 0 tot en met 9. Als een plaats vol is (na 9), gaat hij terug naar 0 en gaat de volgende plaats één omhoog. Dat gebeurt als 9 verandert in 10, of 199 in 200.",
      },
    },
    {
      widget: "counter",
      title: { en: "A counter in any base", nl: "Een teller in elk grondtal" },
      options: { base: 10 },
      tryThis: [
        { en: "In base 10, count from 7 to 12. Which wheels turn?", nl: "Tel in grondtal 10 van 7 naar 12. Welke wieltjes draaien?" },
        { en: "Set the base to 2. How quickly does the counter need a new place?", nl: "Zet het grondtal op 2. Hoe snel heeft de teller een nieuwe plaats nodig?" },
        { en: "Set the base to 16. Which digits come after 9?", nl: "Zet het grondtal op 16. Welke cijfers komen er na 9?" },
      ],
    },
    { h: { en: "Other bases", nl: "Andere grondtallen" } },
    {
      p: {
        en: "Nothing about this needs ten. In **base b** you have b digits, from 0 to b − 1, and the places are worth 1, b, b^2, b^3 and so on. Each place is worth b times the place to its right.",
        nl: "Dit werkt niet alleen met tien. In **grondtal b** heb je b cijfers, van 0 tot en met b − 1, en zijn de plaatsen 1, b, b^2, b^3 enzovoort waard. Elke plaats is b keer zoveel waard als de plaats rechts ervan.",
      },
    },
    {
      table: {
        caption: { en: "The first places in four bases", nl: "De eerste plaatsen in vier grondtallen" },
        head: [{ en: "Base", nl: "Grondtal" }, { en: "Digits", nl: "Cijfers" }, "b^3", "b^2", "b^1", "b^0"],
        rows: [
          [{ en: "2 (binary)", nl: "2 (binair)" }, "0 1", "8", "4", "2", "1"],
          [{ en: "8 (octal)", nl: "8 (octaal)" }, "0 … 7", "512", "64", "8", "1"],
          [{ en: "10 (decimal)", nl: "10 (decimaal)" }, "0 … 9", "1000", "100", "10", "1"],
          [{ en: "16 (hexadecimal)", nl: "16 (hexadecimaal)" }, "0 … 9, A … F", "4096", "256", "16", "1"],
        ],
      },
    },
    {
      note: {
        en: "For bases above 10 we run out of digits, so we use letters: A = 10, B = 11, …, F = 15, and so on up to Z = 35. That is why this course goes up to base 36: 10 digits + 26 letters [@pyint; @mdnparseint].",
        nl: "Boven grondtal 10 hebben we te weinig cijfers, dus gebruiken we letters: A = 10, B = 11, …, F = 15, en zo verder tot Z = 35. Daarom gaat deze cursus tot grondtal 36: 10 cijfers + 26 letters [@pyint; @mdnparseint].",
      },
    },
    {
      note: {
        en: "A digit must always be smaller than the base. `2` does not exist in binary, `8` does not exist in octal, and `G` does not exist in hexadecimal. And the base itself is always written as `10` in its own base: 10_2 = 2, 10_8 = 8, 10_16 = 16.",
        nl: "Een cijfer is altijd kleiner dan het grondtal. `2` bestaat niet in het binair, `8` niet in het octaal en `G` niet in het hexadecimaal. En het grondtal zelf schrijf je in zijn eigen grondtal altijd als `10`: 10_2 = 2, 10_8 = 8, 10_16 = 16.",
      },
      kind: "careful",
    },
    { h: { en: "Writing the base", nl: "Het grondtal opschrijven" } },
    {
      p: {
        en: "Because `101` can mean three different numbers, we write the base as a small number at the bottom right: 101_2. In program code there is no room for that, so programming languages use a **prefix** [@pylex]:",
        nl: "Omdat `101` drie verschillende getallen kan zijn, schrijven we het grondtal klein rechtsonder: 101_2. In programmacode is daar geen ruimte voor, dus programmeertalen gebruiken een **voorvoegsel** [@pylex]:",
      },
    },
    {
      table: {
        head: [{ en: "Base", nl: "Grondtal" }, { en: "Prefix", nl: "Voorvoegsel" }, { en: "Example", nl: "Voorbeeld" }, { en: "Value", nl: "Waarde" }],
        rows: [
          ["2", "`0b`", "`0b1010`", "10"],
          ["8", { en: "`0o` (Python, JavaScript), `0` (C, Java)", nl: "`0o` (Python, JavaScript), `0` (C, Java)" }, "`0o17`", "15"],
          ["16", "`0x`", "`0xFF`", "255"],
          [{ en: "16 (colours)", nl: "16 (kleuren)" }, "`#`", "`#FF8800`", { en: "3 bytes", nl: "3 bytes" }],
        ],
      },
    },
    { h: { en: "From any base to decimal", nl: "Van elk grondtal naar decimaal" } },
    {
      p: {
        en: "To find what a number is worth, do what you did with 407: multiply every digit by the value of its place, then add everything up. Number the places from the right, starting at 0: place n is worth base^n.",
        nl: "Om te weten wat een getal waard is, doe je hetzelfde als bij 407: vermenigvuldig elk cijfer met de waarde van zijn plaats en tel alles op. Nummer de plaatsen van rechts, beginnend bij 0: plaats n is grondtal^n waard.",
      },
    },
    { steps: () => NB.num.toDecimal("1011", 2), title: { en: "1011_2 to decimal", nl: "1011_2 naar decimaal" } },
    { steps: () => NB.num.toDecimal("2F", 16), title: { en: "2F_16 to decimal", nl: "2F_16 naar decimaal" } },
    { steps: () => NB.num.toDecimal("1202", 3), title: { en: "1202_3 to decimal", nl: "1202_3 naar decimaal" } },
    {
      widget: "places",
      title: { en: "Place values of any number", nl: "Plaatswaarden van elk getal" },
      options: { base: 2, value: "101101" },
      tryThis: [
        { en: "Type `11111111` in base 2: eight 1s. You will meet this number again and again.", nl: "Typ `11111111` in grondtal 2: acht enen. Dit getal kom je nog vaak tegen." },
        { en: "Type `100` in base 2, 8, 10 and 16. What do you notice?", nl: "Typ `100` in grondtal 2, 8, 10 en 16. Wat valt je op?" },
        { en: "Type `ZZ` in base 36. Which number is it?", nl: "Typ `ZZ` in grondtal 36. Welk getal is het?" },
      ],
    },
    {
      note: {
        en: "In binary every digit is 0 or 1, so you do not need to multiply: just add the place values of the 1s. 1011_2 = 8 + 2 + 1 = 11.",
        nl: "In het binair is elk cijfer 0 of 1, dus je hoeft niet te vermenigvuldigen: tel gewoon de plaatswaarden van de enen op. 1011_2 = 8 + 2 + 1 = 11.",
      },
      kind: "think",
      title: { en: "Shortcut for binary", nl: "Snelle manier voor binair" },
    },
    {
      exercises: { types: ["convert"], options: { convert: { from: "common", to: "10" } }, count: 3, level: 1 },
      title: { en: "To decimal", nl: "Naar decimaal" },
    },
    {
      exercises: { types: ["convert"], options: { convert: { from: "rare", to: "10" } }, count: 2, level: 1 },
      title: { en: "Unusual bases to decimal", nl: "Ongewone grondtallen naar decimaal" },
    },
  ],
});
