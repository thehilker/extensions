// ---------------------------------------------------------------------------
// natcalc — Engine (top-level orchestrator)
// ---------------------------------------------------------------------------

import { CalcResult } from "./types";
import { preprocess } from "./preprocessor";
import { matchers } from "./matchers";
import { evaluate } from "./evaluator";
import { formatResult } from "./formatter";

/**
 * Parse a natural-language calculation input and return a result.
 *
 * Pipeline:
 *   1. Preprocess — normalize NL to canonical form
 *   2. Pattern matchers — try structured patterns (tip, conversion, etc.)
 *   3. Expression evaluator — Pratt parser for arbitrary math
 */
export function parse(input: string): CalcResult | null {
  const raw = input.trim();
  if (!raw) return null;

  // Stage 1: Preprocess
  const { normalized, formatContext } = preprocess(raw);

  // Stage 2: Pattern matchers (produce rich results with breakdowns)
  for (const matcher of matchers) {
    const result = matcher(raw, normalized, formatContext);
    if (result) {
      // Apply format directive override if present
      if (formatContext.formatAs) {
        result.display = formatResult(result.value, formatContext);
      }
      return result;
    }
  }

  // Stage 3: Expression evaluation
  try {
    const value = evaluate(normalized);
    if (typeof value === "number" && isFinite(value) && !isNaN(value)) {
      const display = formatResult(value, formatContext);
      // Clean up the normalized expression for display
      const cleanExpr = normalized
        .replace(/\s*\*\s*/g, " × ")
        .replace(/\s*\/\s*/g, " ÷ ")
        .replace(/\s*\^\s*/g, "^");

      return {
        value,
        display,
        explanation: `${cleanExpr} = ${display}`,
        copyValue: String(value),
      };
    }
  } catch {
    // Expression evaluation failed — fall through
  }

  return null;
}
