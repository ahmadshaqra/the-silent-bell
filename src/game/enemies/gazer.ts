import { centerX, centerY } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { GAZER as T } from '../../data/tuning';
import { rankedSprite } from '../assets';
import { hurtPlayer } from '../harm';
import { beamHits, lineOfSight } from '../sight';
import type { Enemy } from '../state';
import { blockBlow, setState, type EnemyType } from './common';

const eye = (e: Enemy) => ({ x: centerX(e), y: centerY(e) - 5 });

/** An eye on a stalk that never moves, and sweeps the room with a beam. Pillars stop the beam. Shut, it can't be hurt. */
export const gazer: EnemyType = {
  update(w, e) {
    if (e.state === 'walk') {
      e.angle += T.turn * e.dir.x;
      const { x, y } = eye(e);
      e.shell = lineOfSight(w, x, y, e.angle, T.reach);
      if (beamHits(x, y, e.angle, e.shell, w.player)) hurtPlayer(w, T.burn, e, true);
      if (e.timer <= 0) setState(e, 'rest', T.shut);
    } else if (e.timer > 0) return;
    else if (e.state === 'windup') {
      w.sfx('beam');
      setState(e, 'walk', T.sweep);
    } else {
      // Opens looking well away from the player, and comes round towards them.
      const { x, y } = eye(e);
      e.dir.x = Math.random() < 0.5 ? 1 : -1;
      e.angle = Math.atan2(centerY(w.player) - y, centerX(w.player) - x) - e.dir.x * T.lead;
      setState(e, 'windup', T.windup);
    }
  },
  react(w, e, { weapon }) {
    if (e.state !== 'rest' || e.stun > 0 || weapon === 'maul' || weapon === 'blast') return undefined;
    blockBlow(w, e);
    return true;
  },
  draw(ctx, e, time) {
    const { x, y } = eye(e);
    const img = rankedSprite(e.state === 'rest' ? 'gazerShut' : `gazer${e.state === 'windup' ? (time >> 2) & 1 : 1}`, e.rank);
    drawSprite(ctx, img, centerX(e) - img.w / 2, e.y + e.h - img.h + 1, { flash: e.flash > 0 });
    if (e.state === 'walk' && e.stun === 0) drawBeam(ctx, x, y, e.angle, e.shell, time);
  },
};

export function drawBeam(ctx: Ctx, x: number, y: number, angle: number, length: number, time: number, wide = 0): void {
  for (const [size, colour] of [[5 + wide, P.m], [3 + wide, P.o], [1 + wide, P[5]]] as const) {
    ctx.fillStyle = colour;
    for (let r = 8; r < length; r += 2) {
      const shake = size > 3 && ((time >> 1) + (r >> 2)) & 1 ? 1 : 0;
      ctx.fillRect(Math.round(x + Math.cos(angle) * r - size / 2) + shake, Math.round(y + Math.sin(angle) * r - size / 2), size, size);
    }
  }
}
