import { centerX, centerY, overlaps, type Rect } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { PALETTE as P } from '../data/palette';
import { FEEL, MAUL as T, QUAKE } from '../data/tuning';
import { affectThing } from './effects';
import { hitEnemy } from './enemies';
import { burst } from './particles';
import type { Player, World } from './state';
import { DIRS } from './types';

/** Where the head comes down. */
function strikeZone(p: Player): Rect {
  const { x, y } = DIRS[p.facing];
  return { x: centerX(p) + x * T.reach - T.size / 2, y: centerY(p) + y * T.reach - T.size / 2, w: T.size, h: T.size };
}

/** A slow overhead blow that lands once, hard enough to break stone. */
export function pound(w: World, p: Player): void {
  if (p.timer === T.windup) {
    const zone = strikeZone(p);
    for (const e of w.enemies) if (overlaps(zone, e)) hitEnemy(w, e, { weapon: 'maul', damage: T.damage, from: p });
    for (const t of w.room.things) if (overlaps(zone, t)) affectThing(w, t, 'maul');
    if (w.progress.owned.has('quake')) quake(w, zone);
    burst(w, 'puff', centerX(zone), centerY(zone));
    w.shake = Math.max(w.shake, FEEL.shakeLight);
    w.sfx('slam');
  }
  if (p.timer < T.frames) return;
  p.state = 'walk';
  p.timer = 0;
}

/** The ground answers, a little further out than the blow itself. */
function quake(w: World, zone: Rect): void {
  const [cx, cy] = [centerX(zone), centerY(zone)];
  const near = (r: Rect) => !overlaps(zone, r) && Math.hypot(centerX(r) - cx, centerY(r) - cy) < QUAKE.radius;
  for (const e of w.enemies) if (near(e)) hitEnemy(w, e, { weapon: 'quake', damage: QUAKE.damage, from: zone });
  for (const t of w.room.things) if (near(t) || (t.kind === 'crack' && overlaps(zone, t))) affectThing(w, t, 'quake');
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    burst(w, 'dust', cx + Math.cos(angle) * QUAKE.radius * 0.7, cy + Math.sin(angle) * QUAKE.radius * 0.7);
  }
  w.shake = Math.max(w.shake, FEEL.shakeHeavy);
}

export function drawMaul(ctx: Ctx, p: Player): void {
  const { x, y } = DIRS[p.facing];
  // Raised overhead, then snapped down in front.
  const raised = p.timer < T.windup - 2;
  const [hx, hy] = raised ? [centerX(p) - x * 7, centerY(p) - 20] : [centerX(p) + x * T.reach, centerY(p) - 2 + y * T.reach];
  const [gx, gy] = [centerX(p), centerY(p) - 4];
  for (const [size, colour] of [[4, P[0]], [2, P.h]] as const) {
    ctx.fillStyle = colour;
    for (let i = 0; i <= 10; i++) ctx.fillRect(Math.round(gx + ((hx - gx) * i) / 10 - size / 2), Math.round(gy + ((hy - gy) * i) / 10 - size / 2), size, size);
  }
  const wide = y !== 0 || raised;
  const [w, h] = wide ? [13, 9] : [9, 13];
  for (const [inset, colour] of [[0, P[0]], [1, P[3]], [3, P[4]]] as const) {
    ctx.fillStyle = colour;
    ctx.fillRect(Math.round(hx - w / 2) + inset, Math.round(hy - h / 2) + inset, w - inset * 2, h - inset * 2);
  }
}
