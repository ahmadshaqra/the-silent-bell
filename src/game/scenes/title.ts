import { PALETTE as P } from '../../data/palette';
import { font } from '../assets';
import { createMenu, drawMenu, updateMenu } from '../menu';
import { START_ROOM, isCheckpoint } from '../maps';
import { newProgress, readSave } from '../save';
import type { Game, Scene } from '../types';
import { drawVista } from '../vista';
import { createPlay } from './play';

export function createTitle(game: Game): Scene {
  const saved = readSave(isCheckpoint);
  const newGame = { label: 'New game', choose: () => game.go(createPlay(game, newProgress(START_ROOM))) };
  const menu = saved
    ? createMenu({ label: 'Continue', choose: () => game.go(createPlay(game, saved)) }, newGame)
    : createMenu(newGame);
  let time = 0;
  return {
    update() {
      time++;
      updateMenu(menu, game);
    },
    draw(ctx) {
      drawVista(ctx, time, false);
      font.drawOutlined(ctx, 'The Silent', 128, 26, P[5], P[0], 2);
      font.drawOutlined(ctx, 'BELL', 128, 48, P.n, P[0], 5);
      drawMenu(ctx, menu, 128, 108);
      font.drawCentered(ctx, 'Move: Arrows / WASD    Sword: J / Z', 128, 197, P[4]);
      font.drawCentered(ctx, 'Item: K / X    Use: E    Pause: Esc    Mute: M', 128, 209, P[4]);
    },
  };
}
