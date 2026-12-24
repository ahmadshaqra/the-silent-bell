import { centerX, centerY, overlaps, type Rect } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { ENEMY_STATS, KING as T } from '../../data/tuning';
import { sprite } from '../assets';
import { hurtPlayer } from '../harm';
import { burst } from '../particles';
import { fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { ROOM_H, ROOM_W } from '../types';
import { die, hurtBoss, playerInside, wake } from './boss';
import { createEnemy, driftEnemy, setState, toPlayer, type EnemyType, type Hit } from './common';

/**
 * A king who was buried with a ring of candles and has never been able to sleep for the light. Each blow puts one
 * of them out. Once it is dark he can sit down, and only then can he be hurt.
 */
export const king: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'hover' || e.state === 'cast' ? ENEMY_STATS.king.touch : 0),
  shadow: (e) => e.state !== 'vanish',
  draw,
};

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest':
      if (playerInside(w)) wake(w, e);
      return;
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer <= 0) lightUp(w, e);
      return;
    case 'hover':
      circle(w, e);
      driftEnemy(e, toPlayer(w, e).dir, T.pace[e.phase]);
      if (e.timer > 0) return;
      w.sfx('windup');
      return setState(e, 'cast', T.lift);
    case 'cast':
      circle(w, e);
      if (e.timer <= 0) hurl(w, e);
      return;
    case 'dazed':
      if (e.timer <= 0) leave(w, e);
      return;
    case 'vanish':
      if (e.timer <= 0) arrive(w, e);
      return;
    case 'dying':
      return die(w, e);
  }
}

/** `combo` is how many candles are still burning. */
function lightUp(w: World, e: Enemy): void {
  e.combo = T.candles[e.phase];
  w.sfx('burn');
  setState(e, 'hover', T.throwEvery[e.phase]);
}

/** Where each of his candles is. They breathe in and out as they go round, so that there is a way in between them. */
function candles(e: Enemy): Rect[] {
  if (e.state !== 'hover' && e.state !== 'cast') return [];
  const reach = T.near + (T.far - T.near) * (0.5 - 0.5 * Math.cos((e.streak / T.breath) * Math.PI * 2));
  return Array.from({ length: e.combo }, (_, i) => {
    const angle = e.angle + (i / e.combo) * Math.PI * 2;
    return { x: centerX(e) + Math.cos(angle) * reach - 3, y: centerY(e) + Math.sin(angle) * reach * 0.8 - 3, w: 6, h: 6 };
  });
}

function circle(w: World, e: Enemy): void {
  e.angle += T.spin[e.phase];
  e.streak++;
  for (const candle of candles(e)) if (overlaps(candle, w.player)) hurtPlayer(w, T.candleDamage, candle);
}

function hurl(w: World, e: Enemy): void {
  fireShot(w, centerX(e), centerY(e), toPlayer(w, e).dir, { speed: T.throwSpeed, damage: T.candleDamage, art: 'candle' });
  w.sfx('shoot');
  setState(e, 'hover', T.throwEvery[e.phase]);
  snuff(w, e);
}

/** One candle fewer. */
function snuff(w: World, e: Enemy): void {
  if (--e.combo > 0) return;
  w.sfx('melt');
  setState(e, 'dazed', T.weary[e.phase]);
}

/** Goes down through the floor, and comes up as far from the player as he can get. */
function leave(w: World, e: Enemy): void {
  burst(w, 'puff', centerX(e), centerY(e));
  w.sfx('vanish');
  setState(e, 'vanish', T.gone);
}

function arrive(w: World, e: Enemy): void {
  const away = (at: number, size: number) => (at < size / 2 ? size * 0.74 : size * 0.26);
  e.x = away(centerX(w.player), ROOM_W) - e.w / 2;
  e.y = away(centerY(w.player), ROOM_H) - e.h / 2;
  burst(w, 'puff', centerX(e), centerY(e));
  if (e.phase > 0) summon(w);
  lightUp(w, e);
}

/** His household gets up when he does. */
function summon(w: World): void {
  const up = w.enemies.filter((o) => o.kind === 'husk').length;
  for (let i = up; i < T.household; i++) {
    const risen = createEnemy('husk', i ? 12 : 3, 6, w.room.def);
    burst(w, 'rubble', centerX(risen), centerY(risen));
    w.enemies.push(risen);
  }
}

function react(w: World, e: Enemy, { damage }: Hit): boolean {
  if (e.state === 'vanish') return false;
  if (e.state === 'dazed') {
    if (damage > 0) hurtBoss(w, e, damage, T.phases);
  } else if (e.state === 'hover' || e.state === 'cast') {
    const [candle] = candles(e);
    burst(w, 'steam', candle.x + 3, candle.y + 3);
    w.sfx('clink');
    snuff(w, e);
  }
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  if (e.state === 'vanish') return;
  const down = e.state === 'dazed' || e.state === 'dying';
  const img = sprite(down ? 'kingDown' : e.state === 'cast' || e.state === 'shriek' ? 'kingCast' : 'king');
  const lift = down || e.state === 'rest' ? 0 : 3 + Math.round(Math.sin(time / 15) * 2);
  const all = candles(e);
  const light = (c: Rect) => drawSprite(ctx, sprite(`candle${(time >> 3) & 1}`), c.x - 1, c.y - 1);
  all.filter((c) => c.y + 3 < centerY(e)).forEach(light);
  drawSprite(ctx, img, centerX(e) - img.w / 2, e.y + e.h - img.h + 2 - lift, { flash: e.flash > 0 });
  all.filter((c) => c.y + 3 >= centerY(e)).forEach(light);
}
