import { centerX, centerY } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { TERRAIN } from '../data/legend';
import { GLASS as T } from '../data/tuning';
import { sprite } from './assets';
import { fallShort } from './moves';
import { burst } from './particles';
import type { World } from './state';
import type { RoomDef } from './types';

/** A pane of floor. Counts down to breaking while it is above zero, and up to being whole again below. */
export interface Pane {
  tx: number;
  ty: number;
  timer: number;
}

export function findGlass(def: RoomDef): Pane[] {
  return def.terrain.flatMap((row, ty) => [...row].flatMap((ch, tx) => (TERRAIN[ch].brittle ? [{ tx, ty, timer: 0 }] : [])));
}

/** Glass cracks underfoot, gives way, and grows back. Nobody can fall while they are off the ground. */
export function updateGlass(w: World): void {
  const p = w.player;
  const [tx, ty] = [Math.floor(centerX(p) / 16), Math.floor(centerY(p) / 16)];
  const grounded = p.state !== 'dash' && p.state !== 'hook';
  for (const pane of w.room.glass) {
    const [x, y] = [pane.tx * 16 + 8, pane.ty * 16 + 8];
    const stoodOn = grounded && pane.tx === tx && pane.ty === ty;
    if (pane.timer > 0 && --pane.timer === 0) {
      pane.timer = -T.gone;
      burst(w, 'glass', x, y);
      w.sfx('shatter');
    } else if (pane.timer < 0) pane.timer++;
    else if (stoodOn && pane.timer === 0) {
      pane.timer = T.hold;
      w.sfx('crackle');
    }
    if (stoodOn && pane.timer < 0) fallShort(w, p);
  }
}

export function drawGlass(ctx: Ctx, { room }: World): void {
  for (const { tx, ty, timer } of room.glass) {
    // Growing back, it closes in from the corners.
    const pose = timer === 0 ? 'glass' : timer > T.hold / 2 ? 'glassCracked' : timer > 0 ? 'glassBroken' : timer > -30 ? 'glassForming' : '';
    if (pose) drawSprite(ctx, sprite(pose), tx * 16, ty * 16);
  }
}
