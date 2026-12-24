import { centerX, centerY, overlaps } from '../../engine/collision';
import { clamp } from '../../engine/math';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { ENEMY_STATS, FEEL, SLAG as T } from '../../data/tuning';
import { sprite } from '../assets';
import { burst } from '../particles';
import { hurtPlayer } from '../harm';
import { fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { ROOM_H, ROOM_W } from '../types';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, createEnemy, driftEnemy, setState, stuns, toPlayer, type EnemyType, type Hit } from './common';

/**
 * The Clinker is a furnace that pounds the floor with two iron fists. Each fist sticks for a moment
 * after it lands, long enough to crack with the maul. With both gone it has to open its door to
 * cast new ones, and that is the time to strike.
 */
export const slag: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'hover' ? ENEMY_STATS.slag.touch : 0),
  draw,
};

/** A fist's `phase` is the side it belongs to, and `shell` is 1 until it is cracked. */
export const fist: EnemyType = {
  update: updateFist,
  free: true,
  react: reactFist,
  touch: () => 0,
  shadow: (e) => e.shell > 0,
  lift: (e) => e.z,
  art: (e) => (e.shell === 0 ? 'fistCracked' : e.state === 'windup' ? 'fistHot' : 'fist'),
};

const fists = (w: World) => w.enemies.filter((e) => e.kind === 'fist');

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest':
      if (!playerInside(w)) return;
      for (const side of [0, 1]) w.enemies.push({ ...createEnemy('fist', side ? 11 : 4, 5, w.room.def), phase: side, z: T.height, shell: 1 });
      return wake(w, e);
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer <= 0) recast(w, e);
      return;
    case 'hover':
      e.x = ROOM_W / 2 - e.w / 2 + Math.sin(w.time / T.swayFrames) * T.sway;
      if (fists(w).every((f) => f.shell === 0)) {
        w.shake = FEEL.shakeHeavy;
        w.sfx('gate');
        return setState(e, 'dazed', T.exposed[e.phase]);
      }
      if (e.timer <= 0) spit(w, e);
      return;
    case 'dazed':
      if (e.timer <= 0) recast(w, e);
      return;
    case 'dying':
      for (const f of fists(w)) {
        burst(w, 'rubble', centerX(f), centerY(f));
        f.hp = 0;
      }
      return die(w, e);
  }
}

/** Shuts the door, and gets the fists off the floor and mended. */
function recast(w: World, e: Enemy): void {
  for (const f of fists(w)) {
    if (f.z > 0) {
      setState(f, 'hover', T.pause[e.phase]);
      continue;
    }
    if (f.shell === 0) burst(w, 'ember', centerX(f), centerY(f));
    f.shell = 1;
    setState(f, 'walk', T.rise);
  }
  w.sfx('burn');
  setState(e, 'hover', T.spit[e.phase]);
}

function spit(w: World, e: Enemy): void {
  const { dir } = toPlayer(w, e);
  const aim = Math.atan2(dir.y, dir.x);
  for (let i = -e.phase; i <= e.phase; i++) {
    const angle = aim + i * T.fanGap;
    fireShot(w, centerX(e), e.y + e.h - 4, { x: Math.cos(angle), y: Math.sin(angle) }, { speed: T.shotSpeed, damage: T.shotDamage, art: 'shot' });
  }
  w.sfx('shoot');
  setState(e, 'hover', T.spit[e.phase]);
}

function react(w: World, e: Enemy, { weapon, damage }: Hit): boolean {
  if (e.state === 'dying') return true;
  if (e.state === 'dazed' && !stuns(weapon)) hurtBoss(w, e, damage, T.phases);
  else blockBlow(w, e);
  return true;
}

function updateFist(w: World, f: Enemy): void {
  if (f.shell === 0) return;
  const rage = w.enemies.find((e) => e.kind === 'slag')?.phase ?? 0;
  const partner = fists(w).find((other) => other !== f);
  switch (f.state) {
    case 'walk':
      f.z = T.height * (1 - Math.max(0, f.timer) / T.rise);
      if (f.timer <= 0) setState(f, 'hover', T.pause[rage]);
      return;
    case 'hover':
      return stalk(w, f, T.speed[rage], partner?.state === 'windup' || partner?.state === 'rush', T.windup[rage]);
    case 'windup':
      if (f.timer <= 0) setState(f, 'rush', T.fall);
      return;
    case 'rush':
      f.z = T.height * (Math.max(0, f.timer) / T.fall) ** 2;
      if (f.timer <= 0) land(w, f, T.stuck[rage]);
      return;
    case 'dazed':
      if (f.timer <= 0) setState(f, 'walk', T.rise);
  }
}

/** Waits on its own side until it is time, then hangs over the player. The fists take turns. */
function stalk(w: World, f: Enemy, speed: number, busy: boolean, windup: number): void {
  const p = w.player;
  const hunting = f.timer < T.hunt && !busy;
  const tx = hunting ? centerX(p) : ROOM_W / 2 + (f.phase ? 1 : -1) * T.guard;
  const ty = hunting ? centerY(p) : ROOM_H / 2 - 4 + Math.sin(w.time / 20 + f.phase * 2) * 5;
  const [dx, dy] = [tx - centerX(f), ty - centerY(f)];
  const dist = Math.hypot(dx, dy);
  if (dist > 1) driftEnemy(f, { x: dx / dist, y: dy / dist }, Math.min(speed, dist));
  if (!hunting || f.timer > 0 || dist > T.reach) return;
  w.sfx('windup');
  setState(f, 'windup', windup);
}

function land(w: World, f: Enemy, stuck: number): void {
  f.z = 0;
  w.shake = Math.max(w.shake, FEEL.shakeLight + 3);
  w.sfx('slam');
  burst(w, 'puff', centerX(f), f.y + f.h);
  if (overlaps(f, w.player)) hurtPlayer(w, T.slamDamage, f);
  for (let i = 0; i < T.sparks; i++) {
    const angle = ((i + 0.5) / T.sparks) * Math.PI * 2;
    const [x, y] = [Math.cos(angle), Math.sin(angle)];
    fireShot(w, centerX(f) + x * 10, centerY(f) + y * 8, { x, y }, { speed: T.sparkSpeed, damage: T.shotDamage, art: 'shot', life: T.sparkLife });
  }
  setState(f, 'dazed', stuck);
}

function reactFist(w: World, f: Enemy, { weapon }: Hit): boolean {
  if (f.shell === 0 || f.z > 8) return false;
  if (weapon !== 'maul' && weapon !== 'quake' && weapon !== 'blast') {
    blockBlow(w, f);
    return true;
  }
  f.shell = 0;
  w.freeze = FEEL.killFreeze;
  w.shake = FEEL.shakeHeavy;
  w.sfx('smash');
  burst(w, 'rubble', centerX(f), centerY(f));
  setState(f, 'dazed', 0);
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  const shiver = e.state === 'shriek' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const open = e.state === 'dazed' || e.state === 'dying';
  // The door rattles just before it shuts.
  const rattle = open && e.timer < 40 && (time >> 2) & 1 ? 1 : 0;
  const img = sprite(open ? 'slagOpen' : e.state === 'rest' ? 'slagCold' : 'slag');
  const breath = e.state === 'hover' ? Math.round(clamp(Math.sin(time / 16), 0, 1)) : 0;
  drawSprite(ctx, img, centerX(e) - img.w / 2 + shiver + rattle, e.y + e.h - img.h + 2 + breath, { flash: e.flash > 0 });
}
