import { PALETTE as P } from '../../data/palette';
import { ENDING as T } from '../../data/tuning';
import { font } from '../assets';
import { nameKeys } from '../settings';
import type { Game, Scene } from '../state';
import { drawVista } from '../vista';

/** A few quiet lines over the vale as another piece goes back in the bell. `light` is how far morning has come. */
export function createHomecoming(game: Game, lines: readonly string[], light: number, next: () => void): Scene {
  let time = 0;
  return {
    update() {
      game.music('title');
      if (time === T.firstLine) game.sfx('bell');
      time++;
      const pressed = game.input.consume('interact') || game.input.consume('sword');
      if (pressed && time > T.skipAfter) next();
    },
    draw(ctx) {
      // The sky changes as the bell sounds.
      drawVista(ctx, time, time > T.firstLine ? light : Math.max(0, light - 1));
      lines.forEach((line, i) => {
        if (time > T.firstLine + i * T.lineEvery) font.drawOutlined(ctx, line, 128, 20 + i * 15, P[5], P[0]);
      });
      if (time > T.firstLine + lines.length * T.lineEvery && (time >> 5) & 1) {
        font.drawOutlined(ctx, nameKeys('Press {interact}', game.settings.keys), 128, 207, P[5], P[0]);
      }
    },
  };
}
