// ---------------------------------------------------------------------------
// natcalc — Unit Definitions (canonical base-unit conversion system)
// ---------------------------------------------------------------------------

export interface UnitDef {
  category: string;
  toBase: number | ((v: number) => number);
  fromBase: number | ((v: number) => number);
  label: string;
}

// ── Aliases map every recognized spelling to a canonical key ────────────────

export const aliases: Record<string, string> = {
  // Length
  miles: "mile",
  mi: "mile",
  kilometers: "kilometer",
  km: "kilometer",
  kms: "kilometer",
  meters: "meter",
  m: "meter",
  centimeters: "centimeter",
  cm: "centimeter",
  cms: "centimeter",
  millimeters: "millimeter",
  mm: "millimeter",
  feet: "foot",
  ft: "foot",
  inches: "inch",
  yards: "yard",
  yd: "yard",
  yds: "yard",

  // Weight
  pounds: "pound",
  lbs: "pound",
  lb: "pound",
  kilograms: "kilogram",
  kg: "kilogram",
  kgs: "kilogram",
  ounces: "ounce",
  oz: "ounce",
  grams: "gram",
  g: "gram",
  milligrams: "milligram",
  mg: "milligram",
  tons: "ton",
  tonnes: "tonne",

  // Volume
  gallons: "gallon",
  gal: "gallon",
  liters: "liter",
  l: "liter",
  litres: "liter",
  litre: "liter",
  milliliters: "milliliter",
  ml: "milliliter",
  cups: "cup",
  pints: "pint",
  pt: "pint",
  quarts: "quart",
  qt: "quart",
  tablespoons: "tablespoon",
  tbsp: "tablespoon",
  teaspoons: "teaspoon",
  tsp: "teaspoon",
  "fl oz": "floz",
  "fluid ounces": "floz",
  "fluid ounce": "floz",

  // Temperature
  fahrenheit: "fahrenheit",
  f: "fahrenheit",
  celsius: "celsius",
  c: "celsius",
  kelvin: "kelvin",
  k: "kelvin",

  // Time
  seconds: "second",
  sec: "second",
  secs: "second",
  s: "second",
  minutes: "minute",
  min: "minute",
  mins: "minute",
  hours: "hour",
  hr: "hour",
  hrs: "hour",
  days: "day",
  weeks: "week",
  wk: "week",
  wks: "week",
  months: "month",
  mo: "month",
  years: "year",
  yr: "year",
  yrs: "year",

  // Data
  bytes: "byte",
  kilobytes: "kilobyte",
  kb: "kilobyte",
  megabytes: "megabyte",
  mb: "megabyte",
  gigabytes: "gigabyte",
  gb: "gigabyte",
  terabytes: "terabyte",
  tb: "terabyte",
};

// ── Unit definitions: everything converts through a base unit per category ──

