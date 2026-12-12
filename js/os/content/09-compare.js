/* content/09-compare.js: topic 9, exercises and tips to find your way in all three systems. */
window.OS = window.OS || {};
OS.topics = OS.topics || [];

OS.topics.push({
  id: "compare",
  title: { en: "Find your way: tips and exercises", nl: "Je weg vinden: tips en oefeningen" },
  minutes: 30,
  summary: { en: "Shortcuts, commands and tasks to do on all three systems.", nl: "Sneltoetsen, opdrachten en klussen om op alle drie de systemen te doen." },
  intro: {
    en: "You know what an operating system does inside. Now practise using all three, and learn to spot the differences quickly. A good habit: when you sit down at a strange computer, first find the **terminal**, the **file manager** and the **task manager**.",
    nl: "Je weet wat een besturingssysteem van binnen doet. Oefen nu met alle drie, en leer de verschillen snel te zien. Een goede gewoonte: als je achter een vreemde computer gaat zitten, zoek dan eerst de **terminal**, het **bestandsbeheer** en **taakbeheer**.",
  },
  blocks: [
    { h: { en: "Shortcuts", nl: "Sneltoetsen" } },
    {
      p: {
        en: "On macOS most shortcuts use `⌘` (Command) where Linux and Windows use `Ctrl`. `⌥` is the Option key (Alt). *Super* is the key with the Windows logo.",
        nl: "Op macOS gebruiken de meeste sneltoetsen `⌘` (Command) waar Linux en Windows `Ctrl` gebruiken. `⌥` is de Option-toets (Alt). *Super* is de toets met het Windows-logo.",
      },
    },
    {
      table: {
        head: [{ en: "Do this", nl: "Doe dit" }, "Linux (Ubuntu)", "Windows", "macOS"],
        rows: [
          [{ en: "Copy / paste", nl: "Kopiëren / plakken" }, "`Ctrl` + `C` / `V`", "`Ctrl` + `C` / `V`", "`⌘` + `C` / `V`"],
          [{ en: "Copy in the terminal", nl: "Kopiëren in de terminal" }, "`Ctrl` + `Shift` + `C`", "`Ctrl` + `C` " + "(*)", "`⌘` + `C`"],
          [{ en: "Search and start a program", nl: "Een programma zoeken en starten" }, "`Super`", "`Win`", "`⌘` + `Space`"],
          [{ en: "Switch between programs", nl: "Wisselen tussen programma's" }, "`Alt` + `Tab`", "`Alt` + `Tab`", "`⌘` + `Tab`"],
          [{ en: "Open the terminal", nl: "De terminal openen" }, "`Ctrl` + `Alt` + `T`", "`Win` + `X`, `I`", { en: "`⌘` + `Space`, type *Terminal*", nl: "`⌘` + `spatie`, typ *Terminal*" }],
          [{ en: "Open the file manager", nl: "Het bestandsbeheer openen" }, "`Super` + `E`", "`Win` + `E`", { en: "Click Finder in the Dock", nl: "Klik op Finder in het Dock" }],
          [{ en: "Show hidden files", nl: "Verborgen bestanden tonen" }, "`Ctrl` + `H`", { en: "*View → Show → Hidden items*", nl: "*Weergave → Weergeven → Verborgen items*" }, "`⌘` + `Shift` + `.`"],
          [{ en: "Task manager / force quit", nl: "Taakbeheer / geforceerd stoppen" }, { en: "Search *System Monitor*", nl: "Zoek *Systeemmonitor*" }, "`Ctrl` + `Shift` + `Esc`", "`⌘` + `⌥` + `Esc`"],
          [{ en: "Close the window / the program", nl: "Venster / programma sluiten" }, "`Ctrl` + `W` / `Ctrl` + `Q`", "`Ctrl` + `W` / `Alt` + `F4`", "`⌘` + `W` / `⌘` + `Q`"],
          [{ en: "Lock the screen", nl: "Het scherm vergrendelen" }, "`Super` + `L`", "`Win` + `L`", "`Ctrl` + `⌘` + `Q`"],
          [{ en: "Screenshot of a part", nl: "Schermafbeelding van een deel" }, "`Print Screen`", "`Win` + `Shift` + `S`", "`⌘` + `Shift` + `4`"],
          [{ en: "Settings", nl: "Instellingen" }, { en: "Search *Settings*", nl: "Zoek *Instellingen*" }, "`Win` + `I`", { en: "Apple menu → *System Settings*", nl: "Apple-menu → *Systeeminstellingen*" }],
        ],
      },
    },
    {
      p: {
        en: "(*) In the Windows Terminal `Ctrl` + `C` copies when text is selected, and stops the running command when nothing is. On Linux and macOS, `Ctrl` + `C` in a terminal always means *stop*.",
        nl: "(*) In Windows Terminal kopieert `Ctrl` + `C` als er tekst geselecteerd is, en stopt het de lopende opdracht als er niets geselecteerd is. Op Linux en macOS betekent `Ctrl` + `C` in een terminal altijd *stop*.",
      },
    },
    {
      note: {
        kind: "tip",
        en: "Lost on a strange system? Use its search: `Super`, `Win` or `⌘` + `Space`, and type what you want (*terminal*, *settings*, *task*). All three are built to be found this way.",
        nl: "Verdwaald op een vreemd systeem? Gebruik de zoekfunctie: `Super`, `Win` of `⌘` + `spatie`, en typ wat je zoekt (*terminal*, *instellingen*, *taak*). Alle drie zijn gemaakt om zo gevonden te worden.",
      },
    },

    { h: { en: "Terminal: three dialects", nl: "Terminal: drie dialecten" } },
    {
      p: {
        en: "bash (Linux) and zsh (macOS) are almost the same. PowerShell uses long names in the form *Verb-Noun* (`Get-ChildItem`), but knows many short Unix names as **aliases** (`ls`, `cd`, `cat`) [@psaliases]. Watch out: an alias only looks the same. `ls -a` does not work in PowerShell, because its options are different (`ls -Force`).",
        nl: "bash (Linux) en zsh (macOS) zijn bijna hetzelfde. PowerShell gebruikt lange namen in de vorm *Werkwoord-Zelfstandignaamwoord* (`Get-ChildItem`), maar kent veel korte Unix-namen als **alias** (`ls`, `cd`, `cat`) [@psaliases]. Let op: een alias lijkt alleen hetzelfde. `ls -a` werkt niet in PowerShell, omdat de opties anders zijn (`ls -Force`).",
      },
    },
    {
      table: {
        head: [{ en: "Task", nl: "Klus" }, "bash / zsh", "PowerShell", "cmd.exe (old)"],
        rows: [
          [{ en: "Where am I?", nl: "Waar ben ik?" }, "`pwd`", "`Get-Location`", "`cd`"],
          [{ en: "What is here?", nl: "Wat staat hier?" }, "`ls -la`", "`Get-ChildItem -Force`", "`dir /a`"],
          [{ en: "Show a file", nl: "Een bestand tonen" }, "`cat file`", "`Get-Content file`", "`type file`"],
          [{ en: "Copy / move / delete", nl: "Kopiëren / verplaatsen / verwijderen" }, "`cp` / `mv` / `rm`", "`Copy-Item` / `Move-Item` / `Remove-Item`", "`copy` / `move` / `del`"],
          [{ en: "Running programs", nl: "Draaiende programma's" }, "`ps aux`", "`Get-Process`", "`tasklist`"],
          [{ en: "Find text in output", nl: "Tekst zoeken in uitvoer" }, "`… | grep word`", "`… | Select-String word`", "`… | findstr word`"],
          [{ en: "Help for a command", nl: "Hulp bij een opdracht" }, "`man ls`", "`Get-Help Get-ChildItem`", "`dir /?`"],
          [{ en: "Become administrator", nl: "Beheerder worden" }, "`sudo …`", { en: "Start as administrator", nl: "Starten als administrator" }, { en: "Start as administrator", nl: "Starten als administrator" }],
          [{ en: "Previous command", nl: "Vorige opdracht" }, { en: "`↑`, or `history`", nl: "`↑`, of `history`" }, { en: "`↑`, or `Get-History`", nl: "`↑`, of `Get-History`" }, "`↑`"],
          [{ en: "Complete a name", nl: "Een naam aanvullen" }, "`Tab`", "`Tab`", "`Tab`"],
        ],
      },
    },
    {
      commands: [
        { task: { en: "Show in which folder you are", nl: "Laat zien in welke map je bent" }, linux: ["pwd"], windows: ["Get-Location", "pwd", "gl"], macos: ["pwd"] },
        { task: { en: "List all files, also hidden ones", nl: "Toon alle bestanden, ook verborgen" }, linux: ["ls -a", "ls -la", "ls -al", "ls -A"], windows: ["Get-ChildItem -Force", "ls -Force", "dir -Force", "gci -Force"], macos: ["ls -a", "ls -la", "ls -al", "ls -A"] },
        { task: { en: "Show the running processes", nl: "Laat de draaiende processen zien" }, linux: ["ps aux", "ps", "ps -e", "ps -ef", "top"], windows: ["Get-Process", "ps", "gps", "tasklist"], macos: ["ps aux", "ps", "ps -e", "ps -ef", "top"] },
        { task: { en: "Show which kernel version runs", nl: "Laat zien welke kernelversie draait" }, linux: ["uname -r", "uname -a"], windows: ["cmd /c ver", "systeminfo", "Get-ComputerInfo"], macos: ["uname -r", "uname -a"] },
        { task: { en: "Show the disks", nl: "Laat de schijven zien" }, linux: ["lsblk", "df", "df -h"], windows: ["Get-PSDrive", "Get-PnpDevice"], macos: ["diskutil list", "df", "df -h"] },
        { task: { en: "Show who you are", nl: "Laat zien wie je bent" }, linux: ["whoami"], windows: ["whoami"], macos: ["whoami"] },
      ],
      title: { en: "Type the command for each system", nl: "Typ de opdracht voor elk systeem" },
    },

    { h: { en: "Two computers, one task", nl: "Twee computers, één klus" } },
    {
      p: {
        en: "Open the **[side-by-side comparison](#/compare/linux/windows)** and do every exercise below on both computers. For each one, write down: what was the same, and what was different (names, places, steps, messages)?",
        nl: "Open de **[vergelijking naast elkaar](#/compare/linux/windows)** en doe elke oefening hieronder op allebei de computers. Schrijf bij elke oefening op: wat was hetzelfde, en wat was anders (namen, plekken, stappen, meldingen)?",
      },
    },
    {
      list: [
        { en: "**Make, write, find.** Make a folder `test` in Documents with the file manager. Write a text in the editor and save it there. Then find the file with the terminal and show its contents.", nl: "**Maken, schrijven, vinden.** Maak met het bestandsbeheer een map `test` in Documents. Schrijf een tekst in de editor en sla die daar op. Zoek het bestand dan met de terminal en laat de inhoud zien." },
        { en: "**Capitals.** Make `Notes.txt` and then `notes.txt` in the same folder (in the terminal). How many files do you have?", nl: "**Hoofdletters.** Maak `Notes.txt` en daarna `notes.txt` in dezelfde map (in de terminal). Hoeveel bestanden heb je?" },
        { en: "**Hidden.** Find the hidden files in your home folder, both in the terminal and in the file manager. What are they for?", nl: "**Verborgen.** Zoek de verborgen bestanden in je thuismap, in de terminal en in het bestandsbeheer. Waar dienen ze voor?" },
        { en: "**Process hunt.** Open the editor. Find its PID in the task manager, then in the terminal. End it from the terminal.", nl: "**Procesjacht.** Open de editor. Zoek zijn PID in taakbeheer, en daarna in de terminal. Beëindig hem vanuit de terminal." },
        { en: "**Not allowed.** Try to make a file in the system folder (`/etc`, `C:\\Windows`, `/System`). Compare the error messages. How do you become administrator on each system?", nl: "**Mag niet.** Probeer een bestand te maken in de systeemmap (`/etc`, `C:\\Windows`, `/System`). Vergelijk de foutmeldingen. Hoe word je op elk systeem beheerder?" },
        { en: "**Shell restart.** End `explorer.exe` on Windows and Finder on macOS. Compare with ending `gnome-shell` on Linux.", nl: "**Shell herstart.** Beëindig `explorer.exe` op Windows en Finder op macOS. Vergelijk met het beëindigen van `gnome-shell` op Linux." },
        { en: "**Who am I?** Find, on both, the name of the computer, the kernel and its version, the file system and the driver of the disk.", nl: "**Wie ben ik?** Zoek op allebei de naam van de computer, de kernel en de versie, het bestandssysteem en de driver van de schijf." },
      ],
      ordered: true,
    },
    {
      desktop: "macos",
      title: { en: "All the missions", nl: "Alle opdrachten" },
      missions: true,
      tryThis: [
        { en: "Do all nine missions on one system, then press *Start again*, switch, and do them on the next.", nl: "Doe alle negen opdrachten op één systeem, druk dan op *Opnieuw beginnen*, wissel, en doe ze op het volgende." },
      ],
    },

    {
      quiz: [
        {
          q: { en: "In PowerShell you type `ls -a`. What happens?", nl: "In PowerShell typ je `ls -a`. Wat gebeurt er?" },
          options: [{ en: "It lists hidden files, like on Linux", nl: "Het toont verborgen bestanden, zoals op Linux" }, { en: "An error about the parameter `-a`", nl: "Een foutmelding over de parameter `-a`" }, { en: "Nothing", nl: "Niets" }],
          answer: 1,
          explain: { en: "`ls` is only another name for Get-ChildItem, and its options are not the Linux ones. PowerShell reads `-a` as the start of a longer parameter name (such as `-Attributes`) and complains. Use `-Force` to see hidden files.", nl: "`ls` is alleen een andere naam voor Get-ChildItem, en de opties zijn niet die van Linux. PowerShell leest `-a` als het begin van een langere parameternaam (zoals `-Attributes`) en klaagt. Gebruik `-Force` om verborgen bestanden te zien." },
        },
        {
          q: { en: "Which key do you use on a Mac where Windows uses `Ctrl` for copy and paste?", nl: "Welke toets gebruik je op een Mac waar Windows `Ctrl` gebruikt voor kopiëren en plakken?" },
          options: ["`⌥` (Option)", "`⌘` (Command)", "`Fn`"],
          answer: 1,
          explain: { en: "`⌘` + `C` and `⌘` + `V`. On a Mac `Ctrl` is used much less.", nl: "`⌘` + `C` en `⌘` + `V`. Op een Mac wordt `Ctrl` veel minder gebruikt." },
        },
        {
          q: { en: "What is the safest first step on a computer you do not know?", nl: "Wat is de veiligste eerste stap op een computer die je niet kent?" },
          options: [{ en: "Become administrator", nl: "Beheerder worden" }, { en: "Use the search to find the terminal, file manager and task manager", nl: "Met de zoekfunctie de terminal, het bestandsbeheer en taakbeheer vinden" }, { en: "Restart it", nl: "Hem opnieuw opstarten" }],
          answer: 1,
          explain: { en: "With those three you can see the files, the processes, and type commands, on any system.", nl: "Met die drie zie je de bestanden en de processen, en kun je opdrachten typen, op elk systeem." },
        },
      ],
    },
  ],
});
