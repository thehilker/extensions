// ---------------------------------------------------------------------------
// natcalc — Pratt Parser Expression Evaluator
// ---------------------------------------------------------------------------
//
// A safe, extensible math expression evaluator using top-down operator
// precedence parsing (Pratt parser). No eval() or Function().
//
// Supports: +, -, *, /, ^, !, %, parentheses, unary minus,
//           function calls, constants, hex/bin/oct literals.
// ---------------------------------------------------------------------------

import { constants } from "./constants";
import { functions, FunctionDef } from "./functions";

// ── Token types ─────────────────────────────────────────────────────────────

type TokenType =
  | "number"
  | "ident"
  | "op"
  | "lparen"
  | "rparen"
  | "comma"
  | "end";

interface Token {
  type: TokenType;
  value: string;
  num?: number;
}

// ── Tokenizer ───────────────────────────────────────────────────────────────

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = expr;

  while (i < s.length) {
    // Skip whitespace
    if (/\s/.test(s[i])) {
      i++;
      continue;
    }

    // Hex literal: 0x...
    if (s[i] === "0" && s[i + 1] === "x") {
      const start = i;
      i += 2;
      while (i < s.length && /[0-9a-fA-F]/.test(s[i])) i++;
      const num = parseInt(s.slice(start, i), 16);
      tokens.push({ type: "number", value: s.slice(start, i), num });
      continue;
    }

    // Binary literal: 0b...
    if (s[i] === "0" && s[i + 1] === "b") {
      const start = i;
      i += 2;
      while (i < s.length && /[01]/.test(s[i])) i++;
      const num = parseInt(s.slice(start + 2, i), 2);
      tokens.push({ type: "number", value: s.slice(start, i), num });
      continue;
    }

    // Octal literal: 0o...
    if (s[i] === "0" && s[i + 1] === "o") {
      const start = i;
      i += 2;
      while (i < s.length && /[0-7]/.test(s[i])) i++;
      const num = parseInt(s.slice(start + 2, i), 8);
      tokens.push({ type: "number", value: s.slice(start, i), num });
      continue;
    }

    // Number (decimal, with optional scientific notation)
    if (/[0-9.]/.test(s[i])) {
      const start = i;
      while (i < s.length && /[0-9.]/.test(s[i])) i++;
      // Scientific notation: 1.5e3, 1e-3
      if (i < s.length && (s[i] === "e" || s[i] === "E")) {
        i++;
        if (i < s.length && (s[i] === "+" || s[i] === "-")) i++;
        while (i < s.length && /[0-9]/.test(s[i])) i++;
      }
      const num = parseFloat(s.slice(start, i));
      tokens.push({ type: "number", value: s.slice(start, i), num });
      continue;
    }

    // Identifier (function name or constant)
    if (/[a-zA-Z_]/.test(s[i])) {
      const start = i;
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) i++;
      tokens.push({ type: "ident", value: s.slice(start, i) });
      continue;
    }

    // Operators and punctuation
    if ("+-*/^%!".includes(s[i])) {
      tokens.push({ type: "op", value: s[i] });
      i++;
      continue;
    }
    if (s[i] === "(") {
      tokens.push({ type: "lparen", value: "(" });
      i++;
      continue;
    }
    if (s[i] === ")") {
      tokens.push({ type: "rparen", value: ")" });
      i++;
      continue;
    }
    if (s[i] === ",") {
      tokens.push({ type: "comma", value: "," });
      i++;
      continue;
    }

    // Unknown character — skip
    i++;
  }

  tokens.push({ type: "end", value: "" });
  return tokens;
}

// ── Precedence table ────────────────────────────────────────────────────────

function infixPrecedence(op: string): number {
  switch (op) {
    case "+":
    case "-":
      return 10;
    case "*":
    case "/":
      return 20;
    case "^":
      return 30;
    default:
      return -1;
  }
}

function isRightAssoc(op: string): boolean {
  return op === "^";
}

// ── Parser state ────────────────────────────────────────────────────────────

class Parser {
  private tokens: Token[];
  private pos = 0;
  // Track the last binary op for percentage context
  private lastBinaryOp: string | null = null;
  private lastBinaryLeft: number | null = null;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(): Token {
    return this.tokens[this.pos];
  }

  private advance(): Token {
    return this.tokens[this.pos++];
  }

