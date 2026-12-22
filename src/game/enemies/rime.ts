import { centerX, centerY } from '../../engine/collision';
import { normalize, pick } from '../../engine/math';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { ENEMY_STATS, FEEL, RIME as T } from '../../data/tuning';
import { sprite } from '../assets';
import { dropHazard } from '../hazards';
import { burst } from '../particles';
import { fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, moveEnemy, setState, toPlayer, type EnemyType, type Hit } from './common';

/**
 * The Rimeheart lives inside a shell of ice that only fire can thin. Once the shell is gone it lies
 * open for a while, then freezes over again. It calls down icicles and slides from wall to wall.
 */
export const rime: EnemyType = {
  update,
  react,
  touch: (e) => (e.state === 'rush' ? T.slideDamage : e.state === 'hover' || e.state === 'windup' ? ENEMY_STATS.rime.touch : 0),
  draw,
};

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest':
      if (!playerInside(w)) return;
      e.shell = T.shell;
      return wake(w, e);
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer <= 0) refreeze(w, e);
      return;
    case 'hover':
      return hover(w, e);
    case 'windup':
      if (e.timer > T.aimLock) e.dir = toPlayer(w, e).dir;
      if (e.timer > 0) return;
      w.sfx('swoop');
      return setState(e, 'rush', T.slideFrames);
    case 'rush':
      return slide(w, e);
    case 'cast':
      if (e.timer % T.icicleEvery === 0) callIcicle(w);
      if (e.timer <= 0) drift(e);
      return;
    case 'dazed':
      if (e.timer <= 0) refreeze(w, e);
      return;
    case 'dying':
      return die(w, e);
  }
}

const drift = (e: Enemy) => setState(e, 'hover', T.hover[e.phase]);

function hover(w: World, e: Enemy): void {
  const { dir } = toPlayer(w, e);
  const sway = Math.sin(w.time / 26);
  moveEnemy(w, e, normalize(dir.x - dir.y * sway, dir.y + dir.x * sway), T.hoverSpeed[e.phase]);
  if (e.timer > 0) return;
  const attack = Math.abs(e.streak) >= 2 ? (e.streak > 0 ? 'cast' : 'windup') : pick(['cast', 'windup'] as const);
  if (attack === 'windup') {
    e.streak = Math.max(0, e.streak) + 1;
    e.combo = T.bounces[e.phase];
    w.sfx('bossWindup');
    setState(e, 'windup', T.windup);
  } else {
    e.streak = Math.min(0, e.streak) - 1;
    w.sfx('eye');
    setState(e, 'cast', T.castFrames[e.phase]);
  }
}

/** One lands on the player, one close by, so neither standing still nor panicking is safe. */
function callIcicle(w: World): void {
  const p = w.player;
  dropHazard(w, 'icicle', centerX(p), centerY(p));
  const angle = Math.random() * Math.PI * 2;
  dropHazard(w, 'icicle', centerX(p) + Math.cos(angle) * T.scatter, centerY(p) + Math.sin(angle) * T.scatter, 8);
}

/** Slides in a straight line and bounces off walls until it runs out of bounces. */
function slide(w: World, e: Enemy): void {
  const [fromX, fromY] = [e.x, e.y];
  const hit = moveEnemy(w, e, e.dir, T.slideSpeed[e.phase]);
  if (hit) {
    // Whichever axis stopped short is the one that hit the wall.
    if (Math.abs(e.x - fromX) < Math.abs(e.dir.x * T.slideSpeed[e.phase]) - 0.01) e.dir = { x: -e.dir.x, y: e.dir.y };
    if (Math.abs(e.y - fromY) < Math.abs(e.dir.y * T.slideSpeed[e.phase]) - 0.01) e.dir = { x: e.dir.x, y: -e.dir.y };
    w.shake = Math.max(w.shake, FEEL.shakeLight);
    w.sfx('bonk');
    if (--e.combo < 0) return drift(e);
  }
  if (e.timer <= 0) drift(e);
}

/** Grows the shell back, flinging splinters outwards. */
function refreeze(w: World, e: Enemy): void {
  e.shell = T.shell;
  w.sfx('melt');
  burst(w, 'steam', centerX(e), centerY(e));
  for (let i = 0; i < T.shards; i++) {
    const angle = ((i + 0.5) / T.shards) * Math.PI * 2;
    fireShot(w, centerX(e), centerY(e), { x: Math.cos(angle), y: Math.sin(angle) }, { speed: T.shardSpeed, damage: T.shardDamage, art: 'shard' });
  }
  drift(e);
}

function react(w: World, e: Enemy, { weapon, damage }: Hit): boolean {
  if (e.state === 'dying' || e.state === 'rest' || e.state === 'shriek') {
    if (e.state !== 'dying') blockBlow(w, e);
    return true;
  }
  if (e.shell > 0) {
    if (weapon !== 'flame') {
      blockBlow(w, e);
      return true;
    }
    e.shell--;
    e.flash = FEEL.flashFrames;
    burst(w, 'steam', centerX(e), centerY(e));
    w.sfx('melt');
    if (e.shell === 0) {
      w.shake = FEEL.shakeHeavy;
      w.sfx('smash');
      setState(e, 'dazed', T.exposed[e.phase]);
    }
  } else if (damage > 0) hurtBoss(w, e, damage, T.phases);
  else w.sfx('clink');
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  const shiver = e.state === 'windup' || e.state === 'shriek' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const grounded = e.state === 'dazed' || e.state === 'rest' || e.state === 'rush';
  const lift = grounded ? 0 : 4 + Math.round(Math.sin(time / 18) * 2);
  const [cx, bottom] = [Math.round(centerX(e)) + shiver, Math.round(e.y + e.h) - lift];
  const flash = e.flash > 0;
  if (e.state === 'windup') drawAim(ctx, e);
  const core = sprite(e.state === 'dazed' && e.timer < 50 && (time >> 2) & 1 ? 'rimeCoreLit' : 'rimeCore');
  drawSprite(ctx, core, cx - core.w / 2, bottom - core.h - 4, { flash });
  if (e.state === 'dazed' || e.state === 'dying') return;
  // The shell thins as it melts.
  const shell = sprite(`rimeShell${Math.max(1, e.shell || T.shell)}`);
  drawSprite(ctx, shell, cx - shell.w / 2, bottom - shell.h + 2, { flash });
}

function drawAim(ctx: Ctx, e: Enemy): void {
  const locked = e.timer <= T.aimLock;
  ctx.fillStyle = locked ? P.c : P[5];
  for (let d = 24; d < 100; d += 8) {
    if (!locked && (d + e.timer) & 8) continue;
    ctx.fillRect(Math.round(centerX(e) + e.dir.x * d) - 1, Math.round(centerY(e) + e.dir.y * d) - 1, 3, 3);
  }
}
