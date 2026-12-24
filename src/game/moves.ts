import { centerX, centerY, moveBox, overlaps, touchesSolid } from '../engine/collision';
import { normalize } from '../engine/math';
import { ARMOUR, DASH, LUNGE, PLAYER, SPIN } from '../data/tuning';
import { wears } from './armour';
import { hitEnemy } from './enemies';
import { burst } from './particles';
import { hurtPlayer } from './harm';
import { terrainAt } from './maps';
import { fireRing } from './shots';
import type { Player, PlayerState, World } from './state';
import { SWING_FRAMES, swordDamage, updateSwing } from './sword';
import { DIRS } from './types';

/** Everything beyond walking and swinging: dashing, spinning and lunging. */

function setState(p: Player, state: PlayerState): void {
  p.state = state;
  p.timer = 0;
}

/** Starts a dash or a spin if the player has asked for one. */
export function tryMove(w: World, p: Player): boolean {
  if (p.rest > 0) p.rest--;
  else if (w.input.consume('dash', PLAYER.inputBuffer)) return startDash(w, p);
  if (!w.progress.owned.has('spin')) return false;
  if (w.input.held('sword')) {
    if (++p.charge === SPIN.charge) {
      burst(w, 'spark', centerX(p), centerY(p) - 4);
      w.sfx('charged');
    }
    return false;
  }
  const ready = p.charge >= SPIN.charge;
  p.charge = 0;
  if (!ready) return false;
  setState(p, 'spin');
  p.struck.clear();
  if (wears(w.progress, 'tide')) callWave(w);
  w.sfx('spin');
  return true;
}

/** The tidecaller throws a ring of water off every spin. */
function callWave(w: World): void {
  const damage = Math.ceil(swordDamage(w.progress) * ARMOUR.waveShare);
  fireRing(w, w.player, ARMOUR.waveShots, { speed: ARMOUR.waveSpeed, damage, art: 'wave', life: ARMOUR.waveLife, friendly: true });
}

export const isCharging = (p: Player) => p.charge > SWING_FRAMES;

function startDash(w: World, p: Player): boolean {
  const [dx, dy] = [w.input.axis('left', 'right'), w.input.axis('up', 'down')];
  p.heading = dx || dy ? normalize(dx, dy) : { ...DIRS[p.facing] };
  if (dx || dy) p.facing = dx ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
  p.vel = { x: 0, y: 0 };
  p.charge = 0;
  p.aloft = 0;
  p.struck.clear();
  setState(p, 'dash');
  burst(w, 'dust', centerX(p), p.y + p.h);
  w.sfx('dash');
  return true;
}

/** Over solid ground this is a quick dodge. With the cape, it carries on across small gaps, and with the windcloak across wider ones. */
export function dash(w: World, p: Player): void {
  const { owned } = w.progress;
  const solid = owned.has('cape') || owned.has('windcloak') ? w.room.leapSolid : w.room.solid;
  moveBox(p, p.heading.x * DASH.speed, p.heading.y * DASH.speed, solid);
  if (wears(w.progress, 'nightsilk')) cutThrough(w, p);
  if (touchesSolid(p, w.room.solid)) {
    if (++p.aloft > (owned.has('windcloak') ? DASH.glide : DASH.aloft)) fallShort(w, p);
    return;
  }
  // Gaps crossed one after another each count on their own.
  p.aloft = 0;
  markFooting(w, p);
  if (owned.has('lunge') && p.timer > 3 && w.input.consume('sword', PLAYER.inputBuffer)) {
    setState(p, 'lunge');
    p.struck.clear();
    w.sfx('lunge');
  } else if (p.timer >= DASH.frames) {
    p.rest = owned.has('twinstep') ? DASH.twinRest : DASH.rest;
    setState(p, 'walk');
  }
}

/** Nightsilk has edges, at speed. */
function cutThrough(w: World, p: Player): void {
  const reach = ARMOUR.silkReach;
  const edge = { x: p.x - reach, y: p.y - reach, w: p.w + reach * 2, h: p.h + reach * 2 };
  for (const e of w.enemies) {
    if (p.struck.has(e) || !overlaps(edge, e)) continue;
    p.struck.add(e);
    hitEnemy(w, e, { weapon: 'armour', damage: swordDamage(w.progress), from: p });
  }
}

/** Remembers where the player last stood on something that can be relied on. */
export function markFooting(w: World, p: Player): void {
  const under = terrainAt(w.room.def, Math.floor(centerX(p) / 16), Math.floor(centerY(p) / 16));
  if (!under?.brittle) p.footing = { x: p.x, y: p.y };
}

/** Back to where the ground ran out, a little worse for it. */
export function fallShort(w: World, p: Player): void {
  burst(w, w.room.theme.chasm ? 'puff' : 'steam', centerX(p), centerY(p));
  Object.assign(p, p.footing);
  p.rest = DASH.rest;
  setState(p, 'walk');
  hurtPlayer(w, DASH.fallDamage, p);
  p.knock = { x: 0, y: 0 };
  w.sfx('splash');
}

export function lunge(w: World, p: Player): void {
  if (p.timer < LUNGE.frames) {
    moveBox(p, DIRS[p.facing].x * LUNGE.speed, DIRS[p.facing].y * LUNGE.speed, w.room.solid);
    updateSwing(w);
  }
  if (p.timer < LUNGE.frames + LUNGE.recover) return;
  p.rest = DASH.rest;
  setState(p, 'walk');
}

export function spin(w: World, p: Player): void {
  updateSwing(w);
  if (p.timer >= SPIN.frames) setState(p, 'walk');
}
