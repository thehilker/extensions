import { PatternMatcher } from "../types";
import { fmt } from "../utils";

/** "15% tip on $85", "tip 20% on $50" */
export const matchTip: PatternMatcher = (raw) => {
  let m = raw.match(/([\d.]+)\s*%\s*tip\s+(?:on|for)\s+\$?\s*([\d,]+\.?\d*)/i);
  if (!m)
    m = raw.match(/tip\s+([\d.]+)\s*%\s+(?:on|for)\s+\$?\s*([\d,]+\.?\d*)/i);
  if (!m) return null;

  const pct = parseFloat(m[1]);
  const base = parseFloat(m[2].replace(/,/g, ""));
  const tipAmt = (pct / 100) * base;
  const total = base + tipAmt;

  return {
    value: total,
    display: fmt(total, true),
    explanation: `${pct}% tip on ${fmt(base, true)}`,
    details: [
      { label: "Tip amount", value: fmt(tipAmt, true) },
      { label: "Total with tip", value: fmt(total, true) },
    ],
  };
};
