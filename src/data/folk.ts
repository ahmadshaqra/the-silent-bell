import { ECHOES, echoesFound } from '../game/echoes';
import type { Progress } from '../game/state';
import { CRESTS, type Belonging, type Crest, type Loot } from '../game/types';
import { FAR_FOLK_LINES, FAR_FOLK_THANKS } from './farFolk';
import { mothFlag, PLANTED } from './quests';

/** What an NPC says. "|" starts a new page. */
export interface Talk {
  text: string;
  /** Remembered once the conversation is over. */
  flag?: string;
  /** Handed over, each way, once the conversation is over. */
  give?: Loot;
  take?: readonly Belonging[];
  /** There is still something to do for them, so this gets said even after the ending. */
  errand?: boolean;
}

/** One link in the Long Swap: hands over `give` for `take`. */
export const swap = (take: Belonging, give: Belonging, text: string): Talk => ({ text, take: [take], give: { item: give, amount: 1 }, errand: true });

/** What Moth gives for echoes, and how many each one takes. */
const REWARDS: readonly { at: number; give: Loot; text: string }[] = [
  { at: 4, give: { item: 'coins', amount: 40 }, text: 'Four of them! Hold still. There. Now I have noon again, and most of a Tuesday.|These were in the bottom of a jar. I never spend them. You should.' },
  { at: 8, give: { item: 'satchel', amount: 1 }, text: 'Eight! I can hear the wedding at the mill, and somebody crying, and somebody being told it would be all right.|I carried my jars in this for thirty years. The shelf is nearly full, so I shan\'t need it now.' },
  { at: ECHOES, give: { item: 'lodestone', amount: 1 }, text: 'That is all of them. Every one. Shh.|...|There. That was the day the bell was hung. I was four.|Take this. Things come to those who listen.' },
];

const REWARD_AGAIN: Loot = { item: 'coins', amount: 80 };

const CREST_PLACES: Readonly<Record<Crest, string>> = {
  oakcrest: 'There is a tree with a hollow in it, east of the orchard.',
  starcrest: 'There is a hole that a star made, east of the ridge it fell on.',
  tidecrest: 'There is a ship on the sand, past the western dunes.',
};

