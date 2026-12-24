import type { Vec } from '../engine/math';
import { TERRAIN } from '../data/legend';
import { THEMES, type Theme } from '../data/themes';
import { tintedSprite } from './assets';
import { findGlass, findLightways, type Pane } from './glass';
import { hasFooting } from './maps';
import { bakeRoom } from './roomArt';
import type { Progress } from './state';
import { createThing, isPresent, isSolid, stopsShots, type Thing } from './things';
import { COLS, ROWS, type RoomDef } from './types';

/** A room in play: the map plus whatever has changed since the player walked in. */
export class Room {
  readonly background: HTMLCanvasElement;
  readonly water: readonly { x: number; y: number }[];
  readonly theme: Theme;
  /** Floor that gives way. */
  readonly glass: Pane[];
  /** Floor that only some people can see. */
  readonly lightways: ReturnType<typeof findLightways>;
  things: Thing[];
  /** Things by tile, so collision checks don't have to search. */
  private readonly cells: (Thing | undefined)[] = [];

  /** Set once the room's puzzle is solved for good. */
  readonly solvedFlag: string;
  /** Gates are open while this is true. */
  powered: boolean;

  constructor(
    readonly def: RoomDef,
    private readonly progress: Progress,
  ) {
    const { flags } = progress;
    this.background = bakeRoom(def);
    this.theme = THEMES[def.theme];
    this.glass = findGlass(def);
    this.lightways = findLightways(def);
    this.water = this.theme.chasm ? [] : findWater(def);
    this.solvedFlag = `${def.id}:solved`;
    this.powered = flags.has(this.solvedFlag);
    // Keys and echoes are pickups rather than fixtures, so the world spawns those.
    this.things = def.things.filter((t) => t.kind !== 'key' && t.kind !== 'echo' && isPresent(t, progress)).map((t) => createThing(def, t, flags));
    for (const t of this.things) this.cells[index(t.tx, t.ty)] = t;
    if (this.powered) this.restoreSolved();
  }

  thingAt(tx: number, ty: number): Thing | undefined {
    return inside(tx, ty) ? this.cells[index(tx, ty)] : undefined;
  }

  /** Takes a thing out of the room, optionally leaving a mark on the ground. */
  remove(t: Thing, mark?: string): void {
    this.things = this.things.filter((other) => other !== t);
    this.cells[index(t.tx, t.ty)] = undefined;
    if (mark) this.background.getContext('2d')?.drawImage(tintedSprite(mark, this.def.theme).normal, t.x, t.y);
  }

  /** Starts a block moving one tile. Both tiles stay solid until it arrives. */
  startSlide(t: Thing, dir: Vec): void {
    t.leaving = { tx: t.tx, ty: t.ty };
    this.moveTile(t, t.tx + dir.x, t.ty + dir.y);
  }

  endSlide(t: Thing): void {
    if (t.leaving) this.cells[index(t.leaving.tx, t.leaving.ty)] = undefined;
    t.leaving = undefined;
  }

  private moveTile(t: Thing, tx: number, ty: number): void {
    t.tx = tx;
    t.ty = ty;
    this.cells[index(tx, ty)] = t;
  }

  /** Puts a solved puzzle back the way the player left it. */
  private restoreSolved(): void {
    const plates = this.things.filter((t) => t.kind === 'plate');
    for (const block of this.things.filter((t) => t.kind === 'block')) {
      const plate = plates.pop();
      if (!plate) break;
      this.cells[index(block.tx, block.ty)] = undefined;
      this.moveTile(block, plate.tx, plate.ty);
      Object.assign(block, { x: plate.x, y: plate.y });
    }
    for (const t of this.things) if (['gate', 'chime', 'plate', 'torch', 'peg'].includes(t.kind)) t.on = true;
  }

  /** Blocks walking. Beyond the edge counts as solid; leaving a room is handled by the scene. */
  readonly solid = (tx: number, ty: number): boolean => {
    return !hasFooting(this.def, tx, ty, this.progress.owned) || this.blocked(tx, ty);
  };

  /** Like `solid`, for someone who can sail over open water or a drop. */
  readonly leapSolid = (tx: number, ty: number): boolean =>
    !(inside(tx, ty) && ['water', 'lightway'].includes(this.terrain(tx, ty).art)) && this.solid(tx, ty);

  /** Blocks enemies, which can't swim, know better than to walk on glass, and keep off the border so nobody ambushes a doorway. */
  readonly enemySolid = (tx: number, ty: number): boolean =>
    tx <= 0 || ty <= 0 || tx >= COLS - 1 || ty >= ROWS - 1 || !!this.terrain(tx, ty).brittle || !this.terrain(tx, ty).walk || this.blocked(tx, ty);

  /** Blocks shots and the boomerang. */
  readonly shotSolid = (tx: number, ty: number): boolean => {
    if (!inside(tx, ty) || !this.terrain(tx, ty).fly) return true;
    const thing = this.cells[index(tx, ty)];
    return !!thing && stopsShots(thing);
  };

  private blocked(tx: number, ty: number): boolean {
    const thing = this.cells[index(tx, ty)];
    return !!thing && isSolid(thing);
  }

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
