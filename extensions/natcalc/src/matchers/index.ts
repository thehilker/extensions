import { PatternMatcher } from "../types";
import { matchTip } from "./tip";
import { matchDiscount } from "./discount";
import { matchSplit } from "./split";
import { matchMarkup } from "./markup";
import { matchTax } from "./tax";
import { matchMargin } from "./margin";
import { matchDifference } from "./difference";
import { matchPercentage } from "./percentage";
import { matchConversion } from "./conversion";
import { matchRateChain } from "./rate-chain";

/**
 * Ordered list of pattern matchers.
 * Specific financial patterns first (rich detail breakdowns),
 * then percentage, conversion, rate chains.
 * If none match, the engine falls through to the expression evaluator.
 */
export const matchers: PatternMatcher[] = [
  matchTip,
  matchDiscount,
  matchSplit,
  matchMarkup,
  matchTax,
  matchMargin,
  matchDifference,
  matchPercentage,
  matchConversion,
  matchRateChain,
];
