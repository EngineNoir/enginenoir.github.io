/*
 * boot.js — the "Power on" sequence.
 *
 * A real PC checks its hardware in a fixed order when it starts (POST). Each
 * problem from evaluate.js has a stage; the boot log walks through the stages
 * in this order and stops at the first stage with an error.
 *
 *   HW.bootSequence(result) → [{ stage, status: "ok" | "warn" | "fail", issues }]
 */
HW.BOOT_STAGES = ["power", "board", "firmware", "cpu", "cooling", "memory", "graphics", "expansion", "input", "storage"];

HW.bootSequence = function (result) {
  const steps = [];
  for (const stage of HW.BOOT_STAGES) {
    const here = result.issues.filter((i) => i.stage === stage && i.level !== "info");
    const failed = here.some((i) => i.level === "error");
    steps.push({ stage, status: failed ? "fail" : here.length ? "warn" : "ok", issues: here });
    if (failed) break;
  }
  return steps;
};
