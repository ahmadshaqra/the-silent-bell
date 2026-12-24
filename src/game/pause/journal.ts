import { clamp } from '../../engine/math';
import { PALETTE as P } from '../../data/palette';
import { QUESTS } from '../../data/quests';
import { font } from '../assets';
import type { World } from '../state';
import type { Page } from './index';

const STEP = 11;
/** How many fit on the page at once. */
const SHOWN = 11;

/** Favours asked and favours done, with a reminder of what to do next. */
export function createJournal({ input, progress, sfx }: World): Page {
  const known = QUESTS.filter((q) => q.started(progress));
  // Start on the first thing that still needs doing.
  let index = Math.max(0, known.findIndex((q) => !q.done(progress)));

  return {
    title: 'Journal',
    update() {
      const move = Number(input.consume('down')) - Number(input.consume('up'));
      if (move === 0 || known.length === 0) return;
      index = (index + move + known.length) % known.length;
      sfx('blip');
    },
    draw(ctx) {
      if (known.length === 0) font.drawCentered(ctx, 'Nobody has asked you for anything yet.', 128, 110, P[4]);
      const top = clamp(index - (SHOWN >> 1), 0, Math.max(0, known.length - SHOWN));
      if (top > 0) font.drawCentered(ctx, '-', 128, 38, P[4]);
      if (top + SHOWN < known.length) font.drawCentered(ctx, '-', 128, 163, P[4]);
      known.slice(top, top + SHOWN).forEach((quest, row) => {
        const [i, y, done] = [top + row, 46 + row * STEP, quest.done(progress)];
        const colour = i === index ? P.o : done ? P[3] : P[5];
        if (i === index) font.draw(ctx, '>', 18, y, P.n);
        font.draw(ctx, quest.title, 28, y, colour);
        if (done) font.draw(ctx, 'Done', 236 - font.width('Done'), y, P.a);
      });
      ctx.fillStyle = P.t;
      ctx.fillRect(16, 170, 224, 1);
      const quest = known[index];
      if (!quest) return;
      const text = quest.done(progress) ? 'All done, and well done.' : quest.hint(progress);
      font.wrap(text, 216).forEach((line, i) => font.draw(ctx, line, 20, 177 + i * 11, P[5]));
    },
  };
}
