/* content/07-files.js: topic 7, file management: file systems, paths, rights, deleting. */
window.OS = window.OS || {};
OS.topics = OS.topics || [];

OS.topics.push({
  id: "files",
  title: { en: "File management", nl: "Bestandsbeheer" },
  minutes: 30,
  summary: { en: "File systems, how a path is found, rights, and what deleting really does.", nl: "Bestandssystemen, hoe een pad gevonden wordt, rechten, en wat verwijderen echt doet." },
  intro: {
    en: "A disk only knows numbered blocks. Names, folders, owners and dates are an invention of the **file system**: a set of tables on the disk that the kernel keeps up to date.",
    nl: "Een schijf kent alleen genummerde blokken. Namen, mappen, eigenaren en datums zijn een uitvinding van het **bestandssysteem**: een stel tabellen op de schijf die de kernel bijhoudt.",
  },
  blocks: [
    { h: { en: "Three file systems", nl: "Drie bestandssystemen" } },
    {
      table: {
        head: ["", "Linux", "Windows", "macOS"],
        rows: [
          [{ en: "Usual file system", nl: "Gebruikelijk bestandssysteem" }, "ext4 (or btrfs)", "NTFS", "APFS"],
          [{ en: "Information about a file", nl: "Gegevens over een bestand" }, { en: "an **inode**, with a number", nl: "een **inode**, met een nummer" }, { en: "a record in the **MFT** (Master File Table)", nl: "een record in de **MFT** (Master File Table)" }, { en: "an inode-like record, with a number", nl: "een soort inode, met een nummer" }],
          [{ en: "Rights", nl: "Rechten" }, { en: "`rwx` for owner, group, others", nl: "`rwx` voor eigenaar, groep, anderen" }, { en: "Lists of who may do what (ACLs)", nl: "Lijsten van wie wat mag (ACL's)" }, { en: "`rwx`, plus ACLs", nl: "`rwx`, plus ACL's" }],
          [{ en: "USB sticks", nl: "USB-sticks" }, { en: "Reads almost everything", nl: "Leest bijna alles" }, { en: "FAT32 / exFAT / NTFS", nl: "FAT32 / exFAT / NTFS" }, { en: "Reads NTFS, writes exFAT", nl: "Leest NTFS, schrijft exFAT" }],
        ],
      },
    },
    {
      note: {
        kind: "tip",
        en: "Want one USB stick for all three systems? Format it as **exFAT**: Linux, Windows and macOS can all read and write it [@exfat].",
        nl: "Wil je één USB-stick voor alle drie de systemen? Formatteer hem als **exFAT**: Linux, Windows en macOS kunnen er allemaal op lezen en schrijven [@exfat].",
      },
    },

    { h: { en: "How a path is found", nl: "Hoe een pad gevonden wordt" } },
    {
      p: {
        en: "A folder is really a small table: *name → number*. The number points to the inode (or MFT record) that holds everything about the file **except its name**: owner, rights, size, dates, and which blocks hold the data [@ext4; @mft; @apfs]. To open `/home/student/Documents/report.txt`, the kernel walks through the folders one by one.",
        nl: "Een map is eigenlijk een kleine tabel: *naam → nummer*. Het nummer wijst naar de inode (of het MFT-record) met alles over het bestand **behalve de naam**: eigenaar, rechten, grootte, datums, en welke blokken de gegevens bevatten [@ext4; @mft; @apfs]. Om `/home/student/Documents/report.txt` te openen, loopt de kernel de mappen een voor een af.",
      },
    },
    {
      widget: "files",
      title: { en: "Find and delete a file", nl: "Een bestand vinden en verwijderen" },
      tryThis: [
        { en: "Change the capitals in the path (for example `documents` and `REPORT.txt`) on each system. Where does it still work?", nl: "Verander de hoofdletters in het pad (bijvoorbeeld `documents` en `REPORT.txt`) op elk systeem. Waar werkt het nog?" },
        { en: "Try the path into alex's folder. At which step does the kernel stop you?", nl: "Probeer het pad naar de map van alex. Bij welke stap houdt de kernel je tegen?" },
        { en: "Switch to *Delete a file* and step through. After step 4, is the text still on the disk?", nl: "Ga naar *Een bestand verwijderen* en loop erdoor. Staat de tekst na stap 4 nog op de schijf?" },
      ],
    },
    {
      p: {
        en: "When a program opens a file, the kernel adds a row to the process's **file descriptor table** (Windows: *handle table*) and gives back the row number. From then on the program says \"read from 3\" instead of the whole path. Rows 0, 1 and 2 are always there: input, output and error output [@posixstdin]. That is how a terminal knows where to send `echo hello`.",
        nl: "Als een programma een bestand opent, zet de kernel een regel in de **tabel met bestandsdescriptoren** van het proces (Windows: *handletabel*) en geeft het regelnummer terug. Daarna zegt het programma \"lees uit 3\" in plaats van het hele pad. Regel 0, 1 en 2 zijn er altijd: invoer, uitvoer en foutuitvoer [@posixstdin]. Zo weet een terminal waar `echo hello` heen moet.",
      },
    },

    { h: { en: "Rights", nl: "Rechten" } },
    {
      p: {
        en: "On Linux and macOS `ls -l` shows rights like `-rw-r--r--`: three groups of three, for the **owner**, the **group** and **others** [@posixchmod]. `r` = read, `w` = write, `x` = run (for a folder: enter). Windows keeps a list per file instead: *student: Full control*, *Users: Read* [@winacl]. You see it under *Properties → Security*, or with `Get-Acl`.",
        nl: "Op Linux en macOS laat `ls -l` rechten zien als `-rw-r--r--`: drie groepjes van drie, voor de **eigenaar**, de **groep** en **anderen** [@posixchmod]. `r` = lezen, `w` = schrijven, `x` = uitvoeren (bij een map: binnengaan). Windows houdt per bestand een lijst bij: *student: Volledig beheer*, *Gebruikers: Lezen* [@winacl]. Je ziet die bij *Eigenschappen → Beveiliging*, of met `Get-Acl`.",
      },
    },

    { h: { en: "Practise in the three systems", nl: "Oefen in de drie systemen" } },
    {
      desktop: "linux",
      title: { en: "Folders and files", nl: "Mappen en bestanden" },
      missions: ["pwd", "mkdir", "save", "trash"],
      tryThis: [
        { en: "Make the folder with the terminal, then look for it in the file manager. Both show the same file system.", nl: "Maak de map met de terminal, en zoek hem dan in het bestandsbeheer. Allebei laten ze hetzelfde bestandssysteem zien." },
        { en: "Linux: `touch Notes.txt` and `touch notes.txt`. How many files are there? Try the same on Windows (`New-Item`) and macOS.", nl: "Linux: `touch Notes.txt` en `touch notes.txt`. Hoeveel bestanden zijn er? Probeer hetzelfde op Windows (`New-Item`) en macOS." },
        { en: "Try to write a file in `/etc`, `C:\\Windows` or `/System`. Which message do you get?", nl: "Probeer een bestand te schrijven in `/etc`, `C:\\Windows` of `/System`. Welke melding krijg je?" },
      ],
    },
    {
      commands: [
        { task: { en: "Show in which folder you are", nl: "Laat zien in welke map je bent" }, linux: ["pwd"], windows: ["Get-Location", "pwd", "gl"], macos: ["pwd"] },
        { task: { en: "List everything here, also hidden files", nl: "Toon alles hier, ook verborgen bestanden" }, linux: ["ls -a", "ls -la", "ls -al", "ls -A"], windows: ["Get-ChildItem -Force", "ls -Force", "dir -Force", "gci -Force"], macos: ["ls -a", "ls -la", "ls -al", "ls -A"] },
        { task: { en: "Go into the folder Documents", nl: "Ga de map Documents in" }, linux: ["cd Documents", "cd ~/Documents"], windows: ["cd Documents", "Set-Location Documents", "cd ~\\Documents", "sl Documents"], macos: ["cd Documents", "cd ~/Documents"] },
        { task: { en: "Make a folder `project`", nl: "Maak een map `project`" }, linux: ["mkdir project"], windows: ["mkdir project", "New-Item -ItemType Directory project", "New-Item project -ItemType Directory", "md project"], macos: ["mkdir project"] },
        { task: { en: "Show what is in `notes.txt`", nl: "Laat zien wat er in `notes.txt` staat" }, linux: ["cat notes.txt"], windows: ["Get-Content notes.txt", "cat notes.txt", "gc notes.txt", "type notes.txt"], macos: ["cat notes.txt"] },
        { task: { en: "Delete `old.txt`", nl: "Verwijder `old.txt`" }, linux: ["rm old.txt"], windows: ["Remove-Item old.txt", "rm old.txt", "del old.txt", "ri old.txt"], macos: ["rm old.txt"] },
      ],
      title: { en: "Files in the terminal", nl: "Bestanden in de terminal" },
    },

    {
      quiz: [
        {
          q: { en: "Where is the **name** of a file stored?", nl: "Waar wordt de **naam** van een bestand bewaard?" },
          options: [{ en: "In its inode", nl: "In zijn inode" }, { en: "In the folder that contains it", nl: "In de map waar het in staat" }, { en: "In the first block of the data", nl: "In het eerste blok van de gegevens" }],
          answer: 1,
          explain: { en: "The folder table links the name to a number. That is why renaming a large file is instant: only one line in the folder changes.", nl: "De maptabel koppelt de naam aan een nummer. Daarom gaat het hernoemen van een groot bestand meteen: alleen één regel in de map verandert." },
        },
        {
          q: { en: "You empty the trash. Is the data gone from the disk?", nl: "Je leegt de prullenbak. Zijn de gegevens van de schijf verdwenen?" },
          options: [{ en: "Yes, it is erased", nl: "Ja, ze zijn gewist" }, { en: "Not yet: the blocks are only marked free", nl: "Nog niet: de blokken zijn alleen als vrij gemarkeerd" }, { en: "It is moved to a hidden folder", nl: "Ze worden naar een verborgen map verplaatst" }],
          answer: 1,
          explain: { en: "Until new data is written there, recovery tools can find it back. SSDs with TRIM and encrypted disks make this much harder.", nl: "Tot er nieuwe gegevens overheen worden geschreven, kunnen herstelprogramma's ze terugvinden. SSD's met TRIM en versleutelde schijven maken dat veel moeilijker." },
        },
        {
          q: { en: "What does `x` mean for a folder on Linux?", nl: "Wat betekent `x` bij een map op Linux?" },
          options: [{ en: "You may delete it", nl: "Je mag hem verwijderen" }, { en: "You may go into it (and use the names in it)", nl: "Je mag erin (en de namen erin gebruiken)" }, { en: "It is a program", nl: "Het is een programma" }],
          answer: 1,
          explain: { en: "Without `x` on a folder, the kernel will not walk through it, even if you know the name of a file inside.", nl: "Zonder `x` op een map loopt de kernel er niet doorheen, ook al ken je de naam van een bestand erin." },
        },
      ],
    },
  ],
});
