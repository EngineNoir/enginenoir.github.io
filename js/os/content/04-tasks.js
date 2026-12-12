/* content/04-tasks.js: topic 4, task management: processes, the process table, the scheduler. */
window.OS = window.OS || {};
OS.topics = OS.topics || [];

OS.topics.push({
  id: "tasks",
  title: { en: "Task management", nl: "Taakbeheer" },
  minutes: 30,
  summary: { en: "Processes, the process table, the scheduler and the task manager.", nl: "Processen, de procestabel, de planner en taakbeheer." },
  intro: {
    en: "Your computer runs hundreds of programs at once, but it has only a few processor cores. The kernel makes this work by giving each program short turns, very fast, one after the other.",
    nl: "Je computer draait honderden programma's tegelijk, maar hij heeft maar een paar processorkernen. De kernel laat dat werken door elk programma korte beurten te geven, heel snel, na elkaar.",
  },
  blocks: [
    { h: { en: "Program and process", nl: "Programma en proces" } },
    {
      p: {
        en: "A **program** is a file on the disk. A **process** is a program that is running: the code, plus its own memory, its open files and its place in the queue. Start the text editor twice, and you have one program but two processes.",
        nl: "Een **programma** is een bestand op de schijf. Een **proces** is een programma dat draait: de code, plus een eigen stuk geheugen, de geopende bestanden en een plek in de wachtrij. Start de teksteditor twee keer, en je hebt één programma maar twee processen.",
      },
    },
    {
      p: {
        en: "For every process the kernel keeps a row in the **process table** (the rows are often called *process control blocks*) [@ostep]. It holds, among other things:",
        nl: "Voor elk proces houdt de kernel een regel bij in de **procestabel** (de regels heten vaak *process control blocks*) [@ostep]. Daarin staat onder meer:",
      },
    },
    {
      list: [
        { en: "the **PID**: the process number", nl: "de **PID**: het procesnummer" },
        { en: "the **owner**: which user started it (and so what it may do)", nl: "de **eigenaar**: welke gebruiker het startte (en dus wat het mag)" },
        { en: "the **state**: running, ready (waiting for a turn) or waiting (for the disk, the network, a key)", nl: "de **toestand**: draait, klaar (wacht op een beurt) of wacht (op de schijf, het netwerk, een toets)" },
        { en: "the **saved registers**: where it was when its turn ended, so it can continue exactly there", nl: "de **opgeslagen registers**: waar het was toen de beurt afliep, zodat het precies daar verder kan" },
        { en: "its **page table** (topic 6) and its **file descriptor table** (topic 7)", nl: "zijn **paginatabel** (onderwerp 6) en zijn **tabel met bestandsdescriptoren** (onderwerp 7)" },
        { en: "its **parent**: the process that started it", nl: "zijn **ouder**: het proces dat het startte" },
      ],
    },
    {
      note: {
        en: "Every process has a parent, all the way back to the first one. On Linux that is `systemd` (PID 1), on macOS `launchd` (PID 1) [@systemd; @launchd; @wininternals]. On Windows `System` (PID 4) starts `smss.exe`, which starts the rest. The kernel itself appears in the list too: `kthreadd`, `kernel_task` and `System`.",
        nl: "Elk proces heeft een ouder, helemaal terug tot het eerste. Op Linux is dat `systemd` (PID 1), op macOS `launchd` (PID 1) [@systemd; @launchd; @wininternals]. Op Windows start `System` (PID 4) het proces `smss.exe`, dat de rest start. De kernel zelf staat ook in de lijst: `kthreadd`, `kernel_task` en `System`.",
      },
    },

    { h: { en: "The scheduler", nl: "De planner" } },
    {
      p: {
        en: "The **scheduler** is the part of the kernel that decides who runs next. A **timer** in the hardware interrupts the processor many times per second; each time, the scheduler checks whether the current process has had its turn. Switching from one process to another is called a **context switch** [@ostep].",
        nl: "De **planner** (*scheduler*) is het deel van de kernel dat beslist wie er nu draait. Een **timer** in de hardware onderbreekt de processor vele keren per seconde; elke keer kijkt de planner of het huidige proces zijn beurt heeft gehad. Overstappen van het ene proces naar het andere heet een **contextwissel** [@ostep].",
      },
    },
    {
      widget: "scheduler",
      title: { en: "Plan the processor", nl: "Plan de processor" },
      tryThis: [
        { en: "Play *first come, first served* to the end. How long did Editor have to wait for a job of only 1 unit?", nl: "Speel *wie eerst komt, eerst maalt* tot het eind. Hoe lang moest Editor wachten voor een klus van maar 1 eenheid?" },
        { en: "Now try *round robin*. Which processes win, which lose? Compare the average waiting time.", nl: "Probeer nu *round robin*. Welke processen winnen, welke verliezen? Vergelijk de gemiddelde wachttijd." },
        { en: "With *priority*: what happens to Backup (priority 4)? This is called *starvation*.", nl: "Met *prioriteit*: wat gebeurt er met Back-up (prioriteit 4)? Dit heet *uithongering* (starvation)." },
        { en: "Switch to 2 cores. Does every process get done twice as fast?", nl: "Zet het op 2 kernen. Is elk proces nu twee keer zo snel klaar?" },
      ],
    },
    {
      table: {
        caption: { en: "The real schedulers", nl: "De echte planners" },
        head: ["", { en: "How it decides", nl: "Hoe hij beslist" }],
        rows: [
          ["Linux", { en: "**EEVDF** (since 2023, before that CFS): every process should get its fair share of time; whoever had least so far, and has an early deadline, goes first [@eevdf]. `nice` values from −20 to 19 change the share.", nl: "**EEVDF** (sinds 2023, daarvoor CFS): elk proces hoort zijn eerlijke deel van de tijd te krijgen; wie tot nu toe het minst had, en een vroege deadline heeft, gaat eerst [@eevdf]. `nice`-waarden van −20 tot 19 veranderen het deel." }],
          ["Windows", { en: "**Priorities** from 0 to 31; the highest ready one always runs, in turns (quanta) with others at the same level [@winprio]. The window in front gets a small boost, so it feels fast.", nl: "**Prioriteiten** van 0 tot 31; de hoogste die klaar is draait altijd, in beurten (quanta) met anderen op hetzelfde niveau [@winprio]. Het venster op de voorgrond krijgt een klein duwtje, zodat het snel aanvoelt." }],
          ["macOS", { en: "**Priority bands**, filled by *quality of service* classes: user-interactive work first, background work last [@appleqos; @appleperf]. On Apple silicon, background work goes to the slower, energy-saving cores.", nl: "**Prioriteitsbanden**, gevuld via *quality of service*-klassen: werk waar de gebruiker op wacht eerst, achtergrondwerk als laatste [@appleqos; @appleperf]. Op Apple silicon gaat achtergrondwerk naar de tragere, zuinige kernen." }],
        ],
      },
    },

    { h: { en: "The task manager", nl: "Taakbeheer" } },
    {
      p: {
        en: "The task manager is a normal program that shows the process table. When you click *End task*, it asks the kernel, with a system call, to stop that process. The kernel checks first: is it your process, or are you an administrator?",
        nl: "Taakbeheer is een gewoon programma dat de procestabel laat zien. Als je op *Taak beëindigen* klikt, vraagt het met een system call aan de kernel om dat proces te stoppen. De kernel controleert eerst: is het jouw proces, of ben je beheerder?",
      },
    },
    {
      table: {
        head: ["", "Linux", "Windows", "macOS"],
        rows: [
          [{ en: "Program", nl: "Programma" }, "System Monitor", "Task Manager", "Activity Monitor"],
          [{ en: "Open it", nl: "Openen" }, { en: "Search for *System Monitor*", nl: "Zoek *Systeemmonitor*" }, "`Ctrl` + `Shift` + `Esc`", { en: "Spotlight (`⌘` + `Space`): *Activity Monitor*", nl: "Spotlight (`⌘` + `spatie`): *Activiteitenweergave*" }],
          [{ en: "Quick: stop a frozen app", nl: "Snel: een vastgelopen app stoppen" }, { en: "`xkill`, or the dialog *Force Quit*", nl: "`xkill`, of het venster *Geforceerd afsluiten*" }, { en: "Task Manager, *End task*", nl: "Taakbeheer, *Taak beëindigen*" }, "`⌘` + `⌥` + `Esc` (Force Quit)"],
          [{ en: "In the terminal: list", nl: "In de terminal: lijst" }, "`ps aux`, `top`", "`Get-Process`, `tasklist`", "`ps aux`, `top`"],
          [{ en: "In the terminal: stop", nl: "In de terminal: stoppen" }, "`kill <PID>`", "`Stop-Process -Id <PID>`", "`kill <PID>`"],
          [{ en: "Process numbers", nl: "Procesnummers" }, { en: "Counting up: 2401, 2402, …", nl: "Oplopend: 2401, 2402, …" }, { en: "Steps of 4: 5120, 5124, …", nl: "Stappen van 4: 5120, 5124, …" }, { en: "Counting up", nl: "Oplopend" }],
        ],
      },
    },
    {
      desktop: "windows",
      title: { en: "End a process", nl: "Beëindig een proces" },
      missions: ["kill"],
      tryThis: [
        { en: "Open the text editor, then the task manager. Find the editor's PID. Is it the same in the terminal (`Get-Process`, `ps aux`)?", nl: "Open de teksteditor, dan taakbeheer. Zoek de PID van de editor. Is die in de terminal hetzelfde (`Get-Process`, `ps aux`)?" },
        { en: "Open the terminal and look in the task manager: the terminal is two processes (the window and the shell). End the shell process.", nl: "Open de terminal en kijk in taakbeheer: de terminal is twee processen (het venster en de shell). Beëindig het shellproces." },
        { en: "Windows: end `explorer.exe`. What disappears, and what comes back by itself? Then do the same with Finder on macOS.", nl: "Windows: beëindig `explorer.exe`. Wat verdwijnt er, en wat komt er vanzelf terug? Doe daarna hetzelfde met Finder op macOS." },
        { en: "Linux: in System Monitor choose *All processes*, and try to end one that belongs to `root`.", nl: "Linux: kies in Systeemmonitor *Alle processen*, en probeer er een te stoppen die van `root` is." },
      ],
    },

    {
      quiz: [
        {
          q: { en: "You start the same program three times. How many processes are there?", nl: "Je start hetzelfde programma drie keer. Hoeveel processen zijn er?" },
          options: ["1", "3", { en: "It depends on the size of the program", nl: "Dat hangt af van de grootte van het programma" }],
          answer: 1,
          explain: { en: "One program file, three running copies. Each has its own PID and its own memory.", nl: "Eén programmabestand, drie draaiende kopieën. Elk heeft een eigen PID en een eigen geheugen." },
        },
        {
          q: { en: "What makes the scheduler run, even if no program asks for it?", nl: "Waardoor gaat de planner aan de slag, ook als geen programma erom vraagt?" },
          options: [{ en: "The task manager", nl: "Taakbeheer" }, { en: "A timer interrupt", nl: "Een timer-interrupt" }, { en: "The user pressing a key", nl: "De gebruiker die op een toets drukt" }],
          answer: 1,
          explain: { en: "The hardware timer interrupts the processor many times per second, and the kernel gets control back.", nl: "De timer in de hardware onderbreekt de processor vele keren per seconde, en de kernel krijgt de controle terug." },
        },
        {
          q: { en: "A process is waiting for data from the disk. What is its state?", nl: "Een proces wacht op gegevens van de schijf. Wat is zijn toestand?" },
          options: [{ en: "Running", nl: "Draait" }, { en: "Ready", nl: "Klaar" }, { en: "Waiting (blocked)", nl: "Wacht (geblokkeerd)" }],
          answer: 2,
          explain: { en: "It cannot use the processor until the disk is done, so the scheduler skips it. *Ready* means: could run, waiting for a turn.", nl: "Het kan de processor niet gebruiken tot de schijf klaar is, dus de planner slaat het over. *Klaar* betekent: zou kunnen draaien, wacht op een beurt." },
        },
        {
          q: { en: "Which rule can make an unimportant process wait forever?", nl: "Welke regel kan een onbelangrijk proces eeuwig laten wachten?" },
          options: [{ en: "Round robin", nl: "Round robin" }, { en: "Strict priority", nl: "Strikte prioriteit" }, { en: "First come, first served", nl: "Wie eerst komt, eerst maalt" }],
          answer: 1,
          explain: { en: "If more important work keeps coming, the low one never gets a turn. Real schedulers slowly raise the priority of processes that waited long [@ostep].", nl: "Als er steeds belangrijker werk bijkomt, krijgt het lage proces nooit een beurt. Echte planners verhogen langzaam de prioriteit van processen die lang wachten [@ostep]." },
        },
      ],
    },
    {
      commands: [
        { task: { en: "Show the running processes", nl: "Laat de draaiende processen zien" }, linux: ["ps aux", "ps", "ps -e", "ps -ef", "top"], windows: ["Get-Process", "ps", "gps", "tasklist"], macos: ["ps aux", "ps", "ps -e", "ps -ef", "top"] },
        { task: { en: "Stop process 2412", nl: "Stop proces 2412" }, linux: ["kill 2412", "kill -9 2412", "kill -15 2412"], windows: ["Stop-Process -Id 2412", "Stop-Process 2412", "kill 2412", "spps -Id 2412", "taskkill /PID 2412"], macos: ["kill 2412", "kill -9 2412", "kill -15 2412"] },
      ],
      title: { en: "Processes in the terminal", nl: "Processen in de terminal" },
    },
  ],
});
