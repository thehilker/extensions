// ---------------------------------------------------------------------------
// natcalc — Preprocessor (natural language → canonical form)
// ---------------------------------------------------------------------------

import { FormatContext, FormatDirective } from "./types";

export interface PreprocessResult {
  normalized: string;
  formatContext: FormatContext;
}

// ── Format directive detection ──────────────────────────────────────────────

const FORMAT_DIRECTIVES: [RegExp, FormatDirective][] = [
  [/\s+(?:as|in|to)\s+hex(?:adecimal)?$/i, "hex"],
  [/\s+(?:as|in|to)\s+bin(?:ary)?$/i, "binary"],
  [/\s+(?:as|in|to)\s+oct(?:al)?$/i, "octal"],
  [/\s+(?:as|in|to)\s+percent(?:age)?$/i, "percent"],
];

// ── Filler phrases to strip from the start ──────────────────────────────────

const FILLER =
  /^(?:what\s+is|what's|whats|calculate|compute|how\s+much\s+is|tell\s+me|find)\s+/i;

// ── Number-word map ─────────────────────────────────────────────────────────

const WORD_NUMBERS: Record<string, string> = {
  zero: "0",
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  ten: "10",
  eleven: "11",
  twelve: "12",
  thirteen: "13",
  fourteen: "14",
  fifteen: "15",
  sixteen: "16",
  seventeen: "17",
  eighteen: "18",
  nineteen: "19",
  twenty: "20",
  thirty: "30",
  forty: "40",
  fifty: "50",
  sixty: "60",
  seventy: "70",
  eighty: "80",
  ninety: "90",
  hundred: "100",
  thousand: "1000",
  million: "1000000",
  billion: "1000000000",
  trillion: "1000000000000",
  dozen: "12",
};

// ── Suffix multipliers (250k, 5M, 2.5B) ────────────────────────────────────

const SUFFIX_RE = /(\d+\.?\d*)\s*([kKmMbBtT])\b(?!\w)/g;
const SUFFIX_MAP: Record<string, number> = {
  k: 1e3,
  K: 1e3,
  m: 1e6,
  M: 1e6,
  b: 1e9,
  B: 1e9,
  t: 1e12,
  T: 1e12,
};

// Word-form large number suffixes: "6.6 billion"
const WORD_SUFFIX_RE = /(\d+\.?\d*)\s+(thousand|million|billion|trillion)\b/gi;
const WORD_SUFFIX_MAP: Record<string, number> = {
  thousand: 1e3,
  million: 1e6,
  billion: 1e9,
  trillion: 1e12,
};

// ── Natural language operator replacements ──────────────────────────────────

const OPERATOR_REPLACEMENTS: [RegExp, string][] = [
  [/\bto\s+the\s+power\s+of\b/gi, "^"],
  [/\bmultiplied\s+by\b/gi, "*"],
  [/\bdivided\s+by\b/gi, "/"],
  [/\btimes\b/gi, "*"],
  [/\bplus\b/gi, "+"],
  [/\bminus\b/gi, "-"],
  [/\bsquared\b/gi, "^2"],
  [/\bcubed\b/gi, "^3"],
  [/\bx\b/gi, "*"],
];

// ── Word math replacements (half of, double, etc.) ──────────────────────────

const WORD_MATH: [RegExp, string][] = [
  [/\bhalf\s+of\s+/gi, "0.5 * "],
  [/\ba\s+third\s+of\s+/gi, "(1/3) * "],
  [/\ba\s+quarter\s+of\s+/gi, "0.25 * "],
  [/\ba\s+fifth\s+of\s+/gi, "0.2 * "],
  [/\ba\s+tenth\s+of\s+/gi, "0.1 * "],
  [/\bdouble\s+/gi, "2 * "],
  [/\btriple\s+/gi, "3 * "],
  [/\bquadruple\s+/gi, "4 * "],
  [/\bsquare\s+root\s+(?:of\s+)?/gi, "sqrt("],
  [/\bcube\s+root\s+(?:of\s+)?/gi, "cbrt("],
];

// ── Main preprocess function ────────────────────────────────────────────────

export function preprocess(input: string): PreprocessResult {
  let text = input.trim();
  const formatContext: FormatContext = { isCurrency: false };

  // Detect and strip format directive
  for (const [re, directive] of FORMAT_DIRECTIVES) {
    if (re.test(text)) {
      formatContext.formatAs = directive;
      text = text.replace(re, "");
      break;
    }
  }

  // Detect currency
  if (/\$/.test(text)) {
    formatContext.isCurrency = true;
  }

  // Strip $ (keep numbers)
  text = text.replace(/\$/g, "");

  // Strip filler phrases
  text = text.replace(FILLER, "");

  // Expand word-form suffixes: "6.6 billion" → "6600000000"
  text = text.replace(WORD_SUFFIX_RE, (_, num, word) => {
    const mult = WORD_SUFFIX_MAP[word.toLowerCase()] ?? 1;
    return String(parseFloat(num) * mult);
  });

  // Expand letter suffixes: "250k" → "250000"
  text = text.replace(SUFFIX_RE, (_, num, suffix) => {
    const mult = SUFFIX_MAP[suffix] ?? 1;
    return String(parseFloat(num) * mult);
  });

  // Replace simple number words (standalone)
  text = text.replace(/\b([a-z]+)\b/gi, (word) => {
    return WORD_NUMBERS[word.toLowerCase()] ?? word;
  });

  // Word math replacements
  for (const [re, replacement] of WORD_MATH) {
    if (re.test(text)) {
      text = text.replace(re, replacement);
      // If we inserted an opening paren for sqrt/cbrt, close it at end
      if (replacement.endsWith("(")) {
        text = text.trimEnd() + ")";
      }
      break; // Only apply one word-math transform
    }
  }

  // Natural language operator replacements
  for (const [re, replacement] of OPERATOR_REPLACEMENTS) {
    text = text.replace(re, replacement);
  }

  // Normalize whitespace
  text = text.replace(/\s+/g, " ").trim();

  return { normalized: text, formatContext };
}
