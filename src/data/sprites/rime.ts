import { mirrored, recoloured, type Pixels } from '../../engine/sprites';

const core = mirrored([
  '...0000..',
  '..0llll0.',
  '.0lmmmll0',
  '0lm55mmll',
  '0lm5mmmll',
  '0lm00mmll',
  '0lm000mml',
  '0llm0mmml',
  '0klmmmmmm',
  '.0kllmm00',
  '..0klllm0',
  '...0klllm',
  '....0klll',
  '.....0kkl',
  '......00k',
  '........0',
]);

const HALF = 19;
const FACETS = 'e5edcdcbc5';

/** A six-sided crystal with a window in the middle, `hole` pixels across, to see the heart through. */
function shell(hole: number): string[] {
  const size = HALF * 2;
  return Array.from({ length: size }, (_, y) =>
    Array.from({ length: size }, (_, x) => {
      const [dx, dy] = [x - HALF + 0.5, y - HALF + 0.5];
      const [ax, ay] = [Math.abs(dx), Math.abs(dy)];
      const hex = Math.max(ay, ax * 0.87 + ay * 0.5);
      if (hex > HALF - 1) return '.';
      const inner = Math.hypot(dx, dy);
      if (inner < hole) return '.';
      if (hex > HALF - 2.2 || inner < hole + 1) return '0';
      // Each facet is one flat colour, lit from the upper left, with a pale seam between them.
      const turn = ((Math.atan2(dy, dx) + Math.PI * 1.25 + Math.PI * 2) / (Math.PI * 2)) * 10;
      if (turn % 1 < 0.09) return '5';
      return FACETS[Math.floor(turn) % 10];
    }).join(''),
  );
}

/** The Rimeheart: a beating heart frozen into a crystal. The shell shows how much ice is left. */
export const RIME_ART: Record<string, Pixels> = {
  rimeCore: core,
  rimeCoreLit: recoloured(core, { k: 'l', l: 'm', m: 'o' }),
  rimeShell3: shell(6),
  rimeShell2: shell(9),
  rimeShell1: shell(12),
};
