import { centerX, centerY } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { ENEMY_STATS, STILL as T } from '../../data/tuning';
import { ghost, sprite } from '../assets';
import { dropHazard } from '../hazards';
import { burst } from '../particles';
import { fireRing, fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { ROOM_H, ROOM_W, type Dir } from '../types';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, dirOf, driftEnemy, setState, stuns, toPlayer, type EnemyType, type Hit } from './common';

/**
 * Whatever is left when nothing is allowed to end. It wears Fenn's shape and moves as Fenn moves, on the other side
 * of the room, and gives back every blow. It only opens itself when it forgets to copy, and comes over to finish it.
 */
export const still: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'rush' ? T.strikeDamage : e.state === 'hover' || e.state === 'windup' ? ENEMY_STATS.still.touch : 0),
  draw,
};

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest':
      if (playerInside(w)) wake(w, e);
      return;
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer <= 0) copy(e);
      return;
    case 'hover':
      return mirror(w, e);
    case 'windup':
      if (e.timer > T.aimLock) aim(w, e);
      if (e.timer > 0) return;
      w.sfx('lunge');
      return setState(e, 'rush', T.strikeFrames);
    case 'rush':
      return strike(w, e);
    case 'dazed':
      if (e.timer > 0) return;
      fireRing(w, e, T.shards, { speed: T.shardSpeed, damage: T.shardDamage, art: 'shard' });
      w.sfx('shatter');
      return copy(e);
    case 'dying':
      return die(w, e);
  }
}

const copy = (e: Enemy) => setState(e, 'hover', T.copy[e.phase]);

const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' };

/** Keeps to the far side of the room, the same distance from the middle. Later on it is upside down as well. */
function mirror(w: World, e: Enemy): void {
  const p = w.player;
  const over = e.phase > 0;
  const [dx, dy] = [ROOM_W - centerX(p) - centerX(e), (over ? ROOM_H - centerY(p) : centerY(p)) - centerY(e)];
  const dist = Math.hypot(dx, dy);
  if (dist > 1) driftEnemy(e, { x: dx / dist, y: dy / dist }, Math.min(dist, T.speed));
  // Set down after moving, which would turn it to face the way it went.
  e.facing = over || p.facing === 'left' || p.facing === 'right' ? OPPOSITE[p.facing] : p.facing;
  if ((p.state === 'swing' || p.state === 'spin' || p.state === 'lunge') && p.timer === 1) giveBack(w, e);
  if (e.phase > 1 && e.timer % T.icicleEvery === 0) dropHazard(w, 'icicle', centerX(p), centerY(p));
  if (e.timer > 0) return;
  e.combo = T.strikes[e.phase];
  w.sfx('bossWindup');
  setState(e, 'windup', T.windup);
}

/** A swing at nothing comes back as something. */
function giveBack(w: World, e: Enemy): void {
  const { dir } = toPlayer(w, e);
  fireShot(w, centerX(e), centerY(e), dir, { speed: T.answerSpeed, damage: T.shardDamage, art: 'shard' });
  w.sfx('swing');
}

function aim(w: World, e: Enemy): void {
  e.dir = toPlayer(w, e).dir;
  e.facing = dirOf(e.dir);
}

function strike(w: World, e: Enemy): void {
  if (!driftEnemy(e, e.dir, T.strikeSpeed[e.phase]) && e.timer > 0) return;
  if (--e.combo > 0) {
    w.sfx('windup');
    return setState(e, 'windup', T.rewindup);
  }
  w.sfx('crackle');
  burst(w, 'glass', centerX(e), centerY(e));
  setState(e, 'dazed', T.exposed[e.phase]);
}

function react(w: World, e: Enemy, { damage, weapon }: Hit): boolean {
  if (e.state === 'dying') return true;
  if (e.state !== 'dazed' || stuns(weapon) || damage === 0) blockBlow(w, e);
  else hurtBoss(w, e, damage, T.phases);
  return true;
}

const ART: Record<Dir, string> = { up: 'Up', down: 'Down', left: 'Right', right: 'Right' };

function draw(ctx: Ctx, e: Enemy, time: number): void {
  const flip = e.facing === 'left';
  const dashing = e.state === 'rush';
  const down = e.state === 'dazed' || e.state === 'dying';
  const pose = down ? 'winterDown0' : `winter${dashing ? 'Dash' : ''}${ART[e.facing]}${dashing ? '' : (time >> 3) & 1}`;
  const img = sprite(pose);
  const shiver = e.state === 'windup' || e.state === 'shriek' || (down && e.timer < 40) ? ((time >> 1) & 1) * 2 - 1 : 0;
  const [left, top] = [Math.round(centerX(e) - img.w / 2) + shiver, Math.round(e.y + e.h) - img.h + 1];
  if (dashing) for (const i of [2, 1]) ctx.drawImage(ghost(pose, P.e, flip, i > 1), Math.round(left - e.dir.x * i * 11), Math.round(top - e.dir.y * i * 11));
  drawSprite(ctx, img, left, top, { flip, flash: e.flash > 0 || (e.state === 'windup' && e.timer <= T.aimLock) });
  if (!down) drawFrost(ctx, Math.round(centerX(e)), Math.round(e.y + e.h) - 8, time);
}

/** Ice turns slowly round it for as long as it can't be hurt. */
function drawFrost(ctx: Ctx, cx: number, cy: number, time: number): void {
  for (let i = 0; i < 10; i++) {
    const angle = time / 45 + (i / 10) * Math.PI * 2;
    ctx.fillStyle = i % 3 ? P.e : P[5];
    ctx.fillRect(Math.round(cx + Math.cos(angle) * 15) - 1, Math.round(cy + Math.sin(angle) * 13) - 1, 2, 2);
  }
}
