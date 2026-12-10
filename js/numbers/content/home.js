/*
 * content/home.js: the start page of "Number systems" (#/).
 * Topics are in the other files of this folder; see app.js for the block types.
 */
window.NB = window.NB || {};

NB.home = {
  kicker: { en: "Course · Interactive", nl: "Cursus · Interactief" },
  intro: {
    en: "A computer only stores 0s and 1s. In these topics you learn how those bits become numbers, negative numbers, colours and text, and how to switch between **binary**, **hexadecimal** and any other base from 2 to 36. Every topic has theory, worked examples that show each step, and exercises that are checked straight away.",
    nl: "Een computer slaat alleen nullen en enen op. In deze onderwerpen leer je hoe die bits getallen, negatieve getallen, kleuren en tekst worden, en hoe je wisselt tussen **binair**, **hexadecimaal** en elk ander grondtal van 2 tot en met 36. Elk onderwerp heeft theorie, uitgewerkte voorbeelden met elke stap, en oefeningen die meteen worden nagekeken.",
  },
  blocks: [
    { h: { en: "How to use this course", nl: "Zo gebruik je deze cursus" } },
    {
      list: [
        { en: "Follow the topics in order: each one builds on the one before.", nl: "Volg de onderwerpen op volgorde: elk onderwerp bouwt voort op het vorige." },
        { en: "Play with the **Try it** boxes. Change the numbers and watch what happens.", nl: "Speel met de vakken **Probeer het**. Verander de getallen en kijk wat er gebeurt." },
        { en: "Do the **Practice** exercises after each part. Stuck? Open the hint, or show the answer with all the steps.", nl: "Maak de **Oefenen**-opdrachten na elk deel. Kom je er niet uit? Open de hint, of toon het antwoord met alle stappen." },
        { en: "Want more? The [practice generator](#/practice) makes as many exercises as you like, in any base, and you can print them as a worksheet with answers.", nl: "Wil je meer? De [oefengenerator](#/practice) maakt zoveel oefeningen als je wilt, in elk grondtal, en je kunt ze afdrukken als werkblad met antwoorden." },
        { en: "To check your own work, use the [converter and calculator](#/tools): it shows every step.", nl: "Om je eigen werk na te kijken gebruik je [omrekenen en rekenen](#/tools): daar zie je elke stap." },
      ],
    },
    {
      note: {
        en: "Every exercise set has a code. The same code with the same settings always gives the same exercises. Make a set on the practice page and share the link: everyone gets the same exercises. Choose a new code next year, and last year's answers are of no use.",
        nl: "Elke oefenreeks heeft een code. Dezelfde code met dezelfde instellingen geeft altijd dezelfde oefeningen. Maak een reeks op de oefenpagina en deel de link: iedereen krijgt dezelfde oefeningen. Kies volgend jaar een nieuwe code, dan heeft niemand iets aan de antwoorden van vorig jaar.",
      },
      kind: "example",
      title: { en: "For teachers", nl: "Voor docenten" },
    },
    { h: { en: "Notation", nl: "Notatie" } },
    {
      p: {
        en: "The same digits can mean different numbers in different bases, so we write the base small, at the bottom right of the number: 101_2 is five, 101_10 is one hundred and one, 101_16 is two hundred and fifty-seven. A number without a base is decimal.",
        nl: "Dezelfde cijfers kunnen in verschillende grondtallen verschillende getallen zijn. Daarom schrijven we het grondtal klein rechtsonder het getal: 101_2 is vijf, 101_10 is honderdeen, 101_16 is tweehonderdzevenenvijftig. Een getal zonder grondtal is decimaal.",
      },
    },
  ],
};
