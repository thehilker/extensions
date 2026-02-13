// ---------------------------------------------------------------------------
// natcalc — Shared Utilities
// ---------------------------------------------------------------------------

/** Parse a number string, stripping `$` and commas. */
export function parseNum(s: string): number | null {
  const m = s.match(/\$?\s*([\d,]+\.?\d*)/);
  return m ? parseFloat(m[1].replace(/,/g, "")) : null;
}

/** Format a number for display. */
export function fmt(n: number, currency = false): string {
  if (currency) {
    return (
      "$" +
      n.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  }
  if (Number.isInteger(n)) return n.toLocaleString("en-US");
  return n.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  });
}

/** Detect whether the raw input contains a `$` sign. */
export function hasCurrency(s: string): boolean {
  return /\$/.test(s);
}
