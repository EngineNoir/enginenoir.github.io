/*
 * registry.js — "deep dive" panels under the simulator.
 *
 * A panel is an interactive close-up of one component, like the VRAM view.
 * Each panel registers itself:
 *
 *   HW.registerPanel({
 *     id: "hdd-defrag",                                   // unique
 *     title: { en: "Hard drive: defragmenting", nl: "Harde schijf: defragmenteren" },
 *     category: "hdd",                                     // optional: the inspector links here for this category
 *     available(result) { return !!result.parts.hdd; },    // can it be shown for this build?
 *     unavailable: { en: "Install a hard drive first.", nl: "…" }, // optional: shown when not available
 *     render(container, result) { ... },                   // draw into container (called after every change)
 *     stop() { ... },                                      // optional: stop timers/animations when hidden
 *   });
 *
 * result is what HW.evaluate(build) returns (parts, ctx, issues).
 * Put a new panel in its own file in js/hardware/panels/ and add a <script> tag
 * for it to both simulator pages, after registry.js and before ui/simulator.js.
 * Existing panels: vram.js (GPU memory), hdd-defrag.js (hard drive fragmentation).
 * Ideas: file search on SSD vs HDD, GPU shader cores, boot order.
 */
HW.PANELS = [];

HW.registerPanel = function (panel) {
  HW.PANELS.push(panel);
};
