import { ENEMIES, SPAWN, TERRAIN, THINGS } from '../data/legend';
import overworld from '../data/maps/overworld.txt?raw';
import undercroft from '../data/maps/undercroft.txt?raw';
import { COLS, DIRS, ROWS, type Dir, type Loot, type RoomDef, type ThingDef } from './types';

type Params = Omit<ThingDef, 'tx' | 'ty'>;

/** Parses a map file. The format is described in the README. */
export function parseMaps(source: string): RoomDef[] {
  const lines = source.split('\n').map((line) => line.trimEnd());
  const rooms: RoomDef[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith('room ')) continue;
    const mapAt = lines.indexOf('map', i);
    if (mapAt < 0) throw new Error(`"${lines[i]}" has no map`);
    rooms.push(parseRoom(lines[i].slice(5).trim(), lines.slice(i + 1, mapAt), lines.slice(mapAt + 1, mapAt + 1 + ROWS)));
    i = mapAt + ROWS;
  }
  return rooms;
}

function parseRoom(id: string, header: string[], grid: string[]): RoomDef {
  const fail = (why: string): never => {
    throw new Error(`Room "${id}": ${why}`);
  };
  const fields = new Map<string, string>();
  for (const line of header) {
    const [, key, value] = /^\s*(\S+)\s+(.*)$/.exec(line) ?? [];
    if (key) fields.set(key, value);
  }
  const field = (key: string): string => fields.get(key) ?? fail(`missing "${key}"`);
  if (grid.length !== ROWS || grid.some((row) => row.length !== COLS)) fail(`map must be ${COLS}x${ROWS}`);

  const [area, gx, gy] = field('area').split(' ');
  const theme = field('theme');
  if (theme !== 'field' && theme !== 'crypt') return fail(`unknown theme "${theme}"`);

  const things: ThingDef[] = [];
  const enemies: RoomDef['enemies'][number][] = [];
  let spawn: RoomDef['spawn'];
  const terrain = grid.map((row, ty) =>
    [...row].map((ch, tx) => {
      if (TERRAIN[ch]) return ch;
      if (THINGS[ch]) things.push({ kind: THINGS[ch], tx, ty });
      else if (ENEMIES[ch]) enemies.push({ kind: ENEMIES[ch], tx, ty });
      else if (ch === SPAWN) spawn = { x: tx, y: ty };
      else if (/\d/.test(ch)) things.push({ ...parseParams(field(ch), fail), tx, ty });
      else fail(`unknown map character "${ch}"`);
      return '.';
    }).join(''),
  );
  return { id, area, gx: Number(gx), gy: Number(gy), theme, title: field('title'), terrain, things, enemies, spawn };
}

/** Parses a numbered object such as "sign Hello", "chest coins 10" or "portal ruins". */
function parseParams(text: string, fail: (why: string) => never): Params {
  const [kind, ...rest] = text.split(' ');
  const args = rest.join(' ');
  if (kind === 'sign' || kind === 'npc' || kind === 'portal') return { kind, text: args };
  if (kind === 'chest') return { kind, loot: parseLoot(rest, fail) };
  return fail(`unknown object "${text}"`);
}

function parseLoot([item, amount]: string[], fail: (why: string) => never): Loot {
  if (item === 'key' || item === 'boomerang') return { item };
  if (item === 'coins' && Number(amount) > 0) return { item, amount: Number(amount) };
  return fail(`unknown chest contents "${item}"`);
}

export const ROOMS: readonly RoomDef[] = [overworld, undercroft].flatMap(parseMaps);

export function findRoom(id: string): RoomDef {
  const room = ROOMS.find((r) => r.id === id);
  if (!room) throw new Error(`No room called "${id}"`);
  return room;
}

/** Where a new game begins. */
export const START_ROOM = 'meadow';

export const isCheckpoint = (id: string) => ROOMS.some((r) => r.id === id && r.spawn);

/** Stairs lead down from a north wall, or up and out through a south one. */
export const leadsDown = (portal: ThingDef) => portal.ty < ROWS / 2;

/** Blocks stay clear of the outer walls, so they can't plug a doorway or get stuck in a corner. */
export const blockAllowed = (tx: number, ty: number) => tx > 1 && ty > 1 && tx < COLS - 2 && ty < ROWS - 2;

/** The room on the other side of a screen edge, if there is one. */
export function neighbour(from: RoomDef, dir: Dir, rooms = ROOMS): RoomDef | undefined {
  const { x, y } = DIRS[dir];
  return rooms.find((r) => r.area === from.area && r.gx === from.gx + x && r.gy === from.gy + y);
}
