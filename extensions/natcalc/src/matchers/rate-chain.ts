import { PatternMatcher } from "../types";
import { parseNum, fmt, hasCurrency } from "../utils";

/** "6 weeks at 32 hours per week at $24/hour", "3 people for 2 weeks at $75/hour" */
export const matchRateChain: PatternMatcher = (raw) => {
  if (!/\b(?:at|for)\b/i.test(raw)) return null;

  const segments = raw.split(/\s+(?:at|for)\s+/i);
  if (segments.length < 2) return null;

  const numbers: number[] = [];
  for (const seg of segments) {
    const n = parseNum(seg);
    if (n !== null && n > 0) numbers.push(n);
  }
  if (numbers.length < 2) return null;

  const result = numbers.reduce((a, b) => a * b, 1);
  const c = hasCurrency(raw);

  return {
    value: result,
    display: fmt(result, c),
    explanation:
      numbers.map((n) => fmt(n)).join(" × ") + " = " + fmt(result, c),
  };
};
