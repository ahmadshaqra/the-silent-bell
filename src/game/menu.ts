import type { Ctx } from '../engine/renderer';
import { PALETTE as P } from '../data/palette';
import { font } from './assets';
import type { Game } from './types';

export interface Menu {
  items: { label: string; choose: () => void }[];
  index: number;
}

export const createMenu = (...items: Menu['items']): Menu => ({ items, index: 0 });

export function updateMenu(menu: Menu, { input, sfx }: Pick<Game, 'input' | 'sfx'>): void {
  const move = Number(input.consume('down')) - Number(input.consume('up'));
  if (move !== 0) {
    menu.index = (menu.index + move + menu.items.length) % menu.items.length;
    sfx('blip');
  }
  if (input.consume('interact') || input.consume('sword')) {
    sfx('select');
    menu.items[menu.index].choose();
  }
}

export function drawMenu(ctx: Ctx, menu: Menu, cx: number, y: number): void {
  menu.items.forEach(({ label }, i) => {
    const chosen = i === menu.index;
    font.drawOutlined(ctx, label, cx, y + i * 13, chosen ? P.o : P[4], P[0]);
    if (chosen) font.drawOutlined(ctx, '>', cx - font.width(label) / 2 - 9, y + i * 13, P.n, P[0]);
  });
}
