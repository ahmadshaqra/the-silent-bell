import { tileRect, type Rect } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { sprite } from './assets';
import type { ThingDef, ThingKind } from './types';

/** An object in a live room. */
export interface Thing extends Rect {
  kind: ThingKind;
  def: ThingDef;
  /** Stable name for save flags. */
  id: string;
  tx: number;
  ty: number;
  /** Opened, pressed or rung, depending on the kind. */
  on: boolean;
}

interface Traits {
  /** Blocks walking until switched on. */
  solid?: boolean;
  /** Blocks shots and the boomerang until switched on. */
  tall?: boolean;
  /** Can be used with the interact key until switched on. */
  usable?: boolean;
  /** Stays solid even when switched on. */
  fixed?: boolean;
  /** Lies flat, so it is drawn beneath everyone. */
  flat?: boolean;
}

const TRAITS: Record<ThingKind, Traits> = {
  sign: { solid: true, usable: true },
  npc: { solid: true, usable: true },
  chest: { solid: true, usable: true, fixed: true },
  portal: { flat: true },
  grass: {},
  pot: { solid: true },
  block: { solid: true, tall: true },
  plate: { flat: true },
  chime: { solid: true, fixed: true },
  lock: { solid: true, tall: true, usable: true },
  gate: { solid: true, tall: true },
  shutter: { solid: true, tall: true },
  key: {},
};

export function createThing(roomId: string, def: ThingDef, flags: ReadonlySet<string>): Thing {
  const id = `${roomId}:${def.kind}:${def.tx},${def.ty}`;
  return { ...tileRect(def.tx, def.ty), kind: def.kind, def, id, tx: def.tx, ty: def.ty, on: flags.has(id) };
}

export const isSolid = (t: Thing) => !!TRAITS[t.kind].solid && (!t.on || !!TRAITS[t.kind].fixed);
export const stopsShots = (t: Thing) => !!TRAITS[t.kind].tall && !t.on;
export const isUsable = (t: Thing) => !!TRAITS[t.kind].usable && !t.on;
export const isFlat = (t: Thing) => !!TRAITS[t.kind].flat;

function artFor(t: Thing, time: number): string | null {
  switch (t.kind) {
    case 'npc':
      return t.def.text + (time % 70 < 35 ? '0' : '1');
    case 'chest':
      return t.on ? 'chestOpen' : 'chest';
    case 'plate':
      return t.on ? 'plateDown' : 'plate';
    default:
      return t.kind;
  }
}

export function drawThing(ctx: Ctx, t: Thing, time: number): void {
  const name = artFor(t, time);
  if (!name) return;
  const img = sprite(name);
  drawSprite(ctx, img, t.x, t.y + t.h - img.h);
}
