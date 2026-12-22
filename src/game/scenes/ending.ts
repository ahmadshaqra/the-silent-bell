import { PALETTE as P } from '../../data/palette';
import { ENDING_LINES } from '../../data/script';
import { ENDING as T } from '../../data/tuning';
import { font } from '../assets';
import { clearSave } from '../save';
import type { Game, Progress, Scene } from '../state';
import { drawVista } from '../vista';
import { createTitle } from './title';

export function createEnding(game: Game, progress: Progress): Scene {
  clearSave();
  let time = 0;
  const seconds = Math.floor(progress.frames / 60);
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const lines = [...ENDING_LINES, `Coins: ${progress.coins}    Time: ${clock}`];
  return {
    update() {
      game.music('vale');
      if (time % T.tollEvery === 30) game.sfx('bell');
      time++;
      const pressed = game.input.consume('interact') || game.input.consume('sword');
      if (pressed && time > T.skipAfter) game.go(createTitle(game));
    },
    draw(ctx) {
      drawVista(ctx, time, 3);
      lines.forEach((line, i) => {
        if (time > T.firstLine + i * T.lineEvery) font.drawOutlined(ctx, line, 128, 14 + i * 15, P[5], P[0]);
      });
      if (time > T.firstLine + lines.length * T.lineEvery) {
        font.drawOutlined(ctx, 'The End', 128, 80, P.o, P[0], 3);
        if ((time >> 5) & 1) font.drawOutlined(ctx, 'Press Enter', 128, 207, P[5], P[0]);
      }
    },
  };
}
