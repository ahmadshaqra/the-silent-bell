import { QUESTS } from '../data/quests';
import { ROOMS } from './maps';
import { noteFlag, RESTORED } from './save';
import type { Progress } from './state';
import { BOSSES, type ThingDef } from './types';

const isSupply = (t: ThingDef) => !!t.loot && ['caps', 'darts', 'tonic'].includes(t.loot.item);
/** Things that can be taken or bought once, and so count towards finishing the game completely. */
const counts = (t: ThingDef) => t.kind === 'chest' || t.kind === 'echo' || (t.kind === 'ware' && !isSupply(t));

const GOALS: readonly ((p: Progress) => boolean)[] = [
  ...ROOMS.flatMap((r) => r.things.filter(counts).map((t) => (p: Progress) => p.flags.has(`${r.id}:${t.kind}:${t.tx},${t.ty}`))),
  ...BOSSES.map((boss) => (p: Progress) => p.flags.has(noteFlag(boss))),
  ...QUESTS.map(({ done }) => done),
  (p) => p.flags.has(RESTORED),
];

/** How much of everything there is to do has been done, from 0 to 100. */
export const completion = (p: Progress): number => Math.floor((GOALS.filter((met) => met(p)).length / GOALS.length) * 100);
