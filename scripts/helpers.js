"use strict";

// Shared helpers for browser storage and repeated HTML.
window.portalHelpers = {
  chartFormats: { bar: "Bar chart", pie: "Pie chart", donut: "Donut chart", table: "Table" },

  readText(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  },

  read(key) {
    try { return JSON.parse(this.readText(key)); } catch { return null; }
  },

  writeText(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch { return false; }
  },

  write(key, value) {
    try { return this.writeText(key, JSON.stringify(value)); } catch { return false; }
  },

  remove(key) {
    try { localStorage.removeItem(key); return true; } catch { return false; }
  },

  escapeHtml(value) {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(value).replace(/[&<>"']/g, character => entities[character]);
  },

  clone(value) {
    return JSON.parse(JSON.stringify(value));
  },

  option(value, label, current) {
    return `<option value="${this.escapeHtml(value)}"${value === current ? " selected" : ""}>${this.escapeHtml(label)}</option>`;
  },

  pageHeading(title, subtitle, actions = "") {
    return `<div class="top"><div><h1>${title}</h1><p class="sub">${subtitle}</p></div>${actions || ""}</div>`;
  }
};
