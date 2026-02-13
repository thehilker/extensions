import { PatternMatcher } from "../types";
import { fmt, hasCurrency } from "../utils";

/** "20% of 150", "what is 20% of 150", "15 out of 200" */
export const matchPercentage: PatternMatcher = (raw) => {
  // "20% of 150"
  let m = raw.match(/([\d.]+)\s*%\s*of\s+\$?\s*([\d,]+\.?\d*)/i);
  if (m) {
    const pct = parseFloat(m[1]);
    const base = parseFloat(m[2].replace(/,/g, ""));
    const result = (pct / 100) * base;
    const c = hasCurrency(raw);
    return {
      value: result,
      display: fmt(result, c),
      explanation: `${pct}% of ${fmt(base, c)} = ${fmt(result, c)}`,
    };
  }

  // "15 out of 200"
  if (/out\s+of/i.test(raw)) {
    m = raw.match(/([\d,]+\.?\d*)\s+out\s+of\s+([\d,]+\.?\d*)/i);
    if (m) {
      const part = parseFloat(m[1].replace(/,/g, ""));
      const whole = parseFloat(m[2].replace(/,/g, ""));
      if (whole === 0) return null;
      const result = (part / whole) * 100;
      return {
        value: result,
        display: `${fmt(result)}%`,
        explanation: `${fmt(part)} out of ${fmt(whole)} = ${fmt(result)}%`,
      };
    }
  }

  return null;
};
