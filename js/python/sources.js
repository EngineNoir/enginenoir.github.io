/* python/sources.js: the sources cited in "Learn Python" (see js/shared/cite.js for the format). */
Cite.add({
  pytut: { authors: "Python Software Foundation", year: 2025, title: "The Python tutorial", venue: "Python 3 documentation", url: "https://docs.python.org/3/tutorial/index.html", kind: "docs" },
  pyintro: { authors: "Python Software Foundation", year: 2025, title: "An informal introduction to Python", venue: "The Python tutorial, chapter 3 (numbers, /, //, %, strings, print)", url: "https://docs.python.org/3/tutorial/introduction.html", kind: "docs" },
  pycontrol: { authors: "Python Software Foundation", year: 2025, title: "More control flow tools", venue: "The Python tutorial, chapter 4 (if, elif, for, range, functions)", url: "https://docs.python.org/3/tutorial/controlflow.html", kind: "docs" },
  pydatastructs: { authors: "Python Software Foundation", year: 2025, title: "Data structures", venue: "The Python tutorial, chapter 5 (list methods, comprehensions, dictionaries)", url: "https://docs.python.org/3/tutorial/datastructures.html", kind: "docs" },
  pymodules: { authors: "Python Software Foundation", year: 2025, title: "Modules", venue: "The Python tutorial, chapter 6 (import)", url: "https://docs.python.org/3/tutorial/modules.html", kind: "docs" },
  pyio: { authors: "Python Software Foundation", year: 2025, title: "Input and output", venue: "The Python tutorial, chapter 7 (reading and writing files, with)", url: "https://docs.python.org/3/tutorial/inputoutput.html", kind: "docs" },
  pyerrors: { authors: "Python Software Foundation", year: 2025, title: "Errors and exceptions", venue: "The Python tutorial, chapter 8 (try, except, else, finally)", url: "https://docs.python.org/3/tutorial/errors.html", kind: "docs" },
  pyclasses: { authors: "Python Software Foundation", year: 2025, title: "Classes", venue: "The Python tutorial, chapter 9 (methods and self)", url: "https://docs.python.org/3/tutorial/classes.html", kind: "docs" },
  pyvenv: { authors: "Python Software Foundation", year: 2025, title: "Virtual environments and packages", venue: "The Python tutorial, chapter 12 (venv and pip)", url: "https://docs.python.org/3/tutorial/venv.html", kind: "docs" },
  pyfloat: { authors: "Python Software Foundation", year: 2025, title: "Floating-point arithmetic: issues and limitations", venue: "The Python tutorial, chapter 15 (why 0.1 + 0.2 is not 0.3)", url: "https://docs.python.org/3/tutorial/floatingpoint.html", kind: "docs" },
  goldberg1991: { authors: "Goldberg, D.", year: 1991, title: "What every computer scientist should know about floating-point arithmetic", venue: "ACM Computing Surveys, 23(1), 5–48", url: "https://doi.org/10.1145/103162.103163", kind: "paper" },
  pylex: { authors: "Python Software Foundation", year: 2025, title: "Lexical analysis", venue: "The Python language reference (indentation, case-sensitive names, 0x literals)", url: "https://docs.python.org/3/reference/lexical_analysis.html", kind: "docs" },
  pydatamodel: { authors: "Python Software Foundation", year: 2025, title: "Data model", venue: "The Python language reference (every object has a type; names refer to objects)", url: "https://docs.python.org/3/reference/datamodel.html", kind: "docs" },
  pyexpr: { authors: "Python Software Foundation", year: 2025, title: "Expressions", venue: "The Python language reference (operators, comparisons, and/or/not)", url: "https://docs.python.org/3/reference/expressions.html", kind: "docs" },
  pyassign: { authors: "Python Software Foundation", year: 2025, title: "Simple statements: assignment", venue: "The Python language reference (the right side is evaluated first)", url: "https://docs.python.org/3/reference/simple_stmts.html#assignment-statements", kind: "docs" },
  pycompound: { authors: "Python Software Foundation", year: 2025, title: "Compound statements", venue: "The Python language reference (if/elif/else, while, try, with)", url: "https://docs.python.org/3/reference/compound_stmts.html", kind: "docs" },
  pystdtypes: { authors: "Python Software Foundation", year: 2025, title: "Built-in types", venue: "The Python standard library (numbers, str methods, dict keeps insertion order)", url: "https://docs.python.org/3/library/stdtypes.html", kind: "docs" },
  pyfunctions: { authors: "Python Software Foundation", year: 2025, title: "Built-in functions", venue: "The Python standard library (print, input, int, float, open)", url: "https://docs.python.org/3/library/functions.html", kind: "docs" },
  pystdlib: { authors: "Python Software Foundation", year: 2025, title: "The Python standard library", venue: "Python 3 documentation (random, math, time, ...)", url: "https://docs.python.org/3/library/index.html", kind: "docs" },
  pep8: { authors: "van Rossum, G., Warsaw, B. & Coghlan, A.", year: 2001, title: "PEP 8: Style guide for Python code", venue: "Python Enhancement Proposals (4 spaces per indentation level, naming)", url: "https://peps.python.org/pep-0008/", kind: "standard" },
  rustbook_types: { authors: "Klabnik, S., Nichols, C. & the Rust community", year: 2025, title: "Data types", venue: "The Rust programming language, chapter 3.2 (Rust is statically typed)", url: "https://doc.rust-lang.org/book/ch03-02-data-types.html", kind: "book" },
  jupyter: { authors: "Project Jupyter", year: 2025, title: "Jupyter Notebook documentation", venue: "running cells, interrupting the kernel", url: "https://jupyter-notebook.readthedocs.io/en/stable/", kind: "docs" },
});

// "[@id]" in any text of this course becomes a numbered citation
PY.rich = Cite.wrap(PY.rich, PY.L);
