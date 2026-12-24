import { centerX, centerY } from '../engine/collision';
import { burst, type BurstName } from './particles';
import { dropLoot } from './pickups';
import { activate } from './puzzles';
import type { World } from './state';
import type { SoundName } from '../data/sounds';
import { CREEPER } from '../data/tuning';
import type { Thing } from './things';
import type { ThingKind, Weapon } from './types';

interface Effect {
  by: readonly Weapon[];
  run: (w: World, t: Thing) => void;
}

/** Breaks something that will have grown back or been replaced by the next visit. */
const smash = (particles: BurstName, sound: SoundName, mark?: string) => (w: World, t: Thing) => {
  w.room.remove(t, mark);
  burst(w, particles, centerX(t), centerY(t));
  dropLoot(w, t.kind === 'grass' ? 'grass' : 'pot', centerX(t), centerY(t));
  w.sfx(sound);
};

/** Clears an obstacle for good. */
const clear = (particles: BurstName, sound: SoundName) => (w: World, t: Thing) => {
  t.on = true;
  w.progress.flags.add(t.id);
  burst(w, particles, centerX(t), centerY(t));
  w.sfx(sound);
};

/** Clears a creeper, but only for a while. */
function wither(w: World, t: Thing): void {
  t.timer = CREEPER.regrow;
  activate(w, t, 'ember', 'burn');
}

/** What each weapon does to the things in a room. */
const EFFECTS: Partial<Record<ThingKind, Effect>> = {
  grass: { by: ['sword', 'flame', 'blast', 'maul'], run: smash('leaf', 'cut', 'stub') },
  pot: { by: ['sword', 'blast', 'maul', 'quake', 'dart'], run: smash('shard', 'smash') },
  bramble: { by: ['flame', 'blast'], run: clear('ember', 'burn') },
  creeper: { by: ['flame', 'blast'], run: wither },
  ice: { by: ['flame'], run: clear('steam', 'melt') },
  crack: { by: ['blast', 'quake'], run: clear('rubble', 'smash') },
  boulder: { by: ['maul'], run: clear('rubble', 'smash') },
  chime: { by: ['sword', 'boomerang', 'hook', 'blast', 'maul', 'dart'], run: (w, t) => activate(w, t, 'spark', 'chime') },
  peg: { by: ['maul'], run: (w, t) => activate(w, t, 'puff', 'bonk') },
  torch: { by: ['flame'], run: (w, t) => activate(w, t, 'ember', 'burn') },
};

/** Uses a weapon on a thing. Returns true if it had any effect. */
export function affectThing(w: World, t: Thing, weapon: Weapon): boolean {
  const effect = EFFECTS[t.kind];
  if (!effect || t.on || !effect.by.includes(weapon)) return false;
  effect.run(w, t);
  return true;
}
