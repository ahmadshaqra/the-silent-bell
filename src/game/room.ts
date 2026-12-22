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

  terrain(tx: number, ty: number) {
    return TERRAIN[this.def.terrain[ty][tx]];
  }
}

const inside = (tx: number, ty: number) => tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS;
