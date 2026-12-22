import { PALETTE as P } from '../../data/palette';
import { font } from '../assets';
import { createMenu, drawMenu, updateMenu } from '../menu';
import type { Game, Scene } from '../state';
import { drawVista } from '../vista';
import { createFiles } from './files';
import { createSettings } from './settings';

export function createTitle(game: Game): Scene {
  const menu = createMenu(
    { label: 'Play', choose: () => game.go(createFiles(game)) },
    { label: 'Settings', choose: () => game.go(createSettings(game, scene)) },
  );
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
      drawMenu(ctx, menu, 128, 108);
      font.drawCentered(ctx, 'Move: Arrows   Sword: Z   Item: X   Roll: Space', 128, 197, P[4]);
      font.drawCentered(ctx, 'Talk: Enter    Pause and controls: Esc', 128, 209, P[4]);
    },
  };
  return scene;
}