/** The people of the outer vale, and anyone whose business is mostly a side quest. */
export const FOLK_LINES: Readonly<Record<string, (p: Progress) => Talk>> = {
  ...FAR_FOLK_LINES,
  bram: (p) => ({
    text: p.owned.has('coat')
      ? 'Wear it in health. You move like somebody who has stopped thinking about their feet.'
      : p.owned.has('spin') && p.owned.has('lunge')
        ? "That's all I can teach. The ring can teach you the rest.|Clear it in one go and there's a coat in it for you. I've grown out of it."
        : "You hold that sword like a broom. No offence to brooms.|I teach two things: how to strike all round you, and how to go in like an arrow. The rest is footwork, and a dash with {dash}, to be somewhere else when it lands.",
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
    const reward = REWARDS.find(({ at }) => echoesFound(p) >= at && !p.flags.has(mothFlag(at)));
    if (reward) {
      // There was a time when a lodestone could be had sooner, and nobody needs two.
      const give = p.owned.has(reward.give.item as Belonging) ? REWARD_AGAIN : reward.give;
      return { text: reward.text, give, flag: mothFlag(reward.at), errand: true };
    }
    if (p.flags.has(mothFlag(ECHOES))) return { text: 'Listen. No, really listen. ... There. You brought that home.' };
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
  merrin: (p) => ({
    text: p.owned.has('nightsilk')
      ? 'Never seen it move so well. Mind the hem, it is sharper than it looks.'
      : p.silk > 0
        ? "Is that skitter silk? Real skitter silk? Give it here. No, don't, I'll only cry on it.|Eight hanks makes a suit. Wound right, it takes an edge, and it cuts when you move. I'd ask sixty for the winding."
        : "Nobody brings me anything but wool. Good wool. Honest wool. I could weep.|I trained on skitter silk. They leave it behind in the woods, down south where the webs are. Eight hanks and I'd make you something to be frightened of.",
    errand: !p.owned.has('nightsilk'),
  }),
  quill: (p) => ({
    text: p.owned.has('magpie')
      ? 'Oh, that is MUCH better on you. Hear that? That is the sound of coins making up their minds.'
      : "Darling! A customer! Do you know how long I've been on this rock? The gulls have started giving me advice.|The finery is the real thing, one careful owner. Coins are drawn to it. They bring friends. It has very nearly paid for itself, and it will again.",
    errand: !p.owned.has('magpie'),
  }),
  ysolde: (p) => {
    if (p.owned.has('warden')) return { text: 'It fits. I thought that it might.|The watch is yours. I believe I shall sit down.' };
    const missing = CRESTS.filter((crest) => !p.owned.has(crest));
    if (missing.length === 0) {
      return {
        text: 'The oak. The star. The tide. All three, and all of them quiet.|I was the first to stand watch over that bell. We were four, once, and I buried the others in the places they had held.|I have been waiting for somebody to hand this to. Stand up straight.',
        take: CRESTS,
        give: { item: 'warden', amount: 1 },
        errand: true,
      };
    }
    return {
      text: missing.length === 3
        ? "You can see me. That's new.|Ysolde. I kept the watch here when the bell was young. Four of us did. The others went out to hold three bad places, and never came home.|A tree with a hollow in it. A hole that a star made. A ship on the sand. Bring me the crests they wore, and I'll give you what I was buried in."
        : `You have been busy. I can feel it. It's quieter.|${missing.length === 2 ? 'Two crests' : 'One crest'} still to come. ${CREST_PLACES[missing[0]]}`,
      errand: true,
    };
  },
  linn: (p) => {
    if (p.flags.has(PLANTED)) return { text: 'Linn, daughter of Maro.|The snowbell has taken. There are two of them now.' };
    if (!p.owned.has('snowbell')) return { text: 'Linn, daughter of Maro.|She went out to meet the first snow.|Snowbells used to grow all round this stone. There are none now.' };
    return {
      text: 'You plant the snowbell beside the stone.|Something is tucked behind it, wrapped in oilcloth. The writing is an old man\'s. "For whoever still thinks of her."',
      take: ['snowbell'],
      give: { item: 'vessel', amount: 1 },
      flag: PLANTED,
      errand: true,
    };
  },
};

export const FOLK_THANKS: Readonly<Record<string, string>> = {
  ...FAR_FOLK_THANKS,
  merrin: 'I heard it over the loom. Over the LOOM. I had to stop and hold on to something.|Thank you, Fenn. I had the same thread in my fingers all day, and I never minded once.',
  quill: 'Bong! Right across the water! Every gull on the rock got up at once, and for a moment it was positively grand.|Thank you, Fenn. I have been telling them I taught you everything.',
  ysolde: "There it is. I had thought I only remembered it.|Thank you, Fenn. It is a long time to listen for something.",
  bram: 'I stopped mid-swing when I heard it. First time in forty years.|Thank you, Fenn. You did that. I only taught you which end to hold.',
  juno: 'I set my kilns by it now, same as my mother did. Not a batch burnt since.|Thank you, Fenn. And for seeing to the furnace. I sleep better.',
  ossie: 'Noon, and every bee in the orchard turned round and came home. I wept into my veil.|Thank you, Fenn. There will be honey for the whole vale this year.',
  moth: "I heard it. Not in a jar. In the air, where it belongs.|Thank you, Fenn. I'd forgotten it was so loud. I'd forgotten it was so kind.",
  sable: 'We heard it far out on the sands, and nobody had to ask which way was home.|Thank you, Fenn. My camels thank you also, in their way.',
};
