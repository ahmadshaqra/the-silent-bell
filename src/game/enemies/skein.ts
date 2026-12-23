import { centerX, centerY, overlaps } from '../../engine/collision';
import { clamp } from '../../engine/math';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { ENEMY_STATS, FEEL, SKEIN as T } from '../../data/tuning';
import { sprite } from '../assets';
import { burst } from '../particles';
import { hurtPlayer } from '../player';
import { fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { ROOM_H, ROOM_W } from '../types';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, createEnemy, driftEnemy, setState, toPlayer, type EnemyType, type Hit } from './common';

/**
 * Mother Skein drops on the player from the dark, then hangs over the gap in the middle of the room
 * on a single thread. Cut the thread from across the gap and she lands on her back on the island,
 * where only a leap will reach her.
 */
export const skein: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'walk' ? ENEMY_STATS.skein.touch : 0),
  draw,
};

/** The middle of the island. */
const HOME = { x: ROOM_W / 2, y: ROOM_H / 2 };

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest':
      if (playerInside(w)) wake(w, e);
      return;
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer > 0) return;
      if (e.phase > 0) callBrood(w);
      e.combo = T.pounces[e.phase];
      return climb(e);
    case 'vanish':
      e.z = Math.min(T.height, e.z + T.climb);
      if (e.timer <= 0) setState(e, 'hover', T.lurk[e.phase]);
      return;
    case 'hover':
      return e.combo > 0 ? stalk(w, e) : takeThread(w, e);
    case 'windup':
      if (e.timer <= 0) setState(e, 'rush', T.fall);
      return;
    case 'rush':
      e.z = T.height * Math.max(0, e.timer / T.fall);
      if (e.timer <= 0) land(w, e);
      return;
    case 'walk':
      if (e.timer <= 0) climb(e);
      return;
    case 'cast':
      return hang(w, e);
    case 'dazed':
      e.z = Math.max(0, e.z - T.drop);
      if (e.timer > 0) return;
      e.combo = T.pounces[e.phase];
      return climb(e);
    case 'dying':
      for (const other of w.enemies) if (other !== e) other.hp = 0;
      return die(w, e);
  }
}

const climb = (e: Enemy) => setState(e, 'vanish', T.height / T.climb);

/** Overhead and out of sight. Only her shadow shows where she is. */
function stalk(w: World, e: Enemy): void {
  const { dir, dist } = toPlayer(w, e);
  if (dist > 2) driftEnemy(e, dir, Math.min(dist, T.speed[e.phase]));
  if (e.timer > 0 || dist > T.reach) return;
  e.combo--;
  w.sfx('windup');
  setState(e, 'windup', T.windup[e.phase]);
}

function land(w: World, e: Enemy): void {
  e.z = 0;
  w.shake = FEEL.shakeHeavy;
  w.sfx('slam');
  burst(w, 'puff', centerX(e), e.y + e.h);
  if (overlaps(e, w.player)) hurtPlayer(w, T.pounceDamage, e);
  setState(e, 'walk', T.landed[e.phase]);
}

/** Crosses to the middle, then lets herself down on a thread. */
function takeThread(w: World, e: Enemy): void {
  const [dx, dy] = [HOME.x - centerX(e), HOME.y - centerY(e)];
  const dist = Math.hypot(dx, dy);
  if (dist > 1) return void driftEnemy(e, { x: dx / dist, y: dy / dist }, Math.min(dist, T.speed[e.phase] * 1.5));
  w.sfx('bossWindup');
  setState(e, 'cast', T.hang[e.phase]);
}

function hang(w: World, e: Enemy): void {
  e.z = Math.max(T.dangle, e.z - T.lower);
  e.x = HOME.x - e.w / 2 + Math.sin(w.time / 22) * T.swing;
  if (e.z === T.dangle && e.timer % T.volleyEvery[e.phase] === 0 && e.timer > 0) spit(w, e);
  if (e.timer > 0) return;
  e.combo = T.pounces[e.phase];
  climb(e);
}

