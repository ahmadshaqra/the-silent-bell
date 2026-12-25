import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { ARMOUR_INFO } from '../../data/armour';
import { ITEMS } from '../../data/items';
import { PALETTE as P } from '../../data/palette';
import { guardOf, wear } from '../armour';
import { font, sprite } from '../assets';
import { isSupply, usableItems } from '../items';
import { nudge } from '../menu';
import { keyName } from '../settings';
import type { Progress, World } from '../state';
import { finestBlade } from '../sword';
import { ARMOURS, CRESTS, RELISHES, type Armour, type Belonging } from '../types';
import type { Page, Turn } from './index';

const KEPT: readonly Belonging[] = [
  'handbell', 'boots', 'windboots', 'glassboots', 'fins', 'cape', 'windcloak', 'quake', 'lens', 'buckler', 'mirror', 'lodestone',
  'satchel', 'hamper', 'phial', 'spin', 'lunge', 'twinstep',
  'whistle', 'feather', 'herring', 'coal', 'honey', 'moonsilver', 'iron', 'snowbell', 'stormglass', 'sunsteel', ...RELISHES, ...CRESTS,
];
/** Not worth showing beside something that does the same job better. */
const BETTERED: Partial<Record<Belonging, Belonging>> = { boots: 'windboots', windboots: 'glassboots', buckler: 'mirror', cape: 'windcloak' };
const LEFT = 86;
const PER_ROW = 11;
const MOST_GUARD = 5;

/** One thing in the pack, and where it is on the page. */
interface Cell {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Nothing for a suit that hasn't been found. */
  icon?: string;
  name: string;
  about: string;
  /** Said beside the name: what choosing it would do, or that it is already chosen. */
  note?: string;
  chosen?: boolean;
  /** Drawn in the corner. */
  count?: number;
  /** Set for armour, which can be tried on. */
  suit?: Armour | 'none';
  choose?: () => void;
}

/** Everything Fenn carries. Tools can be put in hand and armour can be put on. */
export function createPack(w: World, turn: Turn): Page {
  const { input, progress } = w;
  let row = 0;
  let column = 0;
  let time = 0;
  /** The cursor stays where it is even when what is under it runs out. */
  const at = (rows: Cell[][]) => {
    row = Math.min(row, rows.length - 1);
    column = Math.min(column, rows[row].length - 1);
    return rows[row][column];
  };

  const first = cells(w, turn);
  row = Math.max(0, first.findIndex((r) => r.some((c) => c.chosen)));
  column = Math.max(0, first[row].findIndex((c) => c.chosen));

  return {
    title: 'Pack',
    usesSideways: true,
    update() {
      time++;
      const rows = cells(w, turn);
      const cell = at(rows);
      const across = nudge(input, 'left', 'right');
      const down = nudge(input, 'up', 'down');
      if (across !== 0) {
        column += across;
        // Going off the side turns the page.
        if (rows[row][column]) return w.sfx('blip');
        column -= across;
        return turn(across);
      }
      if (down !== 0) {
        row = (row + down + rows.length) % rows.length;
        const middle = (c: Cell) => Math.abs(c.x + c.w / 2 - (cell.x + cell.w / 2));
        column = rows[row].reduce((best, c, i) => (middle(c) < middle(rows[row][best]) ? i : best), 0);
        return w.sfx('blip');
      }
      if (!input.consume('interact') && !input.consume('sword') && !input.consume('item')) return;
      if (cell.choose) cell.choose();
      else w.sfx('clink');
    },
    draw(ctx) {
      const rows = cells(w, turn);
      const cell = at(rows);
      const suit = cell.suit === 'none' ? null : (cell.suit ?? progress.worn);
      drawPortrait(ctx, progress, suit, time);
      for (const r of rows) for (const c of r) drawCell(ctx, c, c === cell && (time >> 3) % 4 !== 3);
      label(ctx, rows, 'Carried', 52);
      label(ctx, rows, 'Armour', 88);
      label(ctx, rows, 'Kept', 127);
      drawAbout(ctx, cell);
    },
  };
}

