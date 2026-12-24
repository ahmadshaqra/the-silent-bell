import { tileRect, type Rect } from '../engine/collision';
import { THEMES } from '../data/themes';
import { doorstep, terrainAt } from './maps';
import { noteFlag } from './save';
import type { Progress } from './state';
import type { BossKind, RoomDef, ThemeName, ThingDef, ThingKind } from './types';

/** An object in a live room. */
export interface Thing extends Rect {
  kind: ThingKind;
  def: ThingDef;
  /** Stable name for save flags. */
  id: string;
  /** Sprite for kinds whose look depends on where they are. */
  art?: string;
  theme: ThemeName;
  tx: number;
  ty: number;
  /** Opened, pressed, lit, woken, broken or sold, depending on the kind. */
  on: boolean;
  /** Frames until a creeper grows back. */
  timer?: number;
  /** The tile a sliding block is moving out of. */
  leaving?: { tx: number; ty: number };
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
  grave: { solid: true, usable: true },
  npc: { solid: true, usable: true },
  chest: { solid: true, usable: true, fixed: true },
  ware: { solid: true, usable: true, fixed: true },
  portal: { flat: true },
  ringstone: { flat: true },
  boat: { solid: true, usable: true, fixed: true },
  grass: {},
  pot: { solid: true },
  bramble: { solid: true, tall: true },
  creeper: { solid: true, tall: true },
  cannon: { solid: true, tall: true },
  ice: { solid: true, tall: true },
  crack: { solid: true, tall: true },
  boulder: { solid: true, tall: true },
  block: { solid: true, tall: true },
  plate: { flat: true },
  chime: { solid: true, fixed: true },
  torch: { solid: true, fixed: true },
  peg: { solid: true },
  vent: { flat: true },
  lock: { solid: true, tall: true, usable: true },
  seal: { solid: true, tall: true, usable: true },
  gate: { solid: true, tall: true },
  shutter: { solid: true, tall: true },
  post: { solid: true, tall: true },
  key: {},
  echo: {},
};

export function createThing(room: RoomDef, def: ThingDef, flags: ReadonlySet<string>): Thing {
  const id = `${room.id}:${def.kind}:${def.tx},${def.ty}`;
  // Shutters start open and only close behind the player. Ringstones wake when their piece of the bell is brought home.
  const on = def.kind === 'shutter' || flags.has(def.kind === 'ringstone' ? noteFlag(def.text as BossKind) : id);
  const art = localArt(room, def);
  return { ...tileRect(def.tx, def.ty), kind: def.kind, def, id, art, theme: room.theme, tx: def.tx, ty: def.ty, on };
}

/** Whether the story has got to the point where this thing is here. */
export function isPresent({ when }: ThingDef, { flags, owned }: Pick<Progress, 'flags' | 'owned'>): boolean {
  if (!when) return true;
  const name = when.replace('!', '');
  return (flags.has(name) || (owned as ReadonlySet<string>).has(name)) !== when.startsWith('!');
}

/** The look of things that take after their surroundings. */
function localArt(room: RoomDef, def: ThingDef): string | undefined {
  const beside = terrainAt(room, def.tx - 1, def.ty)?.art;
  if (def.kind === 'sign' && beside === 'shelf') return 'shelf'; // a book to read
  if (def.kind === 'chest' && def.loot?.item === 'snowbell') return 'snowbell'; // still growing
  if (def.kind === 'bramble' && THEMES[room.theme].webs) return 'web';
  if (def.kind !== 'portal') return undefined;
  if (beside === 'house' || beside === 'hollowOak' || beside === 'hull') return ''; // the door is part of the picture
  if (THEMES[room.theme].floor === 'boards') return 'doormat';
  if (beside === 'cliff') return 'caveMouth';
  return doorstep(room, def).facing === 'down' ? 'stairsDown' : 'stairsUp';
}

export const isSolid = (t: Thing) => !!TRAITS[t.kind].solid && (!t.on || !!TRAITS[t.kind].fixed);
export const stopsShots = (t: Thing) => !!TRAITS[t.kind].tall && !t.on;
export const isUsable = (t: Thing) => !!TRAITS[t.kind].usable && !t.on;
export const isFlat = (t: Thing) => !!TRAITS[t.kind].flat;
