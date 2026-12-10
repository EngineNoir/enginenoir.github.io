/*
 * notebooks.js: the guide "Your own notebook": how cells work, and how to make and run them
 * in VS Code, Google Colab and a Jupyter notebook on your own computer. Shown at #/notebooks.
 *
 * Same block format as the lessons (see lessons-basics.js), plus:
 *   { t: "tabs", tabs: [{ id, label, blocks: [...] }] }       one tab per program
 *   { t: "videos", items: [{ title, by, url, length, kind }] } links; kind: video | search | docs
 *
 * Video links: only the VS Code video is linked directly (it is the one the VS Code
 * documentation itself links to). The others are YouTube searches, so they never break.
 * To link a video you like, replace the url with https://www.youtube.com/watch?v=... and set
 * kind: "video".
 */
window.PY = window.PY || {};
PY.guides = PY.guides || {};

(function () {
  const L = (en, nl) => ({ en, nl });
  const yt = (query) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(query);

  PY.guides.notebooks = {
    id: "notebooks",
    title: L("Your own notebook: cells in Jupyter", "Je eigen notebook: cellen in Jupyter"),
    intro: L(
      "In class you work in Jupyter notebooks. This guide shows how cells work, and how to make and run your own cells in **VS Code**, **Google Colab** and **Jupyter on your own computer**. Pick the program you use in the tabs below.",
      "In de les werk je in Jupyter-notebooks. Deze gids laat zien hoe cellen werken, en hoe je je eigen cellen maakt en uitvoert in **VS Code**, **Google Colab** en **Jupyter op je eigen computer**. Kies hieronder in de tabbladen het programma dat jij gebruikt."
    ),
    goalsTitle: L("After this guide you can", "Na deze gids kun je"),
    goals: [
      L("explain the difference between a code cell and a Markdown (text) cell", "het verschil uitleggen tussen een codecel en een Markdown-cel (tekstcel)"),
      L("add, run, move and delete cells with the mouse and with shortcuts", "cellen toevoegen, uitvoeren, verplaatsen en verwijderen met de muis en met sneltoetsen"),
      L("explain why the order in which you run cells matters, and what *Restart* does", "uitleggen waarom de volgorde waarin je cellen uitvoert belangrijk is, en wat *Restart* doet"),
      L("open a notebook from this site in your own program", "een notebook van deze site openen in je eigen programma"),
    ],
    blocks: [
      /* ------------------------------------------------------------ how cells work */
      { t: "h", id: "cells", text: L("How cells work", "Hoe cellen werken") },
      {
        t: "p",
        text: L(
          "A notebook is a list of **cells**. A **code cell** holds Python; when you run it, the output appears right under it. A **Markdown cell** holds text with headings, lists and **bold** words: use it to explain what your code does.",
          "Een notebook is een lijst van **cellen**. Een **codecel** bevat Python; als je hem uitvoert, verschijnt de uitvoer er direct onder. Een **Markdown-cel** bevat tekst met kopjes, lijstjes en **vette** woorden: gebruik hem om uit te leggen wat je code doet."
        ),
      },
      {
        t: "p",
        text: L(
          "Behind the notebook runs one Python program, the **kernel**. It remembers every variable from every cell you ran. The number left of a cell, like `[3]`, says when it ran: it was the 3rd cell you ran. **The kernel follows the order in which you run the cells, not the order on the page.**",
          "Achter het notebook draait één Python-programma, de **kernel**. Die onthoudt elke variabele uit elke cel die je hebt uitgevoerd. Het getal links van een cel, zoals `[3]`, zegt wanneer hij draaide: het was de 3e cel die je uitvoerde. **De kernel volgt de volgorde waarin jij de cellen uitvoert, niet de volgorde op de pagina.**"
        ),
      },
      {
        t: "static",
        title: L("Three cells in a notebook", "Drie cellen in een notebook"),
        code: L(
          `# cell 1
name = "Ada"
score = 10

# cell 2
score = score + 5
score

# cell 3
print(f"{name} has {score} points")`,
          `# cel 1
naam = "Ada"
score = 10

# cel 2
score = score + 5
score

# cel 3
print(f"{naam} heeft {score} punten")`
        ),
      },
      {
        t: "quiz",
        title: L("What does cell 3 print?", "Wat print cel 3?"),
        questions: [
          {
            id: "nb-order-1",
            q: L("You run cell 1, cell 2 and cell 3, in that order. What does cell 3 print?", "Je voert cel 1, cel 2 en cel 3 uit, in die volgorde. Wat print cel 3?"),
            options: [
              { text: L("`Ada has 15 points`", "`Ada heeft 15 punten`"), correct: true, why: L("Cell 2 added 5 to the 10 from cell 1.", "Cel 2 telde 5 op bij de 10 uit cel 1.") },
              { text: L("`Ada has 10 points`", "`Ada heeft 10 punten`"), why: L("Cell 2 ran before cell 3 and changed `score` in the kernel.", "Cel 2 draaide vóór cel 3 en veranderde `score` in de kernel.") },
            ],
          },
          {
            id: "nb-order-2",
            q: L("Then you run cell 2 **again**, and cell 3 again. What does cell 3 print now?", "Daarna voer je cel 2 **nog een keer** uit, en cel 3 opnieuw. Wat print cel 3 nu?"),
            options: [
              { text: L("`Ada has 20 points`", "`Ada heeft 20 punten`"), correct: true, why: L("Every run of cell 2 adds 5 to the `score` the kernel remembers: 10 → 15 → 20. The page looks the same, but the kernel doesn't.", "Elke keer dat cel 2 draait telt hij 5 op bij de `score` die de kernel onthoudt: 10 → 15 → 20. De pagina ziet er hetzelfde uit, de kernel niet.") },
              { text: L("`Ada has 15 points`", "`Ada heeft 15 punten`"), why: L("The kernel doesn't start over when you run a cell again: `score` was already 15, so it becomes 20.", "De kernel begint niet opnieuw als je een cel nog eens uitvoert: `score` was al 15, dus het wordt 20."), tag: "variable-overwrite" },
            ],
          },
          {
            id: "nb-order-3",
            q: L("You **restart** the kernel and run cell 3 first. What happens?", "Je **herstart** de kernel en voert eerst cel 3 uit. Wat gebeurt er?"),
            options: [
              { text: L("`NameError: name 'name' is not defined`", "`NameError: name 'naam' is not defined`"), correct: true, why: L("After a restart the kernel knows no variables at all. Cell 1 must run first.", "Na een herstart kent de kernel helemaal geen variabelen. Cel 1 moet eerst draaien.") },
              { text: L("`Ada has 20 points`, from before the restart", "`Ada heeft 20 punten`, van vóór de herstart"), why: L("A restart empties the kernel's memory; the old values are gone.", "Een herstart maakt het geheugen van de kernel leeg; de oude waardes zijn weg.") },
            ],
          },
        ],
      },
      {
        t: "p",
        text: L(
          "**Try it yourself:** put these three cells in your own notebook and do the same experiments. Watch the `[n]` numbers next to the cells change.",
          "**Probeer het zelf:** zet deze drie cellen in je eigen notebook en doe dezelfde experimenten. Let op hoe de `[n]`-nummers naast de cellen veranderen."
        ),
      },
      {
        t: "note",
        kind: "warn",
        title: L("Before you hand in a notebook", "Voordat je een notebook inlevert"),
        text: L(
          "Choose **Restart and Run All** (each program has it, see below). If everything still works from top to bottom, your teacher will see the same result as you. If not, a cell depends on something you ran earlier, deleted or changed.",
          "Kies **Restart and Run All** (elk programma heeft het, zie hieronder). Werkt alles dan nog van boven naar beneden, dan ziet je docent hetzelfde resultaat als jij. Zo niet, dan hangt een cel af van iets dat je eerder hebt uitgevoerd, verwijderd of veranderd."
        ),
      },

      /* ------------------------------------------------------------ per program */
      { t: "h", id: "programs", text: L("Making cells in your program", "Cellen maken in jouw programma") },
      {
        t: "tabs",
        id: "programs",
        tabs: [
          /* ................................................ VS Code */
          {
            id: "vscode",
            label: "VS Code",
            blocks: [
              { t: "h3", text: L("Set up (once)", "Instellen (één keer)") },
              {
                t: "olist",
                items: [
                  L(
                    "Install **Python** from [python.org](https://www.python.org/downloads/). On Windows, tick *Add python.exe to PATH* in the installer.",
                    "Installeer **Python** via [python.org](https://www.python.org/downloads/). Vink op Windows in het installatieprogramma *Add python.exe to PATH* aan."
                  ),
                  L("Install **VS Code** from [code.visualstudio.com](https://code.visualstudio.com/).", "Installeer **VS Code** via [code.visualstudio.com](https://code.visualstudio.com/)."),
                  L(
                    "In VS Code, open *Extensions* (Ctrl+Shift+X) and install **Python** and **Jupyter**, both by Microsoft.",
                    "Open in VS Code *Extensions* (Ctrl+Shift+X) en installeer **Python** en **Jupyter**, allebei van Microsoft."
                  ),
                ],
              },
              { t: "h3", text: L("A new notebook", "Een nieuw notebook") },
              {
                t: "olist",
                items: [
                  L("*File → Open Folder…* and choose the folder for your Python work. Files your code reads must be in this folder too.", "*File → Open Folder…* en kies de map voor je Python-werk. Bestanden die je code leest moeten ook in deze map staan."),
                  L("Press Ctrl+Shift+P, type `Create: New Jupyter Notebook` and press Enter. Save it with Ctrl+S; the name ends in `.ipynb`.", "Druk op Ctrl+Shift+P, typ `Create: New Jupyter Notebook` en druk op Enter. Sla hem op met Ctrl+S; de naam eindigt op `.ipynb`."),
                  L(
                    "Click **Select Kernel** (top right) → *Python Environments* → your Python. If VS Code asks to install `ipykernel`, click *Install*.",
                    "Klik op **Select Kernel** (rechtsboven) → *Python Environments* → jouw Python. Vraagt VS Code om `ipykernel` te installeren, klik dan op *Install*."
                  ),
                ],
              },
              { t: "h3", text: L("Working with cells", "Werken met cellen") },
              {
                t: "list",
                items: [
                  L("**New cell:** hover above or below a cell and click *+ Code* or *+ Markdown*.", "**Nieuwe cel:** beweeg de muis boven of onder een cel en klik op *+ Code* of *+ Markdown*."),
                  L("**Run:** the ▶ left of the cell, or Shift+Enter (run and go to the next cell). *Run All* is in the toolbar at the top.", "**Uitvoeren:** de ▶ links van de cel, of Shift+Enter (uitvoeren en naar de volgende cel). *Run All* staat in de werkbalk bovenaan."),
                  L("**Restart:** *Restart* in the toolbar empties the kernel. Then *Run All*.", "**Herstarten:** *Restart* in de werkbalk maakt de kernel leeg. Daarna *Run All*."),
                  L("**See your variables:** *Variables* in the toolbar (or the `{}` button) shows every variable and its value.", "**Je variabelen zien:** *Variables* in de werkbalk (of de knop `{}`) laat elke variabele en zijn waarde zien."),
                  L("**Markdown:** double-click a text cell to edit it; Shift+Enter shows it neatly again.", "**Markdown:** dubbelklik op een tekstcel om hem te bewerken; Shift+Enter laat hem weer netjes zien."),
                ],
              },
              {
                t: "videos",
                items: [
                  { title: L("Getting started with Jupyter Notebooks in VS Code", "Aan de slag met Jupyter Notebooks in VS Code"), by: "Visual Studio Code", url: "https://www.youtube.com/watch?v=suAkMeWJ1yE", kind: "video", lang: L("English", "Engels") },
                  { title: L("Jupyter Notebooks in VS Code (documentation)", "Jupyter Notebooks in VS Code (documentatie)"), by: "Microsoft", url: "https://code.visualstudio.com/docs/datascience/jupyter-notebooks", kind: "docs" },
                  { title: L("More videos: Jupyter notebook VS Code tutorial", "Meer video's: Jupyter notebook VS Code (Nederlands)"), url: L(yt("jupyter notebook vs code tutorial beginners"), yt("jupyter notebook vs code uitleg")), kind: "search" },
                ],
              },
            ],
          },

          /* ................................................ Google Colab */
          {
            id: "colab",
            label: "Google Colab",
            blocks: [
              {
                t: "p",
                text: L(
                  "Colab runs notebooks in your browser on Google's computers: nothing to install. You need a Google account (a school account may have Colab switched off).",
                  "Colab draait notebooks in je browser op computers van Google: niets te installeren. Je hebt een Google-account nodig (bij een schoolaccount kan Colab uitgeschakeld zijn)."
                ),
              },
              { t: "h3", text: L("A new notebook", "Een nieuw notebook") },
              {
                t: "olist",
                items: [
                  L("Go to [colab.research.google.com](https://colab.research.google.com/) and sign in.", "Ga naar [colab.research.google.com](https://colab.research.google.com/) en log in."),
                  L("*File → New notebook*. It's saved in your Google Drive, in the folder *Colab Notebooks*. Click the name at the top to rename it.", "*Bestand → Nieuw notebook* (*File → New notebook*). Hij wordt opgeslagen in je Google Drive, in de map *Colab Notebooks*. Klik bovenaan op de naam om hem te hernoemen."),
                ],
              },
              { t: "h3", text: L("Working with cells", "Werken met cellen") },
              {
                t: "list",
                items: [
                  L("**New cell:** *+ Code* or *+ Text* at the top, or hover between two cells.", "**Nieuwe cel:** *+ Code* of *+ Tekst* bovenaan, of beweeg de muis tussen twee cellen."),
                  L("**Run:** the ▶ left of the cell, or Shift+Enter. *Runtime → Run all* runs every cell.", "**Uitvoeren:** de ▶ links van de cel, of Shift+Enter. *Runtime → Alles uitvoeren* voert elke cel uit."),
                  L("**Restart:** *Runtime → Restart session*. After a while without using it, Colab disconnects by itself: your variables are gone, so run all cells again.", "**Herstarten:** *Runtime → Sessie opnieuw starten*. Na een tijdje niets doen verbreekt Colab zelf de verbinding: je variabelen zijn dan weg, dus voer alle cellen opnieuw uit."),
                  L("**Shortcuts** start with Ctrl+M: Ctrl+M B adds a cell below, Ctrl+M M makes it text, Ctrl+M Y makes it code, Ctrl+M D deletes it.", "**Sneltoetsen** beginnen met Ctrl+M: Ctrl+M B voegt een cel toe eronder, Ctrl+M M maakt er tekst van, Ctrl+M Y maakt er code van, Ctrl+M D verwijdert hem."),
                ],
              },
              {
                t: "note",
                kind: "warn",
                title: L("Files in Colab", "Bestanden in Colab"),
                text: L(
                  "A file you upload (folder icon on the left, then the upload button) only stays until the session ends. Keep your own copy, and upload it again next time.",
                  "Een bestand dat je uploadt (mapje links, dan de uploadknop) blijft alleen bewaard tot de sessie stopt. Bewaar zelf een kopie, en upload hem de volgende keer opnieuw."
                ),
              },
              {
                t: "videos",
                items: [
                  { title: L("Welcome to Colab (an interactive notebook)", "Welkom bij Colab (een interactief notebook)"), by: "Google", url: "https://colab.research.google.com/notebooks/intro.ipynb", kind: "docs" },
                  { title: L("Videos: Google Colab tutorial for beginners", "Video's: Google Colab uitleg voor beginners"), url: L(yt("google colab tutorial for beginners"), yt("google colab uitleg beginners")), kind: "search" },
                ],
              },
            ],
          },

          /* ................................................ local Jupyter */
          {
            id: "jupyter",
            label: L("Jupyter on your computer", "Jupyter op je computer"),
            blocks: [
              { t: "h3", text: L("Set up (once)", "Instellen (één keer)") },
              {
                t: "olist",
                items: [
                  L("Install **Python** from [python.org](https://www.python.org/downloads/) (on Windows: tick *Add python.exe to PATH*).", "Installeer **Python** via [python.org](https://www.python.org/downloads/) (op Windows: vink *Add python.exe to PATH* aan)."),
                  L("Open a terminal (Windows: *Command Prompt* or *PowerShell*; Mac: *Terminal*) and type `pip install notebook`. On Windows, `py -m pip install notebook` also works.", "Open een terminal (Windows: *Opdrachtprompt* of *PowerShell*; Mac: *Terminal*) en typ `pip install notebook`. Op Windows werkt ook `py -m pip install notebook`."),
                ],
              },
              { t: "h3", text: L("Start Jupyter", "Jupyter starten") },
              {
                t: "olist",
                items: [
                  L("In the terminal, go to your Python folder with `cd`, for example `cd Documents\\python`.", "Ga in de terminal naar je Python-map met `cd`, bijvoorbeeld `cd Documents\\python`."),
                  L("Type `jupyter notebook`. Your browser opens Jupyter (at `localhost:8888`). **Keep the terminal open**: it *is* Jupyter. Stop with Ctrl+C in the terminal.", "Typ `jupyter notebook`. Je browser opent Jupyter (op `localhost:8888`). **Laat de terminal open**: dát is Jupyter. Stop met Ctrl+C in de terminal."),
                  L("*File → New → Notebook*, and choose the *Python 3* kernel.", "*File → New → Notebook*, en kies de kernel *Python 3*."),
                ],
              },
              { t: "h3", text: L("Two modes", "Twee modi") },
              {
                t: "list",
                items: [
                  L("**Edit mode:** you type in a cell. Click in a cell or press Enter.", "**Bewerkmodus:** je typt in een cel. Klik in een cel of druk op Enter."),
                  L("**Command mode:** you work *on* cells. Press Esc. Now single letters are shortcuts: A (new cell above), B (below), M (Markdown), Y (code), D D (delete), Z (undo delete).", "**Opdrachtmodus:** je werkt *met* cellen. Druk op Esc. Nu zijn losse letters sneltoetsen: A (nieuwe cel erboven), B (eronder), M (Markdown), Y (code), D D (verwijderen), Z (verwijderen ongedaan maken)."),
                  L("**Restart:** *Kernel → Restart Kernel and Run All Cells…*", "**Herstarten:** *Kernel → Restart Kernel and Run All Cells…*"),
                ],
              },
              {
                t: "videos",
                items: [
                  { title: L("Video: Jupyter Notebook tutorial (Corey Schafer)", "Video: Jupyter Notebook tutorial (Corey Schafer)"), url: yt("Corey Schafer Jupyter Notebook Tutorial Introduction Setup and Walkthrough"), kind: "search", lang: L("English", "Engels") },
                  { title: L("Jupyter documentation", "Documentatie van Jupyter"), by: "Project Jupyter", url: "https://docs.jupyter.org/en/latest/start/index.html", kind: "docs" },
                  { title: L("More videos: Jupyter notebook for beginners", "Meer video's: Jupyter notebook uitleg"), url: L(yt("jupyter notebook tutorial for beginners"), yt("jupyter notebook uitleg nederlands")), kind: "search" },
                ],
              },
            ],
          },
        ],
      },

      /* ------------------------------------------------------------ shortcuts */
      { t: "h", id: "shortcuts", text: L("Shortcuts side by side", "Sneltoetsen naast elkaar") },
      {
        t: "p",
        text: L(
          "In VS Code and Jupyter, press **Esc** first (command mode) for the one-letter shortcuts. On a Mac, use Cmd instead of Ctrl.",
          "In VS Code en Jupyter druk je eerst op **Esc** (opdrachtmodus) voor de sneltoetsen van één letter. Op een Mac gebruik je Cmd in plaats van Ctrl."
        ),
      },
      {
        t: "table",
        head: [L("Action", "Actie"), "VS Code", "Google Colab", "Jupyter"],
        rows: [
          [L("run cell, go to next", "cel uitvoeren, naar volgende"), "Shift+Enter", "Shift+Enter", "Shift+Enter"],
          [L("run cell, stay", "cel uitvoeren, blijven"), "Ctrl+Enter", "Ctrl+Enter", "Ctrl+Enter"],
          [L("run cell, insert one below", "cel uitvoeren, nieuwe eronder"), "Alt+Enter", "Alt+Enter", "Alt+Enter"],
          [L("new cell above / below", "nieuwe cel erboven / eronder"), "A / B", "Ctrl+M A / Ctrl+M B", "A / B"],
          [L("make it Markdown / code", "maak er Markdown / code van"), "M / Y", "Ctrl+M M / Ctrl+M Y", "M / Y"],
          [L("delete cell", "cel verwijderen"), "D D", "Ctrl+M D", "D D"],
          [L("restart the kernel", "de kernel herstarten"), L("*Restart* button", "knop *Restart*"), "Ctrl+M .", "0 0"],
        ],
      },

      /* ------------------------------------------------------------ markdown */
      { t: "h", id: "markdown", text: L("Writing in Markdown cells", "Schrijven in Markdown-cellen") },
      {
        t: "p",
        text: L(
          "Markdown is plain text with a few signs for layout. Run the cell to see the result; double-click it to edit again.",
          "Markdown is gewone tekst met een paar tekens voor de opmaak. Voer de cel uit om het resultaat te zien; dubbelklik om weer te bewerken."
        ),
      },
      {
        t: "static",
        lang: "markdown",
        title: L("What you type", "Wat je typt"),
        code: L(
          `# Exercise 3: the grade calculator
This program asks for grades and prints the **average**.

- \`grades\` is a list of numbers
- the result is rounded to *one* decimal`,
          `# Opdracht 3: de cijferberekenaar
Dit programma vraagt om cijfers en print het **gemiddelde**.

- \`cijfers\` is een lijst met getallen
- het resultaat wordt afgerond op *één* decimaal`
        ),
      },
      {
        t: "table",
        head: [L("You type", "Je typt"), L("You get", "Je krijgt")],
        rows: [
          ["`# Title` / `## Subtitle`", L("a big / smaller heading", "een grote / kleinere kop")],
          ["`**bold**`", L("**bold**", "**vet**")],
          ["`*italic*`", L("*italic*", "*schuin*")],
          ["`- item`", L("a bullet list", "een opsommingslijst")],
          [L("`ˋcodeˋ` (backticks)", "`ˋcodeˋ` (backticks)"), L("`code` in a code font", "`code` in een codelettertype")],
        ],
      },

      /* ------------------------------------------------------------ habits */
      { t: "h", id: "habits", text: L("Good notebook habits", "Goede notebookgewoontes") },
      {
        t: "list",
        items: [
          L("**One step per cell.** Short cells are easier to test and to fix.", "**Eén stap per cel.** Korte cellen zijn makkelijker te testen en te verbeteren."),
          L("**Explain in Markdown** what each part does, and answer the questions of the assignment there.", "**Leg in Markdown uit** wat elk deel doet, en beantwoord daar de vragen van de opdracht."),
          L("**Run from top to bottom.** If you go back and change a cell, run the cells below it again.", "**Voer uit van boven naar beneden.** Ga je terug en verander je een cel, voer dan de cellen eronder opnieuw uit."),
          L("**Restart and Run All** before you hand in, and save (Ctrl+S).", "**Restart and Run All** voordat je inlevert, en sla op (Ctrl+S)."),
          L("**Files next to the notebook:** a file your code opens must be in the same folder (in Colab: uploaded).", "**Bestanden naast het notebook:** een bestand dat je code opent moet in dezelfde map staan (in Colab: geüpload)."),
        ],
      },

      /* ------------------------------------------------------------ from this site */
      { t: "h", id: "fromsite", text: L("From this site to your notebook", "Van deze site naar je notebook") },
      {
        t: "p",
        text: L(
          "At the bottom of every lesson is the button **Download as notebook**. It gives you an `.ipynb` file with the explanations, examples and exercises. Every exercise also has its own download, with test cells that check your code. Open it in VS Code (*File → Open File…*), in Colab (*File → Upload notebook*) or in Jupyter (put it in your folder and click it in the file list).",
          "Onderaan elke les staat de knop **Download als notebook**. Die geeft je een `.ipynb`-bestand met de uitleg, voorbeelden en opdrachten. Elke opdracht heeft ook een eigen download, met testcellen die je code controleren. Open het in VS Code (*File → Open File…*), in Colab (*Bestand → Notebook uploaden*) of in Jupyter (zet het in je map en klik erop in de bestandenlijst)."
        ),
      },

      /* ------------------------------------------------------------ check */
      { t: "h", id: "check", text: L("Check yourself", "Test jezelf") },
      {
        t: "quiz",
        questions: [
          {
            id: "nb-q1",
            q: L("In which order does the kernel run your cells?", "In welke volgorde voert de kernel je cellen uit?"),
            options: [
              { text: L("in the order you run them", "in de volgorde waarin jij ze uitvoert"), correct: true, why: L("The `[n]` next to each cell shows that order.", "De `[n]` naast elke cel laat die volgorde zien.") },
              { text: L("always from top to bottom", "altijd van boven naar beneden"), why: L("Only with *Run All*. When you run cells one by one, any order is possible: that's why *Restart and Run All* is a good test.", "Alleen bij *Run All*. Voer je cellen één voor één uit, dan kan elke volgorde: daarom is *Restart and Run All* een goede test.") },
            ],
          },
          {
            id: "nb-q2",
            q: L("A cell gives `NameError: name 'score' is not defined`, but the cell above it makes `score`. What's the most likely cause?", "Een cel geeft `NameError: name 'score' is not defined`, maar de cel erboven maakt `score`. Wat is de meest waarschijnlijke oorzaak?"),
            options: [
              { text: L("the cell above hasn't run since the last restart", "de cel erboven is niet uitgevoerd sinds de laatste herstart"), correct: true, why: L("Its `[ ]` is empty. Run it first (or *Run All*).", "Zijn `[ ]` is leeg. Voer hem eerst uit (of *Run All*).") },
              { text: L("Python can't see variables from other cells", "Python kan geen variabelen uit andere cellen zien"), why: L("All cells share one kernel: a variable from any cell that *ran* is available everywhere.", "Alle cellen delen één kernel: een variabele uit elke cel die *uitgevoerd is* is overal beschikbaar.") },
              { text: L("the notebook file is broken", "het notebookbestand is kapot"), why: L("Unlikely: a NameError comes from Python itself, about a name it doesn't know (yet).", "Onwaarschijnlijk: een NameError komt van Python zelf, over een naam die het (nog) niet kent.") },
            ],
          },
          {
            id: "nb-q3",
            q: L("What does restarting the kernel do?", "Wat doet het herstarten van de kernel?"),
            options: [
              { text: L("it forgets all variables; your code and text stay", "het vergeet alle variabelen; je code en tekst blijven staan"), correct: true },
              { text: L("it deletes the output and the code", "het verwijdert de uitvoer en de code"), why: L("Your cells stay exactly as they are; only the memory of the running Python is emptied.", "Je cellen blijven precies zoals ze zijn; alleen het geheugen van de draaiende Python wordt leeggemaakt.") },
              { text: L("it saves the notebook", "het slaat het notebook op"), why: L("Saving is Ctrl+S; restarting has nothing to do with the file.", "Opslaan is Ctrl+S; herstarten heeft niets met het bestand te maken.") },
            ],
          },
          {
            id: "nb-q4",
            q: L("You're typing in a cell and want to add a new cell below it with the keyboard (VS Code or Jupyter). What do you press?", "Je typt in een cel en wilt met het toetsenbord een nieuwe cel eronder maken (VS Code of Jupyter). Wat druk je in?"),
            options: [
              { text: L("Esc, then B", "Esc, dan B"), correct: true, why: L("Esc switches to command mode; B adds a cell **b**elow.", "Esc schakelt naar opdrachtmodus; B voegt een cel toe eronder (**b**elow).") },
              { text: L("just B", "alleen B"), why: L("While you're typing, B just types the letter b. First leave the cell with Esc.", "Terwijl je typt, typt B gewoon de letter b. Verlaat eerst de cel met Esc.") },
              { text: "Enter", why: L("Enter makes a new line inside the same cell.", "Enter maakt een nieuwe regel in dezelfde cel.") },
            ],
          },
        ],
      },
    ],
  };
})();
