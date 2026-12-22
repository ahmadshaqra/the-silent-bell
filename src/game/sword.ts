import { centerX, centerY, overlaps, type Rect } from '../engine/collision';
import { lerp } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { PALETTE as P } from '../data/palette';
import { SWORD as T } from '../data/tuning';
import { affectThing } from './effects';
import { hitEnemy } from './enemies';
import { popShot } from './shots';
import type { Player, World } from './state';
import type { Dir } from './types';

export const SWING_FRAMES = T.windup + T.active + T.recover;
const BASE_ANGLE: Record<Dir, number> = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
const HILT = 7;

function bladeAngle(facing: Dir, frame: number): number {
  const t = Math.min(1, Math.max(0, (frame - T.windup) / (T.active - 1)));
  const eased = 1 - (1 - t) ** 2;
  // Mirrored for left, so the swing matches the flipped sprite.
  const side = facing === 'left' ? -1 : 1;
  return BASE_ANGLE[facing] + side * lerp(T.arcFrom, T.arcTo, eased);
}

/** Hit boxes strung along the blade. Close enough together that nothing slips between them. */
function bladeBoxes(p: Player): Rect[] {
  const angle = bladeAngle(p.facing, p.timer);
  return [HILT + 1, HILT + 6, T.reach - 3].map((r) => ({
    x: centerX(p) + Math.cos(angle) * r - 5,
    y: centerY(p) - 2 + Math.sin(angle) * r - 5,
    w: 10,
    h: 10,
  }));
}

/** Runs once per frame while the player is swinging. */
export function updateSwing(w: World): void {
  const p = w.player;
  if (p.timer < T.windup || p.timer >= T.windup + T.active) return;
  const boxes = bladeBoxes(p);
  const hits = (target: Rect) => !p.struck.has(target) && boxes.some((b) => overlaps(b, target));

  const damage = w.progress.owned.has('edge') ? T.keenDamage : T.damage;
  for (const e of w.enemies) {
    if (!hits(e)) continue;
    p.struck.add(e);
    hitEnemy(w, e, { weapon: 'sword', damage, from: p });
  }
  // Grass and pots are generous targets: clipping any part of the tile will do.
  for (const t of w.room.things.filter(hits)) {
    p.struck.add(t);
    affectThing(w, t, 'sword');
  }
  w.shots = w.shots.filter((s) => {
    if (s.friendly || !hits(s)) return true;
    w.sfx('clink');
    return popShot(w, s);
  });
}

export function drawSword(ctx: Ctx, p: Player): void {
  const cx = centerX(p);
  const cy = centerY(p) - 2;
  const plot = (angle: number, from: number, to: number, size: number, colour: string) => {
    ctx.fillStyle = colour;
    for (let r = from; r <= to; r++) {
      ctx.fillRect(Math.round(cx + Math.cos(angle) * r - size / 2), Math.round(cy + Math.sin(angle) * r - size / 2), size, size);
    }
  };
  const recovering = p.timer >= T.windup + T.active;
  if (!recovering) {
    // The trail follows the tip and thins out behind the blade.
    for (let i = 8; i > 0; i--) {
      const angle = bladeAngle(p.facing, p.timer - i * 0.35);
      plot(angle, T.reach - 7 + i * 0.6, T.reach, i > 4 ? 1 : 2, i > 4 ? P.d : P.e);
    }
  }
  const angle = bladeAngle(p.facing, p.timer);
  plot(angle, HILT - 2, T.reach, 4, P[0]);
  plot(angle, HILT - 1, HILT, 2, P.g);
  plot(angle, HILT + 1, HILT + 2, 3, P.n);
  plot(angle, HILT + 3, T.reach - 1, 2, P[4]);
  plot(angle, HILT + 3, T.reach - 1, 1, P[5]);
}
