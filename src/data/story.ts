import type { Progress } from '../game/state';
import type { BossKind } from '../game/types';

/** One step of the story: finding something, taking it from whoever has it, and carrying it home to the bell. */
interface Chapter {
  /** What Odda says while this is the next thing to look for. */
  odda: (p: Progress) => string;
  /** The reminder on the pause screen, before and after finding what the dungeon hides. */
  objective: (p: Progress) => string;
  /** Said as it is picked up. */
  note: string;
  /** Shown over the vale as it goes back in the bell. */
  home: readonly string[];
}

const HARDIER = 'You feel hardier for holding it. Time to take it home.';

export const STORY: Readonly<Record<BossKind, Chapter>> = {
  hush: {
    odda: (p) =>
      p.owned.has('boomerang')
        ? "A moonwood boomerang! It can snatch things from far away, and leave a beast seeing stars.|The Hush is close now, Fenn. Strike when its eye is open."
        : "Fenn! Thank goodness. The bell has lost its voice.|A thing called the Hush crept out of the ruins and swallowed the sound whole. Without it, the vale won't wake.|Take the forest road east or the lake path south. Both lead to the ruins, and the stairs down to the Undercroft.",
    objective: (p) => (p.owned.has('boomerang') ? 'Face the Hush, deep in the Undercroft.' : 'Find the Undercroft, beneath the old ruins.'),
    note: `The low note! It hums in your hands, warm as earth.|${HARDIER}`,
    home: ['Fenn hung the low note in the bell.', 'Deep down, the ground began to stir.'],
  },
  gulp: {
    odda: () =>
      "The low note! The ground can feel it already.|But a bell has three, Fenn, and the water took another. Something down in the Drowned Cistern has been humming to itself.|Go east from the ruins, then south through the marsh. The gate answers to a chime no arm could reach. Your boomerang could.",
    objective: (p) => (p.owned.has('grapple') ? 'Face the Gulp at the bottom of the Drowned Cistern.' : 'Open the Drowned Cistern, south of Sighing Marsh.'),
    note: `The middle note! It ripples between your fingers.|${HARDIER}`,
    home: ['Fenn hung the middle note in the bell.', 'The rivers remembered which way to run.'],
  },
  rime: {
    odda: () =>
      'Listen! You can hear the lake again.|The high note is still out there. I dreamed of it, shut up in ice. That will be Rimehold, over Whitestep Pass.|The bridge is gone, but those old mooring posts would hold a hook.',
    objective: (p) => (p.owned.has('lantern') ? 'Melt the heart of Rimehold.' : 'Cross Whitestep Pass, north of the meadow, and enter Rimehold.'),
    note: `The high note! It rings clear and cold as starlight.|${HARDIER}`,
    home: ['Fenn hung the high note in the bell.', 'The snow let go of the smallest branches.'],
  },
  slag: {
    odda: () =>
      "All three notes, and not a sound! Let me look. ... Oh, Fenn. Somebody has had the clapper out of it.|Hilde cast that clapper at the Cinderworks, east past Deepwood. There's been smoke over there again, and nobody left to light a fire.|The way is choked with bramble. But you've a flame for that now.",
    objective: (p) => (p.owned.has('maul') ? 'Put out the furnace at the heart of the Cinderworks.' : 'Burn a way east from Deepwood, and find the Cinderworks.'),
    note: `The bell's clapper! There is an H stamped on the end, and it is still too hot to hold for long.|You feel hardier for carrying it. Time to take it home.`,
    home: ['Fenn hung the clapper in the bell.', 'Far off, the furnace went to sleep at last.'],
  },
  skein: {
    odda: () =>
      "The clapper! Now, if I had a rope to swing it with. That's gone too. Cut clean, and the end was sticky.|The ropewalk was down in Webwood, south of the Soft Fen. Rocks came down across that road years ago.|But look what you've got over your shoulder.",
    objective: (p) => (p.owned.has('cape') ? 'Bring down Mother Skein, at the top of the Threadhouse.' : 'Break the rocks south of the Soft Fen, and find the Threadhouse in Webwood.'),
    note: `The bell rope! Every strand has been washed, and mended, and wound away like something precious.|${HARDIER}`,
    home: ['Fenn tied a new knot in the old rope.', 'Every web in the wood let go at once.'],
  },
  squall: {
    odda: () =>
      "Five callings, and I'd look for the storm first. That's the stroke that brings the boats in, and there's not a boat been out since the bell stopped.|They say a storm has sat down on Lantern Isle and won't get up. Storms don't do that. Not unless there's something they want.|Go south through Tanglewood to Cocklehythe, and ask for Bess. She has a boat.",
    objective: (p) => (p.owned.has('fins') ? 'Bring the storm down from the top of the Drowned Light.' : 'Take the boat from Cocklehythe to Lantern Isle, and find the Drowned Light.'),
    note: `The storm calling! It has been shouting in here for weeks, and nobody came.|${HARDIER}`,
    home: ['Fenn taught the bell to call a storm.', 'Out at sea, somebody turned for home.'],
  },
  snuffer: {
    odda: () =>
      "There was a page with it? Show me. ... I know this hand, Fenn. I'd know it anywhere. Let me sit down.|Dusk next. Three slow strokes, and every lamp in the vale lit by the last of them. The lamps came from Duskholm, out in the water past Heron Coast.|Nobody has a boat that way. But you can swim now, and that's a sentence I never thought I'd say.",
    objective: (p) => (p.owned.has('windcloak') ? 'Light up whatever waits in the dark at Duskholm.' : 'Swim west from Heron Coast to Duskholm.'),
    note: `The dusk calling! It smells of supper, and of rain on a warm road.|${HARDIER}`,
    home: ['Fenn taught the bell to call the dusk.', 'One by one, the windows were lit.'],
  },
  glare: {
    odda: () =>
      "He carried them off one at a time. All that way, at his age, with a thing like that under his coat.|Noon is the one I miss. Twelve strokes, and you could smell the soup. If I wanted to lose it, I'd put it where it's always noon.|That's the Scald, south of the Tenterfield. You'll cook out there, Fenn. Wear something made for it, or go by way of Larkrise and buy a sherbet.",
    objective: (p) => (p.owned.has('quake') ? 'Outlast the noon at the heart of Emberfell.' : 'Cross the Scald, south of the Tenterfield, to Emberfell. Dress for the heat.'),
    note: `The noon calling! Twelve strokes, all of them trying to get out at once.|${HARDIER}`,
    home: ['Fenn taught the bell to call the noon.', 'Somewhere, somebody put the soup on.'],
  },
  vane: {
    odda: () =>
      "Then there's dawn. You wouldn't think you could steal a dawn, but it's been five in the morning for a month.|There's an old watchtower on the cliffs past Larkrise, where the sun comes up first. East over the moor.|The bridge blew down. But I saw you come over that lake in one go, cloak and all, so I shan't worry.",
    objective: (p) => (p.owned.has('lens') ? 'Get behind whatever is crowing at the top of Dawnwatch.' : 'Go east over the moor, past Larkrise, and leap to Dawnwatch.'),
    note: `The dawn calling! One stroke, very early, and then all the birds.|${HARDIER}`,
    home: ['Fenn taught the bell to call the dawn.', 'A bird tried one note, and then another.'],
  },
  still: {
    odda: () =>
      "One left. I'd been hoping it would turn out to be one of the others.|The farewell. We ring it once for everybody, when they go. He never let us ring it for Linn. He said she was only late.|North, over Whitestep Pass and out into the Whitewaste. Further than anybody goes. Take something hot, and keep that lens of yours to your eye.",
    objective: () => 'Go north over Whitestep Pass, and through the Whitewaste to Winterdeep. Take something hot.',
    note: 'The farewell calling. It is very quiet, and heavier than it looks. Nobody has ever wanted to carry it.|You feel hardier for carrying it. Time to take it home.',
    home: ['Fenn taught the bell to say farewell.', 'The snow stopped, as if to listen.'],
  },
  maro: {
    odda: () =>
      "Every note and every calling, and still it won't ring. Somebody is holding it silent.|You've read the pages. You know who. Maro rang this bell before me, and he slept through one night of it, the wrong one. Then his Linn was gone, and he couldn't bear to hear it ring for everybody else.|He climbed the Steeple that winter, and he never came down. North, past Cairn Hill. Be kind to him, Fenn, if he'll let you.",
    objective: () => 'Climb the Steeple, east of Cairn Hill. Its door knows all ten pieces.',
    note: 'The silence lifts. Beneath it is an old man, tired to the bone.|"I only wanted it to stop," he says. "I took it all to pieces, and it still didn\'t stop."|"You rang the farewell for her. I heard it. Up here, I heard it." He holds out his hands. "Would you help me with the rope?"',
    home: [],
  },
};

