// ---------------------------------------------------------------------------
// natcalc — Function Registry
// ---------------------------------------------------------------------------

export interface FunctionDef {
  fn: (...args: number[]) => number;
  minArgs: number;
  maxArgs: number;
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function factorialHelper(n: number): number {
  if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function gcdHelper(a: number, b: number): number {
  a = Math.abs(Math.round(a));
  b = Math.abs(Math.round(b));
  while (b) {
    [a, b] = [b, a % b];
  }
  return a;
}

function medianHelper(...args: number[]): number {
  const sorted = [...args].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function varianceHelper(...args: number[]): number {
  const mean = args.reduce((a, b) => a + b, 0) / args.length;
  return args.reduce((sum, v) => sum + (v - mean) ** 2, 0) / args.length;
}

function stddevHelper(...args: number[]): number {
  return Math.sqrt(varianceHelper(...args));
}

// Degrees → radians (trig input is degrees for natural-language friendliness)
const deg = (d: number) => (d * Math.PI) / 180;
const rad = (r: number) => (r * 180) / Math.PI;

// ── Registry ────────────────────────────────────────────────────────────────

export const functions: Record<string, FunctionDef> = {
  // ── Trigonometry (input in degrees) ──
  sin: { fn: (x) => Math.sin(deg(x)), minArgs: 1, maxArgs: 1 },
  cos: { fn: (x) => Math.cos(deg(x)), minArgs: 1, maxArgs: 1 },
  tan: { fn: (x) => Math.tan(deg(x)), minArgs: 1, maxArgs: 1 },
  asin: { fn: (x) => rad(Math.asin(x)), minArgs: 1, maxArgs: 1 },
  acos: { fn: (x) => rad(Math.acos(x)), minArgs: 1, maxArgs: 1 },
  atan: { fn: (x) => rad(Math.atan(x)), minArgs: 1, maxArgs: 1 },

  // ── Radians-based trig (for power users) ──
  sinr: { fn: (x) => Math.sin(x), minArgs: 1, maxArgs: 1 },
  cosr: { fn: (x) => Math.cos(x), minArgs: 1, maxArgs: 1 },
  tanr: { fn: (x) => Math.tan(x), minArgs: 1, maxArgs: 1 },

  // ── Logarithms ──
  log: { fn: (x) => Math.log10(x), minArgs: 1, maxArgs: 1 },
  ln: { fn: (x) => Math.log(x), minArgs: 1, maxArgs: 1 },
  log2: { fn: (x) => Math.log2(x), minArgs: 1, maxArgs: 1 },
  exp: { fn: (x) => Math.exp(x), minArgs: 1, maxArgs: 1 },

  // ── Roots & powers ──
  sqrt: { fn: (x) => Math.sqrt(x), minArgs: 1, maxArgs: 1 },
  cbrt: { fn: (x) => Math.cbrt(x), minArgs: 1, maxArgs: 1 },
  pow: { fn: (x, y) => Math.pow(x, y), minArgs: 2, maxArgs: 2 },
  root: { fn: (x, n) => Math.pow(x, 1 / n), minArgs: 2, maxArgs: 2 },

  // ── Rounding & misc ──
  abs: { fn: (x) => Math.abs(x), minArgs: 1, maxArgs: 1 },
  round: {
    fn: (x, d = 0) => {
      const f = 10 ** d;
      return Math.round(x * f) / f;
    },
    minArgs: 1,
    maxArgs: 2,
  },
  ceil: { fn: (x) => Math.ceil(x), minArgs: 1, maxArgs: 1 },
  floor: { fn: (x) => Math.floor(x), minArgs: 1, maxArgs: 1 },
  trunc: { fn: (x) => Math.trunc(x), minArgs: 1, maxArgs: 1 },
  sign: { fn: (x) => Math.sign(x), minArgs: 1, maxArgs: 1 },
  mod: { fn: (x, y) => ((x % y) + y) % y, minArgs: 2, maxArgs: 2 },
  clamp: {
    fn: (x, lo, hi) => Math.min(Math.max(x, lo), hi),
    minArgs: 3,
    maxArgs: 3,
  },
  hypot: { fn: (x, y) => Math.hypot(x, y), minArgs: 2, maxArgs: 2 },

  // ── Factorial & combinatorics ──
  factorial: { fn: factorialHelper, minArgs: 1, maxArgs: 1 },
  fac: { fn: factorialHelper, minArgs: 1, maxArgs: 1 },
  C: {
    fn: (n, k) =>
      factorialHelper(n) / (factorialHelper(k) * factorialHelper(n - k)),
    minArgs: 2,
    maxArgs: 2,
  },
  P: {
    fn: (n, k) => factorialHelper(n) / factorialHelper(n - k),
    minArgs: 2,
    maxArgs: 2,
  },
  gcd: { fn: gcdHelper, minArgs: 2, maxArgs: 2 },
  lcm: {
    fn: (a, b) => Math.abs(a * b) / gcdHelper(a, b),
    minArgs: 2,
    maxArgs: 2,
  },

  // ── Statistics (variadic) ──
  sum: {
    fn: (...a) => a.reduce((s, v) => s + v, 0),
    minArgs: 1,
    maxArgs: Infinity,
  },
  total: {
    fn: (...a) => a.reduce((s, v) => s + v, 0),
    minArgs: 1,
    maxArgs: Infinity,
  },
  avg: {
    fn: (...a) => a.reduce((s, v) => s + v, 0) / a.length,
    minArgs: 1,
    maxArgs: Infinity,
  },
  average: {
    fn: (...a) => a.reduce((s, v) => s + v, 0) / a.length,
    minArgs: 1,
    maxArgs: Infinity,
  },
  mean: {
    fn: (...a) => a.reduce((s, v) => s + v, 0) / a.length,
    minArgs: 1,
    maxArgs: Infinity,
  },
  median: { fn: medianHelper, minArgs: 1, maxArgs: Infinity },
  min: { fn: (...a) => Math.min(...a), minArgs: 1, maxArgs: Infinity },
  max: { fn: (...a) => Math.max(...a), minArgs: 1, maxArgs: Infinity },
  count: { fn: (...a) => a.length, minArgs: 1, maxArgs: Infinity },
  product: {
    fn: (...a) => a.reduce((p, v) => p * v, 1),
    minArgs: 1,
    maxArgs: Infinity,
  },
  range: {
    fn: (...a) => Math.max(...a) - Math.min(...a),
    minArgs: 1,
    maxArgs: Infinity,
  },
  variance: { fn: varianceHelper, minArgs: 1, maxArgs: Infinity },
  var: { fn: varianceHelper, minArgs: 1, maxArgs: Infinity },
  stddev: { fn: stddevHelper, minArgs: 1, maxArgs: Infinity },
  stdev: { fn: stddevHelper, minArgs: 1, maxArgs: Infinity },

  // ── Programming (return value; formatting happens at output) ──
  hex: { fn: (x) => x, minArgs: 1, maxArgs: 1 },
  bin: { fn: (x) => x, minArgs: 1, maxArgs: 1 },
  oct: { fn: (x) => x, minArgs: 1, maxArgs: 1 },
};
