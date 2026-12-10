/*
 * widgets/syscall.js: what happens between a program, the kernel and the hardware.
 *
 *   OS.widgets.syscall({ scenario, system })
 *
 * Three layers (user space, kernel space, hardware) with boxes. A scenario is a list of steps;
 * each step lights up one box and says what happens there, with the real names per system.
 * Change the system to see the same steps with Linux, Windows or macOS names.
 *
 * A scenario:
 *   { id, title, boxes: { app, lib, gate, table, sub, drv, hw }, steps: [{ at, text, code }] }
 *   A box label (and code) is a string, { en, nl }, or { linux, windows, macos } of those.
 *   "at" names the box; the layer (user / kernel / hardware) follows from the box.
 */
window.OS = window.OS || {};
OS.widgets = OS.widgets || {};

(function () {
  const LAYER = { app: "user", lib: "user", gate: "gate", table: "kernel", sub: "kernel", drv: "kernel", hw: "hw" };
  const ROWS = [
    ["user", ["app", "lib"]],
    ["gate", ["gate"]],
    ["kernel", ["table", "sub", "drv"]],
    ["hw", ["hw"]],
  ];

  /* A label for this system: per system first, then per language. */
  const pick = (value, system) => (value && typeof value === "object" && (value.linux || value.windows || value.macos) ? value[system] : value);
  const text = (value, system) => {
    const v = pick(value, system);
    return v == null ? "" : OS.L(v);
  };

  const LIB = { linux: "glibc (libc.so.6)", windows: "kernel32.dll → ntdll.dll", macos: "libSystem (libsystem_kernel)" };
  const GATE = {
    linux: { en: "`syscall` instruction: switch to kernel mode", nl: "instructie `syscall`: over naar kernelmodus" },
    windows: { en: "`syscall` instruction: switch to kernel mode", nl: "instructie `syscall`: over naar kernelmodus" },
    macos: { en: "`svc #0x80` instruction: switch to kernel mode", nl: "instructie `svc #0x80`: over naar kernelmodus" },
  };
  const TABLE = { linux: "sys_call_table", windows: "SSDT (KiServiceTable)", macos: "sysent[ ]" };

  const SCENARIOS = [
    {
      id: "print",
      title: { en: "A program prints text", nl: "Een programma print tekst" },
      boxes: {
        app: { en: "Program: hello", nl: "Programma: hello" },
        sub: { linux: { en: "write handler (VFS)", nl: "write-afhandeling (VFS)" }, windows: { en: "I/O manager", nl: "I/O-manager" }, macos: { en: "write handler (VFS)", nl: "write-afhandeling (VFS)" } },
        drv: { linux: { en: "pseudo-terminal (pty)", nl: "pseudo-terminal (pty)" }, windows: "condrv.sys", macos: { en: "pseudo-terminal (pty)", nl: "pseudo-terminal (pty)" } },
        hw: { en: "Screen (via the graphics card)", nl: "Scherm (via de videokaart)" },
      },
      steps: [
        {
          at: "app",
          text: { en: "The program wants to show *Hello*. It cannot touch the screen itself, so it calls a library function.", nl: "Het programma wil *Hello* laten zien. Het mag het scherm niet zelf aanraken, dus roept het een functie uit een bibliotheek aan." },
          code: { linux: 'printf("Hello\\n");', windows: 'printf("Hello\\n");', macos: 'printf("Hello\\n");' },
        },
        {
          at: "lib",
          text: { en: "The library turns this into a **system call**: a numbered request to the kernel. It puts the number and the arguments in CPU registers.", nl: "De bibliotheek maakt hier een **system call** van: een genummerd verzoek aan de kernel. Het nummer en de argumenten gaan in registers van de processor." },
          code: {
            linux: "write(1, \"Hello\\n\", 6)   // rax = 1 (write)",
            windows: "WriteFile(...) → NtWriteFile(...)   // eax = service number",
            macos: "write(1, \"Hello\\n\", 6)   // x16 = 4 (write)",
          },
        },
        {
          at: "gate",
          text: { en: "One special instruction switches the processor from **user mode** to **kernel mode**. From now on, kernel code runs, with full access to memory and devices.", nl: "Eén speciale instructie zet de processor van **gebruikersmodus** in **kernelmodus**. Vanaf nu draait er kernelcode, die bij al het geheugen en alle apparaten mag." },
          code: { linux: "syscall", windows: "syscall", macos: "svc #0x80" },
        },
        {
          at: "table",
          text: { en: "The kernel looks the number up in its **system call table**: a lookup table from number to the function that handles it.", nl: "De kernel zoekt het nummer op in zijn **system-call-tabel**: een opzoektabel van nummer naar de functie die het afhandelt." },
          code: { linux: "sys_call_table[1] → ksys_write", windows: "KiServiceTable[n] → NtWriteFile", macos: "sysent[4] → write" },
        },
        {
          at: "sub",
          text: { en: "The handler checks everything: does file descriptor 1 belong to this process? Is the text really in the program's own memory? Only then it copies the 6 bytes.", nl: "De afhandeling controleert alles: hoort bestandsdescriptor 1 bij dit proces? Staat de tekst echt in het eigen geheugen van het programma? Pas dan kopieert hij de 6 bytes." },
        },
        {
          at: "drv",
          text: { en: "Descriptor 1 is the terminal. The kernel passes the bytes to the terminal **driver**. The terminal program reads them and draws the letters.", nl: "Descriptor 1 is de terminal. De kernel geeft de bytes aan de **driver** van de terminal. Het terminalprogramma leest ze en tekent de letters." },
        },
        {
          at: "hw",
          text: { en: "The graphics card shows the new pixels on the screen.", nl: "De videokaart zet de nieuwe pixels op het scherm." },
        },
        {
          at: "app",
          text: { en: "The kernel switches back to user mode and returns a result: 6 bytes written. The program goes on with its next line.", nl: "De kernel schakelt terug naar gebruikersmodus en geeft een resultaat terug: 6 bytes geschreven. Het programma gaat door met de volgende regel." },
          code: { linux: "// write returned 6", windows: "// NtWriteFile returned STATUS_SUCCESS", macos: "// write returned 6" },
        },
      ],
    },
    {
      id: "read",
      title: { en: "A program opens and reads a file", nl: "Een programma opent en leest een bestand" },
      boxes: {
        app: { en: "Program: editor", nl: "Programma: editor" },
        sub: { linux: { en: "VFS + ext4", nl: "VFS + ext4" }, windows: { en: "I/O manager + NTFS", nl: "I/O-manager + NTFS" }, macos: { en: "VFS + APFS", nl: "VFS + APFS" } },
        drv: { linux: { en: "NVMe driver (nvme)", nl: "NVMe-driver (nvme)" }, windows: "stornvme.sys", macos: "IONVMeFamily" },
        hw: { en: "SSD", nl: "SSD" },
      },
      steps: [
        {
          at: "app",
          text: { en: "The editor wants to open *notes.txt*.", nl: "De editor wil *notes.txt* openen." },
          code: { linux: 'fd = open("notes.txt", O_RDONLY);', windows: 'h = CreateFileW(L"notes.txt", GENERIC_READ, ...);', macos: 'fd = open("notes.txt", O_RDONLY);' },
        },
        {
          at: "lib",
          text: { en: "The library makes the system call for *open*.", nl: "De bibliotheek doet de system call voor *open*." },
          code: { linux: "openat(AT_FDCWD, \"notes.txt\", O_RDONLY)   // rax = 257", windows: "NtCreateFile(...)", macos: "open(\"notes.txt\", O_RDONLY)   // x16 = 5" },
        },
        { at: "gate", text: { en: "Switch to kernel mode.", nl: "Over naar kernelmodus." }, code: { linux: "syscall", windows: "syscall", macos: "svc #0x80" } },
        { at: "table", text: { en: "Look up the handler in the system call table.", nl: "De afhandeling opzoeken in de system-call-tabel." }, code: { linux: "sys_call_table[257] → do_sys_openat2", windows: "KiServiceTable[n] → NtCreateFile", macos: "sysent[5] → open" } },
        {
          at: "sub",
          text: {
            en: "The file system finds the file folder by folder, and checks the **permissions**: may this user read it? Then it adds a line to the process's **file descriptor table** and gives back its number.",
            nl: "Het bestandssysteem zoekt het bestand map voor map op, en controleert de **rechten**: mag deze gebruiker het lezen? Dan zet het een regel in de **tabel met bestandsdescriptoren** van het proces en geeft het nummer terug.",
          },
          code: { linux: "fd = 3", windows: "handle = 0x1a4", macos: "fd = 3" },
        },
        {
          at: "app",
          text: { en: "Back in user mode. Now the program asks to read, using the number it got.", nl: "Terug in gebruikersmodus. Nu vraagt het programma om te lezen, met het nummer dat het kreeg." },
          code: { linux: "read(3, buf, 4096);   // rax = 0", windows: "ReadFile(h, buf, 4096, ...) → NtReadFile", macos: "read(3, buf, 4096);   // x16 = 3" },
        },
        {
          at: "drv",
          text: {
            en: "The data is not in memory yet. The kernel asks the disk **driver** to fetch it. The program has to wait, so the scheduler lets other programs run meanwhile.",
            nl: "De gegevens staan nog niet in het geheugen. De kernel vraagt de **driver** van de schijf om ze op te halen. Het programma moet wachten, dus de planner laat intussen andere programma's draaien.",
          },
        },
        {
          at: "hw",
          text: { en: "The SSD copies the blocks straight into memory (DMA) and then sends an **interrupt**: done!", nl: "De SSD kopieert de blokken rechtstreeks naar het geheugen (DMA) en stuurt dan een **interrupt**: klaar!" },
        },
        {
          at: "sub",
          text: { en: "The kernel keeps a copy in its cache (next time is faster), copies the bytes to the program's buffer and wakes the program up.", nl: "De kernel houdt een kopie in zijn cache (de volgende keer gaat sneller), kopieert de bytes naar de buffer van het programma en maakt het programma wakker." },
        },
        { at: "app", text: { en: "Back in user mode: the editor shows the text.", nl: "Terug in gebruikersmodus: de editor laat de tekst zien." } },
      ],
    },
    {
      id: "start",
      title: { en: "Starting a program", nl: "Een programma starten" },
      boxes: {
        app: { linux: { en: "Shell: bash", nl: "Shell: bash" }, windows: { en: "Shell: PowerShell", nl: "Shell: PowerShell" }, macos: { en: "Shell: zsh", nl: "Shell: zsh" } },
        sub: { en: "Process manager", nl: "Procesbeheer" },
        drv: { en: "Memory manager + scheduler", nl: "Geheugenbeheer + planner" },
        hw: { en: "CPU and memory", nl: "Processor en geheugen" },
      },
      steps: [
        { at: "app", text: { en: "You type the name of a program in the shell.", nl: "Je typt de naam van een programma in de shell." }, code: { linux: "$ python3", windows: "PS> notepad", macos: "% python3" } },
        {
          at: "lib",
          text: { en: "The shell asks the kernel for a new process. Linux and macOS do this in two steps (copy the shell, then replace the copy); Windows in one.", nl: "De shell vraagt de kernel om een nieuw proces. Linux en macOS doen dat in twee stappen (kopieer de shell, vervang dan de kopie); Windows in één." },
          code: { linux: "fork() → execve(\"/usr/bin/python3\", ...)   // rax = 59", windows: "CreateProcessW(...) → NtCreateUserProcess", macos: "posix_spawn(...)   // x16 = 244" },
        },
        { at: "gate", text: { en: "Switch to kernel mode.", nl: "Over naar kernelmodus." }, code: { linux: "syscall", windows: "syscall", macos: "svc #0x80" } },
        { at: "table", text: { en: "Look up the handler.", nl: "De afhandeling opzoeken." }, code: { linux: "sys_call_table[59] → execve", windows: "KiServiceTable[n] → NtCreateUserProcess", macos: "sysent[244] → posix_spawn" } },
        {
          at: "sub",
          text: { en: "The kernel makes a **process**: a new number (PID), a new row in the process table, and a check that the file is a program it can run.", nl: "De kernel maakt een **proces**: een nieuw nummer (PID), een nieuwe regel in de procestabel, en een controle dat het bestand een programma is dat hij kan uitvoeren." },
          code: { linux: "ELF file  (7f 45 4c 46)", windows: "PE file  (4d 5a = \"MZ\")", macos: "Mach-O file  (cf fa ed fe)" },
        },
        {
          at: "drv",
          text: { en: "The memory manager gives the process its own **address space** and maps the program file into it. The scheduler puts the process in the queue of ready processes.", nl: "Het geheugenbeheer geeft het proces een eigen **adresruimte** en koppelt het programmabestand daarin. De planner zet het proces in de rij met processen die klaar zijn om te draaien." },
        },
        { at: "hw", text: { en: "On a free moment a CPU core jumps to the first instruction of the new program, in user mode.", nl: "Op een vrij moment springt een processorkern naar de eerste instructie van het nieuwe programma, in gebruikersmodus." } },
        { at: "app", text: { en: "The new program runs. The shell waits until it ends.", nl: "Het nieuwe programma draait. De shell wacht tot het klaar is." } },
      ],
    },
    {
      id: "crash",
      title: { en: "A program uses memory that is not its own", nl: "Een programma gebruikt geheugen dat niet van hem is" },
      boxes: {
        app: { en: "Program with a bug", nl: "Programma met een fout" },
        lib: { en: "(no library: a plain memory access)", nl: "(geen bibliotheek: gewoon een geheugenadres)" },
        gate: { en: "Exception: the CPU itself jumps to the kernel", nl: "Uitzondering: de processor springt zelf naar de kernel" },
        table: { linux: { en: "Interrupt table (IDT)", nl: "Interrupttabel (IDT)" }, windows: { en: "Interrupt table (IDT)", nl: "Interrupttabel (IDT)" }, macos: { en: "Exception vector table", nl: "Uitzonderingstabel (vectors)" } },
        sub: { en: "Page fault handler", nl: "Afhandeling paginafout" },
        drv: { en: "Process manager", nl: "Procesbeheer" },
        hw: { en: "CPU + MMU (memory unit)", nl: "Processor + MMU (geheugeneenheid)" },
      },
      steps: [
        { at: "app", text: { en: "Because of a bug the program reads address 0. There is no system call: it is just a normal instruction.", nl: "Door een fout leest het programma adres 0. Er is geen system call: het is gewoon een gewone instructie." }, code: "int *p = NULL;  x = *p;" },
        {
          at: "hw",
          text: { en: "The **MMU** translates every address through the process's **page table**. Address 0 is not in it. The CPU stops the instruction: a **page fault**.", nl: "De **MMU** vertaalt elk adres via de **paginatabel** van het proces. Adres 0 staat er niet in. De processor stopt de instructie: een **paginafout**." },
        },
        { at: "gate", text: { en: "The CPU switches to kernel mode by itself, without the program asking.", nl: "De processor schakelt zelf over naar kernelmodus, zonder dat het programma erom vraagt." } },
        { at: "table", text: { en: "In its interrupt table the CPU finds where the page fault handler is (entry 14 on x86).", nl: "In de interrupttabel vindt de processor waar de afhandeling van paginafouten staat (nummer 14 op x86)." } },
        {
          at: "sub",
          text: { en: "The kernel checks: is this address part of the program, perhaps only not loaded yet? No: it is an error.", nl: "De kernel controleert: hoort dit adres bij het programma, en is het misschien alleen nog niet geladen? Nee: het is een fout." },
        },
        {
          at: "drv",
          text: { en: "The kernel ends **only this process**. All other programs and the kernel itself go on, because each process has its own memory.", nl: "De kernel beëindigt **alleen dit proces**. Alle andere programma's en de kernel zelf gaan door, omdat elk proces zijn eigen geheugen heeft." },
          code: { linux: "Segmentation fault (core dumped)   // signal SIGSEGV", windows: "Exception 0xC0000005: Access violation", macos: "EXC_BAD_ACCESS (SIGSEGV)" },
        },
      ],
    },
    {
      id: "key",
      title: { en: "You press a key", nl: "Je drukt op een toets" },
      boxes: {
        app: { en: "Program that waits for input", nl: "Programma dat op invoer wacht" },
        lib: { linux: { en: "Window system (Wayland)", nl: "Venstersysteem (Wayland)" }, windows: { en: "Window manager (win32k)", nl: "Vensterbeheer (win32k)" }, macos: { en: "Window system (WindowServer)", nl: "Venstersysteem (WindowServer)" } },
        gate: { en: "Interrupt: the CPU stops what it was doing", nl: "Interrupt: de processor stopt met wat hij deed" },
        table: { linux: { en: "Interrupt table (IDT)", nl: "Interrupttabel (IDT)" }, windows: { en: "Interrupt table (IDT)", nl: "Interrupttabel (IDT)" }, macos: { en: "Exception vector table", nl: "Uitzonderingstabel (vectors)" } },
        sub: { linux: { en: "USB driver (xhci_hcd)", nl: "USB-driver (xhci_hcd)" }, windows: "USBXHCI.SYS", macos: "IOUSBHostFamily" },
        drv: { linux: { en: "Keyboard driver (usbhid)", nl: "Toetsenbord-driver (usbhid)" }, windows: "kbdhid.sys", macos: "IOHIDFamily" },
        hw: { en: "Keyboard → USB controller", nl: "Toetsenbord → USB-controller" },
      },
      steps: [
        { at: "hw", text: { en: "You press *A*. The keyboard sends a code over USB; the USB controller raises an **interrupt**.", nl: "Je drukt op *A*. Het toetsenbord stuurt een code over USB; de USB-controller geeft een **interrupt**." } },
        { at: "gate", text: { en: "The CPU pauses the program that was running and switches to kernel mode.", nl: "De processor pauzeert het programma dat draaide en schakelt naar kernelmodus." } },
        { at: "table", text: { en: "The interrupt number points to a row in the **interrupt table**. That row says which driver handles it.", nl: "Het interruptnummer wijst naar een regel in de **interrupttabel**. Die regel zegt welke driver het afhandelt." } },
        { at: "sub", text: { en: "The USB **driver** collects the message from the controller.", nl: "De USB-**driver** haalt het bericht op bij de controller." } },
        { at: "drv", text: { en: "The keyboard driver turns the code into a key event: *A pressed*.", nl: "De toetsenbord-driver maakt van de code een toetsgebeurtenis: *A ingedrukt*." } },
        { at: "lib", text: { en: "The window system reads the event and sends it to the window that has the focus.", nl: "Het venstersysteem leest de gebeurtenis en stuurt die naar het venster dat de focus heeft." } },
        { at: "app", text: { en: "The program wakes up and shows the letter. The paused program continues as if nothing happened. All this takes less than a hundredth of a second.", nl: "Het programma wordt wakker en laat de letter zien. Het gepauzeerde programma gaat verder alsof er niets gebeurde. Dit alles duurt minder dan een honderdste seconde." } },
      ],
    },
  ];

  const DEFAULT = {
    app: { en: "Program", nl: "Programma" },
    lib: LIB,
    gate: GATE,
    table: TABLE,
    sub: { en: "Kernel subsystem", nl: "Kernelonderdeel" },
    drv: { en: "Driver", nl: "Driver" },
    hw: { en: "Hardware", nl: "Hardware" },
  };

  OS.widgets.syscall = function (options) {
    let system = options.system || "linux";
    let scenario = SCENARIOS.find((s) => s.id === options.scenario) || SCENARIOS[0];
    let index = 0;

    const layerName = { user: OS.t("userSpace"), gate: "", kernel: OS.t("kernelSpace"), hw: OS.t("hardwareLevel") };
    const boxEls = {};
    const diagram = OS.el(
      "div",
      { class: "os-sc-diagram" },
      ROWS.map(([layer, ids]) =>
        OS.el(
          "div",
          { class: "os-sc-row is-" + layer },
          layer === "gate" ? null : OS.el("span", { class: "os-sc-layer", text: layerName[layer] }),
          OS.el("div", { class: "os-sc-boxes" }, ids.map((id) => (boxEls[id] = OS.el("div", { class: "os-sc-box is-" + id }))))
        )
      )
    );
    const mode = OS.el("p", { class: "os-sc-mode" });
    const say = OS.el("p", { class: "os-sc-text", attrs: { "aria-live": "polite" } });
    const code = OS.el("pre", { class: "os-sc-code" });

    function draw() {
      for (const [id, el] of Object.entries(boxEls)) {
        const label = scenario.boxes[id] !== undefined ? scenario.boxes[id] : DEFAULT[id];
        OS.fill(el, OS.rich(text(label, system)));
      }
      show(index);
    }

    function show(i) {
      index = i;
      const step = scenario.steps[i];
      for (const [id, el] of Object.entries(boxEls)) el.classList.toggle("is-active", id === step.at);
      const layer = LAYER[step.at];
      const kernel = layer === "kernel" || layer === "gate";
      mode.className = "os-sc-mode is-" + (layer === "hw" ? "hw" : kernel ? "kernel" : "user");
      mode.textContent = layer === "hw" ? OS.t("hardwareLevel") : OS.t("cpuMode", { mode: OS.t(kernel ? "kernelMode" : "userMode") });
      OS.fill(say, OS.rich(step.text));
      const c = step.code ? text(step.code, system) : "";
      code.textContent = c;
      code.hidden = !c;
    }

    const stepper = OS.stepper({ count: () => scenario.steps.length, show });

    const scenarioSelect = OS.select({
      label: OS.t("scenario"),
      options: SCENARIOS.map((s) => [s.id, OS.L(s.title)]),
      value: scenario.id,
      onChange: (id) => {
        scenario = SCENARIOS.find((s) => s.id === id);
        stepper.reset();
        draw();
      },
    });
    const systemSwitch = OS.segmented({
      label: OS.t("chooseSystem"),
      options: OS.SYSTEMS.map((s) => [s, OS.systemName(s)]),
      value: system,
      onChange: (s) => {
        system = s;
        draw();
      },
    });

    const el = OS.el("div", { class: "os-sc" }, OS.el("div", { class: "os-w-controls" }, scenarioSelect, systemSwitch), diagram, OS.el("div", { class: "os-sc-info" }, mode, say, code), stepper.el);
    draw();
    stepper.go(0);
    return el;
  };
})();
