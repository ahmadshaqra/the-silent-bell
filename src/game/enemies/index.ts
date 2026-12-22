import { centerX, centerY, eject, moveBox, overlaps } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { ENEMY_RECOVER, ENEMY_STATS, FEEL, STUN, SWORD } from '../../data/tuning';
import { sprite } from '../assets';
import { knockback } from '../combat';
import { burst } from '../particles';
import { dropLoot } from '../pickups';
import { hurtPlayer } from '../player';
import type { Enemy, World } from '../state';
import type { EnemyKind } from '../types';
import { charger } from './charger';
import { setState, type EnemyType, type Hit } from './common';
import { flitter } from './flitter';
import { gulp } from './gulp';
import { hush } from './hush';
import { husk } from './husk';
import { lurker } from './lurker';
import { maro } from './maro';
import { rime } from './rime';
import { shooter } from './shooter';
import { wanderer } from './wanderer';

const TYPES: Record<EnemyKind, EnemyType> = {
  wanderer, charger, shooter, lurker, flitter, husk, hush, gulp, rime, maro,
};

export function createEnemy(kind: EnemyKind, tx: number, ty: number): Enemy {
  const { w, h, hp } = ENEMY_STATS[kind];
  return {
    kind,
    x: tx * 16 + 8 - w / 2,
    y: ty * 16 + 8 - h / 2,
    w,
    h,
    hp,
    state: 'rest',
    timer: 20 + Math.random() * 60,
    dir: { x: 1, y: 0 },
    facing: 'down',
    flash: 0,
    stun: 0,
    knock: { x: 0, y: 0 },
    knockTime: 0,
    phase: 0,
    combo: 0,
    streak: 0,
    z: 0,
    shell: 0,
  };
}

export function updateEnemies(w: World): void {
  for (const e of w.enemies) {
    const type = TYPES[e.kind];
    if (!type.free) eject(e, w.room.enemySolid);
    if (e.flash > 0) e.flash--;
    if (e.knockTime > 0) {
      e.knockTime--;
      moveBox(e, e.knock.x, e.knock.y, w.room.enemySolid);
      e.knock.x *= FEEL.knockFriction;
      e.knock.y *= FEEL.knockFriction;
      continue;
    }
    if (e.stun > 0) {
      e.stun--;
      continue;
    }
    e.timer--;
    if (w.time > FEEL.roomGrace) type.update(w, e);
    const damage = type.touch ? type.touch(e) : e.state === 'dazed' ? 0 : ENEMY_STATS[e.kind].touch;
    if (damage > 0 && overlaps(e, w.player)) hurtPlayer(w, damage, e);
  }
  w.enemies = w.enemies.filter((e) => e.hp > 0);
}

/** Returns false if the blow passed straight through. */
export function hitEnemy(w: World, e: Enemy, hit: Hit): boolean {
  const reaction = TYPES[e.kind].react?.(w, e, hit);
  if (reaction !== undefined) return reaction;
  if (hit.weapon === 'boomerang' || hit.weapon === 'hook') stunEnemy(w, e, STUN[hit.weapon]);
  else hurtEnemy(w, e, hit);
  return true;
}

/** Freezes an enemy in place. Stunned enemies are harmless. */
function stunEnemy(w: World, e: Enemy, frames: number): void {
  e.stun = frames;
  setState(e, 'rest', ENEMY_RECOVER);
  burst(w, 'spark', centerX(e), centerY(e));
  w.sfx('stun');
}

function hurtEnemy(w: World, e: Enemy, { damage, from }: Hit): void {
  e.hp -= damage;
  e.flash = FEEL.flashFrames;
  burst(w, 'spark', centerX(e), centerY(e));
  if (e.hp > 0) {
    e.knock = knockback(from, e, TYPES[e.kind].free ? 0 : SWORD.knockSpeed);
    e.knockTime = SWORD.knockFrames;
    // Getting hit breaks whatever it was doing, including a wind-up.
    setState(e, 'rest', ENEMY_RECOVER);
    w.freeze = FEEL.hitFreeze;
    w.sfx('hit');
    return;
  }
  burst(w, 'puff', centerX(e), centerY(e));
  dropLoot(w, 'enemy', centerX(e), centerY(e));
  w.freeze = FEEL.killFreeze;
  w.shake = Math.max(w.shake, FEEL.shakeLight);
  w.sfx('kill');
}

export const castsShadow = (e: Enemy) => TYPES[e.kind].shadow?.(e) ?? true;

export function drawEnemy(ctx: Ctx, e: Enemy, time: number): void {
  const type = TYPES[e.kind];
  let top = e.y - 12;
  if (type.draw) type.draw(ctx, e, time);
  else {
    const step = e.stun > 0 ? 0 : (time >> (e.state === 'rush' ? 2 : 3)) & 1;
    const img = sprite(type.art?.(e, step) ?? e.kind + (e.state === 'walk' ? step : 0));
    const shiver = e.state === 'windup' ? ((time >> 1) & 1) * 2 - 1 : 0;
    top = e.y + e.h - img.h + 1 - (type.lift?.(e, time) ?? 0);
    drawSprite(ctx, img, centerX(e) - img.w / 2 + shiver, top, { flip: e.facing === 'left', flash: e.flash > 0 });
  }
  if (e.stun > 0 || (type.draw && e.state === 'dazed')) drawDizzy(ctx, centerX(e), top, e.stun || e.timer);
}

/** Stars circling overhead. They blink faster as the stun wears off. */
function drawDizzy(ctx: Ctx, cx: number, top: number, left: number): void {
  if (left < 40 && (left >> 2) & 1) return;
  for (let i = 0; i < 3; i++) {
    const angle = left / 9 + (i * Math.PI * 2) / 3;
    ctx.fillStyle = i ? P.o : P[5];
    ctx.fillRect(Math.round(cx + Math.cos(angle) * 7) - 1, Math.round(top + Math.sin(angle) * 2) - 1, 2, 2);
  }
}
