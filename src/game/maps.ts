import { ITEMS } from '../data/items';
import { ENEMIES, SPAWN, TERRAIN, THINGS } from '../data/legend';
import cinderworks from '../data/maps/cinderworks.txt?raw';
import cistern from '../data/maps/cistern.txt?raw';
import dawnwatch from '../data/maps/dawnwatch.txt?raw';
import drownedlight from '../data/maps/drownedlight.txt?raw';
import duskholm from '../data/maps/duskholm.txt?raw';
import eastlands from '../data/maps/eastlands.txt?raw';
import emberfell from '../data/maps/emberfell.txt?raw';
import extremes from '../data/maps/extremes.txt?raw';
import farlands from '../data/maps/farlands.txt?raw';
import interiors from '../data/maps/interiors.txt?raw';
import kiln from '../data/maps/kiln.txt?raw';
import lodgings from '../data/maps/lodgings.txt?raw';
import longbarrow from '../data/maps/longbarrow.txt?raw';
import merrow from '../data/maps/merrow.txt?raw';
import oak from '../data/maps/oak.txt?raw';
import overworld from '../data/maps/overworld.txt?raw';
import rimehold from '../data/maps/rimehold.txt?raw';
import seaward from '../data/maps/seaward.txt?raw';
import snapping from '../data/maps/snapping.txt?raw';
import southlands from '../data/maps/southlands.txt?raw';
import stair from '../data/maps/stair.txt?raw';
import star from '../data/maps/star.txt?raw';
import steeple from '../data/maps/steeple.txt?raw';
import threadhouse from '../data/maps/threadhouse.txt?raw';
import undercroft from '../data/maps/undercroft.txt?raw';
import winterdeep from '../data/maps/winterdeep.txt?raw';
import { THEMES } from '../data/themes';
import { BOSSES, COLS, DIRS, ROWS, RULES, type BossKind, type Dir, type Loot, type LootKind, type RoomDef, type Rule, type ThemeName, type ThingDef } from './types';

type Params = Omit<ThingDef, 'tx' | 'ty'>;
type Owned = ReadonlySet<string>;
const SPECIAL_FLOORS = ',_%i=<>{}';
type Fail = (why: string) => never;

/** Parses a map file. The format is described in the README. */
export function parseMaps(source: string): RoomDef[] {
  const lines = source.split('\n').map((line) => line.trimEnd());
  const rooms: RoomDef[] = [];
  let rank = 0;
  for (let i = 0; i < lines.length; i++) {
    // A line of its own, for every room below it.
    if (lines[i].startsWith('rank ')) rank = Number(lines[i].slice(5));
    if (!lines[i].startsWith('room ')) continue;
    const mapAt = lines.indexOf('map', i);
    if (mapAt < 0) throw new Error(`"${lines[i]}" has no map`);
    rooms.push(parseRoom(lines[i].slice(5).trim(), lines.slice(i + 1, mapAt), lines.slice(mapAt + 1, mapAt + 1 + ROWS), rank));
    i = mapAt + ROWS;
  }
  return rooms;
}

