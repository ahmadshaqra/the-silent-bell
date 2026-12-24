import type { Ctx } from '../../engine/renderer';
import { PALETTE as P } from '../../data/palette';
import { CALLINGS_LINE, HANDBELL_LINE, PIECES_HOME, STONE_LINE, STORY, WHOLE_LINE } from '../../data/story';
import { FEEL } from '../../data/tuning';
import { font } from '../assets';
import { say } from '../dialogue';
import { drawHud } from '../hud';
import { giveLoot } from '../interact';
import { BODY, holds, piecesHeld } from '../items';
import { findRoom, START_ROOM } from '../maps';
import { createPause, type Pause } from '../pause';
import { RESTORED, WHOLE, writeSave } from '../save';
import { exitDirection, iris, irisIn, portalUnder, slideTo, takePortal, type Transition } from '../transitions';
import type { Game, Progress, Scene, World } from '../state';
import { sail } from '../sail';
import { ringFor } from '../travel';
import { DAWN } from '../vista';
import { HUD_H, isBoss, ROOM_H, type BossKind } from '../types';
import { createWorld, drawWorld, updateWorld } from '../world';
import { createEnding } from './ending';
import { createGameOver } from './gameOver';
import { createHomecoming } from './homecoming';
import { createSettings } from './settings';
import { createTitle } from './title';

/** The game proper. One of four modes: changing rooms, paused, dying or running. */
export function createPlay(game: Game, progress: Progress): Scene & { world: World } {
  const world = createWorld(findRoom(progress.checkpoint), progress, game);
  let transition: Transition | null = irisIn(world);
  let pause: Pause | null = null;
  let saved = '';
  let banner = { title: '', time: 0 };

  /** Saves on entering a room, on a change of armour, and whenever something permanent happens. */
  function autosave(): void {
    const { id, spawn } = world.room.def;
    const now = [id, progress.flags.size, progress.owned.size, progress.worn].join();
    if (saved === now) return;
    if (spawn) progress.checkpoint = id;
    saved = now;
    writeSave(progress);
  }

  function openPause(): void {
    game.sfx('select');
    pause = createPause(world, {
      resume: () => (pause = null),
      settings: () => game.go(createSettings(game, scene)),
      quit: () => {
        writeSave(progress);
        game.go(createTitle(game));
      },
    });
  }

  /** The last boss ends the story. Every other one gives up a piece that goes home to the bell first. */
  function carryHome(boss: BossKind): void {
    if (boss === 'maro') return game.go(createEnding(game, progress));
    progress.checkpoint = START_ROOM;
    if (holds(progress, BODY)) progress.flags.add(WHOLE);
    writeSave(progress);
    const held = piecesHeld(progress).length;
    const awake = progress.flags.has(RESTORED);
    const lines = [...STORY[boss].home, STONE_LINE, awake ? WHOLE_LINE : PIECES_HOME[held]];
    game.go(createHomecoming(game, lines, awake ? DAWN : Math.ceil(held / 2), () => game.go(createPlay(game, progress))));
  }

  /** Odda has something to say when the first piece comes home, and again when the bell is whole and it isn't enough. */
  function hearOdda(): void {
    const { owned, flags } = progress;
    if (world.dialogue) return;
    if (!owned.has('handbell') && piecesHeld(progress).length > 0) say(world, HANDBELL_LINE, () => giveLoot(world, { item: 'handbell', amount: 1 }));
    else if (flags.has(WHOLE) && !flags.has('callings')) {
      flags.add('callings');
      say(world, CALLINGS_LINE);
    }
  }

  function run(): void {
    updateWorld(world);
    if (world.room.def.id === START_ROOM && world.player.state === 'walk') hearOdda();
    autosave();
    if (banner.title !== world.room.def.title) banner = { title: world.room.def.title, time: 0 };
    banner.time++;
    // Once it has been rung again, the bell keeps the hours.
    if (progress.flags.has(RESTORED) && world.room.def.id === START_ROOM && world.time % FEEL.tollEvery === FEEL.firstToll) game.sfx('bell');

    const { homeward, calling, sailing, player } = world;
    const exit = exitDirection(world);
    const door = portalUnder(world);
    if (homeward) transition = iris(world, () => carryHome(homeward));
    else if (calling && player.state === 'walk') transition = ringFor(world, calling);
    else if (sailing) transition = sail(world, sailing);
    else if (exit) transition = slideTo(world, exit);
    else if (door) transition = takePortal(world, door);
    else if (player.state === 'dead' && player.timer > FEEL.deathFrames) {
      transition = iris(world, () => game.go(createGameOver(game, progress)));
    }
  }

  const scene = {
    world,
    update() {
      const fighting = world.enemies.some((e) => isBoss(e.kind) && e.state !== 'rest');
      game.music(fighting ? 'boss' : world.room.theme.music);
      if (transition) {
        if (transition.update()) transition = null;
      } else if (pause) {
        if (game.input.consume('pause')) pause = null;
        else pause.update();
      } else if (game.input.consume('pause')) openPause();
      else run();
    },
    draw(ctx: Ctx) {
      ctx.save();
      ctx.translate(0, HUD_H);
      if (transition) transition.draw(ctx);
      else drawWorld(ctx, world);
      ctx.restore();
      if (!transition && !world.dialogue && banner.time < FEEL.bannerFrames) {
        font.drawOutlined(ctx, banner.title, 128, HUD_H + ROOM_H - 22, P[5], P[0]);
      }
      drawHud(ctx, world);
      pause?.draw(ctx);
    },
  };
  return scene;
}
