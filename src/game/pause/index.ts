import { drawDither, type Ctx } from '../../engine/renderer';
import { PALETTE as P } from '../../data/palette';
import { font } from '../assets';
import { playTime } from '../completion';
import { drawPanel } from '../dialogue';
import { createMenu, drawMenu, updateMenu } from '../menu';
import { keyName } from '../settings';
import type { World } from '../state';
import { createJournal } from './journal';
import { createMap } from './map';
import { createPack } from './pack';

/** One page of the pause screen. Left and right turn to the next page unless it uses them itself. */
export interface Page {
  title: string;
  update?(): void;
  usesSideways?: boolean;
  draw(ctx: Ctx): void;
}

/** Turns to the page before or after this one. */
export type Turn = (dir: number) => void;

export interface Pause {
  update(): void;
  draw(ctx: Ctx): void;
}

const TAB_W = 48;

/** The pause screen: a pack, a map, a journal and a few options, side by side. */
export function createPause(w: World, options: { resume: () => void; settings: () => void; quit: () => void }): Pause {
  const { input } = w;
  let at = 0;
  const turn: Turn = (dir) => {
    at = (at + dir + pages.length) % pages.length;
    w.sfx('page');
  };
  const pages: readonly Page[] = [createPack(w, turn), createMap(w, turn, options.resume), createJournal(w), createOptions(w, options)];

  return {
    update() {
      const page = pages[at];
      if (input.consume('swap')) return turn(1);
      const side = page.usesSideways ? 0 : Number(input.consume('right')) - Number(input.consume('left'));
      if (side !== 0) return turn(side);
      page.update?.();
    },
    draw(ctx) {
      drawDither(ctx, P[0], 16);
      drawPanel(ctx, 6, 33, 244, 187);
      pages.forEach(({ title }, i) => drawTab(ctx, title, 12 + i * (TAB_W + 2), i === at));
      font.drawOutlined(ctx, `${keyName(w.settings.keys.swap)}: turn`, 231, 24, P[4], P[0]);
      pages[at].draw(ctx);
    },
  };
}

function drawTab(ctx: Ctx, title: string, x: number, open: boolean): void {
  const top = open ? 20 : 22;
  ctx.fillStyle = P[0];
  ctx.fillRect(x, top, TAB_W, 36 - top);
  ctx.fillStyle = open ? P.t : P.s;
  ctx.fillRect(x + 1, top + 1, TAB_W - 2, 34 - top);
  // The open tab runs on into the page below it.
  ctx.fillStyle = open ? P.s : P[1];
  ctx.fillRect(x + 2, top + 2, TAB_W - 4, (open ? 38 : 33) - top - 2);
  font.drawCentered(ctx, title, x + TAB_W / 2, top + 5, open ? P.o : P[3]);
}

function createOptions(w: World, { resume, settings, quit }: Parameters<typeof createPause>[1]): Page {
  const menu = createMenu({ label: 'Resume', choose: resume }, { label: 'Settings', choose: settings }, { label: 'Save and quit', choose: quit });
  return {
    title: 'Options',
    update: () => updateMenu(menu, w),
    draw(ctx) {
      drawMenu(ctx, menu, 128, 92);
      font.drawCentered(ctx, `File ${w.progress.slot + 1}, ${playTime(w.progress)} played`, 128, 200, P[3]);
    },
  };
}
