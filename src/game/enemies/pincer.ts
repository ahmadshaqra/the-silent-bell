import { centerX, centerY, overlaps } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { ENEMY_STATS, FEEL, PINCER as T } from '../../data/tuning';
import { sprite } from '../assets';
import { hurtPlayer } from '../harm';
import { burst } from '../particles';
import { fireRing, fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, driftEnemy, setState, stuns, toPlayer, type EnemyType, type Hit } from './common';

/**
 * A crab that has never been told no. Everything about it is shell, except for the moment when it rears up to
 * bring its claws down. Anyone quick enough to hit it then will have it over on its back.
 */
export const pincer: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'dazed' || e.state === 'dying' ? 0 : ENEMY_STATS.pincer.touch),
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
      return sidle(w, e);
    case 'windup':
      if (e.timer <= 0) slam(w, e);
      return;
    case 'rush':
      if (e.timer > 0) return;
      if (--e.combo > 0) return rear(w, e, T.again);
      return stand(e);
    case 'dazed':
      if (e.timer > 0) return;
      // Rights itself with a splash.
      spray(w, e);
      return stand(e);
    case 'dying':
      return die(w, e);
  }
}

const stand = (e: Enemy) => setState(e, 'hover', T.wait[e.phase]);

/** Back and forth in front of the player, edging closer, and blowing bubbles to pass the time. */
function sidle(w: World, e: Enemy): void {
  const { dir, dist } = toPlayer(w, e);
  const across = centerX(w.player) - centerX(e);
  // Overshoots a little each way before it thinks to turn round.
  if (Math.abs(across) > 30) e.streak = Math.sign(across);
  e.streak ||= 1;
  const eager = e.timer < -T.patience;
  if (driftEnemy(e, { x: e.streak, y: 0 }, T.sidle[e.phase])) e.streak *= -1;
  driftEnemy(e, dir, eager ? T.hurry : T.close);
  if (w.time % T.bubbleEvery[e.phase] === 0) blow(w, e);
  if (e.timer > 0 || dist > T.reach) return;
  e.combo = T.slams[e.phase];
  rear(w, e, T.rear[e.phase]);
}

function rear(w: World, e: Enemy, frames: number): void {
  setState(e, 'windup', frames);
  w.sfx('bossWindup');
}

function slam(w: World, e: Enemy): void {
  const pad = T.slamPad;
  if (overlaps(w.player, { x: e.x - pad, y: e.y - pad, w: e.w + pad * 2, h: e.h + pad * 2 })) hurtPlayer(w, T.slamDamage, e);
  w.shake = FEEL.shakeHeavy;
  w.sfx('slam');
  spray(w, e);
  setState(e, 'rush', T.slam);
}

function spray(w: World, e: Enemy): void {
  burst(w, 'steam', centerX(e), e.y + e.h);
  fireRing(w, e, T.spray[e.phase], { speed: T.bubbleSpeed * 1.5, damage: T.bubbleDamage, art: 'splash', life: T.sprayLife });
}

function blow(w: World, e: Enemy): void {
  const { dir } = toPlayer(w, e);
  const aim = Math.atan2(dir.y, dir.x);
  for (const i of [-1, 0, 1]) {
    const angle = aim + i * T.bubbleGap;
    fireShot(w, centerX(e), centerY(e), { x: Math.cos(angle), y: Math.sin(angle) }, { speed: T.bubbleSpeed, damage: T.bubbleDamage, art: 'splash' });
  }
  w.sfx('bubble');
}

function react(w: World, e: Enemy, { weapon, damage }: Hit): boolean {
  if (e.state === 'dying') return true;
  if (e.state !== 'windup' && e.state !== 'dazed') blockBlow(w, e);
  else {
    if (e.state === 'windup') {
      setState(e, 'dazed', T.toppled[e.phase]);
      burst(w, 'steam', centerX(e), e.y + e.h);
      w.sfx('crash');
    }
    if (stuns(weapon)) w.sfx('stun');
    else hurtBoss(w, e, damage, T.phases);
  }
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  const up = e.state === 'windup' || e.state === 'shriek';
  const over = e.state === 'dazed' || e.state === 'dying';
  const step = e.state === 'hover' ? (time >> 2) & 1 : 0;
  const img = sprite(up ? 'pincerUp' : over ? 'pincerDown' : `pincer${step}`);
  const shiver = up || over ? ((time >> 2) & 1) * 2 - 1 : 0;
  drawSprite(ctx, img, centerX(e) - img.w / 2 + shiver, e.y + e.h - img.h + 3, { flash: e.flash > 0 });
}
