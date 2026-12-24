import { centerX, centerY } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { CLAY as T, ENEMY_STATS, FEEL } from '../../data/tuning';
import { sprite } from '../assets';
import { burst } from '../particles';
import { fireRing } from '../shots';
import type { Enemy, World } from '../state';
import { die, hurtBoss, playerInside, wake } from './boss';
import { driftEnemy, setState, toPlayer, type EnemyType, type Hit } from './common';

/**
 * The last thing the potters made, and never fired. A blade goes into it and comes out again and it doesn't mind.
 * Breathe on it with the lantern until it is baked hard, though, and it will break like any other pot.
 */
export const clay: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'rush' ? T.rollDamage : e.state === 'dazed' || e.state === 'dying' ? 0 : ENEMY_STATS.clay.touch),
  draw,
};

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest':
      if (playerInside(w)) wake(w, e);
      return;
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer <= 0) stand(e);
      return;
    case 'hover':
      driftEnemy(e, toPlayer(w, e).dir, T.pace[e.phase]);
      if (e.timer > 0) return;
      w.sfx('bossWindup');
      return setState(e, 'windup', T.windup);
    case 'windup':
      if (e.timer > 0) return;
      // Fists one time, and head over heels the next.
      return ++e.streak % 2 === 1 ? pound(w, e) : tuck(w, e);
    case 'rush':
      return roll(w, e);
    case 'dazed':
      if (e.timer <= 0) crumble(w, e);
      return;
    case 'dying':
      return die(w, e);
  }
}

/** Soft again, whatever it was before. `shell` is how many breaths of flame it has had. */
function stand(e: Enemy): void {
  e.shell = 0;
  setState(e, 'hover', T.wait[e.phase]);
}

function pound(w: World, e: Enemy): void {
  w.shake = FEEL.shakeHeavy;
  w.sfx('slam');
  burst(w, 'shard', centerX(e), e.y + e.h);
  fireRing(w, e, T.mud[e.phase], { speed: T.mudSpeed, damage: T.mudDamage, art: 'mud' });
  setState(e, 'hover', T.wait[e.phase]);
}

function tuck(w: World, e: Enemy): void {
  const { dir } = toPlayer(w, e);
  e.angle = Math.atan2(dir.y, dir.x);
  w.sfx('swoop');
  setState(e, 'rush', T.roll[e.phase]);
}

/** Comes after the player like a boulder: fast, and hopeless at corners. */
function roll(w: World, e: Enemy): void {
  const { dir } = toPlayer(w, e);
  const off = Math.atan2(dir.y, dir.x) - e.angle;
  e.angle += Math.max(-T.rollTurn, Math.min(T.rollTurn, Math.atan2(Math.sin(off), Math.cos(off))));
  if (driftEnemy(e, { x: Math.cos(e.angle), y: Math.sin(e.angle) }, T.rollSpeed[e.phase]) && e.timer % 12 === 0) {
    w.shake = Math.max(w.shake, FEEL.shakeLight);
    w.sfx('bonk');
  }
  if (e.timer % 8 === 0) burst(w, 'dust', centerX(e), e.y + e.h);
  if (e.timer <= 0) setState(e, 'hover', T.wait[e.phase]);
}

/** The hard outside falls off it, all at once and in all directions. */
function crumble(w: World, e: Enemy): void {
  burst(w, 'shard', centerX(e), centerY(e));
  fireRing(w, e, T.shards, { speed: T.shardSpeed, damage: T.mudDamage, art: 'mud' });
  w.sfx('shatter');
  stand(e);
}

function react(w: World, e: Enemy, { weapon, damage }: Hit): boolean {
  if (e.state === 'dying' || e.state === 'shriek') return true;
  if (e.state === 'dazed') {
    if (damage > 0) hurtBoss(w, e, weapon === 'maul' ? damage * T.mauled : damage, T.phases);
  } else if (weapon === 'flame') {
    e.shell++;
    e.flash = FEEL.flashFrames;
    burst(w, 'ember', centerX(e), centerY(e));
    if (e.shell < T.bake[e.phase]) return true;
    w.sfx('crackle');
    setState(e, 'dazed', T.fired[e.phase]);
  } else {
    burst(w, 'shard', centerX(e), centerY(e));
    w.sfx('bonk');
  }
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  const pose =
    e.state === 'dazed' || e.state === 'dying' ? 'clayFired'
    : e.state === 'rush' ? `clayBall${(time >> 2) & 1}`
    : e.state === 'windup' || e.state === 'shriek' ? 'clayUp'
    : e.shell > 0 ? 'clayWarm'
    : `clay${e.state === 'hover' ? (time >> 3) & 1 : 0}`;
  const img = sprite(pose);
  const shiver = e.state === 'windup' || (e.state === 'dazed' && e.timer < 40) ? ((time >> 1) & 1) * 2 - 1 : 0;
  drawSprite(ctx, img, centerX(e) - img.w / 2 + shiver, e.y + e.h - img.h + 2, { flash: e.flash > 0 });
}
