import { ECHOES, echoesFound } from '../game/echoes';
import type { Progress } from '../game/state';
import type { Belonging, Loot } from '../game/types';
import { PLANTED } from './quests';

/** What an NPC says. "|" starts a new page. */
export interface Talk {
  text: string;
  /** Remembered once the conversation is over. */
  flag?: string;
  /** Handed over, each way, once the conversation is over. */
  give?: Loot;
  take?: Belonging;
  /** There is still something to do for them, so this gets said even after the ending. */
  errand?: boolean;
}

/** One link in the Long Swap: hands over `give` for `take`. */
export const swap = (take: Belonging, give: Belonging, text: string): Talk => ({ text, take, give: { item: give, amount: 1 }, errand: true });

/** What Moth gives for echoes, and how many each one takes. */
const REWARDS: readonly { at: number; give: Loot; text: string }[] = [
  { at: 4, give: { item: 'lodestone', amount: 1 }, text: 'Four of them! Hold still. There. Now I have noon again, and most of a Tuesday.|Take this. Things come to those who listen.' },
  { at: 8, give: { item: 'coins', amount: 80 }, text: 'Eight! I can hear the wedding at the mill, and somebody crying, and somebody being told it would be all right.|I never spend these. You should.' },
  { at: ECHOES, give: { item: 'satchel', amount: 1 }, text: 'That is all of them. Every one. Shh.|...|There. That was the day the bell was hung. I was four.|I carried my jars in this for thirty years. I shan\'t need it now.' },
];

/** The people of the outer vale, and anyone whose business is mostly a side quest. */
export const FOLK_LINES: Readonly<Record<string, (p: Progress) => Talk>> = {
  bram: (p) => ({
    text: p.owned.has('coat')
      ? 'Wear it in health. You move like somebody who has stopped thinking about their feet.'
      : p.owned.has('spin') && p.owned.has('lunge')
        ? "That's all I can teach. The ring can teach you the rest.|Clear it in one go and there's a coat in it for you. I've grown out of it."
        : "You hold that sword like a broom. No offence to brooms.|I teach two things: how to strike all round you, and how to go in like an arrow. The rest is footwork, and a dash with Space, to be somewhere else when it lands.",
    errand: !p.owned.has('coat'),
  }),
  juno: (p) =>
    p.owned.has('herring')
      ? swap('herring', 'coal', "Is that smoked? I've had nothing but turnips since the bank came down.|Here, have a sack of coal. It smokes like anything, but some people like that.")
      : { text: "I burned charcoal for the Cinderworks, when there was one. The fires went out ten years back.|Last month they came on again by themselves. Nobody carried it any coal. I'd have noticed." },
  ossie: (p) =>
    p.owned.has('coal')
      ? swap('coal', 'honey', "Smoky coal! Do you know how long I've been trying to get near my own hives?|One moment. ... There. Sleepy as lambs. Have the first jar of the year.")
      : { text: "Bees won't settle without the noon bell. They don't know when to come home, so they're cross all day.|If I had something that gave off a good thick smoke, I could get near them." },
  moth: (p) => {
    if (p.owned.has('honey')) {
      return swap('honey', 'moonsilver', "(It is hardly a whisper.) Is that... honey?|Oh, that's better. I've been humming the noon bell to myself for a month, so as not to forget it.|Have this. It rings when you breathe on it, and I can't sleep for the noise.");
    }
    const reward = REWARDS.find(({ at }) => echoesFound(p) >= at && !p.flags.has(`moth-${at}`));
    if (reward) return { text: reward.text, give: reward.give, flag: `moth-${reward.at}`, errand: true };
    if (p.owned.has('satchel')) return { text: 'Listen. No, really listen. ... There. You brought that home.' };
    return {
      text: `When a bell stops, the sound has to go somewhere. It hides in corners. I keep a few in jars.|If you see one glimmering, catch it for me. There are ${ECHOES} out there. You have ${echoesFound(p)}.`,
      errand: true,
    };
  },
  sable: (p) => ({
    text: p.owned.has('buckler')
      ? 'It suits you. Face what is coming, and keep your hands free. That is all a shield asks.'
      : 'Sit, sit. The sand gets into everything, but the prices are honest.|The buckler is the one to have. Look straight at whatever is thrown at you, and it goes back where it came from.',
  }),
  linn: (p) => {
    if (p.flags.has(PLANTED)) return { text: 'Linn, daughter of Maro.|The snowbell has taken. There are two of them now.' };
    if (!p.owned.has('snowbell')) return { text: 'Linn, daughter of Maro.|She went out to meet the first snow.|Snowbells used to grow all round this stone. There are none now.' };
    return {
      text: 'You plant the snowbell beside the stone.|Something is tucked behind it, wrapped in oilcloth. The writing is an old man\'s. "For whoever still thinks of her."',
      take: 'snowbell',
      give: { item: 'vessel', amount: 1 },
      flag: PLANTED,
      errand: true,
    };
  },
};

export const FOLK_THANKS: Readonly<Record<string, string>> = {
  bram: 'I stopped mid-swing when I heard it. First time in forty years.|Thank you, Fenn. You did that. I only taught you which end to hold.',
  juno: 'I set my kilns by it now, same as my mother did. Not a batch burnt since.|Thank you, Fenn. And for seeing to the furnace. I sleep better.',
  ossie: 'Noon, and every bee in the orchard turned round and came home. I wept into my veil.|Thank you, Fenn. There will be honey for the whole vale this year.',
  moth: "I heard it. Not in a jar. In the air, where it belongs.|Thank you, Fenn. I'd forgotten it was so loud. I'd forgotten it was so kind.",
  sable: 'We heard it far out on the sands, and nobody had to ask which way was home.|Thank you, Fenn. My camels thank you also, in their way.',
};
