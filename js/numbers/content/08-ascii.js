/* content/08-ascii.js: text as numbers, the ASCII table. */
window.NB = window.NB || {};
NB.topics = NB.topics || [];

NB.topics.push({
  id: "ascii",
  minutes: 20,
  title: { en: "Text as numbers: ASCII", nl: "Tekst als getallen: ASCII" },
  summary: { en: "Every character has a number; A is 65.", nl: "Elk teken heeft een nummer; A is 65." },
  intro: {
    en: "A computer cannot store a letter, only bits. To store text, everyone has to agree on a number for every character: a **character code**. The oldest one still used everywhere is **ASCII** (American Standard Code for Information Interchange), from 1963 [@nistascii].",
    nl: "Een computer kan geen letter opslaan, alleen bits. Om tekst op te slaan moet iedereen afspreken welk nummer bij welk teken hoort: een **tekencode**. De oudste die nog overal wordt gebruikt is **ASCII** (American Standard Code for Information Interchange), uit 1963 [@nistascii].",
  },
  blocks: [
    { h: { en: "128 characters in 7 bits", nl: "128 tekens in 7 bits" } },
    {
      p: {
        en: "ASCII uses 7 bits, so it has 2^7 = 128 codes, 0 to 127. Codes 32 to 126 are characters you can see: the space, digits, upper and lower case letters and punctuation. Codes 0 to 31 and 127 are **control codes**: instructions such as *new line* (10) or *tab* (9), from the time of teleprinters [@rfc20]. In a computer each ASCII character is stored in one byte, with the first bit 0.",
        nl: "ASCII gebruikt 7 bits, dus er zijn 2^7 = 128 codes, 0 tot en met 127. Codes 32 tot en met 126 zijn tekens die je kunt zien: de spatie, cijfers, hoofdletters, kleine letters en leestekens. Codes 0 tot en met 31 en 127 zijn **besturingscodes**: opdrachten zoals *nieuwe regel* (10) of *tab* (9), uit de tijd van telexmachines [@rfc20]. In een computer wordt elk ASCII-teken in één byte opgeslagen, met het eerste bit 0.",
      },
    },
    {
      widget: "asciiTable",
      title: { en: "The ASCII table", nl: "De ASCII-tabel" },
      tryThis: [
        { en: "Find `A` and `a`. How far apart are they?", nl: "Zoek `A` en `a`. Hoe ver liggen ze uit elkaar?" },
        { en: "Turn on *Show codes in hex*. What are the codes of the digits 0–9?", nl: "Zet *Toon codes in hex* aan. Wat zijn de codes van de cijfers 0–9?" },
        { en: "Find the space. Why does a space need a code?", nl: "Zoek de spatie. Waarom heeft een spatie een code nodig?" },
      ],
    },
    { h: { en: "Patterns in the table", nl: "Patronen in de tabel" } },
    {
      p: {
        en: "ASCII was designed carefully, and the binary codes show it:",
        nl: "ASCII is zorgvuldig ontworpen, en dat zie je aan de binaire codes:",
      },
    },
    {
      table: {
        head: [{ en: "Character", nl: "Teken" }, { en: "Decimal", nl: "Decimaal" }, "Hex", { en: "Binary", nl: "Binair" }],
        rows: [
          ["`0`", "48", "`30`", "`00110000`"],
          ["`9`", "57", "`39`", "`00111001`"],
          ["`A`", "65", "`41`", "`01000001`"],
          ["`Z`", "90", "`5A`", "`01011010`"],
          ["`a`", "97", "`61`", "`01100001`"],
          ["`z`", "122", "`7A`", "`01111010`"],
        ],
      },
    },
    {
      list: [
        {
          en: "**Digits:** `0` to `9` are 30_16 to 39_16. The last hex digit is the digit itself, so the value of a digit character is *its code − 48*.",
          nl: "**Cijfers:** `0` tot en met `9` zijn 30_16 tot en met 39_16. Het laatste hexcijfer is het cijfer zelf, dus de waarde van een cijferteken is *de code − 48*.",
        },
        {
          en: "**Letters:** `A` is 65 and the letters follow in order, so `B` = 66, `C` = 67, …, and the 26th letter `Z` = 90. Sorting words by their codes puts them in alphabetical order (as long as you do not mix upper and lower case).",
          nl: "**Letters:** `A` is 65 en de letters volgen op volgorde, dus `B` = 66, `C` = 67, …, en de 26e letter `Z` = 90. Woorden sorteren op hun codes zet ze op alfabetische volgorde (zolang je hoofdletters en kleine letters niet door elkaar gebruikt).",
        },
        {
          en: "**Upper and lower case** differ by exactly 32 = 2^5. In binary only one bit is different: `A` = `01000001`, `a` = `01100001`. Flipping that bit switches between upper and lower case.",
          nl: "**Hoofdletters en kleine letters** verschillen precies 32 = 2^5. Binair is maar één bit anders: `A` = `01000001`, `a` = `01100001`. Dat ene bit omdraaien wisselt tussen hoofdletter en kleine letter.",
        },
      ],
    },
    {
      note: {
        en: "The character `7` is not the number 7. The character has code 55. If a program reads \"7\" from the keyboard, it gets the byte 55 and has to subtract 48 to get the number 7. That is why in many programming languages `\"7\" + \"1\"` gives `\"71\"` and not 8.",
        nl: "Het teken `7` is niet het getal 7. Het teken heeft code 55. Als een programma \"7\" van het toetsenbord leest, krijgt het de byte 55 en moet het er 48 van aftrekken om het getal 7 te krijgen. Daarom geeft `\"7\" + \"1\"` in veel programmeertalen `\"71\"` en niet 8.",
      },
      kind: "careful",
    },
    { h: { en: "A word in bytes", nl: "Een woord in bytes" } },
    {
      p: {
        en: "A text is simply the codes of its characters, one after another. The word `Hi!` is three bytes:",
        nl: "Een tekst is gewoon de codes van zijn tekens, achter elkaar. Het woord `Hi!` is drie bytes:",
      },
    },
    {
      table: {
        head: [{ en: "Character", nl: "Teken" }, { en: "Decimal", nl: "Decimaal" }, "Hex", { en: "Binary", nl: "Binair" }],
        rows: [
          ["`H`", "72", "`48`", "`01001000`"],
          ["`i`", "105", "`69`", "`01101001`"],
          ["`!`", "33", "`21`", "`00100001`"],
        ],
      },
    },
    {
      note: {
        en: "Line endings are a famous difference between systems: Linux and macOS end a line with code 10 (LF, *line feed*); Windows uses two codes, 13 10 (CR LF, *carriage return* + *line feed*), like a typewriter: first the carriage goes back to the start of the line, then the paper turns up one line [@unicodestd].",
        nl: "Regeleinden zijn een bekend verschil tussen systemen: Linux en macOS eindigen een regel met code 10 (LF, *line feed*); Windows gebruikt twee codes, 13 10 (CR LF, *carriage return* + *line feed*), zoals bij een typemachine: eerst gaat de wagen terug naar het begin van de regel, dan draait het papier een regel verder [@unicodestd].",
      },
      kind: "think",
      title: { en: "Did you know?", nl: "Wist je dat?" },
    },
    { exercises: { types: ["asciiCode"], count: 4, level: 1 }, title: { en: "ASCII codes", nl: "ASCII-codes" } },
    { h: { en: "Not enough: é, ß, € and 你", nl: "Niet genoeg: é, ß, € en 你" } },
    {
      p: {
        en: "ASCII only has the 26 letters of the English alphabet, without accents. Because a byte has 8 bits, countries and companies used the other 128 codes (128 to 255) for their own letters. But everyone filled them in differently: in Windows-1252 (Western Europe) code 233 is `é`, in the Russian code page Windows-1251 it is `й`, and Chinese needs thousands of characters, which never fit in one byte [@cp1252; @cp1251]. A file written with one code page and read with another showed the wrong characters. The solution is Unicode: the next topic.",
        nl: "ASCII heeft alleen de 26 letters van het Engelse alfabet, zonder accenten. Omdat een byte 8 bits heeft, gebruikten landen en bedrijven de andere 128 codes (128 tot en met 255) voor hun eigen letters. Maar iedereen vulde die anders in: in Windows-1252 (West-Europa) is code 233 `é`, in de Russische codetabel Windows-1251 is het `й`, en Chinees heeft duizenden tekens nodig, die nooit in één byte passen [@cp1252; @cp1251]. Een bestand geschreven met de ene codetabel en gelezen met de andere toonde de verkeerde tekens. De oplossing is Unicode: het volgende onderwerp.",
      },
    },
    { exercises: { types: ["asciiCode"], count: 4, level: 2 }, title: { en: "ASCII in hex and binary", nl: "ASCII in hex en binair" } },
  ],
});
