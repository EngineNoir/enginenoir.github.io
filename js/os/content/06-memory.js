/* content/06-memory.js: topic 6, memory management: virtual memory, page tables, swapping. */
window.OS = window.OS || {};
OS.topics = OS.topics || [];

OS.topics.push({
  id: "memory",
  title: { en: "Memory management", nl: "Geheugenbeheer" },
  minutes: 30,
  summary: { en: "Virtual addresses, page tables, page faults and swapping.", nl: "Virtuele adressen, paginatabellen, paginafouten en swappen." },
  intro: {
    en: "Every process thinks it has the whole memory to itself, starting at address 0. That is an illusion the kernel builds with **page tables**. It keeps processes apart, and lets the computer use more memory than it really has.",
    nl: "Elk proces denkt dat het het hele geheugen voor zich alleen heeft, beginnend bij adres 0. Dat is een illusie die de kernel bouwt met **paginatabellen**. Zo houdt hij processen uit elkaar, en kan de computer meer geheugen gebruiken dan hij echt heeft.",
  },
  blocks: [
    { h: { en: "Virtual and physical addresses", nl: "Virtuele en fysieke adressen" } },
    {
      p: {
        en: "The addresses a program uses are **virtual**. The real place in the RAM chips is the **physical** address. Memory is cut into **pages** of the same size (4 KiB on most PCs, 16 KiB on Apple silicon) [@applearch]. For each process the kernel keeps a **page table**: page number → frame in RAM, plus what is allowed (read, write, run as code).",
        nl: "De adressen die een programma gebruikt zijn **virtueel**. De echte plek in de RAM-chips is het **fysieke** adres. Het geheugen is in **pagina's** van dezelfde grootte geknipt (4 KiB op de meeste pc's, 16 KiB op Apple silicon) [@applearch]. Per proces houdt de kernel een **paginatabel** bij: paginanummer → frame in het RAM, plus wat er mag (lezen, schrijven, als code uitvoeren).",
      },
    },
    {
      p: {
        en: "The translation happens on every memory access, so it is done by hardware: the **MMU** (memory management unit) in the processor [@ostep]. The kernel only fills in the tables. When something is wrong, the MMU calls the kernel with a **page fault**.",
        nl: "De vertaling gebeurt bij elke geheugentoegang, dus doet de hardware het: de **MMU** (geheugenbeheereenheid) in de processor [@ostep]. De kernel vult alleen de tabellen in. Als er iets niet klopt, roept de MMU de kernel aan met een **paginafout**.",
      },
    },
    {
      widget: "memory",
      title: { en: "Translate an address", nl: "Vertaal een adres" },
      tryThis: [
        { en: "Click the examples one by one. Which ones end in a crash, and which one does the kernel fix without the program noticing?", nl: "Klik de voorbeelden een voor een aan. Welke eindigen in een crash, en welke lost de kernel op zonder dat het programma iets merkt?" },
        { en: "Process A and B both use address `0x1044`. Do they end up in the same place in RAM? Now try `0x2044` for both.", nl: "Proces A en B gebruiken allebei adres `0x1044`. Komen ze op dezelfde plek in het RAM uit? Probeer nu `0x2044` voor allebei." },
        { en: "Can process B read the data of process A? Try to find an address that does it.", nl: "Kan proces B de gegevens van proces A lezen? Probeer een adres te vinden dat het doet." },
        { en: "Switch the system: what is the crash message, and what is the file on the disk called?", nl: "Wissel van systeem: wat is de foutmelding, en hoe heet het bestand op de schijf?" },
      ],
    },
    {
      note: {
        en: "Because each process has its own page table, process B simply **has no way** to name the memory of process A. There is no address that leads there. This is the main protection of a modern operating system.",
        nl: "Omdat elk proces zijn eigen paginatabel heeft, **kan** proces B het geheugen van proces A niet eens aanwijzen. Er is geen adres dat erheen leidt. Dit is de belangrijkste bescherming van een modern besturingssysteem.",
      },
    },

    { h: { en: "When the memory is full", nl: "Als het geheugen vol is" } },
    {
      p: {
        en: "If programs need more than the RAM holds, the kernel moves pages that were not used for a while to the disk, and marks them *not present*. When a program needs such a page again, a page fault happens and the kernel brings it back. This is called **swapping** (or *paging*) [@ostep]. The program does not notice, but the computer becomes slow when it happens a lot.",
        nl: "Als programma's meer nodig hebben dan het RAM bevat, zet de kernel pagina's die een tijdje niet gebruikt zijn op de schijf, en markeert ze als *niet aanwezig*. Heeft een programma zo'n pagina weer nodig, dan volgt er een paginafout en haalt de kernel hem terug. Dit heet **swappen** (of *pagen*) [@ostep]. Het programma merkt niets, maar de computer wordt traag als het vaak gebeurt.",
      },
    },
    {
      table: {
        head: ["", "Linux", "Windows", "macOS"],
        rows: [
          [{ en: "Where pages go", nl: "Waar pagina's heen gaan" }, { en: "A swap partition or `/swapfile`", nl: "Een swappartitie of `/swapfile`" }, "`C:\\pagefile.sys`", "`/System/Volumes/VM/swapfile0`, …"],
          [{ en: "First, squeeze them", nl: "Eerst samenpersen" }, { en: "Optional (zswap, zram)", nl: "Optioneel (zswap, zram)" }, { en: "Yes: memory compression", nl: "Ja: geheugencompressie" }, { en: "Yes: compressed memory", nl: "Ja: gecomprimeerd geheugen" }],
          [{ en: "Look at memory use", nl: "Geheugengebruik bekijken" }, "`free -h`, System Monitor", { en: "Task Manager, tab *Performance*", nl: "Taakbeheer, tabblad *Prestaties*" }, { en: "`vm_stat`, Activity Monitor, tab *Memory*", nl: "`vm_stat`, Activiteitenweergave, tabblad *Geheugen*" }],
          [{ en: "Program reads where it may not", nl: "Programma leest waar het niet mag" }, "`Segmentation fault`", "`0xC0000005 access violation`", "`EXC_BAD_ACCESS`"],
        ],
      },
    },
    {
      note: {
        kind: "tip",
        en: "\"Free memory\" is wasted memory. All three systems use spare RAM as a **cache** for files you used recently [@ateram]. So a computer that shows almost no free memory can be perfectly fine. Look at swapping (and memory *pressure* on a Mac) instead.",
        nl: "\"Vrij geheugen\" is verspild geheugen. Alle drie de systemen gebruiken ongebruikt RAM als **cache** voor bestanden die je kort geleden gebruikte [@ateram]. Een computer met bijna geen vrij geheugen kan dus prima in orde zijn. Kijk liever naar het swappen (en op een Mac naar de *geheugendruk*).",
      },
    },
    {
      desktop: "linux",
      title: { en: "Look at the memory", nl: "Bekijk het geheugen" },
      tryThis: [
        { en: "In the terminal: `free -h` (Linux) or `vm_stat` (macOS). On Windows, look at the summary line in Task Manager.", nl: "In de terminal: `free -h` (Linux) of `vm_stat` (macOS). Kijk op Windows naar de regel bovenaan in Taakbeheer." },
        { en: "Open three programs and watch the memory total in the task manager go up. Close them again.", nl: "Open drie programma's en kijk hoe het geheugentotaal in taakbeheer stijgt. Sluit ze weer." },
      ],
    },

    {
      quiz: [
        {
          q: { en: "Who translates a virtual address into a physical one, on every access?", nl: "Wie vertaalt bij elke toegang een virtueel adres naar een fysiek adres?" },
          options: [{ en: "The kernel", nl: "De kernel" }, { en: "The MMU in the processor, using the page table", nl: "De MMU in de processor, met de paginatabel" }, { en: "The program itself", nl: "Het programma zelf" }],
          answer: 1,
          explain: { en: "The kernel fills in the table; the hardware does the lookup, because it happens billions of times per second.", nl: "De kernel vult de tabel in; de hardware zoekt op, omdat het miljarden keren per seconde gebeurt." },
        },
        {
          q: { en: "A page fault happens on a page that is in the swap file. What happens?", nl: "Er is een paginafout op een pagina die in het swapbestand staat. Wat gebeurt er?" },
          options: [{ en: "The program crashes", nl: "Het programma crasht" }, { en: "The kernel loads the page and the program continues", nl: "De kernel laadt de pagina en het programma gaat door" }, { en: "The computer restarts", nl: "De computer start opnieuw op" }],
          answer: 1,
          explain: { en: "Not every page fault is an error. Here the kernel fixes it, and repeats the instruction.", nl: "Niet elke paginafout is een fout. Hier lost de kernel het op, en voert de instructie opnieuw uit." },
        },
        {
          q: { en: "Why can two processes share the memory of a library safely?", nl: "Waarom kunnen twee processen het geheugen van een bibliotheek veilig delen?" },
          options: [{ en: "Because nobody may write to it (read-only)", nl: "Omdat niemand erin mag schrijven (alleen lezen)" }, { en: "Because they trust each other", nl: "Omdat ze elkaar vertrouwen" }, { en: "They cannot", nl: "Dat kan niet" }],
          answer: 0,
          explain: { en: "Both page tables point to the same frame, with rights `r-x`. Nobody can change it, so sharing is safe and saves memory.", nl: "Beide paginatabellen wijzen naar hetzelfde frame, met rechten `r-x`. Niemand kan het veranderen, dus delen is veilig en spaart geheugen." },
        },
      ],
    },
  ],
});
