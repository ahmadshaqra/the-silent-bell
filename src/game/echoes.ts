import { ROOMS } from './maps';
import type { Progress } from './state';

/** Echoes of the bell, hidden across the vale for Moth to collect. */
export const ECHOES = ROOMS.flatMap((r) => r.things).filter((t) => t.kind === 'echo').length;
export const echoesFound = (p: Progress): number => [...p.flags].filter((flag) => flag.includes(':echo:')).length;
