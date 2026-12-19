/*
 * sim/machine.js: one simulated computer: its file system, its processes and its state.
 *
 *   const m = new OS.sim.Machine("linux")          or new OS.sim.Machine("linux", "fedora"): a distro
 *   m.fs                         the file system (sim/fs.js)
 *   m.processes                  [{ pid, name, user, cpu, mem, kernel, critical, app, parent }]
 *   m.spawn(name, opts)          start a process; returns it
 *   m.kill(pid, { admin, via })  end a process; returns { ok } or { error }
 *   m.events                     on("proc:start" | "proc:end" | "state" | "action", fn)
 *   m.state                      "running", or why it stopped: "panic" | "bsod" | "logout"
 *   m.action(type, data)         report something the user did (missions listen to this)
 *
 * The CPU and memory numbers move a little every second, so the task manager looks alive.
 */
window.OS = window.OS || {};
OS.sim = OS.sim || {};

(function () {
  class Machine {
    constructor(system, variant) {
      this.profile = OS.sim.profile(system, variant);
      this.system = system;
      this.variant = this.profile.variant || system; // "ubuntu" | "fedora" | "arch" | "windows" | "macos"
      this.events = OS.emitter();
      this.missions = new Set(); // ids of the missions done on this machine (sim/missions.js)
      this.boot();
    }

    /* keepFiles: a restart after a crash keeps what is on the disk; "start again" does not. */
    boot(keepFiles) {
      const p = this.profile;
      if (!keepFiles || !this.fs) this.fs = new OS.sim.FileSystem(p);
      this.processes = p.processes.map((proc) => Object.assign({ cpu: proc.kernel ? 0.3 : 0.1, base: proc.mem }, proc));
      this.nextPid = p.pidStart;
      this.state = "running";
      this.started = Date.now();
      this.events.emit("state", this.state);
    }

    reboot(keepFiles) {
      if (!keepFiles) this.missions.clear();
      this.boot(keepFiles);
      this.events.emit("reboot", { keepFiles });
    }

    newPid() {
      const pid = this.nextPid;
      this.nextPid += this.profile.pidStep * (1 + Math.floor(Math.random() * 3));
      return pid;
    }

    find(pid) {
      return this.processes.find((p) => p.pid === pid);
    }

    spawn(name, opts = {}) {
      const proc = { pid: this.newPid(), name, user: opts.user || "student", cpu: 1, mem: opts.mem || 20 + Math.round(Math.random() * 60), app: opts.app || null, parent: opts.parent || null };
      proc.base = proc.mem;
      this.processes.push(proc);
      this.events.emit("proc:start", proc);
      return proc;
    }

    /* Removes the process and its children, without any checks. */
    end(pid, via) {
      const proc = this.find(pid);
      if (!proc) return;
      for (const child of this.processes.filter((p) => p.parent === pid)) this.end(child.pid, via);
      this.processes = this.processes.filter((p) => p !== proc);
      this.events.emit("proc:end", { proc, via });
    }

    /*
     * Ending a process as the user would, with the same checks as the real systems:
     *  - only your own processes, unless you are admin (sudo, or an admin Task Manager);
     *  - the kernel itself cannot be ended;
     *  - ending the first process (init) stops the kernel: a kernel panic;
     *  - ending a critical Windows process gives a blue screen;
     *  - ending the desktop session logs you out;
     *  - explorer.exe and Finder are started again.
     */
    kill(pid, { admin, via } = {}) {
      const proc = this.find(pid);
      if (!proc) return { error: "ESRCH" };
      if (proc.kernel) return { error: "EPERM", proc };
      if (proc.user !== "student" && !admin) return { error: "EPERM", proc };
      this.action("kill", { name: proc.name, app: proc.app, via, pid });
      if (proc.critical === "init") return this.stop("panic", proc);
      if (proc.critical === "system") return this.stop("bsod", proc);
      if (proc.critical === "session") return this.stop("logout", proc);
      this.end(pid, via);
      if (proc.restart) {
        const again = Object.assign({}, proc, { pid: this.newPid(), cpu: 2 });
        setTimeout(() => {
          if (this.state !== "running") return;
          this.processes.push(again);
          this.events.emit("proc:start", again);
          this.events.emit("restarted", again);
        }, 1200);
      }
      return { ok: true, proc };
    }

    stop(state, proc) {
      this.state = state;
      this.stoppedBy = proc;
      this.events.emit("state", state);
      return { ok: true, proc, stopped: state };
    }

    /* Something the user did, for the missions: open an app, make a folder, run a command, … */
    action(type, data) {
      this.events.emit("action", Object.assign({ type }, data || {}));
    }

    tick() {
      for (const p of this.processes) {
        const busy = p.app ? 3 : p.kernel ? 0.6 : 0.4;
        p.cpu = Math.max(0, Math.min(40, p.cpu * 0.6 + Math.random() * busy));
        p.mem = Math.max(0, Math.round(p.base * (0.95 + Math.random() * 0.1)));
      }
    }

    totals() {
      const cpu = Math.min(100, this.processes.reduce((s, p) => s + p.cpu, 0));
      const mem = this.processes.reduce((s, p) => s + p.mem, 0) + 2100; // plus the kernel's own memory and caches
      return { cpu, mem, memTotal: 16384 };
    }

    uptime() {
      return Math.floor((Date.now() - this.started) / 1000);
    }
  }

  OS.sim.Machine = Machine;

  /* One machine per place on the site, kept while you move between pages. */
  const machines = {};
  OS.sim.machine = function (key, system, variant) {
    const v = system === "linux" && variant && variant !== "ubuntu" ? variant : "";
    const id = `${key}:${system}${v ? ":" + v : ""}`;
    if (!machines[id]) machines[id] = new Machine(system, v || undefined);
    return machines[id];
  };

  /* One clock for all machines that are on the screen. */
  setInterval(() => {
    for (const m of Object.values(machines)) if (m.state === "running") m.tick();
    document.dispatchEvent(new CustomEvent("os-sim-tick"));
  }, 1000);
})();
