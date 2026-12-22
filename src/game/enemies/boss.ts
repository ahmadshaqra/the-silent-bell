import { centerX, centerY } from '../../engine/collision';
import { normalize, pick } from '../../engine/math';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { BOSS as T, ENEMY_STATS, FEEL } from '../../data/tuning';
import { sprite } from '../assets';
import { burst } from '../particles';
import { placeVoice } from '../pickups';
import { BOSS_FLAG } from '../save';
import { fireShot } from '../shots';
import type { Enemy, World } from '../types';
import { moveEnemy, setState, toPlayer } from './common';

/**
 * The Hush hovers behind its wings, then either swoops or opens its eye. It can only be hurt while
 * its eye is open or while it is dazed from hitting a wall. Phase 2 starts at `T.phase2Hp`.
 */
export function updateBoss(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest': // asleep until the player is well inside
      if (w.player.x > T.wakeX) {
        setShutters(w, false);
        shriek(w, e);
      }
      return;
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer <= 0) startHover(e);
      return;
    case 'hover':
      return hover(w, e);
    case 'windup':
      // The aim locks shortly before launch, which is the moment to dodge.
      if (e.timer > T.aimLock) e.dir = toPlayer(w, e).dir;
      if (e.timer <= 0) {
        w.sfx('swoop');
        setState(e, 'rush', T.rushFrames);
      }
      return;
    case 'rush':
      return rush(w, e);
    case 'gaze':
      if ((T.volleys[e.phase] as readonly number[]).includes(e.timer)) fireVolley(w, e);
      if (e.timer <= 0) startHover(e);
      return;
    case 'dazed':
      if (e.timer <= 0) startHover(e);
      return;
    case 'dying':
      return die(w, e);
  }
}

function startHover(e: Enemy): void {
  setState(e, 'hover', T.hover[e.phase]);
}

function shriek(w: World, e: Enemy): void {
  setState(e, 'shriek', T.shriek);
  w.sfx('roar');
}

function hover(w: World, e: Enemy): void {
  const { dir, dist } = toPlayer(w, e);
  const sway = Math.sin(w.time / T.swayFrames);
  const approach = dist > T.hoverRange ? 1 : -T.backOff;
  moveEnemy(w, e, normalize(dir.x * approach - dir.y * sway, dir.y * approach + dir.x * sway), T.hoverSpeed[e.phase]);
  if (e.timer > 0) return;
  // Mix the attacks up, but never the same one three times running.
  const attack = Math.abs(e.streak) >= 2 ? (e.streak > 0 ? 'gaze' : 'windup') : pick(['gaze', 'windup'] as const);
  if (attack === 'windup') {
    e.streak = Math.max(0, e.streak) + 1;
    e.rushes = T.rushes[e.phase];
    startWindup(w, e, T.windup[e.phase]);
  } else {
    e.streak = Math.min(0, e.streak) - 1;
    setState(e, 'gaze', T.gaze);
    w.sfx('eye');
  }
}

function startWindup(w: World, e: Enemy, frames: number): void {
  setState(e, 'windup', frames);
  w.sfx('bossWindup');
}

function rush(w: World, e: Enemy): void {
  const hitWall = moveEnemy(w, e, e.dir, T.rushSpeed[e.phase]);
  // Launching from beside a wall shouldn't count as crashing into it.
  if (e.timer > 0 && !(hitWall && e.timer < T.rushFrames - T.launchFrames)) return;
  w.shake = FEEL.shakeHeavy;
  w.sfx('slam');
  burst(w, 'puff', centerX(e), centerY(e));
  if (--e.rushes > 0) startWindup(w, e, T.rewindup);
  else setState(e, 'dazed', T.dazed[e.phase]);
}

function fireVolley(w: World, e: Enemy): void {
  const { dir } = toPlayer(w, e);
  const aim = Math.atan2(dir.y, dir.x);
  const ring = e.phase === 1;
  const count = ring ? T.ringShots : T.fanShots;
  const gap = ring ? (Math.PI * 2) / count : T.fanGap;
  for (let i = 0; i < count; i++) {
    // Rings leave the player standing in a gap, so holding still for one is a fair answer.
    const angle = aim + (ring ? i + 0.5 : i - (count - 1) / 2) * gap;
    fireShot(w, centerX(e), centerY(e) - 4, { x: Math.cos(angle), y: Math.sin(angle) }, T.shotSpeed, T.shotDamage, 'wail');
  }
  w.sfx('wail');
}

