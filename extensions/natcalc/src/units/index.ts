// ---------------------------------------------------------------------------
// natcalc — Unit Conversion Engine
// ---------------------------------------------------------------------------

import { aliases, units, UnitDef } from "./definitions";

/** Resolve a user-typed unit string to its definition. */
export function resolveUnit(input: string): UnitDef | null {
  const key = input.toLowerCase().trim();
  const canonical = aliases[key] ?? key;
  return units[canonical] ?? null;
}

/** Convert a value between two units.  Returns null if incompatible. */
export function convert(
  value: number,
  fromStr: string,
  toStr: string,
): { result: number; fromLabel: string; toLabel: string } | null {
  const fromUnit = resolveUnit(fromStr);
  const toUnit = resolveUnit(toStr);
  if (!fromUnit || !toUnit) return null;
  if (fromUnit.category !== toUnit.category) return null;

  // source → base
  const base =
    typeof fromUnit.toBase === "function"
      ? fromUnit.toBase(value)
      : value * fromUnit.toBase;

  // base → target
  const result =
    typeof toUnit.fromBase === "function"
      ? toUnit.fromBase(base)
      : base * toUnit.fromBase;

  return { result, fromLabel: fromUnit.label, toLabel: toUnit.label };
}
