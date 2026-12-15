"use strict";

window.portalAccounts = (() => {
  const storageKey = "dispersed-accounts-v1";
  const chartControls = [
    ["life-cycle", "mod-lca", "Life-cycle impact", "[data-result-chart='life-cycle']", true],
    ["hotspots", "mod-footprint", "Top 5 emissions sources", "[data-result-chart='hotspots']", true],
    ["initiatives", "mod-roadmap", "Initiatives by impact", "[data-result-chart='initiatives']", true],
    ["trend", "mod-footprint", "Annual and monthly emissions", ".combined-emissions-trend", false],
    ["scope", "mod-footprint", "Scope split donut", ".combined-emissions-scope", false],
    ["pathway", "mod-footprint", "Emissions pathway", "[data-layout-id='E8']", false],
    ["entities", "mod-footprint", "Emissions per entity", "[data-layout-id='E7']", false],
    ["bridge", "mod-roadmap", "Reduction bridge", ".roadmap-waterfall", false]
  ];
  const formats = window.portalHelpers.chartFormats;
  const demoCompanies = [
    { id: "demo", name: "Demo Manufacturing", modules: ["mod-footprint", "mod-roadmap"], charts: {} },
    { id: "northline", name: "Northline Components", modules: ["mod-lca"], charts: { "life-cycle": { visible: true, format: "donut" } } }
  ];
  let companies = demoCompanies;
  let account = "management";
  let selected = demoCompanies[0].id;
  let previewCompany = "";
  let modules;
  let message = "";
  let redraw;

  try {
    const saved = window.portalHelpers.read(storageKey);
    if (Array.isArray(saved?.companies)) {
      companies = saved.companies.filter(item => item.id !== "testing");
      selected = companies[0]?.id || "";
    }
    if (companies.some(company => company.id === saved?.selected)) selected = saved.selected;
    if (companies.some(company => company.id === saved?.previewCompany)) previewCompany = saved.previewCompany;
    if (companies.some(company => company.id === saved?.account)) {
      account = saved.account;
      selected = account;
    }
  } catch {}

  const { escapeHtml: escape } = window.portalHelpers;
  const option = window.portalHelpers.option.bind(window.portalHelpers);
  const company = () => companies.find(item => item.id === account);
  const isManagement = () => account === "management";
  const regularPages = new Set(["overview", "modules", "data", "inbox", "reports", "settings",
    "status", "boundaries", "benchmarking", "risk"]);
  const allowed = route => isManagement() || regularPages.has(route) || company()?.modules.includes(route);
  const projectCompany = () => isManagement()
    ? companies.find(item => item.id === previewCompany)
    : company();
  const projectEnabled = route => projectCompany()?.modules.includes(route) ?? isManagement();
  const projectCompanyName = () => projectCompany()?.name;
  const companyOptions = current => companies.map(item => option(item.id, item.name, current)).join("");
  const chartFormat = id => {
    const format = company()?.charts[id]?.format;
    return Object.hasOwn(formats, format) ? format : "bar";
  };

  function save(note) {
    message = window.portalHelpers.write(storageKey, { companies, account, selected, previewCompany })
      ? note : "Changes apply for this session. Browser storage is unavailable.";
  }

  function toolbar() {
    document.getElementById("portal-account").innerHTML =
      option("management", "Dispersed", account) + companyOptions(account);
    const companySelect = document.getElementById("portal-company");
    companySelect.innerHTML = option("", "All modules", previewCompany) + companyOptions(previewCompany);
    companySelect.closest("label").hidden = !isManagement();
    companySelect.disabled = !isManagement() || !companies.length;

  }

  function manage() {
    const target = companies.find(item => item.id === selected) || companies[0];
    return `${window.portalHelpers.pageHeading("Manage client access", "Choose which modules and charts the selected company can access.")}
      <section class="card company-access">
        <form id="add-portal-company"><label>Company name <input name="companyName" maxlength="80" required></label>
          <button class="btn s g" type="submit">Add company</button></form>
        ${!target ? `<p>No companies yet. Add your first client above.</p><p role="status">${escape(message)}</p></section>` : `
        <h2>Company settings</h2><label for="client-settings-company">Select company</label><select id="client-settings-company">${companyOptions(target.id)}</select>
        <form id="company-access-form">
          <fieldset><legend>Enabled modules</legend>
            ${modules.map(([id, label]) => `<label><input type="checkbox" name="module" value="${id}"${target.modules.includes(id) ? " checked" : ""}> ${label}</label>`).join("")}
          </fieldset>
          <fieldset><legend>Charts</legend>
            <p class="muted">These settings take effect when the chart’s module is unlocked.</p>
            ${chartControls.map(([id, route, label, , canChangeFormat]) => {
              const config = target.charts[id];
              return `<div class="company-chart-control"><label><input type="checkbox" name="chart-${id}"${config?.visible !== false ? " checked" : ""}> ${label} <span class="muted">· ${modules.find(([module]) => module === route)?.[1]}</span></label>
                ${canChangeFormat ? `<label>Display <select name="format-${id}">${Object.entries(formats).map(([value, name]) => option(value, name, config?.format || "bar")).join("")}</select></label>` : ""}</div>`;
            }).join("")}
          </fieldset>
          <button class="btn s" type="submit">Save client access</button>
          <button class="btn g s" type="button" id="preview-company">View company projects</button>
          <button class="btn g s" type="button" id="remove-company">Remove company</button>
          <p role="status">${escape(message)}</p>
          <div class="company-unsaved" hidden>
            <strong role="status">Unsaved changes</strong>
            <button class="btn s" type="submit">Save client access</button>
          </div>
        </form>
      </section>`}`;
  }

  function companyProjects() {
    const target = company();
    return `${window.portalHelpers.pageHeading(escape(target.name), "Available modules · Sample portal")}
      <div class="grid">${modules.map(([id, name]) =>
        `<section class="card c6"><h2>${name}</h2>${allowed(id) ? `<a class="btn g s" href="#${id}">Open module</a>` : `<span class="pill">Locked · Not included in your service</span>`}</section>`).join("")
        || '<p class="c12">No modules are unlocked for this company yet.</p>'}</div>`;
  }

  function applyCompanyView(app, route) {
    if (isManagement()) return;
    for (const [id, module, , selector] of chartControls) {
      if (route !== module || company().charts[id]?.visible !== false) continue;
      const chart = app.querySelector(selector);
      if (!chart) continue;
      const section = ["trend", "scope"].includes(id) ? chart : chart.closest(".card") || chart;
      (section.closest(".module-card-slot") || section).hidden = true;
    }
    const combined = app.querySelector(".combined-emissions");
    if (combined && [...combined.children].every(child => child.hidden)) {
      (combined.closest(".module-card-slot") || combined.closest(".card")).hidden = true;
    }
    for (const link of app.querySelectorAll('a[href^="#"]')) {
      if (!allowed(link.hash.slice(1))) link.hidden = true;
    }
    // Company pages use the display formats chosen in Management.
    for (const control of app.querySelectorAll("select[data-chart-format]")) control.closest("label").hidden = true;
  }

  function switchAccount(id, route = location.hash.slice(1) || "overview") {
    if (id !== "management" && !companies.some(item => item.id === id)) return;
    account = id;
    if (isManagement()) previewCompany = "";
    else selected = id;
    save("");
    const module = window.moduleLayout?.editingRoute(route);
    const destination = allowed(route) ? route : module && allowed(module) ? module : "overview";
    const next = "#" + destination;
    if (location.hash === next) redraw();
    else location.hash = next;
  }

  function init(availableModules, render) {
    modules = availableModules.filter(([id]) => id.startsWith("mod-"));
    redraw = render;
    document.addEventListener("change", event => {
      const form = event.target.form;
      if (form?.id === "company-access-form") {
        const changed = [...form.querySelectorAll('input[type="checkbox"], select')].some(control =>
          control.type === "checkbox"
            ? control.checked !== control.defaultChecked
            : control.selectedIndex !== Math.max(0, [...control.options].findIndex(option => option.defaultSelected))
        );
        form.querySelector(".company-unsaved").hidden = !changed;
        return;
      }

      if (event.target.id === "portal-account") {
        switchAccount(event.target.value);
        return;
      }
      const selector = event.target.id;
      if (!isManagement() || !["portal-company", "client-settings-company"].includes(selector)) return;
      const id = event.target.value;
      if (id || selector === "client-settings-company") {
        if (!companies.some(item => item.id === id)) return;
        selected = id;
      }
      if (selector === "portal-company") previewCompany = id;
      save("");
      redraw();
      document.getElementById(selector)?.focus({ preventScroll: true });
    });
    document.addEventListener("click", event => {
      if (isManagement() && event.target.closest("#preview-company")) switchAccount(selected, "modules");
      if (isManagement() && event.target.closest("#remove-company")) {
        const target = companies.find(item => item.id === selected);
        if (!target || !window.confirm(`Remove ${target.name} and its access settings?`)) return;
        companies = companies.filter(item => item.id !== selected);
        if (previewCompany === selected) previewCompany = "";
        selected = companies[0]?.id || "";
        save("Company removed.");
        redraw();
      }
    });
    document.addEventListener("submit", event => {
      const form = event.target;
      if (!isManagement()) return;
      if (form.id === "add-portal-company") {
        event.preventDefault();
        const name = form.elements.companyName.value.trim();
        if (!name) return;
        if (companies.some(item => item.name.toLowerCase() === name.toLowerCase())) {
          message = "A company with that name already exists.";
        } else {
          selected = "company-" + crypto.randomUUID();
          companies.push({ id: selected, name, modules: [], charts: {} });
          save("Company added. Choose its modules and charts.");
        }
        redraw();
      }
      if (form.id !== "company-access-form") return;
      event.preventDefault();
      const target = companies.find(item => item.id === selected);
      const values = new FormData(form);
      target.modules = values.getAll("module").filter(id => modules.some(([module]) => module === id));
      target.charts = Object.fromEntries(chartControls.map(([id]) => {
        const format = values.get("format-" + id);
        return [id, { visible: values.has("chart-" + id), format: Object.hasOwn(formats, format) ? format : "bar" }];
      }));
      save("Company access saved.");
      redraw();
      document.querySelector("#company-access-form [type=submit]")?.focus({ preventScroll: true });
    });
  }

  function companyContent(markup) {
    const name = escape(company().name);
    return markup.replaceAll("Demo Manufacturing B.V.", name).replaceAll("Demo Manufacturing", name);
  }

  return { companyContent, init, toolbar, manage, companyProjects, applyCompanyView, isManagement, allowed, projectEnabled, projectCompanyName, chartFormat };
})();
