import { centerX, centerY, type Rect } from '../engine/collision';
import { ARMOUR, DASH, FEEL, PLAYER as T } from '../data/tuning';
import { guardOf, wears } from './armour';
import { knockback, soak, takeHit } from './combat';
import { hitEnemy } from './enemies';
import { burst } from './particles';
import type { World } from './state';
import { isBoss } from './types';

/** Returns true if the hit landed, even if armour took all the harm out of it. */
export function hurtPlayer(w: World, damage: number, source: Rect, fire = false): boolean {
  const { player: p, progress } = w;
  if (p.invuln > 0 || p.hp <= 0) return false;
  // Nothing can touch the player while the grapple is reeling them in.
  if (w.hook?.state === 'pull' || (p.state === 'dash' && p.timer <= DASH.safe)) return false;
  if (fire && wears(progress, 'clinker')) return false;

  const padding = wears(progress, 'coat') && damage >= ARMOUR.heavy ? ARMOUR.padding : 0;
  const blow = soak(damage, guardOf(progress.worn) + padding, p.soaked);
  p.soaked = blow.soaked;
  const saved = blow.damage >= p.hp && wears(progress, 'warden') && !p.spent;
  const result = takeHit(p, saved ? p.hp - 1 : blow.damage, T.invulnFrames);
  if (saved) lastStand(w);
  else if (wears(progress, 'rimeguard')) freezeAround(w, ARMOUR.frostRadius);

  w.shake = Math.max(w.shake, FEEL.shakeLight);
  w.freeze = FEEL.hurtFreeze;
  burst(w, blow.damage > 0 ? 'hurt' : 'spark', centerX(p), centerY(p));
  w.sfx(result === 'killed' ? 'die' : blow.damage > 0 ? 'hurt' : 'clink');
  // Clinker plate is too heavy to be knocked about in, or to be put off by anything.
  if (result === 'hurt' && wears(progress, 'clinker')) return true;
  p.knock = knockback(source, p, T.knockSpeed);
  p.vel = { x: 0, y: 0 };
  p.charge = 0;
  p.timer = 0;
  p.state = result === 'killed' ? 'dead' : 'hurt';
  w.hook = null;
  return true;
}

/** The warden's plate rings, and everything in the room stops to listen. */
function lastStand(w: World): void {
  w.player.spent = true;
  w.shake = FEEL.shakeHeavy;
  freezeAround(w, Infinity);
  w.sfx('bell');
}

function freezeAround(w: World, radius: number): void {
  const p = w.player;
  for (const e of w.enemies) {
    if (isBoss(e.kind) || Math.hypot(centerX(e) - centerX(p), centerY(e) - centerY(p)) > radius) continue;
    if (hitEnemy(w, e, { weapon: 'frost', damage: 0, from: p })) burst(w, 'steam', centerX(e), centerY(e));
  }
}
