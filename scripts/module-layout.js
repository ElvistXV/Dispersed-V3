"use strict";

window.moduleLayout = (() => {
  const supported = new Set(["mod-lca", "mod-footprint", "mod-roadmap", "mod-cockpit"]);
  const prefix = "customize-";
  const cached = new Map();

  function editingRoute(route) {
    if (!route.startsWith(prefix)) return null;
    const module = route.slice(prefix.length);
    return supported.has(module) ? module : null;
  }

  function layoutKey(route) {
    // Start with the combined trend and scope card after upgrading.
    return route === "mod-footprint"
      ? "dispersed-module-layout-mod-footprint-v3"
      : "dispersed-module-layout-" + route;
  }

  const clamp = (value, min, max) => Math.min(max, Math.max(min, Math.round(value)));
  const widthLimit = value => clamp(value, 25, 100);
  const heightLimit = value => clamp(value, 240, 1200);

  function setSize(slot, width, height) {
    slot.style.setProperty("--module-width", widthLimit(width) + "%");
    if (Number.isFinite(height)) {
      slot.style.setProperty("--module-height", heightLimit(height) + "px");
      slot.dataset.sizedHeight = "";
    }
  }

  function preferences(route) {
    if (cached.has(route)) return cached.get(route);
    const existing = window.portalHelpers.read(layoutKey(route));
    const layout = Array.isArray(existing) ? existing.filter(item => typeof item?.id === "string") : [];
    cached.set(route, layout);
    return layout;
  }

  function save(route, grid, status) {
    const layout = [...grid.children].map(slot => ({
      id: slot.dataset.moduleCard,
      width: parseFloat(slot.style.getPropertyValue("--module-width")),
      height: parseFloat(slot.style.getPropertyValue("--module-height")) || undefined
    }));
    cached.set(route, layout);
    status.textContent = window.portalHelpers.write(layoutKey(route), layout)
      ? "Layout saved." : "Layout updated for this session. Browser storage is unavailable.";
  }

  function mount(app, route, editing, redraw, showControls = true) {
    if (!supported.has(route)) return;
    const switcher = app.querySelector(".module-switcher");
    const link = document.createElement("a");
    link.className = editing ? "btn s" : "btn module-customize-link";
    link.href = "#" + (editing ? route : prefix + route);
    link.textContent = editing ? "Back to module" : "Customize module";
    const headingRow = app.querySelector(".top");
    if (editing) switcher?.append(link);
    else if (showControls) (headingRow || switcher)?.append(link);

    const layout = preferences(route);
    if (!editing && !layout.length) return;
    const cards = [...app.querySelectorAll(":scope > .card, :scope > .grid > .card, :scope > .roadmap-waterfall > .card")];
    if (!cards.length) return;
    const grid = document.createElement("div");
    grid.className = "module-card-grid";
    if (editing) grid.dataset.layoutEditing = "";
    const heading = app.querySelector("h1");
    if (editing && heading) {
      heading.textContent = "Customize " + heading.textContent;
      const instructions = document.createElement("p");
      instructions.className = "module-layout-help";
      instructions.textContent = "Drag Move to rearrange cards. Drag the right edge for width, the bottom edge for height, or the corner for both. You can also focus a handle and use the arrow keys. Changes save when you release.";
      heading.closest(".top").after(instructions);
    }

    const byId = new Map();
    cards.forEach((card, index) => {
      const id = card.dataset.layoutId || card.id || "card-" + index;
      const slot = document.createElement("div");
      slot.className = "module-card-slot";
      slot.dataset.moduleCard = id;
      const span = [4, 6, 8, 12].find(value => card.classList.contains("c" + value)) || 12;
      const saved = layout.find(item => item.id === id);
      setSize(slot, Number.isFinite(saved?.width) ? saved.width : nominalWidth(span), saved?.height);
      byId.set(id, slot);
      if (editing) addHandles(slot, card.querySelector("h2, h3")?.textContent || "card");
    });

    // Insert after controls and filters, then move the actual cards into one shared layout.
    const first = cards[0];
    const firstRow = first.parentElement === app ? first : first.parentElement;
    firstRow.before(grid);
    const parents = new Set();
    cards.forEach((card, index) => {
      parents.add(card.parentElement);
      const id = card.dataset.layoutId || card.id || "card-" + index;
      byId.get(id).append(card);
    });
    for (const parent of parents) {
      if (parent !== app && !parent.children.length) parent.remove();
    }
    for (const item of layout) {
      if (byId.has(item?.id)) {
        grid.append(byId.get(item.id));
        byId.delete(item.id);
      }
    }
    for (const slot of byId.values()) grid.append(slot);
    if (!editing) return;

    const status = document.createElement("p");
    status.className = "muted module-layout-status";
    status.setAttribute("role", "status");
    grid.before(status);
    bindHandles(grid, route, status);

    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn g s module-reset-layout";
    reset.textContent = "Reset layout";
    reset.title = "Restore the original card sizes and order for this module";
    reset.addEventListener("click", () => {
      cached.set(route, []);
      const persisted = window.portalHelpers.remove(layoutKey(route));
      redraw();
      app.querySelector(".module-layout-status").textContent = persisted
        ? "Default layout restored."
        : "Default layout restored for this session.";
      app.querySelector(".module-reset-layout").focus({ preventScroll: true });
    });
    switcher?.append(reset);
  }

  const nominalWidth = span => Math.round(span / 12 * 100);
  function addHandles(slot, title) {
    const handles = [
      ["move", "Move", "Move"], ["right", "Resize width", "↔"],
      ["bottom", "Resize height", "↕"], ["corner", "Resize width and height", "⤡"]
    ];
    for (const [action, label, text] of handles) {
      const handle = document.createElement("button");
      handle.type = "button";
      handle.className = "module-layout-handle module-handle-" + action;
      handle.dataset.moduleHandle = action;
      handle.textContent = text;
      handle.setAttribute("aria-label", label + " · " + title);
      handle.title = label;
      slot.append(handle);
    }
  }

  function bindHandles(grid, route, status) {
    let drag;
    const animations = new Map();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function animateMovement(update, excluded) {
      if (reducedMotion || !grid.animate) {
        update();
        return;
      }
      const slots = [...grid.children].filter(slot => slot !== excluded);
      const start = slots.map(slot => slot.getBoundingClientRect());
      for (const slot of slots) {
        animations.get(slot)?.cancel();
        animations.delete(slot);
      }
      update();
      const end = slots.map(slot => slot.getBoundingClientRect());
      slots.forEach((slot, index) => {
        const x = start[index].left - end[index].left;
        const y = start[index].top - end[index].top;
        if (Math.abs(x) + Math.abs(y) < 1) return;
        const animation = slot.animate(
          [{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }],
          { duration: 180, easing: "cubic-bezier(.2,.75,.35,1)" }
        );
        animations.set(slot, animation);
        animation.onfinish = () => animations.delete(slot);
      });
    }

    grid.addEventListener("pointerdown", event => {
      const handle = event.target.closest("[data-module-handle]");
      if (!handle || event.button !== 0 || drag) return;
      const slot = handle.closest(".module-card-slot");
      const gridWidth = grid.getBoundingClientRect().width;
      if (!gridWidth) return;
      animations.get(slot)?.cancel();
      animations.delete(slot);
      const bounds = slot.getBoundingClientRect();
      drag = {
        slot, action: handle.dataset.moduleHandle, pointerId: event.pointerId,
        x: event.clientX, width: (bounds.width / gridWidth) * 100,
        y: event.clientY, height: slot.querySelector(".card").getBoundingClientRect().height,
        gridWidth, lastTarget: null, grabX: event.clientX - bounds.left, grabY: event.clientY - bounds.top
      };
      handle.focus({ preventScroll: true });
      grid.setPointerCapture(event.pointerId);
      if (drag.action === "move") slot.classList.add("module-card-moving");
      slot.classList.add("module-card-dragging");
      event.preventDefault();
    });

    grid.addEventListener("pointermove", event => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const { slot, action } = drag;
      if (action !== "move") {
        const width = action === "bottom" ? parseFloat(slot.style.getPropertyValue("--module-width"))
          : drag.width + (event.clientX - drag.x) / drag.gridWidth * 100;
        const height = action === "right" ? undefined : drag.height + event.clientY - drag.y;
        setSize(slot, width, height);
        return;
      }
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest(".module-card-slot");
      if (target?.parentElement === grid && target !== slot && target !== drag.lastTarget) {
        animateMovement(() => {
          const followsSlot = Boolean(slot.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING);
          if (followsSlot) target.after(slot);
          else target.before(slot);
        }, slot);
        drag.lastTarget = target;
      }
      if (!reducedMotion) {
        slot.style.translate = "none";
        const bounds = slot.getBoundingClientRect();
        slot.style.translate = `${event.clientX - drag.grabX - bounds.left}px ${event.clientY - drag.grabY - bounds.top}px`;
      }
    });

    function finish(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const { slot, action } = drag;
      const previous = slot.getBoundingClientRect();
      slot.style.removeProperty("translate");
      slot.classList.remove("module-card-dragging", "module-card-moving");
      if (action === "move" && !reducedMotion && slot.animate) {
        const next = slot.getBoundingClientRect();
        slot.animate([{ transform: `translate(${previous.left - next.left}px, ${previous.top - next.top}px)` },
          { transform: "none" }], { duration: 160, easing: "ease-out" });
      }
      drag = undefined;
      save(route, grid, status);
    }
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) grid.addEventListener(event, finish);

    grid.addEventListener("keydown", event => {
      const handle = event.target.closest("[data-module-handle]");
      const direction = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
      if (!handle || !direction) return;
      const action = handle.dataset.moduleHandle;
      const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
      if ((action === "right" && !horizontal) || (action === "bottom" && horizontal)) return;
      event.preventDefault();
      const slot = handle.closest(".module-card-slot");
      if (handle.dataset.moduleHandle === "move") {
        const neighbour = direction < 0 ? slot.previousElementSibling : slot.nextElementSibling;
        if (!neighbour) return;
        animateMovement(() => {
          if (direction < 0) neighbour.before(slot);
          else neighbour.after(slot);
        });
        handle.focus({ preventScroll: true });
      } else {
        const width = parseFloat(slot.style.getPropertyValue("--module-width"));
        const height = slot.querySelector(".card").getBoundingClientRect().height;
        setSize(slot, width + (horizontal ? direction * 5 : 0), horizontal ? undefined : height + direction * 32);
      }
      save(route, grid, status);
    });
  }

  return { editingRoute, mount };
})();
