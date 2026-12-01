"use strict";

// Edit the valve details and stage values here. The charts calculate the total.
window.lcaData = {
  product: "Hydraulic valve H7",
  functionalUnit: "1 valve",
  unit: "kgCO₂e",
  unitBasis: "per valve",
  stageNotes: "Supplier data for the raw materials stage is still estimated.",
  stages: [
    {
      name: "Raw materials",
      shortName: "Materials",
      value: 6.6,
      note: "Supplier data for material extraction and production is estimated."
    },
    {
      name: "Manufacturing",
      shortName: "Production",
      value: 2.6,
      note: "Emissions from manufacturing the valve."
    },
    {
      name: "Transport",
      value: 1.4,
      note: "Emissions from moving materials and products."
    },
    {
      name: "Use",
      value: 1.1,
      note: "Emissions during the valve’s operating life."
    },
    {
      name: "End of life",
      value: 0.9,
      note: "Emissions from treatment and disposal after use."
    }
  ]
};
