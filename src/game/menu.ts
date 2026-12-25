import type { Ctx } from '../engine/renderer';
import { PALETTE as P } from '../data/palette';
import { font } from './assets';
import type { Game } from './state';
import type { Dir } from './types';

export interface MenuItem {
  label: string;
  /** Shown on the right, for settings. */
  value?: () => string;
  choose?: () => void;
  /** Called with -1 or 1 when the player presses left or right. */
  adjust?: (dir: number) => void;
}

export interface Menu {
  items: MenuItem[];
  index: number;
}

type Keys = Game['input'];
/** Whether the player just pressed a direction. In menus the arrows do, as well as the keys that move Fenn. */
export const nudged = (input: Keys, dir: Dir): boolean => input.consume(dir) || input.consume(`menu:${dir}`);
/** -1, 0 or 1, for a cursor that goes back and forth. */
export const nudge = (input: Keys, back: Dir, on: Dir): number => Number(nudged(input, on)) - Number(nudged(input, back));

export const createMenu = (...items: MenuItem[]): Menu => ({ items, index: 0 });

export function updateMenu(menu: Menu, { input, sfx }: Pick<Game, 'input' | 'sfx'>): void {
  const move = nudge(input, 'up', 'down');
  if (move !== 0) {
    menu.index = (menu.index + move + menu.items.length) % menu.items.length;
    sfx('blip');
  }
  const item = menu.items[menu.index];
  const turn = nudge(input, 'left', 'right');
  const chosen = input.consume('interact') || input.consume('sword');
  if (chosen && item.choose) {
    sfx('select');
    item.choose();
  } else if (item.adjust && (turn !== 0 || chosen)) {
    item.adjust(turn || 1);
    sfx('blip');
  }
}

export const MENU_STEP = 13;

export function drawMenu(ctx: Ctx, menu: Menu, cx: number, y: number, halfWidth = 0): void {
  menu.items.forEach(({ label, value }, i) => {
    const colour = i === menu.index ? P.o : P[4];
    const top = y + i * MENU_STEP;
    const width = font.width(label);
    // Items with values are split into two columns; plain ones are centred.
    const left = value ? cx - halfWidth : cx - width / 2;
    font.drawOutlined(ctx, label, left + width / 2, top, colour, P[0]);
    if (value) font.drawOutlined(ctx, value(), cx + halfWidth - font.width(value()) / 2, top, colour, P[0]);
    if (i === menu.index) font.drawOutlined(ctx, '>', left - 9, top, P.n, P[0]);
  });
}
