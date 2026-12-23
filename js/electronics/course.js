/*
 * course.js: the config of "Electronics in depth" for the shared course engine (js/course/).
 * Loaded before js/course/core.js. The texts that differ per course, in English
 * (text) and Dutch (textNl).
 */
window.Course = window.Course || {};

Course.config = {
  id: "electronics",
  title: "Electronics in depth",
  titleNl: "Elektronica verdiept",
  highlight: (text, lang) => EL.highlight(text, lang), // js/electronics/highlight.js
  text: {
    tool: "tools/electronics-record.js",
    printed: "The serial monitor shows",
    compiled: "The compiler says",
    where: "On your bench",
    exercises: "Bench exercises",
    noteNotebook: "On the bench",
    homeLead: "Build your own circuits with Arduino, ESP32, Raspberry Pi Pico and friends, and understand why they work: the laws of electricity, components, microcontrollers, embedded design, and the habits that keep hardware alive.",
    homeIntro: [
      "You don't need to know anything about electronics to start. Simple programming (variables, `if`, loops, functions) helps from lesson 8 on; the sketches are in C++, the language of the Arduino IDE. Everything here runs on **low voltage**: USB power and batteries. Read [Safety, tools and the workbench](#/lesson/safety) before you build anything.",
      "No parts yet? Try the circuits first in a free simulator: [Wokwi](https://wokwi.com/) runs Arduino, ESP32 and Pico sketches in the browser, and [Falstad](https://www.falstad.com/circuit/) shows voltages and currents moving through a circuit.",
    ],
    stepRead: "Short explanations with schematics, sketches, and labs where you turn the knobs yourself.",
    stepPredict: "Say what a sketch prints before you see it: wrong guesses show what to fix in your head.",
    stepWrite: "Calculations and circuits for your own workbench, with hints and a model solution.",
    moreProjects: "[Projects](#/projects): things to build that combine the lessons.",
    extraIntro: "Small things to work out or build, picked from the lessons that need the most practice (or the next new ones). There is no model answer: measure to find out if you are right.",
    projectsLead: "Things to build that combine several lessons. Each one is split into steps that you can test one by one. All of them run on USB power or batteries.",
  },
  textNl: {
    printed: "De seriële monitor toont",
    compiled: "De compiler zegt",
    where: "Op je werkplek",
    exercises: "Praktijkopgaven",
    noteNotebook: "Op je werkplek",
    homeLead: "Bouw je eigen schakelingen met Arduino, ESP32, Raspberry Pi Pico en andere borden, en begrijp waarom ze werken: de wetten van elektriciteit, onderdelen, microcontrollers, embedded ontwerpen, en de gewoontes die je hardware heel houden.",
    homeIntro: [
      "Je hoeft niets van elektronica te weten om te beginnen. Eenvoudig programmeren (variabelen, `if`, lussen, functies) helpt vanaf les 8; de sketches zijn in C++, de taal van de Arduino IDE. De code en de uitvoer zijn in het Engels, zoals in bijna alle voorbeelden die je zult tegenkomen; de uitleg is in het Nederlands. Alles hier werkt op **lage spanning**: USB en batterijen. Lees [Veiligheid, gereedschap en de werkplek](#/lesson/safety) voordat je iets bouwt.",
      "Nog geen onderdelen? Probeer de schakelingen eerst in een gratis simulator: [Wokwi](https://wokwi.com/) draait sketches voor Arduino, ESP32 en Pico in de browser, en [Falstad](https://www.falstad.com/circuit/) laat zien hoe spanning en stroom door een schakeling lopen.",
    ],
    stepRead: "Korte uitleg met schema's, sketches, en labs waarin je zelf aan de knoppen draait.",
    stepPredict: "Zeg wat een sketch print voordat je het ziet: foute gokken laten zien wat je in je hoofd moet bijstellen.",
    stepWrite: "Berekeningen en schakelingen voor je eigen werkplek, met hints en een uitwerking.",
    moreProjects: "[Projecten](#/projects): dingen om te bouwen die de lessen combineren.",
    extraIntro: "Kleine dingen om uit te rekenen of te bouwen, gekozen uit de lessen die de meeste oefening nodig hebben (of de volgende nieuwe). Er is geen uitwerking: meet zelf of je gelijk hebt.",
    projectsLead: "Dingen om te bouwen die meerdere lessen combineren. Elk is opgedeeld in stappen die je één voor één kunt testen. Ze werken allemaal op USB of batterijen.",
  },
};
