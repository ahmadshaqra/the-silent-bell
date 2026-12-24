import { centerX, centerY, eject, moveBox, overlaps } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { ARMOUR, ENEMY_RECOVER, ENEMY_STATS, FEEL, RANK, STUN, SWORD } from '../../data/tuning';
import { rankedSprite } from '../assets';
import { wears } from '../armour';
import { knockback } from '../combat';
import { hurtPlayer } from '../harm';
import { burst } from '../particles';
import { dropLoot, dropSpoils } from '../pickups';
import type { Enemy, World } from '../state';
import { isBoss, type EnemyKind } from '../types';
import { briar } from './briar';
import { charger } from './charger';
import { clay } from './clay';
import { clod } from './clod';
import { setState, stuns, type EnemyType, type Hit } from './common';
import { digger } from './digger';
import { ember } from './ember';
import { filcher } from './filcher';
import { flitter } from './flitter';
import { geode } from './geode';
import { glimmer, image } from './glimmer';
import { frostling } from './frostling';
import { gazer } from './gazer';
import { glare } from './glare';
import { gulp } from './gulp';
import { hoard } from './hoard';
import { hush } from './hush';
import { husk } from './husk';
import { king } from './king';
import { lurker } from './lurker';
import { maro } from './maro';
import { nipper } from './nipper';
import { pincer } from './pincer';
import { revenant } from './revenant';
import { rime } from './rime';
import { scorcher } from './scorcher';
import { shooter } from './shooter';
import { skein } from './skein';
import { skitter } from './skitter';
import { fist, slag } from './slag';
import { snapper } from './snapper';
import { snuffer } from './snuffer';
import { squall } from './squall';
import { still } from './still';
import { vane } from './vane';
import { wanderer } from './wanderer';
import { wisp } from './wisp';

const TYPES: Record<EnemyKind, EnemyType> = {
  wanderer, charger, shooter, lurker, flitter, husk, ember, clod, digger, skitter, fist, snapper, geode, filcher, image,
  nipper, wisp, scorcher, gazer, revenant, frostling,
  hush, gulp, rime, slag, skein, squall, snuffer, glare, vane, still, maro, briar, glimmer, hoard, pincer, king, clay,
};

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
    // Further on, nobody hangs about.
    if (!isBoss(e.kind) && (e.state === 'rest' || e.state === 'walk') && w.time % RANK.haste[e.rank] === 0 && e.timer > 1) e.timer--;
    if (w.time > FEEL.roomGrace) type.update(w, e);
    const damage = type.touch ? type.touch(e) : e.state === 'dazed' ? 0 : ENEMY_STATS[e.kind].touch;
    if (damage === 0 || !overlaps(e, w.player) || !hurtPlayer(w, damage, e, type.burns)) continue;
    if (wears(w.progress, 'thorns')) hitEnemy(w, e, { weapon: 'armour', damage: ARMOUR.thorns, from: w.player });
  }
  w.enemies = w.enemies.filter((e) => e.hp > 0);
}

/** Returns false if the blow passed straight through. */
export function hitEnemy(w: World, e: Enemy, hit: Hit): boolean {
  const reaction = TYPES[e.kind].react?.(w, e, hit);
  if (reaction !== undefined) return reaction;
  if (stuns(hit.weapon)) stunEnemy(w, e, STUN[hit.weapon]);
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
  if (TYPES[e.kind].drop) TYPES[e.kind].drop?.(w, e);
  else if (!dropSpoils(w, e.kind, centerX(e), centerY(e))) dropLoot(w, 'enemy', centerX(e), centerY(e));
  w.freeze = FEEL.killFreeze;
  w.shake = Math.max(w.shake, FEEL.shakeLight);
  w.sfx('kill');
}

/** Whether it has its feet on the floor, and so goes where the floor goes. */
export const isWalking = (e: Enemy) => !TYPES[e.kind].free;

export const castsShadow = (e: Enemy) => TYPES[e.kind].shadow?.(e) ?? true;

export function drawEnemy(ctx: Ctx, e: Enemy, w: World): void {
  const { time } = w;
  const type = TYPES[e.kind];
  let top = e.y - 12;
  if (type.draw) type.draw(ctx, e, time, w);
  else {
    const step = e.stun > 0 ? 0 : (time >> (e.state === 'rush' ? 2 : 3)) & 1;
    const img = rankedSprite(type.art?.(e, step) ?? e.kind + (e.state === 'walk' ? step : 0), e.rank);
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
