import { centerX, centerY, moveBox } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { ENEMY_STATS, FEEL, VANE as T } from '../../data/tuning';
import { sprite } from '../assets';
import { burst } from '../particles';
import { fireRing, fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, moveEnemy, setState, stuns, toPlayer, type EnemyType, type Hit } from './common';

/**
 * A brass weathercock that has been waiting for a morning worth crowing about. It swings round to point at the
 * player and turns every blow from the front, but it is slow to turn, and dizzy once it has flown into a wall.
 */
export const vane: EnemyType = {
  update,
  react,
  touch: (e) => (e.state === 'rush' ? T.chargeDamage : e.state === 'dazed' || e.state === 'dying' ? 0 : ENEMY_STATS.vane.touch),
  draw,
};

const heading = (e: Enemy) => ({ x: Math.cos(e.angle), y: Math.sin(e.angle) });
/** The shortest way round from one bearing to another. */
const turnTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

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
      swing(w, e, T.turn[e.phase]);
      moveEnemy(w, e, heading(e), T.speed);
      if (e.timer <= 0) attack(w, e);
      return;
    case 'windup':
      if (e.timer > T.aimLock) swing(w, e, T.aimTurn);
      if (e.timer > 0) return;
      w.sfx('swoop');
      return setState(e, 'rush', T.chargeFrames);
    case 'rush':
      return charge(w, e);
    case 'cast':
      if (e.timer % T.crowEvery[e.phase] === 0 && e.timer > 0) crow(w, e);
      if (e.timer <= 0) stand(e);
      return;
    case 'gaze':
      return gust(w, e);
    case 'dazed':
      e.angle += T.whirl;
      if (e.timer <= 0) stand(e);
      return;
    case 'dying':
      e.angle += T.whirl;
      return die(w, e);
  }
}

const stand = (e: Enemy) => setState(e, 'hover', T.pause[e.phase]);

function swing(w: World, e: Enemy, rate: number): void {
  const { dir } = toPlayer(w, e);
  const turn = turnTo(e.angle, Math.atan2(dir.y, dir.x));
  e.angle += Math.sign(turn) * Math.min(Math.abs(turn), rate);
}

/** Every other thing it does is a charge. In between it crows, or calls up the wind. */
function attack(w: World, e: Enemy): void {
  w.sfx('bossWindup');
  if (++e.streak % 2 === 1) {
    e.combo = T.bounces[e.phase];
    setState(e, 'windup', T.windup);
  } else if (e.phase > 0 && e.streak % 4 === 0) setState(e, 'gaze', T.gust);
  else setState(e, 'cast', T.crow);
}

/** Straight down the way it points, and off the walls until it has had enough. */
function charge(w: World, e: Enemy): void {
  const [fromX, fromY] = [e.x, e.y];
  const { x, y } = heading(e);
  const speed = T.chargeSpeed[e.phase];
  if (!moveEnemy(w, e, { x, y }, speed)) {
    if (e.timer <= 0) stand(e);
    return;
  }
  w.shake = Math.max(w.shake, FEEL.shakeLight);
  burst(w, 'spark', centerX(e) + x * 14, centerY(e) + y * 10);
  if (e.combo-- > 0) {
    // Whichever way stopped short is the way the wall was.
    const [stoppedX, stoppedY] = [Math.abs(e.x - fromX) < Math.abs(x * speed) - 0.01, Math.abs(e.y - fromY) < Math.abs(y * speed) - 0.01];
    e.angle = Math.atan2(stoppedY ? -y : y, stoppedX ? -x : x);
    return w.sfx('clink');
  }
  w.sfx('slam');
  setState(e, 'dazed', T.exposed[e.phase]);
}

/** Rings of brass feathers, each turned a little from the last. */
function crow(w: World, e: Enemy): void {
  fireRing(w, e, T.feathers[e.phase], { speed: T.featherSpeed, damage: T.featherDamage, art: 'gold' }, (e.timer / T.crowEvery[e.phase]) % 2 ? 0 : 0.5);
  w.sfx('toll');
}

/** The wind gets up behind it, and everything goes the way it points. */
function gust(w: World, e: Enemy): void {
  swing(w, e, T.gustTurn);
  const { x, y } = heading(e);
  if (e.timer < T.gust - T.breath) {
    moveBox(w.player, x * T.push, y * T.push, w.room.solid);
    if (e.timer % T.featherEvery === 0) {
      const angle = e.angle + (Math.random() - 0.5) * T.spread;
      fireShot(w, centerX(e), centerY(e), { x: Math.cos(angle), y: Math.sin(angle) }, { speed: T.featherSpeed * 1.4, damage: T.featherDamage, art: 'gold' });
      w.sfx('swing');
    }
  }
  if (e.timer <= 0) stand(e);
}

function react(w: World, e: Enemy, { damage, weapon, from }: Hit): boolean {
  if (e.state === 'dying') return true;
  const side = Math.atan2(centerY(from) - centerY(e), centerX(from) - centerX(e));
  const behind = Math.abs(turnTo(e.angle, side)) > T.guard;
  if (e.state === 'shriek' || e.state === 'rest' || stuns(weapon) || damage === 0 || !(behind || e.state === 'dazed')) blockBlow(w, e);
  else hurtBoss(w, e, damage, T.phases);
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  const [cx, cy] = [Math.round(centerX(e)), Math.round(e.y + e.h) - 3];
  drawArrow(ctx, cx, cy, e);
  const shiver = e.state === 'windup' || e.state === 'shriek' || e.state === 'cast' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const img = sprite('vane');
  drawSprite(ctx, img, cx - img.w / 2 + shiver, cy - img.h + 2, { flip: Math.cos(e.angle) < 0, flash: e.flash > 0 });
}

/** The arrow it turns on: a bright head to keep away from, and a red tail to aim for. */
function drawArrow(ctx: Ctx, cx: number, cy: number, e: Enemy): void {
  const { x, y } = heading(e);
  const at = (along: number, across: number, size: number) =>
    ctx.fillRect(Math.round(cx + x * along - y * across - size / 2), Math.round(cy + (y * along + x * across) * T.tilt - size / 2), size, size);
  for (const [grow, shaft, head, tail] of [[2, P[0], P[0], P[0]], [0, P.h, P.o, P.l]] as const) {
    ctx.fillStyle = shaft;
    for (let r = -T.arrow; r <= T.arrow; r += 2) at(r, 0, 3 + grow);
    ctx.fillStyle = head;
    for (let i = 0; i <= 4; i++) for (const side of [-1, 1]) at(T.arrow + 4 - i * 2, side * i * 1.7, 3 + grow);
    ctx.fillStyle = tail;
    for (let i = 0; i <= 3; i++) for (const side of [-1, 0, 1]) at(-T.arrow - 3 + i * 2, side * 4, 3 + grow);
  }
}
