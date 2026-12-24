import { centerX, centerY } from '../engine/collision';
import { CLIMATE as T } from '../data/tuning';
import { wears } from './armour';
import { say } from './dialogue';
import { wearDown } from './harm';
import { burst } from './particles';
import type { World } from './state';
import type { Armour, Food, RoomDef } from './types';

type Weather = 'heat' | 'cold';

/** What keeps each kind of weather off, and what is said the first time that nothing does. */
const SHELTER: Record<Weather, { suit: Armour; food: Food; warning: string }> = {
  heat: {
    suit: 'clinker',
    food: 'sherbet',
    warning: "The heat comes up through the soles of your boots. You won't last long out here in ordinary clothes.|Armour made for fire would keep it off. So would something cold inside you, for a while.",
  },
  cold: {
    suit: 'rimeguard',
    food: 'broth',
    warning: "The cold goes straight through your coat. You won't last long out here in ordinary clothes.|Armour made for ice would keep it out. So would something hot inside you, for a while.",
  },
};

export const weatherIn = ({ rules }: RoomDef): Weather | undefined => (['heat', 'cold'] as const).find((kind) => rules.has(kind));

/** Whether the weather here is doing the player any harm. */
export function isExposed({ room, player, progress }: World): boolean {
  const weather = weatherIn(room.def);
  if (!weather) return false;
  const { suit, food } = SHELTER[weather];
  return !wears(progress, suit) && player.meal?.food !== food;
}

/** Wears the player down in bad weather, and wears off whatever they last ate. */
export function updateClimate(w: World): void {
  const { player: p, progress } = w;
  if (p.meal && --p.meal.left <= 0) p.meal = null;
  if (!isExposed(w)) {
    p.exposed = 0;
    return;
  }
  const weather = weatherIn(w.room.def)!;
  if (!progress.flags.has(`felt:${weather}`) && w.time > 20) {
    progress.flags.add(`felt:${weather}`);
    return say(w, SHELTER[weather].warning);
  }
  if (++p.exposed % T.every !== 0 || p.state === 'hold') return;
  burst(w, weather === 'heat' ? 'ember' : 'steam', centerX(p), centerY(p) - 4);
  wearDown(w, 1);
}
