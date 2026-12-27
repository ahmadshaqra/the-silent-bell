# The Silent Bell

A top-down action-adventure in the style of 16-bit classics. The village bell has lost its voice, and five things have run off with the pieces. Go and get them back, learn why the bell still won't ring, then find out who is holding it silent.

There are ten story dungeons and the Steeple they lead to, six more that nobody has to visit, seventeen bosses, fifty-five screens of open country from the fishing village in the south to the cliffs in the east, thirteen side quests, eight blades, eight suits of armour, shops, kitchens, a boat, and twenty-five neighbours with something to say. Everything is original and made in code: the art is palette-indexed text, the music and sound are synthesised. There are no runtime dependencies.

## Running it

You need [Node.js](https://nodejs.org) 22.12 or newer.

```sh
npm install
npm run dev        # play at the address it prints
npm test           # unit tests, including map validation
npm run typecheck
npm run build      # type check and production build into dist/
npm run preview    # serve the production build
```

## Controls

| Action | Key |
| --- | --- |
| Move | W, A, S, D |
| Sword | J |
| Use item | K |
| Next item | Q |
| Dash | L |
| Talk, read, open | Enter |
| Pack, map, journal, options | Tab |
| Mute | M |

These can all be changed in the settings, under Change keys. Each of these has exactly one key, so giving a key to something new swaps the two.

Three things stay where they are. Esc always opens and closes the pack as well, except that in fullscreen the browser also takes it as a request to leave. The number keys pick an item. The arrows work in every menu, but don't move Fenn.

Bram, in Mumblewood, teaches two more moves. Hold the sword button and let go to spin, or press it during a dash to lunge.

The pack is where you choose the item in your hand and the armour you wear. Next item, or going off the side of a page, turns to the map, the journal and the options.

Everything else you learn works with the keys you already know. The capes carry a dash across gaps, fins turn deep water into somewhere to swim, the lens shows paths made of light, and the maul gains a second use later on.

The Scald is too hot to stand in for long and the Whitewaste is too cold. The right suit of armour keeps the weather out for good. A meal does it for a while: ember broth against the cold, snow sherbet against the heat. They are sold in the villages, and eaten like any other item. A picture at the top of the screen flashes while the weather is hurting you, and shows your last meal until it wears off.

Once the bell is whole, a boat runs between Cocklehythe and Lantern Isle. Step up to it and press Talk.

Each piece of the bell you bring home wakes a ringstone outside the dungeon it came from, and Odda gives you a handbell to go with the first. To travel, turn to the map while you are out in the open, pick a stone with the arrows and press Enter. The dungeons nobody has to visit have no ringstones.

On the map, a door is a story dungeon, and it lights up once you can travel to it. Skulls are the dungeons nobody has to visit. The bell, villages, lone houses, market stalls and the boat have marks of their own. A mark appears once you have been to that screen.

Each suit of armour covers Fenn from head to foot and does something no other suit does. Some are sold, some are made from what enemies leave behind, and the best are at the bottom of the optional dungeons. The pack hints at where to look for the ones you are missing.

Settings are on the title and pause screens: music and sound volume, text speed, screen shake, picture size and keys.

There are three save files. The game saves by itself when you enter a room or change something for good. If you fall, you restart from the last checkpoint and keep what you found.

Finishing the story doesn't clear the file. Open it again and you are back in the meadow with everything you had, the dungeons are quiet, the neighbours have something to say about it, and a new stair is open at the top of the Steeple. Everything you have beaten is waiting on it, one after another, with the best sword at the top.

## How the code is laid out

- `src/engine`: loop, input, drawing, text, audio, music and collision. Knows nothing about this game.
- `src/game`: the rules. `world.ts` ties one frame together, `enemies/` holds one file per enemy, and `scenes/` holds the screens the game moves between.
- `src/data`: maps, sprites, palette, themes, items, sounds, music, quests, everything that is said (`story.ts` and `script.ts` for the main story, `folk.ts` and `farFolk.ts` for the side quests), and `tuning.ts`, which holds the gameplay speeds, damage values and timings.
- `tests`: collision, combat, saving, settings, music and maps. `tests/support/solver.ts` plays the quest on paper to prove it can be finished, using `walk.ts` for what each tool can cross. The `needs-` tests play it again without each tool in turn, to prove that the tool matters and that nobody gets shut in for lack of it.

## Adding a room

Rooms live in `src/data/maps/*.txt`. Each one is a short header and a grid of 16 by 13 characters:

```
room orchard
  area overworld 3 1
  theme field
  title The Orchard
  rules clear
  1 sign Pick only what you need.|The rest is for the birds.
  2 chest coins 5
map
TTTTTTTTTTTTTTTT
(12 more rows)
```

- `area` is a map name and a grid position. Rooms next to each other in the same area connect wherever both edges are open. Keys are counted per area.
- `theme` sets the colours, weather and music. They are listed in `src/data/themes.ts`.
- `rules` is optional, and there can be more than one. `dark` puts the lights out, `clear` opens the gates once every enemy is beaten, `heat` and `cold` wear down anyone who isn't dressed or fed for them, and `echo` makes a boss a memory that leaves nothing behind.
- A line such as `rank 2` between rooms makes everything below it in the file tougher. Ranks run from 0 to 3, and `RANK` in `tuning.ts` says what each one does.
- Digits in the grid place the numbered objects from the header. `|` starts a new page of text.

  | Object | Example |
  | --- | --- |
  | `sign <text>` or `grave <text>` | `sign Mind the bell.` |
  | `npc <name>` (lines are in `src/data/script.ts` and `folk.ts`) | `npc odda` |
  | `portal <room>`, one at each end | `portal grotto` |
  | `chest <item> <count>` | `chest key`, `chest coins 10` |
  | `ware <item> <count> for <price>`, with materials if it is made to order | `ware caps 5 for 15`, `ware clinker for 120 with cinder 10` |
  | `cannon <way it points>` | `cannon left` |
  | `boat <room>`, one at each end, at the edge of the water | `boat jetty when whole` |
  | `ringstone <boss>`, where the handbell can take the player once that boss's piece is home | `ringstone hush` |

  Add `when <name>` to any of them to have it appear only once the player owns something or a save flag is set, as in `portal stairfoot when restored`. `when !<name>` is the opposite. If a ware names a keepsake, buying it uses that up. A ware that `when !<name>` takes off the counter for good still counts towards finishing the game, so nobody can miss it.

- `src/data/legend.ts` lists every other character, for scenery, objects and enemies.
- `@` marks a spawn point and makes the room a checkpoint.
- Gates (`G`) open when every floor switch (`s`), chime (`*`), torch (`t`) and peg (`V`) in the room is on. Use one kind of puzzle per room.
- The cape clears two tiles of water or empty air (`~`), and the windcloak three. Outdoors, and wherever the theme has real water, `~` can be swum with the fins. A path of light (`J`) only holds someone who has the lens. Belts (`<`, `>`, `{`, `}`) carry whoever stands on them, vents (`v`) take turns to burn, glass (`g`) gives way underfoot and grows back, and creepers (`a`) grow back after they are burnt.

The vale is drawn out at the top of `overworld.txt`, `southlands.txt`, `farlands.txt`, `eastlands.txt`, `seaward.txt` and `extremes.txt`. A new map file also needs importing into `ROOMS` in `src/game/maps.ts`.

Run `npm test` afterwards. It checks that open edges and portals lead somewhere, that no block can trap the player, that every room and chest can be reached, and that the story can be finished however the keys are spent.

Saves remember chests, locks and wares by room and position. If you move one, raise `VERSION` in `src/game/save.ts` and carry old saves over in `upgrade`, or they will be dropped.

## Adding an enemy

1. Add its name to `EnemyKind` in `src/game/types.ts`. The type checker then points out most of what is missing.
2. Give it a body, health and touch damage in `ENEMY_STATS`, and its own timings, in `src/data/tuning.ts`.
3. Draw at least two frames named `<kind>0` and `<kind>1` in one of the files in `src/data/sprites`.
4. Write `src/game/enemies/<kind>.ts`, exporting an `EnemyType`. Only `update` is required; the rest lets it block blows, fly, draw itself or leave something of its own behind. `wanderer.ts` is the simplest example and `husk.ts` shows a custom reaction.
5. Register it in `TYPES` in `src/game/enemies/index.ts`, and pick a map character in `src/data/legend.ts`.

A boss that guards a piece of the bell goes in `BOSSES` and needs a ringstone in the middle of the screen outside its dungeon, and one that only guards treasure goes in `GUARDIANS` and needs no ringstone, both in `src/game/types.ts`. `src/game/enemies/boss.ts` has what they all share.

## Adding armour

1. Add its name to `ARMOURS` in `src/game/types.ts`. That gives it a place in the pack.
2. Describe it in `src/data/items.ts`, and give it a hint for when it hasn't been found, and a colour for its dash, in `src/data/armour.ts`.
3. Draw it in every pose in `cloth.ts` or `plate.ts`, in `src/data/sprites`.
4. Set how much harm it turns aside in `ARMOUR.guard` in `src/data/tuning.ts`. For what it does, check `wears(progress, '<name>')` where the rule belongs.
5. Put it in a chest, on a counter or in somebody's hands.
