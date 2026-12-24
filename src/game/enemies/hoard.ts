import { centerX, centerY, overlaps } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { ENEMY_STATS, FEEL, HOARD as T } from '../../data/tuning';
import { sprite } from '../assets';
import { hurtPlayer } from '../harm';
import { burst } from '../particles';
import { spawnPickup } from '../pickups';
import { fireRing, fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { die, hurtBoss, leapAt, playerInside, soar, wake } from './boss';
import { blockBlow, createEnemy, setState, stuns, type EnemyType, type Hit } from './common';

/**
 * The Merrow's strongbox, which got lonely. It jumps on people a few times, then throws its lid back
 * and lets fly. Its lid is the only part of it that isn't oak and iron.
 */
export const hoard: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'hover' || e.state === 'windup' ? ENEMY_STATS.hoard.touch : 0),
  draw,
};

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest':
      if (playerInside(w)) wake(w, e);
      return;
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer > 0) return;
      if (e.phase === 1) callThieves(w);
      return setState(e, 'hover', T.sit[e.phase]);
    case 'hover':
      if (e.timer > 0) return;
      e.combo = T.leaps[e.phase];
      return crouch(w, e, T.windup);
    case 'windup':
      if (e.timer <= 0) leapAt(w, e, T.airFrames);
      return;
    case 'rush':
      if (soar(e, T.airFrames, T.height)) land(w, e);
      return;
    case 'gaze':
      return pour(w, e);
    case 'dazed':
      if (e.timer <= 0) setState(e, 'hover', T.sit[e.phase]);
      return;
    case 'dying':
      return die(w, e);
  }
}

function crouch(w: World, e: Enemy, frames: number): void {
  setState(e, 'windup', frames);
  w.sfx('bossWindup');
}

function land(w: World, e: Enemy): void {
  w.shake = FEEL.shakeHeavy;
  w.sfx('slam');
  burst(w, 'puff', centerX(e), e.y + e.h);
  if (overlaps(e, w.player)) hurtPlayer(w, T.landDamage, e);
  fireRing(w, e, T.ringShots, { speed: T.coinSpeed, damage: T.coinDamage, art: 'gold', life: T.ringLife[e.phase] });
  if (--e.combo > 0) return crouch(w, e, T.rewindup);
  setState(e, 'gaze', T.open[e.phase]);
  w.sfx('chest');
}

/** Coins fly out in a spiral, with gaps to stand in. */
function pour(w: World, e: Enemy): void {
  if (e.timer % T.every[e.phase] === 0) {
    e.angle += T.turn;
    fireShot(w, centerX(e), centerY(e) - 6, { x: Math.cos(e.angle), y: Math.sin(e.angle) }, { speed: T.coinSpeed, damage: T.coinDamage, art: 'gold' });
    if (e.timer % (T.every[e.phase] * 2) === 0) w.sfx('coin');
  }
  if (e.timer <= 0) setState(e, 'dazed', T.tired);
}

function callThieves(w: World): void {
  for (let i = 0; i < T.thieves; i++) w.enemies.push(createEnemy('filcher', i ? 13 : 2, 2, w.room.def));
}

/** Something thrown under the lid keeps it from closing. Every blow that lands shakes a coin loose. */
function react(w: World, e: Enemy, { weapon, damage }: Hit): boolean {
  if (e.state === 'dying') return true;
  if (e.z > 8) return false; // passes underneath
  const open = e.state === 'gaze' || e.state === 'dazed';
  if (!open) blockBlow(w, e);
  else if (stuns(weapon)) {
    if (e.state === 'gaze') setState(e, 'dazed', T.jammed);
    w.sfx('stun');
  } else {
    hurtBoss(w, e, damage, T.phases);
    spawnPickup(w, 'coin', centerX(e) + (Math.random() - 0.5) * 30, e.y + e.h + 6);
  }
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  const shiver = e.state === 'windup' || e.state === 'shriek' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const pose =
    e.state === 'rest' ? 'hoardShut'
    : e.state === 'gaze' || e.state === 'shriek' ? 'hoardOpen'
    : e.state === 'dazed' || e.state === 'dying' ? 'hoardTired'
    : e.state === 'windup' ? 'hoardCrouch'
    : 'hoard';
  const img = sprite(pose);
  drawSprite(ctx, img, centerX(e) - img.w / 2 + shiver, e.y + e.h - img.h + 2 - e.z, { flash: e.flash > 0 });
}
