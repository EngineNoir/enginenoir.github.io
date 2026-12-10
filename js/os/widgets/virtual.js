/*
 * widgets/virtual.js: a virtual machine and a container, side by side.
 *
 *   OS.widgets.virtual({ host })
 *
 * Left a virtual machine: a hypervisor shows it made-up hardware, and on that runs a whole
 * operating system of its own (its own kernel and user space). Right a container: only a user
 * space (programs and libraries), on the kernel of the host, kept apart by namespaces and cgroups.
 *
 * Start both and compare the start time and the memory. Type commands in both (uname -r shows
 * which kernel answers). Let malware loose, or a kernel attack, and see how far it gets.
 * On a Windows or macOS host, containers need a hidden Linux VM: the stack shows it.
 */
window.OS = window.OS || {};
OS.widgets = OS.widgets || {};

(function () {
  OS.addText({
    vHost: { en: "Host computer", nl: "Gastheercomputer" },
    vVm: { en: "Virtual machine", nl: "Virtuele machine" },
    vCt: { en: "Container", nl: "Container" },
    vStart: { en: "Start", nl: "Starten" },
    vStop: { en: "Stop", nl: "Stoppen" },
    vStarting: { en: "Starting…", nl: "Bezig met starten…" },
    vOff: { en: "Off", nl: "Uit" },
    vOn: { en: "Running · started in {t}", nl: "Draait · gestart in {t}" },
    vMem: { en: "Memory: {m}", nl: "Geheugen: {m}" },
    vDisk: { en: "On disk: {d}", nl: "Op schijf: {d}" },
    vMalware: { en: "Run malware inside", nl: "Malware erin starten" },
    vExploit: { en: "Attack the kernel", nl: "De kernel aanvallen" },
    vHelp: { en: "Try: uname -r, hostname, ps, cat /etc/os-release, free -h, ls /, whoami, clear", nl: "Probeer: uname -r, hostname, ps, cat /etc/os-release, free -h, ls /, whoami, clear" },
    vNotRunning: { en: "Start it first.", nl: "Start hem eerst." },
    vHardware: { en: "Hardware: CPU, RAM, disk, network", nl: "Hardware: processor, RAM, schijf, netwerk" },
    vYourOs: { en: "Your programs", nl: "Jouw programma's" },
    vVirtualHw: { en: "Virtual hardware (emulated)", nl: "Virtuele hardware (nagebootst)" },
    vGuestKernel: { en: "Guest kernel: Linux {k}", nl: "Gastkernel: Linux {k}" },
    vGuestUser: { en: "Guest user space: systemd, shell, libraries", nl: "Gebruikersruimte van de gast: systemd, shell, bibliotheken" },
    vApp: { en: "App", nl: "App" },
    vLibs: { en: "Libraries (Alpine)", nl: "Bibliotheken (Alpine)" },
    vEngine: { en: "Container engine: {e}", nl: "Container-engine: {e}" },
    vNs: { en: "namespaces + cgroups", nl: "namespaces + cgroups" },
    vHiddenVm: { en: "Hidden Linux VM ({k})", nl: "Verborgen Linux-VM ({k})" },
    vCmdNotFound: { en: "sh: {c}: not found", nl: "sh: {c}: not found" },
  });

  const HOSTS = {
    linux: { kernel: "Linux 6.8.0-45-generic", hyper: "KVM (in the Linux kernel)", hyperNl: "KVM (in de Linux-kernel)", engine: "Docker", guest: "6.1.0-18-amd64", ctKernel: "6.8.0-45-generic", hiddenVm: null },
    windows: { kernel: "Windows NT 10.0", hyper: "Hyper-V", hyperNl: "Hyper-V", engine: "Docker Desktop", guest: "6.1.0-18-amd64", ctKernel: "5.15.153.1-microsoft-standard-WSL2", hiddenVm: "WSL 2" },
    macos: { kernel: "Darwin (XNU) 23.6.0", hyper: "Virtualization.framework", hyperNl: "Virtualization.framework", engine: "Docker Desktop", guest: "6.1.0-18-arm64", ctKernel: "6.10.14-linuxkit", hiddenVm: "LinuxKit" },
  };

  function answer(side, host, line) {
    const h = HOSTS[host];
    const cmd = line.trim().split(/\s+/);
    const vm = side === "vm";
    switch (cmd[0]) {
      case "uname":
        if (cmd.includes("-r")) return vm ? h.guest : h.ctKernel;
        if (cmd.includes("-a")) return vm ? `Linux debian-vm ${h.guest} #1 SMP Debian 6.1.76-1 ${host === "macos" ? "aarch64" : "x86_64"} GNU/Linux` : `Linux 3f2a9c1e7b44 ${h.ctKernel} #1 SMP ${host === "macos" ? "aarch64" : "x86_64"} Linux`;
        return "Linux";
      case "hostname":
        return vm ? "debian-vm" : "3f2a9c1e7b44";
      case "whoami":
        return vm ? "student" : "root";
      case "ps":
        return vm
          ? "  PID TTY          TIME CMD\n    1 ?        00:00:01 systemd\n    2 ?        00:00:00 kthreadd\n  310 ?        00:00:00 systemd-journal\n  598 ?        00:00:00 cron\n  812 ?        00:00:00 sshd\n  901 pts/0    00:00:00 bash\n  950 pts/0    00:00:00 ps"
          : "PID   USER     TIME  COMMAND\n    1 root      0:00 python3 app.py\n    7 root      0:00 sh\n   12 root      0:00 ps";
      case "cat":
        if (cmd[1] === "/etc/os-release") return vm ? 'PRETTY_NAME="Debian GNU/Linux 12 (bookworm)"\nNAME="Debian GNU/Linux"\nVERSION_ID="12"' : 'NAME="Alpine Linux"\nID=alpine\nVERSION_ID=3.20.3\nPRETTY_NAME="Alpine Linux v3.20"';
        return `cat: ${cmd[1] || ""}: No such file or directory`;
      case "free":
        return vm
          ? "               total        used        free\nMem:           2.0Gi       310Mi       1.6Gi\nSwap:          975Mi          0B       975Mi"
          : "              total        used        free\nMem:          15.6G        6.1G        9.5G\nSwap:             0           0           0\n" + OS.L({ en: "# These are the host's numbers! The limit of this container (512M) is set by a cgroup.", nl: "# Dit zijn de getallen van de gastheer! De grens van deze container (512M) staat in een cgroup." });
      case "ls":
        return vm ? "bin   dev  home  lib    media  opt   root  sbin  sys  usr\nboot  etc  initrd.img  lib64  mnt  proc  run  srv  tmp  var  vmlinuz" : "app    dev    home   media  opt    root   sbin   sys    usr\nbin    etc    lib    mnt    proc   run    srv    tmp    var";
      case "help":
        return OS.t("vHelp");
      case "":
        return "";
      default:
        return vm ? `-bash: ${cmd[0]}: command not found` : OS.t("vCmdNotFound", { c: cmd[0] });
    }
  }

  OS.widgets.virtual = function (options) {
    let host = options.host || "linux";
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, OS.reducedMotion() ? Math.min(ms, 50) : ms));
    OS.onLeave(() => timers.splice(0).forEach(clearTimeout));

    const sides = {};
    const result = OS.el("div", { class: "os-vt-result", attrs: { "aria-live": "polite" } });

    function layer(cls, text, key) {
      return OS.el("div", { class: "os-vt-layer " + cls, dataset: { key } }, OS.rich(text));
    }

    function stack(side) {
      const h = HOSTS[host];
      const hyper = OS.lang === "nl" ? h.hyperNl : h.hyper;
      const rows = [];
      if (side === "vm") {
        const guest = (n) =>
          OS.el(
            "div",
            { class: "os-vt-guest", dataset: { key: "guest" + n } },
            layer("is-app", OS.t("vApp") + " " + n, "app"),
            layer("is-user", OS.t("vGuestUser"), "guestuser"),
            layer("is-kernel", OS.t("vGuestKernel", { k: h.guest }), "guestkernel"),
            layer("is-vhw", OS.t("vVirtualHw"), "vhw")
          );
        rows.push(OS.el("div", { class: "os-vt-guests" }, guest(1), guest(2)));
        rows.push(layer("is-hyper", "Hypervisor: " + hyper, "hyper"));
      } else {
        const box = (n) => OS.el("div", { class: "os-vt-guest is-ct", dataset: { key: "ct" + n } }, layer("is-app", OS.t("vApp") + " " + n, "app"), layer("is-user", OS.t("vLibs"), "libs"));
        rows.push(OS.el("div", { class: "os-vt-guests" }, box(1), box(2), box(3)));
        rows.push(layer("is-engine", OS.t("vEngine", { e: h.engine }), "engine"));
        if (h.hiddenVm) {
          rows.push(layer("is-kernel is-shared", `${OS.t("vHiddenVm", { k: h.hiddenVm })}: Linux ${h.ctKernel} · ${OS.t("vNs")}`, "kernel"));
          rows.push(layer("is-hyper", "Hypervisor: " + hyper, "hyper"));
        }
      }
      rows.push(layer("is-host" + (side === "ct" && !h.hiddenVm ? " is-shared" : ""), `${OS.t("vHost")}: ${h.kernel}${side === "ct" && !h.hiddenVm ? " · " + OS.t("vNs") : ""}`, "hostkernel"));
      rows.push(layer("is-hw", OS.t("vHardware"), "hw"));
      return rows;
    }

    function makeSide(side) {
      const s = { side, state: "off", started: 0, took: 0 };
      s.stack = OS.el("div", { class: "os-vt-stack" });
      s.status = OS.el("p", { class: "os-vt-status" });
      s.bar = OS.el("div", { class: "os-vt-progress" }, OS.el("span"));
      s.facts = OS.el("p", { class: "os-muted os-small" });
      s.out = OS.el("pre", { class: "os-vt-out" });
      s.input = OS.el("input", { type: "text", class: "os-vt-input", attrs: { "aria-label": (side === "vm" ? OS.t("vVm") : OS.t("vCt")) + ": terminal", spellcheck: "false", autocomplete: "off", autocapitalize: "off" } });
      s.prompt = OS.el("span", { class: "os-vt-prompt" });
      s.button = OS.button(OS.t("vStart"), () => (s.state === "off" ? start(s) : stop(s)), "btn-small");
      s.input.addEventListener("keydown", (e) => {
        if (e.key !== "Enter") return;
        const line = s.input.value;
        s.input.value = "";
        if (s.state !== "on") {
          s.out.textContent += OS.t("vNotRunning") + "\n";
          return;
        }
        if (line.trim() === "clear") s.out.textContent = "";
        else s.out.textContent += s.prompt.textContent + line + "\n" + (answer(side, host, line) ? answer(side, host, line) + "\n" : "");
        s.out.scrollTop = s.out.scrollHeight;
      });
      s.el = OS.el(
        "section",
        { class: "os-vt-side is-" + side, attrs: { "aria-label": side === "vm" ? OS.t("vVm") : OS.t("vCt") } },
        OS.el("h4", { class: "os-vt-title", text: side === "vm" ? OS.t("vVm") : OS.t("vCt") }),
        OS.el("div", { class: "os-vt-head" }, s.button, s.status),
        s.bar,
        s.facts,
        s.stack,
        OS.el("div", { class: "os-vt-term" }, s.out, OS.el("div", { class: "os-vt-line" }, s.prompt, s.input))
      );
      sides[side] = s;
      return s;
    }

    const BOOT = {
      vm: [
        [0, { en: "Hypervisor makes virtual hardware (2 CPUs, 2 GB RAM, a 20 GB disk file)", nl: "Hypervisor maakt virtuele hardware (2 processors, 2 GB RAM, een schijfbestand van 20 GB)" }],
        [700, { en: "Virtual firmware (UEFI) starts, finds the boot loader", nl: "Virtuele firmware (UEFI) start, vindt de bootloader" }],
        [1500, { en: "The guest kernel loads and finds its (virtual) devices", nl: "De gastkernel laadt en vindt zijn (virtuele) apparaten" }],
        [2600, { en: "systemd starts all services of the guest", nl: "systemd start alle diensten van de gast" }],
        [3600, { en: "Login prompt", nl: "Inlogscherm" }],
      ],
      ct: [
        [0, { en: "Engine makes namespaces (own PIDs, own files, own network) and a cgroup (max 512 MB)", nl: "Engine maakt namespaces (eigen PID's, eigen bestanden, eigen netwerk) en een cgroup (max 512 MB)" }],
        [250, { en: "Starts one process: python3 app.py, as PID 1 in its namespace", nl: "Start één proces: python3 app.py, als PID 1 in zijn namespace" }],
      ],
    };

    function start(s) {
      s.state = "booting";
      s.compromised = false;
      s.el.classList.remove("is-hit");
      s.out.textContent = "";
      const steps = BOOT[s.side];
      const total = steps[steps.length - 1][0] + 300;
      s.started = performance.now();
      s.bar.firstChild.style.transitionDuration = total + "ms";
      s.bar.classList.add("is-going");
      steps.forEach(([at, text]) => later(() => (s.out.textContent += "· " + OS.L(text) + "\n"), at));
      later(() => {
        s.state = "on";
        s.took = s.side === "vm" ? OS.L({ en: "≈ 30 s in real life, sped up here", nl: "≈ 30 s in het echt, hier versneld" }) : "< 1 s";
        s.out.textContent += "\n" + OS.t("vHelp") + "\n";
        render();
      }, total);
      render();
    }

    function stop(s) {
      s.state = "off";
      s.out.textContent = "";
      s.bar.firstChild.style.transitionDuration = "0s";
      s.bar.classList.remove("is-going");
      render();
    }

    function render() {
      for (const s of Object.values(sides)) {
        OS.fill(s.stack, stack(s.side));
        s.button.textContent = s.state === "off" ? OS.t("vStart") : OS.t("vStop");
        s.button.disabled = s.state === "booting";
        s.status.textContent = s.state === "off" ? OS.t("vOff") : s.state === "booting" ? OS.t("vStarting") : OS.t("vOn", { t: s.took });
        s.facts.textContent = s.side === "vm" ? `${OS.t("vMem", { m: "2 GB" })} · ${OS.t("vDisk", { d: "≈ 4 GB" })}` : `${OS.t("vMem", { m: "≈ 40 MB" })} · ${OS.t("vDisk", { d: "≈ 60 MB" })}`;
        s.prompt.textContent = s.side === "vm" ? "student@debian-vm:~$ " : "/app # ";
        s.el.classList.toggle("is-on", s.state === "on");
      }
    }

    /* Show how far an attack gets: mark the layers it reaches in red. */
    function attack(kind) {
      for (const s of Object.values(sides)) s.el.classList.remove("is-hit");
      const mark = (side, keys) => {
        const s = sides[side];
        s.el.classList.add("is-hit");
        s.stack.querySelectorAll(".os-vt-layer, .os-vt-guest").forEach((x) => x.classList.toggle("is-hit", keys.includes(x.dataset.key)));
      };
      const hidden = HOSTS[host].hiddenVm;
      if (kind === "malware") {
        mark("vm", ["guest1"]);
        mark("ct", ["ct1"]);
        OS.fill(
          result,
          OS.rich({
            en: "**Malware in a program.** In the VM it can damage everything *inside* VM 1, but VM 2 and the host are separate computers as far as it knows. In the container it is locked in: it sees only its own files and processes (namespaces), and it cannot use more memory than its cgroup allows. Both keep it in, as long as the kernel underneath has no bugs.",
            nl: "**Malware in een programma.** In de VM kan het alles *binnen* VM 1 beschadigen, maar VM 2 en de gastheer zijn voor de malware aparte computers. In de container zit het opgesloten: het ziet alleen zijn eigen bestanden en processen (namespaces), en het kan niet meer geheugen gebruiken dan zijn cgroup toestaat. Beide houden het binnen, zolang de kernel eronder geen fouten heeft.",
          })
        );
      } else {
        mark("vm", ["guest1", "guestkernel"]);
        mark("ct", hidden ? ["ct1", "ct2", "ct3", "kernel", "engine"] : ["ct1", "ct2", "ct3", "hostkernel", "engine"]);
        OS.fill(
          result,
          OS.rich({
            en: `**An attack on a bug in the kernel.** In the VM the attacker only gets the *guest* kernel of VM 1: the hypervisor is a much smaller wall between it and the rest. All containers share **one** kernel, so if that kernel falls, every container ${hidden ? "in the hidden Linux VM" : "and the host itself"} is open. That is why VMs isolate more strongly, and containers are lighter and faster.`,
            nl: `**Een aanval op een fout in de kernel.** In de VM krijgt de aanvaller alleen de *gast*kernel van VM 1: de hypervisor is een veel kleinere muur tussen die kernel en de rest. Alle containers delen **één** kernel, dus als die kernel valt, ligt elke container ${hidden ? "in de verborgen Linux-VM" : "en de gastheer zelf"} open. Daarom isoleren VM's sterker, en zijn containers lichter en sneller.`,
          })
        );
      }
    }

    const hostSeg = OS.segmented({
      label: OS.t("vHost"),
      options: OS.SYSTEMS.map((s) => [s, OS.t("vHost") + ": " + OS.systemName(s)]),
      value: host,
      onChange: (v) => {
        host = v;
        Object.values(sides).forEach((s) => {
          s.el.classList.remove("is-hit");
          if (s.state === "on") s.out.textContent = OS.t("vHelp") + "\n";
        });
        result.replaceChildren();
        render();
      },
    });

    const vm = makeSide("vm");
    const ct = makeSide("ct");
    render();
    return OS.el(
      "div",
      { class: "os-vt" },
      OS.el("div", { class: "os-w-controls" }, hostSeg),
      OS.el("div", { class: "os-vt-grid" }, vm.el, ct.el),
      OS.el("div", { class: "os-w-controls" }, OS.button(OS.t("vMalware"), () => attack("malware"), "btn-outline btn-small"), OS.button(OS.t("vExploit"), () => attack("exploit"), "btn-outline btn-small")),
      result
    );
  };
})();
