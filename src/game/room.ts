import { TERRAIN } from '../data/legend';
import { bakeRoom } from './roomArt';
import { COLS, ROWS, type RoomDef } from './types';

/** A room in play: the map plus whatever has changed since the player walked in. */
export class Room {
  readonly background: HTMLCanvasElement;

  constructor(readonly def: RoomDef) {
    this.background = bakeRoom(def);
  }

  /** Blocks walking. Beyond the edge counts as solid; leaving a room is handled by the scene. */
  readonly solid = (tx: number, ty: number): boolean => !inside(tx, ty) || !this.terrain(tx, ty).walk;

  /** Blocks enemies, which also keep off the border so nobody ambushes a doorway. */
  readonly enemySolid = (tx: number, ty: number): boolean =>
    tx <= 0 || ty <= 0 || tx >= COLS - 1 || ty >= ROWS - 1 || this.solid(tx, ty);

  /** Blocks shots. */
  readonly shotSolid = (tx: number, ty: number): boolean => !inside(tx, ty) || !this.terrain(tx, ty).fly;

  terrain(tx: number, ty: number) {
    return TERRAIN[this.def.terrain[ty][tx]];
  }
}

const inside = (tx: number, ty: number) => tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS;
