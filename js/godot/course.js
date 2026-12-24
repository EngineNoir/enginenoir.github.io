/*
 * course.js: the config of "Godot in depth" for the shared course engine (js/course/).
 * Loaded before js/course/core.js. The texts that differ per course, in English (text) and Dutch (textNl).
 */
window.Course = window.Course || {};

Course.config = {
  id: "godot",
  title: "Godot in depth",
  titleNl: "Godot verdiept",
  highlight: (text, lang) => GD.highlight(text, lang), // js/godot/highlight.js
  text: {
    tool: "tools/godot-record.js",
    printed: "The Output panel shows",
    compiled: "Godot says",
    where: "In your project",
    exercises: "Exercises in Godot",
    noteNotebook: "In the editor",
    homeLead: "Make games with Godot 4 and understand why they work: how a game is built from nodes and scenes, how things move the same on every computer, and how you turn a level into a finished game.",
    homeIntro: [
      "There are nineteen lessons. In the first fifteen you go from an empty project to a small platformer: a level with coins, enemies and sound, then menus, more levels and saving. The last four are about 3D, shaders, speed, and publishing your game.",
      "You need [Godot 4.8](https://godotengine.org/download/) (free, the standard version, not .NET) and some programming basics: variables, `if`, loops and functions. The scripts are in GDScript, Godot's own language, which looks a lot like Python. Every script here was tested in Godot 4.8.",
    ],
    stepRead: "Short explanations with scripts, and labs where you turn the knobs yourself.",
    stepPredict: "Say what a script prints before you see it: wrong guesses show what to fix in your head.",
    stepWrite: "Things to add to your own project, with hints and a tested solution.",
    moreProjects: "[Projects](#/projects): games of your own, from an evening to a few weeks.",
    extraIntro: "Small things to add to your game, picked from the lessons that need the most practice (or the next new ones). There is no model answer: play it to find out if it works.",
    projectsLead: "Games to make yourself, each with a few steps. Test after every step, not at the end. And finish one before you start the next.",
  },
  textNl: {
    printed: "Het paneel Output toont",
    compiled: "Godot zegt",
    where: "In je project",
    exercises: "Opgaven in Godot",
    noteNotebook: "In de editor",
    homeLead: "Maak games met Godot 4 en begrijp waarom ze werken: hoe een game is opgebouwd uit nodes en scenes, hoe dingen op elke computer hetzelfde bewegen, en hoe je van een level een afgemaakte game maakt.",
    homeIntro: [
      "Er zijn negentien lessen. In de eerste vijftien ga je van een leeg project naar een kleine platformgame: een level met munten, vijanden en geluid, en daarna menu's, meer levels en opslaan. De laatste vier gaan over 3D, shaders, snelheid, en het publiceren van je game.",
      "Je hebt [Godot 4.8](https://godotengine.org/download/) nodig (gratis, de standaardversie, niet .NET) en de basis van programmeren: variabelen, `if`, lussen en functies. De scripts zijn in GDScript, de eigen taal van Godot, die veel op Python lijkt. Elk script hier is getest in Godot 4.8. De code en de namen van menu's en panelen zijn in het Engels, zodat je ze in de editor en in de documentatie terugvindt; zet de taal van de editor dus ook op Engels.",
    ],
    stepRead: "Korte uitleg met scripts, en labs waarin je zelf aan de knoppen draait.",
    stepPredict: "Zeg wat een script print voordat je het ziet: foute gokken laten zien wat je in je hoofd moet bijstellen.",
    stepWrite: "Dingen om aan je eigen project toe te voegen, met hints en een geteste uitwerking.",
    moreProjects: "[Projecten](#/projects): eigen games, van één avond tot een paar weken werk.",
    extraIntro: "Kleine dingen om aan je game toe te voegen, gekozen uit de lessen die de meeste oefening nodig hebben (of de volgende nieuwe). Er is geen uitwerking: speel het om te zien of het werkt.",
    projectsLead: "Games om zelf te maken, elk met een paar stappen. Test na elke stap, niet pas aan het eind. En maak er een af voordat je aan de volgende begint.",
  },
};
