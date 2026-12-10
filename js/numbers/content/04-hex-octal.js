/* content/04-hex-octal.js: hexadecimal and octal as short ways of writing bits. */
window.NB = window.NB || {};
NB.topics = NB.topics || [];

NB.topics.push({
  id: "hex-octal",
  minutes: 20,
  title: { en: "Hexadecimal and octal", nl: "Hexadecimaal en octaal" },
  summary: { en: "Four bits per hex digit: the fastest conversion there is.", nl: "Vier bits per hexcijfer: de snelste omrekening die er is." },
  intro: {
    en: "Long rows of bits are hard to read: was it `1101011110` or `1101011101`? Programmers therefore write bits in **hexadecimal** (base 16) or sometimes **octal** (base 8). The reason: you can convert them to and from binary without any arithmetic.",
    nl: "Lange rijen bits zijn lastig te lezen: was het nu `1101011110` of `1101011101`? Programmeurs schrijven bits daarom in het **hexadecimaal** (grondtal 16) of soms **octaal** (grondtal 8). De reden: je kunt ze zonder rekenwerk omzetten van en naar binair.",
  },
  blocks: [
    { h: { en: "One hex digit = four bits", nl: "Eén hexcijfer = vier bits" } },
    {
      p: {
        en: "16 = 2⁴. So one hex digit holds exactly the same information as four bits, and every group of four bits is exactly one hex digit. A byte (8 bits) is always two hex digits: from `00` to `FF`. In the same way, 8 = 2³, so one octal digit is three bits.",
        nl: "16 = 2⁴. Eén hexcijfer bevat dus precies evenveel informatie als vier bits, en elk groepje van vier bits is precies één hexcijfer. Een byte (8 bits) is altijd twee hexcijfers: van `00` tot `FF`. Op dezelfde manier is 8 = 2³, dus één octaal cijfer is drie bits.",
      },
    },
    {
      table: {
        caption: { en: "Learn this table: it is all you need", nl: "Leer deze tabel: meer heb je niet nodig" },
        head: [{ en: "Decimal", nl: "Decimaal" }, { en: "Binary", nl: "Binair" }, "Hex", { en: "Octal", nl: "Octaal" }],
        rows: Array.from({ length: 16 }, (_, i) => [String(i), "`" + i.toString(2).padStart(4, "0") + "`", "`" + i.toString(16).toUpperCase() + "`", "`" + i.toString(8) + "`"]),
      },
    },
    { h: { en: "Binary to hex: make groups of four", nl: "Binair naar hex: maak groepjes van vier" } },
    {
      p: {
        en: "Split the bits into groups of four, **starting at the right**. If the leftmost group is too short, add 0s in front. Then replace each group by its hex digit.",
        nl: "Verdeel de bits in groepjes van vier, **van rechts beginnend**. Is het linker groepje te kort, zet er dan nullen voor. Vervang daarna elk groepje door zijn hexcijfer.",
      },
    },
    { steps: () => NB.num.convert("1011011110", 2, 16), title: { en: "1011011110_2 to hex", nl: "1011011110_2 naar hex" } },
    {
      note: {
        en: "Always start grouping at the right. `101 1011 110` from the left would give a different (wrong) number: the place values belong to the right end.",
        nl: "Begin altijd rechts met groeperen. Van links af groeperen geeft een ander (fout) getal: de plaatswaarden horen bij de rechterkant.",
      },
      kind: "careful",
    },
    { h: { en: "Hex to binary: four bits per digit", nl: "Hex naar binair: vier bits per cijfer" } },
    {
      p: {
        en: "The other way round is just as easy: write every hex digit as exactly four bits (with leading zeros, so `3` becomes `0011`).",
        nl: "Andersom is net zo makkelijk: schrijf elk hexcijfer als precies vier bits (met nullen ervoor, dus `3` wordt `0011`).",
      },
    },
    { steps: () => NB.num.convert("7F3", 16, 2), title: { en: "7F3_16 to binary", nl: "7F3_16 naar binair" } },
    { h: { en: "Octal, and from hex to octal", nl: "Octaal, en van hex naar octaal" } },
    { p: { en: "For octal you use groups of three bits.", nl: "Voor octaal gebruik je groepjes van drie bits." } },
    { steps: () => NB.num.convert("755", 8, 2), title: { en: "755_8 to binary", nl: "755_8 naar binair" } },
    {
      p: {
        en: "Between hex and octal you go via binary: first four bits per hex digit, then regroup in threes.",
        nl: "Tussen hex en octaal ga je via binair: eerst vier bits per hexcijfer, dan opnieuw groeperen in drietallen.",
      },
    },
    { steps: () => NB.num.convert("B6", 16, 8), title: { en: "B6_16 to octal", nl: "B6_16 naar octaal" } },
    { exercises: { types: ["convert"], options: { convert: { from: "2", to: "16" } }, count: 3, level: 2 }, title: { en: "Binary to hex", nl: "Binair naar hex" } },
    { exercises: { types: ["convert"], options: { convert: { from: "16", to: "2" } }, count: 3, level: 2 }, title: { en: "Hex to binary", nl: "Hex naar binair" } },
    { h: { en: "Where you see hex and octal", nl: "Waar je hex en octaal tegenkomt" } },
    {
      table: {
        head: [{ en: "Where", nl: "Waar" }, { en: "Example", nl: "Voorbeeld" }, { en: "Meaning", nl: "Betekenis" }],
        rows: [
          [{ en: "Colours on the web", nl: "Kleuren op het web" }, "`#FF8800`", { en: "3 bytes: red, green, blue", nl: "3 bytes: rood, groen, blauw" }],
          [{ en: "Unicode characters", nl: "Unicode-tekens" }, "`U+20AC`", { en: "the euro sign €", nl: "het euroteken €" }],
          [{ en: "Network cards (MAC address)", nl: "Netwerkkaarten (MAC-adres)" }, "`3C:22:FB:0A:91:7E`", { en: "6 bytes", nl: "6 bytes" }],
          [{ en: "IPv6 addresses", nl: "IPv6-adressen" }, "`2001:db8::1`", { en: "16 bytes, in groups of 2 bytes", nl: "16 bytes, in groepen van 2 bytes" }],
          [{ en: "Memory addresses, error codes", nl: "Geheugenadressen, foutcodes" }, "`0x7FFE0000`", { en: "where something is in memory", nl: "waar iets in het geheugen staat" }],
          [{ en: "File permissions (Linux, macOS)", nl: "Bestandsrechten (Linux, macOS)" }, "`chmod 755`", { en: "octal, see below", nl: "octaal, zie hieronder" }],
        ],
      },
    },
    {
      p: {
        en: "In `chmod 755` each octal digit is three bits: **r**ead (4), **w**rite (2), e**x**ecute (1), for the owner, the group and everyone else. 7 = `111` = rwx, 5 = `101` = r-x. So 755 means: the owner may do everything, the others may read and run the file but not change it.",
        nl: "In `chmod 755` is elk octaal cijfer drie bits: **r**ead (lezen, 4), **w**rite (schrijven, 2), e**x**ecute (uitvoeren, 1), voor de eigenaar, de groep en alle anderen. 7 = `111` = rwx, 5 = `101` = r-x. 755 betekent dus: de eigenaar mag alles, de anderen mogen het bestand lezen en uitvoeren maar niet veranderen.",
      },
    },
    {
      widget: "converter",
      title: { en: "Try the grouping", nl: "Probeer het groeperen" },
      options: { value: "11010110", from: 2, to: 16 },
      tryThis: [
        { en: "Convert from base 2 to base 8, and from base 2 to base 4. How big are the groups?", nl: "Reken om van grondtal 2 naar 8, en van grondtal 2 naar 4. Hoe groot zijn de groepjes?" },
        { en: "Convert from base 2 to base 10. Why are there no groups now?", nl: "Reken om van grondtal 2 naar 10. Waarom zijn er nu geen groepjes?" },
      ],
    },
    { exercises: { types: ["convert"], options: { convert: { from: "common", to: "common" } }, count: 4, level: 3 }, title: { en: "Mixed, harder", nl: "Gemengd, moeilijker" } },
  ],
});
