"use strict";

// Fixed dashboard layouts. No saved client layouts or editing controls are loaded.
window.dashboardLayouts = (() => {
  const defaultLayouts = {
    "mod-footprint": [
      ["E1", 4], ["E5", 4], ["E6", 4], ["E8", 12],
      ["E3", 12], ["E4", 6], ["E7", 6]
    ],
    "mod-cockpit": [
      ["D6", 6], ["D1", 6], ["D3", 8], ["D4", 4], ["D2", 6], ["D5", 6]
    ]
  };
  const catalogue = new Map();
  function tile(id, title, markup, span) {
    catalogue.set(id, { markup });
    return markup;
  }
  function render(route, markup) {
    const layout = defaultLayouts[route];
    if (!layout) return markup;
    const gridMarker = '<div class="grid dashboard-layout-grid">';
    const endMarker = '<!--dashboard-tiles-end-->';
    const start = markup.indexOf(gridMarker);
    const end = markup.indexOf(endMarker, start);
    if (start < 0 || end < 0) return markup;
    const tiles = layout.map(([id, width]) => {
      const item = catalogue.get(id);
      return item ? item.markup.replace(/class="card dashboard-tile c\d+"/,
        `class="card dashboard-tile c${width}" data-layout-id="${id}"`) : '';
    }).join('');
    const grid = route === 'mod-footprint'
      ? '<div class="grid dashboard-layout-grid footprint-dashboard-grid">' : gridMarker;
    return markup.slice(0, start) + grid + tiles + '</div>' + markup.slice(end + endMarker.length);
  }
  return { tile, render };
})();
