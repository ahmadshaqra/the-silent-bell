import { centerX, centerY, overlaps, type Rect } from '../engine/collision';
import { LOCKED_LINE, LOOT_LINES, NPC_LINES } from '../data/script';
import { PLAYER } from '../data/tuning';
import { say } from './dialogue';
import { burst } from './particles';
import { dropLoot } from './pickups';
import { ringChime } from './puzzles';
import { isUsable, type Thing } from './things';
import { DIRS, type Loot, type World } from './types';

/** The thing the player would use by pressing interact right now. */
export function usableThing(w: World): Thing | undefined {
  const p = w.player;
  if (p.state !== 'walk') return undefined;
  const { x, y } = DIRS[p.facing];
  const probe: Rect = { ...p, x: p.x + x * PLAYER.interactReach, y: p.y + y * PLAYER.interactReach };
  const offCentre = (t: Thing) => Math.abs(centerX(t) - centerX(probe)) + Math.abs(centerY(t) - centerY(probe));
  return w.room.things.filter((t) => isUsable(t) && overlaps(t, probe)).sort((a, b) => offCentre(a) - offCentre(b))[0];
}

export function useThing(w: World, t: Thing): void {
  if (t.kind === 'sign') say(w, t.def.text ?? '');
  else if (t.kind === 'npc') say(w, NPC_LINES[t.def.text ?? ''](w.progress));
  else if (t.kind === 'chest' && t.def.loot) {
    t.on = true;
    w.progress.flags.add(t.id);
    w.sfx('chest');
    giveLoot(w, t.def.loot);
  } else if (t.kind === 'lock' && !tryUnlock(w, t)) say(w, LOCKED_LINE);
}

export function giveLoot(w: World, loot: Loot): void {
  const text = loot.item === 'coins' ? LOOT_LINES.coins(loot.amount) : LOOT_LINES[loot.item];
  if (loot.item === 'key') w.progress.keys++;
  else if (loot.item === 'boomerang') w.progress.hasBoomerang = true;
  else w.progress.coins += loot.amount;
  showOff(w, loot.item === 'coins' ? 'coin0' : loot.item, text);
}

/** Holds an item overhead while its message is on screen. */
export function showOff(w: World, icon: string, text: string, onClose?: () => void): void {
  const p = w.player;
  p.state = 'hold';
  p.holding = icon;
  w.sfx('fanfare');
  say(w, text, () => {
    p.state = 'walk';
    onClose?.();
  });
}

export function tryUnlock(w: World, t: Thing): boolean {
  if (w.progress.keys === 0) return false;
  w.progress.keys--;
  t.on = true;
  w.progress.flags.add(t.id);
  burst(w, 'puff', centerX(t), centerY(t));
  w.sfx('unlock');
  return true;
}

/** Applies a sword hit to anything breakable. */
export function strikeThing(w: World, t: Thing): void {
  if (t.kind === 'chime') return ringChime(w, t);
  if (t.kind !== 'grass' && t.kind !== 'pot') return;
  const grass = t.kind === 'grass';
  w.room.remove(t, grass ? 'stub' : undefined);
  burst(w, grass ? 'leaf' : 'shard', centerX(t), centerY(t));
  dropLoot(w, t.kind, centerX(t), centerY(t));
  w.sfx(grass ? 'cut' : 'smash');
}
