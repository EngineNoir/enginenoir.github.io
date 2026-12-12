/*
 * course.js: the config of "Python in depth" for the shared course engine (js/course/).
 * Loaded before js/course/core.js. Only the words that differ between courses are here, in English
 * (text) and Dutch (textNl).
 */
window.Course = window.Course || {};

Course.config = {
  id: "pydeep",
  title: "Python in depth",
  titleNl: "Python verdiept",
  highlight: (text) => PY.highlight(text), // js/python/highlight.js
  text: {
    tool: "tools/pydeep-record.js",
    printed: "Python printed",
    compiled: "Python says",
    where: "In your notebook",
    exercises: "Notebook exercises",
    testLabel: "Test cell",
    testCopy: "Copy the test cell",
    testHelp: "Run your code, then this cell under it. It prints `All tests passed.` when your code does what the task asks; otherwise an `AssertionError` shows which check failed.",
    noteNotebook: "In a notebook",
    homeLead: "For when you can write Python programs and want to know how the language really works: names and objects, iterators and generators, decorators, context managers, deeper classes and inheritance, bits and bytes, and concurrency.",
    homeIntro: "You should already know variables, loops, functions, lists, dictionaries, files and simple classes (the [Learn Python](../python/learn.html) course covers them). The site runs no Python: you run the code in your own notebook or editor. Every output on these pages was recorded with Python 3.13.",
    stepPredict: "Say what a program prints before you see it: wrong guesses show what to fix in your head.",
    stepWrite: "Exercises for your notebook, with a test cell, hints and a model solution.",
    extraIntro: "Small programs to write in your notebook, picked from the lessons that need the most practice (or the next new ones). There is no test cell: decide yourself what to print to show that it works.",
    projectsLead: "Bigger programs that combine several lessons. Each one is split into steps; do them in a notebook first, then move the code to `.py` files when it grows.",
  },
  textNl: {
    printed: "Python printte",
    compiled: "Python zegt",
    where: "In je notebook",
    exercises: "Notebookopgaven",
    testLabel: "Testcel",
    testCopy: "Kopieer de testcel",
    testHelp: "Voer je code uit, en dan deze cel eronder. Die print `All tests passed.` als je code doet wat de opdracht vraagt; anders laat een `AssertionError` zien welke controle misging.",
    noteNotebook: "In een notebook",
    homeLead: "Voor als je Python-programma's kunt schrijven en wilt weten hoe de taal echt werkt: namen en objecten, iterators en generators, decorators, context managers, diepere klassen en overerving, bits en bytes, en gelijktijdigheid.",
    homeIntro: "Je moet variabelen, lussen, functies, lijsten, dictionaries, bestanden en eenvoudige klassen al kennen (de cursus [Leer Python](../python/learn_nl.html) behandelt ze). De site voert geen Python uit: je draait de code in je eigen notebook of editor. Elke uitvoer op deze pagina's is opgenomen met Python 3.13. De code en de uitvoer zijn in het Engels, zoals in bijna alle Python-code die je zult lezen; de uitleg is in het Nederlands.",
    stepPredict: "Zeg wat een programma print voordat je het ziet: foute gokken laten zien wat je in je hoofd moet bijstellen.",
    stepWrite: "Opgaven voor je notebook, met een testcel, hints en een uitwerking.",
    extraIntro: "Kleine programma's om in je notebook te schrijven, gekozen uit de lessen die de meeste oefening nodig hebben (of de volgende nieuwe). Er is geen testcel: bepaal zelf wat je print om te laten zien dat het werkt.",
    projectsLead: "Grotere programma's die meerdere lessen combineren. Elk is opgedeeld in stappen; maak ze eerst in een notebook, en verplaats de code naar `.py`-bestanden als het groeit.",
  },
};
