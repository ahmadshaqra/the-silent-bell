import { centerX, centerY } from '../../engine/collision';
import { pick } from '../../engine/math';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { LURKER as T } from '../../data/tuning';
import { rankedSprite } from '../assets';
import { fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { setState, toPlayer, type EnemyType } from './common';

const isUp = (e: Enemy) => e.state === 'walk' || e.stun > 0;

/** Swims unseen, bubbles, then surfaces near the player to spit. It can only be hit while it is up. */
export const lurker: EnemyType = {
  update,
  free: true,
  touch: (e) => (isUp(e) ? 1 : 0),
  react: (_, e) => (isUp(e) ? undefined : false),
  shadow: () => false,
  draw(ctx, e, time) {
    const [cx, cy] = [Math.round(centerX(e)), Math.round(centerY(e))];
    if (isUp(e)) {
      const img = rankedSprite(e.stun === 0 && Math.abs(e.timer - T.spitAt) < 9 ? 'lurkerSpit' : `lurker${(time >> 4) & 1}`, e.rank);
      drawSprite(ctx, img, cx - img.w / 2, cy - 9, { flash: e.flash > 0 });
    } else if (e.state === 'windup') {
      ctx.fillStyle = P[5];
      for (let i = 0; i < 4; i++) ctx.fillRect(cx - 6 + i * 4, cy + 3 - ((time + i * 5) % 12), 2, 2);
    }
  },
};

function update(w: World, e: Enemy): void {
  if (e.state === 'walk') {
    if (e.phase === 0 && e.timer <= T.spitAt) {
      e.phase = 1;
      const { dir } = toPlayer(w, e);
      fireShot(w, centerX(e), centerY(e) - 4, dir, { speed: T.shotSpeed, damage: T.shotDamage, art: 'splash' });
      w.sfx('shoot');
    }
    if (e.timer <= 0) setState(e, 'rest', T.sunk);
  } else if (e.timer > 0) return;
  else if (e.state === 'windup') {
    e.phase = 0;
    setState(e, 'walk', T.up);
  }
  else {
    surfaceNear(w, e);
    w.sfx('bubble');
    setState(e, 'windup', T.bubbles);
  }
}

/** Picks one of the closest pieces of water to the player, but not right under their nose. */
function surfaceNear(w: World, e: Enemy): void {
  const spots = w.room.def.terrain.flatMap((row, ty) =>
    [...row].flatMap((ch, tx) => {
      if (ch !== '~') return [];
      const [x, y] = [tx * 16 + 8 - e.w / 2, ty * 16 + 8 - e.h / 2];
      const [travel, dist] = [Math.hypot(x - e.x, y - e.y), Math.hypot(x - w.player.x, y - w.player.y)];
      const taken = w.enemies.some((other) => other !== e && Math.hypot(other.x - x, other.y - y) < 16);
      return travel > T.roam || dist < T.tooClose || taken ? [] : [{ x, y, dist }];
    }),
  );
  const { x, y } = spots.length > 0 ? pick(spots.sort((a, b) => a.dist - b.dist).slice(0, 3)) : e;
  Object.assign(e, { x, y });
}
