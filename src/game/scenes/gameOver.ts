import { PALETTE as P } from '../../data/palette';
import { font } from '../assets';
import { createMenu, drawMenu, updateMenu } from '../menu';
import type { Game, Progress, Scene } from '../types';
import { createPlay } from './play';
import { createTitle } from './title';

/** Retrying keeps everything found so far and restarts from the last checkpoint. */
export function createGameOver(game: Game, progress: Progress): Scene {
  const menu = createMenu(
    { label: 'Try again', choose: () => game.go(createPlay(game, progress)) },
    { label: 'Quit to title', choose: () => game.go(createTitle(game)) },
  );
  return {
    update: () => updateMenu(menu, game),
    draw(ctx) {
      font.drawCentered(ctx, 'The hush closes in...', 128, 72, P.l, 2);
      drawMenu(ctx, menu, 128, 124);
    },
  };
}
