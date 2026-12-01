"use strict";

window.portalAccessibility = (() => {
  const root = document.documentElement;
  const escape = window.portalHelpers.escapeHtml;
  const accessibilityStorageKey = "dispersed-accessibility-v1";
  const visionModes = {
    standard: "Charcoal and rust (default)",
    universal: "Color-independent — patterns and labels",
    protan: "Protanopia / protanomaly — red–green support",
    deutan: "Deuteranopia / deuteranomaly — red–green support",
    tritan: "Tritanopia / tritanomaly — blue–yellow support",
    monochrome: "Monochrome — little or no color vision"
  };
  let visionMode = "standard";
  let visionMessage = "Changes apply immediately and are saved on this device.";

  try {
    const saved = window.portalHelpers.read(accessibilityStorageKey);
    if (Object.hasOwn(visionModes, saved?.vision)) visionMode = saved.vision;
    else if (window.portalHelpers.readText("dispersed-colorblind-mode-v1") === "true") visionMode = "universal";
  } catch {}

  function applyVisionMode() {
    root.dataset.vision = visionMode;
    if (visionMode === "standard") delete root.dataset.accessible;
    else root.dataset.accessible = "true";
  }

  function accessibilitySettings() {
    const options = Object.entries(visionModes)
      .map(([value, label]) => `<option value="${value}"${value === visionMode ? " selected" : ""}>${label}</option>`)
      .join("");
    return `<section class="card accessibility-settings" aria-labeledby="accessibility-heading">
      <h2 id="accessibility-heading">Accessibility</h2>
      <label for="vision-mode">Color vision support</label>
      <select id="vision-mode" aria-describedby="vision-help">${options}</select>
      <p id="vision-help" class="muted">Choose the display that works best for you. Every accessibility mode uses chart patterns, labeled legends and values you can read in tables. </p>
      <p id="vision-status" class="muted" role="status">${escape(visionMessage)}</p>
    </section>`;
  }

  document.addEventListener("change", (event) => {
    if (event.target.id !== "vision-mode" || !Object.hasOwn(visionModes, event.target.value)) return;
    visionMode = event.target.value;
    applyVisionMode();
    const saved = window.portalHelpers.write(accessibilityStorageKey, { version: 1, vision: visionMode });
    visionMessage = saved ? `${visionModes[visionMode]} applied and saved on this device.`
      : `${visionModes[visionMode]} applied for this session.`;
    const status = document.getElementById("vision-status");
    if (status) status.textContent = visionMessage;
  });

  applyVisionMode();

  return { settings: accessibilitySettings };
})();
