# The Silent Bell

A short top-down action-adventure in the style of 16-bit classics. The village bell has lost its voice. Go and get it back.

Everything is original and made in code: the art is palette-indexed text, the sound is synthesised. There are no runtime dependencies.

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

| Action | Keys |
| --- | --- |
| Move | Arrows or WASD |
| Sword | J or Z |
| Item | K or X |
| Talk, read, open | E or Enter |
| Pause | Esc |
| Mute | M |

The game saves by itself when you enter a room or change something for good. If you fall, you restart from the last checkpoint and keep what you found.

## How the code is laid out

- `src/engine`: loop, input, drawing, text, audio and collision. Knows nothing about this game.
- `src/game`: the rules. `world.ts` ties one frame together, and `scenes/` holds the title, play, game over and ending screens.
- `src/data`: maps, sprites, palette, sounds, dialogue and `tuning.ts`, which holds the gameplay speeds, damage values and timings.
- `tests`: collision, combat, saving and maps.

## Adding a room

Rooms live in `src/data/maps/*.txt`. Each one is a short header and a grid of 16 by 13 characters:

```
room orchard
  area overworld 2 0
  theme field
  title The Orchard
  1 sign Pick only what you need.|The rest is for the birds.
  2 chest coins 5
map
TTTTTTTTTTTTTTTT
(12 more rows)
```

- `area` is a map name and a grid position. Rooms next to each other in the same area connect wherever both edges are open.
- `theme` is `field` or `crypt`.
- Digits in the grid place the numbered objects from the header: `sign <text>`, `npc <name>`, `chest key`, `chest boomerang`, `chest coins <n>` or `portal <room>`. `|` starts a new page of text. NPC lines are in `src/data/script.ts`.
- `src/data/legend.ts` lists every other character, for scenery, objects and enemies.
- `@` marks a spawn point and makes the room a checkpoint.
- A floor switch (`s`) or chime (`*`) opens every gate (`G`) in its room. Use one puzzle per room.

Run `npm test` afterwards. It checks that open edges and stairs lead somewhere, that no block can trap the player, and that the boss can be reached however the keys are spent.

If you move chests, locks or puzzles, raise `VERSION` in `src/game/save.ts` so old saves are dropped.

## Adding an enemy

1. Add its name to `EnemyKind` in `src/game/types.ts`. The type checker then points out most of what is missing.
2. Give it a body, health and touch damage in `ENEMY_STATS`, and its own timings, in `src/data/tuning.ts`.
3. Draw at least two frames named `<kind>0` and `<kind>1` in `src/data/sprites/enemies.ts`.
4. Write `src/game/enemies/<kind>.ts` with an update function. `wanderer.ts` is the simplest example.
5. Register that function in `BRAINS` in `src/game/enemies/index.ts`, and pick a map character in `src/data/legend.ts`.
