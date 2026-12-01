"use strict";

// Illustrative emissions, allocations, targets and reduction initiatives.
window.emissionsData = {
  categories: [
    {
      name: "Electricity",
      scope: "Scope 2",
      colour: "var(--s2)",
      emissions: 255,
      quality: "Measured",
      note: "Electricity bought from the grid. Your biggest single source.",
    },
    {
      name: "Purchased goods",
      scope: "Scope 3",
      colour: "var(--s3)",
      emissions: 190,
      quality: "Estimated",
      note: "Emissions from suppliers who make what you buy.",
    },
    {
      name: "Business travel",
      scope: "Scope 3",
      colour: "var(--travel)",
      emissions: 140,
      quality: "Estimated",
      note: "Flights, trains and hotel stays for work.",
    },
    {
      name: "Heating",
      scope: "Scope 1",
      colour: "var(--s1)",
      emissions: 120,
      quality: "Measured",
      note: "Fuel burned to heat your buildings. Peaks in winter.",
    },
    {
      name: "Company cars",
      scope: "Scope 1",
      colour: "var(--fleet)",
      emissions: 70,
      quality: "Measured",
      note: "Fuel used by vehicles the company owns.",
    },
    {
      name: "Waste",
      scope: "Scope 3",
      colour: "var(--waste)",
      emissions: 70,
      quality: "Estimated",
      note: "Waste collected and processed.",
    },
  ],
  monthlyTotals: [78, 72, 74, 70, 66, 64, 60, 62, 68, 72, 76, 83],
  monthLabels: "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" "),
  seasonalWeights: {
    Electricity: [1.1, 1, 1, 0.95, 0.95, 0.95, 0.9, 0.9, 0.95, 1, 1.05, 1.1],
    "Purchased goods": [1, 1, 1, 1, 1, 1, 0.9, 0.9, 1.1, 1.1, 1.1, 1.1],
    "Business travel": [
      0.6, 0.9, 1.2, 1.1, 1, 0.8, 0.5, 0.4, 1.3, 1.4, 1.1, 0.7,
    ],
    Heating: [1.8, 1.7, 1.3, 0.8, 0.4, 0.2, 0.1, 0.1, 0.3, 0.8, 1.4, 1.7],
    "Company cars": [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    Waste: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  },
  actualEmissions: {
    2023: 1300,
    2024: 1050,
    2025: 845,
  },
  projectedEmissions: {
    2026: 700,
    2027: 560,
  },
  targetEmissions: {
    2023: 1300,
    2024: 1070,
    2025: 840,
    2026: 610,
    2027: 380,
  },
  inventoryEntities: {
    Headquarters: {
      amounts: [90, 20, 40, 75, 15, 10],
      revenue: 8,
    },
    Production: {
      amounts: [150, 150, 20, 40, 30, 50],
      revenue: 12,
    },
    Distribution: {
      amounts: [15, 20, 80, 5, 25, 10],
      revenue: 5,
    },
  },
  roadmapMeasures: [
    {
      name: "Renewable electricity contract",
      short: ["Renewable", "electricity"],
      impact: 210,
      owner: "Raees",
      status: "Planned",
      estimated: false,
    },
    {
      name: "Supplier engagement on purchased goods",
      short: ["Supplier", "engagement"],
      impact: 80,
      owner: "Jamie",
      status: "Planned",
      estimated: true,
    },
    {
      name: "Heat pump replacing gas heating",
      short: ["Heat", "pump"],
      impact: 70,
      owner: "Maria",
      status: "Idea",
      estimated: false,
    },
    {
      name: "Fleet electrification",
      short: ["Fleet", "electrification"],
      impact: 60,
      owner: "Raees",
      status: "Idea",
      estimated: false,
    },
  ],
};
