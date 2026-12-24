/*
 * course.js: the config of "Godot in depth" for the shared course engine (js/course/).
 * Loaded before js/course/core.js. English only.
 */
window.Course = window.Course || {};

Course.config = {
  id: "godot",
  title: "Godot in depth",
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
};
