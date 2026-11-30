/** Motion constants measured from the reference site, and the two pure helpers that use them. */

/** Slow ease-out used by the reference for the count-up and the slide stack: cubic-bezier(0.16, 1, 0.3, 1). */
export const EASE_OUT_EXPO: readonly [number, number, number, number] = [0.16, 1, 0.3, 1];
export const HERO_INTERVAL_MS = 5000;
export const STACK_INTERVAL_MS = 4000;
export const REVIEW_INTERVAL_MS = 5000;
export const COUNT_UP_MS = 1400;

/** Returns y(progress) for a CSS-style cubic-bezier easing curve (Newton steps with a bisection fallback). */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const axis = (a: number, b: number, s: number) => 3 * a * (1 - s) * (1 - s) * s + 3 * b * (1 - s) * s * s + s * s * s;
  const slope = (a: number, b: number, s: number) => 3 * a * (1 - s) * (1 - s) + 6 * (b - a) * (1 - s) * s + 3 * (1 - b) * s * s;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let s = x;
    for (let i = 0; i < 6; i += 1) {
      const error = axis(x1, x2, s) - x;
      const d = slope(x1, x2, s);
      if (Math.abs(error) < 1e-5 || d === 0) break;
      s -= error / d;
    }
    if (s < 0 || s > 1) {
      // Newton left the curve: bisect instead.
      let lo = 0;
      let hi = 1;
      s = x;
      for (let i = 0; i < 24; i += 1) {
        if (axis(x1, x2, s) < x) lo = s;
        else hi = s;
        s = (lo + hi) / 2;
      }
    }
    return axis(y1, y2, s);
  };
}

export interface ParsedStat {
  /** Number to count up to, or null when the value has no leading number (shown as written). */
  target: number | null;
  decimals: number;
  prefix: string;
  suffix: string;
}

/** Splits a stat such as "850+" or "8K HDR" into a countable number and its suffix. */
export function parseStat(value: string): ParsedStat {
  const match = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(value.trim());
  if (!match) return { target: null, decimals: 0, prefix: '', suffix: value };
  const [, prefix, digits, suffix] = match;
  const decimals = digits.includes('.') ? digits.split('.')[1].length : 0;
  return { target: Number(digits.replace(/,/g, '')), decimals, prefix, suffix };
}