/** Lays out the page: tools and supplies, then armour, then everything that works by itself. */
function cells(w: World, turn: Turn): Cell[][] {
  const { progress: p } = w;
  const key = keyName(w.settings.keys.interact);
  const hand = usableItems(p).map((item, i): Cell => {
    const chosen = item === p.equipped;
    const choose = () => {
      p.equipped = item;
      w.sfx('select');
    };
    return { x: LEFT + i * 15, y: 52, w: 15, h: 20, icon: item, ...ITEMS[item], chosen, choose, note: chosen ? 'In hand' : `${key}: take in hand`, count: isSupply(item) ? p[item] : undefined };
  });
  const armour = [null, ...ARMOURS].map((suit, i): Cell => {
    const place = { x: LEFT + i * 17, y: 88, w: 17, h: 23 };
    if (suit && !p.owned.has(suit)) return { ...place, name: 'Something to wear?', about: ARMOUR_INFO[suit].hint };
    const chosen = suit === p.worn;
    const info = suit ? ITEMS[suit] : { name: "Traveller's tunic", about: 'Good wool, and well mended. It turns aside nothing but the wind.' };
    return { ...place, icon: suit ?? 'hero', name: info.name, about: info.about, suit: suit ?? 'none', chosen, note: chosen ? 'Wearing' : `${key}: put on`, choose: () => !chosen && wear(w, suit) };
  });
  const toMap = { note: `${key}: open the map`, choose: () => turn(1) };
  const blade = finestBlade(p);
  const owned = [...(blade ? [blade] : []), ...KEPT.filter((item) => p.owned.has(item) && !p.owned.has(BETTERED[item]!))];
  const kept = owned.map((item, i): Cell => ({ x: LEFT + (i % PER_ROW) * 14, y: 127 + Math.floor(i / PER_ROW) * 14, w: 14, h: 14, icon: item, ...ITEMS[item], ...(item === 'handbell' && toMap) }));
  return [hand, armour, kept.slice(0, PER_ROW), kept.slice(PER_ROW, PER_ROW * 2), kept.slice(PER_ROW * 2)].filter((r) => r.length > 0);
}

/** Names a row, as long as there is anything in it. */
function label(ctx: Ctx, rows: Cell[][], text: string, y: number): void {
  if (rows.some(([c]) => c.y === y)) font.draw(ctx, text, LEFT, y - 9, P[4]);
}

function drawCell(ctx: Ctx, { x, y, w, h, icon, chosen, count }: Cell, lit: boolean): void {
  ctx.fillStyle = chosen ? P.n : P[2];
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = P[1];
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  if (icon) {
    const img = sprite(icon);
    drawSprite(ctx, img, x + (w - img.w) / 2, y + (h - img.h) / 2);
  } else font.drawCentered(ctx, '?', x + w / 2, y + h / 2 - 3, P[3]);
  if (count !== undefined) font.drawOutlined(ctx, String(count), x + w - 4, y + h - 6, P[5], P[0]);
  if (!lit) return;
  ctx.fillStyle = P[5];
  for (const [cx, cy, cw, ch] of [[-1, -1, 6, 2], [w - 5, -1, 6, 2], [-1, h - 1, 6, 2], [w - 5, h - 1, 6, 2], [-1, -1, 2, 6], [w - 1, -1, 2, 6], [-1, h - 5, 2, 6], [w - 1, h - 5, 2, 6]]) {
    ctx.fillRect(x + cx, y + cy, cw, ch);
  }
}

/** Fenn, three times life size, in whatever suit the cursor is on. */
function drawPortrait(ctx: Ctx, p: Progress, suit: Armour | null, time: number): void {
  const box = { x: 16, y: 43, w: 60, h: 72 };
  ctx.fillStyle = P[2];
  ctx.fillRect(box.x, box.y, box.w, box.h);
  ctx.fillStyle = P.s;
  ctx.fillRect(box.x + 1, box.y + 1, box.w - 2, box.h - 2);
  ctx.fillStyle = P[1];
  ctx.fillRect(box.x + 1, box.y + box.h - 14, box.w - 2, 13);
  const img = sprite(`${suit ?? 'hero'}Down${[0, 1, 0, 2][(time >> 4) & 3]}`).normal;
  ctx.drawImage(img, box.x + 6, box.y + box.h - 6 - img.height * 3, img.width * 3, img.height * 3);

  font.draw(ctx, 'Guard', 16, 121, P[4]);
  for (let i = 0; i < MOST_GUARD; i++) {
    ctx.fillStyle = P[0];
    ctx.fillRect(45 + i * 6, 121, 6, 7);
    ctx.fillStyle = i < guardOf(suit) ? P.o : P[1];
    ctx.fillRect(46 + i * 6, 122, 4, 5);
  }
  const counter = (icon: string, count: number, x: number, y: number) => {
    const img = sprite(icon);
    drawSprite(ctx, img, x + 6 - img.w / 2, y + 4 - img.h / 2);
    font.draw(ctx, String(count), x + 15, y + 1, P[5]);
  };
  counter('coin0', p.coins, 16, 134);
  if (p.flags.has('found:silk')) counter('silk', p.silk, 16, 148);
  if (p.flags.has('found:cinder')) counter('cinder', p.cinder, 47, 148);
}

function drawAbout(ctx: Ctx, { name, about, note, chosen }: Cell): void {
  ctx.fillStyle = P.t;
  ctx.fillRect(16, 170, 224, 1);
  font.draw(ctx, name, 20, 176, P.o);
  if (note) font.draw(ctx, note, 236 - font.width(note), 176, chosen ? P.a : P.e);
  font.wrap(about, 216).forEach((line, i) => font.draw(ctx, line, 20, 189 + i * 11, P[5]));
}
