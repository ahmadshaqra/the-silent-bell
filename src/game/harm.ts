import { centerX, centerY, type Rect } from '../engine/collision';
import { ARMOUR, DASH, FEEL, MEALS, PLAYER as T, RANK } from '../data/tuning';
import { guardOf, wears } from './armour';
import { heal, knockback, soak, takeHit } from './combat';
import { hitEnemy } from './enemies';
import { burst } from './particles';
import type { Progress, World } from './state';
import { isBoss } from './types';

/** Returns true if the hit landed, even if armour took all the harm out of it. */
export function hurtPlayer(w: World, damage: number, source: Rect, fire = false): boolean {
  const { player: p, progress } = w;
  if (p.invuln > 0 || p.hp <= 0) return false;
  // Nothing can touch the player while the grapple is reeling them in.
  if (w.hook?.state === 'pull' || (p.state === 'dash' && p.timer <= DASH.safe)) return false;
  if (fire && wears(progress, 'clinker')) return false;

  // Nobody hits themselves any harder for being a long way from home.
  const harm = damage + (source === p ? 0 : RANK.harm[w.room.def.rank]);
  const padding = wears(progress, 'coat') && harm >= ARMOUR.heavy ? ARMOUR.padding : 0;
  const blow = soak(harm, guardOf(progress.worn) + padding + (p.meal?.food === 'pie' ? MEALS.guard : 0), p.soaked);
  p.soaked = blow.soaked;
  const fatal = blow.damage >= p.hp;
  const saved = fatal && wears(progress, 'warden') && !p.spent;
  const revived = fatal && !saved && hasPhial(progress);
  const result = takeHit(p, saved || revived ? p.hp - 1 : blow.damage, T.invulnFrames);
  if (saved) lastStand(w);
  else if (revived) drinkPhial(w);
  else if (wears(progress, 'rimeguard')) freezeAround(w, ARMOUR.frostRadius);

  w.shake = Math.max(w.shake, FEEL.shakeLight);
  w.freeze = FEEL.hurtFreeze;
  burst(w, blow.damage > 0 ? 'hurt' : 'spark', centerX(p), centerY(p));
  w.sfx(result === 'killed' ? 'die' : blow.damage > 0 ? 'hurt' : 'clink');
  // Clinker plate is too heavy to be knocked about in, or to be put off by anything.
  if (result === 'hurt' && wears(progress, 'clinker')) return true;
  // Knocked out of a leap, the player is back where it began, never on the far side.
  if (p.aloft > 0) Object.assign(p, p.footing);
  p.aloft = 0;
  p.knock = knockback(source, p, T.knockSpeed);
  p.vel = { x: 0, y: 0 };
  p.charge = 0;
  p.timer = 0;
  p.state = result === 'killed' ? 'dead' : 'hurt';
  w.hook = null;
  return true;
}

const hasPhial = ({ owned, tonic }: Progress) => owned.has('phial') && tonic > 0;

/** The phial sees to it that somebody who is about to fall drinks their tonic. */
function drinkPhial(w: World): void {
  w.progress.tonic--;
  heal(w.player, w.player.maxHp);
  w.sfx('tonic');
}

/** Harm that no armour can turn aside, such as the weather. */
export function wearDown(w: World, damage: number): void {
  const { player: p, progress } = w;
  if (p.hp <= damage && hasPhial(progress)) return drinkPhial(w);
  p.hp = Math.max(0, p.hp - damage);
  w.sfx(p.hp > 0 ? 'hurt' : 'die');
  if (p.hp === 0) Object.assign(p, { state: 'dead', timer: 0, charge: 0 });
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
