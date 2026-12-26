import { centerX, centerY, overlaps, type Rect } from '../engine/collision';
import { ITEMS } from '../data/items';
import { LOCKED_LINE, NPC_LINES, sealedLine, THANKS } from '../data/script';
import { PLAYER } from '../data/tuning';
import { isArmour, wear } from './armour';
import { ask, say } from './dialogue';
import { BODY, gainLoot, holds, PARTS } from './items';
import { findRoom } from './maps';
import { burst } from './particles';
import { RESTORED } from './save';
import { offerWare } from './shop';
import type { World } from './state';
import { isUsable, type Thing } from './things';
import { ARMOURS, BOSSES, DIRS, type BossKind, type Loot, type RoomDef } from './types';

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
  const { text = '', loot } = t.def;
  if (t.kind === 'sign' || t.kind === 'grave') say(w, text);
  else if (t.kind === 'npc') talk(w, text);
  else if (t.kind === 'ware') offerWare(w, t);
  else if (t.kind === 'boat') ask(w, `Cast off for ${findRoom(text).title}?`, 'Cast off', () => (w.sailing = t));
  else if (t.kind === 'chest' && loot) {
    t.on = true;
    w.progress.flags.add(t.id);
    w.sfx('chest');
    giveLoot(w, loot);
  } else if (t.kind === 'lock' && !tryUnlock(w, t)) say(w, LOCKED_LINE);
  else if (t.kind === 'seal' && !tryUnlock(w, t)) say(w, sealedLine(sealNeeds(w.room.def).length));
}

/** What a sealed door is waiting for. The stone outside it says whose door it is. */
export function sealNeeds(room: RoomDef): readonly BossKind[] {
  const boss = room.things.find((t) => t.kind === 'ringstone')?.text as BossKind;
  const before = BOSSES.indexOf(boss);
  // Most of them only want a whole bell. The last two want everything else brought home first.
  return before >= PARTS.length - 1 ? PARTS.slice(0, before) : BODY;
}

function talk(w: World, name: string): void {
  const { text, give, take, flag, errand } = NPC_LINES[name](w.progress);
  // Once the bell rings, everyone says so first. Then it's back to business, if there is any.
  const thanks = w.progress.flags.has(RESTORED) ? THANKS[name] : undefined;
  w.progress.flags.add(`met:${name}`);
  say(w, thanks ? (errand ? `${thanks}|${text}` : thanks) : text, () => {
    for (const item of take ?? []) w.progress.owned.delete(item);
    if (flag) w.progress.flags.add(flag);
    if (give) giveLoot(w, give);
  });
}

export function giveLoot(w: World, loot: Loot): void {
  const { item, amount } = loot;
  gainLoot(w, loot);
  const { found } = ITEMS[item];
  if (!isArmour(item)) return showOff(w, item, found(amount));
  // A new suit goes straight on, to see how it looks.
  const first = ARMOURS.filter((suit) => w.progress.owned.has(suit)).length === 1;
  showOff(w, item, found(amount) + (first ? '|To change what you are wearing, open your pack with Esc or Tab.' : ''), () => wear(w, item));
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

/** Opens a lock with a key from this dungeon, or a seal with whatever it asks for. */
export function tryUnlock(w: World, t: Thing): boolean {
  const { keys, flags } = w.progress;
  const { area } = w.room.def;
  if (t.kind === 'seal' ? !holds(w.progress, sealNeeds(w.room.def)) : !keys[area]) return false;
  if (t.kind === 'lock') keys[area]--;
  t.on = true;
  flags.add(t.id);
  burst(w, 'puff', centerX(t), centerY(t));
  w.sfx(t.kind === 'seal' ? 'bell' : 'unlock');
  return true;
}
