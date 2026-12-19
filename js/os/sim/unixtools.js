/*
 * sim/unixtools.js: extra commands for the Linux and macOS shells (sim/shell.js).
 *
 *   OS.sim.unixTools(machine, { line, columns, sh })  → { commands, notFound(cmd), missing(cmd) }
 *       missing(cmd): true for a program that exists but is not installed yet
 *
 *   neofetch / fastfetch      a summary of the system next to the logo of the distro
 *   apt / dnf / pacman        the package manager of the distro: only the one that belongs to it
 *   tree, htop, cowsay        small programs that you can install with the package manager
 *   uptime, id, ip, ifconfig, systemctl, journalctl, hostnamectl, lsb_release, lscpu
 *
 * As everywhere in the simulation, nothing is downloaded or run: every command prints what the real
 * one would print. The logos are our own simple drawings, not the real logos of the distros.
 */
window.OS = window.OS || {};
OS.sim = OS.sim || {};

(function () {
  /* ---------------------------------------------------------------- logos (our own drawings) */
  const LOGOS = {
    ubuntu: [
      "        _______        ",
      "     .-'       '-.     ",
      "    /    (@)      \\    ",
      "   |               |   ",
      "   | (@)    ( )    |   ",
      "   |               |   ",
      "    \\    (@)      /    ",
      "     '-._______.-'     ",
    ],
    fedora: [
      "        ________       ",
      "      /    ___  \\      ",
      "     |    / __)  |     ",
      "     |  __| |__  |     ",
      "     | (__   __) |     ",
      "     |    | |    |     ",
      "     |  __/ /    |     ",
      "      \\(___/____/      ",
    ],
    arch: [
      "          /\\           ",
      "         /  \\          ",
      "        /\\   \\         ",
      "       /  __  \\        ",
      "      /  (  )  \\       ",
      "     /  _|  |_ -\\      ",
      "    /_-'      '-_\\     ",
      "                       ",
    ],
  };

  /* Programs that can be installed. Version numbers follow the real packages of late 2024. */
  const PACKAGES = {
    tree: { version: "2.1.1", size: 47 },
    htop: { version: "3.3.0", size: 171 },
    cowsay: { version: "3.04", size: 18 },
    git: { version: "2.43.0", size: 3680 },
    vim: { version: "9.1", size: 1720 },
    curl: { version: "8.5.0", size: 227 },
    neofetch: { version: "7.1.0", size: 78, builtIn: true },
    fastfetch: { version: "2.21.3", size: 512, builtIn: true },
    nano: { version: "7.2", size: 280, builtIn: true },
    python3: { version: "3.12.3", size: 0, builtIn: true },
  };

  OS.sim.unixTools = function (m, { line, columns, sh }) {
    const p = m.profile;
    const mac = p.id === "macos";
    const d = p.distroInfo || {};
    const id = mac ? "macos" : p.variant || "ubuntu";
    const tool = mac ? null : d.pkg.tool;
    const fs = m.fs;
    // What was installed lives with the disk: a restart keeps it, "start again" makes a new disk.
    const installed = () => fs.installed || (fs.installed = new Set());
    const has = (name) => PACKAGES[name] && (PACKAGES[name].builtIn || installed().has(name));
    const L = (text, cls) => line(text, cls);
    const sim = (text) => L(text, "dim");

    function minutes() {
      const s = m.uptime();
      const min = Math.floor(s / 60);
      const h = Math.floor(min / 60);
      return { s, min, h, text: h ? `${h} hour${h > 1 ? "s" : ""}, ${min % 60} min${min % 60 === 1 ? "" : "s"}` : `${min} min${min === 1 ? "" : "s"}` };
    }

    /* ------------------------------------------------------------ neofetch / fastfetch */
    function fetch(fast) {
      m.action("kernel", { via: "neofetch" });
      const t = m.totals();
      const gui = !p.tty;
      const title = `student@${p.host}`;
      const mem = fast ? `${(t.mem / 1024).toFixed(2)} GiB / ${(t.memTotal / 1024).toFixed(2)} GiB (${Math.round((t.mem / t.memTotal) * 100)}%)` : `${t.mem}MiB / ${t.memTotal}MiB`;
      const extra = installed().size;
      const info = [
        [null, title],
        [null, "-".repeat(title.length)],
        ["OS", `${p.distro} x86_64`],
        ["Host", "Simulated PC (EngineNoir 1.0)"],
        ["Kernel", fast ? `Linux ${p.kernel.version}` : p.kernel.version],
        ["Uptime", minutes().text],
        ["Packages", extra ? d.pkg.count.replace(/^\d+/, (n) => String(Number(n) + extra)) : d.pkg.count],
        ["Shell", `bash ${d.bashVersion}`],
        gui ? ["Display", "1920x1080 @ 60 Hz"] : null,
        gui ? ["DE", d.desktop] : null,
        gui ? ["WM", "Mutter (Wayland)"] : null,
        ["Terminal", gui ? "gnome-terminal" : "/dev/tty1"],
        ["CPU", "Simulated CPU (4) @ 3.000GHz"],
        ["Memory", mem],
        [null, ""],
        ["colours", null],
      ].filter(Boolean);
      const logo = LOGOS[id] || LOGOS.ubuntu;
      const width = logo[0].length;
      const rows = Math.max(logo.length, info.length);
      const out = [];
      for (let i = 0; i < rows; i++) {
        const parts = [{ text: (logo[i] || "").padEnd(width), cls: "nf-logo" }];
        const row = info[i];
        if (row && row[0] === "colours") for (let c = 0; c < 8; c++) parts.push({ text: "███", cls: "nf-c" + c });
        else if (row && row[0]) parts.push({ text: row[0], cls: "nf-key" }, { text: ": " + row[1] });
        else if (row) parts.push({ text: row[1], cls: i === 0 ? "nf-key" : "" });
        out.push({ parts, join: "" });
      }
      return out;
    }

    /* ------------------------------------------------------------ package managers */
    const full = (name) => {
      const v = PACKAGES[name].version;
      return id === "fedora" ? `${v}-1.fc40` : `${v}-1`;
    };
    const kb = (n) => (n >= 1024 ? (n / 1024).toFixed(1) + " MB" : n + " kB");

    function install(names, admin) {
      const known = names.filter((n) => PACKAGES[n]);
      const unknown = names.filter((n) => !PACKAGES[n]);
      if (tool === "apt") {
        if (!admin) return [L("E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)", "err"), L("E: Unable to acquire the dpkg frontend lock (/var/lib/dpkg/lock-frontend), are you root?", "err"), sim("(installing software changes the system: it needs sudo)")];
        const out = [L("Reading package lists... Done"), L("Building dependency tree... Done"), L("Reading state information... Done")];
        if (unknown.length) return out.concat(L(`E: Unable to locate package ${unknown[0]}`, "err"));
        const fresh = known.filter((n) => !has(n));
        known.filter((n) => has(n)).forEach((n) => out.push(L(`${n} is already the newest version (${full(n)}).`)));
        if (!fresh.length) return out.concat(L("0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded."));
        const size = fresh.reduce((s, n) => s + PACKAGES[n].size, 0);
        out.push(L("The following NEW packages will be installed:"), L("  " + fresh.join(" ")), L(`0 upgraded, ${fresh.length} newly installed, 0 to remove and 0 not upgraded.`), L(`Need to get ${kb(Math.round(size * 0.4))} of archives.`), L(`After this operation, ${kb(size)} of additional disk space will be used.`));
        fresh.forEach((n, i) => out.push(L(`Get:${i + 1} http://archive.ubuntu.com/ubuntu noble/universe amd64 ${n} amd64 ${full(n)}`)));
        fresh.forEach((n) => out.push(L(`Unpacking ${n} (${full(n)}) ...`), L(`Setting up ${n} (${full(n)}) ...`)));
        return done(fresh, out);
      }
      if (tool === "dnf") {
        if (!admin) return [L("Error: This command has to be run with superuser privileges (under the root user on most systems).", "err")];
        const out = [L(`Last metadata expiration check: 0:${String(10 + (minutes().min % 50)).padStart(2, "0")}:12 ago.`)];
        if (unknown.length) return out.concat(L(`No match for argument: ${unknown[0]}`, "err"), L(`Error: Unable to find a match: ${unknown.join(" ")}`, "err"));
        const fresh = known.filter((n) => !has(n));
        known.filter((n) => has(n)).forEach((n) => out.push(L(`Package ${n}-${full(n)}.x86_64 is already installed.`)));
        if (!fresh.length) return out.concat(L("Dependencies resolved."), L("Nothing to do."), L("Complete!"));
        const rule = "=".repeat(64);
        out.push(L("Dependencies resolved."), L(rule));
        columns([[" Package", "Architecture", "Version", "Repository", "Size"]].concat(fresh.map((n) => [" " + n, "x86_64", full(n), "fedora", kb(Math.round(PACKAGES[n].size * 0.4))])), [4]).forEach((t, i) => {
          out.push(L(t));
          if (i === 0) out.push(L(rule), L("Installing:"));
        });
        const size = fresh.reduce((s, n) => s + PACKAGES[n].size, 0);
        out.push(L(""), L("Transaction Summary"), L(rule), L(`Install  ${fresh.length} Package${fresh.length > 1 ? "s" : ""}`), L(""), L(`Installed size: ${kb(size)}`), L("Is this ok [y/N]: y"), L("Downloading Packages:"), L("Running transaction"));
        fresh.forEach((n, i) => out.push(L(`  Installing       : ${n}-${full(n)}.x86_64      ${i + 1}/${fresh.length}`)));
        out.push(L(""), L("Complete!"));
        return done(fresh, out);
      }
      if (tool === "pacman") {
        if (!admin) return [L("error: you cannot perform this operation unless you are root.", "err")];
        if (unknown.length) return unknown.map((n) => L(`error: target not found: ${n}`, "err"));
        const fresh = known.filter((n) => !has(n));
        const out = known.filter((n) => has(n)).map((n) => L(`warning: ${n}-${full(n)} is up to date -- reinstalling`));
        const list = fresh.length ? fresh : known;
        const size = list.reduce((s, n) => s + PACKAGES[n].size, 0);
        out.push(L("resolving dependencies..."), L("looking for conflicting packages..."), L(""), L(`Packages (${list.length}) ${list.map((n) => n + "-" + full(n)).join("  ")}`), L(""), L(`Total Installed Size:  ${(size / 1024).toFixed(2)} MiB`), L(""), L(":: Proceed with installation? [Y/n] y"), L(":: Retrieving packages..."));
        list.forEach((n, i) => out.push(L(`(${i + 1}/${list.length}) installing ${n}`)));
        return done(fresh, out);
      }
      return [];
    }

    function done(fresh, out) {
      fresh.forEach((n) => {
        installed().add(n);
        try {
          fs.write(["usr", "bin", n], "(program: ELF executable)", { admin: true });
        } catch (e) {
          /* the folder is always there */
        }
      });
      m.action("install", { names: fresh, tool });
      return out.concat(sim("(simulated: nothing was downloaded, but the new command works in this terminal now)"));
    }

    function remove(names, admin) {
      const ours = names.filter((n) => installed().has(n));
      const denied = { apt: "E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)", dnf: "Error: This command has to be run with superuser privileges (under the root user on most systems).", pacman: "error: you cannot perform this operation unless you are root." }[tool];
      if (!admin) return [L(denied, "err")];
      if (!ours.length) return [L(tool === "pacman" ? `error: target not found: ${names[0] || ""}` : tool === "dnf" ? `No match for argument: ${names[0] || ""}` : `Package '${names[0] || ""}' is not installed, so not removed`, tool === "apt" ? "" : "err")];
      ours.forEach((n) => {
        installed().delete(n);
        try {
          fs.remove(["usr", "bin", n], { admin: true });
        } catch (e) {
          /* already gone */
        }
      });
      return ours.map((n) => L(tool === "pacman" ? `(1/1) removing ${n}` : tool === "dnf" ? `  Erasing          : ${n}-${full(n)}.x86_64` : `Removing ${n} (${full(n)}) ...`)).concat(L(tool === "dnf" ? "Complete!" : ""));
    }

    const upToDate = {
      apt: [L("Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease"), L("Hit:2 http://security.ubuntu.com/ubuntu noble-security InRelease"), L("Reading package lists... Done"), L("All packages are up to date.")],
      dnf: [L("Dependencies resolved."), L("Nothing to do."), L("Complete!")],
      pacman: [L(":: Synchronizing package databases..."), L(" core is up to date"), L(" extra is up to date"), L(":: Starting full system upgrade..."), L(" there is nothing to do")],
    };

    const commands = {};
    if (tool === "apt") {
      commands.apt = (a, admin) => {
        const [sub, ...rest] = a.filter((x) => x !== "-y");
        if (sub === "install") return rest.length ? install(rest, admin) : [L("E: No packages found", "err")];
        if (sub === "remove" || sub === "purge") return remove(rest, admin);
        if (sub === "update" || sub === "upgrade") return admin ? (sub === "update" ? upToDate.apt : [L("Reading package lists... Done"), L("Calculating upgrade... Done"), L("0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.")]) : [L("E: Could not open lock file /var/lib/apt/lists/lock - open (13: Permission denied)", "err"), L("E: Unable to lock directory /var/lib/apt/lists/", "err")];
        if (sub === "list") return [L("Listing... Done")].concat([...installed()].map((n) => L(`${n}/noble,now ${full(n)} amd64 [installed]`)));
        return [L("apt 2.7.14 (amd64)"), L("Usage: apt [options] command"), L(""), L("  install - install packages      remove - remove packages"), L("  update  - update list of available packages      upgrade - upgrade the system")];
      };
      commands["apt-get"] = commands.apt;
      commands.lsb_release = () => [L("Distributor ID:\tUbuntu"), L("Description:\tUbuntu 24.04 LTS"), L("Release:\t24.04"), L("Codename:\tnoble")];
    }
    if (tool === "dnf") {
      commands.dnf = (a, admin) => {
        const [sub, ...rest] = a.filter((x) => x !== "-y");
        if (sub === "install") return rest.length ? install(rest, admin) : [L("Error: Need to pass a list of pkgs to install", "err")];
        if (sub === "remove" || sub === "erase") return remove(rest, admin);
        if (sub === "upgrade" || sub === "update") return admin ? [L("Last metadata expiration check: 0:21:04 ago.")].concat(upToDate.dnf) : install(["x"], false);
        if (sub === "list") return [L("Installed Packages")].concat([...installed()].map((n) => L(`${n}.x86_64    ${full(n)}    @fedora`)));
        return [L("usage: dnf [options] COMMAND"), L(""), L("  install  install a package      remove   remove a package"), L("  upgrade  upgrade the system      list     list packages")];
      };
      commands.yum = commands.dnf;
      commands.rpm = (a) => (a[0] === "-q" && a[1] ? [has(a[1]) ? L(`${a[1]}-${full(a[1])}.x86_64`) : L(`package ${a[1]} is not installed`)] : a[0] === "-qa" ? [L("(2051 packages: try rpm -q bash)", "dim")] : [L("rpm: no operation given", "err")]);
    }
    if (tool === "pacman") {
      commands.pacman = (a, admin) => {
        const op = a.find((x) => /^-[A-Za-z]+$/.test(x)) || "";
        const names = a.filter((x) => !x.startsWith("-"));
        if (/^-S/.test(op) && /y/.test(op) && /u/.test(op) && !names.length) return admin ? upToDate.pacman : install(["x"], false);
        if (/^-S/.test(op)) return names.length ? install(names, admin) : [L("error: no targets specified (use -h for help)", "err")];
        if (/^-R/.test(op)) return remove(names, admin);
        if (op === "-Q") return ["bash " + d.bashVersion + "-1", "coreutils 9.5-1", "linux " + p.kernel.version.replace("-arch", ".arch"), "pacman 7.0.0.r3.g7736133-1", "systemd 256.5-1"].concat([...installed()].map((n) => `${n} ${full(n)}`)).map((t) => L(t));
        return [L("usage:  pacman <operation> [...]"), L("operations:"), L("    pacman -S <package>    install a package"), L("    pacman -Syu            update the whole system"), L("    pacman -R <package>    remove a package"), L("    pacman -Q              list the installed packages")];
      };
    }

    /* ------------------------------------------------------------ programs you can install */
    if (!mac) {
      commands.neofetch = () => fetch(false);
      commands.fastfetch = () => fetch(true);
      commands.tree = (a, admin) => {
        if (!has("tree")) return null;
        const start = fs.parse(a.find((x) => !x.startsWith("-")) || ".", sh.cwd);
        const all = a.includes("-a");
        const out = [L(a.find((x) => !x.startsWith("-")) || ".", "dir")];
        let dirs = 0;
        let files = 0;
        const walk = (path, prefix, depth) => {
          let list;
          try {
            list = fs.list(path, admin).filter((e) => all || !e.name.startsWith("."));
          } catch (e) {
            return;
          }
          list.forEach((e, i) => {
            const lastOne = i === list.length - 1;
            out.push({ parts: [{ text: prefix + (lastOne ? "└── " : "├── ") }, { text: e.name, cls: e.type === "dir" ? "dir" : "" }], join: "" });
            if (e.type === "dir") {
              dirs++;
              if (depth < 4) walk(path.concat(e.name), prefix + (lastOne ? "    " : "│   "), depth + 1);
            } else files++;
          });
        };
        if (!fs.node(start)) return [L(`${a[0]} [error opening dir]`, "err")];
        walk(start, "", 0);
        return out.concat(L(""), L(`${dirs} director${dirs === 1 ? "y" : "ies"}, ${files} file${files === 1 ? "" : "s"}`));
      };
      commands.htop = () => {
        if (!has("htop")) return null;
        const t = m.totals();
        const bar = (pct) => "[" + "|".repeat(Math.round(pct / 5)).padEnd(20) + `${pct.toFixed(1)}%]`.padStart(7);
        const cpus = [0, 1, 2, 3].map((i) => L(`  ${i}${bar(Math.min(100, t.cpu / 2 + Math.random() * 6))}`));
        return cpus.concat(
          L(`  Mem[${"|".repeat(Math.round((t.mem / t.memTotal) * 20)).padEnd(20)}${(t.mem / 1024).toFixed(2)}G/${(t.memTotal / 1024).toFixed(1)}G]`),
          L(`  Tasks: ${m.processes.length}; 1 running      Uptime: ${minutes().text}`),
          L(""),
          ...columns([["PID", "USER", "CPU%", "MEM%", "Command"]].concat(m.processes.slice().sort((x, y) => y.cpu - x.cpu).slice(0, 8).map((x) => [x.pid, x.user, x.cpu.toFixed(1), ((x.mem / t.memTotal) * 100).toFixed(1), x.name])), [0, 2, 3]).map((r) => L(r)),
          sim("(the real htop keeps refreshing and lets you scroll and end processes with F9; press q to stop it)")
        );
      };
      commands.cowsay = (a) => {
        if (!has("cowsay")) return null;
        const text = a.join(" ") || "Moo!";
        return [L(" " + "_".repeat(text.length + 2)), L(`< ${text} >`), L(" " + "-".repeat(text.length + 2)), L("        \\   ^__^"), L("         \\  (oo)\\_______"), L("            (__)\\       )\\/\\"), L("                ||----w |"), L("                ||     ||")];
      };
      for (const name of ["git", "vim", "curl"]) commands[name] = (a) => (has(name) ? [name === "git" && a[0] === "--version" ? L(`git version ${PACKAGES.git.version}`) : sim(`${name} is installed, but it does not run in this simulation.`)] : null);
    }

    /* ------------------------------------------------------------ system information */
    commands.uptime = (a) => {
      const u = minutes();
      const now = new Date().toTimeString().slice(0, 8);
      if (!mac && a.includes("-p")) return [L("up " + u.text.replace(/mins?/, (x) => (x === "min" ? "minute" : "minutes")).replace("hour", "hour"))];
      return [L(mac ? `${now.slice(0, 5)}  up ${u.min} min${u.min === 1 ? "" : "s"}, 1 user, load averages: 1.20 1.31 1.40` : ` ${now} up ${u.text.replace(/s$/, "")},  1 user,  load average: 0.12, 0.08, 0.05`)];
    };
    commands.id = (a, admin) => [L(admin ? "uid=0(root) gid=0(root) groups=0(root)" : mac ? "uid=501(student) gid=20(staff) groups=20(staff),12(everyone),80(admin)" : id === "ubuntu" ? "uid=1000(student) gid=1000(student) groups=1000(student),4(adm),27(sudo)" : "uid=1000(student) gid=1000(student) groups=1000(student),10(wheel)")];
    commands.groups = (a, admin) => [L(admin ? "root" : mac ? "staff everyone admin" : id === "ubuntu" ? "student adm sudo" : "student wheel")];

    if (mac) {
      commands.ifconfig = () => [L("lo0: flags=8049<UP,LOOPBACK,RUNNING,MULTICAST> mtu 16384"), L("\tinet 127.0.0.1 netmask 0xff000000"), L("en0: flags=8863<UP,BROADCAST,SMART,RUNNING,SIMPLEX,MULTICAST> mtu 1500"), L("\tether 3c:22:fb:00:00:01"), L("\tinet 192.168.1.42 netmask 0xffffff00 broadcast 192.168.1.255"), L("\tstatus: active")];
      return { commands, missing: () => false, notFound: (cmd) => (cmd === "neofetch" || cmd === "fastfetch" ? [sim("(not part of macOS: you would first install Homebrew, and then: brew install fastfetch)")] : []) };
    }

    commands.ip = (a) => {
      if (!a.length) return [L("Usage: ip [ OPTIONS ] OBJECT { COMMAND | help }"), L("where  OBJECT := { address | link | route | ... }")];
      if (/^a/.test(a[0])) {
        const nic = p.devices.find((x) => x.kind === "network").file;
        return [
          L("1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000"),
          L("    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00"),
          L("    inet 127.0.0.1/8 scope host lo"),
          L(`2: ${nic}: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000`),
          L("    link/ether 3c:22:fb:00:00:02 brd ff:ff:ff:ff:ff:ff"),
          L(`    inet 192.168.1.${id === "arch" ? 51 : id === "fedora" ? 37 : 23}/24 brd 192.168.1.255 scope global dynamic ${nic}`),
        ];
      }
      if (/^r/.test(a[0])) return [L(`default via 192.168.1.1 dev ${p.devices.find((x) => x.kind === "network").file} proto dhcp metric 100`)];
      return [L(`Object "${a[0]}" is unknown, try "ip help".`, "err")];
    };

    const SERVICES = p.tty ? ["systemd-journald", "systemd-logind", "systemd-networkd", "systemd-resolved", "getty@tty1"] : ["systemd-journald", "systemd-logind", "NetworkManager", id === "fedora" ? "firewalld" : "cups", "gdm"];
    const stopped = () => fs.stoppedServices || (fs.stoppedServices = new Set());
    commands.systemctl = (a, admin) => {
      const [sub, unit] = a.filter((x) => !x.startsWith("-"));
      const name = (unit || "").replace(/\.service$/, "");
      if (!sub || sub === "list-units" || sub === "status" && !unit) {
        return [L(`● ${p.host}`), L(`    State: ${stopped().size ? "degraded" : "running"}`), L("    Units: 231 loaded (incl. loaded aliases)"), L("   CGroup: /"), L("           ├─init.scope"), L("           │ └─1 /sbin/init"), L("           └─system.slice")].concat(SERVICES.map((s, i) => L(`             ${i === SERVICES.length - 1 ? "└" : "├"}─${s}.service${stopped().has(s) ? "  (stopped)" : ""}`)));
      }
      if (!SERVICES.includes(name)) return [L(`Unit ${name}.service could not be found.`, "err")];
      if (sub === "status") {
        const on = !stopped().has(name);
        return [L(`${on ? "●" : "○"} ${name}.service`), L(`     Loaded: loaded (/usr/lib/systemd/system/${name}.service; enabled; preset: enabled)`), L(`     Active: ${on ? "active (running)" : "inactive (dead)"} since today 09:00:00; ${minutes().text} ago`), L(`   Main PID: ${(m.processes.find((x) => x.name === name) || { pid: 700 + name.length }).pid} (${name})`)];
      }
      if (["start", "stop", "restart"].includes(sub)) {
        if (!admin) return [L(`Failed to ${sub} ${name}.service: Access denied`, "err"), sim("(starting and stopping services changes the whole system: it needs sudo)")];
        if (sub === "stop") stopped().add(name);
        else stopped().delete(name);
        m.action("service", { name, sub });
        return [];
      }
      return [L(`Unknown command verb '${sub}'.`, "err")];
    };
    commands.journalctl = (a, admin) => {
      const host = p.host;
      return [L(`Dec 10 09:00:00 ${host} kernel: Linux version ${p.kernel.version} (simulated)`), L(`Dec 10 09:00:00 ${host} kernel: Command line: BOOT_IMAGE=/vmlinuz${id === "arch" ? "-linux" : "-" + p.kernel.version} root=/dev/nvme0n1p2 rw`), L(`Dec 10 09:00:01 ${host} systemd[1]: Started systemd-journald.service - Journal Service.`), L(`Dec 10 09:00:02 ${host} systemd[1]: Reached target multi-user.target - Multi-User System.`), p.tty ? L(`Dec 10 09:00:03 ${host} systemd[1]: Started getty@tty1.service - Getty on tty1.`) : L(`Dec 10 09:00:03 ${host} systemd[1]: Started gdm.service - GNOME Display Manager.`), L(`Dec 10 09:00:05 ${host} systemd-logind[401]: New session 1 of user student.`)].concat(admin ? [] : [sim("Hint: You are currently not seeing messages from other users and the system. (with sudo you see everything)")]);
    };
    commands.hostnamectl = () => [L(` Static hostname: ${p.host}`), L(`       Icon name: computer-desktop`), L(`Operating System: ${p.distro}`), L(`          Kernel: Linux ${p.kernel.version}`), L("    Architecture: x86-64"), L("Hardware Vendor: Simulated")];
    commands.lscpu = () => [L("Architecture:            x86_64"), L("CPU(s):                  4"), L("Model name:              Simulated CPU @ 3.0GHz"), L("Thread(s) per core:      1"), L("Core(s) per socket:      4")];

    /* What bash prints for an unknown command. Ubuntu and Fedora suggest the package that has it. */
    function notFound(cmd) {
      if (!PACKAGES[cmd] || has(cmd)) return [];
      if (id === "ubuntu") return [L(`Command '${cmd}' not found, but can be installed with:`), L(`sudo apt install ${cmd}`)];
      if (id === "fedora") return [L(`Install package '${cmd}' to provide command '${cmd}'? [N/y] n`), sim(`(to install it: sudo dnf install ${cmd})`)];
      return [sim(`(Arch does not suggest packages; to install it: sudo pacman -S ${cmd})`)];
    }

    return { commands, notFound, missing: (cmd) => Boolean(PACKAGES[cmd]) && !has(cmd) };
  };
})();
