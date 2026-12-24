import { centerX, centerY } from '../../engine/collision';
import { pick, type Vec } from '../../engine/math';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { ENEMY_STATS, FEEL, MARO as T } from '../../data/tuning';
import { sprite } from '../assets';
import { dropHazard } from '../hazards';
import { burst } from '../particles';
import { fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, moveEnemy, setState, toPlayer, type EnemyType, type Hit } from './common';

/**
 * Maro, the Hollow Ringer, is wrapped in silence and nothing gets through it. Ringing one of the
 * belfry's chimes breaks it for a while, and later on it takes two, and then three. He slips from place to place, tolls rings of sound with one
 * gap to stand in, and charges. Later he brings the roof down, and last of all puts out the light.
 */
export const maro: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (e.state === 'rush' ? T.dashDamage : e.state === 'hover' || e.state === 'windup' ? ENEMY_STATS.maro.touch : 0),
  shadow: (e) => e.state !== 'vanish',
  draw,
};

const chimes = (w: World) => w.room.things.filter((t) => t.kind === 'chime');

function update(w: World, e: Enemy): void {
  if (e.shell > 0 && e.state !== 'rest' && e.state !== 'shriek' && chimes(w).filter((t) => t.on).length >= e.shell) return breakSilence(w, e);
  switch (e.state) {
    case 'rest':
      if (!playerInside(w)) return;
      silence(w, e);
      return wake(w, e);
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer <= 0) startPhase(w, e);
      return;
    case 'hover':
      return stalk(w, e);
    case 'vanish':
      if (e.timer <= 0) appear(w, e);
      return;
    case 'cast':
      if ((T.tolls[e.phase] as readonly number[]).includes(e.timer)) toll(w, e);
      if (e.timer <= 0) stand(e);
      return;
    case 'windup':
      if (e.timer > T.aimLock) e.dir = toPlayer(w, e).dir;
      if (e.timer > 0) return;
      w.sfx('swoop');
      return setState(e, 'rush', T.dashFrames);
    case 'rush':
      if (moveEnemy(w, e, e.dir, T.dashSpeed) || e.timer <= 0) stand(e);
      return;
    case 'dazed':
      if (e.timer > 0) return;
      silence(w, e);
      return vanish(w, e);
    case 'dying':
      w.dark = false;
      return die(w, e);
  }
}

const stand = (e: Enemy) => setState(e, 'hover', T.pause[e.phase]);

/** Wraps him in silence again and stills every chime, ready to be rung afresh. */
function silence(w: World, e: Enemy): void {
  e.shell = T.chimes[e.phase];
  for (const t of chimes(w)) t.on = false;
}

function breakSilence(w: World, e: Enemy): void {
  e.shell = 0;
  w.shots = [];
  w.shake = FEEL.shakeHeavy;
  w.sfx('bell');
  burst(w, 'spark', centerX(e), centerY(e));
  setState(e, 'dazed', T.exposed[e.phase]);
}

function startPhase(w: World, e: Enemy): void {
  silence(w, e);
  w.dark = e.phase === T.darkPhase;
  vanish(w, e);
}

function vanish(w: World, e: Enemy): void {
  burst(w, 'puff', centerX(e), centerY(e));
  w.sfx('vanish');
  setState(e, 'vanish', T.vanish);
}

/** Steps out somewhere clear of the player and of every chime. */
function appear(w: World, e: Enemy): void {
  const spots: Vec[] = [];
  for (let ty = 3; ty < 10; ty++) for (let tx = 3; tx < 13; tx++) spots.push({ x: tx * 16 + 1, y: ty * 16 });
  const clear = spots.filter(
    (s) => Math.hypot(s.x - w.player.x, s.y - w.player.y) > T.distance && chimes(w).every((t) => Math.hypot(s.x - t.x, s.y - t.y) > 28),
  );
  Object.assign(e, pick(clear));
  burst(w, 'puff', centerX(e), centerY(e));
  attack(w, e);
}

function stalk(w: World, e: Enemy): void {
  moveEnemy(w, e, toPlayer(w, e).dir, T.speed);
  if (e.timer > 0) return;
  if (--e.combo > 0) attack(w, e);
  else vanish(w, e);
}

function attack(w: World, e: Enemy): void {
  if (e.combo <= 0) e.combo = T.combo[e.phase];
  if (e.phase > 0) {
    for (let i = 0; i < T.stones[e.phase]; i++) {
      const [dx, dy] = i === 0 ? [0, 0] : [(Math.random() - 0.5) * 150, (Math.random() - 0.5) * 110];
      dropHazard(w, 'stone', centerX(w.player) + dx, centerY(w.player) + dy, i * 9);
    }
  }
  if (Math.random() < T.dashChance) {
    w.sfx('bossWindup');
    setState(e, 'windup', T.windup);
  } else setState(e, 'cast', T.castFrames);
}

/** A ring of sound with one gap, never far from where the player already is. */
function toll(w: World, e: Enemy): void {
  const { dir } = toPlayer(w, e);
  const gap = Math.atan2(dir.y, dir.x) + pick([-1, 1]) * T.gapOffset;
  for (let i = 0; i < T.ringShots; i++) {
    const angle = gap + (i / T.ringShots) * Math.PI * 2;
    const off = Math.min(i, T.ringShots - i);
    if (off <= T.gapShots) continue;
    fireShot(w, centerX(e), centerY(e), { x: Math.cos(angle), y: Math.sin(angle) }, { speed: T.ringSpeed[e.phase], damage: T.ringDamage, art: 'toll' });
  }
  w.shake = Math.max(w.shake, FEEL.shakeLight);
  w.sfx('toll');
}

function react(w: World, e: Enemy, { damage }: Hit): boolean {
  if (e.state === 'vanish') return false;
  if (e.state === 'dying') return true;
  if (e.shell === 0 && e.state === 'dazed') {
    if (damage > 0) hurtBoss(w, e, damage, T.phases);
  } else blockBlow(w, e);
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  if (e.state === 'vanish') return;
  const shiver = e.state === 'windup' || e.state === 'shriek' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const kneeling = e.state === 'dazed' || e.state === 'dying';
  const img = sprite(kneeling ? 'maroKneel' : e.state === 'cast' || e.state === 'shriek' ? 'maroCast' : e.state === 'rush' ? 'maroDash' : `maro${(time >> 4) & 1}`);
  const lift = kneeling || e.state === 'rest' ? 0 : 3 + Math.round(Math.sin(time / 15) * 1.5);
  const [cx, bottom] = [Math.round(centerX(e)) + shiver, Math.round(e.y + e.h) - lift];
  drawSprite(ctx, img, cx - img.w / 2, bottom - img.h + 2, { flash: e.flash > 0, flip: e.facing === 'left' });
  if (e.state !== 'rest') for (let i = 0; i < e.shell; i++) drawSilence(ctx, cx, bottom - 12, i % 2 ? -time : time, 19 + i * 5);
}

/** Slowly turning rings of dark motes mark the silence around him, one for each chime it takes to break it. */
function drawSilence(ctx: Ctx, cx: number, cy: number, time: number, radius: number): void {
  for (let i = 0; i < 14; i++) {
    const angle = time / 50 + (i / 14) * Math.PI * 2;
    const r = radius + Math.sin(time / 12 + i * 1.9) * 2;
    ctx.fillStyle = i % 3 ? P.t : P.r;
    ctx.fillRect(Math.round(cx + Math.cos(angle) * r) - 1, Math.round(cy + Math.sin(angle) * r * 0.9) - 1, 2, 2);
  }
}