/** Every piece that comes home wakes the ringstone outside the place it was kept. */
export const STONE_LINE = 'Where it had been hidden, an old stone woke.';

/** The closing line, by how many pieces are home. */
export const PIECES_HOME = [
  '',
  'Two notes were still missing.',
  'One note was still missing.',
  'It should have rung. It had nothing to ring with.',
  'It wanted only a rope.',
  'It swung, and it clanked. It had nothing to say.',
  'Now it had one thing to say. It had known five.',
  'Two things to say, and three to find.',
  'Three things to say, and two to find.',
  'It had only one thing left to learn.',
  'It knew every word. Somebody was holding it silent.',
] as const;
/** For a piece that turns up after the bell has already been rung. */
export const WHOLE_LINE = 'It had never sounded so much like itself.';

/** Said the first time there is a ringstone awake to hear a handbell. */
export const HANDBELL_LINE =
  '"Fenn! Don\'t run off just yet," calls Odda.|"The first ringers set a ringstone wherever they worked. Ring a handbell, and any stone that\'s awake will carry you to it."|"They fell asleep with the bell. But each piece that comes home wakes one of them. Here. This was my gran\'s."';

/** Said once the bell has all its parts, and turns out to need something else. */
export const CALLINGS_LINE =
  '"Fenn! Come here and listen to this," calls Odda.|"Three notes, a clapper and a rope, and it clanks like a bucket. I had my ear right up to it. It has a voice, and it has nothing to say."|"A bell isn\'t only metal. It\'s what it is for. Storm and dusk, noon and dawn, and the farewell. Five callings, and each of them has a stroke of its own."|"Somebody has taken them out. Every one, and neatly. Somebody who knew bells."';

export const ENDING_LINES = [
  'Maro and Fenn took hold of the rope together.',
  'It rang for storm and dusk, for noon and morning,',
  'and for everybody who was late, and coming home.',
  'Then once more, very softly, for Linn.',
] as const;
