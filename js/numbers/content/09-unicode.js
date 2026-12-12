/* content/09-unicode.js: Unicode code points and the UTF-8 and UTF-16 encodings. */
window.NB = window.NB || {};
NB.topics = NB.topics || [];

NB.topics.push({
  id: "unicode",
  minutes: 30,
  title: { en: "Unicode and UTF-8", nl: "Unicode en UTF-8" },
  summary: { en: "One number for every character in the world, stored in 1 to 4 bytes.", nl: "Eén nummer voor elk teken ter wereld, opgeslagen in 1 tot 4 bytes." },
  intro: {
    en: "**Unicode** gives every character of every writing system a number of its own: Latin, Greek, Arabic, Chinese, mathematical symbols, emoji and more than 150 000 others [@unicode17]. **UTF-8** is the way those numbers are stored as bytes. Almost every web page, including this one, uses UTF-8 [@w3techs].",
    nl: "**Unicode** geeft elk teken van elk schrift een eigen nummer: Latijns, Grieks, Arabisch, Chinees, wiskundige symbolen, emoji en meer dan 150 000 andere [@unicode17]. **UTF-8** is de manier waarop die nummers als bytes worden opgeslagen. Bijna elke webpagina, ook deze, gebruikt UTF-8 [@w3techs].",
  },
  blocks: [
    { h: { en: "Code points", nl: "Codepunten" } },
    {
      p: {
        en: "The number of a character is its **code point**, written as `U+` and at least four hex digits. `A` is U+0041 (65, the same as in ASCII), `é` is U+00E9, `€` is U+20AC, and 😀 is U+1F600. Code points go from U+0000 to U+10FFFF: room for 1 114 112 code points [@unicodestd].",
        nl: "Het nummer van een teken is zijn **codepunt**, geschreven als `U+` en minstens vier hexcijfers. `A` is U+0041 (65, hetzelfde als in ASCII), `é` is U+00E9, `€` is U+20AC en 😀 is U+1F600. Codepunten lopen van U+0000 tot en met U+10FFFF: ruimte voor 1 114 112 codepunten [@unicodestd].",
      },
    },
    {
      note: {
        en: "Unicode only says *which number* belongs to a character. How that number is stored in bytes is a separate choice: the **encoding**. The three Unicode encodings are UTF-32, UTF-16 and UTF-8 (UTF = Unicode Transformation Format) [@unicodestd].",
        nl: "Unicode zegt alleen *welk nummer* bij een teken hoort. Hoe dat nummer in bytes wordt opgeslagen is een aparte keuze: de **codering**. De drie Unicode-coderingen zijn UTF-32, UTF-16 en UTF-8 (UTF = Unicode Transformation Format) [@unicodestd].",
      },
    },
    {
      table: {
        head: [{ en: "Encoding", nl: "Codering" }, { en: "Bytes per character", nl: "Bytes per teken" }, { en: "Good", nl: "Voordeel" }, { en: "Bad", nl: "Nadeel" }],
        rows: [
          ["UTF-32", { en: "always 4", nl: "altijd 4" }, { en: "simple: every character the same size", nl: "simpel: elk teken even groot" }, { en: "wastes space: `A` takes 4 bytes", nl: "verspilt ruimte: `A` kost 4 bytes" }],
          ["UTF-16", { en: "2 or 4", nl: "2 of 4" }, { en: "compact for most scripts; used inside Windows, Java and JavaScript [@javachar; @ecma262]", nl: "compact voor de meeste schriften; gebruikt in Windows, Java en JavaScript [@javachar; @ecma262]" }, { en: "not compatible with ASCII", nl: "niet compatibel met ASCII" }],
          ["UTF-8", { en: "1, 2, 3 or 4", nl: "1, 2, 3 of 4" }, { en: "ASCII text stays exactly the same; compact for English and code", nl: "ASCII-tekst blijft precies hetzelfde; compact voor Engels en code" }, { en: "characters have different sizes", nl: "tekens zijn verschillend groot" }],
        ],
      },
    },
    { h: { en: "How UTF-8 works", nl: "Hoe UTF-8 werkt" } },
    {
      p: {
        en: "UTF-8 looks at how big the code point is and then uses 1, 2, 3 or 4 bytes [@rfc3629]. Each byte has a few fixed **prefix bits** that tell what kind of byte it is; the bits of the code point (the **payload**) are put in the free places, marked `x`:",
        nl: "UTF-8 kijkt hoe groot het codepunt is en gebruikt dan 1, 2, 3 of 4 bytes [@rfc3629]. Elke byte heeft een paar vaste **voorvoegselbits** die vertellen wat voor byte het is; de bits van het codepunt (de **inhoud**) komen op de vrije plaatsen, aangegeven met `x`:",
      },
    },
    {
      table: {
        head: [{ en: "Code points", nl: "Codepunten" }, { en: "Bytes", nl: "Bytes" }, { en: "Pattern", nl: "Patroon" }, { en: "Free bits", nl: "Vrije bits" }],
        rows: [
          ["U+0000 – U+007F", "1", "`0xxxxxxx`", "7"],
          ["U+0080 – U+07FF", "2", "`110xxxxx 10xxxxxx`", "11"],
          ["U+0800 – U+FFFF", "3", "`1110xxxx 10xxxxxx 10xxxxxx`", "16"],
          ["U+10000 – U+10FFFF", "4", "`11110xxx 10xxxxxx 10xxxxxx 10xxxxxx`", "21"],
        ],
      },
    },
    {
      list: [
        { en: "A byte starting with `0` is a whole character on its own: plain ASCII.", nl: "Een byte die met `0` begint is in zijn eentje een heel teken: gewoon ASCII." },
        { en: "A byte starting with `110`, `1110` or `11110` starts a character of 2, 3 or 4 bytes: count the 1s.", nl: "Een byte die met `110`, `1110` of `11110` begint, is het begin van een teken van 2, 3 of 4 bytes: tel de enen." },
        { en: "A byte starting with `10` is a continuation byte: it is never the start of a character.", nl: "Een byte die met `10` begint is een vervolgbyte: die is nooit het begin van een teken." },
      ],
    },
    {
      p: {
        en: "The recipe: find the right row, write the code point in binary with exactly the number of free bits (add 0s in front), and fill the bits in from left to right.",
        nl: "Het recept: zoek de juiste rij, schrijf het codepunt binair met precies het aantal vrije bits (zet nullen ervoor), en vul de bits van links naar rechts in.",
      },
    },
    { steps: () => NB.num.utf8(0xe9), title: { en: "é (U+00E9) in UTF-8", nl: "é (U+00E9) in UTF-8" } },
    { steps: () => NB.num.utf8(0x20ac), title: { en: "€ (U+20AC) in UTF-8", nl: "€ (U+20AC) in UTF-8" } },
    { steps: () => NB.num.utf8(0x1f600), title: { en: "😀 (U+1F600) in UTF-8", nl: "😀 (U+1F600) in UTF-8" } },
    {
      note: {
        en: "Why the prefix bits? Because you can always see where a character starts, even if you start reading in the middle of a file or a byte got lost: skip the bytes that start with `10`. And because no byte of a multi-byte character starts with `0`, a UTF-8 byte below 128 is always a real ASCII character. Old programs that look for `/` or a new line still work on UTF-8 text.",
        nl: "Waarom die voorvoegselbits? Omdat je altijd kunt zien waar een teken begint, ook als je midden in een bestand begint te lezen of er een byte kwijt is: sla de bytes over die met `10` beginnen. En omdat geen enkele byte van een teken van meer bytes met `0` begint, is een UTF-8-byte onder 128 altijd een echt ASCII-teken. Oude programma's die zoeken naar `/` of een nieuwe regel werken nog steeds op UTF-8-tekst.",
      },
      kind: "think",
      title: { en: "Clever design", nl: "Slim ontwerp" },
    },
    { exercises: { types: ["utf8"], count: 3, level: 1 }, title: { en: "UTF-8", nl: "UTF-8" } },
    {
      widget: "encoder",
      title: { en: "From text to bytes", nl: "Van tekst naar bytes" },
      options: { text: "Hé €😀" },
      tryThis: [
        { en: "Type your name. How many bytes does it take in UTF-8, UTF-16 and UTF-32?", nl: "Typ je naam. Hoeveel bytes kost die in UTF-8, UTF-16 en UTF-32?" },
        { en: "Type `你好` (Chinese for hello). Which encoding is smallest now?", nl: "Typ `你好` (Chinees voor hallo). Welke codering is nu het kleinst?" },
        { en: "Type 👍🏽. You see one thumb, but how many rows does the table show? (A skin colour is an extra code point.)", nl: "Typ 👍🏽. Je ziet één duim, maar hoeveel rijen laat de tabel zien? (Een huidskleur is een extra codepunt.)" },
      ],
    },
    { h: { en: "UTF-16 and surrogate pairs", nl: "UTF-16 en surrogaatparen" } },
    {
      p: {
        en: "UTF-16 stores code points up to U+FFFF in one 16-bit unit (2 bytes). Larger code points, such as most emoji, do not fit, so they are split into two units called a **surrogate pair** [@rfc2781]. 😀 U+1F600 becomes `D83D DE00`. That is why in JavaScript `\"😀\".length` is 2, not 1: JavaScript counts UTF-16 units, not characters [@ecma262].",
        nl: "UTF-16 slaat codepunten tot en met U+FFFF op in één eenheid van 16 bits (2 bytes). Grotere codepunten, zoals de meeste emoji, passen niet, dus die worden opgesplitst in twee eenheden: een **surrogaatpaar** [@rfc2781]. 😀 U+1F600 wordt `D83D DE00`. Daarom is in JavaScript `\"😀\".length` gelijk aan 2 en niet 1: JavaScript telt UTF-16-eenheden, geen tekens [@ecma262].",
      },
    },
    {
      note: {
        en: "What looks like one character can be several code points. 👍🏽 is a thumb (U+1F44D) plus a skin tone (U+1F3FD); 👩‍💻 is a woman, an invisible *zero width joiner* (U+200D) and a laptop [@uts51]. Even `é` can be stored in two ways: as U+00E9, or as `e` followed by a combining accent (U+0301) [@uax15]. Programs that compare or count text have to deal with this.",
        nl: "Wat eruitziet als één teken, kan uit meerdere codepunten bestaan. 👍🏽 is een duim (U+1F44D) plus een huidskleur (U+1F3FD); 👩‍💻 is een vrouw, een onzichtbare *zero width joiner* (U+200D) en een laptop [@uts51]. Zelfs `é` kan op twee manieren worden opgeslagen: als U+00E9, of als `e` gevolgd door een combinerend accent (U+0301) [@uax15]. Programma's die tekst vergelijken of tellen moeten hiermee rekening houden.",
      },
      kind: "careful",
    },
    { h: { en: "When it goes wrong: mojibake", nl: "Als het misgaat: mojibake" } },
    {
      p: {
        en: "If a program reads UTF-8 bytes but thinks they are in an old one-byte code page, every byte of a multi-byte character becomes a separate wrong character. `é` is stored as the bytes `C3 A9`; in Windows-1252 those are `Ã` and `©`, so *Café* becomes *CafÃ©*. This garbled text is called **mojibake** (Japanese for *changed characters*).",
        nl: "Als een programma UTF-8-bytes leest maar denkt dat ze in een oude codetabel van één byte staan, wordt elke byte van een teken van meer bytes een apart, verkeerd teken. `é` wordt opgeslagen als de bytes `C3 A9`; in Windows-1252 zijn dat `Ã` en `©`, dus *Café* wordt *CafÃ©*. Deze verminkte tekst heet **mojibake** (Japans voor *veranderde tekens*).",
      },
    },
    {
      widget: "mojibake",
      title: { en: "Make mojibake", nl: "Maak mojibake" },
      options: { text: "Café – 10 €" },
      tryThis: [
        { en: "Type only English letters and digits. Is anything wrong now? Why not?", nl: "Typ alleen Engelse letters en cijfers. Gaat er nu iets mis? Waarom niet?" },
        { en: "How many wrong characters does one `€` turn into?", nl: "In hoeveel verkeerde tekens verandert één `€`?" },
      ],
    },
    {
      note: {
        en: "Mojibake is avoided by saying which encoding a file uses. A web page does this with `<meta charset=\"UTF-8\">` [@htmlcharset]. If you see strange characters such as `Ã©` or `â‚¬` on a website or in an email, you now know what happened.",
        nl: "Mojibake voorkom je door te vermelden welke codering een bestand gebruikt. Een webpagina doet dat met `<meta charset=\"UTF-8\">` [@htmlcharset]. Zie je vreemde tekens zoals `Ã©` of `â‚¬` op een website of in een e-mail, dan weet je nu wat er is gebeurd.",
      },
    },
    { exercises: { types: ["utf8"], count: 4, level: 3 }, title: { en: "UTF-8, harder", nl: "UTF-8, moeilijker" } },
    { exercises: { types: ["asciiCode", "utf8", "hexToRgb", "convert", "twosDecode"], count: 5, level: 2 }, title: { en: "Final mix: everything", nl: "Eindmix: alles" } },
  ],
});
