/* content/08-virtualisation.js: topic 8, virtual machines and containers. */
window.OS = window.OS || {};
OS.topics = OS.topics || [];

OS.topics.push({
  id: "virtualisation",
  title: { en: "Virtual machines and containers", nl: "Virtuele machines en containers" },
  minutes: 35,
  summary: { en: "A whole computer in a program, or just a fenced-off user space.", nl: "Een hele computer in een programma, of alleen een afgeschermde gebruikersruimte." },
  intro: {
    en: "Sometimes you want to run another operating system, or keep a program locked away from the rest. There are two ways: a **virtual machine** pretends to be a whole computer, with its own kernel. A **container** only fences off a piece of user space, and shares the kernel of the host.",
    nl: "Soms wil je een ander besturingssysteem draaien, of een programma opsluiten, weg van de rest. Er zijn twee manieren: een **virtuele machine** doet alsof hij een hele computer is, met een eigen kernel. Een **container** schermt alleen een stuk gebruikersruimte af, en deelt de kernel van de gastheer.",
  },
  blocks: [
    { h: { en: "Virtual machines", nl: "Virtuele machines" } },
    {
      p: {
        en: "A **hypervisor** makes **virtual hardware**: a virtual processor, a virtual disk (really a large file), a virtual network card and screen. On that, a complete operating system starts as if it were a real computer: firmware, boot loader, **its own kernel** in kernel space, and **its own user space** with services and programs. This guest has no idea that it is not alone.",
        nl: "Een **hypervisor** maakt **virtuele hardware**: een virtuele processor, een virtuele schijf (eigenlijk een groot bestand), een virtuele netwerkkaart en een virtueel scherm. Daarop start een compleet besturingssysteem alsof het een echte computer is: firmware, bootloader, **een eigen kernel** in de kernelruimte, en **een eigen gebruikersruimte** met diensten en programma's. Deze gast heeft geen idee dat hij niet alleen is.",
      },
    },
    {
      list: [
        { en: "**Type 1** hypervisors run directly on the hardware: Hyper-V, VMware ESXi, Xen, and KVM (part of the Linux kernel) [@popek1974; @kivity2007]. Used in data centres and the cloud.", nl: "**Type 1**-hypervisors draaien direct op de hardware: Hyper-V, VMware ESXi, Xen, en KVM (onderdeel van de Linux-kernel) [@popek1974; @kivity2007]. Gebruikt in datacenters en de cloud." },
        { en: "**Type 2** hypervisors are programs on a normal operating system: VirtualBox, VMware Workstation, Parallels, UTM.", nl: "**Type 2**-hypervisors zijn programma's op een gewoon besturingssysteem: VirtualBox, VMware Workstation, Parallels, UTM." },
      ],
    },
    {
      note: {
        kind: "careful",
        title: { en: "Emulated or not?", nl: "Nagebootst of niet?" },
        en: "The devices of a VM (disk, network card, screen) are emulated or simplified by the hypervisor. The **processor** usually is not: modern CPUs have special support (Intel VT-x, AMD-V, ARM virtualisation) so the guest's instructions run directly, at almost full speed [@intelsdm]. Only for another kind of processor, like an x86 guest on an ARM Mac, must the whole CPU be emulated, which is much slower.",
        nl: "De apparaten van een VM (schijf, netwerkkaart, scherm) worden door de hypervisor nagebootst of vereenvoudigd. De **processor** meestal niet: moderne processors hebben speciale ondersteuning (Intel VT-x, AMD-V, ARM-virtualisatie) zodat de instructies van de gast direct draaien, op bijna volle snelheid [@intelsdm]. Alleen voor een ander soort processor, zoals een x86-gast op een ARM-Mac, moet de hele processor worden nagebootst, en dat is veel trager.",
      },
    },

    { h: { en: "Containers", nl: "Containers" } },
    {
      p: {
        en: "A container has **no kernel of its own** and no virtual hardware. It is a normal process (or a few) on the host, but the host kernel gives it a fenced-off view of the world:",
        nl: "Een container heeft **geen eigen kernel** en geen virtuele hardware. Het is een gewoon proces (of een paar) op de gastheer, maar de kernel van de gastheer geeft het een afgeschermd beeld van de wereld:",
      },
    },
    {
      list: [
        { en: "**Namespaces**: its own list of processes (its app is PID 1), its own files (the *image*), its own network, its own host name [@namespaces7]. It cannot see what is outside.", nl: "**Namespaces**: een eigen lijst met processen (de app is PID 1), eigen bestanden (het *image*), een eigen netwerk, een eigen hostnaam [@namespaces7]. Het kan niet zien wat erbuiten is." },
        { en: "**cgroups**: limits on how much processor time and memory it may use, so one container cannot slow down the rest [@cgroups7].", nl: "**cgroups**: grenzen aan hoeveel processortijd en geheugen het mag gebruiken, zodat één container de rest niet kan vertragen [@cgroups7]." },
        { en: "The **image** contains only user space: the app and the libraries it needs. Often only a few tens of megabytes.", nl: "Het **image** bevat alleen gebruikersruimte: de app en de bibliotheken die hij nodig heeft. Vaak maar een paar tientallen megabytes." },
      ],
    },
    {
      note: {
        en: "Namespaces and cgroups are features of the **Linux** kernel. So Linux containers need a Linux kernel. On Windows and macOS, Docker Desktop quietly starts a small **Linux virtual machine** (WSL 2 on Windows) and runs the containers inside it [@wslcontainers]. (Windows also has its own Windows containers, for Windows programs.)",
        nl: "Namespaces en cgroups zijn onderdelen van de **Linux**-kernel. Linux-containers hebben dus een Linux-kernel nodig. Op Windows en macOS start Docker Desktop stilletjes een kleine **Linux-virtuele machine** (WSL 2 op Windows) en draait de containers daarin [@wslcontainers]. (Windows heeft ook eigen Windows-containers, voor Windows-programma's.)",
      },
    },

    { h: { en: "Side by side", nl: "Naast elkaar" } },
    {
      widget: "virtual",
      title: { en: "A VM and a container", nl: "Een VM en een container" },
      tryThis: [
        { en: "Start both. Which is ready first, and how much memory does each use?", nl: "Start ze allebei. Welke is eerst klaar, en hoeveel geheugen gebruikt elk?" },
        { en: "Type `uname -r` in both. Which one answers with the kernel of the host?", nl: "Typ `uname -r` in allebei. Welke antwoordt met de kernel van de gastheer?" },
        { en: "Type `ps` in both. Why does the container show only three processes, and the VM a whole system?", nl: "Typ `ps` in allebei. Waarom laat de container maar drie processen zien, en de VM een heel systeem?" },
        { en: "Type `free -h` in the container. Whose memory do you see?", nl: "Typ `free -h` in de container. Wiens geheugen zie je?" },
        { en: "Switch the host to Windows and macOS. What appears under the containers?", nl: "Zet de gastheer op Windows en macOS. Wat verschijnt er onder de containers?" },
        { en: "Run both attacks and compare how far they get.", nl: "Voer beide aanvallen uit en vergelijk hoe ver ze komen." },
      ],
    },
    {
      table: {
        head: ["", { en: "Virtual machine", nl: "Virtuele machine" }, { en: "Container", nl: "Container" }],
        rows: [
          [{ en: "Contains", nl: "Bevat" }, { en: "Virtual hardware + kernel + user space", nl: "Virtuele hardware + kernel + gebruikersruimte" }, { en: "Only user space (app + libraries)", nl: "Alleen gebruikersruimte (app + bibliotheken)" }],
          [{ en: "Kernel", nl: "Kernel" }, { en: "Its own; can be another OS (Windows on a Mac)", nl: "Een eigen; kan een ander besturingssysteem zijn (Windows op een Mac)" }, { en: "The host's; must be the same kind (Linux)", nl: "Die van de gastheer; moet van hetzelfde soort zijn (Linux)" }],
          [{ en: "Start time", nl: "Opstarttijd" }, { en: "Tens of seconds", nl: "Tientallen seconden" }, { en: "Under a second", nl: "Minder dan een seconde" }],
          [{ en: "Size", nl: "Grootte" }, { en: "Gigabytes", nl: "Gigabytes" }, { en: "Megabytes", nl: "Megabytes" }],
          [{ en: "Isolation", nl: "Afscherming" }, { en: "Strong: a whole separate computer, only the hypervisor in between", nl: "Sterk: een hele aparte computer, alleen de hypervisor ertussen" }, { en: "Good, but all containers share one kernel", nl: "Goed, maar alle containers delen één kernel" }],
          [{ en: "Used for", nl: "Gebruikt voor" }, { en: "Another OS, testing malware, cloud servers", nl: "Een ander besturingssysteem, malware testen, cloudservers" }, { en: "Packing and shipping apps, many small services", nl: "Apps inpakken en verspreiden, veel kleine diensten" }],
        ],
      },
    },
    {
      note: {
        kind: "think",
        en: "Containers protect well against a misbehaving *program*: it cannot see or touch other containers or the host. But a bug in the shared *kernel* is a door into everything. That is why cloud providers often put containers of different customers in separate VMs: the best of both [@agache2020].",
        nl: "Containers beschermen goed tegen een *programma* dat zich misdraagt: het kan andere containers en de gastheer niet zien of aanraken. Maar een fout in de gedeelde *kernel* is een deur naar alles. Daarom zetten cloudaanbieders containers van verschillende klanten vaak in aparte VM's: het beste van twee werelden [@agache2020].",
      },
    },

    {
      quiz: [
        {
          q: { en: "In a container on a Linux host you type `uname -r`. Which kernel version do you see?", nl: "In een container op een Linux-gastheer typ je `uname -r`. Welke kernelversie zie je?" },
          options: [{ en: "The one in the container image", nl: "Die in het image van de container" }, { en: "The host's kernel", nl: "De kernel van de gastheer" }, { en: "None: containers have no kernel", nl: "Geen: containers hebben geen kernel" }],
          answer: 1,
          explain: { en: "The container has no kernel of its own. Its system calls go to the host's kernel, so that kernel answers.", nl: "De container heeft geen eigen kernel. Zijn system calls gaan naar de kernel van de gastheer, dus die antwoordt." },
        },
        {
          q: { en: "You want to run Windows on a Mac. What do you need?", nl: "Je wilt Windows draaien op een Mac. Wat heb je nodig?" },
          options: [{ en: "A container", nl: "Een container" }, { en: "A virtual machine", nl: "Een virtuele machine" }, { en: "Only a new driver", nl: "Alleen een nieuwe driver" }],
          answer: 1,
          explain: { en: "Windows needs its own kernel. Only a VM can give it one, on virtual hardware.", nl: "Windows heeft zijn eigen kernel nodig. Alleen een VM kan die geven, op virtuele hardware." },
        },
        {
          q: { en: "Which Linux kernel features make containers possible?", nl: "Welke onderdelen van de Linux-kernel maken containers mogelijk?" },
          options: [{ en: "Namespaces and cgroups", nl: "Namespaces en cgroups" }, { en: "Drivers and interrupts", nl: "Drivers en interrupts" }, { en: "The swap file", nl: "Het swapbestand" }],
          answer: 0,
          explain: { en: "Namespaces decide what a container can see; cgroups decide how much it may use.", nl: "Namespaces bepalen wat een container kan zien; cgroups bepalen hoeveel hij mag gebruiken." },
        },
        {
          q: { en: "Why is a VM more strongly isolated than a container?", nl: "Waarom is een VM sterker afgeschermd dan een container?" },
          options: [{ en: "It is bigger", nl: "Hij is groter" }, { en: "It has its own kernel; an attack on that kernel stays inside the VM", nl: "Hij heeft een eigen kernel; een aanval op die kernel blijft binnen de VM" }, { en: "It has no network", nl: "Hij heeft geen netwerk" }],
          answer: 1,
          explain: { en: "Containers share the host kernel. A VM's guest kernel is separate, and the hypervisor is a small, well-guarded wall.", nl: "Containers delen de kernel van de gastheer. De gastkernel van een VM staat apart, en de hypervisor is een kleine, goed bewaakte muur." },
        },
      ],
    },
  ],
});
