import { PatternMatcher } from "../types";
import { fmt, hasCurrency } from "../utils";

/** "$200 split 4 ways", "$200 between 4 people" */
export const matchSplit: PatternMatcher = (raw) => {
  const m = raw.match(
    /\$?\s*([\d,]+\.?\d*)\s+(?:split|divided|between|among)\s+(?:by\s+)?(\d+)\s*(?:ways?|people|persons?)?/i,
  );
  if (!m) return null;

  const total = parseFloat(m[1].replace(/,/g, ""));
  const n = parseInt(m[2]);
  if (n === 0) return null;
  const each = total / n;
  const c = hasCurrency(raw);

  return {
    value: each,
    display: fmt(each, c) + " each",
    explanation: `${fmt(total, c)} ÷ ${n} = ${fmt(each, c)} each`,
  };
};
