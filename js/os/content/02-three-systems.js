/* content/02-three-systems.js: topic 2, Linux, Windows and macOS from the outside. */
window.OS = window.OS || {};
OS.topics = OS.topics || [];

OS.topics.push({
  id: "three-systems",
  title: { en: "Three systems, same programs", nl: "Drie systemen, dezelfde programma's" },
  minutes: 25,
  summary: { en: "Linux, Windows and macOS: different names and looks for the same jobs.", nl: "Linux, Windows en macOS: andere namen en een ander uiterlijk voor dezelfde klussen." },
  intro: {
    en: "All three systems have a file manager, a terminal, a task manager, a text editor and settings. They do the same work, but they look different, have other names, and put things in other places.",
    nl: "Alle drie de systemen hebben een bestandsbeheerder, een terminal, taakbeheer, een teksteditor en instellingen. Ze doen hetzelfde werk, maar ze zien er anders uit, hebben andere namen en zetten dingen op andere plekken.",
  },
  blocks: [
    { h: { en: "Meet the three", nl: "Maak kennis met de drie" } },
    {
      table: {
        head: ["", "Linux", "Windows", "macOS"],
        rows: [
          [{ en: "Made by", nl: "Gemaakt door" }, { en: "Thousands of volunteers and companies; Ubuntu is one *distribution* of it", nl: "Duizenden vrijwilligers en bedrijven; Ubuntu is één *distributie* ervan" }, "Microsoft", "Apple"],
          [{ en: "Kernel", nl: "Kernel" }, "Linux", "Windows NT", "XNU (Darwin)"],
          [{ en: "Source code", nl: "Broncode" }, { en: "Open: anyone may read and change it", nl: "Open: iedereen mag hem lezen en aanpassen" }, { en: "Closed", nl: "Gesloten" }, { en: "Kernel open, the rest closed", nl: "Kernel open, de rest gesloten" }],
          [{ en: "Runs on", nl: "Draait op" }, { en: "Almost anything: servers, phones (Android), cars, PCs [@androidkernel]", nl: "Bijna alles: servers, telefoons (Android), auto's, pc's [@androidkernel]" }, { en: "PCs and laptops of many brands", nl: "Pc's en laptops van veel merken" }, { en: "Only Apple's own Macs", nl: "Alleen Apples eigen Macs" }],
          [{ en: "Family", nl: "Familie" }, { en: "Unix-like", nl: "Unix-achtig" }, { en: "Its own (from VMS and DOS)", nl: "Eigen familie (van VMS en DOS)" }, { en: "Unix (certified)", nl: "Unix (gecertificeerd)" }],
        ],
      },
    },
    {
      note: {
        en: "Linux and macOS are cousins: both come from the Unix world of the 1970s [@ritchie1974; @applekernel]. That is why their terminals look so alike. Windows grew up separately, which is why so many things are different there.",
        nl: "Linux en macOS zijn neven: allebei komen ze uit de Unix-wereld van de jaren zeventig [@ritchie1974; @applekernel]. Daarom lijken hun terminals zo op elkaar. Windows groeide apart op, en daarom is daar zoveel anders.",
      },
    },

    { h: { en: "Same program, other names", nl: "Hetzelfde programma, andere namen" } },
    {
      table: {
        head: [{ en: "Job", nl: "Klus" }, "Linux (Ubuntu)", "Windows 11", "macOS"],
        rows: [
          [{ en: "Files and folders", nl: "Bestanden en mappen" }, "Files (Nautilus)", "File Explorer", "Finder"],
          [{ en: "Type commands", nl: "Opdrachten typen" }, { en: "Terminal with **bash**", nl: "Terminal met **bash**" }, { en: "Terminal with **PowerShell**", nl: "Terminal met **PowerShell**" }, { en: "Terminal with **zsh**", nl: "Terminal met **zsh**" }],
          [{ en: "See running programs", nl: "Draaiende programma's bekijken" }, "System Monitor", "Task Manager", "Activity Monitor"],
          [{ en: "Plain text", nl: "Platte tekst" }, "Text Editor", "Notepad", "TextEdit"],
          [{ en: "Settings", nl: "Instellingen" }, "Settings", "Settings", "System Settings"],
          [{ en: "Start a program", nl: "Een programma starten" }, { en: "Dock on the left, or *Activities*", nl: "Dock links, of *Activiteiten*" }, { en: "Start menu and taskbar at the bottom", nl: "Startmenu en taakbalk onderaan" }, { en: "Dock at the bottom, or Spotlight", nl: "Dock onderaan, of Spotlight" }],
          [{ en: "Window buttons", nl: "Vensterknoppen" }, { en: "Top right", nl: "Rechtsboven" }, { en: "Top right", nl: "Rechtsboven" }, { en: "Top **left**, as coloured dots", nl: "**Links**boven, als gekleurde bolletjes" }],
          [{ en: "Menu of a program", nl: "Menu van een programma" }, { en: "Inside the window", nl: "In het venster" }, { en: "Inside the window", nl: "In het venster" }, { en: "At the top of the **screen**", nl: "Bovenaan het **scherm**" }],
        ],
      },
    },

    { h: { en: "Try all three", nl: "Probeer ze alle drie" } },
    {
      desktop: "linux",
      title: { en: "Find your way around", nl: "Vind je weg" },
      missions: ["documents", "hidden", "trash"],
      tryThis: [
        { en: "Do the missions on Linux, then switch to Windows and macOS and do them again. Where are the buttons?", nl: "Doe de opdrachten op Linux, wissel dan naar Windows en macOS en doe ze opnieuw. Waar zitten de knoppen?" },
        { en: "Close a window on macOS. Look where the close button is.", nl: "Sluit een venster op macOS. Kijk waar de sluitknop zit." },
        { en: "Drag a window by its title bar, and double-click the title bar.", nl: "Sleep een venster aan de titelbalk, en dubbelklik op de titelbalk." },
        { en: "Linux comes in *distributions*: choose another *Distro* above the screen. Fedora has the same GNOME desktop without the dock; Arch is a minimal install with only a text console. Type `neofetch` on each of them.", nl: "Linux bestaat in *distributies*: kies boven het scherm een andere *Distributie*. Fedora heeft dezelfde GNOME-desktop zonder dock; Arch is een minimale installatie met alleen een tekstconsole. Typ `neofetch` op elk ervan." },
        { en: "Open two programs and put one on a second workspace: *Activities* on Linux, *Mission Control* in the Dock on macOS, *Task View* in the taskbar on Windows.", nl: "Open twee programma's en zet er één op een tweede werkblad: *Activiteiten* op Linux, *Mission Control* in het Dock op macOS, *Taakweergave* in de taakbalk op Windows." },
      ],
    },

    { h: { en: "Differences under the surface", nl: "Verschillen onder de oppervlakte" } },
    {
      table: {
        head: ["", "Linux", "Windows", "macOS"],
        rows: [
          [{ en: "Path of your Documents", nl: "Pad van je Documenten" }, "`/home/student/Documents`", "`C:\\Users\\student\\Documents`", "`/Users/student/Documents`"],
          [{ en: "Separator", nl: "Scheidingsteken" }, "`/`", "`\\`", "`/`"],
          [{ en: "Top of the tree", nl: "Bovenkant van de boom" }, { en: "One root: `/`", nl: "Eén wortel: `/`" }, { en: "One tree per drive: `C:\\`, `D:\\`", nl: "Eén boom per station: `C:\\`, `D:\\`" }, { en: "One root: `/`; other disks under `/Volumes`", nl: "Eén wortel: `/`; andere schijven onder `/Volumes`" }],
          [{ en: "Capitals in names", nl: "Hoofdletters in namen" }, { en: "Matter: `Notes.txt` and `notes.txt` are two files [@wslcase]", nl: "Tellen mee: `Notes.txt` en `notes.txt` zijn twee bestanden [@wslcase]" }, { en: "Do not matter", nl: "Tellen niet mee" }, { en: "Do not matter (by default)", nl: "Tellen niet mee (standaard)" }],
          [{ en: "Hidden files", nl: "Verborgen bestanden" }, { en: "Name starts with a dot: `.bashrc`", nl: "Naam begint met een punt: `.bashrc`" }, { en: "A *hidden* mark on the file", nl: "Een *verborgen*-kenmerk op het bestand" }, { en: "A dot, or a hidden mark", nl: "Een punt, of een verborgen-kenmerk" }],
          [{ en: "End of a line in a text file", nl: "Einde van een regel in een tekstbestand" }, "LF", "CR LF", "LF"],
          [{ en: "Programs", nl: "Programma's" }, { en: "ELF files, often without extension", nl: "ELF-bestanden, vaak zonder extensie" }, { en: "`.exe` files (PE format)", nl: "`.exe`-bestanden (PE-formaat)" }, { en: "`.app` folders with a Mach-O file inside", nl: "`.app`-mappen met een Mach-O-bestand erin" }],
          [{ en: "Administrator", nl: "Beheerder" }, { en: "`root`, via `sudo`", nl: "`root`, via `sudo`" }, { en: "Administrator, via \"Run as administrator\"", nl: "Administrator, via \"Als administrator uitvoeren\"" }, { en: "`root`, via `sudo`", nl: "`root`, via `sudo`" }],
        ],
      },
    },
    {
      note: {
        kind: "careful",
        en: "A program written for Windows (`.exe`) does not run on Linux or macOS, even on the same processor. The file format is different, and so are the system calls it makes to the kernel. Topic 3 shows why.",
        nl: "Een programma voor Windows (`.exe`) draait niet op Linux of macOS, zelfs niet op dezelfde processor. Het bestandsformaat is anders, en de system calls die het aan de kernel doet ook. Onderwerp 3 laat zien waarom.",
      },
    },

    {
      quiz: [
        {
          q: { en: "Which file manager belongs to macOS?", nl: "Welk bestandsbeheer hoort bij macOS?" },
          options: ["File Explorer", "Finder", "Nautilus"],
          answer: 1,
          explain: { en: "Finder on macOS, File Explorer on Windows, Files (Nautilus) on Ubuntu.", nl: "Finder op macOS, Verkenner (File Explorer) op Windows, Bestanden (Nautilus) op Ubuntu." },
        },
        {
          q: { en: "On which system are `Report.txt` and `report.txt` two different files?", nl: "Op welk systeem zijn `Report.txt` en `report.txt` twee verschillende bestanden?" },
          options: ["Linux", "Windows", "macOS"],
          answer: 0,
          explain: { en: "Linux file systems are case sensitive [@wslcase]. Windows and macOS keep the capitals you type, but ignore them when looking a name up.", nl: "Bestandssystemen van Linux letten op hoofdletters [@wslcase]. Windows en macOS bewaren de hoofdletters die je typt, maar negeren ze bij het opzoeken." },
        },
        {
          q: { en: "Why do the terminals of Linux and macOS look so alike?", nl: "Waarom lijken de terminals van Linux en macOS zo op elkaar?" },
          options: [{ en: "They use the same kernel", nl: "Ze gebruiken dezelfde kernel" }, { en: "Both come from Unix", nl: "Allebei komen ze van Unix" }, { en: "Apple copied Ubuntu", nl: "Apple heeft Ubuntu nagemaakt" }],
          answer: 1,
          explain: { en: "Their kernels are different (Linux and XNU), but both follow the Unix tradition: the same commands, the same `/` paths.", nl: "Hun kernels verschillen (Linux en XNU), maar allebei volgen ze de Unix-traditie: dezelfde opdrachten, dezelfde `/`-paden." },
        },
      ],
    },
  ],
});
