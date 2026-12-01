"use strict";

// Shared result charts, accessibility patterns, and display preferences.
window.createPortalCharts = ({ number, renderTable, onFormatChange }) => {
  function chartPatterns(prefix, colors) {
    const marks = [
      '<path d="M-2 2L2-2M0 8L8 0M6 10L10 6"/>',
      '<circle cx="4" cy="4" r="1.3" fill="white" stroke="none"/>',
      '<path d="M4 0V8M0 4H8"/>',
      '<path d="M0 4H8"/>',
      '<path d="M-2 6L2 10M0 0L8 8M6-2L10 2"/>',
      '<path d="M0 0L8 8M0 8L8 0"/>'
    ];
    return `<defs>${colors.map((color, index) => `<pattern id="cb-${prefix}-${index}" patternUnits="userSpaceOnUse" width="8" height="8"><rect width="8" height="8" fill="${color}"/><g stroke="white" stroke-width="1.4" opacity="0.75">${marks[index]}</g></pattern>`).join("")}</defs>`;
  }
  const chartFormatNames = window.portalHelpers.chartFormats;
  const chartPreferences = new Map();
  const chartColours = ["--s1", "--s2", "--s3", "--travel", "--fleet", "--waste"];

  function preferredChartFormat(id, fallback = "bar") {
    if (!window.portalAccounts.isManagement()) return window.portalAccounts.chartFormat(id);
    let format = chartPreferences.get(id);
    if (!format) {
      format = window.portalHelpers.readText("dispersed-chart-format-" + id);
    }
    return Object.hasOwn(chartFormatNames, format) ? format : fallback;
  }

  function chartOptions(current) {
    return Object.entries(chartFormatNames).map(([value, label]) =>
      `${window.portalHelpers.option(value, label, current)}`
    ).join("");
  }

  function saveChartFormat(id, format) {
    chartPreferences.set(id, format);
    window.portalHelpers.writeText("dispersed-chart-format-" + id, format);
  }

  function circularResultChart(id, rows, colours, percentOf, format, unit) {
    const radius = 56;
    const center = 60;
    const point = fraction => {
      const angle = fraction * 2 * Math.PI - Math.PI / 2;
      return [center + radius * Math.cos(angle), center + radius * Math.sin(angle)].join(" ");
    };
    let start = 0;
    const slices = rows.map(([, value], index) => {
      const fraction = percentOf(value) / 100;
      if (fraction <= 0) return "";
      const end = Math.min(1, start + fraction);
      const paint = `class="result-chart-fill" fill="${colours[index]}" style="--result-pattern:url(#cb-${id}-${index})" data-chart-item="${index}"`;
      const slice = fraction === 1
        ? `<circle cx="60" cy="60" r="56" ${paint}/>`
        : `<path d="M 60 60 L ${point(start)} A 56 56 0 ${fraction > 0.5 ? 1 : 0} 1 ${point(end)} Z" ${paint}/>`;
      start = end;
      return slice;
    }).join("");
    const legend = rows.map(([label, value], index) =>
      `<li><button type="button" data-chart-item="${index}" aria-pressed="false"><svg viewBox="0 0 20 20" aria-hidden="true"><rect class="result-chart-fill" width="20" height="20" rx="2"
        fill="${colours[index]}" style="--result-pattern:url(#cb-${id}-${index})"/></svg>
        <span>${label}</span><strong>${number(value, 1)} ${unit} · ${number(percentOf(value), 1)}%</strong></button></li>`
    ).join("");
    return `<div class="result-chart-graphic"><svg class="result-wheel" viewBox="0 0 120 120" aria-hidden="true">
      ${chartPatterns(id, colours)}${slices}
      ${format === "donut" ? '<circle cx="60" cy="60" r="33" fill="var(--card)"/>' : ""}</svg>
      <ul class="result-chart-legend">${legend}</ul></div>`;
  }

  function resultChart(id, rows, unit, defaultFormat = "bar", detailsTable = "") {
    const format = preferredChartFormat(id, defaultFormat);
    const total = rows.reduce((sum, [, value]) => sum + value, 0);
    const share = value => total ? value / total * 100 : 0;
    const colours = rows.map(([, , colour], index) => colour || `var(${chartColours[index % chartColours.length]})`);
    const table = detailsTable || renderTable(
      ["Category", unit, "Share of total"],
      rows.map(([label, value]) => [label, number(value, 1), number(share(value), 1) + "%"]),
      [1, 2]
    );
    let visual;
    if (!total) {
      visual = '<p class="muted">No positive results for this selection.</p>' + table;
    } else if (format === "table") {
      visual = table;
    } else if (format === "bar") {
      visual = '<div class="stack">' + rows.map(([label, value], index) =>
        `<button type="button" class="result-bar-button" data-chart-item="${index}" aria-pressed="false">
          <span>${label}</span><span class="trk" aria-hidden="true"><b style="width:${share(value)}%;background:${colours[index]}"></b></span>
          <strong>${number(value, 1)} ${unit} · ${number(share(value), 1)}%</strong></button>`
      ).join("") + "</div>";
    } else {
      visual = circularResultChart(id, rows, colours, share, format, unit);
    }
    const interactive = total > 0 && format !== "table";
    const details = rows.map(([label, value, , context], index) => `<template data-result-detail="${index}">
      <h4>${label}</h4><p>${number(value, 1)} ${unit} · ${number(share(value), 1)}% of the values shown.</p>
      ${context ? `<p>${context}</p>` : ""}</template>`).join("");
    return `<div class="result-chart" data-result-chart="${id}">
      <label>Display <select data-chart-format="${id}">${chartOptions(format)}</select></label>
      <div data-chart-rendered="${format}">${visual}</div>
      ${interactive ? `<p class="muted">${format === "bar" ? "Select a bar for details." : "Select a slice or legend entry for details."}</p>
        <div class="result-chart-detail" role="status" hidden></div>${details}` : ""}
      ${detailsTable && interactive ? detailsTable : ""}</div>`;
  }

  document.addEventListener("click", event => {
    const item = event.target.closest("[data-chart-item]");
    if (!item) return;
    const chart = item.closest(".result-chart");
    const index = item.dataset.chartItem;
    const detail = chart.querySelector(`[data-result-detail="${index}"]`);
    if (!detail) return;
    const output = chart.querySelector(".result-chart-detail");
    output.hidden = false;
    output.replaceChildren(detail.content.cloneNode(true));
    for (const button of chart.querySelectorAll("button[data-chart-item]")) {
      button.setAttribute("aria-pressed", String(button.dataset.chartItem === index));
    }
    for (const segment of chart.querySelectorAll(".result-wheel [data-chart-item]")) {
      segment.classList.toggle("result-selected", segment.dataset.chartItem === index);
    }
  });

  document.addEventListener("change", event => {
    const selector = event.target.closest("select[data-chart-format]");
    if (!selector || !Object.hasOwn(chartFormatNames, selector.value)) return;
    const id = selector.dataset.chartFormat;
    saveChartFormat(id, selector.value);
    onFormatChange();
    document.querySelector(`[data-chart-format="${id}"]`)?.focus({ preventScroll: true });
  });

  return { chartPatterns, resultChart };
};
