/* content/01-what-is-an-os.js: topic 1, what an operating system is and its three core tasks. */
window.OS = window.OS || {};
OS.topics = OS.topics || [];

OS.topics.push({
  id: "what-is-an-os",
  title: { en: "What is an operating system?", nl: "Wat is een besturingssysteem?" },
  minutes: 15,
  summary: { en: "The layer between programs and hardware, and its three core tasks.", nl: "De laag tussen programma's en hardware, en zijn drie kerntaken." },
  intro: {
    en: "A computer is a processor, memory, a disk and a few devices. Programs want to use all of them, often at the same time. The **operating system** is the software that shares the hardware fairly and safely between them [@ostep; @tanenbaum2014].",
    nl: "Een computer is een processor, geheugen, een schijf en wat apparaten. Programma's willen die allemaal gebruiken, vaak tegelijk. Het **besturingssysteem** is de software die de hardware eerlijk en veilig over ze verdeelt [@ostep; @tanenbaum2014].",
  },
  blocks: [
    { h: { en: "The layer in the middle", nl: "De laag in het midden" } },
    {
      p: {
        en: "Think of a computer as a building with floors. At the bottom is the **hardware**. At the top are the **programs** you use: a browser, a game, a text editor. In between is the operating system. Programs never touch the hardware themselves; they ask the operating system.",
        nl: "Zie een computer als een gebouw met verdiepingen. Onderaan zit de **hardware**. Bovenaan staan de **programma's** die je gebruikt: een browser, een spel, een teksteditor. Daartussen zit het besturingssysteem. Programma's raken de hardware nooit zelf aan; ze vragen het besturingssysteem.",
      },
    },
    {
      table: {
        caption: { en: "The layers of a computer", nl: "De lagen van een computer" },
        head: [{ en: "Layer", nl: "Laag" }, { en: "What is there", nl: "Wat zit er" }, { en: "Example", nl: "Voorbeeld" }],
        rows: [
          [{ en: "Programs (user space)", nl: "Programma's (gebruikersruimte)" }, { en: "Everything you start yourself, plus libraries and services", nl: "Alles wat je zelf start, plus bibliotheken en diensten" }, { en: "Browser, Terminal, File manager", nl: "Browser, Terminal, Bestandsbeheer" }],
          [{ en: "**Kernel** (kernel space)", nl: "**Kernel** (kernelruimte)" }, { en: "The heart of the operating system: it has full control", nl: "Het hart van het besturingssysteem: het heeft volledige controle" }, { en: "Linux, Windows NT, XNU", nl: "Linux, Windows NT, XNU" }],
          [{ en: "Hardware", nl: "Hardware" }, { en: "The physical parts", nl: "De fysieke onderdelen" }, { en: "CPU, RAM, SSD, keyboard, screen", nl: "Processor, RAM, SSD, toetsenbord, scherm" }],
        ],
      },
    },
    {
      note: {
        en: "An operating system is more than what you see. The desktop, the windows and the icons are programs too. The part that really runs the computer is the **kernel**. In this course we look at both.",
        nl: "Een besturingssysteem is meer dan wat je ziet. Het bureaublad, de vensters en de pictogrammen zijn ook programma's. Het deel dat de computer echt bestuurt is de **kernel**. In deze cursus kijken we naar allebei.",
      },
    },

    { h: { en: "The three core tasks", nl: "De drie kerntaken" } },
    {
      p: {
        en: "Whatever it looks like, every operating system does the same three jobs. For each job it keeps **tables** (lists it looks things up in) and uses special **helpers**.",
        nl: "Hoe het er ook uitziet, elk besturingssysteem doet dezelfde drie klussen. Voor elke klus houdt het **tabellen** bij (lijsten waarin het dingen opzoekt) en gebruikt het speciale **helpers**.",
      },
    },
    {
      table: {
        head: [{ en: "Task", nl: "Taak" }, { en: "Question it answers", nl: "Vraag die het beantwoordt" }, { en: "Tables it keeps", nl: "Tabellen die het bijhoudt" }, { en: "What you see of it", nl: "Wat je ervan ziet" }],
        rows: [
          [
            { en: "**Task management**", nl: "**Taakbeheer**" },
            { en: "Which program may use the processor now, and for how long?", nl: "Welk programma mag nu de processor gebruiken, en hoe lang?" },
            { en: "Process table: one row per running program (PID, state, owner)", nl: "Procestabel: één regel per draaiend programma (PID, toestand, eigenaar)" },
            { en: "The task manager", nl: "Taakbeheer" },
          ],
          [
            { en: "**Device management**", nl: "**Apparaatbeheer**" },
            { en: "How do I talk to this keyboard, disk or camera?", nl: "Hoe praat ik met dit toetsenbord, deze schijf of camera?" },
            { en: "Interrupt table and driver table: which driver handles which device", nl: "Interrupttabel en drivertabel: welke driver hoort bij welk apparaat" },
            { en: "Drivers, Device Manager", nl: "Drivers, Apparaatbeheer" },
          ],
          [
            { en: "**File and memory management**", nl: "**Bestands- en geheugenbeheer**" },
            { en: "Where is this file on the disk? Which part of the memory belongs to whom?", nl: "Waar staat dit bestand op de schijf? Welk stuk geheugen is van wie?" },
            { en: "Page tables, folder tables, inodes, file descriptor tables", nl: "Paginatabellen, maptabellen, inodes, tabellen met bestandsdescriptoren" },
            { en: "The file manager, \"memory in use\"", nl: "Het bestandsbeheer, \"geheugen in gebruik\"" },
          ],
        ],
      },
    },
    {
      p: {
        en: "Topics 4 to 7 look at each task in detail, with a simulation you can step through. First you get to know the three systems from the outside.",
        nl: "Onderwerp 4 tot en met 7 bekijken elke taak in detail, met een simulatie waar je stap voor stap doorheen gaat. Eerst leer je de drie systemen van buiten kennen.",
      },
    },

    { h: { en: "Why not let programs do it themselves?", nl: "Waarom doen programma's het niet zelf?" } },
    {
      list: [
        { en: "**Safety.** A program with a bug, or a virus, must not be able to read the memory of your bank app, or wipe the disk.", nl: "**Veiligheid.** Een programma met een fout, of een virus, mag het geheugen van je bank-app niet kunnen lezen, of de schijf niet kunnen wissen." },
        { en: "**Fairness.** Ten programs want the processor. Someone has to decide whose turn it is.", nl: "**Eerlijkheid.** Tien programma's willen de processor. Iemand moet beslissen wie aan de beurt is." },
        { en: "**Simplicity.** A program says \"save this file\". It does not want to know which brand of SSD you have. The driver knows that.", nl: "**Eenvoud.** Een programma zegt \"sla dit bestand op\". Het wil niet weten welk merk SSD je hebt. De driver weet dat." },
      ],
    },

    { h: { en: "Look for the kernel yourself", nl: "Zoek zelf de kernel" } },
    {
      desktop: "linux",
      title: { en: "A simulated computer", nl: "Een nagebootste computer" },
      missions: ["kernel", "drivers"],
      tryThis: [
        { en: "Open **Settings** (the gear) and look at *About*: which kernel does it run?", nl: "Open **Instellingen** (het tandwiel) en kijk bij *Over*: welke kernel draait er?" },
        { en: "Switch to Windows and macOS above the screen. The kernel has a different name each time.", nl: "Wissel boven het scherm naar Windows en macOS. De kernel heeft elke keer een andere naam." },
      ],
    },

    {
      quiz: [
        {
          q: { en: "Which part of the operating system has full control over the hardware?", nl: "Welk deel van het besturingssysteem heeft volledige controle over de hardware?" },
          options: [{ en: "The desktop", nl: "Het bureaublad" }, { en: "The kernel", nl: "De kernel" }, { en: "The file manager", nl: "Het bestandsbeheer" }],
          answer: 1,
          explain: { en: "The desktop and the file manager are ordinary programs. Only the kernel runs in kernel mode.", nl: "Het bureaublad en het bestandsbeheer zijn gewone programma's. Alleen de kernel draait in kernelmodus." },
        },
        {
          q: { en: "A program wants to save a file. What does it do?", nl: "Een programma wil een bestand opslaan. Wat doet het?" },
          options: [{ en: "It writes to the SSD directly", nl: "Het schrijft direct naar de SSD" }, { en: "It asks the kernel, which uses the driver of the SSD", nl: "Het vraagt het de kernel, die de driver van de SSD gebruikt" }, { en: "It asks the file manager", nl: "Het vraagt het aan het bestandsbeheer" }],
          answer: 1,
          explain: { en: "Programs ask the kernel. The kernel checks the rights and lets the driver talk to the device.", nl: "Programma's vragen het de kernel. De kernel controleert de rechten en laat de driver met het apparaat praten." },
        },
        {
          q: { en: "Which core task decides which program may use the processor now?", nl: "Welke kerntaak beslist welk programma nu de processor mag gebruiken?" },
          options: [{ en: "Task management", nl: "Taakbeheer" }, { en: "Device management", nl: "Apparaatbeheer" }, { en: "File management", nl: "Bestandsbeheer" }],
          answer: 0,
          explain: { en: "The scheduler is part of task management. It uses the process table.", nl: "De planner (scheduler) hoort bij taakbeheer. Hij gebruikt de procestabel." },
        },
      ],
    },
  ],
});
