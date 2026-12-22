import { centerX, centerY } from '../../engine/collision';
import { normalize, pick } from '../../engine/math';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { ENEMY_STATS, FEEL, HUSH as T } from '../../data/tuning';
import { sprite } from '../assets';
import { burst } from '../particles';
import { fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, moveEnemy, setState, toPlayer, type EnemyType, type Hit } from './common';

/**
 * The Hush hovers behind its wings, then either swoops or opens its eye. It can only be hurt while
 * its eye is open or while it is dazed from hitting a wall.
 */
export const hush: EnemyType = { update, react, touch, draw };

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest': // asleep until the player is well inside
      if (playerInside(w)) wake(w, e);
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
    e.combo = T.rushes[e.phase];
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
  if (--e.combo > 0) startWindup(w, e, T.rewindup);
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
    fireShot(w, centerX(e), centerY(e) - 4, { x: Math.cos(angle), y: Math.sin(angle) }, { speed: T.shotSpeed, damage: T.shotDamage, art: 'wail' });
  }
  w.sfx('wail');
}

const isExposed = (e: Enemy) => e.state === 'gaze' || e.state === 'dazed';

/** A boomerang or a hook to the open eye cuts the attack short. */
function react(w: World, e: Enemy, { weapon, damage }: Hit): boolean {
  if (e.state === 'dying') return true;
  if (weapon === 'boomerang' || weapon === 'hook') {
    if (e.state === 'gaze') {
      setState(e, 'dazed', T.dazed[e.phase]);
      w.sfx('stun');
    } else if (e.state !== 'dazed') w.sfx('clink');
  } else if (isExposed(e)) hurtBoss(w, e, damage, T.phases);
  else blockBlow(w, e);
  return true;
}

/** Only an attacking or hovering Hush hurts to touch, so it is safe to close in when it is exposed. */
function touch(e: Enemy): number {
  if (e.state === 'rush') return T.rushDamage;
  return e.state === 'hover' || e.state === 'windup' ? ENEMY_STATS.hush.touch : 0;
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

function draw(ctx: Ctx, e: Enemy, time: number): void {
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
