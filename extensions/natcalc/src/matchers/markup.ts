import { PatternMatcher } from "../types";
import { fmt } from "../utils";

/** "$50 with 30% markup", "30% markup on $50" */
export const matchMarkup: PatternMatcher = (raw) => {
  let base: number, pct: number;

  let m = raw.match(
    /\$?\s*([\d,]+\.?\d*)\s+(?:with\s+)?([\d.]+)\s*%\s*markup/i,
  );
  if (m) {
    base = parseFloat(m[1].replace(/,/g, ""));
    pct = parseFloat(m[2]);
  } else {
    m = raw.match(/([\d.]+)\s*%\s*markup\s+(?:on\s+)?\$?\s*([\d,]+\.?\d*)/i);
    if (!m) return null;
    pct = parseFloat(m[1]);
    base = parseFloat(m[2].replace(/,/g, ""));
  }

  const markupAmt = (pct / 100) * base;
  const total = base + markupAmt;

  return {
    value: total,
    display: fmt(total, true),
    explanation: `${fmt(base, true)} + ${pct}% markup`,
    details: [
      { label: "Markup amount", value: fmt(markupAmt, true) },
      { label: "Total price", value: fmt(total, true) },
    ],
  };
};
