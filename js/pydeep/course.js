/*
 * course.js: the config of "Python in depth" for the shared course engine (js/course/).
 * Loaded before js/course/core.js. Only the words that differ between courses are here.
 */
window.Course = window.Course || {};

Course.config = {
  id: "pydeep",
  title: "Python in depth",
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
};