function spit(w: World, e: Enemy): void {
  const { dir } = toPlayer(w, e);
  const aim = Math.atan2(dir.y, dir.x);
  const spread = 1 + e.phase;
  for (let i = -spread; i <= spread; i++) {
    const angle = aim + i * T.fanGap;
    fireShot(w, centerX(e), centerY(e) - e.z / 2, { x: Math.cos(angle), y: Math.sin(angle) }, { speed: T.shotSpeed, damage: T.shotDamage, art: 'web' });
  }
  w.sfx('shoot');
}

/** Little ones, one to a corner, as long as there aren't too many already. */
function callBrood(w: World): void {
  const corners = [[2, 2], [13, 2], [2, 10], [13, 10]] as const;
  const room = T.brood - (w.enemies.length - 1);
  for (const [tx, ty] of corners.slice(0, Math.max(0, room))) w.enemies.push(createEnemy('skitter', tx, ty));
}

function react(w: World, e: Enemy, { damage, weapon }: Hit): boolean {
  if (e.state === 'dying') return true;
  if (e.state === 'cast' && e.z <= T.dangle + 4) {
    // Anything that gets this far cuts the thread.
    w.sfx('cut');
    w.freeze = FEEL.killFreeze;
    burst(w, 'spark', centerX(e), centerY(e) - e.z);
    e.x = HOME.x - e.w / 2;
    setState(e, 'dazed', T.exposed[e.phase]);
    return true;
  }
  if (e.z > 8) return false;
  if (e.state === 'dazed' && weapon !== 'boomerang' && weapon !== 'hook') hurtBoss(w, e, damage, T.phases);
  else blockBlow(w, e);
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  // Far enough up, she is part of the dark.
  if (e.z > T.unseen) return;
  const [cx, base] = [Math.round(centerX(e)), Math.round(e.y + e.h - e.z)];
  const flipped = e.state === 'dazed' || e.state === 'dying';
  const img = sprite(flipped ? 'skeinBelly' : 'skein');
  const top = base - img.h + 2;
  if (e.state === 'cast') {
    ctx.fillStyle = P[0];
    ctx.fillRect(cx - 1, -20, 3, top + 22);
    ctx.fillStyle = P[5];
    ctx.fillRect(cx, -20, 1, top + 22);
  }
  drawLegs(ctx, cx, top + (flipped ? 14 : 12), e, time);
  drawSprite(ctx, img, cx - img.w / 2, top, { flash: e.flash > 0 });
}

/** Eight legs, each a thigh and a shin, that paddle at the air when she is on her back. */
function drawLegs(ctx: Ctx, cx: number, cy: number, e: Enemy, time: number): void {
  const flailing = e.state === 'dazed' || e.state === 'cast';
  for (const [size, colour] of [[4, P[0]], [2, e.flash > 0 ? P[5] : P.q]] as const) {
    ctx.fillStyle = colour;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const kick = Math.sin(time / (flailing ? 5 : 9) + i * 1.7 + side) * (flailing ? 3 : 1);
        const [hx, hy] = [cx + side * 8, cy - 3 + i * 3];
        const [kx, ky] = [cx + side * (19 + (i % 3)), cy - 13 + i * 7 + kick];
        const [fx, fy] = [cx + side * (25 - Math.abs(i - 1.5) * 2), clamp(ky + (e.state === 'dazed' ? -7 : 9), cy - 24, cy + 16)];
        line(ctx, hx, hy, kx, ky, size);
        line(ctx, kx, ky, fx, fy, size);
      }
    }
  }
}

function line(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, size: number): void {
  const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
  for (let i = 0; i <= steps; i++) {
    ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / steps - size / 2), Math.round(y0 + ((y1 - y0) * i) / steps - size / 2), size, size);
  }
}
