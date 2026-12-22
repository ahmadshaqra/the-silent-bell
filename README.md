# The Silent Bell

A top-down action-adventure in the style of 16-bit classics. The village bell has lost its voice, and three things have swallowed the pieces. Go and get them back, then find out who is still holding it silent.

There are four dungeons, four bosses, sixteen screens of vale to wander, shops, side paths and a handful of neighbours with something to say. Everything is original and made in code: the art is palette-indexed text, the music and sound are synthesised. There are no runtime dependencies.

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

| Action | Always works | Can be changed |
| --- | --- | --- |
| Move | Arrows | WASD |
| Sword | Z | J |
| Use item | X | K |
| Next item | C | Q |
| Talk, read, open | Enter | E |
| Pause, map, items, settings | Esc | |
| Mute | | M |

Settings are on the title and pause screens: music and sound volume, text speed, screen shake, picture size and keys.

The game saves by itself when you enter a room or change something for good. If you fall, you restart from the last checkpoint and keep what you found.

## How the code is laid out

- `src/engine`: loop, input, drawing, text, audio, music and collision. Knows nothing about this game.
- `src/game`: the rules. `world.ts` ties one frame together, `enemies/` holds one file per enemy, and `scenes/` holds the screens the game moves between.
- `src/data`: maps, sprites, palette, themes, items, sounds, music, the script, and `tuning.ts`, which holds the gameplay speeds, damage values and timings.
- `tests`: collision, combat, saving, settings, music and maps. `tests/support/solver.ts` plays the quest on paper to prove it can be finished.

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
- `rules` is optional. `dark` puts the lights out, and `clear` opens the gates once every enemy is beaten.
- Digits in the grid place the numbered objects from the header. `|` starts a new page of text.

  | Object | Example |
  | --- | --- |
  | `sign <text>` or `grave <text>` | `sign Mind the bell.` |
  | `npc <name>` (lines are in `src/data/script.ts`) | `npc odda` |
  | `portal <room>`, one at each end | `portal grotto` |
  | `chest <item> <count>` | `chest key`, `chest coins 10` |
  | `ware <item> <count> for <price>` | `ware caps 5 for 15` |

- `src/data/legend.ts` lists every other character, for scenery, objects and enemies.
- `@` marks a spawn point and makes the room a checkpoint.
- Gates (`G`) open when every floor switch (`s`), chime (`*`) and torch (`t`) in the room is on. Use one kind of puzzle per room.

A new map file also needs importing into `ROOMS` in `src/game/maps.ts`.

Run `npm test` afterwards. It checks that open edges and portals lead somewhere, that no block can trap the player, that every room and chest can be reached, and that the story can be finished however the keys are spent.

If you move chests, locks or puzzles, raise `VERSION` in `src/game/save.ts` so old saves are dropped.

## Adding an enemy

1. Add its name to `EnemyKind` in `src/game/types.ts`. The type checker then points out most of what is missing.
2. Give it a body, health and touch damage in `ENEMY_STATS`, and its own timings, in `src/data/tuning.ts`.
3. Draw at least two frames named `<kind>0` and `<kind>1` in `src/data/sprites/enemies.ts`.
4. Write `src/game/enemies/<kind>.ts`, exporting an `EnemyType`. Only `update` is required; the rest lets it block blows, fly or draw itself. `wanderer.ts` is the simplest example and `husk.ts` shows a custom reaction.
5. Register it in `TYPES` in `src/game/enemies/index.ts`, and pick a map character in `src/data/legend.ts`.
