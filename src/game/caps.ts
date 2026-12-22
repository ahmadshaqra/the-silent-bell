import { centerX, centerY, touchesSolid, type Rect } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { CAPS as T, FEEL } from '../data/tuning';
import { sprite } from './assets';
import { affectThing } from './effects';
import { hitEnemy } from './enemies';
import { burst } from './particles';
import { hurtPlayer } from './player';
import type { World } from './state';
import { DIRS } from './types';

const SIZE = 10;

/** Sets a blastcap down in front of the player, or at their feet if there's no room. */
export function plantCap(w: World): boolean {
  if (w.caps.length >= T.atOnce) return false;
  const p = w.player;
  const { x, y } = DIRS[p.facing];
  const cap = { x: centerX(p) - SIZE / 2 + x * T.reach, y: centerY(p) - SIZE / 2 + y * T.reach, w: SIZE, h: SIZE, fuse: T.fuse };
  if (touchesSolid(cap, w.room.solid)) Object.assign(cap, { x: centerX(p) - SIZE / 2, y: centerY(p) - SIZE / 2 });
  w.caps.push(cap);
  w.sfx('plant');
  return true;
}

export function updateCaps(w: World): void {
  const due = w.caps.filter((c) => --c.fuse <= 0);
  w.caps = w.caps.filter((c) => c.fuse > 0);
  for (const cap of due) explode(w, cap);
}

function explode(w: World, cap: Rect): void {
  const [cx, cy] = [centerX(cap), centerY(cap)];
  const near = (r: Rect, radius: number) => {
    // Distance to the nearest edge, so big targets are as easy to catch as they look.
    const dx = Math.max(r.x - cx, 0, cx - r.x - r.w);
    const dy = Math.max(r.y - cy, 0, cy - r.y - r.h);
    return Math.hypot(dx, dy) < radius;
  };
  for (const t of w.room.things) if (near(t, T.radius)) affectThing(w, t, 'blast');
  for (const e of w.enemies) if (near(e, T.radius)) hitEnemy(w, e, { weapon: 'blast', damage: T.damage, from: cap });
  if (near(w.player, T.selfRadius)) hurtPlayer(w, T.selfDamage, cap);
  for (const name of ['puff', 'ember', 'rubble'] as const) burst(w, name, cx, cy);
  w.shake = Math.max(w.shake, FEEL.shakeHeavy);
  w.sfx('blast');
}

export function drawCap(ctx: Ctx, cap: World['caps'][number]): void {
  // Flickers faster as the fuse runs down.
  const flash = cap.fuse < T.fuse * 0.75 && (cap.fuse >> (cap.fuse < 25 ? 1 : 3)) % 2 === 0;
  const img = sprite('caps');
  drawSprite(ctx, img, centerX(cap) - img.w / 2, cap.y + cap.h - img.h + 1, { flash });
}
