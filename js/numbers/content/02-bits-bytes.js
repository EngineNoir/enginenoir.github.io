/* content/02-bits-bytes.js: bits, bytes, how many values fit, and the units. */
window.NB = window.NB || {};
NB.topics = NB.topics || [];

NB.topics.push({
  id: "bits-bytes",
  minutes: 20,
  title: { en: "Bits and bytes", nl: "Bits en bytes" },
  summary: { en: "Why computers use binary, and how much fits in n bits.", nl: "Waarom computers binair gebruiken, en hoeveel er in n bits past." },
  intro: {
    en: "Inside a computer everything, from your photos to this sentence, is stored as long rows of 0s and 1s. One 0 or 1 is a **bit** (binary digit) [@shannon1948]. Eight bits together are a **byte**.",
    nl: "In een computer wordt alles, van je foto's tot deze zin, opgeslagen als lange rijen nullen en enen. Eén 0 of 1 is een **bit** (binary digit, binair cijfer) [@shannon1948]. Acht bits samen zijn een **byte**.",
  },
  blocks: [
    { h: { en: "Why binary?", nl: "Waarom binair?" } },
    {
      p: {
        en: "A computer is built from billions of tiny switches (transistors). A switch has two states: off or on. Two states are also easy to store and send without mistakes: low or high voltage in a wire, a magnet pointing one way or the other on a hard disk, a pit or no pit on a DVD, light or no light in a fibre. With only two states there is a big gap between them, so a little noise does not turn a 0 into a 1.",
        nl: "Een computer is gebouwd uit miljarden piepkleine schakelaars (transistors). Een schakelaar heeft twee standen: uit of aan. Twee toestanden zijn ook makkelijk zonder fouten op te slaan en te versturen: lage of hoge spanning in een draad, een magneetje dat de ene of de andere kant op wijst op een harde schijf, een putje of geen putje op een dvd, licht of geen licht in een glasvezel. Met maar twee toestanden zit er een groot verschil tussen, zodat een beetje ruis van een 0 geen 1 maakt.",
      },
    },
    {
      note: {
        en: "A bit has no meaning of its own. `01000001` can be the number 65, the letter `A`, part of a colour, or part of a sound. What the bits mean depends on the agreement (the **encoding**) that the program uses. The next topics are about those agreements.",
        nl: "Een bit heeft zelf geen betekenis. `01000001` kan het getal 65 zijn, de letter `A`, een deel van een kleur of een stukje geluid. Wat de bits betekenen hangt af van de afspraak (de **codering**) die het programma gebruikt. De volgende onderwerpen gaan over die afspraken.",
      },
    },
    { h: { en: "How many values fit in n bits?", nl: "Hoeveel waarden passen er in n bits?" } },
    {
      p: {
        en: "One bit has 2 possibilities: 0 or 1. Two bits have 4: 00, 01, 10, 11. Every extra bit doubles the number of possibilities, because each old combination can now end in a 0 or a 1. With **n bits** you have **2^n** combinations. If they stand for the numbers 0, 1, 2, …, the largest number is **2^n − 1**: all bits 1.",
        nl: "Eén bit heeft 2 mogelijkheden: 0 of 1. Twee bits hebben er 4: 00, 01, 10, 11. Elk extra bit verdubbelt het aantal mogelijkheden, want elke oude combinatie kan nu eindigen op een 0 of een 1. Met **n bits** heb je **2^n** combinaties. Als die de getallen 0, 1, 2, … voorstellen, is het grootste getal **2^n − 1**: alle bits 1.",
      },
    },
    {
      steps: () => NB.num.toDecimal("11111111", 2),
      title: { en: "The largest number in 8 bits: 2^8 − 1 = 255", nl: "Het grootste getal in 8 bits: 2^8 − 1 = 255" },
    },
    {
      table: {
        head: [{ en: "Bits", nl: "Bits" }, { en: "Combinations", nl: "Combinaties" }, { en: "Largest number", nl: "Grootste getal" }, { en: "Used for", nl: "Gebruikt voor" }],
        rows: [
          ["1", "2", "1", { en: "yes/no, on/off", nl: "ja/nee, aan/uit" }],
          ["4", "16", "15", { en: "one hex digit (a *nibble*)", nl: "één hexcijfer (een *nibble*)" }],
          ["8", "256", "255", { en: "one byte: a colour channel, an ASCII character", nl: "één byte: een kleurkanaal, een ASCII-teken" }],
          ["16", "65 536", "65 535", { en: "port numbers, sound samples on a CD [@rfc9293]", nl: "poortnummers, geluidssamples op een cd [@rfc9293]" }],
          ["32", "4 294 967 296", "4 294 967 295", { en: "IPv4 addresses, colours with transparency [@rfc791]", nl: "IPv4-adressen, kleuren met transparantie [@rfc791]" }],
          ["64", "18 446 744 073 709 551 616", { en: "≈ 1.8 × 10^19", nl: "≈ 1,8 × 10^19" }, { en: "whole numbers in most programs today", nl: "gehele getallen in de meeste programma's nu" }],
        ],
      },
    },
    {
      widget: "bits",
      title: { en: "Click the bits", nl: "Klik op de bits" },
      options: { width: 8, value: 0 },
      tryThis: [
        { en: "Make 255. Then press +1. What happens, and why?", nl: "Maak 255. Druk dan op +1. Wat gebeurt er, en waarom?" },
        { en: "Make 1, then shift left a few times. What happens to the number each time?", nl: "Maak 1 en schuif een paar keer naar links. Wat gebeurt er elke keer met het getal?" },
        { en: "Turn on only the bits with weights 64, 32 and 1. Which number is that? (Remember this number for the ASCII topic.)", nl: "Zet alleen de bits met gewicht 64, 32 en 1 aan. Welk getal is dat? (Onthoud dit getal voor het onderwerp ASCII.)" },
        { en: "Switch to 4 bits. How many hex digits do you see?", nl: "Schakel naar 4 bits. Hoeveel hexcijfers zie je?" },
      ],
    },
    {
      note: {
        en: "Each bit is worth twice the bit to its right. Shifting all bits one place to the left therefore doubles the number; shifting to the right halves it (the last bit falls off, so you round down). Processors use this as a very fast way to multiply and divide by 2.",
        nl: "Elk bit is twee keer zoveel waard als het bit rechts ervan. Alle bits één plaats naar links schuiven verdubbelt dus het getal; naar rechts schuiven halveert het (het laatste bit valt eraf, dus je rondt naar beneden af). Processors gebruiken dit als een heel snelle manier om met 2 te vermenigvuldigen en te delen.",
      },
      kind: "think",
      title: { en: "Shifting", nl: "Schuiven" },
    },
    {
      note: {
        en: "What happens when a number no longer fits? In 8 bits, 255 + 1 needs a ninth bit. That bit has nowhere to go, so it is lost and the result is 0. This is called **overflow**. In 1996 the first Ariane 5 rocket was lost less than a minute after launch: its software put a 64-bit number into a 16-bit whole number, the value did not fit, and the guidance system stopped [@lions1996].",
        nl: "Wat gebeurt er als een getal niet meer past? In 8 bits heeft 255 + 1 een negende bit nodig. Dat bit kan nergens heen, dus het verdwijnt en de uitkomst is 0. Dit heet **overflow** (overloop). In 1996 ging de eerste Ariane 5-raket binnen een minuut na de lancering verloren: de software zette een 64-bitsgetal om naar een geheel getal van 16 bits, de waarde paste niet, en het geleidingssysteem van de raket viel uit [@lions1996].",
      },
      kind: "careful",
    },
    { h: { en: "Bytes, kilobytes and kibibytes", nl: "Bytes, kilobytes en kibibytes" } },
    {
      p: {
        en: "Computers almost always handle bits in groups of 8: a **byte**. A byte can hold 256 different values (0 to 255). Half a byte, 4 bits, is sometimes called a **nibble**. For large amounts we use prefixes, and here there are two systems. The decimal one counts in thousands, like kilometres. The binary one counts in steps of 2^10 = 1024, the power of 2 closest to 1000: computer memory is built in powers of 2, because n address bits can point to exactly 2^n places [@nistbinary].",
        nl: "Computers verwerken bits bijna altijd in groepjes van 8: een **byte**. Een byte kan 256 verschillende waarden bevatten (0 tot en met 255). Een halve byte, 4 bits, heet soms een **nibble**. Voor grote hoeveelheden gebruiken we voorvoegsels, en daarvan zijn er twee systemen. Het decimale systeem telt in duizendtallen, net als bij kilometers. Het binaire systeem telt in stappen van 2^10 = 1024, de macht van 2 die het dichtst bij 1000 ligt: computergeheugen wordt in machten van 2 gebouwd, omdat n adresbits precies 2^n plaatsen kunnen aanwijzen [@nistbinary].",
      },
    },
    {
      table: {
        head: [{ en: "Decimal (SI)", nl: "Decimaal (SI)" }, { en: "Bytes", nl: "Bytes" }, { en: "Binary (IEC)", nl: "Binair (IEC)" }, { en: "Bytes", nl: "Bytes" }],
        rows: [
          ["1 kB (kilobyte)", "1000 = 10^3", "1 KiB (kibibyte)", "1024 = 2^10"],
          ["1 MB (megabyte)", "1 000 000 = 10^6", "1 MiB (mebibyte)", "1 048 576 = 2^20"],
          ["1 GB (gigabyte)", "10^9", "1 GiB (gibibyte)", { en: "2^30 ≈ 1.074 × 10^9", nl: "2^30 ≈ 1,074 × 10^9" }],
          ["1 TB (terabyte)", "10^12", "1 TiB (tebibyte)", { en: "2^40 ≈ 1.100 × 10^12", nl: "2^40 ≈ 1,100 × 10^12" }],
        ],
      },
    },
    {
      note: {
        en: "A shop sells a disk of 1 TB = 1 000 000 000 000 bytes. Windows divides by 2^30 but still writes \"GB\", so it shows that disk as 931 \"GB\" (really 931 GiB) [@nistbinary]. No space is missing: the two numbers just use different units. Also watch the small b: internet speeds are in **bits** per second, so 100 Mbit/s is at most 12.5 MB per second.",
        nl: "Een winkel verkoopt een schijf van 1 TB = 1 000 000 000 000 bytes. Windows deelt door 2^30 maar schrijft toch \"GB\", en laat die schijf daarom zien als 931 \"GB\" (eigenlijk 931 GiB) [@nistbinary]. Er is geen ruimte kwijt: de twee getallen gebruiken alleen andere eenheden. Let ook op de kleine b: internetsnelheden zijn in **bits** per seconde, dus 100 Mbit/s is hoogstens 12,5 MB per seconde.",
      },
      kind: "careful",
    },
    { exercises: { types: ["bits"], options: { bits: { kinds: ["values", "max", "bytes", "kib", "hexDigits"] } }, count: 4, level: 1 }, title: { en: "Bits and bytes", nl: "Bits en bytes" } },
    { exercises: { types: ["bits"], options: { bits: { kinds: ["values", "max", "bytes", "kib", "hexDigits"] } }, count: 4, level: 3 }, title: { en: "Bigger numbers", nl: "Grotere getallen" } },
  ],
});
