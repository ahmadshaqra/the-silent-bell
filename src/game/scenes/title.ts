import { PALETTE as P } from '../../data/palette';
import { font } from '../assets';
import { START_ROOM, isCheckpoint } from '../maps';
import { createMenu, drawMenu, updateMenu, type Menu } from '../menu';
import { newProgress, readSave } from '../save';
import type { Game, Scene } from '../state';
import { drawVista } from '../vista';
import { createPlay } from './play';
import { createSettings } from './settings';

export function createTitle(game: Game): Scene {
  const saved = readSave(isCheckpoint);
  const begin = () => game.go(createPlay(game, newProgress(START_ROOM)));
  const settings = { label: 'Settings', choose: () => game.go(createSettings(game, scene)) };
  const main = saved
    ? createMenu(
        { label: 'Continue', choose: () => game.go(createPlay(game, saved)) },
        { label: 'New game', choose: () => (menu = confirm) },
        settings,
      )
    : createMenu({ label: 'New game', choose: begin }, settings);
  const confirm = createMenu({ label: 'Keep my game', choose: () => (menu = main) }, { label: 'Start over', choose: begin });
  let menu: Menu = main;
  let time = 0;

  const scene: Scene = {
    update() {
      time++;
      game.music('title');
      updateMenu(menu, game);
    },
    draw(ctx) {
      drawVista(ctx, time, 0);
      font.drawOutlined(ctx, 'The Silent', 128, 26, P[5], P[0], 2);
      font.drawOutlined(ctx, 'BELL', 128, 48, P.n, P[0], 5);
      if (menu === confirm) font.drawOutlined(ctx, 'This replaces your saved game.', 128, 94, P.m, P[0]);
      drawMenu(ctx, menu, 128, 108);
      font.drawCentered(ctx, 'Move: Arrows    Sword: Z    Item: X', 128, 197, P[4]);
      font.drawCentered(ctx, 'Talk: Enter    Pause and controls: Esc', 128, 209, P[4]);
    },
  };
  return scene;
}
