import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { PALETTE as P } from '../../data/palette';
import { font, sprite } from '../assets';
import { completion } from '../completion';
import { drawPanel } from '../dialogue';
import { drawHearts, drawTrophies } from '../hud';
import { findRoom, isCheckpoint, START_ROOM } from '../maps';
import { createMenu, drawMenu, updateMenu, type Menu } from '../menu';
import { adoptSingleSave, clearSave, newProgress, readSave, RESTORED, SLOTS } from '../save';
import type { Game, Progress, Scene } from '../state';
import { drawVista } from '../vista';
import { createPlay } from './play';
import { createTitle } from './title';

const CARD = { x: 20, y: 28, w: 216, h: 42, step: 46 };

/** Choosing one of the three save files, or clearing one out. */
export function createFiles(game: Game): Scene {
  adoptSingleSave();
  let files = SLOTS.map((slot) => readSave(slot, isCheckpoint));
  let time = 0;

  const cards = (choose: (slot: number) => void) => SLOTS.map((slot) => ({ label: '', choose: () => choose(slot) }));
  const start = (slot: number) => game.go(createPlay(game, files[slot] ?? newProgress(slot, START_ROOM)));
  const back = () => show(main, 'Choose a file');
  const erase = (slot: number) => {
    if (!files[slot]) return;
    const clear = () => {
      clearSave(slot);
      files = SLOTS.map((s) => readSave(s, isCheckpoint));
      back();
    };
    show(createMenu({ label: 'Keep it', choose: back }, { label: 'Erase it', choose: clear }), `Erase file ${slot + 1} for good?`);
  };
  const main = createMenu(
    ...cards(start),
    { label: 'Erase a file', choose: () => show(clearing, 'Erase which file?') },
    { label: 'Back', choose: () => game.go(createTitle(game)) },
  );
  const clearing = createMenu(...cards(erase), { label: 'Never mind', choose: () => back() });

  let menu: Menu = main;
  let heading = 'Choose a file';
  function show(next: Menu, text: string): void {
    menu = next;
    menu.index = 0;
    heading = text;
  }

  return {
    update() {
      time++;
      game.music('title');
      if (game.input.consume('pause')) return menu === main ? game.go(createTitle(game)) : back();
      updateMenu(menu, game);
    },
    draw(ctx) {
      drawVista(ctx, time, 0);
      font.drawOutlined(ctx, heading, 128, 12, P.o, P[0]);
      const asking = menu !== main && menu !== clearing;
      files.forEach((file, slot) => drawCard(ctx, slot, file, !asking && menu.index === slot));
      const extras = { items: asking ? menu.items : menu.items.slice(SLOTS.length), index: asking ? menu.index : menu.index - SLOTS.length };
      drawMenu(ctx, extras, 128, 174);
    },
  };
}

function drawCard(ctx: Ctx, slot: number, file: Progress | null, chosen: boolean): void {
  const y = CARD.y + slot * CARD.step;
  drawPanel(ctx, CARD.x, y, CARD.w, CARD.h);
  const bright = chosen ? P.o : P[4];
  if (chosen) font.drawOutlined(ctx, '>', CARD.x - 7, y + 17, P.n, P[0]);
  font.drawOutlined(ctx, String(slot + 1), CARD.x + 16, y + 11, bright, P[0], 3);
  const left = CARD.x + 32;
  if (!file) return font.draw(ctx, 'New game', left, y + 17, bright);

  const right = (text: string, top: number, colour: string) => font.draw(ctx, text, CARD.x + CARD.w - 9 - font.width(text), top, colour);
  font.draw(ctx, file.flags.has(RESTORED) ? 'The bell rings again' : findRoom(file.checkpoint).title, left, y + 7, bright);
  right(playTime(file), y + 7, P[4]);
  drawHearts(ctx, file.maxHp, file.maxHp, left, y + 17);
  drawTrophies(ctx, file, left, y + 26);
  drawSprite(ctx, sprite('coin0'), CARD.x + CARD.w - 17, y + 17);
  font.draw(ctx, String(file.coins), CARD.x + CARD.w - 20 - font.width(String(file.coins)), y + 18, P[5]);
  right(`${completion(file)}%`, y + 29, P.a);
}

/** Hours and minutes, or minutes and seconds early on. */
export function playTime({ frames }: Progress): string {
  const seconds = Math.floor(frames / 60);
  const pair = (big: number, small: number) => `${big}:${String(small).padStart(2, '0')}`;
  return seconds < 3600 ? pair(Math.floor(seconds / 60), seconds % 60) : `${pair(Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60)} h`;
}
