import type { Pixels } from '../../engine/sprites';
import { FACE, villager } from './people';

/** Everyone who lives across the water, over the moor or out in the snow. */
export const FAR_FOLK_ART: Record<string, Pixels> = {
  // Bess, who runs the ferry, in a peaked cap.
  ...villager('bess', ['........', '....0000', '..00bbbb', '..0bbcnn', '..0bbbbb', '.0000000', '..0Hpjjj', '..0Hj0jj', '...0jjjp', '...0jjjj', '..0CCC55', '.0CCCCn5', '.0CDCCCC', '.0pDCCCn', '..0DDDDD', '...00000'], { H: 'm', C: 'c', D: 'b' }),
  // Hob the cook, mostly hat.
  ...villager('hob', ['...00000', '..055555', '..055555', '..055445', '...05555', '...04444', '..0Hjjjj', '..0pj0jj', '...0jjjm', '...0jjjj', '..0CC555', '.0CCC555', '.0CDC555', '.0pD5555', '..0D5555', '...00000'], { H: 'g', C: 'l', D: 'k' }),
  // Nessa mends nets, and wears what is left over.
  ...villager('nessa', ['........', '.....000', '...00HHH', '..0HHHHH', '.0HHHHHH', '.0HHHjjj', '.0Hpj0jj', '.0H0jjjp', '.0H0jjjj', '..0CC4jj', '.0CC4C4C', '.0C4C4C4', '.0pC4C4C', '..0DDDDD', '..0DDDDD', '...00000'], { H: '1', C: '8', D: '7' }),
  // The keeper of the light, dressed for weather.
  ...villager('keeper', ['....0000', '...0oooo', '..0ooooo', '..0onnnn', '0ooooooo', '.0000000', '..0pjjjj', '..05j0jj', '..055jjp', '..055555', '..0C5555', '.0CCC555', '.0CDCC55', '.0pDCCCC', '..0DDDDD', '...00000'], { C: 'o', D: 'n' }),
  // Wick, who keeps the inn, with hair like a lit candle.
  ...villager('wick', ['......0.', '.....0o0', '...00oo0', '..0onooo', '.0onnnoo', '.0nnnjjj', ...FACE, '..0CC55C', '.0CC5555', '.0CD5555', '.0pD5555', '..0D5555', '..0DDDDD', '...00000'], { C: '9', D: '8' }),
  // Corliss blows glass, and has the goggles for it.
  ...villager('corliss', ['........', '.....000', '...00HHH', '..0HHHHH', '..0HHHHH', '..0uuuuu', '..0ueeuu', '..0ueeuj', '...0uuj j'.replace(' ', ''), '...0jjjj', '..0CCggg', '.0CCgggg', '.0CDgggg', '.0pDgggg', '..0Dgggg', '...00000'], { H: 'q', C: 'e', D: 'd' }),
  // Ferrol, who has never once stood still, in a feathered cap.
  ...villager('ferrol', ['.....000', '...00rrr', '..0rrrrr', '.0rrrrqq', '.000qqqq', '..0Hjjjj', ...FACE, '..0CCCoo', '.0CCCCCo', '.0pDCCCC', '...0nnnn', '...0DDDD', '...0DD00', '...000..'], { H: 'f', C: 'q', D: 's' }),
  // Orrin counts the stars, and dresses like the sky.
  ...villager('orrin', ['.......0', '......0s', '.....0so', '....0sss', '...0soss', '..0sssss', '.0000000', '..0pj0jj', '...04jj4', '...04444', '..0CC444', '.0CCC444', '.0CoCC44', '.0pDCCo4', '..0DDDDD', '...00000'], { C: 's', D: 'b' }),
  // Sorrel, somewhere inside a great many furs.
  ...villager('sorrel', ['...00000', '..0hhhhh', '.0hiiiii', '.0ii0000', '0hi00jjj', '0hi0jjjj', '0hi0j0jj', '0hii0jjp', '.0hii000', '.00hiiii', '0hhhhhhi', '0hghhhhh', '0hghhhhh', '.0jghhhh', '..0ggggg', '...00000'], {}),
};
