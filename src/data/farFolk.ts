import type { Progress } from '../game/state';
import { RELISHES, type Relish } from '../game/types';
import type { Talk } from './folk';

/** Whether a piece of the bell has been brought home. */
const home = (p: Progress, boss: string) => p.flags.has(`${boss}-note`);
const RELISH_PLACES: Readonly<Record<Relish, string>> = {
  salt: 'Salt, from the cave on Winkle Strand. You have to swim for it, so I have to go without.',
  saffron: "Saffron. It grows at the top of the moor, by that poor man with the telescope.",
  pepper: 'A fire pepper. They grow in the Scald, and nowhere anybody would want to go.',
};

/** The people of the far shore, the moor and the snow. */
export const FAR_FOLK_LINES: Readonly<Record<string, (p: Progress) => Talk>> = {
  bess: (p) => ({
    text: !p.flags.has('whole')
      ? "I run the boat to Lantern Isle. Ran it. Nobody puts out these days, not with that light dark and no storm bell to call them in.|Get that bell of yours back on its beam, and we'll talk."
      : home(p, 'squall')
        ? "I heard it from the slip, Fenn. The storm bell. I had every boat in before the first drop fell.|The Isle's still there, if you want it. The sea's a different animal now."
        : "Your bell's up, is it? Then why did it make a noise like a dropped pan?|There's a thing sat on the light out on the Isle. Every storm that should have blown over has gone round and round it. The keeper says it hums like a bell.|Get in the boat, if you're going. I'll wait for you.",
  }),
  hob: (p) => {
    if (p.owned.has('hamper')) return { text: "How's the hamper? Good. Pie for a fight, broth for the snow. For the heat, you want Wick's sherbet, over in Larkrise. I've tried to make it. We don't discuss it." };
    const missing = RELISHES.filter((relish) => !p.owned.has(relish));
    if (missing.length === 0) {
      return {
        text: "Salt! Saffron! And a fire pepper, oh, look at the size of it!|Sit down. No, stand up, take this. My mother's hamper. Pack it right, and one dinner will do you for two.",
        take: RELISHES,
        give: { item: 'hamper', amount: 1 },
        errand: true,
      };
    }
    return {
      text: `${missing.length === 3 ? "I feed this whole village, and it all tastes of cockles. There are three things I'd give my hat for." : 'Still short, I am, but it smells better in here already.'}|${RELISH_PLACES[missing[0]]}`,
      errand: true,
    };
  },
  nessa: (p) => ({
    text: p.owned.has('fins')
      ? "Fins! Then you've the whole western water to yourself. There's an island out past Heron Coast that nobody's rowed to since the lamps went out.|Bring me a shell. I don't mind what kind."
      : "I mend the nets, and they go out, and they come back with holes in. Something on the strand has very good scissors.|If you want past those crabs, let them snap first. They can't do two things at once.",
  }),
  keeper: (p) => ({
    text: home(p, 'squall')
      ? "It's lit. I climbed up and lit it with my own hand, and I stayed there till morning like a boy.|There's an island west of the coast where the lamps are made. Duskholm. Their light went out the same week as mine. With those fins, you could look in on them."
      : "I kept that light for forty years. It went out the night the bell stopped, and something came in off the sea and sat down in it.|There was an old man here before the storm. White beard, big hands. He went up with a bundle, and he came down without it, crying like his heart would break.|I should have asked him. You always think that you'll ask them tomorrow.",
  }),
  wick: (p) => ({
    text: p.owned.has('lens')
      ? "First light came right in at my window this morning. I'd forgotten what my own kitchen looked like. It wants dusting.|What'll it be?"
      : "Welcome to the Wick and Kettle! Larkrise gets the first of the morning, or it used to. It's been five past dawn for a month now, and it won't get any lighter.|Sherbet's the thing, if you are off to the Scald. It's snow, mostly. Don't ask how I keep it.",
  }),
  corliss: (p) => {
    const selling = p.owned.has('windboots') && !p.owned.has('glassboots');
    const boots = selling
      ? "|Are those windrunners? Lift your foot. ... Oh, that's clever. That's star glass, in the soles. And whoever it was stopped just as it was getting interesting.|I didn't stop. There's a pair on the counter. Do try to turn corners."
      : '';
    if (p.owned.has('gale')) {
      return { text: `Listen to it! It has not stopped since I closed it up. Swing it at something for me, would you? I like to think of it getting out now and then.${boots}`, errand: selling };
    }
    if (p.owned.has('stormglass')) {
      return {
        text: "Put it down. Slowly. Is that STORMGLASS? Lightning made that. It takes a storm that has stayed in one place for weeks, and who ever heard of that?|Give me your sword. I'm going to draw it down the blade, and then we are both going to stand behind the counter.",
        take: ['stormglass'],
        give: { item: 'gale', amount: 1 },
        errand: true,
      };
    }
    return {
      text: `Mind the step, mind the shelf, and don't sneeze.|What I'd like is stormglass. It's made where lightning hits the same sand over and over. If a storm ever sat still on some island, there'd be lumps of it lying about in the caves.${boots}`,
      errand: true,
    };
  },
  ferrol: (p) => ({
    text: p.owned.has('twinstep')
      ? "And one, and two, and don't stop to admire it! Better. You're nearly late for the third step, which means that you're nearly on time for it."
      : "You dash, and then you stand about like a coat stand, thinking about how well you did it. Do it twice! The second is where the dancing is.|I can teach you. It isn't cheap, but I throw in the applause.",
  }),
  orrin: (p) => ({
    text: home(p, 'vane')
      ? "The sun came up at the correct time this morning. I have written it down four times.|I've been going over my notes. All those lights I took for stars, moving about the vale at night. It was one old man with a lantern. He was carrying something to each place, and he never carried anything back."
      : p.owned.has('lens')
        ? 'You have a lens! Look out of that. No, not at me. There are paths up there that I only ever guessed at.|There is one over the Whitewaste. I drew it by the way the snow falls round it.'
        : "Hm? Oh. A visitor. I watch the sky, and lately it isn't doing anything. It has been about to be morning for weeks.|There's something bright on the cliffs at Dawnwatch. It turns when the wind turns. I'd look into it, but there's a gap in the bridge, and I am not a jumping sort of man.",
  }),
  sorrel: (p) => ({
    text: home(p, 'still')
      ? "It moved. The snow. I looked out this morning and it was just snow, coming down, going wherever it liked.|You did that. Have some broth. I'm not crying, it's the steam."
      : p.owned.has('rimeguard')
        ? "That's proper armour for up here. You could walk to the end of the world in that, and there it is, look, just over the gap.|I saw an old man cross it on nothing at all, holding up a bit of glass. It was a long time before he came back."
        : "Shut the door! You'll let the outside in.|This is the last house there is. North of here it's so quiet you can hear your own eyes move. Never used to be. It's as if somebody put the end of something up here, and left it.|Broth's hot. Don't go out there without it.",
  }),
};