function die(w: World, e: Enemy): void {
  if (e.timer % 9 === 0) {
    burst(w, 'puff', centerX(e) + (Math.random() - 0.5) * 40, centerY(e) + (Math.random() - 0.5) * 28);
    e.flash = 4;
    w.shake = 4;
    w.sfx('hit');
  }
  if (e.timer > 0) return;
  for (const name of ['puff', 'spark', 'leaf'] as const) burst(w, name, centerX(e), centerY(e));
  e.hp = 0;
  w.progress.flags.add(BOSS_FLAG);
  w.shake = FEEL.shakeHeavy;
  w.sfx('bossDie');
  setShutters(w, true);
  placeVoice(w);
}

const isExposed = (e: Enemy) => e.state === 'gaze' || e.state === 'dazed';

export function hurtBoss(w: World, e: Enemy, damage: number): void {
  if (e.state === 'dying') return;
  if (!isExposed(e)) {
    burst(w, 'spark', (centerX(e) + centerX(w.player)) / 2, (centerY(e) + centerY(w.player)) / 2);
    w.sfx('clink');
    return;
  }
  e.hp -= damage;
  e.flash = FEEL.flashFrames;
  w.freeze = FEEL.hitFreeze;
  w.sfx('hit');
  burst(w, 'spark', centerX(e), centerY(e));
  if (e.hp <= 0) {
    // Kept alive on 1 health until the death animation finishes.
    e.hp = 1;
    w.shots = [];
    w.freeze = FEEL.bossFreeze;
    w.sfx('kill');
    setState(e, 'dying', T.dying);
  } else if (e.phase === 0 && e.hp <= T.phase2Hp) {
    e.phase = 1;
    shriek(w, e);
  }
}

/** A boomerang to the open eye cuts the attack short. Anywhere else it bounces off. */
export function stunBoss(w: World, e: Enemy): void {
  if (e.state === 'gaze') {
    setState(e, 'dazed', T.dazed[e.phase]);
    w.sfx('stun');
  } else if (e.state !== 'dazed') w.sfx('clink');
}

/** Only an attacking or hovering boss hurts to touch, so it is safe to close in when it is exposed. */
export function bossTouch(e: Enemy): number {
  if (e.state === 'rush') return T.rushDamage;
  return e.state === 'hover' || e.state === 'windup' ? ENEMY_STATS.boss.touch : 0;
}

function setShutters(w: World, open: boolean): void {
  for (const t of w.room.things) if (t.kind === 'shutter') t.on = open;
  w.sfx('gate');
}

/** Wing offsets per pose: outward and downward from the resting position. */
function wingPose(e: Enemy, time: number): [number, number] {
  switch (e.state) {
    case 'rest':
      return [-10, 3];
    case 'windup':
      return [1, -8 + ((time >> 1) & 1)];
    case 'rush':
    case 'shriek':
      return [2, -4 + ((time >> 1) & 3)];
    case 'gaze':
      return [2, -2];
    case 'dazed':
    case 'dying':
      return [-2, 5];
    default:
      return [-4, Math.round(Math.sin(time / 7) * 3)];
  }
}

function eyeFor(e: Enemy): string {
  if (e.state === 'dazed' || e.state === 'dying') return 'eyeDazed';
  if (!['gaze', 'windup', 'shriek'].includes(e.state)) return 'eyeShut';
  return e.phase === 1 ? 'eyeRage' : 'eyeOpen';
}

export function drawBoss(ctx: Ctx, e: Enemy, time: number): void {
  const [out, down] = wingPose(e, time);
  const shiver = e.state === 'windup' || e.state === 'shriek' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const lift = e.state === 'dazed' || e.state === 'rest' ? 0 : 4 + Math.round(Math.sin(time / 16) * 2);
  const cx = Math.round(centerX(e)) + shiver;
  const top = Math.round(e.y + e.h) - 30 - lift;
  const flash = e.flash > 0;

  if (e.state === 'windup') drawAim(ctx, e);
  drawSprite(ctx, sprite('hushWing'), cx - 29 - out, top + 3 + down, { flash });
  drawSprite(ctx, sprite('hushWing'), cx + 5 + out, top + 3 + down, { flash, flip: true });
  drawSprite(ctx, sprite('hushBody'), cx - 12, top, { flash });
  if (flash) return;
  drawSprite(ctx, sprite(eyeFor(e)), cx - 7, top + 6);
  if (e.phase === 1) drawSprite(ctx, sprite('maskCrack'), cx + 3, top + 4);
}

/** Dashes on the floor showing where the swoop will go. Solid red once the aim has locked. */
function drawAim(ctx: Ctx, e: Enemy): void {
  const locked = e.timer <= T.aimLock;
  ctx.fillStyle = locked ? P.l : P.m;
  for (let d = 26; d < 90; d += 8) {
    if (!locked && (d + e.timer) & 8) continue;
    ctx.fillRect(Math.round(centerX(e) + e.dir.x * d) - 1, Math.round(centerY(e) + e.dir.y * d) - 1, 3, 3);
  }
}
