import { centerX, centerY } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { ENEMY_STATS, FEEL, GLARE as T } from '../../data/tuning';
import { sprite } from '../assets';
import { hurtPlayer } from '../harm';
import { burst } from '../particles';
import { fireRing, fireShot } from '../shots';
import { beamHits, canSee, lineOfSight } from '../sight';
import type { Enemy, World } from '../state';
import { ROOM_H, ROOM_W } from '../types';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, driftEnemy, setState, stuns, toPlayer, type EnemyType, type Hit } from './common';
import { drawBeam } from './gazer';

/**
 * Noon, with nobody to tell it to stop. It builds up to a flare that burns whatever it can see, so be behind
 * something. The flare takes everything it has, and for a while after there is only a hot stone on the floor.
 */
export const glare: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'dazed' || e.state === 'dying' ? 0 : ENEMY_STATS.glare.touch),
  burns: true,
  draw,
};

const eye = (e: Enemy) => ({ x: centerX(e), y: centerY(e) });

function update(w: World, e: Enemy): void {
  if (e.state === 'dazed' || e.state === 'dying') e.z = Math.max(0, e.z - T.fall);
  else if (e.state !== 'rest') e.z = Math.min(T.height, e.z + 1);
  switch (e.state) {
    case 'rest':
      if (playerInside(w)) wake(w, e);
      return;
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer > 0) return;
      e.combo = T.attacks[e.phase];
      return drift(e);
    case 'hover':
      return wander(w, e);
    case 'cast':
      if (e.timer % T.spitEvery[e.phase] === 0) spiral(w, e);
      if (e.timer <= 0) drift(e);
      return;
    case 'gaze':
      return sweep(w, e);
    case 'windup':
      if (e.timer % 20 === 0) w.sfx('eye');
      if (e.timer <= 0) flare(w, e);
      return;
    case 'dazed':
      if (e.timer > 0) return;
      e.combo = T.attacks[e.phase];
      fireRing(w, e, T.ring, { speed: T.shotSpeed, damage: T.shotDamage, art: 'fire' });
      w.sfx('burn');
      return drift(e);
    case 'dying':
      return die(w, e);
  }
}

const drift = (e: Enemy) => setState(e, 'hover', T.hover[e.phase]);

/** A slow figure of eight about the middle of the room, then something worse. */
function wander(w: World, e: Enemy): void {
  const [x, y] = [ROOM_W / 2 + Math.sin(w.time / T.lap) * T.roam.x, ROOM_H / 2 + Math.sin(w.time / (T.lap / 2)) * T.roam.y];
  const [dx, dy] = [x - centerX(e), y - centerY(e)];
  const dist = Math.hypot(dx, dy);
  if (dist > 1) driftEnemy(e, { x: dx / dist, y: dy / dist }, Math.min(dist, T.speed[e.phase]));
  if (e.timer > 0) return;
  if (e.combo-- <= 0) {
    w.sfx('bossWindup');
    return setState(e, 'windup', T.charge[e.phase]);
  }
  if (e.phase === 0 || e.combo % 2 === 1) return setState(e, 'cast', T.spit);
  // Starts well to one side, and comes round towards the player.
  const { dir } = toPlayer(w, e);
  e.dir.x = Math.random() < 0.5 ? 1 : -1;
  e.angle = Math.atan2(dir.y, dir.x) - e.dir.x * T.lead;
  w.sfx('beam');
  setState(e, 'gaze', T.sweep);
}

/** Sparks thrown out along a turning line. */
function spiral(w: World, e: Enemy): void {
  e.angle += T.turn;
  for (let i = 0; i < T.arms[e.phase]; i++) {
    const angle = e.angle + (i / T.arms[e.phase]) * Math.PI * 2;
    fireShot(w, centerX(e), centerY(e), { x: Math.cos(angle), y: Math.sin(angle) }, { speed: T.shotSpeed, damage: T.shotDamage, art: 'fire' });
  }
  w.sfx('shoot');
}

function sweep(w: World, e: Enemy): void {
  const { x, y } = eye(e);
  e.angle += T.sweepTurn * e.dir.x;
  e.shell = lineOfSight(w, x, y, e.angle, ROOM_W);
  if (beamHits(x, y, e.angle, e.shell, w.player)) hurtPlayer(w, T.beamDamage, e, true);
  if (e.timer <= 0) drift(e);
}

/** Nothing puts this out, and no armour keeps it off. The only thing for it is something to stand behind. */
function flare(w: World, e: Enemy): void {
  const { x, y } = eye(e);
  if (canSee(w, x, y, w.player)) hurtPlayer(w, T.flareDamage, e);
  w.shake = FEEL.shakeHeavy;
  w.sfx('blast');
  for (const name of ['ember', 'spark'] as const) burst(w, name, x, y);
  setState(e, 'dazed', T.exposed[e.phase]);
}

function react(w: World, e: Enemy, { damage, weapon }: Hit): boolean {
  if (e.state === 'dying') return true;
  if (e.state === 'dazed') {
    if (stuns(weapon)) blockBlow(w, e);
    else hurtBoss(w, e, damage, T.phases);
    return true;
  }
  if (weapon === 'quake' && e.state !== 'shriek' && e.state !== 'rest') {
    // The ground jumps up and knocks it out of the air.
    w.sfx('smash');
    setState(e, 'dazed', T.jolted);
    return true;
  }
  if (e.z > 8 && weapon !== 'sword') return false;
  blockBlow(w, e);
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number, w: World): void {
  const cooling = e.state === 'dazed' || e.state === 'dying' || e.state === 'rest';
  const charging = e.state === 'windup';
  const [cx, base] = [Math.round(centerX(e)), Math.round(e.y + e.h - e.z)];
  if (charging) drawShade(ctx, w, e);
  const quick = e.timer < 40 ? 1 : 3;
  const img = sprite(cooling ? 'glareDim' : charging && (time >> quick) & 1 ? 'glareBright' : 'glare');
  drawSprite(ctx, img, cx - img.w / 2 + (charging ? ((time >> 1) & 1) * 2 - 1 : 0), base - img.h + 6, { flash: e.flash > 0 || (e.state === 'dazed' && e.timer > T.exposed[e.phase] - 5) });
  if (e.state === 'gaze') drawBeam(ctx, centerX(e), centerY(e), e.angle, e.shell, time, 1);
}

/** Everywhere the light won't reach, so that there is something to run for. */
function drawShade(ctx: Ctx, w: World, e: Enemy): void {
  const { x, y } = eye(e);
  const size = 8;
  ctx.fillStyle = P[0];
  for (let sy = 16; sy < ROOM_H - 16; sy += size) {
    for (let sx = 16; sx < ROOM_W - 16; sx += size) {
      if (canSee(w, x, y, { x: sx, y: sy, w: size, h: size }) || w.room.shotSolid(sx >> 4, sy >> 4)) continue;
      for (let i = 0; i < size; i += 2) for (let j = 0; j < size; j += 2) ctx.fillRect(sx + i + ((j >> 1) & 1), sy + j, 1, 1);
    }
  }
}
