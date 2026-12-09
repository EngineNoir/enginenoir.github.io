/*
 * drag-drop.js — dragging parts onto slots, with Pointer Events.
 *
 * Works with mouse and pen everywhere on a part card. On touch screens the
 * page must still scroll, so touch only drags from the grip handle (⠿);
 * tapping a card and then a slot also works (handled in simulator.js).
 *
 *   HW.enableDragDrop(root, {
 *     canDrop(partId, slotId)          → true when the part fits that slot
 *     onDrop(partId, slotId, fromSlot) → install (fromSlot is set when dragged out of a slot)
 *     onRemove(partId, fromSlot)       → dragged from a slot back to the parts drawer
 *     onStart(partId), onEnd()         → e.g. highlight the valid slots
 *   })
 *
 * Draggable elements:  data-drag-part="partId"  (+ data-from-slot="slotId" when installed)
 * Drop targets:        data-slot="slotId"; data-drop-remove on the drawer
 */
HW.enableDragDrop = function (root, handlers) {
  const START_DISTANCE = 6; // pixels to move before a press becomes a drag
  let press = null;         // { x, y, element, partId, fromSlot, pointerId }
  let ghost = null;
  let overSlot = null;

  root.addEventListener("pointerdown", (event) => {
    const element = event.target.closest("[data-drag-part]");
    if (!element || event.button !== 0) return;
    if (event.target.closest("button, a, summary")) return;
    if (event.pointerType === "touch" && !event.target.closest(".grip")) return;

    press = {
      x: event.clientX,
      y: event.clientY,
      element,
      partId: element.dataset.dragPart,
      fromSlot: element.dataset.fromSlot || null,
      pointerId: event.pointerId,
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("keydown", onKey);
  });

  function onMove(event) {
    if (!press || event.pointerId !== press.pointerId) return;
    if (!ghost) {
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) < START_DISTANCE) return;
      begin();
    }
    event.preventDefault();
    ghost.style.transform = `translate(${event.clientX + 12}px, ${event.clientY + 12}px)`;

    const under = document.elementFromPoint(event.clientX, event.clientY);
    const slot = under && under.closest("[data-slot]");
    const slotId = slot && handlers.canDrop(press.partId, slot.dataset.slot) ? slot.dataset.slot : null;
    setOver(slotId ? slot : null);
    document.body.classList.toggle("is-over-remove", !!(press.fromSlot && under && under.closest("[data-drop-remove]")));
  }

  function begin() {
    const rect = press.element.getBoundingClientRect();
    ghost = press.element.cloneNode(true);
    ghost.classList.add("drag-ghost");
    ghost.removeAttribute("id");
    ghost.style.width = `${Math.min(rect.width, 280)}px`;
    document.body.appendChild(ghost);
    document.body.classList.add("is-dragging");
    if (press.fromSlot) document.body.classList.add("is-dragging-installed");
    press.element.classList.add("is-drag-source");
    handlers.onStart && handlers.onStart(press.partId);
  }

  function onUp(event) {
    if (!press || event.pointerId !== press.pointerId) return;
    if (ghost) {
      const under = document.elementFromPoint(event.clientX, event.clientY);
      if (overSlot) {
        handlers.onDrop(press.partId, overSlot.dataset.slot, press.fromSlot);
      } else if (press.fromSlot && under && under.closest("[data-drop-remove]")) {
        handlers.onRemove(press.partId, press.fromSlot);
      }
      // a drag should not also count as a click on whatever is underneath
      window.addEventListener("click", swallowClick, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", swallowClick, { capture: true }), 0);
    }
    cancel();
  }

  function onKey(event) {
    if (event.key === "Escape") cancel();
  }

  function swallowClick(event) {
    event.stopPropagation();
    event.preventDefault();
  }

  function setOver(slot) {
    if (overSlot === slot) return;
    if (overSlot) overSlot.classList.remove("is-over");
    overSlot = slot;
    if (overSlot) overSlot.classList.add("is-over");
  }

  function cancel() {
    if (ghost) {
      ghost.remove();
      ghost = null;
      document.body.classList.remove("is-dragging", "is-dragging-installed", "is-over-remove");
      if (press) press.element.classList.remove("is-drag-source");
      handlers.onEnd && handlers.onEnd();
    }
    setOver(null);
    press = null;
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", cancel);
    window.removeEventListener("keydown", onKey);
  }
};