export const FAR_FOLK_THANKS: Readonly<Record<string, string>> = {
  bess: "Every stroke of it, right down the slip and out across the water. I tied up the boat and listened to the lot.|Thank you, Fenn. You ever want to go anywhere, you just get in.",
  hob: "I burned the pie. I don't care! I stood at that window with the spoon in my hand and let it burn.|Thank you, Fenn. There's another one in. It's yours.",
  nessa: "They all came in at once last night, every boat, with the bell going, and nobody was missing. I counted twice.|Thank you, Fenn.",
  keeper: 'I light at dusk, by the bell, and I write it in the book. All home. All home. All home.|Thank you, Fenn. I had thought that page would stay blank.',
  wick: "The whole of Larkrise was out in the road in their nightshirts, listening to it. Then somebody started singing, and I had to open the bar.|Thank you, Fenn!",
  corliss: 'Every pane in the shop hummed the same note, and not one of them broke. I have never been so frightened or so happy.|Thank you, Fenn.',
  ferrol: "At last! Something to keep time by!|Thank you, Fenn. Listen to that. One, two, three, and home. It's a waltz. It was always a waltz.",
  orrin: 'Noon was at noon. Dusk was at dusk. I have thrown away a month of notes, and I have never enjoyed anything so much.|Thank you, Fenn.',
  sorrel: "I heard it all the way up here. The last one, the slow one. I took my hood off for it.|Thank you, Fenn. It's a good thing to be told when something is over.",
};
