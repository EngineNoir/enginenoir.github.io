/*
 * simulator.js — draws the simulator and reacts to clicks and drops.
 *
 * State (all in `state` below):
 *   build     { slotId: partId }, saved in localStorage so a refresh keeps the build
 *   category  the category open in the parts drawer
 *   selected  { partId } or { slotId }: what the inspector shows
 *   armed     a part picked in the drawer; tapping a matching slot installs it (touch-friendly)
 *   panel     the open deep-dive panel
 *
 * Every change calls update(), which re-evaluates the build and redraws.
 * The page provides empty containers with these ids:
 *   hw-presets, hw-drawer, hw-inspector, hw-case, hw-desk, hw-report, hw-panels, hw-status
 */
(function () {
  const STORAGE_KEY = "hw_build_v1";
  const $ = (id) => document.getElementById(id);
  const esc = HW.escapeHtml;
  const t = HW.t;

  const state = {
    build: loadBuild(),
    category: "motherboard",
    selected: null,
    armed: null,
    panel: HW.PANELS.length ? HW.PANELS[0].id : null,
  };
  let result = HW.evaluate(state.build);
  let bootTimers = [];

  /* ======================= Build changes ======================= */

  function loadBuild() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
      const build = {};
      for (const [slotId, partId] of Object.entries(saved)) {
        const slot = HW.getSlot(slotId);
        const part = HW.getPart(partId);
        if (slot && part && part.category === slot.category) build[slotId] = partId;
      }
      return build;
    } catch (error) {
      return {};
    }
  }

  function saveBuild() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.build));
    } catch (error) {
      /* private mode: the build just isn't remembered */
    }
  }

  function canDrop(partId, slotId) {
    const part = HW.getPart(partId);
    const slot = HW.getSlot(slotId);
    return !!(part && slot && part.category === slot.category);
  }

  /* The slot Install uses: the first free (and available) slot of the category, else the first one. */
  function targetSlotFor(part) {
    const slots = HW.slotsFor(part.category);
    const free = slots.find((s) => !state.build[s.id] && HW.slotAvailable(s, state.build));
    return (free || slots[0]).id;
  }

  function slotOfPart(partId) {
    return Object.keys(state.build).find((slotId) => state.build[slotId] === partId) || null;
  }

  function install(partId, slotId, fromSlot) {
    const part = HW.getPart(partId);
    if (fromSlot && fromSlot !== slotId) {
      // moving between two slots of the same kind (PCIe 1 ↔ 2): swap them
      const other = state.build[slotId];
      if (other) state.build[fromSlot] = other;
      else delete state.build[fromSlot];
    } else {
      // the same part can only be in one place
      const current = slotOfPart(partId);
      if (current && current !== slotId) delete state.build[current];
    }
    state.build[slotId] = partId;
    state.selected = { partId };
    state.armed = null;
    announce(HW.lang === "nl"
      ? `${HW.L(part.name)} geïnstalleerd in ${HW.L(HW.getSlot(slotId).label)}.`
      : `${HW.L(part.name)} installed in ${HW.L(HW.getSlot(slotId).label)}.`);
    update();
  }

  function remove(slotId) {
    const part = HW.getPart(state.build[slotId]);
    delete state.build[slotId];
    if (part) announce(HW.lang === "nl" ? `${HW.L(part.name)} verwijderd.` : `${HW.L(part.name)} removed.`);
    update();
  }

  function loadPreset(preset) {
    state.build = preset ? { ...preset.build } : {};
    state.selected = null;
    state.armed = null;
    update();
  }

  function announce(text) {
    $("hw-status").textContent = text;
  }

  /* ======================= Rendering ======================= */

  function update() {
    saveBuild();
    stopBoot();
    result = HW.evaluate(state.build);
    renderDrawer();
    renderCase();
    renderInspector();
    renderReport();
    renderPanels();
  }

  /* Worst problem level per installed part, for the red/yellow slot outlines */
  function levelsBySlot() {
    const rank = { info: 1, warn: 2, error: 3 };
    const out = {};
    for (const issue of result.issues) {
      if (!state.build[issue.slot]) continue; // missing parts are listed under Problems, not outlined
      if (!out[issue.slot] || rank[issue.level] > rank[out[issue.slot]]) out[issue.slot] = issue.level;
    }
    return out;
  }

  function specValue(category, key, part) {
    const def = category.specs.find((s) => s.key === key) || { key };
    let value = part[key];
    if (value === undefined || value === null) return null;
    if (def.values && def.values[value] !== undefined) value = HW.L(def.values[value]);
    else if (typeof value === "number") value = HW.num(value, value % 1 ? 1 : 0);
    else value = HW.L(value);
    return def.unit ? `${value} ${def.unit}` : String(value);
  }

  function cardSpecsText(part) {
    const category = HW.getCategory(part.category);
    return category.cardSpecs.map((key) => specValue(category, key, part)).filter(Boolean).join(" · ");
  }

  function priceText(part) {
    return part.price ? `€ ${HW.num(part.price)}` : t("part.free");
  }

  /* ---------- Presets ---------- */
  function renderPresets() {
    const buttons = HW.PRESETS.map((p) => `<button type="button" class="chip" data-preset="${p.id}">${esc(HW.L(p.name))}</button>`).join("");
    $("hw-presets").innerHTML = `<span class="label">${t("presets.title")}</span>${buttons}
      <button type="button" class="chip chip-quiet" data-preset="">${t("presets.reset")}</button>`;
  }

  /* ---------- Parts drawer ---------- */
  function renderDrawer() {
    const tabs = HW.GROUPS.map((group) => {
      const cats = HW.CATEGORIES.filter((c) => c.group === group.id)
        .map((c) => {
          const filled = HW.slotsFor(c.id).filter((s) => state.build[s.id]).length;
          return `<button type="button" class="chip${c.id === state.category ? " is-active" : ""}" data-category="${c.id}" aria-pressed="${c.id === state.category}">
              ${HW.icon(c.id, "icon icon--chip")}${esc(HW.L(c.name))}${filled ? ' <span class="chip-dot" aria-hidden="true"></span>' : ""}
            </button>`;
        })
        .join("");
      return `<div class="drawer-group"><span class="drawer-group-name">${esc(HW.L(group.name))}</span>${cats}</div>`;
    }).join("");

    const cards = HW.partsIn(state.category).map((part) => {
      const installedIn = slotOfPart(part.id);
      const isSelected = state.selected && state.selected.partId === part.id;
      const isArmed = state.armed === part.id;
      const slotTaken = HW.slotsFor(part.category).every((s) => state.build[s.id]);
      const action = installedIn
        ? `<span class="part-installed">✓ ${t("part.installed")}</span>`
        : `<button type="button" class="btn-mini" data-install="${part.id}">${slotTaken ? t("part.replace") : t("part.install")}</button>`;
      return `<li class="part-card${installedIn ? " is-installed" : ""}${isSelected ? " is-selected" : ""}${isArmed ? " is-armed" : ""}"
              data-drag-part="${part.id}" data-select-part="${part.id}" tabindex="0">
          <span class="grip" aria-hidden="true">⠿</span>
          ${HW.icon(part.category, "icon icon--card")}
          <span class="part-body">
            <span class="part-name">${esc(HW.L(part.name))}</span>
            <span class="part-specs">${esc(cardSpecsText(part))}</span>
          </span>
          <span class="part-side">
            <span class="part-price">${priceText(part)}</span>
            ${action}
          </span>
        </li>`;
    }).join("");

    $("hw-drawer").innerHTML = `
      <div class="drawer-tabs">${tabs}</div>
      <p class="drawer-hint">${t("drawer.hint")}</p>
      <ul class="part-list" aria-label="${esc(HW.L(HW.getCategory(state.category).name))}">${cards}</ul>
      <p class="drawer-remove-hint">${t("drawer.dropHint")}</p>`;
  }

  /* ---------- Case + desk ---------- */
  function slotHtml(slot, levels) {
    const part = HW.getPart(state.build[slot.id]);
    const available = HW.slotAvailable(slot, state.build);
    const level = levels[slot.id];
    const selected = state.selected && (state.selected.slotId === slot.id || (part && state.selected.partId === part.id));
    const classes = ["slot", `slot--${slot.zone}`];
    if (!part) classes.push("is-empty");
    if (!available) classes.push("is-unavailable");
    if (level) classes.push(`is-${level}`);
    if (selected) classes.push("is-selected");
    if (state.armed && canDrop(state.armed, slot.id)) classes.push("is-target");

    const label = esc(HW.L(slot.label));
    let inner;
    if (part) {
      inner = `
        <div class="slot-part" data-drag-part="${part.id}" data-from-slot="${slot.id}">
          <span class="grip" aria-hidden="true">⠿</span>
          <span class="slot-part-text">
            <span class="slot-part-name">${esc(HW.L(part.name))}</span>
            <span class="slot-part-spec">${esc(cardSpecsText(part))}</span>
          </span>
        </div>`;
    } else {
      const hint = available ? t("slot.drop", { name: esc(HW.L(HW.getCategory(slot.category).name)) }) : t("slot.unavailable");
      inner = `<span class="slot-hint">${hint}</span>${HW.icon(slot.category, "icon icon--ghost")}`;
    }
    return `<div class="${classes.join(" ")}" data-slot="${slot.id}" role="button" tabindex="0" aria-label="${label}${part ? ": " + esc(HW.L(part.name)) : ""}">
        <div class="slot-head">
          <span class="slot-label">${HW.icon(slot.category, "icon icon--label")}<span>${label}</span></span>
          ${part ? `<button type="button" class="slot-remove" data-remove="${slot.id}" aria-label="${t("part.remove")}: ${esc(HW.L(part.name))}">×</button>` : ""}
        </div>${inner}
      </div>`;
  }

  function renderCase() {
    const levels = levelsBySlot();
    const inCase = HW.SLOTS.filter((s) => s.zone !== "desk").map((s) => slotHtml(s, levels)).join("");
    $("hw-case").innerHTML = `<div class="case-grid">${inCase}<div class="case-vent" aria-hidden="true"></div></div>`;
    $("hw-desk").innerHTML = HW.SLOTS.filter((s) => s.zone === "desk").map((s) => slotHtml(s, levels)).join("");
  }

  /* ---------- Inspector ---------- */

  /* One 3D viewer for the whole page: its canvas moves into each new inspector view. */
  const viewerCanvas = document.createElement("canvas");
  viewerCanvas.className = "viewer3d";
  viewerCanvas.tabIndex = 0;
  viewerCanvas.setAttribute("role", "img");
  const viewer = HW.createViewer ? HW.createViewer(viewerCanvas) : null;
  let viewerModelKey = null;

  function viewerHtml(part, category) {
    if (!viewer) return "";
    return `<figure class="viewer">
        <div class="viewer-host"></div>
        <figcaption>${t("inspector.rotate")}</figcaption>
      </figure>`;
  }

  function mountViewer(part, category) {
    const host = $("hw-inspector").querySelector(".viewer-host");
    if (!host || !viewer) return;
    host.appendChild(viewerCanvas);
    const key = part ? part.id : category.id;
    viewerCanvas.setAttribute("aria-label", t("inspector.model", { name: HW.L(part ? part.name : category.name) }));
    if (key !== viewerModelKey) {
      viewerModelKey = key;
      viewer.setModel(HW.modelFor(part || category.id));
      viewer.spin();
    }
  }

  function renderInspector() {
    const el = $("hw-inspector");
    const sel = state.selected;
    let part = sel && sel.partId ? HW.getPart(sel.partId) : null;
    if (!part && sel && sel.slotId) part = HW.getPart(state.build[sel.slotId]);
    const category = part ? HW.getCategory(part.category) : sel && sel.slotId ? HW.getCategory(HW.getSlot(sel.slotId).category) : null;

    if (!category) {
      el.innerHTML = `<p class="dim">${t("inspector.empty")}</p>`;
      return;
    }

    const panel = HW.PANELS.find((p) => p.category === category.id);
    const panelLink = panel
      ? `<button type="button" class="btn-mini btn-mini--outline" data-open-panel="${panel.id}">${esc(HW.L(panel.title))} ↓</button>`
      : "";
    const about = `<h4>${t("inspector.category")}</h4><p>${esc(HW.L(category.description))}</p>`;

    if (!part) {
      el.innerHTML = `<p class="label inspector-label">${HW.icon(category.id, "icon icon--label")}${esc(HW.L(category.name))}</p>
        <h3>${esc(HW.L(HW.getSlot(sel.slotId).label))}</h3>
        <p class="dim">${t("slot.empty")} ${t("inspector.example")}</p>
        ${viewerHtml()}${about}${panelLink}`;
      mountViewer(null, category);
      return;
    }

    const installedIn = slotOfPart(part.id);
    const rows = category.specs
      .map((spec) => {
        const value = specValue(category, spec.key, part);
        return value === null ? "" : `<div><dt>${esc(HW.L(spec.label))}</dt><dd>${esc(value)}</dd></div>`;
      })
      .join("");
    const priceRow = `<div><dt>${t("part.price")}</dt><dd>${priceText(part)}</dd></div>`;
    const actions = installedIn
      ? `<button type="button" class="btn-mini btn-mini--outline" data-remove="${installedIn}">${t("part.remove")}</button>`
      : `<button type="button" class="btn-mini" data-install="${part.id}">${t("part.install")}</button>`;

    el.innerHTML = `
      <p class="label inspector-label">${HW.icon(category.id, "icon icon--label")}${esc(HW.L(category.name))}</p>
      <h3>${esc(HW.L(part.name))}</h3>
      ${viewerHtml()}
      ${part.note ? `<p>${esc(HW.L(part.note))}</p>` : ""}
      <p class="inspector-status">${installedIn ? t("inspector.installedIn") : t("inspector.notInstalled")}</p>
      <div class="inspector-actions">${actions}${panelLink}</div>
      ${state.armed === part.id ? `<p class="inspector-tip">${t("inspector.tapHint")}</p>` : ""}
      <h4>${t("inspector.specs")}</h4>
      <dl class="spec-table">${rows}${priceRow}</dl>
      ${about}`;
    mountViewer(part, category);
  }

  /* ---------- Report: power button, problems, metrics ---------- */
  function renderReport() {
    const issues = result.issues
      .slice()
      .sort((a, b) => ["error", "warn", "info"].indexOf(a.level) - ["error", "warn", "info"].indexOf(b.level))
      .map((i) => `<li class="issue is-${i.level}">
          <button type="button" class="issue-button" data-select-slot="${i.slot}">
            <span class="issue-level">${t("level." + i.level)}</span>
            <span>${esc(t(i.key, i.params))}</span>
          </button>
        </li>`)
      .join("");

    const metrics = HW.METRICS.map((m) => {
      const shown = m.show(result.ctx);
      const value = shown ? esc(shown.text) : t("report.empty");
      const bar = shown && shown.bar !== undefined
        ? `<span class="meter${shown.tone ? " is-" + shown.tone : ""}"><span style="width:${Math.round(HW.clamp(shown.bar, 0.02, 1) * 100)}%"></span></span>`
        : `<span class="meter is-none"></span>`;
      return `<details class="metric${shown ? "" : " is-unknown"}">
          <summary><span class="metric-label">${esc(HW.L(m.label))}</span><span class="metric-value">${value}</span>${bar}</summary>
          <p>${esc(HW.L(m.explain))}</p>
        </details>`;
    }).join("");

    // keep open <details> open after a redraw
    const open = new Set([...$("hw-report").querySelectorAll("details[open]")].map((d) => d.dataset.metric));

    $("hw-report").innerHTML = `
      <div class="power-row">
        <button type="button" class="btn power-button" id="hw-power">⏻ ${t("report.power")}</button>
        <span class="boot-verdict ${result.ctx.canBoot ? "is-good" : "is-bad"}">${result.ctx.canBoot ? "●" : "○"}</span>
      </div>
      <ol class="boot-log" id="hw-boot-log" aria-live="polite"></ol>
      <h3>${t("report.issues")}</h3>
      ${issues ? `<ul class="issue-list">${issues}</ul>` : `<p class="dim">${t("report.noIssues")}</p>`}
      <h3>${t("report.metrics")}</h3>
      <div class="metrics">${metrics}</div>`;

    $("hw-report").querySelectorAll("details.metric").forEach((d, index) => {
      d.dataset.metric = HW.METRICS[index].id;
      if (open.has(d.dataset.metric)) d.open = true;
    });
  }

  /* ---------- Boot animation ---------- */
  function stopBoot() {
    bootTimers.forEach(clearTimeout);
    bootTimers = [];
  }

  function powerOn() {
    stopBoot();
    const log = $("hw-boot-log");
    const button = $("hw-power");
    log.innerHTML = "";
    button.disabled = true;
    button.textContent = `⏻ ${t("report.booting")}`;

    const lines = [{ text: t("boot.start"), cls: "" }];
    const steps = HW.bootSequence(result);
    for (const step of steps) {
      const status = { ok: t("boot.ok"), warn: t("boot.warn"), fail: t("boot.fail") }[step.status];
      lines.push({ text: `${t("stage." + step.stage)} … [${status}]`, cls: `is-${step.status}` });
      for (const issue of step.issues) lines.push({ text: `  ↳ ${t(issue.key, issue.params)}`, cls: `is-${issue.level} is-sub` });
    }
    const failed = steps.some((s) => s.status === "fail");
    lines.push(failed
      ? { text: t("boot.halted"), cls: "is-fail" }
      : { text: t("boot.done", { seconds: HW.num(result.ctx.bootSeconds || 0, 1) }), cls: "is-ok is-final" });

    lines.forEach((line, index) => {
      bootTimers.push(setTimeout(() => {
        const li = document.createElement("li");
        li.className = line.cls;
        li.textContent = line.text;
        log.appendChild(li);
        if (index === lines.length - 1) {
          button.disabled = false;
          button.textContent = `⏻ ${t("report.power")}`;
        }
      }, index * 260));
    });
  }

  /* ---------- Deep-dive panels ---------- */
  function renderPanels() {
    const el = $("hw-panels");
    if (!HW.PANELS.length) {
      el.hidden = true;
      return;
    }
    const tabs = HW.PANELS.map((p) => `<button type="button" class="chip${p.id === state.panel ? " is-active" : ""}" data-panel="${p.id}" aria-pressed="${p.id === state.panel}">${esc(HW.L(p.title))}</button>`).join("");
    el.innerHTML = `<div class="panel-tabs">${HW.PANELS.length > 1 ? tabs : ""}</div><div class="panel-body" id="hw-panel-body"></div>`;

    for (const p of HW.PANELS) if (p.id !== state.panel && p.stop) p.stop();
    const panel = HW.PANELS.find((p) => p.id === state.panel);
    const body = $("hw-panel-body");
    if (HW.PANELS.length === 1) body.insertAdjacentHTML("beforebegin", `<h3>${esc(HW.L(panel.title))}</h3>`);
    if (panel.available(result)) {
      panel.render(body, result);
    } else {
      if (panel.stop) panel.stop();
      body.innerHTML = `<p class="dim">${panel.unavailable ? esc(HW.L(panel.unavailable)) : t("panels.unavailable")}</p>`;
    }
  }

  /* ======================= Events ======================= */

  function select(selection) {
    state.selected = selection;
    renderInspector();
    renderCase();
    renderDrawer();
  }

  document.addEventListener("click", (event) => {
    const target = event.target;
    const inSim = target.closest("#hw-app");
    if (!inSim) return;

    const preset = target.closest("[data-preset]");
    if (preset) return loadPreset(HW.PRESETS.find((p) => p.id === preset.dataset.preset));

    const installBtn = target.closest("[data-install]");
    if (installBtn) {
      const part = HW.getPart(installBtn.dataset.install);
      return install(part.id, targetSlotFor(part));
    }

    const removeBtn = target.closest("[data-remove]");
    if (removeBtn) return remove(removeBtn.dataset.remove);

    const categoryBtn = target.closest("[data-category]");
    if (categoryBtn) {
      state.category = categoryBtn.dataset.category;
      state.armed = null;
      return renderDrawer();
    }

    const panelBtn = target.closest("[data-panel]");
    if (panelBtn) {
      state.panel = panelBtn.dataset.panel;
      return renderPanels();
    }

    const openPanel = target.closest("[data-open-panel]");
    if (openPanel) {
      state.panel = openPanel.dataset.openPanel;
      renderPanels();
      return $("hw-panels").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    if (target.id === "hw-power") return powerOn();

    const issueBtn = target.closest("[data-select-slot]");
    if (issueBtn) {
      const slotId = issueBtn.dataset.selectSlot;
      state.category = HW.getSlot(slotId).category;
      return select(state.build[slotId] ? { partId: state.build[slotId] } : { slotId });
    }

    const card = target.closest("[data-select-part]");
    if (card) {
      const partId = card.dataset.selectPart;
      // first tap selects and "arms" the part; tapping a matching slot then installs it
      state.armed = state.armed === partId ? null : partId;
      return select({ partId });
    }

    const slot = target.closest("[data-slot]");
    if (slot) {
      const slotId = slot.dataset.slot;
      if (state.armed && canDrop(state.armed, slotId)) return install(state.armed, slotId);
      state.armed = null;
      state.category = HW.getSlot(slotId).category;
      return select(state.build[slotId] ? { partId: state.build[slotId] } : { slotId });
    }
  });

  /* Enter/Space on cards and slots behaves like a click */
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.armed) {
      state.armed = null;
      return select(state.selected);
    }
    if (event.key !== "Enter" && event.key !== " ") return;
    const el = event.target;
    if (el.matches && (el.matches("[data-select-part]") || el.matches("[data-slot]"))) {
      event.preventDefault();
      el.click();
    }
  });

  HW.enableDragDrop($("hw-app"), {
    canDrop,
    onDrop: (partId, slotId, fromSlot) => install(partId, slotId, fromSlot),
    onRemove: (partId, fromSlot) => remove(fromSlot),
    onStart: (partId) => {
      document.querySelectorAll("[data-slot]").forEach((slot) => {
        slot.classList.toggle("is-target", canDrop(partId, slot.dataset.slot));
      });
    },
    onEnd: () => document.querySelectorAll(".is-target").forEach((slot) => slot.classList.remove("is-target")),
  });

  renderPresets();
  update();
})();
