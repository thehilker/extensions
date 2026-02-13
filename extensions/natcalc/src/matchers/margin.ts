import { PatternMatcher } from "../types";
import { fmt } from "../utils";

/**
 * "65% margin on top costs of $6,657"
 * "65% margin on $6,657"
 * "margin 40% on $500"
 */
export const matchMargin: PatternMatcher = (raw) => {
  // "<N>% margin on [top] [costs of] <amount>"
  let m = raw.match(
    /([\d.]+)\s*%\s*margin\s+(?:on\s+)?(?:top\s+)?(?:costs?\s+(?:of\s+)?)?\$?\s*([\d,]+\.?\d*)/i,
  );
  // "margin <N>% on <amount>"
  if (!m)
    m = raw.match(
      /margin\s+([\d.]+)\s*%\s+(?:on\s+)?(?:top\s+)?(?:costs?\s+(?:of\s+)?)?\$?\s*([\d,]+\.?\d*)/i,
    );
  if (!m) return null;

  const pct = parseFloat(m[1]);
  const cost = parseFloat(m[2].replace(/,/g, ""));
  const marginAmt = (pct / 100) * cost;
  const price = cost + marginAmt;

  return {
    value: price,
    display: fmt(price, true),
    explanation: `${fmt(cost, true)} + ${pct}% margin`,
    details: [
      { label: "Cost", value: fmt(cost, true) },
      { label: "Margin amount", value: fmt(marginAmt, true) },
      { label: "Selling price", value: fmt(price, true) },
    ],
  };
};
