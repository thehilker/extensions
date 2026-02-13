import { PatternMatcher } from "../types";
import { fmt } from "../utils";
import { convert } from "../units";

/** "5 miles in km", "100 fahrenheit to celsius", "3 gallons as liters" */
export const matchConversion: PatternMatcher = (raw) => {
  // Match: <number> [°] <unit-word(s)> in/to/as/into/-> [°] <unit-word(s)>
  const m = raw.match(
    /([\d,]+\.?\d*)\s*°?\s*([a-z][a-z /]*?)\s+(?:in|to|as|into|->)\s+°?\s*([a-z][a-z /]*)/i,
  );
  if (!m) return null;

  const value = parseFloat(m[1].replace(/,/g, ""));
  const fromStr = m[2].trim();
  const toStr = m[3].trim();

  const c = convert(value, fromStr, toStr);
  if (!c) return null;

  return {
    value: c.result,
    display: `${fmt(c.result)} ${c.toLabel}`,
    explanation: `${fmt(value)} ${c.fromLabel} = ${fmt(c.result)} ${c.toLabel}`,
  };
};