export const units: Record<string, UnitDef> = {
  // ── Length (base: meter) ──
  meter: { category: "length", toBase: 1, fromBase: 1, label: "m" },
  kilometer: { category: "length", toBase: 1000, fromBase: 0.001, label: "km" },
  mile: {
    category: "length",
    toBase: 1609.34,
    fromBase: 1 / 1609.34,
    label: "mi",
  },
  foot: {
    category: "length",
    toBase: 0.3048,
    fromBase: 1 / 0.3048,
    label: "ft",
  },
  inch: {
    category: "length",
    toBase: 0.0254,
    fromBase: 1 / 0.0254,
    label: "in",
  },
  yard: {
    category: "length",
    toBase: 0.9144,
    fromBase: 1 / 0.9144,
    label: "yd",
  },
  centimeter: { category: "length", toBase: 0.01, fromBase: 100, label: "cm" },
  millimeter: {
    category: "length",
    toBase: 0.001,
    fromBase: 1000,
    label: "mm",
  },

  // ── Weight (base: gram) ──
  gram: { category: "weight", toBase: 1, fromBase: 1, label: "g" },
  kilogram: { category: "weight", toBase: 1000, fromBase: 0.001, label: "kg" },
  pound: {
    category: "weight",
    toBase: 453.592,
    fromBase: 1 / 453.592,
    label: "lbs",
  },
  ounce: {
    category: "weight",
    toBase: 28.3495,
    fromBase: 1 / 28.3495,
    label: "oz",
  },
  milligram: { category: "weight", toBase: 0.001, fromBase: 1000, label: "mg" },
  ton: {
    category: "weight",
    toBase: 907185,
    fromBase: 1 / 907185,
    label: "tons",
  },
  tonne: {
    category: "weight",
    toBase: 1000000,
    fromBase: 1 / 1000000,
    label: "tonnes",
  },

  // ── Volume (base: milliliter) ──
  milliliter: { category: "volume", toBase: 1, fromBase: 1, label: "mL" },
  liter: { category: "volume", toBase: 1000, fromBase: 0.001, label: "L" },
  gallon: {
    category: "volume",
    toBase: 3785.41,
    fromBase: 1 / 3785.41,
    label: "gal",
  },
  quart: {
    category: "volume",
    toBase: 946.353,
    fromBase: 1 / 946.353,
    label: "qt",
  },
  pint: {
    category: "volume",
    toBase: 473.176,
    fromBase: 1 / 473.176,
    label: "pt",
  },
  cup: {
    category: "volume",
    toBase: 236.588,
    fromBase: 1 / 236.588,
    label: "cups",
  },
  floz: {
    category: "volume",
    toBase: 29.5735,
    fromBase: 1 / 29.5735,
    label: "fl oz",
  },
  tablespoon: {
    category: "volume",
    toBase: 14.7868,
    fromBase: 1 / 14.7868,
    label: "tbsp",
  },
  teaspoon: {
    category: "volume",
    toBase: 4.92892,
    fromBase: 1 / 4.92892,
    label: "tsp",
  },

  // ── Temperature (base: kelvin, using functions) ──
  celsius: {
    category: "temperature",
    toBase: (v) => v + 273.15,
    fromBase: (v) => v - 273.15,
    label: "°C",
  },
  fahrenheit: {
    category: "temperature",
    toBase: (v) => ((v - 32) * 5) / 9 + 273.15,
    fromBase: (v) => ((v - 273.15) * 9) / 5 + 32,
    label: "°F",
  },
  kelvin: { category: "temperature", toBase: 1, fromBase: 1, label: "K" },

  // ── Time (base: second) ──
  second: { category: "time", toBase: 1, fromBase: 1, label: "sec" },
  minute: { category: "time", toBase: 60, fromBase: 1 / 60, label: "min" },
  hour: { category: "time", toBase: 3600, fromBase: 1 / 3600, label: "hr" },
  day: { category: "time", toBase: 86400, fromBase: 1 / 86400, label: "days" },
  week: {
    category: "time",
    toBase: 604800,
    fromBase: 1 / 604800,
    label: "weeks",
  },
  month: {
    category: "time",
    toBase: 2592000,
    fromBase: 1 / 2592000,
    label: "months",
  },
  year: {
    category: "time",
    toBase: 31536000,
    fromBase: 1 / 31536000,
    label: "years",
  },

  // ── Data (base: byte) ──
  byte: { category: "data", toBase: 1, fromBase: 1, label: "B" },
  kilobyte: { category: "data", toBase: 1024, fromBase: 1 / 1024, label: "KB" },
  megabyte: {
    category: "data",
    toBase: 1048576,
    fromBase: 1 / 1048576,
    label: "MB",
  },
  gigabyte: {
    category: "data",
    toBase: 1073741824,
    fromBase: 1 / 1073741824,
    label: "GB",
  },
  terabyte: {
    category: "data",
    toBase: 1099511627776,
    fromBase: 1 / 1099511627776,
    label: "TB",
  },
};
