export interface Vec {
  x: number;
  y: number;
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const approach = (v: number, target: number, step: number) => v + clamp(target - v, -step, step);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const randomBetween = ([lo, hi]: readonly [number, number]) => lo + Math.random() * (hi - lo);
export const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

export function normalize(x: number, y: number): Vec {
  const len = Math.hypot(x, y);
  return len === 0 ? { x: 0, y: 0 } : { x: x / len, y: y / len };
}

/** Stable pseudo-random value in [0, 1) for a grid cell, so decoration never flickers. */
export function hash2(x: number, y: number): number {
  let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
