import { PatternMatcher } from "../types";
import { fmt } from "../utils";

/**
 * Percentage difference between two values.
 * "difference between 50 and 75"
 * "% difference between 200 and 250"
 * "percent difference 80 and 100"
 * "percentage change from 50 to 75"
 * "change from 200 to 150"
 */
export const matchDifference: PatternMatcher = (raw) => {
  // "difference between <A> and <B>"  /  "% difference between <A> and <B>"
  let m = raw.match(
    /(?:%\s*|percent(?:age)?\s+)?(?:diff(?:erence)?|change)\s+(?:between\s+)?\$?\s*([\d,]+\.?\d*)\s+(?:and|to)\s+\$?\s*([\d,]+\.?\d*)/i,
  );
  // "change from <A> to <B>"  /  "difference from <A> to <B>"
  if (!m)
    m = raw.match(
      /(?:%\s*|percent(?:age)?\s+)?(?:diff(?:erence)?|change)\s+from\s+\$?\s*([\d,]+\.?\d*)\s+to\s+\$?\s*([\d,]+\.?\d*)/i,
    );
  if (!m) return null;

  const a = parseFloat(m[1].replace(/,/g, ""));
  const b = parseFloat(m[2].replace(/,/g, ""));
  if (a === 0 && b === 0) return null;

  const abs = Math.abs(b - a);
  const avg = (a + b) / 2;
  const pctDiff = avg === 0 ? 0 : (abs / avg) * 100;
  const pctChange = a === 0 ? Infinity : ((b - a) / a) * 100;
  const direction = b >= a ? "increase" : "decrease";

  return {
    value: pctChange,
    display: `${fmt(Math.abs(pctChange))}% ${direction}`,
    explanation: `${fmt(a)} → ${fmt(b)}`,
    details: [
      { label: "Change", value: `${b >= a ? "+" : "−"}${fmt(abs)}` },
      {
        label: "Percent change",
        value: `${b >= a ? "+" : "−"}${fmt(Math.abs(pctChange))}%`,
      },
      { label: "Percent difference", value: `${fmt(pctDiff)}%` },
    ],
  };
};
