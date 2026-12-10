/* content/home.js: the start page of "Operating systems" (#/). Topics are in the other files here. */
window.OS = window.OS || {};

OS.home = {
  kicker: { en: "Course · Simulator", nl: "Cursus · Simulator" },
  intro: {
    en: "Linux, Windows and macOS look very different, but they do the same work. In this course you use three simulated computers next to each other, and then look inside: what the **kernel** does, how programs ask it for help, and how it shares the processor, the memory, the files and the devices. At the end: virtual machines and containers.",
    nl: "Linux, Windows en macOS zien er heel anders uit, maar ze doen hetzelfde werk. In deze cursus gebruik je drie nagebootste computers naast elkaar, en daarna kijk je naar binnen: wat de **kernel** doet, hoe programma's hem om hulp vragen, en hoe hij de processor, het geheugen, de bestanden en de apparaten verdeelt. Aan het eind: virtuele machines en containers.",
  },
  blocks: [
    { h: { en: "How this course works", nl: "Hoe deze cursus werkt" } },
    {
      list: [
        { en: "**Topics 1 and 2**: what an operating system is, and the three systems from the outside.", nl: "**Onderwerp 1 en 2**: wat een besturingssysteem is, en de drie systemen van buiten." },
        { en: "**Topic 3**: the two worlds inside, user space and kernel space, and how a program asks the kernel for help.", nl: "**Onderwerp 3**: de twee werelden van binnen, gebruikersruimte en kernelruimte, en hoe een programma de kernel om hulp vraagt." },
        { en: "**Topics 4 to 7**: the three core tasks: task management, device management, and memory and file management.", nl: "**Onderwerp 4 tot en met 7**: de drie kerntaken: taakbeheer, apparaatbeheer, en geheugen- en bestandsbeheer." },
        { en: "**Topic 8**: virtual machines and containers.", nl: "**Onderwerp 8**: virtuele machines en containers." },
        { en: "**Topic 9**: tips, shortcuts and exercises to find your way in all three.", nl: "**Onderwerp 9**: tips, sneltoetsen en oefeningen om je weg te vinden in alle drie." },
      ],
    },
    {
      note: {
        kind: "tip",
        title: { en: "Just want to play?", nl: "Gewoon uitproberen?" },
        en: "Open the **[desktop simulator](#/desktop/linux)** for one computer with missions, or **[two systems side by side](#/compare/linux/windows)** to compare them. Nothing you do there can harm your own computer: it all runs in this page.",
        nl: "Open de **[bureaubladsimulator](#/desktop/linux)** voor één computer met opdrachten, of **[twee systemen naast elkaar](#/compare/linux/windows)** om ze te vergelijken. Niets wat je daar doet kan je eigen computer schaden: alles draait in deze pagina.",
      },
    },
  ],
};
