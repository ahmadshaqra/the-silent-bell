import { centerX, centerY, overlaps, type Rect } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { BRIAR as T, ENEMY_STATS } from '../../data/tuning';
import { sprite } from '../assets';
import { hurtPlayer } from '../harm';
import { burst } from '../particles';
import { fireRing, fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, setState, stuns, toPlayer, type EnemyType, type Hit } from './common';

/**
 * A rose that ate an oak. It can't move, but its arms go round like the hands of a clock. When they
 * draw in, it blooms, and only then can it be hurt.
 */
export const briar: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'hover' || e.state === 'windup' ? ENEMY_STATS.briar.touch : 0),
  draw,
};

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest':
      if (playerInside(w)) wake(w, e);
      return;
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer <= 0) startSweep(e);
      return;
    case 'hover':
      return sweep(w, e);
    case 'windup':
      if (e.timer > 0) return;
      burst(w, 'petal', centerX(e), centerY(e));
      w.sfx('eye');
      return setState(e, 'gaze', T.bloom);
    case 'gaze':
      if ((T.scatter[e.phase] as readonly number[]).includes(e.timer)) scatter(w, e);
      if (e.timer <= 0) startSweep(e);
      return;
    case 'dazed':
      if (e.timer <= 0) startSweep(e);
      return;
    case 'dying':
      return die(w, e);
  }
}

/** Each sweep goes round the other way. `streak` is which. */
function startSweep(e: Enemy): void {
  e.streak = e.streak === 1 ? -1 : 1;
  setState(e, 'hover', T.sweep[e.phase]);
}

function sweep(w: World, e: Enemy): void {
  e.angle += T.spin[e.phase] * e.streak;
  for (const thorn of thorns(e)) if (overlaps(thorn, w.player)) hurtPlayer(w, T.armDamage, thorn);
  const every = T.spitEvery[e.phase];
  if (every > 0 && e.timer % every === 0 && e.timer > T.grow) spit(w, e);
  if (e.timer > 0) return;
  setState(e, 'windup', T.windup);
  w.sfx('bossWindup');
}

/** Every thorn on every arm, from the root out to as far as the arms have grown. */
function thorns(e: Enemy): Rect[] {
  if (e.state !== 'hover') return [];
  const grown = Math.min(1, (T.sweep[e.phase] - e.timer) / T.grow, e.timer / T.grow);
  const list: Rect[] = [];
  for (let arm = 0; arm < T.arms[e.phase]; arm++) {
    for (let r = T.inner; r <= T.inner + (T.reach - T.inner) * grown; r += T.thorn) {
      // The tips trail behind.
      const angle = e.angle + (arm / T.arms[e.phase]) * Math.PI * 2 - e.streak * (r / T.reach) ** 2 * 0.35;
      list.push({ x: centerX(e) + Math.cos(angle) * r - T.thorn / 2, y: centerY(e) + Math.sin(angle) * r - T.thorn / 2, w: T.thorn, h: T.thorn });
    }
  }
  return list;
}

function spit(w: World, e: Enemy): void {
  const { dir } = toPlayer(w, e);
  const aim = Math.atan2(dir.y, dir.x);
  for (const i of [-1, 0, 1]) {
    const angle = aim + i * T.fanGap;
    fireShot(w, centerX(e), centerY(e) - 4, { x: Math.cos(angle), y: Math.sin(angle) }, { speed: T.petalSpeed, damage: T.petalDamage, art: 'petal' });
  }
  w.sfx('shoot');
}

function scatter(w: World, e: Enemy): void {
  fireRing(w, e, T.ringShots, { speed: T.petalSpeed, damage: T.petalDamage, art: 'petal' });
  w.sfx('wail');
}

function react(w: World, e: Enemy, { weapon, damage }: Hit): boolean {
  if (e.state === 'dying') return true;
  const open = e.state === 'gaze' || e.state === 'dazed';
  if (!open) blockBlow(w, e);
  else if (stuns(weapon)) {
    if (e.state === 'gaze') setState(e, 'dazed', T.stunned);
    w.sfx('stun');
  } else hurtBoss(w, e, damage, T.phases);
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  const [cx, bottom] = [Math.round(centerX(e)), Math.round(e.y + e.h)];
  const vine = sprite('briarVine');
  const tip = sprite('briarThorn');
  for (const [i, { x, y, w }] of thorns(e).entries()) {
    const img = i & 1 ? tip : vine;
    drawSprite(ctx, img, x + w / 2 - img.w / 2, y + w / 2 - img.h / 2);
  }
  const shiver = e.state === 'windup' || e.state === 'shriek' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const pose = e.state === 'gaze' ? 'briarOpen' : e.state === 'dazed' || e.state === 'dying' ? 'briarTired' : 'briarShut';
  const img = sprite(pose);
  const breath = e.state === 'hover' || e.state === 'rest' ? (time >> 4) & 1 : 0;
  drawSprite(ctx, img, cx - img.w / 2 + shiver, bottom - img.h + 2 + breath, { flash: e.flash > 0 });
}
