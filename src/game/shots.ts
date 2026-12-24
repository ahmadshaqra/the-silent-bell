import { centerX, centerY, overlaps, touchesSolid, type Rect } from '../engine/collision';
import type { Vec } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { DARTS, SHOT as T } from '../data/tuning';
import { sprite } from './assets';
import { affectThing } from './effects';
import { hitEnemy } from './enemies';
import { burst } from './particles';
import { hurtPlayer } from './harm';
import type { Shot, ShotArt, World } from './state';
import { DIRS, type Weapon } from './types';

const SIZE: Record<ShotArt, number> = { shot: 6, wail: 6, flame: 10, splash: 6, shard: 5, toll: 6, dart: 6, beam: 12, fire: 9, web: 7, wave: 9, ball: 9, petal: 6, gold: 7, candle: 6, mud: 7 };
/** What the player's own shots count as when they hit something. */
const WEAPONS: Partial<Record<ShotArt, Weapon>> = { flame: 'flame', dart: 'dart', beam: 'sword', wave: 'sword' };
/** Drawn pointing the way they fly. */
const POINTED: readonly ShotArt[] = ['dart', 'beam'];

interface ShotOptions {
  speed: number;
  damage: number;
  art: ShotArt;
  /** Frames before it fizzles out. Unlimited unless given. */
  life?: number;
  friendly?: boolean;
  /** Goes on through whatever it hits. */
  piercing?: boolean;
}

export function fireShot(w: World, x: number, y: number, dir: Vec, { speed, damage, art, life = Infinity, friendly = false, piercing }: ShotOptions): void {
  const size = SIZE[art];
  w.shots.push({ x: x - size / 2, y: y - size / 2, w: size, h: size, vx: dir.x * speed, vy: dir.y * speed, damage, art, life, friendly, ...(piercing && { struck: new Set() }) });
}

export function updateShots(w: World): void {
  w.shots = w.shots.filter((s) => {
    s.x += s.vx;
    s.y += s.vy;
    if (--s.life <= 0) return false;
    if (s.friendly) return flyOnward(w, s);
    if (touchesSolid(s, w.room.shotSolid)) return popShot(w, s);
    if (overlaps(s, w.player) && isParried(w, s)) {
      w.sfx('clink');
      if (!w.progress.owned.has('mirror')) return popShot(w, s);
      // Back where it came from, and with interest.
      Object.assign(s, { vx: -s.vx, vy: -s.vy, friendly: true, damage: s.damage * T.mirrored, life: T.mirrorLife });
      return true;
    }
    if (overlaps(s, w.player) && hurtPlayer(w, s.damage, s, s.art === 'fire')) return popShot(w, s);
    return true;
  });
}

/** A shield turns away whatever flies at the front of someone who isn't busy with something else. */
function isParried({ player: p, progress }: World, s: Shot): boolean {
  const shield = progress.owned.has('mirror') || progress.owned.has('buckler');
  if (!shield || p.state !== 'walk' || p.charge > 0) return false;
  const { x, y } = DIRS[p.facing];
  return -(s.vx * x + s.vy * y) > Math.hypot(s.vx, s.vy) * 0.6;
}

/** The player's own shots are used up by the first thing they do something to. */
function flyOnward(w: World, s: Shot): boolean {
  // Anything turned back by a mirror counts as part of what Fenn is wearing.
  const weapon = WEAPONS[s.art] ?? 'armour';
  for (const e of w.enemies) {
    if (s.struck?.has(e) || !overlaps(s, e) || !hitEnemy(w, e, { weapon, damage: s.damage, from: w.player })) continue;
    if (!s.struck) return false;
    s.struck.add(e);
  }
  // The ring thrown by the noon blade is as good as a flame.
  const lit = s.art === 'beam' && w.progress.owned.has('noon');
  if (w.room.things.some((t) => overlaps(s, t) && (affectThing(w, t, weapon) || (lit && affectThing(w, t, 'flame'))))) return false;
  return s.art === 'flame' || !touchesSolid(s, w.room.shotSolid) || popShot(w, s);
}

/** Shots in every direction at once. `turn` is how far round the first one is, as a share of the gap between them. */
export function fireRing(w: World, from: Rect, count: number, options: ShotOptions, turn = 0.5): void {
  for (let i = 0; i < count; i++) {
    const angle = ((i + turn) / count) * Math.PI * 2;
    const dir = { x: Math.cos(angle), y: Math.sin(angle) };
    fireShot(w, centerX(from) + dir.x * T.ringStart, centerY(from) + dir.y * T.ringStart, dir, options);
  }
}

export function throwDart(w: World): boolean {
  const p = w.player;
  const dir = DIRS[p.facing];
  fireShot(w, centerX(p) + dir.x * 8, centerY(p) - 2 + dir.y * 8, dir, { speed: DARTS.speed, damage: DARTS.damage, art: 'dart', life: DARTS.life, friendly: true });
  w.sfx('throw');
  return true;
}

/** Returns false so it can end a filter callback. */
export function popShot(w: World, s: Shot): false {
  burst(w, 'spark', centerX(s), centerY(s));
  return false;
}

export function drawShot(ctx: Ctx, s: Shot, time: number): void {
  const facing = Math.abs(s.vx) > Math.abs(s.vy) ? 'Side' : s.vy < 0 ? 'Up' : 'Down';
  const img = sprite(s.art + (POINTED.includes(s.art) ? facing : (time >> 2) & 1));
  drawSprite(ctx, img, centerX(s) - img.w / 2, centerY(s) - img.h / 2, { flip: POINTED.includes(s.art) && s.vx < 0 });
}
