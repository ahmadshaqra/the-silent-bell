import type { Input } from '../engine/input';
import type { Ctx } from '../engine/renderer';
import { FEEL } from '../data/tuning';
import type { SoundName } from '../data/sounds';
import { createEnemy, drawEnemy, updateEnemies } from './enemies';
import { findRoom } from './maps';
import { drawParticles, updateParticles } from './particles';
import { drawPickup, updatePickups } from './pickups';
import { createPlayer, drawPlayer, updatePlayer } from './player';
import { Room } from './room';
import { drawShot, updateShots } from './shots';
import type { Action, Progress, World } from './types';

/** Starts play in a room, at its spawn point. */
export function createWorld(
  roomId: string,
  progress: Progress,
  input: Input<Action>,
  sfx: (name: SoundName) => void,
): World {
  const def = findRoom(roomId);
  if (!def.spawn) throw new Error(`Room "${roomId}" has no spawn point`);
  return { input, sfx, progress, player: createPlayer(def.spawn.x, def.spawn.y), shake: 0, freeze: 0, ...populate(roomId) };
}

/** Fresh contents for a room. Everything here is thrown away when the player leaves. */
function populate(roomId: string): Pick<World, 'room' | 'enemies' | 'shots' | 'pickups' | 'particles' | 'time'> {
  const def = findRoom(roomId);
  return {
    room: new Room(def),
    enemies: def.enemies.map((e) => createEnemy(e.kind, e.tx, e.ty)),
    shots: [],
    pickups: [],
    particles: [],
    time: 0,
  };
}

export function updateWorld(w: World): void {
  if (w.shake > 0) w.shake--;
  if (w.freeze > 0) {
    w.freeze--;
    return;
  }
  w.time++;
  updatePlayer(w);
  updateEnemies(w);
  updateShots(w);
  updatePickups(w);
  updateParticles(w);
}

/** Draws the playfield with the room's top-left corner at the origin. */
export function drawWorld(ctx: Ctx, w: World): void {
  ctx.save();
  if (w.shake > 0) ctx.translate(shakeOffset(w.shake), shakeOffset(w.shake + 2));
  ctx.drawImage(w.room.background, 0, 0);
  // Whatever stands lower on the screen is nearer, so it is drawn later.
  const upright = [
    ...w.pickups.map((p) => ({ y: p.y + p.h, draw: () => drawPickup(ctx, p) })),
    ...w.enemies.map((e) => ({ y: e.y + e.h, draw: () => drawEnemy(ctx, e, w.time) })),
    { y: w.player.y + w.player.h, draw: () => drawPlayer(ctx, w.player) },
  ].sort((a, b) => a.y - b.y);
  for (const { draw } of upright) draw();
  for (const s of w.shots) drawShot(ctx, s, w.time);
  drawParticles(ctx, w);
  ctx.restore();
}

function shakeOffset(frame: number): number {
  const size = Math.min(FEEL.shakeSize, Math.ceil(frame / 3));
  return [size, -size, 0, -size, size, 0][frame % 6];
}
