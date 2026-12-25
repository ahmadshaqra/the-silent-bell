import { centerX, type Rect } from '../engine/collision';
import { hash2 } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { PALETTE as P } from '../data/palette';
import { FEEL } from '../data/tuning';
import { font, silhouette, sprite } from './assets';
import { drawBoomerang, updateBoomerang } from './boomerang';
import { drawCap, updateCaps } from './caps';
import { drawDialogue, updateDialogue } from './dialogue';
import { castsShadow, drawEnemy, updateEnemies } from './enemies';
import { createEnemy } from './enemies/common';
import { drawHook, updateHook } from './grapple';
import { drawHazard, updateHazards } from './hazards';
import { usableThing } from './interact';
import { cycleItem, usableItems } from './items';
import { drawAir, drawDarkness } from './light';
import { drawParticles, updateParticles } from './particles';
import { drawPickup, placedPickups, updatePickups } from './pickups';
import { createPlayer, updatePlayer } from './player';
import { drawPlayer } from './playerArt';
import { updatePuzzles } from './puzzles';
import { Room } from './room';
import { drawGlass, drawLightways, updateGlass } from './glass';
import { drawBelts, jets, updateMachines } from './machines';
import { beatenFlag } from './save';
import { keyName } from './settings';
import { drawShot, updateShots } from './shots';
import type { Game, Progress, World } from './state';
import { drawThing } from './thingArt';
import { isFlat } from './things';
import { isBoss, SLOT_KEYS, type BossKind, type GuardianKind, type RoomDef } from './types';

/** Set once a room has been visited, which puts it on the map. */
export const seenFlag = (room: string) => `seen:${room}`;

/** Starts play in a room, at its spawn point. */
export function createWorld(def: RoomDef, progress: Progress, { input, sfx, settings }: Pick<Game, 'input' | 'sfx' | 'settings'>): World {
  if (!def.spawn) throw new Error(`Room "${def.id}" has no spawn point`);
  const player = createPlayer(def.spawn.x, def.spawn.y, progress.maxHp);
  return { input, sfx, settings, progress, player, dialogue: null, shake: 0, freeze: 0, homeward: null, ...populate(def, progress) };
}

/** Swaps in a new room. The caller places the player. */
export function enterRoom(w: World, def: RoomDef): void {
  Object.assign(w, populate(def, w.progress));
  w.player.trail = [];
}

/** Fresh contents for a room. Everything here is thrown away when the player leaves. */
function populate(def: RoomDef, progress: Progress) {
  const { flags } = progress;
  flags.add(seenFlag(def.id));
  const room = new Room(def, progress);
  // An echo of a boss stays quiet once its own room has been cleared.
  const isBeaten = (boss: BossKind | GuardianKind) => flags.has(def.rules.has('echo') ? room.solvedFlag : beatenFlag(boss));
  return {
    room,
    enemies: def.enemies.filter((e) => !isBoss(e.kind) || !isBeaten(e.kind)).map((e) => createEnemy(e.kind, e.tx, e.ty, def)),
    shots: [],
    pickups: placedPickups(def, flags),
    boomerang: null,
    hook: null,
    caps: [],
    hazards: [],
    dark: def.rules.has('dark'),
    particles: [],
    calling: null,
    sailing: null,
    time: 0,
  };
}

export function updateWorld(w: World): void {
  if (w.dialogue) return updateDialogue(w, w.dialogue);
  if (w.shake > 0) w.shake--;
  if (w.freeze > 0) {
    w.freeze--;
    return;
  }
  w.time++;
  w.progress.frames++;
  if (w.input.consume('swap')) {
    cycleItem(w.progress);
    w.sfx('blip');
  }
  SLOT_KEYS.forEach((slot, i) => {
    if (w.input.consume(slot)) w.progress.equipped = usableItems(w.progress)[i] ?? w.progress.equipped;
  });
  updatePlayer(w);
  // Once the player falls, the room holds its breath.
  if (w.player.state !== 'dead') {
    updateMachines(w);
    updateGlass(w);
    updateHook(w);
    updateCaps(w);
    updateEnemies(w);
    updateShots(w);
    updateHazards(w);
    updateBoomerang(w);
    updatePickups(w);
    updatePuzzles(w);
  }
  updateParticles(w);
}