function parseRoom(id: string, header: string[], grid: string[], rank: number): RoomDef {
  const fail: Fail = (why) => {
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
  const theme = field('theme') as ThemeName;
  if (!(theme in THEMES)) fail(`unknown theme "${theme}"`);
  const rules = new Set((fields.get('rules') ?? '').split(' ').filter(Boolean) as Rule[]);
  for (const rule of rules) if (!RULES.includes(rule)) fail(`unknown rule "${rule}"`);

  const things: ThingDef[] = [];
  const enemies: RoomDef['enemies'][number][] = [];
  let spawn: RoomDef['spawn'];
  const terrain = grid.map((row, ty) => {
    let floor = '.';
    return [...row].map((ch, tx) => {
      // Objects stand on the same floor as the tile to their left, if it is a special one.
      if (TERRAIN[ch]) return (floor = ch);
      const under = SPECIAL_FLOORS.includes(floor) ? floor : '.';
      if (THINGS[ch]) things.push({ kind: THINGS[ch], tx, ty });
      else if (ENEMIES[ch]) {
        enemies.push({ kind: ENEMIES[ch], tx, ty });
        if (ENEMIES[ch] === 'lurker') return '~';
      } else if (ch === SPAWN) spawn = { x: tx, y: ty };
      else if (/\d/.test(ch)) {
        const params = parseParams(field(ch), fail);
        things.push({ ...params, tx, ty });
        if (params.kind === 'boat') return '~';
      } else fail(`unknown map character "${ch}"`);
      return under;
    }).join('');
  });
  return { id, area, gx: Number(gx), gy: Number(gy), theme, title: field('title'), rules, rank, terrain, things, enemies, spawn };
}

/**
 * Parses a numbered object such as "sign Hello", "chest coins 10", "ware caps 5 for 20", "cannon left" or "portal ruins".
 * Something made to order also uses up materials, as in "ware clinker for 120 with cinder 10".
 * Any of them can end in "when", as in "npc maro when restored".
 */
function parseParams(line: string, fail: Fail): Params {
  const [, text, when] = /^(.*?)(?: when (!?[\w-]+))?$/.exec(line)!;
  return { ...parseObject(text, fail), ...(when && { when }) };
}

function parseObject(text: string, fail: Fail): Params {
  const [kind, ...rest] = text.split(' ');
  if (kind === 'sign' || kind === 'grave' || kind === 'npc' || kind === 'portal' || kind === 'boat') return { kind, text: rest.join(' ') };
  if (kind === 'cannon' && rest[0] in DIRS) return { kind, text: rest[0] };
  if (kind === 'ringstone' && BOSSES.includes(rest[0] as BossKind)) return { kind, text: rest[0] };
  if (kind === 'chest') return { kind, loot: parseLoot(rest, fail) };
  if (kind === 'ware') {
    const [, goods, price, cost] = /^(.+) for (\d+)(?: with (.+))?$/.exec(rest.join(' ')) ?? fail(`"${text}" needs a price, such as "for 20"`);
    return { kind, loot: parseLoot(goods.split(' '), fail), price: Number(price), ...(cost && { cost: parseLoot(cost.split(' '), fail) as Params['cost'] }) };
  }
  return fail(`unknown object "${text}"`);
}

function parseLoot([item, count = '1']: string[], fail: Fail): Loot {
  const amount = Number(count);
  if (!(item in ITEMS) || !(amount > 0)) fail(`unknown item "${item} ${count}"`);
  return { item: item as LootKind, amount };
}

export const ROOMS: readonly RoomDef[] = [
  overworld, southlands, farlands, eastlands, seaward, extremes, interiors, lodgings,
  undercroft, cistern, rimehold, cinderworks, threadhouse,
  snapping, longbarrow, kiln, drownedlight, duskholm, emberfell, dawnwatch, winterdeep, steeple, stair,
  oak, star, merrow,
].flatMap(parseMaps);

export function findRoom(id: string): RoomDef {
  const room = ROOMS.find((r) => r.id === id);
  if (!room) throw new Error(`No room called "${id}"`);
  return room;
}

/** Where a new game begins, beside the bell. */
export const START_ROOM = 'meadow';

export const isCheckpoint = (id: string) => ROOMS.some((r) => r.id === id && r.spawn);

const inside = (tx: number, ty: number) => tx >= 0 && ty >= 0 && tx < COLS && ty < ROWS;
export const terrainAt = (room: RoomDef, tx: number, ty: number) => (inside(tx, ty) ? TERRAIN[room.terrain[ty][tx]] : undefined);

/** Whether somebody with these things could stand there, or swim: floor, water with the fins on, or light seen through the lens. */
export function hasFooting(room: RoomDef, tx: number, ty: number, owned: Owned): boolean {
  const ground = terrainAt(room, tx, ty);
  if (!ground) return false;
  const { chasm, lava } = THEMES[room.theme];
  return ground.walk || (ground.art === 'lightway' && owned.has('lens')) || (ground.art === 'water' && owned.has('fins') && !chasm && !lava);
}

/** Where to step ashore from a boat. */
export function landing(room: RoomDef, { tx, ty }: ThingDef): { tx: number; ty: number } {
  const beside = Object.values(DIRS).map(({ x, y }) => ({ tx: tx + x, ty: ty + y }));
  const dry = beside.find((t) => terrainAt(room, t.tx, t.ty)?.walk);
  if (!dry) throw new Error(`Nowhere to land in "${room.id}"`);
  return dry;
}

/** The tile a portal is used from: below it if there is floor there, otherwise above. */
export function doorstep(room: RoomDef, { tx, ty }: ThingDef): { tx: number; ty: number; facing: Dir } {
  return terrainAt(room, tx, ty + 1)?.walk ? { tx, ty: ty + 1, facing: 'down' } : { tx, ty: ty - 1, facing: 'up' };
}

/** Blocks stay clear of the outer walls, so they can't plug a doorway or get stuck in a corner. */
export const blockAllowed = (tx: number, ty: number) => tx > 1 && ty > 1 && tx < COLS - 2 && ty < ROWS - 2;

/** The room on the other side of a screen edge, if there is one. */
export function neighbour(from: RoomDef, dir: Dir, rooms = ROOMS): RoomDef | undefined {
  const { x, y } = DIRS[dir];
  return rooms.find((r) => r.area === from.area && r.gx === from.gx + x && r.gy === from.gy + y);
}
