/*
 * course.js: the config of "Encryption" for the shared course engine (js/course/).
 * Loaded before js/course/core.js. The texts that differ per course, in English (text) and Dutch (textNl).
 * This course shows no programs to run, so it has no recordings: `label` and `steps` replace the
 * texts of the start page that are about code.
 */
window.Course = window.Course || {};

Course.config = {
  id: "encryption",
  title: "Encryption",
  titleNl: "Versleuteling",
  text: {
    label: "Course",
    tool: "tools/encryption-check.js",
    where: "Do it yourself",
    exercises: "Exercises",
    noteNotebook: "Do it yourself",
    homeLead: "How do you keep a message secret, and how do you break a secret? From Caesar's shifted alphabet to the keys and hashes behind every login.",
    homeIntro: [
      "There are seven lessons, and each one has a cipher or machine that you can work with on the page. You see every step: which row of the table is used, which bit flips, how the current runs through an Enigma.",
      "You don't need to know anything about cryptography. The old ciphers here are broken and the modern ones use tiny numbers, so use this page to learn, **not to protect real secrets**. What you type stays in your browser.",
    ],
    steps: [
      ["Read", "Short explanations, with sources."],
      ["Try", "Change the message or the key and watch every step of the calculation."],
      ["Check", "A quiz that explains why an answer is right or wrong."],
      ["Do", "An exercise on paper or in Python, with hints and a model solution."],
      ["Review", "The feedback page shows what is going well and what to practise."],
    ],
    moreProjects: "[Projects](#/projects): write your own cipher tools in Python.",
    extraIntro: "Small things to try, picked from the lessons that need the most practice (or the next new ones).",
    projectsLead: "Programs to write yourself, each in a few steps that you can test one by one. Break your own ciphers and your friends' ciphers, never someone else's accounts or messages.",
  },
  textNl: {
    label: "Cursus",
    where: "Doe het zelf",
    exercises: "Opgaven",
    noteNotebook: "Doe het zelf",
    homeLead: "Hoe houd je een bericht geheim, en hoe kraak je een geheim? Van het verschoven alfabet van Caesar tot de sleutels en hashes achter elke login.",
    homeIntro: [
      "Er zijn zeven lessen, en bij elke les hoort een geheimschrift of machine waarmee je op de pagina kunt werken. Je ziet elke stap: welke rij van de tabel wordt gebruikt, welke bit omdraait, hoe de stroom door een Enigma loopt.",
      "Je hoeft niets van cryptografie te weten. De oude geheimschriften hier zijn gekraakt en de moderne gebruiken piepkleine getallen, dus gebruik deze pagina om te leren, **niet om echte geheimen te beschermen**. Wat je typt blijft in je browser.",
    ],
    steps: [
      ["Lees", "Korte uitleg, met bronnen."],
      ["Probeer", "Verander het bericht of de sleutel en bekijk elke stap van de berekening."],
      ["Controleer", "Een quiz die uitlegt waarom een antwoord goed of fout is."],
      ["Doe", "Een opgave op papier of in Python, met hints en een uitwerking."],
      ["Herhaal", "De feedbackpagina laat zien wat goed gaat en wat je moet oefenen."],
    ],
    moreProjects: "[Projecten](#/projects): schrijf je eigen tools voor geheimschrift in Python.",
    extraIntro: "Kleine dingen om te proberen, gekozen uit de lessen die de meeste oefening nodig hebben (of de volgende nieuwe).",
    projectsLead: "Programma's om zelf te schrijven, elk in een paar stappen die je één voor één kunt testen. Kraak je eigen geheimschrift en dat van je vrienden, nooit de accounts of berichten van iemand anders.",
  },
};
