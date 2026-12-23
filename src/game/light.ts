import { centerX, centerY, type Rect } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { PALETTE as P } from '../data/palette';
import { LIGHT as T } from '../data/tuning';
import type { World } from './state';
import { isBoss, ROOM_H, ROOM_W } from './types';

interface Light {
  x: number;
  y: number;
  r: number;
}

function lights(w: World): Light[] {
  const at = (r: Rect, radius: number): Light => ({ x: centerX(r), y: centerY(r), r: radius });
  return [
    at(w.player, w.progress.owned.has('lantern') ? T.lantern : T.player),
    // Things that matter glimmer faintly, so there is always somewhere to head for.
    ...w.room.things.filter((t) => t.kind === 'chime' || t.kind === 'torch').map((t) => at(t, t.kind === 'torch' && t.on ? T.torch : T.glimmer)),
    ...w.enemies.filter((e) => isBoss(e.kind)).map((e) => at(e, T.boss)),
    ...w.shots.map((s) => at(s, s.art === 'flame' ? T.flame : 10)),
  ];
}

/** Blacks out a dark room except around lights. Every other row reaches less far, for a softer edge. */
export function drawDarkness(ctx: Ctx, w: World): void {
  const flicker = (w.time >> 4) & 1 ? T.flicker : 0;
  const all = lights(w);
  ctx.fillStyle = P[0];
  for (let y = 0; y < ROOM_H; y++) {
    const trim = flicker + (y & 1) * 5;
    const spans = all
      .flatMap(({ x, y: cy, r }) => {
        const half = Math.sqrt(Math.max(0, (r - trim) ** 2 - (y - cy) ** 2));
        return half > 0 ? [[Math.round(x - half), Math.round(x + half)]] : [];
      })
      .sort((a, b) => a[0] - b[0]);
    let from = 0;
    for (const [left, right] of spans) {
      if (left > from) ctx.fillRect(from, y, left - from, 1);
      from = Math.max(from, right);
    }
    if (from < ROOM_W) ctx.fillRect(from, y, ROOM_W - from, 1);
  }
}

/** Snow, fireflies or drifting motes. Positions are worked out from the clock, so there is nothing to update. */
export function drawAir(ctx: Ctx, w: World): void {
  const { air } = w.room.theme;
  if (!air) return;
  const t = performance.now() / 16;
  const wrap = (v: number, size: number) => ((v % size) + size) % size;
  for (let i = 0; i < AIR[air].count; i++) {
    const { fall, drift, colours } = AIR[air];
    if (air === 'fireflies' && Math.sin(t / 40 + i * 2.4) < 0.2) continue;
    const x = wrap(i * 53.7 + Math.sin(t / 60 + i) * 9 + t * drift, ROOM_W);
    const y = wrap(i * 37.3 + t * fall * (1 + (i % 3) * 0.4) + Math.cos(t / 80 + i * 1.7) * 6, ROOM_H);
    ctx.fillStyle = colours[i % colours.length];
    const size = air === 'snow' && i % 4 === 0 ? 2 : 1;
    ctx.fillRect(Math.floor(x), Math.floor(y), size, size);
  }
}

const AIR = {
  snow: { count: 42, fall: 0.45, drift: -0.2, colours: [P[5], P.e, P[5]] },
  fireflies: { count: 12, fall: 0, drift: 0.02, colours: [P.o, P.a] },
  motes: { count: 16, fall: -0.12, drift: 0.05, colours: [P[4], P[3]] },
  embers: { count: 14, fall: -0.3, drift: 0.08, colours: [P.n, P.m, P[3]] },
  leaves: { count: 12, fall: 0.22, drift: -0.12, colours: [P.n, P.m, P.o] },
} as const;
