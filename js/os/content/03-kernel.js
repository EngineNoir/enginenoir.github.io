/* content/03-kernel.js: topic 3, user space, kernel space and system calls. */
window.OS = window.OS || {};
OS.topics = OS.topics || [];

OS.topics.push({
  id: "kernel",
  title: { en: "User space and kernel space", nl: "Gebruikersruimte en kernelruimte" },
  minutes: 30,
  summary: { en: "Two worlds in one computer, and the system calls between them.", nl: "Twee werelden in één computer, en de system calls ertussen." },
  intro: {
    en: "Inside every computer there are two worlds. Your programs live in **user space**, where they are only allowed to do safe things. The kernel lives in **kernel space**, where everything is allowed. The only way across is a **system call**.",
    nl: "In elke computer zijn twee werelden. Je programma's wonen in de **gebruikersruimte**, waar ze alleen veilige dingen mogen doen. De kernel woont in de **kernelruimte**, waar alles mag. De enige weg ertussen is een **system call**.",
  },
  blocks: [
    { h: { en: "Two modes of the processor", nl: "Twee standen van de processor" } },
    {
      p: {
        en: "The processor itself has a switch with (at least) two positions. In **user mode** some instructions are forbidden: talking to devices, changing the page tables, turning off interrupts. In **kernel mode** everything is allowed. On x86 processors these are called *ring 3* and *ring 0*; on ARM (Apple silicon, phones) *EL0* and *EL1* [@intelsdm; @armel].",
        nl: "De processor zelf heeft een schakelaar met (minstens) twee standen. In **gebruikersmodus** zijn sommige instructies verboden: met apparaten praten, de paginatabellen veranderen, interrupts uitzetten. In **kernelmodus** mag alles. Op x86-processors heten die *ring 3* en *ring 0*; op ARM (Apple silicon, telefoons) *EL0* en *EL1* [@intelsdm; @armel].",
      },
    },
    {
      table: {
        head: ["", { en: "User space", nl: "Gebruikersruimte" }, { en: "Kernel space", nl: "Kernelruimte" }],
        rows: [
          [{ en: "Who runs there", nl: "Wie draait er" }, { en: "Your programs, libraries, services, the desktop", nl: "Je programma's, bibliotheken, diensten, het bureaublad" }, { en: "The kernel and the drivers", nl: "De kernel en de drivers" }],
          [{ en: "Processor mode", nl: "Stand van de processor" }, { en: "User mode (ring 3 / EL0)", nl: "Gebruikersmodus (ring 3 / EL0)" }, { en: "Kernel mode (ring 0 / EL1)", nl: "Kernelmodus (ring 0 / EL1)" }],
          [{ en: "Memory", nl: "Geheugen" }, { en: "Each program sees only its own memory", nl: "Elk programma ziet alleen zijn eigen geheugen" }, { en: "Can see all memory", nl: "Kan al het geheugen zien" }],
          [{ en: "Hardware", nl: "Hardware" }, { en: "Not directly: only by asking the kernel", nl: "Niet rechtstreeks: alleen door het de kernel te vragen" }, { en: "Directly, through drivers", nl: "Rechtstreeks, via drivers" }],
          [{ en: "When it crashes", nl: "Als het crasht" }, { en: "Only that program stops", nl: "Alleen dat programma stopt" }, { en: "The whole computer stops: kernel panic or blue screen", nl: "De hele computer stopt: kernel panic of blauw scherm" }],
        ],
      },
    },

    { h: { en: "System calls", nl: "System calls" } },
    {
      p: {
        en: "A **system call** is a request from a program to the kernel: \"open this file\", \"give me more memory\", \"start this program\". Each kind of request has a **number** [@syscall2]. The kernel keeps a **lookup table** from number to the piece of kernel code that handles it.",
        nl: "Een **system call** is een verzoek van een programma aan de kernel: \"open dit bestand\", \"geef me meer geheugen\", \"start dit programma\". Elk soort verzoek heeft een **nummer** [@syscall2]. De kernel houdt een **opzoektabel** bij van nummer naar het stuk kernelcode dat het afhandelt.",
      },
    },
    {
      widget: "syscall",
      title: { en: "Follow a system call", nl: "Volg een system call" },
      tryThis: [
        { en: "Step through *A program prints text*. In which steps is the processor in kernel mode?", nl: "Loop door *Een programma print tekst*. In welke stappen staat de processor in kernelmodus?" },
        { en: "Switch between Linux, Windows and macOS. The steps stay the same; only the names and numbers change.", nl: "Wissel tussen Linux, Windows en macOS. De stappen blijven hetzelfde; alleen de namen en nummers veranderen." },
        { en: "Look at *A program uses memory that is not its own*. Who decides that the program must stop?", nl: "Bekijk *Een programma gebruikt geheugen dat niet van hem is*. Wie beslist dat het programma moet stoppen?" },
        { en: "In *You press a key* the program did not ask anything. What started the switch to kernel mode?", nl: "Bij *Je drukt op een toets* vroeg het programma niets. Wat zette de overstap naar kernelmodus in gang?" },
      ],
    },
    {
      note: {
        kind: "think",
        en: "This explains why a Windows program does not run on Linux. Even if the processor understands the instructions, the program asks for `NtWriteFile` with a Windows number, and the Linux kernel's table has something else at that number. Tools like *Wine* translate these requests [@wine].",
        nl: "Dit verklaart waarom een Windows-programma niet op Linux draait. Ook al begrijpt de processor de instructies, het programma vraagt om `NtWriteFile` met een Windows-nummer, en in de tabel van de Linux-kernel staat op dat nummer iets anders. Programma's als *Wine* vertalen deze verzoeken [@wine].",
      },
    },
    {
      table: {
        caption: { en: "Some real system call numbers", nl: "Enkele echte system-call-nummers" },
        head: [{ en: "Request", nl: "Verzoek" }, "Linux (x86-64)", "macOS", "Windows"],
        rows: [
          [{ en: "read from a file", nl: "lezen uit een bestand" }, "`read` = 0", "`read` = 3", { en: "`NtReadFile`, number differs per version", nl: "`NtReadFile`, nummer verschilt per versie" }],
          [{ en: "write to a file", nl: "schrijven naar een bestand" }, "`write` = 1", "`write` = 4", "`NtWriteFile`"],
          [{ en: "open a file", nl: "een bestand openen" }, "`openat` = 257", "`open` = 5", "`NtCreateFile`"],
          [{ en: "start a program", nl: "een programma starten" }, "`execve` = 59", "`posix_spawn` = 244", "`NtCreateUserProcess`"],
          [{ en: "stop this program", nl: "dit programma stoppen" }, "`exit` = 60", "`exit` = 1", "`NtTerminateProcess`"],
        ],
      },
    },
    {
      note: {
        kind: "tip",
        en: "Windows changes its numbers with almost every version [@j00ru]. That is fine, because programs never use them directly: they always go through `ntdll.dll`, which knows the right numbers. On Linux the numbers never change, so old programs keep working [@noregress].",
        nl: "Windows verandert zijn nummers bij bijna elke versie [@j00ru]. Dat geeft niet, want programma's gebruiken ze nooit rechtstreeks: ze gaan altijd via `ntdll.dll`, die de juiste nummers kent. Op Linux veranderen de nummers nooit, zodat oude programma's blijven werken [@noregress].",
      },
    },

    { h: { en: "Three ways to build a kernel", nl: "Drie manieren om een kernel te bouwen" } },
    {
      table: {
        head: [{ en: "Design", nl: "Ontwerp" }, { en: "Idea", nl: "Idee" }, { en: "Who", nl: "Wie" }],
        rows: [
          [{ en: "Monolithic", nl: "Monolithisch" }, { en: "Everything (file systems, drivers, network) in kernel space. Fast, but a bad driver can crash everything. Drivers can be loaded as *modules*.", nl: "Alles (bestandssystemen, drivers, netwerk) in de kernelruimte. Snel, maar een slechte driver kan alles laten crashen. Drivers kunnen als *modules* worden geladen." }, "Linux"],
          [{ en: "Microkernel", nl: "Microkernel" }, { en: "Only the bare minimum in kernel space; drivers and file systems are separate programs in user space. Safer, but more switching.", nl: "Alleen het hoognodige in de kernelruimte; drivers en bestandssystemen zijn aparte programma's in de gebruikersruimte. Veiliger, maar meer heen en weer." }, { en: "Mach (in part), MINIX, QNX [@tanenbaum2014]", nl: "Mach (deels), MINIX, QNX [@tanenbaum2014]" }],
          [{ en: "Hybrid", nl: "Hybride" }, { en: "A mix: microkernel ideas, but most parts still in kernel space for speed.", nl: "Een mengvorm: ideeën van een microkernel, maar de meeste delen toch in de kernelruimte, voor de snelheid." }, { en: "Windows NT, XNU (Mach + BSD) of macOS [@applekernel; @wininternals]", nl: "Windows NT, XNU (Mach + BSD) van macOS [@applekernel; @wininternals]" }],
        ],
      },
    },

    { h: { en: "When the kernel itself stops", nl: "Als de kernel zelf stopt" } },
    {
      p: {
        en: "A program that crashes only takes itself down. But some processes are so important that the kernel cannot go on without them. Try it in the simulation, safely.",
        nl: "Een programma dat crasht, neemt alleen zichzelf mee. Maar sommige processen zijn zo belangrijk dat de kernel zonder ze niet verder kan. Probeer het in de simulatie, zonder gevaar.",
      },
    },
    {
      desktop: "linux",
      title: { en: "Stop a process that matters", nl: "Stop een proces dat ertoe doet" },
      tryThis: [
        { en: "Linux: open the Terminal and type `kill 1`. Then `sudo kill 1`. What is the difference?", nl: "Linux: open de Terminal en typ `kill 1`. Daarna `sudo kill 1`. Wat is het verschil?" },
        { en: "Windows: open Task Manager, choose `csrss.exe` and end it.", nl: "Windows: open Taakbeheer, kies `csrss.exe` en beëindig het." },
        { en: "macOS: in the Terminal type `sudo killall WindowServer`. Is that a crash of the kernel?", nl: "macOS: typ in de Terminal `sudo killall WindowServer`. Is dat een crash van de kernel?" },
        { en: "Try to end `kthreadd` (Linux) or `kernel_task` (macOS). Why does that not work at all?", nl: "Probeer `kthreadd` (Linux) of `kernel_task` (macOS) te beëindigen. Waarom lukt dat helemaal niet?" },
        { en: "Type `uname -r` on Ubuntu, Fedora and Arch (choose the *Distro* above the screen). All three run the Linux kernel, but each distro builds its own version of it.", nl: "Typ `uname -r` op Ubuntu, Fedora en Arch (kies de *Distributie* boven het scherm). Alle drie draaien de Linux-kernel, maar elke distributie bouwt er een eigen versie van." },
      ],
    },

    {
      quiz: [
        {
          q: { en: "What happens to the processor during a system call?", nl: "Wat gebeurt er met de processor tijdens een system call?" },
          options: [{ en: "It switches from user mode to kernel mode", nl: "Hij schakelt van gebruikersmodus naar kernelmodus" }, { en: "It restarts", nl: "Hij start opnieuw op" }, { en: "Nothing, the program runs the kernel code itself", nl: "Niets, het programma voert de kernelcode zelf uit" }],
          answer: 0,
          explain: { en: "One instruction (`syscall`, `svc`) switches to kernel mode and jumps to a fixed place in the kernel. The program cannot pick where.", nl: "Eén instructie (`syscall`, `svc`) schakelt naar kernelmodus en springt naar een vaste plek in de kernel. Het programma kan niet kiezen waarheen." },
        },
        {
          q: { en: "A text editor crashes. What happens?", nl: "Een teksteditor crasht. Wat gebeurt er?" },
          options: [{ en: "A blue screen", nl: "Een blauw scherm" }, { en: "Only the editor stops", nl: "Alleen de editor stopt" }, { en: "All programs stop", nl: "Alle programma's stoppen" }],
          answer: 1,
          explain: { en: "The editor lives in user space with its own memory. The kernel ends it and the rest goes on.", nl: "De editor woont in de gebruikersruimte met zijn eigen geheugen. De kernel beëindigt hem en de rest gaat door." },
        },
        {
          q: { en: "What does the system call table contain?", nl: "Wat staat er in de system-call-tabel?" },
          options: [{ en: "A list of running programs", nl: "Een lijst met draaiende programma's" }, { en: "For each number, the kernel function that handles it", nl: "Per nummer de kernelfunctie die het afhandelt" }, { en: "The files on the disk", nl: "De bestanden op de schijf" }],
          answer: 1,
          explain: { en: "It is a lookup table: number in, handler out. Linux calls it `sys_call_table`, Windows the SSDT, macOS `sysent`.", nl: "Het is een opzoektabel: nummer erin, afhandeling eruit. Linux noemt hem `sys_call_table`, Windows de SSDT, macOS `sysent`." },
        },
        {
          q: { en: "Which kernel design puts drivers in user space?", nl: "Welk kernelontwerp zet drivers in de gebruikersruimte?" },
          options: [{ en: "Monolithic", nl: "Monolithisch" }, { en: "Microkernel", nl: "Microkernel" }, { en: "Hybrid", nl: "Hybride" }],
          answer: 1,
          explain: { en: "A microkernel keeps only the minimum in kernel space. A crashing driver is then just a crashing program.", nl: "Een microkernel houdt alleen het minimum in de kernelruimte. Een crashende driver is dan gewoon een crashend programma." },
        },
      ],
    },
  ],
});
