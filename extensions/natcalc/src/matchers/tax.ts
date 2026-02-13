import { PatternMatcher } from "../types";
import { fmt } from "../utils";

/** "$50 plus 8% tax", "$50 with 8% tax" */
export const matchTax: PatternMatcher = (raw) => {
  const m = raw.match(
    /\$?\s*([\d,]+\.?\d*)\s+(?:plus|with|\+)\s+([\d.]+)\s*%\s*tax/i,
  );
  if (!m) return null;

  const base = parseFloat(m[1].replace(/,/g, ""));
  const pct = parseFloat(m[2]);
  const taxAmt = (pct / 100) * base;
  const total = base + taxAmt;

  return {
    value: total,
    display: fmt(total, true),
    explanation: `${fmt(base, true)} + ${pct}% tax`,
    details: [
      { label: "Tax amount", value: fmt(taxAmt, true) },
      { label: "Total", value: fmt(total, true) },
    ],
  };
};