/** Draws the playfield with the room's top-left corner at the origin. */
export function drawWorld(ctx: Ctx, w: World, withPlayer = true): void {
  const { room, player } = w;
  ctx.save();
  if (w.shake > 0 && w.settings.shake) ctx.translate(shakeOffset(w.shake), shakeOffset(w.shake + 2));
  ctx.drawImage(room.background, 0, 0);
  drawRipples(ctx, w);
  drawBelts(ctx, w);
  drawGlass(ctx, w);
  drawLightways(ctx, w);
  for (const t of room.things) if (isFlat(t)) drawThing(ctx, t, w.time);

  const shadow = (r: Rect, name = 'shadow') => {
    const img = silhouette(name, room.theme.shadow);
    ctx.drawImage(img, Math.round(centerX(r) - img.width / 2), Math.round(r.y + r.h - img.height / 2));
  };
  for (const e of w.enemies) if (castsShadow(e)) shadow(e, isBoss(e.kind) && e.w > 13 ? 'shadowLarge' : 'shadow');
  if (withPlayer && player.state !== 'dead' && !player.swimming) shadow(player);

  // Whatever stands lower on the screen is nearer, so it is drawn later.
  const upright = [
    ...room.things.filter((t) => !isFlat(t)).map((t) => ({ y: t.y + t.h - 4, draw: () => drawThing(ctx, t, w.time) })),
    ...w.pickups.map((p) => ({ y: p.y + p.h, draw: () => drawPickup(ctx, w, p) })),
    ...w.caps.map((c) => ({ y: c.y + c.h, draw: () => drawCap(ctx, c) })),
    ...w.enemies.map((e) => ({ y: e.y + e.h, draw: () => drawEnemy(ctx, e, w) })),
    ...jets(w).map(({ y, draw }) => ({ y, draw: () => draw(ctx) })),
  ];
  if (withPlayer) upright.push({ y: player.y + player.h, draw: () => drawPlayer(ctx, player, w.progress, room.theme.water[3]) });
  upright.sort((a, b) => a.y - b.y);
  for (const { draw } of upright) draw();

  for (const h of w.hazards) drawHazard(ctx, h);
  for (const s of w.shots) drawShot(ctx, s, w.time);
  if (w.boomerang) drawBoomerang(ctx, w.boomerang);
  drawHook(ctx, w);
  drawParticles(ctx, w);
  drawAir(ctx, w);
  if (w.dark) drawDarkness(ctx, w);
  const target = withPlayer && !w.dialogue && usableThing(w);
  if (target) drawPrompt(ctx, w, centerX(target), Math.min(target.y, player.y - 6) - 13);
  if (w.dialogue) drawDialogue(ctx, w, w.dialogue);
  ctx.restore();
}

/** A bubble with the interact key on it, as long as there is room for its name. */
function drawPrompt(ctx: Ctx, w: World, cx: number, y: number): void {
  const key = keyName(w.settings.keys.interact);
  drawSprite(ctx, sprite('prompt'), cx - 6, y);
  font.drawCentered(ctx, key === 'Enter' ? '↵' : key.length === 1 ? key : '!', Math.round(cx), Math.round(y) + 2, P[0]);
}

function drawRipples(ctx: Ctx, { room, time }: World): void {
  for (const { x, y } of room.water) {
    // Each tile runs on its own offset so the water doesn't blink in unison.
    const phase = (time + hash2(x, y) * 400) % 200;
    if (phase < 90) ctx.drawImage(silhouette(phase < 45 ? 'ripple0' : 'ripple1', room.theme.water[2]), x + 2, y + 6);
  }
}

function shakeOffset(frame: number): number {
  const size = Math.min(FEEL.shakeSize, Math.ceil(frame / 3));
  return [size, -size, 0, -size, size, 0][frame % 6];
}
