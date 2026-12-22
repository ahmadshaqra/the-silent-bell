import { centerX, centerY, moveBox, overlaps } from '../../engine/collision';
import { clamp, pick, type Vec } from '../../engine/math';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { ENEMY_STATS, FEEL, GULP as T } from '../../data/tuning';
import { sprite } from '../assets';
import { burst } from '../particles';
import { hurtPlayer } from '../player';
import { fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { ROOM_H, ROOM_W } from '../types';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, dirOf, setState, toPlayer, type EnemyType, type Hit } from './common';

/**
 * The Gulp leaps after the player, sending out a wave each time it lands, or opens its mouth and
 * drags everything in. Its hide is too thick to cut, so strike while it gapes or gets its breath
 * back. It will swallow anything, including a hook or a lit blastcap.
 */
export const gulp: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'hover' || e.state === 'windup' ? ENEMY_STATS.gulp.touch : 0),
  draw,
};

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest':
      if (playerInside(w)) wake(w, e);
      return;
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer <= 0) sit(e);
      return;
    case 'hover':
      e.facing = dirOf(toPlayer(w, e).dir);
      if (e.timer <= 0) chooseAttack(w, e);
      return;
    case 'windup':
      if (e.timer <= 0) launch(w, e);
      return;
    case 'rush':
      return leap(w, e);
    case 'gaze':
      return inhale(w, e);
    case 'dazed':
      if (e.timer <= 0) sit(e);
      return;
    case 'dying':
      return die(w, e);
  }
}

const sit = (e: Enemy) => setState(e, 'hover', T.sit[e.phase]);

function chooseAttack(w: World, e: Enemy): void {
  // Mix the attacks up, but never the same one three times running.
  const attack = Math.abs(e.streak) >= 2 ? (e.streak > 0 ? 'gaze' : 'windup') : pick(['gaze', 'windup'] as const);
  if (attack === 'windup') {
    e.streak = Math.max(0, e.streak) + 1;
    e.combo = T.leaps[e.phase];
    crouch(w, e, T.windup);
  } else {
    e.streak = Math.min(0, e.streak) - 1;
    setState(e, 'gaze', T.inhale);
    w.sfx('inhale');
  }
}

function crouch(w: World, e: Enemy, frames: number): void {
  setState(e, 'windup', frames);
  w.sfx('bossWindup');
}

/** Sets off for wherever the player is standing now, so moving away is the answer. */
function launch(w: World, e: Enemy): void {
  const margin = 18;
  const tx = clamp(centerX(w.player) - e.w / 2, margin, ROOM_W - margin - e.w);
  const ty = clamp(centerY(w.player) - e.h / 2, margin, ROOM_H - margin - e.h);
  e.dir = { x: (tx - e.x) / T.airFrames, y: (ty - e.y) / T.airFrames };
  w.sfx('swoop');
  setState(e, 'rush', T.airFrames);
}

function leap(w: World, e: Enemy): void {
  e.x += e.dir.x;
  e.y += e.dir.y;
  const t = 1 - e.timer / T.airFrames;
  e.z = Math.sin(t * Math.PI) * T.height;
  if (e.timer > 0) return;
  e.z = 0;
  land(w, e);
  if (--e.combo > 0) crouch(w, e, T.rewindup);
  else setState(e, 'dazed', T.tired[e.phase]);
}

function land(w: World, e: Enemy): void {
  w.shake = FEEL.shakeHeavy;
  w.sfx('slam');
  burst(w, 'puff', centerX(e), e.y + e.h);
  if (overlaps(e, w.player)) hurtPlayer(w, T.landDamage, e);
  for (let i = 0; i < T.waveShots; i++) {
    const angle = ((i + 0.5) / T.waveShots) * Math.PI * 2;
    const dir: Vec = { x: Math.cos(angle), y: Math.sin(angle) };
    fireShot(w, centerX(e) + dir.x * 14, centerY(e) + dir.y * 10, dir, { speed: T.waveSpeed, damage: T.waveDamage, art: 'splash', life: T.waveLife[e.phase] });
  }
}

/** Pulls the player and any planted blastcaps towards its mouth. */
function inhale(w: World, e: Enemy): void {
  const { dir, dist } = toPlayer(w, e);
  const pull = T.pull[e.phase];
  if (e.timer < T.inhale - T.gape) moveBox(w.player, -dir.x * pull, -dir.y * pull, w.room.solid);
  for (const cap of w.caps) {
    const [dx, dy] = [centerX(e) - centerX(cap), centerY(e) - centerY(cap)];
    const far = Math.hypot(dx, dy);
    moveBox(cap, (dx / far) * T.capPull, (dy / far) * T.capPull, w.room.solid);
    if (overlaps(cap, e)) return swallow(w, e, cap);
  }
  if (dist < T.biteRange) {
    w.sfx('bonk');
    hurtPlayer(w, T.biteDamage, e);
    return sit(e);
  }
  if (e.timer <= 0) sit(e);
}

function swallow(w: World, e: Enemy, cap: World['caps'][number]): void {
  w.caps = w.caps.filter((c) => c !== cap);
  burst(w, 'ember', centerX(e), centerY(e));
  w.shake = FEEL.shakeHeavy;
  w.sfx('blast');
  setState(e, 'dazed', T.stuffed);
  hurtBoss(w, e, T.capDamage, T.phases);
}

function react(w: World, e: Enemy, { weapon, damage }: Hit): boolean {
  if (e.state === 'dying') return true;
  if (e.z > 8) return false; // passes underneath
  if (weapon === 'boomerang' || weapon === 'hook') {
    if (e.state === 'gaze') {
      setState(e, 'dazed', T.stuffed);
      w.sfx('stun');
    } else if (e.state !== 'dazed') w.sfx('clink');
  } else if (e.state === 'gaze' || e.state === 'dazed') hurtBoss(w, e, damage, T.phases);
  else blockBlow(w, e);
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  const shiver = e.state === 'windup' || e.state === 'shriek' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const pose =
    e.state === 'gaze' || e.state === 'shriek' ? 'gulpOpen'
    : e.state === 'windup' ? 'gulpCrouch'
    : e.state === 'rush' ? 'gulpLeap'
    : e.state === 'dazed' || e.state === 'dying' ? 'gulpTired'
    : 'gulp';
  const img = sprite(pose);
  const breath = e.state === 'hover' || e.state === 'rest' ? (time >> 4) & 1 : 0;
  const cx = Math.round(centerX(e)) + shiver;
  drawSprite(ctx, img, cx - img.w / 2, e.y + e.h - img.h + 2 - e.z + breath, { flash: e.flash > 0 });
  if (e.state === 'gaze') drawPull(ctx, cx, Math.round(centerY(e)), e.timer);
}

/** Streaks rushing inwards, so it is clear what the open mouth is doing. */
function drawPull(ctx: Ctx, cx: number, cy: number, timer: number): void {
  ctx.fillStyle = P.e;
  for (let i = 0; i < 14; i++) {
    const angle = i * 2.4;
    const r = 24 + ((i * 17 + timer * 2.4) % 70);
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)];
    for (let k = 0; k < 4; k++) ctx.fillRect(Math.round(cx + dx * (r + k * 2)), Math.round(cy + dy * (r + k * 2)), 1, 1);
  }
}
