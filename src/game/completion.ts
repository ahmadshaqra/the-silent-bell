import { QUESTS } from '../data/quests';
import { isSupply } from './items';
import { ROOMS } from './maps';
import { beatenFlag, noteFlag, RESTORED } from './save';
import type { Progress } from './state';
import { isPresent } from './things';
import { BOSSES, GUARDIANS, type ThingDef } from './types';

/** Things that can be taken or bought once, and so count towards finishing the game completely. */
const counts = (t: ThingDef) => t.kind === 'chest' || t.kind === 'echo' || (t.kind === 'ware' && !!t.loot && !isSupply(t.loot.item));

/** Some things stop being sold to anyone who has something better. Nobody should have to have bought them in time. */
const isWithdrawn = (t: ThingDef, p: Progress) => !!t.when?.startsWith('!') && !isPresent(t, p);

const GOALS: readonly ((p: Progress) => boolean)[] = [
  ...ROOMS.flatMap((r) => r.things.filter(counts).map((t) => (p: Progress) => p.flags.has(`${r.id}:${t.kind}:${t.tx},${t.ty}`) || isWithdrawn(t, p))),
  ...BOSSES.map((boss) => (p: Progress) => p.flags.has(noteFlag(boss))),
  ...GUARDIANS.map((kind) => (p: Progress) => p.flags.has(beatenFlag(kind))),
  ...QUESTS.map(({ done }) => done),
  (p) => p.flags.has(RESTORED),
];

/** How much of everything there is to do has been done, from 0 to 100. */
export const completion = (p: Progress): number => Math.floor((GOALS.filter((met) => met(p)).length / GOALS.length) * 100);

/** Hours and minutes, or minutes and seconds early on. */
export function playTime({ frames }: Progress): string {
  const seconds = Math.floor(frames / 60);
  const pair = (big: number, small: number) => `${big}:${String(small).padStart(2, '0')}`;
  return seconds < 3600 ? pair(Math.floor(seconds / 60), seconds % 60) : `${pair(Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60)} h`;
}
