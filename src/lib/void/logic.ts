import type { CaptureKind } from "./types";

const round = (n: number) => Math.round(n * 1e10) / 1e10;

/**
 * Safe calculator for the search bar. Returns null when the input is not a calculation.
 * Supports + - * / % (modulo) ^ and parentheses, plus "15% of 250".
 */
export function evaluateMath(raw: string): number | null {
  const s = raw.trim().toLowerCase();
  if (!s) return null;

  const pct = s.match(/^(-?\d+(?:\.\d+)?)\s*%\s*of\s*(-?\d+(?:\.\d+)?)$/);
  if (pct) return round((Number(pct[1]) / 100) * Number(pct[2]));

  if (!/^[\d\s+\-*/%().^]+$/.test(s)) return null;
  if (!/[\d)]\s*[+\-*/%^]\s*[\d(-]/.test(s)) return null;

  const tokens = s.match(/\d+(?:\.\d+)?|\.\d+|[+\-*/%^()]/g);
  if (!tokens) return null;
  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];

  const primary = (): number => {
    const t = next();
    if (t === undefined) throw new Error("end");
    if (t === "(") {
      const v = expr();
      if (next() !== ")") throw new Error("paren");
      return v;
    }
    const n = Number(t);
    if (Number.isNaN(n)) throw new Error("nan");
    return n;
  };
  const unary = (): number => {
    if (peek() === "-") {
      next();
      return -unary();
    }
    if (peek() === "+") {
      next();
      return unary();
    }
    return primary();
  };
  const power = (): number => {
    const base = unary();
    if (peek() === "^") {
      next();
      return Math.pow(base, power());
    }
    return base;
  };
  const term = (): number => {
    let v = power();
    for (;;) {
      const op = peek();
      if (op === "*") { next(); v *= power(); }
      else if (op === "/") { next(); v /= power(); }
      else if (op === "%") { next(); v %= power(); }
      else return v;
    }
  };
  const expr = (): number => {
    let v = term();
    for (;;) {
      const op = peek();
      if (op === "+") { next(); v += term(); }
      else if (op === "-") { next(); v -= term(); }
      else return v;
    }
  };

  try {
    const v = expr();
    if (i !== tokens.length || !Number.isFinite(v)) return null;
    return round(v);
  } catch {
    return null;
  }
}

/** Quick Capture prefixes: "TODO: buy domain" → { kind: "todo", text: "buy domain" }. */
export function parseCapture(raw: string): { kind: CaptureKind; text: string } {
  const m = raw.trim().match(/^(todo|idea|link|note)\s*:\s*(.*)$/i);
  if (m && m[1] && m[2] !== undefined) {
    return { kind: m[1].toLowerCase() as CaptureKind, text: m[2].trim() };
  }
  return { kind: "note", text: raw.trim() };
}

/** Turns search text into a URL: a bare domain opens directly, anything else is a web search. */
export function resolveSearch(raw: string): string {
  const q = raw.trim();
  if (/^https?:\/\//i.test(q)) return q;
  if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(q) && !q.includes(" ")) return `https://${q}`;
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}

export function greetingFor(hour: number): string {
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 22) return "Good evening";
  return "Good night";
}

export function dayProgress(d: Date): { percent: number; minutesLeft: number } {
  const start = new Date(d);
  start.setHours(0, 0, 0, 0);
  const elapsed = d.getTime() - start.getTime();
  const percent = Math.min(100, Math.max(0, (elapsed / 86_400_000) * 100));
  return { percent, minutesLeft: Math.max(0, Math.round((86_400_000 - elapsed) / 60_000)) };
}

export function normalizeUrl(raw: string): string {
  const u = raw.trim();
  if (!u) return u;
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
