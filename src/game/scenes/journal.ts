import { drawDither } from '../../engine/renderer';
import { PALETTE as P } from '../../data/palette';
import { QUESTS } from '../../data/quests';
import { font } from '../assets';
import { drawPanel } from '../dialogue';
import type { Game, Progress, Scene } from '../state';

const STEP = 12;

/** Favours asked and favours done, with a reminder of what to do next. */
export function createJournal(game: Game, progress: Progress, behind: Scene): Scene {
  const known = QUESTS.filter((q) => q.started(progress));
  // Start on the first thing that still needs doing.
  let index = Math.max(0, known.findIndex((q) => !q.done(progress)));

  return {
    update() {
      const { input } = game;
      if (input.consume('pause') || input.consume('interact') || input.consume('sword')) return game.go(behind);
      const move = Number(input.consume('down')) - Number(input.consume('up'));
      if (move === 0 || known.length === 0) return;
      index = (index + move + known.length) % known.length;
      game.sfx('blip');
    },
    draw(ctx) {
      behind.draw(ctx);
      drawDither(ctx, P[0]);
      drawPanel(ctx, 24, 14, 208, 200);
      font.drawCentered(ctx, 'Journal', 128, 24, P.o, 2);
      if (known.length === 0) font.drawCentered(ctx, 'Nobody has asked you for anything yet.', 128, 96, P[4]);
      known.forEach((quest, i) => {
        const [y, done] = [50 + i * STEP, quest.done(progress)];
        const colour = i === index ? P.o : done ? P[3] : P[5];
        if (i === index) font.draw(ctx, '>', 36, y, P.n);
        font.draw(ctx, quest.title, 46, y, colour);
        if (done) font.draw(ctx, 'Done', 218 - font.width('Done'), y, P.a);
      });
      ctx.fillStyle = P.t;
      ctx.fillRect(36, 158, 184, 1);
      const quest = known[index];
      if (!quest) return;
      const text = quest.done(progress) ? 'All done, and well done.' : quest.hint(progress);
      font.wrap(text, 180).forEach((line, i) => font.draw(ctx, line, 38, 166 + i * 11, P[5]));
    },
  };
}
