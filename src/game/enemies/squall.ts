import { centerX, centerY, moveBox } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { FEEL, SQUALL as T } from '../../data/tuning';
import { sprite } from '../assets';
import { dropHazard } from '../hazards';
import { terrainAt } from '../maps';
import { burst } from '../particles';
import { fireRing, fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, driftEnemy, setState, stuns, toPlayer, type EnemyType, type Hit } from './common';

/**
 * A storm that settled on the lighthouse and never moved on. Nothing can touch it up there, but its lightning
 * would sooner have an iron rod than anybody's head, and when a rod takes it the whole storm comes down too.
 */
export const squall: EnemyType = {
  update,
  free: true,
  react,
  touch: () => 0,
  draw,
};

function update(w: World, e: Enemy): void {
  const aloft = e.state === 'hover' || e.state === 'cast' || e.state === 'gaze';
  if (aloft) e.z = Math.min(T.height, e.z + T.rise);
  if (aloft && w.hazards.some((h) => h.art === 'bolt' && h.timer === 1 && nearRod(w, h.x, h.y))) return earthed(w, e);
  switch (e.state) {
    case 'rest':
      if (playerInside(w)) wake(w, e);
      return;
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer <= 0) setState(e, 'hover', T.hover[e.phase]);
      return;
    case 'hover':
      driftEnemy(e, toPlayer(w, e).dir, T.speed[e.phase]);
      if (e.timer <= 0) attack(w, e);
      return;
    case 'cast':
      if (e.timer % T.every[e.phase] === 0) callBolts(w, e);
      if (e.timer <= 0) setState(e, 'hover', T.hover[e.phase]);
      return;
    case 'gaze':
      return blow(w, e);
    case 'dazed':
      e.z = Math.max(0, e.z - T.fall);
      if (e.timer > 0) return;
      fireRing(w, e, T.ring, { speed: T.hailSpeed, damage: T.hailDamage, art: 'shard' });
      w.sfx('wail');
      return setState(e, 'hover', T.hover[e.phase]);
    case 'dying':
      return die(w, e);
  }
}

/** Lightning and wind, turn about. */
function attack(w: World, e: Enemy): void {
  e.streak = 1 - e.streak;
  w.sfx('bossWindup');
  if (e.streak) setState(e, 'cast', T.strikes[e.phase] * T.every[e.phase]);
  else setState(e, 'gaze', T.gust);
}

/** One where the player is standing now, and later on others wherever they like. */
function callBolts(w: World, e: Enemy): void {
  const p = w.player;
  dropHazard(w, 'bolt', centerX(p), centerY(p));
  for (let i = 0; i < T.strays[e.phase]; i++) {
    const angle = Math.random() * Math.PI * 2;
    dropHazard(w, 'bolt', centerX(p) + Math.cos(angle) * T.scatter, centerY(p) + Math.sin(angle) * T.scatter, 6);
  }
}

const nearRod = (w: World, x: number, y: number) =>
  [-1, 0, 1].some((dx) =>
    [-1, 0, 1].some((dy) => {
      const [tx, ty] = [Math.floor(x / 16) + dx, Math.floor(y / 16) + dy];
      return terrainAt(w.room.def, tx, ty)?.art === 'pillar' && Math.hypot(tx * 16 + 8 - x, ty * 16 + 8 - y) < T.earth;
    }),
  );

function earthed(w: World, e: Enemy): void {
  w.hazards = [];
  w.shots = [];
  w.shake = FEEL.shakeHeavy;
  w.freeze = FEEL.killFreeze;
  w.sfx('thunder');
  burst(w, 'spark', centerX(e), centerY(e) - e.z);
  setState(e, 'dazed', T.exposed[e.phase]);
}

/** Leans on the player with everything it has, and throws hail down the wind. */
function blow(w: World, e: Enemy): void {
  const { dir } = toPlayer(w, e);
  const push = T.push[e.phase];
  if (e.timer < T.gust - T.breath) moveBox(w.player, dir.x * push, dir.y * push, w.room.solid);
  if (e.timer % T.hailEvery[e.phase] === 0 && e.timer < T.gust - T.breath) {
    const aim = Math.atan2(dir.y, dir.x);
    for (const i of [-1, 0, 1]) {
      const angle = aim + i * T.fanGap;
      fireShot(w, centerX(e), centerY(e), { x: Math.cos(angle), y: Math.sin(angle) }, { speed: T.hailSpeed, damage: T.hailDamage, art: 'shard' });
    }
    w.sfx('swoop');
  }
  if (e.timer <= 0) setState(e, 'hover', T.hover[e.phase]);
}

function react(w: World, e: Enemy, { damage, weapon }: Hit): boolean {
  if (e.state === 'dying') return true;
  if (e.z > 8) return false;
  if (e.state === 'dazed' && !stuns(weapon)) hurtBoss(w, e, damage, T.phases);
  else blockBlow(w, e);
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  const down = e.state === 'dazed' || e.state === 'dying';
  const angry = e.state === 'cast' || e.state === 'gaze' || e.state === 'shriek';
  const img = sprite(down ? 'squallDown' : angry && (time >> 2) & 1 ? 'squallLit' : 'squall');
  const [cx, base] = [Math.round(centerX(e)), Math.round(e.y + e.h - e.z + Math.sin(time / 17) * (down ? 0 : 2))];
  if (!down) drawRain(ctx, cx, base, Math.round(e.y + e.h), time);
  drawSprite(ctx, img, cx - img.w / 2 + (angry ? ((time >> 1) & 1) * 2 - 1 : 0), base - img.h + 2, { flash: e.flash > 0 });
}

function drawRain(ctx: Ctx, cx: number, top: number, bottom: number, time: number): void {
  ctx.fillStyle = P.d;
  for (let i = 0; i < 9; i++) {
    const fall = (time * 3 + i * 17) % Math.max(8, bottom - top);
    ctx.fillRect(cx - 16 + i * 4, top + fall, 1, 4);
  }
}
