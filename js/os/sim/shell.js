/*
 * sim/shell.js: the command line of the simulated computers.
 *
 *   const sh = OS.sim.shell(machine, { open(app, path), exit() })
 *   sh.prompt()            "student@linux-pc:~$ ", "student@Students-Mac ~ % " or "PS C:\Users\student> "
 *   sh.run(line)           → { out: [{ text, cls }], clear }   (cls: "err" | "dir" | "dim" | "")
 *   sh.complete(line)      → the line with the last word completed (Tab)
 *   sh.title()             the window title
 *
 * Linux (bash) and macOS (zsh) share the Unix commands, with the small differences of the real
 * systems (uname, free, lsblk, sw_vers, error messages). Windows has PowerShell: real cmdlet names,
 * their aliases (ls, dir, cd, cat, …) and PowerShell's own error messages.
 * Nothing here runs real code: every command is a small function on the simulated machine.
 */
window.OS = window.OS || {};
OS.sim = OS.sim || {};

(function () {
  /* ---------------------------------------------------------------- shared helpers */

  /* Split a command line into words; quotes keep spaces together. */
  function words(line) {
    const out = [];
    const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
    let m;
    while ((m = re.exec(line))) out.push(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]);
    return out;
  }

  /* Pad columns so they line up, like real command output. */
  function columns(rows, right) {
    const widths = [];
    rows.forEach((r) => r.forEach((cell, i) => (widths[i] = Math.max(widths[i] || 0, String(cell).length))));
    return rows.map((r) => r.map((cell, i) => (right && right.includes(i) ? String(cell).padStart(widths[i]) : i === r.length - 1 ? String(cell) : String(cell).padEnd(widths[i]))).join("  "));
  }

  const date = () => {
    const d = new Date();
    return { d, months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };
  };

  const line = (text, cls) => ({ text, cls: cls || "" });

  /* Pipes that both shells understand: | grep, | findstr, | Select-String, | sort, | head, | wc -l */
  function pipe(out, stage) {
    const w = words(stage);
    const cmd = (w[0] || "").toLowerCase();
    const arg = w.slice(1).filter((x) => !x.startsWith("-") && !x.startsWith("/"))[0] || "";
    const lines = out.filter((o) => o.cls !== "err");
    if (cmd === "grep" || cmd === "findstr" || cmd === "select-string" || cmd === "sls") {
      const ignore = cmd !== "grep" || w.includes("-i");
      return lines.filter((o) => (ignore ? o.text.toLowerCase().includes(arg.toLowerCase()) : o.text.includes(arg)));
    }
    if (cmd === "sort" || cmd === "sort-object") {
      // A table (PowerShell, tasklist) keeps its header above a line of dashes; only the rows are sorted.
      const rule = lines.findIndex((o, i) => i < 4 && /^[\s=-]+$/.test(o.text) && /[=-]/.test(o.text));
      const head = rule >= 0 ? lines.slice(0, rule + 1) : [];
      const rows = lines.slice(head.length).filter((o) => !(head.length && !o.text.trim()));
      return head.concat(rows.sort((a, b) => a.text.localeCompare(b.text)));
    }
    if (cmd === "head") return lines.slice(0, Number((w.find((x) => /^-\d+$/.test(x)) || "-10").slice(1)) || 10);
    if (cmd === "wc") return [line(String(lines.length))];
    if (cmd === "more" || cmd === "less" || cmd === "out-host") return lines;
    return null;
  }

  /* ---------------------------------------------------------------- Unix: bash and zsh */

  const UNIX_HELP = [
    ["ls [-a] [-l] [folder]", "list files (-a: also hidden ones, -l: details)"],
    ["cd folder", "go to a folder (cd .. = one up, cd ~ = home)"],
    ["pwd", "print the folder you are in"],
    ["cat file", "show what is in a file"],
    ["echo text [> file]", "print text, or write it to a file (>> adds to the end)"],
    ["mkdir [-p] name", "make a folder"],
    ["touch file", "make an empty file"],
    ["rm [-r] name", "delete (permanently, not to the trash!)"],
    ["cp from to / mv from to", "copy / move or rename"],
    ["ps [aux] / top", "show processes"],
    ["kill PID", "end a process"],
    ["whoami / hostname / uname -a", "who, which computer, which kernel"],
    ["sudo command", "run one command as administrator (root)"],
    ["df -h", "free space on the disks"],
    ["history / clear / exit", "earlier commands / empty the screen / close"],
  ];
  const LINUX_HELP = UNIX_HELP.concat([
    ["free -h", "memory use"],
    ["lsblk / lsusb / lsmod", "disks / USB devices / loaded kernel modules (drivers)"],
    ["xdg-open . / nautilus / gnome-text-editor file", "open a program"],
  ]);
  /* The help for one Linux distro: its package manager, and no desktop programs on Arch. */
  function linuxHelp(p) {
    const tool = (p.distroInfo && p.distroInfo.pkg.tool) || "apt";
    const install = { apt: "sudo apt install name", dnf: "sudo dnf install name", pacman: "sudo pacman -S name" }[tool];
    return LINUX_HELP.filter(([c]) => !(p.tty && c.startsWith("xdg-open"))).concat([
      [install, "install software with the package manager (" + tool + ")"],
      ["neofetch / fastfetch", "a summary of this system, with the logo of the distro"],
      ["uptime / ip a / systemctl", "time since start-up / network addresses / services"],
    ]);
  }
  const MAC_HELP = UNIX_HELP.concat([
    ["sw_vers", "the macOS version"],
    ["vm_stat", "memory use"],
    ["diskutil list / kextstat", "disks / loaded kernel extensions (drivers)"],
    ["open . / open -a TextEdit file", "open a program"],
    ["uptime / ifconfig", "time since start-up / network addresses"],
  ]);

  const UNIX_MSG = { ENOENT: "No such file or directory", EEXIST: "File exists", ENOTDIR: "Not a directory", EISDIR: "Is a directory", EACCES: "Permission denied", ENOTEMPTY: "Directory not empty", EINVAL: "Invalid argument", EROFS: "Read-only file system", EPERM: "Operation not permitted" };

  function unixShell(m, hooks) {
    const p = m.profile;
    const fs = m.fs;
    const mac = p.id === "macos";
    const sh = { cwd: fs.home.slice(), history: [] };

    const show = (path) => {
      const full = fs.format(path);
      const home = fs.format(fs.home);
      return full === home ? "~" : full.startsWith(home + "/") ? "~" + full.slice(home.length) : full;
    };

    // Ubuntu: student@linux-pc:~/Documents$   Fedora and Arch: [student@fedora Documents]$   macOS: student@Students-Mac Documents %
    const brackets = Boolean(p.distroInfo && p.distroInfo.prompt === "brackets");
    sh.prompt = () => (mac ? `student@${p.host} ${path1(sh.cwd)} % ` : brackets ? `[student@${p.host} ${path1(sh.cwd)}]$ ` : `student@${p.host}:${show(sh.cwd)}$ `);
    const path1 = (path) => (fs.format(path) === fs.format(fs.home) ? "~" : path.length ? path[path.length - 1] : "/");
    sh.title = () => (mac ? `student — ${p.shell} — 80×24` : p.tty ? "tty1" : `student@${p.host}: ${show(sh.cwd)}`);

    const notFound = (cmd) => line(mac ? `zsh: command not found: ${cmd}` : `${cmd}: command not found`, "err");

    function error(cmd, e, name) {
      let code = e.code || "EINVAL";
      if (code === "EACCES" && mac && (p.sealed || []).some((s) => fs.startsWith(e.path || [], s))) code = "EROFS";
      const msg = UNIX_MSG[code] || code;
      if (!mac && cmd === "ls") return line(`ls: cannot access '${name}': ${msg}`, "err");
      if (!mac && cmd === "mkdir") return line(`mkdir: cannot create directory ‘${name}’: ${msg}`, "err");
      if (!mac && cmd === "rm") return line(`rm: cannot remove '${name}': ${msg}`, "err");
      if (!mac && cmd === "cd") return line(`bash: cd: ${name}: ${msg}`, "err");
      if (mac && cmd === "cd") return line(`cd: ${msg.toLowerCase()}: ${name}`, "err");
      return line(`${cmd}: ${name}: ${msg}`, "err");
    }

    function flags(args) {
      const f = new Set();
      const rest = [];
      for (const a of args) {
        if (/^-[a-zA-Z]+$/.test(a)) for (const ch of a.slice(1)) f.add(ch);
        else if (a.startsWith("--")) f.add(a);
        else rest.push(a);
      }
      return { f, rest };
    }

    const resolve = (text) => fs.parse(text, sh.cwd);

    function mode(node) {
      if (node.type === "dir") return mac ? "drwxr-xr-x " : "drwxr-xr-x";
      return mac ? "-rw-r--r-- " : "-rw-r--r--";
    }

    function ls(args, admin) {
      const { f, rest } = flags(args);
      const targets = rest.length ? rest : ["."];
      const out = [];
      for (const t of targets) {
        const path = resolve(t);
        const node = fs.node(path);
        if (!node) {
          out.push(error("ls", { code: "ENOENT" }, t));
          continue;
        }
        let entries;
        try {
          entries = node.type === "dir" ? fs.list(path, admin) : [node];
        } catch (e) {
          out.push(error("ls", e, t));
          continue;
        }
        const all = f.has("a");
        if (!all) entries = entries.filter((e) => !e.name.startsWith("."));
        if (targets.length > 1) out.push(line(`${t}:`));
        if (f.has("l")) {
          if (node.type === "dir") out.push(line(`total ${entries.length * 8}`));
          const { d, months } = date();
          const stamp = `${months[d.getMonth()]} ${String(d.getDate()).padStart(2)} 09:00`;
          const rows = (all && node.type === "dir" ? [{ name: ".", type: "dir" }, { name: "..", type: "dir" }] : []).concat(entries).map((e) => [mode(e), e.type === "dir" ? (e.children ? e.children.length + 2 : 2) : 1, e.parent && fs.pathOf(e)[0] !== fs.home[0] ? "root" : "student", mac ? "staff" : e.parent && fs.pathOf(e)[0] !== fs.home[0] ? "root" : "student", e.type === "dir" ? (mac ? 64 + 32 * (e.children ? e.children.length : 0) : 4096) : fs.size(e), stamp, e.name]);
          columns(rows, [1, 4]).forEach((text, i) => out.push(line(text, rows[i][0].startsWith("d") ? "dir" : "")));
        } else {
          const names = (all && node.type === "dir" ? [{ name: ".", type: "dir" }, { name: "..", type: "dir" }] : []).concat(entries);
          if (names.length) out.push({ parts: names.map((e) => ({ text: e.name, cls: e.type === "dir" ? "dir" : "" })) });
        }
        m.action("list", { path: fs.format(path), hidden: all, system: p.id });
      }
      return out;
    }

    function psList(all) {
      if (!all) {
        const own = m.processes.filter((x) => x.pid === sh.pid);
        const rows = [["PID", "TTY", "TIME", "CMD"]].concat(own.map((x) => [x.pid, mac ? "ttys000" : "pts/0", "00:00:00", x.name]));
        rows.push(["" + (m.nextPid + 1), mac ? "ttys000" : "pts/0", "00:00:00", "ps"]);
        return columns(rows, [0]).map((t) => line(t));
      }
      const rows = [["USER", "PID", "%CPU", "%MEM", "COMMAND"]].concat(m.processes.slice().sort((a, b) => a.pid - b.pid).map((x) => [x.user, x.pid, x.cpu.toFixed(1), ((x.mem / 16384) * 100).toFixed(1), x.kernel && !mac ? `[${x.name}]` : x.name]));
      return columns(rows, [1, 2, 3]).map((t) => line(t));
    }

    function top() {
      const t = m.totals();
      const out = [
        line(mac ? `Processes: ${m.processes.length} total` : `top - 09:00:00 up ${Math.floor(m.uptime() / 60)} min,  1 user,  load average: 0.12, 0.08, 0.05`),
        line(mac ? `CPU usage: ${t.cpu.toFixed(1)}% user` : `Tasks: ${m.processes.length} total,   1 running`),
        line(mac ? `PhysMem: ${(t.mem / 1024).toFixed(1)}G used` : `MiB Mem :  ${t.memTotal}.0 total,  ${t.memTotal - t.mem}.0 free,  ${t.mem}.0 used`),
        line(""),
      ];
      const rows = [mac ? ["PID", "COMMAND", "%CPU", "MEM"] : ["PID", "USER", "%CPU", "RES", "COMMAND"]].concat(
        m.processes
          .slice()
          .sort((a, b) => b.cpu - a.cpu)
          .slice(0, 10)
          .map((x) => (mac ? [x.pid, x.name, x.cpu.toFixed(1), x.mem + "M"] : [x.pid, x.user, x.cpu.toFixed(1), x.mem * 1024, x.name]))
      );
      return out.concat(columns(rows, [0, 2, 3]).map((t) => line(t))).concat(line("(the real top keeps refreshing; press q to stop it)", "dim"));
    }

    const COMMANDS = {
      help: () => (mac ? MAC_HELP : linuxHelp(p)).map(([c, d]) => ({ parts: [{ text: c.padEnd(34), cls: "dir" }, { text: d, cls: "" }] })),
      ls: (a, admin) => ls(a, admin),
      dir: mac ? null : (a, admin) => ls(a, admin),
      ll: (a, admin) => ls(["-l"].concat(a), admin),
      pwd: () => {
        m.action("pwd", { path: fs.format(sh.cwd) });
        return [line(fs.format(fs.canonical(sh.cwd)))];
      },
      cd: (a, admin) => {
        const target = a[0] == null || a[0] === "~" ? fs.home.slice() : a[0] === "-" ? sh.last || sh.cwd : resolve(a[0]);
        try {
          fs.dir(target, admin);
        } catch (e) {
          return [error("cd", e, a[0])];
        }
        sh.last = sh.cwd;
        sh.cwd = fs.canonical(target);
        m.action("cd", { path: fs.format(sh.cwd) });
        return [];
      },
      cat: (a, admin) => {
        if (!a.length) return [line("(cat without a file waits for you to type; press Ctrl+D to stop)", "dim")];
        const out = [];
        for (const name of a) {
          try {
            fs.read(resolve(name), admin)
              .replace(/\r/g, "")
              .split("\n")
              .forEach((t, i, all) => (i < all.length - 1 || t) && out.push(line(t)));
            m.action("read", { path: fs.format(resolve(name)) });
          } catch (e) {
            out.push(error("cat", e, name));
          }
        }
        return out;
      },
      echo: (a) => [line(a.join(" "))],
      mkdir: (a, admin) => {
        const { f, rest } = flags(a);
        if (!rest.length) return [line(mac ? "usage: mkdir [-pv] [-m mode] directory_name ..." : "mkdir: missing operand", "err")];
        const out = [];
        for (const name of rest) {
          try {
            fs.mkdir(resolve(name), { parents: f.has("p"), admin });
            m.action("mkdir", { path: fs.format(resolve(name)), via: "terminal" });
          } catch (e) {
            out.push(error("mkdir", e, name));
          }
        }
        return out;
      },
      touch: (a, admin) => {
        const out = [];
        for (const name of a) {
          try {
            const path = resolve(name);
            const node = fs.node(path);
            if (node) node.modified = fs.clock++;
            else fs.write(path, "", { admin });
            m.action("write", { path: fs.format(path), via: "terminal" });
          } catch (e) {
            out.push(error("touch", e, name));
          }
        }
        return out;
      },
      rm: (a, admin) => {
        const { f, rest } = flags(a);
        if (!rest.length) return [line(mac ? "usage: rm [-f | -i] [-dIPRrvWx] file ..." : "rm: missing operand", "err")];
        const out = [];
        for (const name of rest) {
          const path = resolve(name);
          const node = fs.node(path);
          try {
            if (!node) throw new OS.sim.FsError("ENOENT", path);
            if (node.type === "dir" && !(f.has("r") || f.has("R"))) throw new OS.sim.FsError("EISDIR", path);
            fs.remove(path, { recursive: true, admin });
            m.action("delete", { path: fs.format(path), via: "terminal", trash: false });
          } catch (e) {
            if (!(f.has("f") && e.code === "ENOENT")) out.push(error("rm", e, name));
          }
        }
        return out;
      },
      rmdir: (a, admin) => {
        const out = [];
        for (const name of a) {
          try {
            const node = fs.node(resolve(name));
            if (node && node.type !== "dir") throw new OS.sim.FsError("ENOTDIR", resolve(name));
            fs.remove(resolve(name), { admin });
            m.action("delete", { path: fs.format(resolve(name)), via: "terminal", trash: false });
          } catch (e) {
            out.push(error("rmdir", e, name));
          }
        }
        return out;
      },
      cp: (a, admin) => {
        const { f, rest } = flags(a);
        if (rest.length < 2) return [line(mac ? "usage: cp [-R] source_file target_file" : "cp: missing destination file operand", "err")];
        try {
          fs.copy(resolve(rest[0]), resolve(rest[1]), { recursive: f.has("r") || f.has("R"), admin });
          m.action("copy", { from: rest[0], to: rest[1] });
          return [];
        } catch (e) {
          if (e.code === "EISDIR") return [line(mac ? `cp: ${rest[0]} is a directory (not copied).` : `cp: -r not specified; omitting directory '${rest[0]}'`, "err")];
          return [error("cp", e, rest[0])];
        }
      },
      mv: (a, admin) => {
        if (a.length < 2) return [line(mac ? "usage: mv source target" : "mv: missing destination file operand", "err")];
        try {
          fs.move(resolve(a[0]), resolve(a[1]), { admin });
          m.action("move", { from: a[0], to: a[1] });
          return [];
        } catch (e) {
          return [error("mv", e, a[0])];
        }
      },
      clear: () => ({ clear: true }),
      whoami: (a, admin) => [line(admin ? "root" : "student")],
      hostname: () => [line(p.host)],
      uname: (a) => {
        m.action("kernel", { via: "terminal" });
        const all = a.includes("-a");
        if (mac) return [line(all ? `Darwin ${p.host} ${p.kernel.version} Darwin Kernel Version ${p.kernel.version}: (simulated) arm64` : a.includes("-r") ? p.kernel.version : "Darwin")];
        return [line(all ? `Linux ${p.host} ${p.kernel.version} ${p.kernel.build || "#1 SMP"} x86_64 GNU/Linux` : a.includes("-r") ? p.kernel.version : "Linux")];
      },
      ps: (a) => psList(a.some((x) => /a|e/.test(x))),
      top: () => top(),
      kill: (a, admin) => {
        const pids = a.filter((x) => /^\d+$/.test(x)).map(Number);
        if (!pids.length) return [line(mac ? "kill: not enough arguments" : "kill: usage: kill [-s sigspec | -n signum | -sigspec] pid | jobspec ... or kill -l [sigspec]", "err")];
        const out = [];
        for (const pid of pids) {
          const r = m.kill(pid, { admin, via: "terminal" });
          if (r.error === "ESRCH") out.push(line(mac ? `kill: kill ${pid} failed: no such process` : `bash: kill: (${pid}) - No such process`, "err"));
          else if (r.error) out.push(line(mac ? `kill: kill ${pid} failed: operation not permitted` : `bash: kill: (${pid}) - Operation not permitted`, "err"));
        }
        return out;
      },
      killall: (a, admin) => {
        const name = a.filter((x) => !x.startsWith("-"))[0];
        const hits = m.processes.filter((x) => x.name === name);
        if (!hits.length) return [line(mac ? `No matching processes belonging to you were found` : `${name}: no process found`, "err")];
        const out = [];
        for (const x of hits) if (m.kill(x.pid, { admin, via: "terminal" }).error) out.push(line(`${name}(${x.pid}): Operation not permitted`, "err"));
        return out;
      },
      df: () =>
        columns(mac ? [["Filesystem", "Size", "Used", "Avail", "Capacity", "Mounted on"], ["/dev/disk3s1s1", "460Gi", "10Gi", "301Gi", "4%", "/"], ["/dev/disk3s5", "460Gi", "140Gi", "301Gi", "32%", "/System/Volumes/Data"]] : [["Filesystem", "Size", "Used", "Avail", "Use%", "Mounted on"], ["/dev/nvme0n1p2", "468G", "121G", "323G", "28%", "/"], ["/dev/nvme0n1p1", "1.1G", "6.1M", "1.1G", "1%", "/boot/efi"], ["tmpfs", "7.8G", "0", "7.8G", "0%", "/tmp"]]).map((t) => line(t)),
      free: mac
        ? null
        : () => {
            const t = m.totals();
            return columns([["", "total", "used", "free"], ["Mem:", (t.memTotal / 1024).toFixed(1) + "Gi", (t.mem / 1024).toFixed(1) + "Gi", ((t.memTotal - t.mem) / 1024).toFixed(1) + "Gi"], ["Swap:", "2.0Gi", "0B", "2.0Gi"]], [1, 2, 3]).map((x) => line(x));
          },
      vm_stat: mac
        ? () => {
            const t = m.totals();
            return [line("Mach Virtual Memory Statistics: (page size of 16384 bytes)"), line(`Pages free:                               ${Math.round(((t.memTotal - t.mem) * 1024) / 16)}.`), line(`Pages active:                             ${Math.round((t.mem * 1024) / 16)}.`)];
          }
        : null,
      lsblk: mac ? null : () => columns([["NAME", "MAJ:MIN", "SIZE", "TYPE", "MOUNTPOINTS"], ["nvme0n1", "259:0", "476.9G", "disk", ""], ["├─nvme0n1p1", "259:1", "1.1G", "part", "/boot/efi"], ["└─nvme0n1p2", "259:2", "475.8G", "part", "/"]]).map((t) => line(t)),
      lsusb: mac ? null : () => [line("Bus 001 Device 001: ID 1d6b:0003 Linux Foundation 3.0 root hub"), line("Bus 001 Device 002: ID 0001:0001 USB keyboard (simulated)"), line("Bus 001 Device 003: ID 0001:0002 USB mouse (simulated)")],
      lsmod: mac
        ? null
        : () => {
            m.action("drivers", { via: "terminal" });
            return columns([["Module", "Size", "Used by"], ["nvme", "61440", "2"], ["usbhid", "77824", "0"], ["e1000e", "352256", "0"], ["snd_hda_intel", "61440", "3"], ["xhci_hcd", "348160", "1 xhci_pci"], ["ext4", "1081344", "1"]], [1]).map((t) => line(t));
          },
      sw_vers: mac ? () => [line("ProductName:\t\tmacOS"), line("ProductVersion:\t\t14.6"), line("BuildVersion:\t\t23G80")] : null,
      diskutil: mac ? (a) => (a[0] === "list" ? [line("/dev/disk0 (internal, physical):"), line("   #:   TYPE NAME                    SIZE       IDENTIFIER"), line("   0:   GUID_partition_scheme        *500.3 GB   disk0"), line("   1:   Apple_APFS Container disk3   494.4 GB   disk0s2")] : [line("Usage:  diskutil list", "err")]) : null,
      kextstat: mac
        ? () => {
            m.action("drivers", { via: "terminal" });
            return [line("Executing: /usr/bin/kmutil showloaded", "dim"), line("Index Refs Name (Version)"), line("   12   4 com.apple.iokit.IONVMeFamily (2.1.0)"), line("   34   9 com.apple.iokit.IOHIDFamily (2.0.0)"), line("   51   2 com.apple.driver.AppleHDA (340.2)"), line("   60   1 com.apple.iokit.IOUSBMassStorageDriver (232)")];
          }
        : null,
      history: () => sh.history.map((h, i) => line(`${String(i + 1).padStart(5)}  ${h}`)),
      date: () => [line(new Date().toString().replace(/ GMT.*/, ""))],
      which: (a) => a.map((x) => (COMMANDS[x] && !tools.missing(x) ? line(mac ? `/bin/${x}` : `/usr/bin/${x}`) : line(mac ? `${x} not found` : "", mac ? "err" : ""))).filter((o) => o.text),
      man: (a) => {
        const entry = (mac ? MAC_HELP : linuxHelp(p)).find(([c]) => c.split(/[ /]/)[0] === a[0]);
        return entry ? [line(`${a[0]}: ${entry[1]}`), line("(the real man page is much longer; press q to close it)", "dim")] : [line(`No manual entry for ${a[0] || ""}`, "err")];
      },
      exit: () => ({ exit: true }),
      logout: () => ({ exit: true }),
      "xdg-open": mac ? null : (a) => openPath(a[0] || "."),
      open: mac
        ? (a) => {
            const app = a[0] === "-a" ? a[1] : null;
            if (app) return openApp(app, a[2]);
            return openPath(a[0] || ".");
          }
        : null,
      nautilus: mac || p.tty ? null : (a) => openPath(a[0] || "."),
      "gnome-text-editor": mac || p.tty ? null : (a) => openFile(a[0]),
      "gnome-system-monitor": mac || p.tty ? null : () => (hooks.open("taskmgr"), []),
      "gnome-control-center": mac || p.tty ? null : () => (hooks.open("settings"), []),
      nano: (a) => (p.tty ? openFile(a[0], "nano") : [line("nano is a text editor inside the terminal. In this simulation the file opens in the text editor instead.", "dim")].concat(openFile(a[0]))),
      python3: () => [line("Python 3.12.3 (simulated)"), line("Python cannot run in this simulation. Try the Python course on this site!", "dim")],
      brew: mac ? () => [line("zsh: command not found: brew", "err"), line("(Homebrew is not part of macOS: you install it yourself)", "dim")] : null,
    };

    /* On a console without a desktop (Arch) there is no screen to draw a window on. */
    const noDisplay = (prog) => [line(prog === "xdg-open" ? "xdg-open: no method available for opening this file" : `Gtk-WARNING **: cannot open display: `, "err"), line("(this is a minimal install without a desktop: everything happens in the console)", "dim")];

    // neofetch, the package managers and a few more commands: sim/unixtools.js
    const tools = OS.sim.unixTools ? OS.sim.unixTools(m, { line, columns, sh }) : { commands: {}, notFound: () => [], missing: () => false };
    Object.assign(COMMANDS, tools.commands);
    const unknown = (cmd) => [notFound(cmd)].concat(tools.notFound(cmd));

    function openPath(text) {
      if (p.tty) return noDisplay("xdg-open");
      const path = resolve(text);
      const node = fs.node(path);
      if (!node) return [line(mac ? `The file ${fs.format(path)} does not exist.` : `gio: file://${fs.format(path)}: Error when getting information for file “${fs.format(path)}”: No such file or directory`, "err")];
      if (node.type === "dir" && !/\.app$/.test(node.name)) hooks.open("files", path);
      else if (/\.app$/.test(node.name)) return openApp(node.name.replace(/\.app$/, ""));
      else hooks.open("editor", path);
      return [];
    }

    function openFile(text, prog) {
      if (p.tty) return prog === "nano" ? [line(`nano is a text editor inside the console. In this simulation you write files with: echo text > ${text || "file"}`, "dim")] : noDisplay(prog);
      if (!text) return hooks.open("editor"), [];
      const path = resolve(text);
      if (fs.node(path) && fs.node(path).type === "dir") return [line(`${text}: is a directory`, "err")];
      hooks.open("editor", path);
      return [];
    }

    function openApp(name, file) {
      const key = { textedit: "editor", terminal: "terminal", finder: "files", "activity monitor": "taskmgr", "system settings": "settings" }[String(name).toLowerCase()];
      if (!key) return [line(`Unable to find application named '${name}'`, "err")];
      hooks.open(key, file ? resolve(file) : undefined);
      return [];
    }

    function expand(text) {
      const vars = { HOME: fs.format(fs.home), USER: "student", SHELL: mac ? "/bin/zsh" : "/bin/bash", PWD: fs.format(sh.cwd), PATH: mac ? "/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin" : "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin", HOSTNAME: p.host };
      return text.replace(/\$\{?([A-Z]+)\}?/g, (x, name) => (name in vars ? vars[name] : ""));
    }

    function runOne(text, admin) {
      let redirect = null;
      const r = text.match(/^(.*?)\s*(>>?)\s*(\S+)\s*$/);
      if (r && !/^\s*$/.test(r[1])) {
        text = r[1];
        redirect = { append: r[2] === ">>", file: r[3] };
      }
      const w = words(expand(text));
      if (!w.length) return { out: [] };
      let [cmd, ...args] = w;
      if (cmd === "sudo") {
        if (!args.length) return { out: [line("usage: sudo command", "err")] };
        m.action("sudo", {});
        return runOne(args.join(" ") + (redirect ? ` ${redirect.append ? ">>" : ">"} ${redirect.file}` : ""), true);
      }
      const fn = COMMANDS[cmd];
      if (!fn) return { out: unknown(cmd) };
      m.action("cmd", { name: cmd, args, line: text });
      const result = fn(args, admin);
      if (result === null) return { out: unknown(cmd) }; // a program that is not installed (yet)
      if (result && !Array.isArray(result)) return result;
      let out = result || [];
      if (redirect) {
        const content = out
          .filter((o) => o.cls !== "err")
          .map((o) => (o.parts ? o.parts.map((x) => x.text).join(o.join != null ? o.join : "  ") : o.text))
          .join("\n");
        try {
          fs.write(resolve(redirect.file), content + (content ? "\n" : ""), { append: redirect.append, admin });
          m.action("write", { path: fs.format(resolve(redirect.file)), via: "terminal" });
        } catch (e) {
          return { out: [line(mac ? `zsh: ${UNIX_MSG[e.code] ? UNIX_MSG[e.code].toLowerCase() : e.code}: ${redirect.file}` : `bash: ${redirect.file}: ${UNIX_MSG[e.code] || e.code}`, "err")] };
        }
        out = out.filter((o) => o.cls === "err");
      }
      return { out };
    }

    sh.run = function (input) {
      const text = input.trim();
      if (!text) return { out: [] };
      sh.history.push(text);
      const [first, ...stages] = text.split("|");
      let result;
      try {
        result = runOne(first.trim(), false);
      } catch (e) {
        if (!(e instanceof OS.sim.FsError)) throw e;
        result = { out: [error(words(first)[0] || "", e, String(e.path))] };
      }
      for (const stage of stages) {
        if (!result.out) break;
        const piped = pipe(result.out, stage.trim());
        if (!piped) return { out: [notFound(words(stage)[0] || "")] };
        result.out = piped;
      }
      return result;
    };

    sh.complete = (input) => completeUnix(input, sh, fs, Object.keys(COMMANDS).filter((k) => COMMANDS[k]));
    return sh;
  }

  function completeUnix(input, sh, fs, commands) {
    const parts = input.split(/(\s+)/);
    const last = parts[parts.length - 1];
    if (parts.length === 1) {
      const hits = commands.filter((c) => c.startsWith(last));
      return hits.length === 1 ? hits[0] + " " : input;
    }
    const slash = last.lastIndexOf(fs.sep === "\\" ? "\\" : "/");
    const dirText = slash >= 0 ? last.slice(0, slash + 1) : "";
    const stem = last.slice(slash + 1);
    try {
      const dir = fs.parse(dirText || ".", sh.cwd);
      const names = fs.list(dir).filter((e) => (fs.caseSensitive ? e.name.startsWith(stem) : e.name.toLowerCase().startsWith(stem.toLowerCase())));
      if (names.length !== 1) return input;
      const e = names[0];
      const name = /\s/.test(e.name) ? e.name.replace(/ /g, "\\ ") : e.name;
      parts[parts.length - 1] = dirText + name + (e.type === "dir" ? fs.sep : " ");
      return parts.join("");
    } catch (e) {
      return input;
    }
  }

  /* ---------------------------------------------------------------- Windows: PowerShell */

  const PS_HELP = [
    ["Get-ChildItem   (ls, dir)", "list files; -Force also shows hidden ones"],
    ["Set-Location    (cd)", "go to a folder (cd .. = one up, cd ~ = home)"],
    ["Get-Location    (pwd)", "print the folder you are in"],
    ["Get-Content     (cat, type)", "show what is in a file"],
    ["Write-Output    (echo)", "print text; > file writes it to a file"],
    ["New-Item        (ni, mkdir)", "make a file, or a folder with -ItemType Directory"],
    ["Remove-Item     (rm, del)", "delete (permanently!); -Recurse for a full folder"],
    ["Copy-Item / Move-Item (cp / mv)", "copy / move or rename"],
    ["Get-Process     (ps)", "show processes"],
    ["Stop-Process    (kill)", "end a process: -Id 1234 or -Name notepad"],
    ["tasklist / taskkill /PID 1234", "the older commands for the same"],
    ["whoami / hostname / systeminfo", "who, which computer, which Windows"],
    ["Get-PSDrive / Get-PnpDevice", "drives / devices"],
    ["notepad file / explorer . / taskmgr", "open a program"],
    ["Start-Process powershell -Verb RunAs", "a terminal with administrator rights"],
    ["Get-History / Clear-Host (cls) / exit", "earlier commands / empty the screen / close"],
  ];

  /* Cmdlets with their aliases and parameters ("name": takes a value). */
  const PS_CMDLETS = {
    "Get-ChildItem": { aliases: ["ls", "dir", "gci"], params: ["Path:v", "LiteralPath:v", "Filter:v", "Force", "Recurse", "Name", "Directory", "File", "Hidden", "Attributes:v"] },
    "Set-Location": { aliases: ["cd", "sl", "chdir"], params: ["Path:v", "LiteralPath:v"] },
    "Get-Location": { aliases: ["pwd", "gl"], params: [] },
    "Get-Content": { aliases: ["cat", "type", "gc"], params: ["Path:v", "LiteralPath:v", "TotalCount:v", "Tail:v"] },
    "Write-Output": { aliases: ["echo", "write"], params: ["InputObject:v"] },
    "New-Item": { aliases: ["ni"], params: ["Path:v", "Name:v", "ItemType:v", "Value:v", "Force"] },
    mkdir: { aliases: ["md"], params: ["Path:v", "Name:v", "Force"] },
    "Remove-Item": { aliases: ["rm", "del", "erase", "rd", "rmdir", "ri"], params: ["Path:v", "LiteralPath:v", "Recurse", "Force"] },
    "Copy-Item": { aliases: ["cp", "copy", "cpi"], params: ["Path:v", "Destination:v", "Recurse", "Force"] },
    "Move-Item": { aliases: ["mv", "move", "mi"], params: ["Path:v", "Destination:v", "Force"] },
    "Rename-Item": { aliases: ["ren", "rni"], params: ["Path:v", "NewName:v"] },
    "Clear-Host": { aliases: ["cls", "clear"], params: [] },
    "Get-Process": { aliases: ["ps", "gps"], params: ["Name:v", "Id:v"] },
    "Stop-Process": { aliases: ["kill", "spps"], params: ["Id:v", "Name:v", "Force"] },
    "Get-History": { aliases: ["history", "h", "ghy"], params: [] },
    "Get-Help": { aliases: ["help", "man"], params: ["Name:v"] },
    "Get-PSDrive": { aliases: ["gdr"], params: [] },
    "Get-PnpDevice": { aliases: [], params: ["Class:v"] },
    "Get-Date": { aliases: ["date"], params: [] },
    "Start-Process": { aliases: ["start", "saps"], params: ["FilePath:v", "Verb:v", "ArgumentList:v"] },
    "Get-ComputerInfo": { aliases: [], params: [] },
    "Test-Path": { aliases: [], params: ["Path:v"] },
  };
  const PS_ALIAS = {};
  for (const [name, def] of Object.entries(PS_CMDLETS)) {
    PS_ALIAS[name.toLowerCase()] = name;
    for (const a of def.aliases) PS_ALIAS[a] = name;
  }

  function powershell(m, hooks) {
    const p = m.profile;
    const fs = m.fs;
    const sh = { cwd: fs.home.slice(), history: [], admin: false };

    sh.prompt = () => `PS ${fs.format(fs.canonical(sh.cwd))}> `;
    sh.title = () => (sh.admin ? "Administrator: Windows PowerShell" : "Windows PowerShell");

    const resolve = (text) => fs.parse(text, sh.cwd);
    const notRecognized = (cmd) => [
      line(`${cmd} : The term '${cmd}' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.`, "err"),
    ];
    const ERR = {
      ENOENT: (c, t) => `${c} : Cannot find path '${t}' because it does not exist.`,
      EEXIST: (c, t) => `${c} : An item with the specified name ${t} already exists.`,
      EACCES: (c, t) => `${c} : Access to the path '${t}' is denied.`,
      EISDIR: (c, t) => `${c} : Access to the path '${t}' is denied.`,
      ENOTDIR: (c, t) => `${c} : Cannot find path '${t}' because it does not exist.`,
      ENOTEMPTY: (c, t) => `${c} : The item at ${t} has children and the Recurse parameter was not specified. (In the real PowerShell you are asked to confirm.)`,
      EINVAL: (c, t) => `${c} : Illegal characters in path: '${t}'.`,
      ENODRIVE: (c, t) => `${c} : Cannot find drive. A drive with the name '${String(t).slice(0, 1)}' does not exist.`,
    };
    const error = (c, e, t) => line((ERR[e.code] || ((x) => `${x} : ${e.code}`))(c, Array.isArray(e.path) ? fs.format(e.path) : t), "err");

    /* -Name value, -Force, positional words; parameter names may be shortened, like in PowerShell. */
    function params(cmdlet, args) {
      const defs = PS_CMDLETS[cmdlet].params.map((d) => ({ name: d.split(":")[0], value: d.endsWith(":v") }));
      const named = {};
      const positional = [];
      for (let i = 0; i < args.length; i++) {
        const a = args[i];
        if (/^-[A-Za-z]/.test(a)) {
          const key = a.slice(1).replace(/:$/, "").toLowerCase();
          const hits = defs.filter((d) => d.name.toLowerCase().startsWith(key));
          const exact = defs.find((d) => d.name.toLowerCase() === key);
          const def = exact || (hits.length === 1 ? hits[0] : null);
          if (!def && hits.length > 1) throw `${cmdlet} : Parameter cannot be processed because the parameter name '${a.slice(1)}' is ambiguous. Possible matches include: ${hits.map((h) => "-" + h.name).join(" ")}.`;
          if (!def) throw `${cmdlet} : A parameter cannot be found that matches parameter name '${a.slice(1)}'.`;
          if (def.value) {
            if (i + 1 >= args.length || /^-[A-Za-z]/.test(args[i + 1])) throw `${cmdlet} : Missing an argument for parameter '${def.name}'. Specify a parameter of type 'System.String' and try again.`;
            named[def.name] = args[++i];
          } else named[def.name] = true;
        } else positional.push(a);
      }
      return { named, positional };
    }

    const stamp = () => {
      const d = new Date();
      return `${String(d.getMonth() + 1).padStart(2)}/${String(d.getDate()).padStart(2, "0")}/${d.getFullYear()}    09:00`;
    };

    /* The Mode column: d(irectory) a(rchive) r(ead-only) h(idden) s(ystem) l(ink) */
    const psMode = (e) => (e.type === "dir" ? "d-" : "-a") + "-" + (fs.isHidden(e) ? "h" : "-") + "--";

    function childItem(n, pos) {
      const target = n.Path || n.LiteralPath || pos[0] || ".";
      const path = resolve(target);
      let entries;
      try {
        const node = fs.node(path);
        if (!node) throw new OS.sim.FsError("ENOENT", path);
        entries = node.type === "dir" ? fs.list(path, sh.admin) : [node];
      } catch (e) {
        return [error("Get-ChildItem", e, target)];
      }
      if (!n.Force) entries = entries.filter((e) => !fs.isHidden(e));
      if (n.Directory) entries = entries.filter((e) => e.type === "dir");
      if (n.File) entries = entries.filter((e) => e.type === "file");
      m.action("list", { path: fs.format(path), hidden: Boolean(n.Force), system: p.id });
      if (n.Name) return entries.map((e) => line(e.name, e.type === "dir" ? "dir" : ""));
      if (!entries.length) return [];
      const rows = [["Mode", "LastWriteTime", "Length", "Name"], ["----", "-------------", "------", "----"]].concat(
        entries.map((e) => [psMode(e), stamp(), e.type === "dir" ? "" : fs.size(e), e.name])
      );
      return [line(""), line(`    Directory: ${fs.format(fs.canonical(path))}`), line("")].concat(columns(rows, [2]).map((t, i) => line(t, i > 1 && entries[i - 2].type === "dir" ? "dir" : ""))).concat(line(""));
    }

    function newItem(n, pos, folder) {
      let target = n.Path || pos[0];
      if (n.Name) target = target ? `${target}\\${n.Name}` : n.Name;
      if (!target) return [line("New-Item : Cannot bind argument to parameter 'Path' because it is null.", "err")];
      const type = folder ? "directory" : String(n.ItemType || "file").toLowerCase();
      const path = resolve(target);
      try {
        if (type.startsWith("dir")) {
          if (fs.node(path)) throw new OS.sim.FsError("EEXIST", path);
          fs.mkdir(path, { parents: true, admin: sh.admin });
          m.action("mkdir", { path: fs.format(path), via: "terminal" });
        } else {
          if (fs.node(path) && !n.Force) throw new OS.sim.FsError("EEXIST", path);
          fs.write(path, n.Value || "", { admin: sh.admin });
          m.action("write", { path: fs.format(path), via: "terminal" });
        }
      } catch (e) {
        return [error("New-Item", e, target)];
      }
      const node = fs.node(path);
      return [line(""), line(`    Directory: ${fs.format(path.slice(0, -1))}`), line("")].concat(columns([["Mode", "LastWriteTime", "Length", "Name"], ["----", "-------------", "------", "----"], [psMode(node), stamp(), node.type === "dir" ? "" : fs.size(node), node.name]], [2]).map((t) => line(t)));
    }

    function processRows(list) {
      const rows = [["Handles", "WS(K)", "CPU(s)", "Id", "ProcessName"], ["-------", "-----", "------", "--", "-----------"]].concat(list.map((x) => [Math.round(x.mem * 7 + 90), x.mem * 1024, x.cpu.toFixed(2), x.pid, x.name.replace(/\.exe$/i, "")]));
      return [line("")].concat(columns(rows, [0, 1, 2, 3]).map((t) => line(t))).concat(line(""));
    }

    function stop(list, n) {
      const out = [];
      for (const x of list) {
        const r = m.kill(x.pid, { admin: sh.admin, via: "terminal" });
        if (r.error) out.push(line(`Stop-Process : Cannot stop process "${x.name.replace(/\.exe$/i, "")} (${x.pid})" because of the following error: Access is denied`, "err"));
      }
      return out;
    }

    const CMDLETS = {
      "Get-ChildItem": childItem,
      "Set-Location": (n, pos) => {
        const target = n.Path || n.LiteralPath || pos[0] || "~";
        const path = resolve(target);
        try {
          fs.dir(path, sh.admin);
        } catch (e) {
          return [error("Set-Location", e, target)];
        }
        sh.cwd = fs.canonical(path);
        m.action("cd", { path: fs.format(sh.cwd) });
        return [];
      },
      "Get-Location": () => {
        m.action("pwd", { path: fs.format(sh.cwd) });
        return [line(""), line("Path"), line("----"), line(fs.format(fs.canonical(sh.cwd))), line("")];
      },
      "Get-Content": (n, pos) => {
        const target = n.Path || n.LiteralPath || pos[0];
        if (!target) return [line("Get-Content : Cannot bind argument to parameter 'Path' because it is null.", "err")];
        try {
          const text = fs.read(resolve(target), sh.admin);
          m.action("read", { path: fs.format(resolve(target)) });
          return text
            .replace(/\r/g, "")
            .split("\n")
            .filter((t, i, all) => i < all.length - 1 || t)
            .map((t) => line(t));
        } catch (e) {
          return [error("Get-Content", e, target)];
        }
      },
      "Write-Output": (n, pos) => [line((n.InputObject ? [n.InputObject] : pos).join(" "))],
      "New-Item": (n, pos) => newItem(n, pos, false),
      mkdir: (n, pos) => newItem(n, pos, true),
      "Remove-Item": (n, pos) => {
        const targets = [n.Path || n.LiteralPath].concat(pos).filter(Boolean);
        if (!targets.length) return [line("Remove-Item : Cannot bind argument to parameter 'Path' because it is null.", "err")];
        const out = [];
        for (const t of targets) {
          try {
            fs.remove(resolve(t), { recursive: Boolean(n.Recurse), admin: sh.admin });
            m.action("delete", { path: fs.format(resolve(t)), via: "terminal", trash: false });
          } catch (e) {
            out.push(error("Remove-Item", e, t));
          }
        }
        return out;
      },
      "Copy-Item": (n, pos) => {
        const from = n.Path || pos[0];
        const to = n.Destination || pos[n.Path ? 0 : 1];
        if (!from || !to) return [line("Copy-Item : Cannot bind argument to parameter 'Destination'.", "err")];
        try {
          fs.copy(resolve(from), resolve(to), { recursive: true, admin: sh.admin });
          m.action("copy", { from, to });
          return [];
        } catch (e) {
          return [error("Copy-Item", e, from)];
        }
      },
      "Move-Item": (n, pos) => {
        const from = n.Path || pos[0];
        const to = n.Destination || pos[n.Path ? 0 : 1];
        if (!from || !to) return [line("Move-Item : Cannot bind argument to parameter 'Destination'.", "err")];
        try {
          fs.move(resolve(from), resolve(to), { admin: sh.admin });
          m.action("move", { from, to });
          return [];
        } catch (e) {
          return [error("Move-Item", e, from)];
        }
      },
      "Rename-Item": (n, pos) => {
        const from = n.Path || pos[0];
        const name = n.NewName || pos[n.Path ? 0 : 1];
        try {
          const path = resolve(from);
          fs.move(path, path.slice(0, -1).concat(name), { admin: sh.admin });
          return [];
        } catch (e) {
          return [error("Rename-Item", e, from)];
        }
      },
      "Clear-Host": () => ({ clear: true }),
      "Get-Process": (n, pos) => {
        let list = m.processes.slice().sort((a, b) => a.name.localeCompare(b.name));
        const name = n.Name || pos[0];
        if (name) list = list.filter((x) => x.name.replace(/\.exe$/i, "").toLowerCase() === name.toLowerCase().replace(/\.exe$/, "") || (name.includes("*") && new RegExp("^" + name.replace(/\*/g, ".*") + "$", "i").test(x.name.replace(/\.exe$/i, ""))));
        if (n.Id) list = list.filter((x) => x.pid === Number(n.Id));
        if (!list.length) return [line(`Get-Process : Cannot find a process with the name "${name || n.Id}". Verify the process name and call the cmdlet again.`, "err")];
        return processRows(list);
      },
      "Stop-Process": (n, pos) => {
        const id = n.Id || (pos[0] && /^\d+$/.test(pos[0]) ? pos[0] : null);
        const name = n.Name || (!id ? pos[0] : null);
        if (id) {
          const proc = m.find(Number(id));
          if (!proc) return [line(`Stop-Process : Cannot find a process with the process identifier ${id}.`, "err")];
          return stop([proc], n);
        }
        if (name) {
          const list = m.processes.filter((x) => x.name.replace(/\.exe$/i, "").toLowerCase() === name.toLowerCase().replace(/\.exe$/, ""));
          if (!list.length) return [line(`Stop-Process : Cannot find a process with the name "${name}". Verify the process name and call the cmdlet again.`, "err")];
          return stop(list, n);
        }
        return [line("Stop-Process : Cannot bind argument to parameter 'Id'.", "err")];
      },
      "Get-History": () => sh.history.map((h, i) => line(`${String(i + 1).padStart(4)} ${h}`)),
      "Get-Help": (n, pos) => {
        const name = n.Name || pos[0];
        if (!name) return PS_HELP.map(([c, d]) => ({ parts: [{ text: c.padEnd(38), cls: "dir" }, { text: d, cls: "" }] }));
        const real = PS_ALIAS[name.toLowerCase()];
        const entry = PS_HELP.find(([c]) => real && c.toLowerCase().startsWith(real.toLowerCase()));
        return entry ? [line(`NAME`), line(`    ${real}`), line(""), line("SYNOPSIS"), line(`    ${entry[1]}`), line(""), line("ALIASES"), line(`    ${PS_CMDLETS[real].aliases.join(", ") || "None"}`)] : [line(`Get-Help : Get-Help could not find ${name} in a help file in this session.`, "err")];
      },
      "Get-PSDrive": () => [line("")].concat(columns([["Name", "Used (GB)", "Free (GB)", "Provider", "Root"], ["----", "---------", "---------", "--------", "----"], ["C", "121.40", "354.12", "FileSystem", "C:\\"], ["Env", "", "", "Environment", ""], ["HKCU", "", "", "Registry", "HKEY_CURRENT_USER"], ["HKLM", "", "", "Registry", "HKEY_LOCAL_MACHINE"]], [1, 2]).map((t) => line(t))),
      "Get-PnpDevice": () => {
        m.action("drivers", { via: "terminal" });
        return [line("")].concat(columns([["Status", "Class", "FriendlyName"], ["------", "-----", "------------"]].concat(p.devices.map((d) => ["OK", { disk: "DiskDrive", keyboard: "Keyboard", mouse: "Mouse", network: "Net", sound: "MEDIA", usb: "USB" }[d.kind], OS.L(d.name)]))).map((t) => line(t)));
      },
      "Get-Date": () => [line(new Date().toLocaleString("en-US", { dateStyle: "full", timeStyle: "medium" }))],
      "Start-Process": (n, pos) => {
        const file = (n.FilePath || pos[0] || "").toLowerCase();
        if (/^(powershell|pwsh|wt)(\.exe)?$/.test(file) && String(n.Verb || "").toLowerCase() === "runas") {
          sh.admin = true;
          m.action("sudo", {});
          return [line("(In the real system a User Account Control window now asks: “Do you want to allow this app to make changes to your device?” This terminal now has administrator rights.)", "dim")];
        }
        return external(file.replace(/\.exe$/, ""), pos.slice(1)) || notRecognized(file);
      },
      "Get-ComputerInfo": () => {
        m.action("kernel", { via: "terminal" });
        return [line("WindowsProductName : Windows 11 Pro"), line(`OsVersion          : ${p.kernel.version}`), line("OsArchitecture     : 64-bit"), line(`CsName             : ${p.host}`), line("OsTotalVisibleMemorySize : 16777216")];
      },
      "Test-Path": (n, pos) => [line(fs.node(resolve(n.Path || pos[0] || "")) ? "True" : "False")],
    };

    /* Programs that are not cmdlets: old Windows commands and apps. */
    function external(cmd, args) {
      const a = args || [];
      switch (cmd) {
        case "whoami":
          return [line(`${p.host.toLowerCase()}\\student`)];
        case "hostname":
          return [line(p.host)];
        case "exit":
          return { exit: true };
        case "systeminfo":
          m.action("kernel", { via: "terminal" });
          return [line(`Host Name:                 ${p.host}`), line("OS Name:                   Microsoft Windows 11 Pro"), line(`OS Version:                ${p.kernel.version} N/A Build ${p.kernel.version.split(".")[2]}`), line("System Type:               x64-based PC"), line("Total Physical Memory:     16,384 MB"), line(`Available Physical Memory: ${(16384 - m.totals().mem).toLocaleString("en-US")} MB`)];
        case "tasklist":
          return [line("")].concat(columns([["Image Name", "PID", "Session Name", "Mem Usage"], ["=========================", "========", "============", "============"]].concat(m.processes.slice().sort((x, y) => x.pid - y.pid).map((x) => [x.name, x.pid, x.user === "student" ? "Console" : "Services", (x.mem * 1024).toLocaleString("en-US") + " K"])), [1, 3]).map((t) => line(t)));
        case "taskkill": {
          const i = a.findIndex((x) => /^\/pid$/i.test(x));
          const j = a.findIndex((x) => /^\/im$/i.test(x));
          const list = i >= 0 ? m.processes.filter((x) => x.pid === Number(a[i + 1])) : j >= 0 ? m.processes.filter((x) => x.name.toLowerCase() === String(a[j + 1]).toLowerCase()) : [];
          if (!list.length) return [line(`ERROR: The process "${i >= 0 ? a[i + 1] : a[j + 1]}" not found.`, "err")];
          return list.map((x) => (m.kill(x.pid, { admin: sh.admin, via: "terminal" }).error ? line(`ERROR: The process with PID ${x.pid} could not be terminated.\nReason: Access is denied.`, "err") : line(`SUCCESS: Sent termination signal to the process with PID ${x.pid}.`)));
        }
        case "ipconfig":
          return [line(""), line("Windows IP Configuration"), line(""), line("Ethernet adapter Ethernet:"), line("   IPv4 Address. . . . . . . . . . . : 192.168.1.23"), line("   Default Gateway . . . . . . . . . : 192.168.1.1")];
        case "driverquery":
          m.action("drivers", { via: "terminal" });
          return [line("")].concat(columns([["Module Name", "Display Name", "Driver Type"], ["============", "======================", "============="], ["stornvme", "Microsoft NVMe Storage", "Kernel"], ["kbdhid", "Keyboard HID Driver", "Kernel"], ["mouhid", "Mouse HID Driver", "Kernel"], ["USBSTOR", "USB Mass Storage Driver", "Kernel"], ["HdAudio", "High Definition Audio", "Kernel"], ["USBXHCI", "USB xHCI Compliant Host", "Kernel"]]).map((t) => line(t)));
        case "cmd":
          if (a.join(" ").toLowerCase() === "/c ver") return [line(""), line(`Microsoft Windows [Version ${p.kernel.version}.4317]`)];
          return [line("Microsoft Windows [Version 10.0.22631.4317] — in this simulation, only 'cmd /c ver' works.", "dim")];
        case "notepad":
          if (a[0] && fs.node(resolve(a[0])) && fs.node(resolve(a[0])).type === "dir") return [line("(Notepad cannot open a folder)", "err")];
          hooks.open("editor", a[0] ? resolve(a[0]) : undefined);
          return [];
        case "explorer":
          hooks.open("files", a[0] ? resolve(a[0]) : undefined);
          return [];
        case "taskmgr":
          hooks.open("taskmgr");
          return [];
        case "ms-settings:":
        case "control":
          hooks.open("settings");
          return [];
        case "python":
          return [line("Python was not found; run without arguments to install from the Microsoft Store, or disable this shortcut from Settings > Apps > Advanced app settings > App execution aliases.", "err")];
        case "winget":
          return [line("(winget installs software from a catalogue: for example winget install Python.Python.3.12)", "dim")];
        case "cd..":
          return CMDLETS["Set-Location"]({}, [".."]);
        case "cd\\":
          return CMDLETS["Set-Location"]({}, ["\\"]);
        default:
          return null;
      }
    }

    function expand(text) {
      const vars = { home: fs.format(fs.home), pwd: fs.format(sh.cwd), "env:username": "student", "env:userprofile": fs.format(fs.home), "env:computername": p.host, "env:path": "C:\\Windows\\system32;C:\\Windows;C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\", "env:os": "Windows_NT" };
      return text.replace(/\$(env:[a-z]+|[a-z]+)/gi, (x, name) => (name.toLowerCase() in vars ? vars[name.toLowerCase()] : name.toLowerCase() === "psversiontable" ? x : ""));
    }

    function runOne(text) {
      let redirect = null;
      const r = text.match(/^(.*?)\s*(>>?)\s*(\S+)\s*$/);
      if (r && r[1].trim()) {
        text = r[1];
        redirect = { append: r[2] === ">>", file: r[3] };
      }
      if (/^\$(env:)?[a-z]+$/i.test(text.trim()) && !/^\$psversiontable$/i.test(text.trim())) return { out: [line(expand(text.trim()))] };
      if (/^\$psversiontable/i.test(text.trim())) return { out: [line(""), line("Name                           Value"), line("----                           -----"), line("PSVersion                      5.1.22621.4111"), line("PSEdition                      Desktop"), line("")] };
      const w = words(expand(text));
      if (!w.length) return { out: [] };
      const [cmd, ...args] = w;
      const cmdlet = PS_ALIAS[cmd.toLowerCase()];
      let out;
      m.action("cmd", { name: cmd.toLowerCase(), cmdlet, args, line: text });
      if (cmdlet) {
        try {
          const { named, positional } = params(cmdlet, args);
          out = CMDLETS[cmdlet](named, positional);
        } catch (message) {
          if (typeof message !== "string") throw message;
          out = [line(message, "err")];
        }
      } else {
        out = external(cmd.toLowerCase().replace(/\.exe$/, ""), args);
        if (!out) out = notRecognized(cmd);
      }
      if (out && !Array.isArray(out)) return out;
      if (redirect) {
        const content = out
          .filter((o) => o.cls !== "err")
          .map((o) => (o.parts ? o.parts.map((x) => x.text).join(o.join != null ? o.join : "  ") : o.text))
          .join("\r\n");
        try {
          fs.write(resolve(redirect.file), content + (content ? "\r\n" : ""), { append: redirect.append, admin: sh.admin });
          m.action("write", { path: fs.format(resolve(redirect.file)), via: "terminal" });
        } catch (e) {
          return { out: [error("Out-File", e, redirect.file)] };
        }
        out = out.filter((o) => o.cls === "err");
      }
      return { out };
    }

    sh.run = function (input) {
      const text = input.trim();
      if (!text) return { out: [] };
      sh.history.push(text);
      const [first, ...stages] = text.split("|");
      let result;
      try {
        result = runOne(first.trim());
      } catch (e) {
        if (!(e instanceof OS.sim.FsError)) throw e;
        const cmd = words(first)[0] || "";
        result = { out: [error(PS_ALIAS[cmd.toLowerCase()] || cmd, e, String(e.path))] };
      }
      for (const stage of stages) {
        if (!result.out) break;
        const piped = pipe(result.out, stage.trim());
        if (!piped) return { out: notRecognized(words(stage)[0] || "") };
        result.out = piped;
      }
      return result;
    };

    sh.complete = (input) => completeUnix(input, sh, fs, Object.keys(PS_ALIAS).concat(Object.keys(PS_CMDLETS)));
    return sh;
  }

  OS.sim.shell = function (machine, hooks) {
    return machine.profile.shell === "powershell" ? powershell(machine, hooks) : unixShell(machine, hooks);
  };
})();
