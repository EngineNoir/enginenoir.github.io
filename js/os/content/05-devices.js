/* content/05-devices.js: topic 5, device management: drivers, interrupts and lookup tables. */
window.OS = window.OS || {};
OS.topics = OS.topics || [];

OS.topics.push({
  id: "devices",
  title: { en: "Device management", nl: "Apparaatbeheer" },
  minutes: 25,
  summary: { en: "Drivers, interrupts and the tables that connect them.", nl: "Drivers, interrupts en de tabellen die ze verbinden." },
  intro: {
    en: "There are thousands of kinds of keyboards, disks, cameras and network cards. The kernel cannot know them all. It uses **drivers**: small pieces of kernel code, one per kind of device, that know how to talk to it.",
    nl: "Er zijn duizenden soorten toetsenborden, schijven, camera's en netwerkkaarten. De kernel kan ze niet allemaal kennen. Hij gebruikt **drivers**: kleine stukken kernelcode, één per soort apparaat, die weten hoe ze ermee moeten praten.",
  },
  blocks: [
    { h: { en: "What a driver does", nl: "Wat een driver doet" } },
    {
      p: {
        en: "A driver translates. On one side the kernel says simple things: *read block 41*, *send this packet*. On the other side the device wants exactly its own signals, in exactly the right order. Because the driver hides those details, every program can use every disk in the same way.",
        nl: "Een driver vertaalt. Aan de ene kant zegt de kernel eenvoudige dingen: *lees blok 41*, *verstuur dit pakket*. Aan de andere kant wil het apparaat precies zijn eigen signalen, in precies de goede volgorde. Omdat de driver die details verbergt, kan elk programma elke schijf op dezelfde manier gebruiken.",
      },
    },
    {
      table: {
        head: ["", "Linux", "Windows", "macOS"],
        rows: [
          [{ en: "What a driver is called", nl: "Hoe een driver heet" }, { en: "kernel module (`.ko`)", nl: "kernelmodule (`.ko`)" }, { en: "driver (`.sys`)", nl: "driver (`.sys`)" }, { en: "kernel extension (`.kext`), now mostly *DriverKit* in user space", nl: "kernelextensie (`.kext`), nu meestal *DriverKit* in de gebruikersruimte" }],
          [{ en: "Where they come from", nl: "Waar ze vandaan komen" }, { en: "Almost all are part of the kernel itself", nl: "Bijna allemaal zitten ze in de kernel zelf" }, { en: "Windows, plus the maker of the device (often via Windows Update)", nl: "Windows, plus de maker van het apparaat (vaak via Windows Update)" }, { en: "Mostly Apple; few outside drivers", nl: "Vooral Apple; weinig drivers van buiten" }],
          [{ en: "See the devices", nl: "De apparaten bekijken" }, "`lsblk`, `lsusb`, `lsmod`", { en: "Device Manager, `Get-PnpDevice`, `driverquery`", nl: "Apparaatbeheer, `Get-PnpDevice`, `driverquery`" }, { en: "System Information, `diskutil list`, `kextstat`", nl: "Systeeminformatie, `diskutil list`, `kextstat`" }],
          [{ en: "A device as a name", nl: "Een apparaat als naam" }, "`/dev/nvme0n1`, `/dev/input/event3`", "`\\\\.\\PhysicalDrive0`, `C:`", "`/dev/disk0`"],
        ],
      },
    },
    {
      note: {
        en: "On Linux and macOS a device looks like a file in `/dev`. A program can *open* `/dev/…` and read from it, with the same system calls as for a normal file. This is the Unix idea: *everything is a file* [@ritchie1974].",
        nl: "Op Linux en macOS ziet een apparaat eruit als een bestand in `/dev`. Een programma kan `/dev/…` *openen* en eruit lezen, met dezelfde system calls als voor een gewoon bestand. Dit is het Unix-idee: *alles is een bestand* [@ritchie1974].",
      },
    },

    { h: { en: "Interrupts: the device rings the bell", nl: "Interrupts: het apparaat belt aan" } },
    {
      p: {
        en: "The kernel could ask every device, over and over, \"anything new?\". That wastes time. Instead, a device sends an **interrupt** when it needs attention [@ostep; @intelsdm]. The processor stops what it was doing, looks up the interrupt number in the **interrupt table**, and jumps to the driver that belongs to it.",
        nl: "De kernel zou elk apparaat steeds kunnen vragen: \"iets nieuws?\". Dat kost veel tijd. In plaats daarvan stuurt een apparaat een **interrupt** als het aandacht nodig heeft [@ostep; @intelsdm]. De processor stopt met wat hij deed, zoekt het interruptnummer op in de **interrupttabel**, en springt naar de driver die erbij hoort.",
      },
    },
    {
      widget: "devices",
      title: { en: "Two lookup tables", nl: "Twee opzoektabellen" },
      tryThis: [
        { en: "Choose *Timer*. Which core task does this interrupt help? (Look back at topic 4.)", nl: "Kies *Timer*. Bij welke kerntaak helpt deze interrupt? (Kijk terug naar onderwerp 4.)" },
        { en: "Choose *SSD*. Why is it useful that the disk sends an interrupt, instead of the kernel waiting for it?", nl: "Kies *SSD*. Waarom is het handig dat de schijf een interrupt stuurt, in plaats van dat de kernel erop wacht?" },
        { en: "Switch to *Plug in a USB device* and try the mouse on all three systems. Did you ever have to install a mouse driver? Why not?", nl: "Ga naar *USB-apparaat insteken* en probeer de muis op alle drie de systemen. Heb je ooit een muisdriver moeten installeren? Waarom niet?" },
        { en: "Try the special measuring device. What would you have to do to use it?", nl: "Probeer het speciale meetapparaat. Wat zou je moeten doen om het te gebruiken?" },
      ],
    },
    {
      note: {
        kind: "think",
        en: "USB devices say what **class** they are. Every keyboard, mouse and USB stick follows the same class rules, so one standard driver works for all of them [@usbclass]. Only special devices need a driver from their maker.",
        nl: "USB-apparaten zeggen tot welke **klasse** ze horen. Elk toetsenbord, elke muis en elke USB-stick volgt dezelfde klasseregels, dus één standaarddriver werkt voor allemaal [@usbclass]. Alleen bijzondere apparaten hebben een driver van de fabrikant nodig.",
      },
    },
    {
      note: {
        kind: "careful",
        en: "A driver runs in kernel space, with full power. A bad driver can crash the whole computer, and a malicious one can do anything. That is why Windows only loads drivers with a Microsoft signature, and why Apple moved most drivers out of the kernel (DriverKit) [@driversign; @driverkit].",
        nl: "Een driver draait in de kernelruimte, met alle macht. Een slechte driver kan de hele computer laten crashen, en een kwaadaardige kan alles. Daarom laadt Windows alleen drivers met een handtekening van Microsoft, en daarom haalde Apple de meeste drivers uit de kernel (DriverKit) [@driversign; @driverkit].",
      },
    },

    { h: { en: "Find the drivers yourself", nl: "Zoek zelf de drivers" } },
    {
      desktop: "macos",
      title: { en: "Which driver runs the disk?", nl: "Welke driver bestuurt de schijf?" },
      missions: ["drivers"],
      tryThis: [
        { en: "Open the settings and look under *Devices and drivers*. Do this on all three systems: the device is the same, the driver is not.", nl: "Open de instellingen en kijk bij *Apparaten en drivers*. Doe dit op alle drie de systemen: het apparaat is hetzelfde, de driver niet." },
        { en: "In the terminal: `lsblk` and `lsmod` (Linux), `Get-PnpDevice` and `driverquery` (Windows), `diskutil list` and `kextstat` (macOS).", nl: "In de terminal: `lsblk` en `lsmod` (Linux), `Get-PnpDevice` en `driverquery` (Windows), `diskutil list` en `kextstat` (macOS)." },
      ],
    },

    {
      quiz: [
        {
          q: { en: "What does the interrupt table hold?", nl: "Wat staat er in de interrupttabel?" },
          options: [{ en: "For each interrupt number, where the code that handles it is", nl: "Per interruptnummer waar de code staat die het afhandelt" }, { en: "A list of all files", nl: "Een lijst van alle bestanden" }, { en: "The processes waiting for a turn", nl: "De processen die op een beurt wachten" }],
          answer: 0,
          explain: { en: "Number in, handler out: one lookup, then the processor jumps there.", nl: "Nummer erin, afhandeling eruit: één keer opzoeken, dan springt de processor erheen." },
        },
        {
          q: { en: "Why does a new USB mouse work without installing anything?", nl: "Waarom werkt een nieuwe USB-muis zonder iets te installeren?" },
          options: [{ en: "The mouse has the driver inside", nl: "De muis heeft de driver in zich" }, { en: "It reports a standard class, and the system has a driver for that class", nl: "Hij meldt een standaardklasse, en het systeem heeft een driver voor die klasse" }, { en: "Mice do not need drivers", nl: "Muizen hebben geen drivers nodig" }],
          answer: 1,
          explain: { en: "Class 0x03 (human interface device) has a standard driver on all three systems [@usbclass].", nl: "Klasse 0x03 (invoerapparaat) heeft op alle drie de systemen een standaarddriver [@usbclass]." },
        },
        {
          q: { en: "Where does a driver run?", nl: "Waar draait een driver?" },
          options: [{ en: "In user space", nl: "In de gebruikersruimte" }, { en: "Usually in kernel space", nl: "Meestal in de kernelruimte" }, { en: "In the device itself", nl: "In het apparaat zelf" }],
          answer: 1,
          explain: { en: "Usually in kernel space, which is why a bad driver can crash everything. Microkernels and Apple's DriverKit move them to user space.", nl: "Meestal in de kernelruimte, en daarom kan een slechte driver alles laten crashen. Microkernels en Apples DriverKit zetten ze in de gebruikersruimte." },
        },
      ],
    },
  ],
});