  private expect(type: TokenType, value?: string): Token {
    const t = this.advance();
    if (t.type !== type || (value !== undefined && t.value !== value)) {
      throw new Error(
        `Expected ${type}${value ? ` '${value}'` : ""}, got ${t.type} '${t.value}'`,
      );
    }
    return t;
  }

  // ── Pratt parser core ───────────────────────────────────────────────────

  parseExpr(minPrec: number = 0): number {
    let left = this.parsePrefix();

    for (;;) {
      const tok = this.peek();

      // Postfix: factorial
      if (tok.type === "op" && tok.value === "!") {
        this.advance();
        left = factorial(left);
        continue;
      }

      // Postfix: percent
      if (tok.type === "op" && tok.value === "%") {
        this.advance();
        // Context-sensitive: if preceded by + or -, it means "% of the left side"
        if (
          this.lastBinaryOp !== null &&
          (this.lastBinaryOp === "+" || this.lastBinaryOp === "-") &&
          this.lastBinaryLeft !== null
        ) {
          left = (left / 100) * this.lastBinaryLeft;
        } else {
          left = left / 100;
        }
        continue;
      }

      // Infix binary operator
      if (tok.type === "op") {
        const prec = infixPrecedence(tok.value);
        if (prec < 0 || prec < minPrec) break;

        this.advance();
        const op = tok.value;

        // Track binary context for percentage
        if (op === "+" || op === "-") {
          this.lastBinaryOp = op;
          this.lastBinaryLeft = left;
        } else {
          this.lastBinaryOp = null;
          this.lastBinaryLeft = null;
        }

        const nextPrec = isRightAssoc(op) ? prec : prec + 1;
        const right = this.parseExpr(nextPrec);
        left = applyBinary(left, op, right);
        continue;
      }

      break;
    }

    return left;
  }

  private parsePrefix(): number {
    const tok = this.peek();

    // Unary minus
    if (tok.type === "op" && tok.value === "-") {
      this.advance();
      return -this.parsePrefix();
    }

    // Unary plus
    if (tok.type === "op" && tok.value === "+") {
      this.advance();
      return this.parsePrefix();
    }

    // Number literal
    if (tok.type === "number") {
      this.advance();
      return tok.num!;
    }

    // Identifier: constant or function call
    if (tok.type === "ident") {
      const name = tok.value;
      this.advance();

      // Function call?
      if (this.peek().type === "lparen") {
        return this.parseCall(name);
      }

      // Constant?
      const lower = name.toLowerCase();
      if (lower in constants) {
        return constants[lower];
      }

      throw new Error(`Unknown identifier: ${name}`);
    }

    // Parenthesized expression
    if (tok.type === "lparen") {
      this.advance();
      const val = this.parseExpr(0);
      this.expect("rparen");
      return val;
    }

    throw new Error(`Unexpected token: ${tok.type} '${tok.value}'`);
  }

  private parseCall(name: string): number {
    this.expect("lparen");
    const args: number[] = [];

    if (this.peek().type !== "rparen") {
      args.push(this.parseExpr(0));
      while (this.peek().type === "comma") {
        this.advance();
        args.push(this.parseExpr(0));
      }
    }

    this.expect("rparen");

    const lower = name.toLowerCase();
    const fn: FunctionDef | undefined = functions[lower] ?? functions[name];
    if (!fn) throw new Error(`Unknown function: ${name}`);
    if (args.length < fn.minArgs)
      throw new Error(`${name} requires at least ${fn.minArgs} argument(s)`);
    if (args.length > fn.maxArgs)
      throw new Error(`${name} accepts at most ${fn.maxArgs} argument(s)`);

    return fn.fn(...args);
  }
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function applyBinary(left: number, op: string, right: number): number {
  switch (op) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return right === 0 ? NaN : left / right;
    case "^":
      return Math.pow(left, right);
    default:
      throw new Error(`Unknown operator: ${op}`);
  }
}

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n) || n > 170) return NaN;
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

// ── Public API ──────────────────────────────────────────────────────────────

export function evaluate(expr: string): number {
  const tokens = tokenize(expr);
  const parser = new Parser(tokens);
  const result = parser.parseExpr(0);

  if (typeof result !== "number" || !isFinite(result)) {
    throw new Error("Invalid result");
  }

  return result;
}
