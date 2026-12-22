import { centerX, centerY, eject, moveBox, overlaps } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite, type Sprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { BOOMERANG, ENEMY_RECOVER, ENEMY_STATS, FEEL, SWORD } from '../../data/tuning';
import { sprite } from '../assets';
import { knockback } from '../combat';
import { burst } from '../particles';
import { dropLoot } from '../pickups';
import { hurtPlayer } from '../player';
import type { Enemy, EnemyKind, World } from '../types';
import { bossTouch, drawBoss, hurtBoss, stunBoss, updateBoss } from './boss';
import { updateCharger } from './charger';
import { setState } from './common';
import { updateShooter } from './shooter';
import { updateWanderer } from './wanderer';

const BRAINS: Record<EnemyKind, (w: World, e: Enemy) => void> = {
  wanderer: updateWanderer,
  charger: updateCharger,
  shooter: updateShooter,
  boss: updateBoss,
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
    rushes: 0,
    streak: 0,
  };
}

export function updateEnemies(w: World): void {
  for (const e of w.enemies) {
    eject(e, w.room.enemySolid);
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
    if (w.time > FEEL.roomGrace) BRAINS[e.kind](w, e);
    const damage = touchDamage(e);
    if (damage > 0 && overlaps(e, w.player)) hurtPlayer(w, damage, e);
  }
  w.enemies = w.enemies.filter((e) => e.hp > 0);
}

function touchDamage(e: Enemy): number {
  if (e.kind === 'boss') return bossTouch(e);
  return e.state === 'dazed' ? 0 : ENEMY_STATS[e.kind].touch;
}

/** Freezes an enemy in place. Stunned enemies are harmless. */
export function stunEnemy(w: World, e: Enemy): void {
  if (e.kind === 'boss') return stunBoss(w, e);
  e.stun = BOOMERANG.stunFrames;
  setState(e, 'rest', ENEMY_RECOVER);
  burst(w, 'spark', centerX(e), centerY(e));
  w.sfx('stun');
}

export function hurtEnemy(w: World, e: Enemy, damage: number): void {
  if (e.kind === 'boss') return hurtBoss(w, e, damage);
  e.hp -= damage;
  e.flash = FEEL.flashFrames;
  burst(w, 'spark', centerX(e), centerY(e));
  if (e.hp > 0) {
    e.knock = knockback(w.player, e, SWORD.knockSpeed);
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

function enemySprite(e: Enemy, time: number): Sprite {
  if (e.stun > 0) time = 0;
  const step = (time >> (e.state === 'rush' ? 2 : 3)) & 1;
  if (e.kind === 'charger') {
    const side = e.facing === 'left' || e.facing === 'right';
    return sprite(`charger${side ? 'Right' : e.facing === 'up' ? 'Up' : 'Down'}${step}`);
  }
  if (e.kind === 'shooter' && e.state === 'windup') return sprite('shooterLit');
  return sprite(e.kind + (e.kind === 'shooter' || e.state === 'walk' ? step : 0));
}

export function drawEnemy(ctx: Ctx, e: Enemy, time: number): void {
  if (e.kind === 'boss') {
    drawBoss(ctx, e, time);
    if (e.state === 'dazed') drawDizzy(ctx, centerX(e), e.y - 12, e.timer);
    return;
  }
  const img = enemySprite(e, time);
  const shiver = e.state === 'windup' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const float = e.kind === 'shooter' ? 3 + Math.round(Math.sin(time / 14) * 1.5) : 0;
  const x = centerX(e) - img.w / 2 + shiver;
  const y = e.y + e.h - img.h + 1 - float;
  drawSprite(ctx, img, x, y, { flip: e.facing === 'left', flash: e.flash > 0 });
  if (e.stun > 0) drawDizzy(ctx, centerX(e), y, e.stun);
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
