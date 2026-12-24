import { centerX, centerY, overlaps, type Rect } from '../engine/collision';
import { lerp } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { PALETTE as P } from '../data/palette';
import { BEAM, LUNGE, SPIN, SWORD as T } from '../data/tuning';
import { affectThing } from './effects';
import { hitEnemy } from './enemies';
import { fireShot, popShot } from './shots';
import type { Player, Progress, World } from './state';
import { DIRS, isBoss, type Blade, type Dir } from './types';

export const SWING_FRAMES = T.windup + T.active + T.recover;
const BASE_ANGLE: Record<Dir, number> = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
const HILT = 7;

/** From plainest to finest, with the colours of the metal: body, shine and trail. */
export const BLADES: readonly Blade[] = ['edge', 'temper', 'song', 'gale', 'noon', 'winter', 'dawn'];
const METAL = [
  [P[4], P[5], P.e], [P.d, P.e, P.e], [P.m, P.o, P.m], [P.r, P[5], P.r],
  [P.c, P.e, P.d], [P.n, P.o, P.m], [P.e, P[5], P[5]], [P.n, P[5], P.o],
] as const;

export const finestBlade = (p: Progress): Blade | undefined => BLADES.filter((blade) => p.owned.has(blade)).at(-1);
/** Every blade adds to the ones before it, except that nothing could be better than the last. */
export const swordLevel = (p: Progress): number => (p.owned.has('dawn') ? BLADES.length : BLADES.filter((blade) => p.owned.has(blade)).length);
export const swordDamage = (p: Progress): number => T.damage[swordLevel(p)];

function bladeAngle(p: Player, frame = p.timer): number {
  const base = BASE_ANGLE[p.facing];
  // Mirrored for left, so the swing matches the flipped sprite.
  const side = p.facing === 'left' ? -1 : 1;
  if (p.state === 'lunge') return base;
  if (p.state === 'spin') return base + side * SPIN.sweep * (frame / SPIN.frames);
  if (p.state === 'walk') return base + side * T.arcTo; // held ready while charging
  const t = Math.min(1, Math.max(0, (frame - T.windup) / (T.active - 1)));
  return base + side * lerp(T.arcFrom, T.arcTo, 1 - (1 - t) ** 2);
}

/** Hit boxes strung along the blade. Close enough together that nothing slips between them. */
function bladeBoxes(p: Player): Rect[] {
  const angle = bladeAngle(p);
  const reach = p.state === 'lunge' ? LUNGE.reach : T.reach;
  return [HILT + 1, HILT + 6, reach - 3].map((r) => ({
    x: centerX(p) + Math.cos(angle) * r - 5,
    y: centerY(p) - 2 + Math.sin(angle) * r - 5,
    w: 10,
    h: 10,
  }));
}

function strength(p: Player, progress: Progress): number {
  const base = swordDamage(progress);
  return p.state === 'spin' ? base * SPIN.power : p.state === 'lunge' ? base + LUNGE.bonus : base;
}

/** Runs once per frame while the blade is moving. */
export function updateSwing(w: World): void {
  const p = w.player;
  if (p.state === 'swing') {
    if (p.timer === T.windup) throwRing(w);
    if (p.timer < T.windup || p.timer >= T.windup + T.active) return;
  }
  const boxes = bladeBoxes(p);
  const hits = (target: Rect) => !p.struck.has(target) && boxes.some((b) => overlaps(b, target));

  const damage = strength(p, w.progress);
  for (const e of w.enemies) {
    if (!hits(e)) continue;
    p.struck.add(e);
    hitEnemy(w, e, { weapon: 'sword', damage, from: p });
    // The winter blade stops them where they stand.
    if (p.state === 'spin' && w.progress.owned.has('winter') && !isBoss(e.kind) && e.hp > 0) hitEnemy(w, e, { weapon: 'frost', damage: 0, from: p });
  }
  // Grass and pots are generous targets: clipping any part of the tile will do.
  for (const t of w.room.things.filter(hits)) {
    p.struck.add(t);
    affectThing(w, t, 'sword');
  }
  w.shots = w.shots.filter((s) => {
    if (s.friendly || !hits(s)) return true;
    w.sfx('clink');
    return popShot(w, s);
  });
}

/** The singing blade throws a ring at full health. The dawn blade always does. */
function throwRing(w: World): void {
  const { player: p, progress } = w;
  const sings = progress.owned.has('dawn') || (progress.owned.has('song') && p.hp === p.maxHp);
  if (!sings || w.shots.some((s) => s.art === 'beam')) return;
  const { x, y } = DIRS[p.facing];
  const damage = Math.ceil(swordDamage(progress) * BEAM.share);
  fireShot(w, centerX(p) + x * 12, centerY(p) - 2 + y * 12, { x, y }, { speed: BEAM.speed, damage, art: 'beam', life: BEAM.life, friendly: true, piercing: progress.owned.has('gale') });
  w.sfx('beam');
}

export function drawSword(ctx: Ctx, p: Player, blade: Blade | undefined): void {
  const [body, shine, trail] = METAL[blade ? BLADES.indexOf(blade) + 1 : 0];
  const cx = centerX(p);
  const cy = centerY(p) - 2;
  const plot = (angle: number, from: number, to: number, size: number, colour: string) => {
    ctx.fillStyle = colour;
    for (let r = from; r <= to; r++) {
      ctx.fillRect(Math.round(cx + Math.cos(angle) * r - size / 2), Math.round(cy + Math.sin(angle) * r - size / 2), size, size);
    }
  };
  const reach = p.state === 'lunge' ? LUNGE.reach : p.state === 'walk' ? T.reach - 5 : T.reach;
  const spinning = p.state === 'spin';
  if (spinning || (p.state === 'swing' && p.timer < T.windup + T.active)) {
    // The trail follows the tip and thins out behind the blade.
    const length = spinning ? 16 : 8;
    for (let i = length; i > 0; i--) {
      const angle = bladeAngle(p, p.timer - i * 0.35);
      const thin = i > length / 2;
      plot(angle, reach - 7 + (i * 4.8) / length, reach, thin ? 1 : 2, thin ? P.d : trail);
    }
  }
  const angle = bladeAngle(p);
  plot(angle, HILT - 2, reach, 4, P[0]);
  plot(angle, HILT - 1, HILT, 2, P.g);
  plot(angle, HILT + 1, HILT + 2, 3, P.n);
  plot(angle, HILT + 3, reach - 1, 2, body);
  plot(angle, HILT + 3, reach - 1, 1, shine);
  // A glint runs up the blade once a spin is ready.
  if (p.charge >= SPIN.charge) plot(angle, HILT + 3 + ((p.charge >> 1) % (reach - HILT - 3)), HILT + 4 + ((p.charge >> 1) % (reach - HILT - 3)), 4, P[5]);
}
