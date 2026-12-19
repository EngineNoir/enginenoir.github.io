/*
 * sim/profiles.js: what makes each simulated system different. Mostly data; the Linux profile is
 * built by a small function, because the three Linux distros share most of it.
 *
 *   OS.sim.profile(system, variant)   the profile; variant is a Linux distro: ubuntu | fedora | arch
 *
 * Every profile has:
 *   id, name, family           "linux" | "windows" | "macos"
 *   kernel                      name, version and type of the kernel
 *   shell                       "bash" | "zsh" | "powershell" (see sim/shell.js)
 *   fs                          how paths work: separator, root, case sensitivity, home, trash
 *   apps                        the five shared programs: their name on this system and their process
 *   processes                   what runs right after start-up
 *   tree                        the files: a folder is an object, a file is a string (its contents)
 *   hidden                      names that are hidden without starting with a dot (Windows)
 *   readOnly                    folders the user may not change without admin rights
 *   devices                     hardware and the driver that handles it
 *   words                       small differences in wording (new folder, untitled file, line ending)
 *
 * Everything is made up for the simulation, but names, paths and messages follow the real systems.
 */
window.OS = window.OS || {};
OS.sim = OS.sim || {};

(function () {
  const exe = (what) => `(program: ${what})`;

  /*
   * Linux comes in distributions ("distros"): the same kernel with different programs around it.
   * The simulation has three. They share almost everything; DISTROS holds what differs.
   *   ubuntu   GNOME desktop with the Ubuntu dock on the left, apt and .deb packages
   *   fedora   plain GNOME desktop (no dock: the dash is in the Activities overview), dnf and .rpm
   *   arch     a minimal install: no desktop at all, only a text console (tty), pacman
   */
  const DISTROS = {
    ubuntu: {
      distro: "Ubuntu 24.04 LTS",
      host: "linux-pc",
      kernel: "6.8.0-45-generic",
      build: "#45-Ubuntu SMP PREEMPT_DYNAMIC Fri Aug 30 12:02:04 UTC 2024",
      osRelease: 'PRETTY_NAME="Ubuntu 24.04 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nVERSION="24.04 LTS (Noble Numbat)"\nID=ubuntu\nID_LIKE=debian\nHOME_URL="https://www.ubuntu.com/"\n',
      format: "ext4",
      pkg: { tool: "apt", format: ".deb", count: "1843 (dpkg), 11 (snap)" },
      download: ["installer.deb", "(a software package for Debian and Ubuntu)"],
      desktop: "GNOME 46",
      dock: true,
      bashVersion: "5.2.21",
    },
    fedora: {
      distro: "Fedora Linux 40 (Workstation Edition)",
      host: "fedora",
      kernel: "6.10.6-200.fc40.x86_64",
      build: "#1 SMP PREEMPT_DYNAMIC Mon Aug 19 14:09:30 UTC 2024",
      osRelease: 'NAME="Fedora Linux"\nVERSION="40 (Workstation Edition)"\nID=fedora\nVERSION_ID=40\nPRETTY_NAME="Fedora Linux 40 (Workstation Edition)"\nVARIANT="Workstation Edition"\nVARIANT_ID=workstation\nHOME_URL="https://fedoraproject.org/"\n',
      format: "btrfs",
      pkg: { tool: "dnf", format: ".rpm", count: "2051 (rpm), 9 (flatpak)" },
      download: ["installer.rpm", "(a software package for Fedora and Red Hat)"],
      desktop: "GNOME 46",
      dock: false,
      prompt: "brackets",
      bashVersion: "5.2.26",
    },
    arch: {
      distro: "Arch Linux",
      host: "archlinux",
      kernel: "6.10.10-arch1-1",
      build: "#1 SMP PREEMPT_DYNAMIC Thu, 12 Sep 2024 17:21:02 +0000",
      osRelease: 'NAME="Arch Linux"\nPRETTY_NAME="Arch Linux"\nID=arch\nBUILD_ID=rolling\nANSI_COLOR="38;2;23;147;209"\nHOME_URL="https://archlinux.org/"\n',
      format: "ext4",
      pkg: { tool: "pacman", format: ".pkg.tar.zst", count: "143 (pacman)" },
      download: null,
      desktop: null,
      tty: true,
      prompt: "brackets",
      bashVersion: "5.2.32",
    },
  };

  function linuxProfile(id) {
    const d = DISTROS[id];
    const k = d.kernel;
    const gui = !d.tty;
    const home = {
      Documents: { "notes.txt": "Notes for the lesson about operating systems.\nLinux uses / between folder names.\n", "plan.txt": "1. Try the terminal\n2. Compare with Windows\n" },
      Downloads: d.download ? { [d.download[0]]: d.download[1] } : {},
      ".bashrc": "# Settings for bash, read every time a terminal starts.\nalias ll='ls -l'\n",
      ".local": { share: { Trash: { files: {} } } },
    };
    if (gui) Object.assign(home, { Desktop: {}, Music: {}, Pictures: { "holiday.png": "(a picture)" }, ".profile": "# Read when you log in.\n" });
    else home[".bash_profile"] = "# Read when you log in on the console.\n[[ -f ~/.bashrc ]] && . ~/.bashrc\n";

    const etc = {
      hostname: d.host + "\n",
      "os-release": d.osRelease,
      passwd: "root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000:Student:/home/student:/bin/bash\n",
      hosts: `127.0.0.1 localhost\n127.0.1.1 ${d.host}\n`,
      fstab:
        d.format === "btrfs"
          ? "# <file system>  <mount point>  <type>  <options>\nUUID=3f1c…  /      btrfs  subvol=root,compress=zstd:1  0 0\nUUID=3f1c…  /home  btrfs  subvol=home,compress=zstd:1  0 0\nUUID=9A2B…  /boot/efi  vfat  umask=0077  0 2\n"
          : "# <file system>  <mount point>  <type>  <options>\n/dev/nvme0n1p2  /              ext4    defaults  0 1\n/dev/nvme0n1p1  /boot/efi      vfat    umask=0077 0 1\n",
    };
    if (id === "arch") etc["pacman.conf"] = "# The settings of pacman, the package manager of Arch Linux.\n[options]\nArchitecture = auto\n\n[core]\nInclude = /etc/pacman.d/mirrorlist\n\n[extra]\nInclude = /etc/pacman.d/mirrorlist\n";
    if (id === "fedora") etc["dnf"] = { "dnf.conf": "# The settings of dnf, the package manager of Fedora.\n[main]\ngpgcheck=True\ninstallonly_limit=3\n" };
    if (id === "ubuntu") etc["apt"] = { "sources.list": "# Where apt downloads packages. Ubuntu 24.04 keeps the real list in sources.list.d/ubuntu.sources\n" };

    const bootFiles = id === "ubuntu" ? { [`vmlinuz-${k}`]: "(the Linux kernel itself: the file that is loaded when the computer starts)", [`initrd.img-${k}`]: "(a small start-up file system with the drivers needed to find the disk)" } : id === "fedora" ? { [`vmlinuz-${k}`]: "(the Linux kernel itself: the file that is loaded when the computer starts)", [`initramfs-${k}.img`]: "(a small start-up file system with the drivers needed to find the disk)" } : { "vmlinuz-linux": "(the Linux kernel itself: Arch always calls it vmlinuz-linux)", "initramfs-linux.img": "(a small start-up file system with the drivers needed to find the disk)" };

    const processes = [
      { pid: 1, name: "systemd", user: "root", mem: 12, critical: "init" },
      { pid: 2, name: "kthreadd", user: "root", mem: 0, kernel: true },
      { pid: 15, name: "kworker/0:1", user: "root", mem: 0, kernel: true },
      { pid: 312, name: "systemd-journald", user: "root", mem: 24 },
      { pid: 330, name: "systemd-udevd", user: "root", mem: 9 },
      { pid: 401, name: "systemd-logind", user: "root", mem: 7 },
    ].concat(
      gui
        ? [
            { pid: 640, name: "NetworkManager", user: "root", mem: 18 },
            { pid: 702, name: id === "fedora" ? "firewalld" : "cupsd", user: "root", mem: 9 },
            { pid: 1180, name: "gnome-shell", user: "student", mem: 310, critical: "session" },
            { pid: 1215, name: "Xwayland", user: "student", mem: 60 },
            { pid: 1244, name: "pipewire", user: "student", mem: 14 },
          ]
        : [
            { pid: 410, name: "systemd-networkd", user: "systemd-network", mem: 8 },
            { pid: 412, name: "systemd-resolved", user: "systemd-resolve", mem: 11 },
            { pid: 498, name: "login", user: "root", mem: 4, restart: true },
          ]
    );

    return {
      id: "linux",
      variant: id,
      name: "Linux",
      distro: d.distro,
      distroInfo: d,
      host: d.host,
      tty: Boolean(d.tty),
      kernel: { name: "Linux", version: k, build: d.build, type: { en: "monolithic, with loadable modules", nl: "monolithisch, met laadbare modules" } },
      shell: "bash",
      fs: { sep: "/", root: "/", caseSensitive: true, home: "/home/student", trash: "/home/student/.local/share/Trash/files", format: d.format, exec: "ELF" },
      apps: {
        files: { name: { en: "Files", nl: "Bestanden" }, process: "nautilus", user: "student" },
        // On Arch there is no terminal program: the console itself is the terminal, and login starts bash.
        terminal: gui ? { name: { en: "Terminal", nl: "Terminal" }, process: "gnome-terminal-server", child: "bash", user: "student" } : { name: { en: "Console (tty1)", nl: "Console (tty1)" }, process: "bash", user: "student" },
        taskmgr: { name: { en: "System Monitor", nl: "Systeemmonitor" }, process: "gnome-system-monitor", user: "student" },
        editor: { name: { en: "Text Editor", nl: "Teksteditor" }, process: "gnome-text-editor", user: "student" },
        settings: { name: { en: "Settings", nl: "Instellingen" }, process: "gnome-control-center", user: "student" },
      },
      pidStart: gui ? 2400 : 610,
      pidStep: 1,
      processes,
      readOnly: ["/bin", "/boot", "/dev", "/etc", "/proc", "/root", "/usr", "/var", "/sbin", "/lib"],
      noRead: ["/root"],
      tree: {
        bin: { bash: exe("ELF executable"), ls: exe("ELF executable"), cat: exe("ELF executable"), ps: exe("ELF executable"), mkdir: exe("ELF executable") },
        boot: bootFiles,
        dev: { nvme0n1: "(device file: the whole SSD)", nvme0n1p1: "(device file: partition 1 of the SSD)", sda: "(device file: a USB stick, if one is plugged in)", null: "(device file: everything written here disappears)", tty1: "(device file: text console 1)", input: { event0: "(device file: the keyboard)", event1: "(device file: the mouse)" } },
        etc,
        home: { student: home },
        proc: { cpuinfo: "processor : 0\nmodel name : Simulated CPU @ 3.0GHz\ncpu cores : 4\n", meminfo: "MemTotal:       16314284 kB\nMemFree:         9120448 kB\n", version: `Linux version ${k} (simulated)\n` },
        root: {},
        tmp: {},
        usr: { bin: Object.assign({ python3: exe("ELF executable"), nano: exe("ELF executable") }, gui ? { "gnome-text-editor": exe("ELF executable") } : { vim: exe("ELF executable") }), lib: { modules: { [k]: { "e1000e.ko": "(kernel module: network card driver)", "snd-hda-intel.ko": "(kernel module: sound driver)", "usb-storage.ko": "(kernel module: USB stick driver)" } } }, share: {} },
        var: {
          log: id === "ubuntu" ? { syslog: "Dec 10 09:00:01 linux-pc systemd[1]: Started the simulated session.\nDec 10 09:00:03 linux-pc kernel: usb 1-1: new high-speed USB device\n" } : { README: "This system keeps its logs in the systemd journal, not in text files here.\nRead them with: journalctl\n" },
          lib: id === "arch" ? { pacman: {} } : id === "fedora" ? { dnf: {} } : { dpkg: {} },
        },
      },
      devices: [
        { kind: "disk", name: { en: "NVMe SSD, 512 GB", nl: "NVMe-SSD, 512 GB" }, driver: "nvme", file: "/dev/nvme0n1" },
        { kind: "keyboard", name: { en: "USB keyboard", nl: "USB-toetsenbord" }, driver: "usbhid", file: "/dev/input/event0" },
        { kind: "mouse", name: { en: "USB mouse", nl: "USB-muis" }, driver: "usbhid", file: "/dev/input/event1" },
        { kind: "network", name: { en: "Ethernet network card", nl: "Ethernet-netwerkkaart" }, driver: "e1000e", file: "enp0s31f6" },
        { kind: "sound", name: { en: "Sound card (HD Audio)", nl: "Geluidskaart (HD Audio)" }, driver: "snd_hda_intel", file: "/dev/snd/pcmC0D0p" },
        { kind: "usb", name: { en: "USB 3 controller", nl: "USB 3-controller" }, driver: "xhci_hcd", file: "/dev/bus/usb/001" },
      ],
      words: {
        newFolder: { en: "New Folder", nl: "Nieuwe map" },
        untitled: { en: "Untitled Document 1", nl: "Naamloos document 1" },
        lineEnding: "LF",
        trash: { en: "Trash", nl: "Prullenbak" },
        home: { en: "Home", nl: "Persoonlijke map" },
        computer: { en: "Other Locations", nl: "Andere locaties" },
        end: { en: "End Process", nl: "Proces beëindigen" },
      },
      shortcuts: { terminal: "Ctrl+Alt+T", taskmgr: { en: "search for System Monitor", nl: "zoek Systeemmonitor" }, hidden: "Ctrl+H", copy: "Ctrl+C", search: "Super" },
    };
  }

  OS.sim.profiles = {
    /* ================================================================ Linux (Ubuntu; see DISTROS above) */
    linux: linuxProfile("ubuntu"),

    /* ================================================================ Windows */
    windows: {
      id: "windows",
      name: "Windows",
      distro: "Windows 11",
      host: "DESKTOP-7Q2K9P",
      kernel: { name: "Windows NT", version: "10.0.22631", type: { en: "hybrid", nl: "hybride" } },
      shell: "powershell",
      fs: { sep: "\\", root: "C:\\", caseSensitive: false, home: "C:\\Users\\student", trash: "C:\\$Recycle.Bin", format: "NTFS", exec: "PE (.exe)" },
      apps: {
        files: { name: { en: "File Explorer", nl: "Verkenner" }, process: "explorer.exe", shared: true, user: "student" },
        terminal: { name: { en: "Terminal", nl: "Terminal" }, process: "WindowsTerminal.exe", child: "powershell.exe", user: "student" },
        taskmgr: { name: { en: "Task Manager", nl: "Taakbeheer" }, process: "Taskmgr.exe", user: "student" },
        editor: { name: { en: "Notepad", nl: "Kladblok" }, process: "notepad.exe", user: "student" },
        settings: { name: { en: "Settings", nl: "Instellingen" }, process: "SystemSettings.exe", user: "student" },
      },
      pidStart: 5120,
      pidStep: 4,
      processes: [
        { pid: 0, name: "System Idle Process", user: "SYSTEM", mem: 0, kernel: true },
        { pid: 4, name: "System", user: "SYSTEM", mem: 1, kernel: true },
        { pid: 132, name: "Registry", user: "SYSTEM", mem: 40, kernel: true },
        { pid: 456, name: "smss.exe", user: "SYSTEM", mem: 1, critical: "system" },
        { pid: 612, name: "csrss.exe", user: "SYSTEM", mem: 5, critical: "system" },
        { pid: 688, name: "wininit.exe", user: "SYSTEM", mem: 6, critical: "system" },
        { pid: 760, name: "services.exe", user: "SYSTEM", mem: 8, critical: "system" },
        { pid: 784, name: "lsass.exe", user: "SYSTEM", mem: 14, critical: "system" },
        { pid: 812, name: "winlogon.exe", user: "SYSTEM", mem: 9, critical: "system" },
        { pid: 936, name: "svchost.exe", user: "SYSTEM", mem: 22 },
        { pid: 1020, name: "svchost.exe", user: "NETWORK SERVICE", mem: 11 },
        { pid: 1288, name: "dwm.exe", user: "DWM-1", mem: 90 },
        { pid: 4312, name: "explorer.exe", user: "student", mem: 120, restart: true },
        { pid: 4888, name: "SearchHost.exe", user: "student", mem: 70 },
      ],
      hidden: ["$Recycle.Bin", "ProgramData", "AppData", "pagefile.sys", "NTUSER.DAT"],
      readOnly: ["C:\\Windows", "C:\\Program Files", "C:\\Program Files (x86)", "C:\\ProgramData"],
      noRead: [],
      tree: {
        "$Recycle.Bin": {},
        "Program Files": { "Windows NT": { Accessories: { "wordpad.exe": exe("PE executable") } }, "Common Files": {} },
        "Program Files (x86)": {},
        ProgramData: {},
        Users: {
          Public: { Documents: {} },
          student: {
            AppData: { Local: { Temp: {} }, Roaming: {} },
            Desktop: {},
            Documents: { "notes.txt": "Notes for the lesson about operating systems.\r\nWindows uses \\ between folder names.\r\n", "plan.txt": "1. Try the terminal\r\n2. Compare with Linux\r\n" },
            Downloads: { "setup.exe": "(an installer: a PE executable)" },
            Music: {},
            Pictures: { "holiday.png": "(a picture)" },
            "NTUSER.DAT": "(the user's part of the registry: settings in a database)",
          },
        },
        Windows: {
          "explorer.exe": exe("PE executable"),
          "notepad.exe": exe("PE executable"),
          System32: {
            "cmd.exe": exe("PE executable"),
            "ntoskrnl.exe": "(the Windows NT kernel itself)",
            "hal.dll": "(hardware abstraction layer: hides the differences between motherboards)",
            "kernel32.dll": "(library: the Windows API that programs call)",
            "ntdll.dll": "(library: the last step before the kernel)",
            "Taskmgr.exe": exe("PE executable"),
            drivers: { "stornvme.sys": "(driver: NVMe SSD)", "kbdhid.sys": "(driver: keyboard)", "mouhid.sys": "(driver: mouse)", "USBSTOR.SYS": "(driver: USB stick)", "HdAudio.sys": "(driver: sound)", etc: { hosts: "127.0.0.1 localhost\r\n" } },
          },
        },
        "pagefile.sys": "(the page file: memory pages that are moved to the disk)",
      },
      devices: [
        { kind: "disk", name: { en: "NVMe SSD, 512 GB", nl: "NVMe-SSD, 512 GB" }, driver: "stornvme.sys", file: "\\\\.\\PhysicalDrive0  (C:)" },
        { kind: "keyboard", name: { en: "HID keyboard", nl: "HID-toetsenbord" }, driver: "kbdhid.sys", file: "\\Device\\KeyboardClass0" },
        { kind: "mouse", name: { en: "HID mouse", nl: "HID-muis" }, driver: "mouhid.sys", file: "\\Device\\PointerClass0" },
        { kind: "network", name: { en: "Ethernet network card", nl: "Ethernet-netwerkkaart" }, driver: { en: "driver from the manufacturer", nl: "driver van de fabrikant" }, file: "Ethernet" },
        { kind: "sound", name: { en: "High Definition Audio", nl: "High Definition Audio" }, driver: "HdAudio.sys", file: "\\Device\\HdAudio" },
        { kind: "usb", name: { en: "USB 3 controller (xHCI)", nl: "USB 3-controller (xHCI)" }, driver: "USBXHCI.SYS", file: "\\Device\\USBPDO-0" },
      ],
      words: {
        newFolder: { en: "New folder", nl: "Nieuwe map" },
        untitled: { en: "Untitled", nl: "Naamloos" },
        lineEnding: "CRLF",
        trash: { en: "Recycle Bin", nl: "Prullenbak" },
        home: { en: "Home", nl: "Start" },
        computer: { en: "This PC", nl: "Deze pc" },
        end: { en: "End task", nl: "Taak beëindigen" },
      },
      shortcuts: { terminal: "Win+X → Terminal", taskmgr: "Ctrl+Shift+Esc", hidden: { en: "View → Show → Hidden items", nl: "Weergave → Weergeven → Verborgen items" }, copy: "Ctrl+C", search: "Win" },
    },

    /* ================================================================ macOS */
    macos: {
      id: "macos",
      name: "macOS",
      distro: "macOS 14 Sonoma",
      host: "Students-Mac",
      kernel: { name: "Darwin (XNU)", version: "23.6.0", type: { en: "hybrid (Mach + BSD)", nl: "hybride (Mach + BSD)" } },
      shell: "zsh",
      fs: { sep: "/", root: "/", caseSensitive: false, home: "/Users/student", trash: "/Users/student/.Trash", format: "APFS", exec: "Mach-O" },
      apps: {
        files: { name: { en: "Finder", nl: "Finder" }, process: "Finder", shared: true, user: "student" },
        terminal: { name: { en: "Terminal", nl: "Terminal" }, process: "Terminal", child: "zsh", user: "student" },
        taskmgr: { name: { en: "Activity Monitor", nl: "Activiteitenweergave" }, process: "Activity Monitor", user: "student" },
        editor: { name: { en: "TextEdit", nl: "Teksteditor" }, process: "TextEdit", user: "student" },
        settings: { name: { en: "System Settings", nl: "Systeeminstellingen" }, process: "System Settings", user: "student" },
      },
      pidStart: 812,
      pidStep: 1,
      processes: [
        { pid: 0, name: "kernel_task", user: "root", mem: 900, kernel: true },
        { pid: 1, name: "launchd", user: "root", mem: 20, critical: "init" },
        { pid: 98, name: "logd", user: "root", mem: 12 },
        { pid: 120, name: "mds", user: "root", mem: 45 },
        { pid: 141, name: "WindowServer", user: "_windowserver", mem: 220, critical: "session" },
        { pid: 160, name: "coreaudiod", user: "_coreaudiod", mem: 15 },
        { pid: 402, name: "loginwindow", user: "student", mem: 30, critical: "session" },
        { pid: 455, name: "Dock", user: "student", mem: 60 },
        { pid: 457, name: "SystemUIServer", user: "student", mem: 25 },
        { pid: 460, name: "Finder", user: "student", mem: 85, restart: true },
      ],
      readOnly: ["/System", "/bin", "/sbin", "/usr", "/Library", "/private", "/etc", "/dev"],
      sealed: ["/System", "/bin", "/sbin", "/usr"],
      noRead: ["/private/var/root"],
      tree: {
        Applications: {
          "Calculator.app": { Contents: { MacOS: { Calculator: exe("Mach-O executable") }, "Info.plist": "(information about the app)" } },
          "TextEdit.app": { Contents: { MacOS: { TextEdit: exe("Mach-O executable") }, "Info.plist": "(information about the app)" } },
          Utilities: {
            "Terminal.app": { Contents: { MacOS: { Terminal: exe("Mach-O executable") } } },
            "Activity Monitor.app": { Contents: { MacOS: { "Activity Monitor": exe("Mach-O executable") } } },
          },
        },
        Library: {},
        System: { Library: { Kernels: { kernel: "(the XNU kernel itself)" }, Extensions: { "IONVMeFamily.kext": { Contents: {} }, "IOHIDFamily.kext": { Contents: {} }, "AppleHDA.kext": { Contents: {} }, "IOUSBMassStorageDriver.kext": { Contents: {} } } } },
        Users: {
          Shared: {},
          student: {
            Desktop: {},
            Documents: { "notes.txt": "Notes for the lesson about operating systems.\nmacOS uses / between folder names, just like Linux.\n", "plan.txt": "1. Try the terminal\n2. Compare with Windows\n" },
            Downloads: { "installer.dmg": "(a disk image with an app inside)" },
            Library: { Preferences: {} },
            Movies: {},
            Music: {},
            Pictures: { "holiday.png": "(a picture)" },
            ".zshrc": "# Settings for zsh, read every time a terminal starts.\nalias ll='ls -l'\n",
            ".Trash": {},
          },
        },
        Volumes: { "Macintosh HD": {} },
        bin: { zsh: exe("Mach-O executable"), ls: exe("Mach-O executable"), cat: exe("Mach-O executable"), ps: exe("Mach-O executable") },
        dev: { disk0: "(device file: the internal SSD)", disk0s1: "(device file: partition 1)", null: "(device file: everything written here disappears)" },
        etc: { hosts: "127.0.0.1 localhost\n" },
        private: { tmp: {}, var: { root: {} } },
        usr: { bin: { python3: exe("Mach-O executable") }, lib: {} },
      },
      finderHidden: ["Library", "bin", "dev", "etc", "private", "usr", "Volumes"],
      devices: [
        { kind: "disk", name: { en: "Apple SSD, 512 GB", nl: "Apple-SSD, 512 GB" }, driver: "IONVMeFamily", file: "/dev/disk0" },
        { kind: "keyboard", name: { en: "Keyboard", nl: "Toetsenbord" }, driver: "IOHIDFamily", file: "IOHIDKeyboard" },
        { kind: "mouse", name: { en: "Trackpad", nl: "Trackpad" }, driver: "IOHIDFamily", file: "IOHIDPointing" },
        { kind: "network", name: { en: "Wi-Fi", nl: "Wifi" }, driver: { en: "Apple Wi-Fi driver", nl: "Apple-wifidriver" }, file: "en0" },
        { kind: "sound", name: { en: "Built-in speakers", nl: "Ingebouwde luidsprekers" }, driver: "AppleHDA / CoreAudio", file: "BuiltInSpeakerDevice" },
        { kind: "usb", name: { en: "USB controller", nl: "USB-controller" }, driver: "AppleUSBXHCI", file: "XHC1" },
      ],
      words: {
        newFolder: { en: "untitled folder", nl: "naamloze map" },
        untitled: { en: "Untitled", nl: "Naamloos" },
        lineEnding: "LF",
        trash: { en: "Trash", nl: "Prullenmand" },
        home: { en: "student", nl: "student" },
        computer: { en: "Macintosh HD", nl: "Macintosh HD" },
        end: { en: "Force Quit", nl: "Stop geforceerd" },
      },
      shortcuts: { terminal: { en: "Cmd+Space, type Terminal", nl: "Cmd+Spatie, typ Terminal" }, taskmgr: { en: "Cmd+Space, type Activity Monitor", nl: "Cmd+Spatie, typ Activiteitenweergave" }, hidden: "Cmd+Shift+.", copy: "Cmd+C", search: "Cmd+Space" },
    },
  };

  /* The profile of one system; for Linux, variant names the distro (default: Ubuntu). */
  OS.sim.DISTROS = Object.keys(DISTROS);
  const cache = {};
  OS.sim.profile = function (system, variant) {
    if (system !== "linux" || !variant || variant === "ubuntu" || !DISTROS[variant]) return OS.sim.profiles[system];
    return cache[variant] || (cache[variant] = linuxProfile(variant));
  };
})();
