// ---------------------------------------------------------------------------
// natcalc — Shared Types
// ---------------------------------------------------------------------------

export interface CalcResult {
  value: number;
  display: string;
  explanation: string;
  details?: DetailRow[];
  copyValue?: string;
}

export interface DetailRow {
  label: string;
  value: string;
}

export type FormatDirective = "hex" | "binary" | "octal" | "percent";

export interface FormatContext {
  isCurrency: boolean;
  unit?: string;
  formatAs?: FormatDirective;
}

export type PatternMatcher = (
  raw: string,
  normalized: string,
  ctx: FormatContext,
) => CalcResult | null;
