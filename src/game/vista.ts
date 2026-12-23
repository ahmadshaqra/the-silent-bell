import { hash2 } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { PALETTE as P } from '../data/palette';
import { silhouette, sprite } from './assets';

interface Scenery {
  /** Sky colours from top to bottom. */
  sky: readonly string[];
  hills: readonly [string, string, string];
  /** Colour of the trees on the ridge. */
  trees: string;
}

/** From the silent night to full morning, one step for each piece of the bell brought home. */
const SCENES: readonly Scenery[] = [
  { sky: [P[0], P[1], P.s, P.t], hills: [P[1], P.b, P[6]], trees: P[0] },
  { sky: [P[1], P.s, P.t, P.v], hills: [P.s, P.b, P[6]], trees: P[0] },
  { sky: [P[1], P.b, P.s, P.t, P.v], hills: [P.s, P.b, P[6]], trees: P[0] },
  { sky: [P.b, P.s, P.t, P.q, P.r], hills: [P.s, P.u, P[6]], trees: P[0] },
  { sky: [P.b, P.s, P.q, P.r, P.p], hills: [P.s, P.u, P[7]], trees: P[6] },
  { sky: [P.s, P.q, P.q, P.r, P.m, P.p], hills: [P.q, P.u, P[7]], trees: P[6] },
  { sky: [P.s, P.q, P.r, P.m, P.n, P.o], hills: [P.q, P[7], P[8]], trees: P[6] },
];
/** The bell rings again. */
export const DAWN = SCENES.length - 1;
const HORIZON = 150;

/** The belfry, with its bell hanging `swing` pixels off centre. */
export function drawBelfry(ctx: Ctx, x: number, y: number, swing = 0): void {
  drawSprite(ctx, sprite('belfry'), x, y);
  // The mouth of the bell swings furthest, so shift each row by its depth.
  const bell = sprite('bell');
  for (let row = 0; row < bell.h; row++) {
    ctx.drawImage(bell.normal, 0, row, bell.w, 1, x + 16 - bell.w / 2 + Math.round((swing * row) / bell.h), y + 10 + row, bell.w, 1);
  }
}

/** The vale seen from afar. `light` runs from 0, silent and dark, to `DAWN`. */
export function drawVista(ctx: Ctx, time: number, light: number): void {
  const awake = light === DAWN;
  const { width: w, height: h } = ctx.canvas;
  const { sky, hills, trees } = SCENES[light];
  drawSky(ctx, sky, w);
  if (awake) disc(ctx, w / 2, HORIZON - 16 - Math.min(14, time / 30), 26, P[5]);
  else {
    for (let i = 0; i < 46 - light * 8; i++) {
      const twinkle = (time + i * 37) % 160 < 12;
      ctx.fillStyle = twinkle ? P.t : i % 5 ? P[4] : P[5];
      ctx.fillRect(Math.floor(hash2(i, 3) * w), Math.floor(hash2(i, 9) * 104), 1, 1);
    }
    // The moon sinks as morning gets nearer.
    const moon = 34 + light * 11;
    disc(ctx, 212, moon, 15, P[5]);
    disc(ctx, 206, moon - 4, 13, sky[Math.floor((moon - 4) / Math.ceil(HORIZON / sky.length))]);
  }
  hills.forEach((colour, i) => {
    ctx.fillStyle = colour;
    for (let x = 0; x < w; x++) {
      const top = HORIZON - 14 + i * 17 + Math.round(Math.sin(x / (52 - i * 9) + i * 2.1) * (9 - i * 2) + Math.sin(x / 13 + i) * 1.5);
      ctx.fillRect(x, i === 2 ? ridge(x) : top, 1, h);
    }
  });
  for (const x of [4, 30, 52, 178, 204, 230]) ctx.drawImage(silhouette('tree', trees), x, ridge(x + 16) - 28 + ((x * 7) % 5));
  drawBelfry(ctx, 112, ridge(128) - 28, awake ? Math.sin(time / 18) * 4 : 0);
}

/** Height of the nearest hill, which rises toward the belfry. */
const ridge = (x: number) => Math.round(180 - 9 * Math.exp(-(((x - 128) / 46) ** 2)) + Math.sin(x / 17));

function drawSky(ctx: Ctx, bands: readonly string[], w: number): void {
  const size = Math.ceil(HORIZON / bands.length);
  bands.forEach((colour, i) => {
    ctx.fillStyle = colour;
    ctx.fillRect(0, i * size, w, size + 40);
    if (i === 0) return;
    // Dither each seam upwards: a checkerboard row, then a sparse one.
    for (let x = 0; x < w; x += 2) {
      ctx.fillRect(x, i * size - 1, 1, 1);
      ctx.fillRect(x + 1, i * size - 2, 1, 1);
      if (x % 4 === 0) ctx.fillRect(x, i * size - 4, 1, 1);
    }
  });
}

function disc(ctx: Ctx, cx: number, cy: number, r: number, colour: string): void {
  ctx.fillStyle = colour;
  for (let y = -r; y <= r; y++) {
    const half = Math.round(Math.sqrt(r * r - y * y));
    ctx.fillRect(Math.round(cx) - half, Math.round(cy) + y, half * 2, 1);
  }
}
