import { PatternMatcher } from "../types";
import { fmt } from "../utils";

/** "25% off $80", "$80 with 25% off" */
export const matchDiscount: PatternMatcher = (raw) => {
  // "25% off $80"
  let m = raw.match(/([\d.]+)\s*%\s*off\s+\$?\s*([\d,]+\.?\d*)/i);
  if (m) {
    const pct = parseFloat(m[1]);
    const base = parseFloat(m[2].replace(/,/g, ""));
    const savings = (pct / 100) * base;
    const price = base - savings;
    return {
      value: price,
      display: fmt(price, true),
      explanation: `${pct}% off ${fmt(base, true)}`,
      details: [
        { label: "You save", value: fmt(savings, true) },
        { label: "Final price", value: fmt(price, true) },
      ],
    };
  }

  // "$80 with 25% off/discount"
  m = raw.match(
    /\$?\s*([\d,]+\.?\d*)\s+with\s+([\d.]+)\s*%\s*(?:off|discount)/i,
  );
  if (m) {
    const base = parseFloat(m[1].replace(/,/g, ""));
    const pct = parseFloat(m[2]);
    const savings = (pct / 100) * base;
    const price = base - savings;
    return {
      value: price,
      display: fmt(price, true),
      explanation: `${fmt(base, true)} with ${pct}% off`,
      details: [
        { label: "You save", value: fmt(savings, true) },
        { label: "Final price", value: fmt(price, true) },
      ],
    };
  }

  return null;
};
