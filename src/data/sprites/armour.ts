import { recoloured, type Pixels } from '../../engine/sprites';
import { CLOTH } from './cloth';
import { heroFrames, TUNIC, type Outfit } from './hero';
import { PLATE } from './plate';

/** The rows of a figure that show a face, counted from the feet. */
const FACE = { from: 12, to: 6 };
const EMPTY = { j: '1', p: '1', h: '1', g: '1' };

/** The suit by itself, standing up with nobody in it. */
const empty = (px: Pixels): Pixels => px.map((row, y) => (px.length - y <= FACE.from && px.length - y > FACE.to ? recoloured([row], EMPTY)[0] : row));

const suit = ([name, outfit]: [string, Outfit]): Record<string, Pixels> => {
  const frames = heroFrames(name, outfit);
  return { ...frames, [name]: empty(frames[`${name}Down0`]) };
};

/** Fenn in every suit and the tunic, in every pose, and each suit on its own. */
export const ARMOUR_ART: Record<string, Pixels> = Object.assign({}, ...Object.entries({ hero: TUNIC, ...CLOTH, ...PLATE }).map(suit));
