import { ROOMS } from './maps';
import { noteFlag } from './save';
import type { World } from './state';
import { BOSSES, DIRS, type Dir, type RoomDef } from './types';

/** A stone outside a story dungeon that a handbell can be heard at. */
export interface Ringstone {
  room: RoomDef;
  tx: number;
  ty: number;
}

/** In the order the story comes to them. */
export const RINGSTONES = BOSSES.map((boss): Ringstone => {
  for (const room of ROOMS) {
    const stone = room.things.find((t) => t.kind === 'ringstone' && t.text === boss);
    if (stone) return { room, tx: stone.tx, ty: stone.ty };
  }
  throw new Error(`No ringstone for "${boss}"`);
});

/** The stones that would answer if the player rang from here: the ones that are awake, and only under open sky. */
export function answering({ progress, room }: Pick<World, 'progress'> & { room: { def: RoomDef } }): Ringstone[] {
  if (!progress.owned.has('handbell') || room.def.area !== 'overworld') return [];
  return RINGSTONES.filter((_, i) => progress.flags.has(noteFlag(BOSSES[i])));
}

/** The nearest stone on the map that lies in a direction from this one. */
export function stoneBeyond(stones: readonly Ringstone[], from: Ringstone, dir: Dir): Ringstone | undefined {
  const { x, y } = DIRS[dir];
  const away = ({ room }: Ringstone) => ({ dx: room.gx - from.room.gx, dy: room.gy - from.room.gy });
  const distance = (stone: Ringstone) => Math.hypot(away(stone).dx, away(stone).dy);
  return stones.filter((s) => away(s).dx * x + away(s).dy * y > 0).sort((a, b) => distance(a) - distance(b))[0];
}
