/*
 * projects.js: coding project ideas that combine the lessons, and the examples for the
 * playground's "Load an example" menu.
 *
 * A project:
 *   id, difficulty (1–3), title, summary, story (optional),
 *   lessons:    lesson ids the project uses
 *   milestones: [{ title, text, check (optional: "done when…"), hint (optional) }]
 *   rubric:     [[criterion, level 1, level 2, level 3], ...]  for self-assessment
 *   extensions: ideas for students who want more
 *   starter:    code that is put in the playground ("Open the starter")
 * Every text is { en, nl }.
 */
window.PY = window.PY || {};

(function () {
  const L = (en, nl) => ({ en, nl });

  /* Rubric rows that fit every project. */
  const readable = [
    L("Readable code", "Leesbare code"),
    L("Names like `x` and `a`; no comments.", "Namen als `x` en `a`; geen commentaar."),
    L("Mostly clear names; some comments.", "Meestal duidelijke namen; wat commentaar."),
    L("Clear names everywhere; comments explain *why*, not *what*.", "Overal duidelijke namen; commentaar legt uit *waarom*, niet *wat*."),
  ];
  const tested = [
    L("Testing", "Testen"),
    L("Only tried with one normal input.", "Alleen geprobeerd met één normale invoer."),
    L("Tried several inputs, including a wrong one.", "Meerdere invoeren geprobeerd, ook een foute."),
    L("Tried edge cases on purpose (empty, 0, negative, letters) and fixed what broke.", "Bewust randgevallen geprobeerd (leeg, 0, negatief, letters) en opgelost wat misging."),
  ];

  PY.projects = [
    /* ------------------------------------------------------------ guessing game */
    {
      id: "guess",
      difficulty: 1,
      title: L("Guess the number", "Raad het getal"),
      summary: L("The computer thinks of a number; the player guesses with hints *higher* and *lower*.", "De computer bedenkt een getal; de speler raadt met de hints *hoger* en *lager*."),
      lessons: ["input", "ifelse", "loops", "modules", "errors"],
      milestones: [
        { title: L("A secret number", "Een geheim getal"), text: L("Use `random.randint(1, 100)` to pick a number. Print it for now, so you can test.", "Gebruik `random.randint(1, 100)` om een getal te kiezen. Print het voorlopig, zodat je kunt testen."), check: L("every run shows another number between 1 and 100.", "elke run laat een ander getal tussen 1 en 100 zien.") },
        { title: L("One guess", "Eén gok"), text: L("Ask for one guess and say *too high*, *too low* or *correct*.", "Vraag om één gok en zeg *te hoog*, *te laag* of *goed*."), hint: L("`input` gives a string: convert with `int(...)`.", "`input` geeft een string: zet om met `int(...)`.") },
        { title: L("Keep guessing", "Blijf raden"), text: L("Repeat until the guess is right, and count the tries.", "Herhaal tot de gok goed is, en tel de pogingen."), hint: L("`while guess != secret:` with a counter that goes up each round.", "`while gok != geheim:` met een counter die elke ronde omhoog gaat.") },
        { title: L("Robust", "Robuust"), text: L("Typing `fifty` mustn't crash the game.", "Het intypen van `vijftig` mag het spel niet laten crashen."), check: L("letters give a friendly message and the game goes on.", "letters geven een vriendelijke melding en het spel gaat door."), hint: L("`try` / `except ValueError` around the `int(input(...))`.", "`try` / `except ValueError` om de `int(input(...))`.") },
      ],
      rubric: [
        [L("Game logic", "Spellogica"), L("Works for one guess.", "Werkt voor één gok."), L("Loop with higher/lower until correct.", "Loop met hoger/lager tot het goed is."), L("Also counts tries and handles wrong input.", "Telt ook pogingen en vangt foute invoer op.")],
        readable,
        tested,
      ],
      extensions: [
        L("Let the player choose a difficulty (1–10, 1–100, 1–1000).", "Laat de speler een moeilijkheid kiezen (1–10, 1–100, 1–1000)."),
        L("Swap roles: the *computer* guesses your number. What's the smartest strategy?", "Draai de rollen om: de *computer* raadt jouw getal. Wat is de slimste strategie?"),
        L("Keep a high score in a file.", "Houd een highscore bij in een bestand."),
      ],
      starter: L(
        `import random

secret = random.randint(1, 100)
print("I'm thinking of a number from 1 to 100.")

# your code here
`,
        `import random

geheim = random.randint(1, 100)
print("Ik denk aan een getal van 1 tot en met 100.")

# jouw code hier
`
      ),
    },

    /* ------------------------------------------------------------ grade calculator */
    {
      id: "grades",
      difficulty: 1,
      title: L("Grade calculator", "Cijferberekenaar"),
      summary: L("Enter grades, get the average, the highest and lowest grade, and whether you passed.", "Voer cijfers in, en krijg het gemiddelde, het hoogste en laagste cijfer, en of je voldoende staat."),
      lessons: ["input", "lists", "loops", "functions", "datatypes"],
      milestones: [
        { title: L("Collect grades", "Cijfers verzamelen"), text: L("Keep asking for grades until the user presses Enter on an empty line; store them in a list.", "Blijf om cijfers vragen tot de gebruiker op een lege regel Enter drukt; bewaar ze in een lijst."), hint: L("`if text == \"\": break`, otherwise `grades.append(float(text))`.", "`if tekst == \"\": break`, anders `cijfers.append(float(tekst))`.") },
        { title: L("Statistics", "Statistieken"), text: L("Print the average (one decimal), the highest and the lowest grade.", "Print het gemiddelde (één decimaal), het hoogste en het laagste cijfer."), hint: L("`sum`, `len`, `max`, `min`, and `round(x, 1)` or `f\"{x:.1f}\"`.", "`sum`, `len`, `max`, `min`, en `round(x, 1)` of `f\"{x:.1f}\"`.") },
        { title: L("A function", "Een functie"), text: L("Put the average in a function `average(grades)` that **returns** the result.", "Zet het gemiddelde in een functie `gemiddelde(cijfers)` die het resultaat **teruggeeft**."), check: L("`average([6, 8])` gives `7.0`.", "`gemiddelde([6, 8])` geeft `7.0`.") },
        { title: L("Edge cases", "Randgevallen"), text: L("What happens with no grades at all? With a grade of 11 or `seven`? Make it work.", "Wat gebeurt er met helemaal geen cijfers? Met een 11 of `zeven`? Zorg dat het werkt.") },
      ],
      rubric: [
        [L("Calculations", "Berekeningen"), L("The average is right.", "Het gemiddelde klopt."), L("Average, highest and lowest are right and neatly rounded.", "Gemiddelde, hoogste en laagste kloppen en zijn netjes afgerond."), L("Also works without grades and with wrong input.", "Werkt ook zonder cijfers en met foute invoer.")],
        [L("Functions", "Functies"), L("Everything in one block.", "Alles in één blok."), L("One function that returns a value.", "Eén functie die een waarde teruggeeft."), L("Several small functions, each with one task.", "Meerdere kleine functies, elk met één taak.")],
        readable,
      ],
      extensions: [
        L("Weighted grades: every grade has a weight (a test counts double).", "Gewogen cijfers: elk cijfer heeft een weging (een toets telt dubbel)."),
        L("Read the grades from a file `grades.txt`.", "Lees de cijfers uit een bestand `cijfers.txt`."),
        L("Plot the grades as a bar chart with matplotlib.", "Plot de cijfers als staafdiagram met matplotlib."),
      ],
      starter: L(
        `grades = []

# 1. ask for grades until an empty line

# 2. print the statistics
`,
        `cijfers = []

# 1. vraag om cijfers tot een lege regel

# 2. print de statistieken
`
      ),
    },

    /* ------------------------------------------------------------ password checker */
    {
      id: "password",
      difficulty: 2,
      title: L("Password checker", "Wachtwoordchecker"),
      summary: L("Check how strong a password is and explain what's missing.", "Controleer hoe sterk een wachtwoord is en leg uit wat er mist."),
      lessons: ["strings", "ifelse", "loops", "functions"],
      milestones: [
        { title: L("Length", "Lengte"), text: L("A password needs at least 12 characters. Say how many are missing.", "Een wachtwoord heeft minstens 12 tekens nodig. Zeg hoeveel er missen.") },
        { title: L("Kinds of characters", "Soorten tekens"), text: L("Check for a capital, a small letter, a digit and a symbol. Write one function per check that returns `True` or `False`.", "Controleer op een hoofdletter, een kleine letter, een cijfer en een symbool. Schrijf per controle een functie die `True` of `False` teruggeeft."), hint: L("Loop over the characters and use `c.isupper()`, `c.islower()`, `c.isdigit()`.", "Loop over de tekens en gebruik `c.isupper()`, `c.islower()`, `c.isdigit()`.") },
        { title: L("A score", "Een score"), text: L("Give a score from 0 to 5 and a verdict: *weak*, *okay*, *strong*.", "Geef een score van 0 tot 5 en een oordeel: *zwak*, *redelijk*, *sterk*.") },
        { title: L("Feedback", "Feedback"), text: L("Don't just say *weak*: list exactly what to improve.", "Zeg niet alleen *zwak*: noem precies wat er beter moet.") },
      ],
      rubric: [
        [L("Checks", "Controles"), L("Only the length.", "Alleen de lengte."), L("Length and kinds of characters.", "Lengte en soorten tekens."), L("All checks, with clear feedback per check.", "Alle controles, met duidelijke feedback per controle.")],
        [L("Functions", "Functies"), L("No functions.", "Geen functies."), L("Some functions.", "Een paar functies."), L("Every check is a function that returns a value.", "Elke controle is een functie die een waarde teruggeeft.")],
        tested,
      ],
      extensions: [
        L("Reject passwords from a list of common passwords (in a file).", "Weiger wachtwoorden uit een lijst met veelgebruikte wachtwoorden (in een bestand)."),
        L("Generate a strong password with `random.choice`.", "Genereer een sterk wachtwoord met `random.choice`."),
      ],
      starter: L(
        `def has_capital(password):
    for c in password:
        if c.isupper():
            return True
    return False

password = input("Password: ")
print("Capital letter:", has_capital(password))
`,
        `def heeft_hoofdletter(wachtwoord):
    for c in wachtwoord:
        if c.isupper():
            return True
    return False

wachtwoord = input("Wachtwoord: ")
print("Hoofdletter:", heeft_hoofdletter(wachtwoord))
`
      ),
    },

    /* ------------------------------------------------------------ vocabulary trainer */
    {
      id: "vocab",
      difficulty: 2,
      title: L("Vocabulary trainer", "Woordjestrainer"),
      summary: L("Practise words from a dictionary, and practise the mistakes again.", "Oefen woordjes uit een dictionary, en oefen de fouten nog een keer."),
      lessons: ["dicts", "loops", "modules", "files", "functions"],
      milestones: [
        { title: L("The word list", "De woordenlijst"), text: L("Make a dictionary with at least 8 words: `{\"house\": \"huis\", ...}`.", "Maak een dictionary met minstens 8 woorden: `{\"huis\": \"house\", ...}`.") },
        { title: L("Ask every word", "Overhoor elk woord"), text: L("Ask every word in random order and keep a score.", "Vraag elk woord in willekeurige volgorde en houd een score bij."), hint: L("`words = list(vocab.keys())` and `random.shuffle(words)`.", "`woorden = list(woordjes.keys())` en `random.shuffle(woorden)`.") },
        { title: L("Repeat the mistakes", "Herhaal de fouten"), text: L("Collect the wrong words in a list and ask them again until all are right.", "Verzamel de foute woorden in een lijst en vraag ze opnieuw tot alles goed is.") },
        { title: L("From a file", "Uit een bestand"), text: L("Read the words from a file with lines like `house;huis`.", "Lees de woorden uit een bestand met regels als `huis;house`."), hint: L("`english, dutch = line.strip().split(\";\")`", "`nederlands, engels = regel.strip().split(\";\")`") },
      ],
      rubric: [
        [L("Program", "Programma"), L("Asks the words once.", "Vraagt de woorden één keer."), L("Random order and a score.", "Willekeurige volgorde en een score."), L("Repeats mistakes and reads from a file.", "Herhaalt fouten en leest uit een bestand.")],
        [L("Data structures", "Datastructuren"), L("Many separate variables.", "Veel losse variabelen."), L("A dictionary for the words.", "Een dictionary voor de woorden."), L("Dictionary plus a list for the mistakes, used well.", "Dictionary plus een lijst voor de fouten, goed gebruikt.")],
        readable,
      ],
      extensions: [
        L("Accept answers regardless of capitals and spaces (`.lower().strip()`).", "Accepteer antwoorden ongeacht hoofdletters en spaties (`.lower().strip()`)."),
        L("Ask in both directions.", "Overhoor in beide richtingen."),
        L("Save which words are hard in a file, and ask those first next time (like this site's *Review*!).", "Bewaar in een bestand welke woorden moeilijk zijn, en vraag die de volgende keer eerst (zoals *Herhalen* op deze site!)."),
      ],
      starter: L(
        `import random

vocab = {
    "house": "huis",
    "tree": "boom",
    "cat": "kat",
}

score = 0
# your code here
`,
        `import random

woordjes = {
    "huis": "house",
    "boom": "tree",
    "kat": "cat",
}

score = 0
# jouw code hier
`
      ),
    },

    /* ------------------------------------------------------------ text adventure */
    {
      id: "adventure",
      difficulty: 2,
      title: L("Text adventure", "Tekstavontuur"),
      summary: L("Walk through rooms, pick up objects and find the way out.", "Loop door kamers, pak voorwerpen op en vind de uitgang."),
      story: L(
        "You wake up in a dark castle. The door behind you is locked. Somewhere there's a key…",
        "Je wordt wakker in een donker kasteel. De deur achter je zit op slot. Ergens ligt een sleutel…"
      ),
      lessons: ["input", "ifelse", "loops", "dicts", "functions"],
      milestones: [
        { title: L("Rooms", "Kamers"), text: L("Describe the rooms in a dictionary: each room has a description and exits, e.g. `{\"north\": \"hall\"}`.", "Beschrijf de kamers in een dictionary: elke kamer heeft een beschrijving en uitgangen, bv. `{\"noord\": \"gang\"}`.") },
        { title: L("Walking", "Lopen"), text: L("A game loop: show the room, ask for a direction, move if that exit exists.", "Een game-loop: laat de kamer zien, vraag een richting, verplaats als die uitgang bestaat."), hint: L("`if direction in rooms[current][\"exits\"]:`", "`if richting in kamers[huidig][\"uitgangen\"]:`") },
        { title: L("Objects", "Voorwerpen"), text: L("Some rooms have an object. `take` puts it in your inventory (a list).", "Sommige kamers hebben een voorwerp. `pak` stopt het in je inventaris (een lijst).") },
        { title: L("Winning", "Winnen"), text: L("The exit only opens with the key. Print a victory message and stop the loop.", "De uitgang gaat alleen open met de sleutel. Print een overwinningsbericht en stop de loop.") },
      ],
      rubric: [
        [L("World", "Wereld"), L("Two rooms in if-statements.", "Twee kamers in if-statements."), L("Rooms in a dictionary.", "Kamers in een dictionary."), L("Rooms, exits and objects all in data; adding a room needs no new code.", "Kamers, uitgangen en voorwerpen allemaal in data; een kamer toevoegen vraagt geen nieuwe code.")],
        [L("Commands", "Commando's"), L("Only walking.", "Alleen lopen."), L("Walking and taking objects.", "Lopen en voorwerpen pakken."), L("Unknown commands give help; there's a way to win.", "Onbekende commando's geven hulp; je kunt winnen.")],
        readable,
      ],
      extensions: [
        L("Make each room an object of a class `Room`.", "Maak van elke kamer een object van een klasse `Kamer`."),
        L("Add a monster that you can only defeat with the sword.", "Voeg een monster toe dat je alleen met het zwaard verslaat."),
        L("Save and load the game in a file.", "Sla het spel op in een bestand en laad het weer."),
      ],
      starter: L(
        `rooms = {
    "cell": {"text": "A cold, dark cell.", "exits": {"north": "hall"}},
    "hall": {"text": "A long hall with torches.", "exits": {"south": "cell"}},
}

current = "cell"
while True:
    print(rooms[current]["text"])
    direction = input("Where to? ")
    if direction == "quit":
        break
    # your code here
`,
        `kamers = {
    "cel": {"tekst": "Een koude, donkere cel.", "uitgangen": {"noord": "gang"}},
    "gang": {"tekst": "Een lange gang met fakkels.", "uitgangen": {"zuid": "cel"}},
}

huidig = "cel"
while True:
    print(kamers[huidig]["tekst"])
    richting = input("Waarheen? ")
    if richting == "stop":
        break
    # jouw code hier
`
      ),
    },

    /* ------------------------------------------------------------ RPG battle */
    {
      id: "battle",
      difficulty: 3,
      title: L("RPG battle", "RPG-gevecht"),
      summary: L("Turn-based fight between a player and enemies, built with classes.", "Een beurtgebaseerd gevecht tussen een speler en vijanden, gebouwd met klassen."),
      lessons: ["oop", "modules", "loops", "ifelse", "errors"],
      milestones: [
        { title: L("Classes", "Klassen"), text: L("A class `Character` with name, lives and strength, and methods `attack(target)` and `is_alive()`.", "Een klasse `Personage` met naam, levens en kracht, en methodes `aanvallen(doelwit)` en `leeft()`.") },
        { title: L("A fight", "Een gevecht"), text: L("Player and enemy take turns until one is dead. Print what happens every turn.", "Speler en vijand zijn om de beurt aan zet tot er één dood is. Print elke beurt wat er gebeurt.") },
        { title: L("Choices", "Keuzes"), text: L("The player chooses each turn: *attack*, *heal* or *flee*. Wrong input asks again.", "De speler kiest elke beurt: *aanvallen*, *genezen* of *vluchten*. Foute invoer vraagt opnieuw.") },
        { title: L("Chance", "Kans"), text: L("Damage varies with `random.randint`, and an attack can miss.", "Schade varieert met `random.randint`, en een aanval kan missen.") },
      ],
      rubric: [
        [L("Classes", "Klassen"), L("A class with only `__init__`.", "Een klasse met alleen `__init__`."), L("Methods that change `self` and another object.", "Methodes die `self` en een ander object veranderen."), L("Clear responsibilities: the classes do the work, the loop only asks and prints.", "Duidelijke taken: de klassen doen het werk, de loop vraagt en print alleen.")],
        [L("Game", "Spel"), L("A fixed fight without choices.", "Een vast gevecht zonder keuzes."), L("Choices and an end.", "Keuzes en een einde."), L("Choices, chance and several enemies.", "Keuzes, kans en meerdere vijanden.")],
        tested,
      ],
      extensions: [
        L("Several enemies in a list; the fight ends when all are defeated.", "Meerdere vijanden in een lijst; het gevecht eindigt als ze allemaal verslagen zijn."),
        L("Experience points and levelling up.", "Ervaringspunten en een level omhoog gaan."),
        L("A subclass `Mage(Character)` with a special attack (look up *inheritance*).", "Een subklasse `Magiër(Personage)` met een speciale aanval (zoek *overerving* op)."),
      ],
      starter: L(
        `import random

class Character:
    def __init__(self, name, lives, strength):
        self.name = name
        self.lives = lives
        self.strength = strength

    def attack(self, target):
        damage = random.randint(1, self.strength)
        target.lives -= damage
        print(f"{self.name} hits {target.name} for {damage}.")

hero = Character("Hero", 20, 6)
rat = Character("Giant Rat", 12, 3)
hero.attack(rat)
`,
        `import random

class Personage:
    def __init__(self, naam, levens, kracht):
        self.naam = naam
        self.levens = levens
        self.kracht = kracht

    def aanvallen(self, doelwit):
        schade = random.randint(1, self.kracht)
        doelwit.levens -= schade
        print(f"{self.naam} raakt {doelwit.naam} voor {schade}.")

held = Personage("Held", 20, 6)
rat = Personage("Reuze Rat", 12, 3)
held.aanvallen(rat)
`
      ),
    },

    /* ------------------------------------------------------------ data plotter */
    {
      id: "plot",
      difficulty: 3,
      title: L("Data plotter", "Dataplotter"),
      summary: L("Read measurements from a file, compute statistics and draw a graph.", "Lees metingen uit een bestand, bereken statistieken en teken een grafiek."),
      lessons: ["files", "lists", "comprehension", "modules", "errors"],
      milestones: [
        { title: L("Read the data", "Lees de data"), text: L("Read `temperatures.txt` (lines like `monday;14.5`) into two lists: days and values.", "Lees `temperaturen.txt` (regels als `maandag;14.5`) in twee lijsten: dagen en waardes.") },
        { title: L("Statistics", "Statistieken"), text: L("Average, highest and lowest, and on which day.", "Gemiddelde, hoogste en laagste, en op welke dag."), hint: L("`values.index(max(values))` gives the position of the maximum.", "`waardes.index(max(waardes))` geeft de positie van het maximum.") },
        { title: L("The graph", "De grafiek"), text: L("Plot the values with `matplotlib.pyplot`: title, labels on the axes.", "Plot de waardes met `matplotlib.pyplot`: titel, labels op de assen.") },
        { title: L("Broken lines", "Kapotte regels"), text: L("Add a line `friday;??` to the file. Skip lines that can't be read, and say which.", "Voeg een regel `vrijdag;??` toe aan het bestand. Sla regels over die niet te lezen zijn, en zeg welke.") },
      ],
      rubric: [
        [L("Data", "Data"), L("The values are typed in the code.", "De waardes staan in de code."), L("Read from the file.", "Uit het bestand gelezen."), L("Read from the file; broken lines are skipped with a message.", "Uit het bestand gelezen; kapotte regels worden met een melding overgeslagen.")],
        [L("Graph", "Grafiek"), L("A bare plot.", "Een kale plot."), L("Title and axis labels.", "Titel en aslabels."), L("Readable graph that shows something interesting (e.g. the average as a line).", "Leesbare grafiek die iets interessants laat zien (bv. het gemiddelde als lijn).")],
        readable,
      ],
      extensions: [
        L("Use a list comprehension to convert all values to Fahrenheit.", "Gebruik een list comprehension om alle waardes om te rekenen naar Fahrenheit."),
        L("Write a report with the statistics to `report.txt`.", "Schrijf een rapport met de statistieken naar `rapport.txt`."),
      ],
      starter: L(
        `import matplotlib.pyplot as plt

# Add a file temperatures.txt in the file list first, with lines like:
# monday;14.5
days = []
values = []

plt.plot(days, values)
plt.show()
`,
        `import matplotlib.pyplot as plt

# Voeg eerst een bestand temperaturen.txt toe in de bestandenlijst, met regels als:
# maandag;14.5
dagen = []
waardes = []

plt.plot(dagen, waardes)
plt.show()
`
      ),
    },
  ];

  /* ---------------------------------------------------------------- playground examples */
  PY.samples = [
    {
      title: L("Hello", "Hallo"),
      code: L(
        `# Write Python here and press Run (or Ctrl+Enter).
name = input("What is your name? ")
print(f"Hello {name}!")
`,
        `# Schrijf hier Python en druk op Uitvoeren (of Ctrl+Enter).
naam = input("Hoe heet je? ")
print(f"Hallo {naam}!")
`
      ),
    },
    {
      title: L("Guessing game", "Raadspel"),
      code: L(
        `import random

secret = random.randint(1, 20)
tries = 0
guess = 0
while guess != secret:
    guess = int(input("Guess (1-20): "))
    tries += 1
    if guess < secret:
        print("Higher!")
    elif guess > secret:
        print("Lower!")
print(f"Correct in {tries} tries.")
`,
        `import random

geheim = random.randint(1, 20)
pogingen = 0
gok = 0
while gok != geheim:
    gok = int(input("Gok (1-20): "))
    pogingen += 1
    if gok < geheim:
        print("Hoger!")
    elif gok > geheim:
        print("Lager!")
print(f"Goed in {pogingen} pogingen.")
`
      ),
    },
    {
      title: L("Files", "Bestanden"),
      files: { "test.txt": L("Line one\nLine two\nLine three\n", "Regel één\nRegel twee\nRegel drie\n") },
      code: L(
        `with open("test.txt") as file:
    for number, line in enumerate(file, start=1):
        print(number, line.strip())

with open("test.txt", "a") as file:
    file.write("One more line\\n")
# Look at the file list below: test.txt has changed.
`,
        `with open("test.txt") as bestand:
    for nummer, regel in enumerate(bestand, start=1):
        print(nummer, regel.strip())

with open("test.txt", "a") as bestand:
    bestand.write("Nog een regel\\n")
# Kijk in de bestandenlijst hieronder: test.txt is veranderd.
`
      ),
    },
    {
      title: L("Mini battle (OOP)", "Mini-gevecht (OOP)"),
      code: L(
        `import random

class Character:
    def __init__(self, name, lives, strength):
        self.name = name
        self.lives = lives
        self.strength = strength

    def attack(self, target):
        damage = random.randint(1, self.strength)
        target.lives -= damage
        print(f"{self.name} hits {target.name}: -{damage} (left: {target.lives})")

hero = Character("Van Helsing", 15, 5)
vampire = Character("Dracula", 15, 4)

while hero.lives > 0 and vampire.lives > 0:
    hero.attack(vampire)
    if vampire.lives > 0:
        vampire.attack(hero)

winner = hero if hero.lives > 0 else vampire
print(f"{winner.name} wins!")
`,
        `import random

class Personage:
    def __init__(self, naam, levens, kracht):
        self.naam = naam
        self.levens = levens
        self.kracht = kracht

    def aanvallen(self, doelwit):
        schade = random.randint(1, self.kracht)
        doelwit.levens -= schade
        print(f"{self.naam} raakt {doelwit.naam}: -{schade} (over: {doelwit.levens})")

held = Personage("Van Helsing", 15, 5)
vampier = Personage("Dracula", 15, 4)

while held.levens > 0 and vampier.levens > 0:
    held.aanvallen(vampier)
    if vampier.levens > 0:
        vampier.aanvallen(held)

winnaar = held if held.levens > 0 else vampier
print(f"{winnaar.naam} wint!")
`
      ),
    },
    {
      title: L("3D plot (matplotlib)", "3D-plot (matplotlib)"),
      code: L(
        `# The 3D example from the chapter. Loading numpy and matplotlib takes a moment the first time.
from mpl_toolkits import mplot3d
import numpy as np
import matplotlib.pyplot as plt

fig = plt.figure()
ax = plt.axes(projection="3d")

z = np.linspace(0, 15, 1000)
x = np.sin(z)
y = np.cos(z)
ax.plot3D(x, y, z, "gray")
plt.show()
`,
        `# Het 3D-voorbeeld uit het hoofdstuk. numpy en matplotlib laden duurt de eerste keer even.
from mpl_toolkits import mplot3d
import numpy as np
import matplotlib.pyplot as plt

fig = plt.figure()
ax = plt.axes(projection="3d")

z = np.linspace(0, 15, 1000)
x = np.sin(z)
y = np.cos(z)
ax.plot3D(x, y, z, "gray")
plt.show()
`
      ),
    },
  ];
})();
