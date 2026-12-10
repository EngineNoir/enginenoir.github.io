/*
 * sim/workspace.js: puts simulated computers on a page.
 *
 *   OS.sim.workspace({ key, system, choose, missions, wide, onSystem })
 *       one computer, with buttons to choose the system and to start again, and the missions
 *       (missions: true for all of them, or a list of mission ids)
 *   OS.sim.compare({ left, right, onChange })
 *       two computers side by side, with one list of missions for both
 *   OS.sim.cleanup()
 *       called by app.js before a new page is drawn: the old screens stop listening
 *
 * The computers themselves are kept (OS.sim.machine), so going back to a page shows what you did.
 */
window.OS = window.OS || {};
OS.sim = OS.sim || {};

(function () {
  const live = new Set();

  OS.sim.cleanup = () => {
    for (const item of live) item.destroy();
    live.clear();
  };

  const track = (item) => (live.add(item), item);
  const systemOptions = () => OS.SYSTEMS.map((s) => [s, OS.systemName(s)]);

  OS.sim.workspace = function ({ key, system, choose, missions, wide, onSystem }) {
    const holder = OS.el("div", { class: "os-ws-screen" });
    const side = OS.el("div", { class: "os-ws-side" });
    let desktop = null;
    let panel = null;
    let current = system;

    function mount(sys) {
      if (desktop) live.delete(desktop), desktop.destroy();
      if (panel) live.delete(panel), panel.destroy();
      current = sys;
      const machine = OS.sim.machine(key, sys);
      desktop = track(OS.sim.desktop(machine));
      OS.fill(holder, desktop.el);
      if (missions) {
        panel = track(OS.sim.missionPanel([machine], Array.isArray(missions) ? missions : null));
        OS.fill(side, panel.el);
      }
    }

    const bar = OS.el(
      "div",
      { class: "os-ws-bar" },
      choose ? OS.segmented({ label: OS.t("chooseSystem"), options: systemOptions(), value: system, onChange: (s) => (mount(s), onSystem && onSystem(s)) }) : null,
      OS.button(OS.t("reset"), () => OS.sim.machine(key, current).reboot(false), "btn-outline btn-small"),
      !wide ? OS.el("a", { class: "os-ws-link", href: "#/desktop/" + system, text: OS.t("allSystems") + " →" }) : null
    );
    mount(system);
    return OS.el("div", { class: "os-workspace" + (wide ? " is-wide" : "") + (missions ? " has-missions" : "") }, bar, OS.el("div", { class: "os-ws-grid" }, holder, missions ? side : null));
  };

  OS.sim.compare = function ({ left, right, onChange }) {
    const sides = { left, right };
    const holders = { left: OS.el("div", { class: "os-cmp-screen" }), right: OS.el("div", { class: "os-cmp-screen" }) };
    const panelHolder = OS.el("div", { class: "os-cmp-missions" });
    const desktops = {};
    let panel = null;

    function mount() {
      for (const which of ["left", "right"]) {
        if (desktops[which]) live.delete(desktops[which]), desktops[which].destroy();
        desktops[which] = track(OS.sim.desktop(OS.sim.machine("compare-" + which, sides[which])));
        OS.fill(holders[which], desktops[which].el);
      }
      if (panel) live.delete(panel), panel.destroy();
      panel = track(OS.sim.missionPanel([desktops.left.machine, desktops.right.machine]));
      OS.fill(panelHolder, panel.el);
    }

    const chooser = (which) =>
      OS.el(
        "div",
        { class: "os-cmp-head" },
        OS.select({
          label: OS.t(which === "left" ? "compareLeft" : "compareRight"),
          options: systemOptions(),
          value: sides[which],
          onChange: (s) => {
            sides[which] = s;
            mount();
            if (onChange) onChange(sides.left, sides.right);
          },
        }),
        OS.button(OS.t("reset"), () => OS.sim.machine("compare-" + which, sides[which]).reboot(false), "btn-outline btn-small")
      );

    mount();
    return OS.el(
      "div",
      { class: "os-compare" },
      OS.el("div", { class: "os-cmp-grid" }, OS.el("div", { class: "os-cmp-col" }, chooser("left"), holders.left), OS.el("div", { class: "os-cmp-col" }, chooser("right"), holders.right)),
      panelHolder
    );
  };
})();
