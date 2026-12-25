import { PALETTE as P } from '../../data/palette';
import { ENDING_LINES } from '../../data/story';
import { ENDING as T } from '../../data/tuning';
import { font } from '../assets';
import { START_ROOM } from '../maps';
import { RESTORED, writeSave } from '../save';
import { nameKeys } from '../settings';
import type { Game, Progress, Scene } from '../state';
import { DAWN, drawVista } from '../vista';
import { playTime } from '../completion';
import { createTitle } from './title';

/** The story ends, but the file carries on: next time, the player wakes beside a bell that rings. */
export function createEnding(game: Game, progress: Progress): Scene {
  progress.flags.add(RESTORED);
  progress.checkpoint = START_ROOM;
  writeSave(progress);
  let time = 0;
  const lines = [...ENDING_LINES, `Coins: ${progress.coins}    Time: ${playTime(progress)}`];
  return {
    update() {
      game.music('vale');
      if (time % T.tollEvery === 30) game.sfx('bell');
      time++;
      const pressed = game.input.consume('interact') || game.input.consume('sword');
      if (pressed && time > T.skipAfter) game.go(createTitle(game));
    },
    draw(ctx) {
      drawVista(ctx, time, DAWN);
      lines.forEach((line, i) => {
        if (time > T.firstLine + i * T.lineEvery) font.drawOutlined(ctx, line, 128, 14 + i * 15, P[5], P[0]);
      });
      if (time > T.firstLine + lines.length * T.lineEvery) {
        font.drawOutlined(ctx, 'The End', 128, 94, P.o, P[0], 3);
        font.drawOutlined(ctx, 'The vale is awake, and your file is saved.', 128, 194, P[5], P[0]);
        if ((time >> 5) & 1) font.drawOutlined(ctx, nameKeys('Press {interact}', game.settings.keys), 128, 208, P[5], P[0]);
      }
    },
  };
}
