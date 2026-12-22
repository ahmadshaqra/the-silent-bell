import { TERRAIN } from '../data/legend';
import { sprite } from './assets';
import { bakeRoom } from './roomArt';
import { createThing, isSolid, stopsShots, type Thing } from './things';
import { COLS, ROWS, type RoomDef } from './types';

/** A room in play: the map plus whatever has changed since the player walked in. */
export class Room {
  readonly background: HTMLCanvasElement;
  readonly water: readonly { x: number; y: number }[];
  things: Thing[];
  /** Things by tile, so collision checks don't have to search. */
  private readonly cells: (Thing | undefined)[] = [];

  constructor(
    readonly def: RoomDef,
    flags: ReadonlySet<string>,
  ) {
    this.background = bakeRoom(def);
    this.water = def.theme === 'field' ? findWater(def) : [];
    this.things = def.things.map((t) => createThing(def.id, t, flags));
    for (const t of this.things) this.cells[index(t.tx, t.ty)] = t;
  }

  thingAt(tx: number, ty: number): Thing | undefined {
    return inside(tx, ty) ? this.cells[index(tx, ty)] : undefined;
  }

  /** Takes a thing out of the room, optionally leaving a mark on the ground. */
  remove(t: Thing, mark?: string): void {
    this.things = this.things.filter((other) => other !== t);
    this.cells[index(t.tx, t.ty)] = undefined;
    if (mark) this.background.getContext('2d')?.drawImage(sprite(mark).normal, t.x, t.y);
  }

  /** Blocks walking. Beyond the edge counts as solid; leaving a room is handled by the scene. */
  readonly solid = (tx: number, ty: number): boolean => {
    if (!inside(tx, ty) || !this.terrain(tx, ty).walk) return true;
    const thing = this.cells[index(tx, ty)];
    return !!thing && isSolid(thing);
  };

  /** Blocks enemies, which also keep off the border so nobody ambushes a doorway. */
  readonly enemySolid = (tx: number, ty: number): boolean =>
    tx <= 0 || ty <= 0 || tx >= COLS - 1 || ty >= ROWS - 1 || this.solid(tx, ty);

  /** Blocks shots and the boomerang. */
  readonly shotSolid = (tx: number, ty: number): boolean => {
    if (!inside(tx, ty) || !this.terrain(tx, ty).fly) return true;
    const thing = this.cells[index(tx, ty)];
    return !!thing && stopsShots(thing);
  };

  private terrain(tx: number, ty: number) {
    return TERRAIN[this.def.terrain[ty][tx]];
  }
}

const index = (tx: number, ty: number) => ty * COLS + tx;
const inside = (tx: number, ty: number) => tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS;

function findWater(def: RoomDef) {
  return def.terrain.flatMap((row, ty) =>
    [...row].flatMap((ch, tx) => (ch === '~' && def.terrain[ty - 1]?.[tx] === '~' ? [{ x: tx * 16, y: ty * 16 }] : [])),
  );
}
