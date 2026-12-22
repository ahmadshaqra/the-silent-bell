import { centerX, type Rect } from '../engine/collision';
import { hash2 } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { FEEL } from '../data/tuning';
import { sprite } from './assets';
import { drawBoomerang, updateBoomerang } from './boomerang';
import { drawDialogue, updateDialogue } from './dialogue';
import { createEnemy, drawEnemy, updateEnemies } from './enemies';
import { usableThing } from './interact';
import { drawParticles, updateParticles } from './particles';
import { drawPickup, placedPickups, updatePickups } from './pickups';
import { createPlayer, drawPlayer, updatePlayer } from './player';
import { updatePuzzles } from './puzzles';
import { Room } from './room';
import { BOSS_FLAG } from './save';
import { drawShot, updateShots } from './shots';
import { drawThing, isFlat } from './things';
import type { Game, Progress, RoomDef, World } from './types';

/** Starts play in a room, at its spawn point. */
export function createWorld(def: RoomDef, progress: Progress, { input, sfx }: Pick<Game, 'input' | 'sfx'>): World {
  if (!def.spawn) throw new Error(`Room "${def.id}" has no spawn point`);
  const player = createPlayer(def.spawn.x, def.spawn.y);
  return { input, sfx, progress, player, dialogue: null, shake: 0, freeze: 0, won: false, ...populate(def, progress) };
}

/** Swaps in a new room. The caller places the player. */
export function enterRoom(w: World, def: RoomDef): void {
  Object.assign(w, populate(def, w.progress));
}

/** Fresh contents for a room. Everything here is thrown away when the player leaves. */
function populate(def: RoomDef, progress: Progress) {
  return {
    room: new Room(def, progress.flags),
    enemies: def.enemies.filter((e) => e.kind !== 'boss' || !progress.flags.has(BOSS_FLAG)).map((e) => createEnemy(e.kind, e.tx, e.ty)),
    shots: [],
    pickups: placedPickups(def, progress.flags),
    boomerang: null,
    particles: [],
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
  updatePlayer(w);
  // Once the player falls, the room holds its breath.
  if (w.player.state !== 'dead') {
    updatePuzzles(w);
    updateEnemies(w);
    updateShots(w);
    updateBoomerang(w);
    updatePickups(w);
  }
  updateParticles(w);
}

/** Draws the playfield with the room's top-left corner at the origin. */
export function drawWorld(ctx: Ctx, w: World, withPlayer = true): void {
  const { room, player } = w;
  ctx.save();
  if (w.shake > 0) ctx.translate(shakeOffset(w.shake), shakeOffset(w.shake + 2));
  ctx.drawImage(room.background, 0, 0);
  drawRipples(ctx, w);
  for (const t of room.things) if (isFlat(t)) drawThing(ctx, t, w.time);

  const shade = room.def.theme === 'crypt' ? 'shadowCrypt' : 'shadowField';
  const shadow = (r: Rect, name = shade) => {
    const img = sprite(name);
    drawSprite(ctx, img, centerX(r) - img.w / 2, r.y + r.h - img.h / 2);
  };
  for (const e of w.enemies) shadow(e, e.kind === 'boss' ? 'shadowLarge' : shade);
  if (withPlayer && player.state !== 'dead') shadow(player);

  // Whatever stands lower on the screen is nearer, so it is drawn later.
  const upright = [
    ...room.things.filter((t) => !isFlat(t)).map((t) => ({ y: t.y + t.h - 4, draw: () => drawThing(ctx, t, w.time) })),
    ...w.pickups.map((p) => ({ y: p.y + p.h, draw: () => drawPickup(ctx, p) })),
    ...w.enemies.map((e) => ({ y: e.y + e.h, draw: () => drawEnemy(ctx, e, w.time) })),
  ];
  if (withPlayer) upright.push({ y: player.y + player.h, draw: () => drawPlayer(ctx, player) });
  upright.sort((a, b) => a.y - b.y);
  for (const { draw } of upright) draw();

  for (const s of w.shots) drawShot(ctx, s, w.time);
  if (w.boomerang) drawBoomerang(ctx, w.boomerang);
  drawParticles(ctx, w);
  const target = withPlayer && !w.dialogue && usableThing(w);
  if (target) drawSprite(ctx, sprite('prompt'), centerX(target) - 5.5, Math.min(target.y, player.y - 6) - 13);
  if (w.dialogue) drawDialogue(ctx, w, w.dialogue);
  ctx.restore();
}

function drawRipples(ctx: Ctx, { room, time }: World): void {
  for (const { x, y } of room.water) {
    // Each tile runs on its own offset so the water doesn't blink in unison.
    const phase = (time + hash2(x, y) * 400) % 200;
    if (phase < 90) drawSprite(ctx, sprite(phase < 45 ? 'ripple0' : 'ripple1'), x + 2, y + 6);
  }
}

function shakeOffset(frame: number): number {
  const size = Math.min(FEEL.shakeSize, Math.ceil(frame / 3));
  return [size, -size, 0, -size, size, 0][frame % 6];
}
