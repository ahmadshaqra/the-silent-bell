import { centerX, centerY } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { ENEMY_STATS, SNUFFER as T } from '../../data/tuning';
import { sprite } from '../assets';
import { burst } from '../particles';
import { fireRing } from '../shots';
import type { Enemy, World } from '../state';
import type { Thing } from '../things';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, createEnemy, driftEnemy, setState, stuns, toPlayer, type EnemyType, type Hit } from './common';

/**
 * It puts out lights, and in the dark there is nothing of it to hit. Light a torch and it can't leave it alone.
 * It has to come into the light to put it out, and for as long as that takes it is as solid as anybody.
 */
export const snuffer: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'rush' ? T.swoopDamage : e.state === 'hover' || e.state === 'windup' ? ENEMY_STATS.snuffer.touch : 0),
  shadow: (e) => e.state !== 'vanish',
  draw,
};

const torches = (w: World) => w.room.things.filter((t) => t.kind === 'torch');
const away = (e: Enemy, t: Thing) => Math.hypot(centerX(t) - centerX(e), centerY(t) - centerY(e));
/** In the light, and so really there. `shell` is worked out afresh every frame. */
const isLit = (e: Enemy) => e.shell === 0;

function update(w: World, e: Enemy): void {
  const lit = torches(w).filter((t) => t.on).sort((a, b) => away(e, a) - away(e, b));
  e.shell = lit.some((t) => away(e, t) < T.light) ? 0 : 1;
  switch (e.state) {
    case 'rest':
      if (!playerInside(w)) return;
      for (const t of torches(w)) t.on = false;
      return wake(w, e);
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer > 0) return;
      if (e.phase > 0) callWisps(w);
      return prowl(e);
    case 'hover':
      if (lit[0]) return drawnTo(e, lit[0]);
      driftEnemy(e, toPlayer(w, e).dir, T.speed[e.phase]);
      if (e.timer <= 0) attack(w, e);
      return;
    case 'cast':
      if (e.timer % 12 === 0) w.sfx('flutter');
      if (e.timer <= 0) putOut(w, e, lit[0]);
      return;
    case 'windup':
      if (e.timer > T.aimLock) e.dir = toPlayer(w, e).dir;
      if (e.timer > 0) return;
      w.sfx('swoop');
      return setState(e, 'rush', T.swoopFrames);
    case 'rush':
      if (driftEnemy(e, e.dir, T.swoopSpeed[e.phase]) || e.timer <= 0) next(w, e);
      return;
    case 'vanish':
      if (e.timer <= 0) prowl(e);
      return;
    case 'dying':
      // Every lamp in the hall comes up again at once.
      for (const t of torches(w)) t.on = true;
      return die(w, e);
  }
}

const prowl = (e: Enemy) => setState(e, 'hover', T.prowl[e.phase]);

/** Crosses to a light it has seen, and settles over it. */
function drawnTo(e: Enemy, t: Thing): void {
  const [dx, dy] = [centerX(t) - centerX(e), centerY(t) + T.beside - centerY(e)];
  const dist = Math.hypot(dx, dy);
  if (dist > 2) return void driftEnemy(e, { x: dx / dist, y: dy / dist }, Math.min(dist, T.haste[e.phase]));
  e.combo = T.patience[e.phase];
  setState(e, 'cast', T.snuff[e.phase]);
}

function putOut(w: World, e: Enemy, t: Thing | undefined): void {
  if (t) {
    t.on = false;
    burst(w, 'puff', centerX(t), centerY(t) - 6);
  }
  w.sfx('vanish');
  fireRing(w, e, T.ring[e.phase], { speed: T.ringSpeed, damage: T.ringDamage, art: 'wail' });
  setState(e, 'vanish', T.vanish);
}

function attack(w: World, e: Enemy): void {
  e.combo = T.swoops[e.phase];
  w.sfx('bossWindup');
  setState(e, 'windup', T.windup);
}

function next(w: World, e: Enemy): void {
  if (--e.combo > 0) {
    w.sfx('windup');
    setState(e, 'windup', T.rewindup);
  } else prowl(e);
}

/** Lights of its own, that lead nowhere good. */
function callWisps(w: World): void {
  const free = T.wisps - (w.enemies.length - 1);
  for (const tx of [3, 12].slice(0, Math.max(0, free))) w.enemies.push(createEnemy('wisp', tx, 6, w.room.def));
}

function react(w: World, e: Enemy, { damage, weapon }: Hit): boolean {
  if (e.state === 'dying') return true;
  if (e.state === 'vanish') return false;
  if (!isLit(e) || e.state === 'shriek' || stuns(weapon) || damage === 0) blockBlow(w, e);
  else {
    hurtBoss(w, e, damage, T.phases);
    // It will only put up with so much before it finishes what it came for.
    if (e.state === 'cast' && --e.combo <= 0) e.timer = 1;
  }
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  if (e.state === 'vanish') return;
  const img = sprite(isLit(e) || e.state === 'dying' ? 'snufferLit' : 'snuffer');
  const shiver = e.state === 'windup' || e.state === 'shriek' || e.state === 'cast' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const lift = e.state === 'dying' ? 0 : 4 + Math.round(Math.sin(time / 14) * 2);
  drawSprite(ctx, img, Math.round(centerX(e)) - img.w / 2 + shiver, Math.round(e.y + e.h) - img.h + 1 - lift, { flash: e.flash > 0 });
}
