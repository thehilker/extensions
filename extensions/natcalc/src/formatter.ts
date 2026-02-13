// ---------------------------------------------------------------------------
// natcalc — Output Formatter
// ---------------------------------------------------------------------------

import { FormatContext, FormatDirective } from "./types";

/** Format a number according to the context (currency, units, directive). */
export function formatResult(n: number, ctx: FormatContext): string {
  if (ctx.formatAs) {
    return formatAs(n, ctx.formatAs);
  }
  if (ctx.isCurrency) {
    return formatCurrency(n);
  }
  if (ctx.unit) {
    return formatNumber(n) + " " + ctx.unit;
  }
  return formatNumber(n);
}

/** Format a plain number with locale-aware separators. */
export function formatNumber(n: number): string {
  if (Number.isInteger(n) && Math.abs(n) < 1e15) {
    return n.toLocaleString("en-US");
  }
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  });
}

/** Format as currency ($). */
export function formatCurrency(n: number): string {
  return (
    "$" +
    n.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

/** Apply a format directive (hex, binary, octal, percent). */
function formatAs(n: number, directive: FormatDirective): string {
  switch (directive) {
    case "hex":
      return "0x" + Math.round(n).toString(16).toUpperCase();
    case "binary":
      return "0b" + Math.round(n).toString(2);
    case "octal":
      return "0o" + Math.round(n).toString(8);
    case "percent":
      return formatNumber(n * 100) + "%";
  }
}
