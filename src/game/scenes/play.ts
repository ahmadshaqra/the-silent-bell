import type { Ctx } from '../../engine/renderer';
import { PALETTE as P } from '../../data/palette';
import { HOMECOMING_LINES, PIECES_HOME, WHOLE_LINE } from '../../data/script';
import { FEEL } from '../../data/tuning';
import { font } from '../assets';
import { drawHud } from '../hud';
import { piecesHeld } from '../items';
import { findRoom, START_ROOM } from '../maps';
import { updateMenu, type Menu } from '../menu';
import { createPauseMenu, drawPause } from '../pause';
import { RESTORED, writeSave } from '../save';
import { exitDirection, iris, irisIn, portalUnder, slideTo, takePortal, type Transition } from '../transitions';
import type { Game, Progress, Scene, World } from '../state';
import { DAWN } from '../vista';
import { HUD_H, isBoss, ROOM_H, type BossKind } from '../types';
import { createWorld, drawWorld, updateWorld } from '../world';
import { createEnding } from './ending';
import { createGameOver } from './gameOver';
import { createHomecoming } from './homecoming';
import { createJournal } from './journal';
import { createSettings } from './settings';
import { createTitle } from './title';

/** The game proper. One of four modes: changing rooms, paused, dying or running. */
export function createPlay(game: Game, progress: Progress): Scene & { world: World } {
  const world = createWorld(findRoom(progress.checkpoint), progress, game);
  let transition: Transition | null = irisIn(world);
  let pauseMenu: Menu | null = null;
  let saved = { room: '', flags: -1 };
  let banner = { title: '', time: 0 };

  /** Saves on entering a room and whenever something permanent happens. */
  function autosave(): void {
    const { id, spawn } = world.room.def;
    if (saved.room === id && saved.flags === progress.flags.size) return;
    if (spawn) progress.checkpoint = id;
    saved = { room: id, flags: progress.flags.size };
    writeSave(progress);
  }

  function openPause(): void {
    game.sfx('select');
    pauseMenu = createPauseMenu(world, {
      resume: () => (pauseMenu = null),
      journal: () => game.go(createJournal(game, progress, scene)),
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
    writeSave(progress);
    const held = piecesHeld(progress).length;
    const awake = progress.flags.has(RESTORED);
    const lines = [...HOMECOMING_LINES[boss], awake ? WHOLE_LINE : PIECES_HOME[held]];
    game.go(createHomecoming(game, lines, awake ? DAWN : held, () => game.go(createPlay(game, progress))));
  }

  function run(): void {
    updateWorld(world);
    autosave();
    if (banner.title !== world.room.def.title) banner = { title: world.room.def.title, time: 0 };
    banner.time++;
    // Once it has been rung again, the bell keeps the hours.
    if (progress.flags.has(RESTORED) && world.room.def.id === START_ROOM && world.time % FEEL.tollEvery === FEEL.firstToll) game.sfx('bell');

    const { homeward, player } = world;
    const exit = exitDirection(world);
    const door = portalUnder(world);
    if (homeward) transition = iris(world, () => carryHome(homeward));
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
      } else if (pauseMenu) {
        if (game.input.consume('pause')) pauseMenu = null;
        else updateMenu(pauseMenu, game);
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
      if (pauseMenu) drawPause(ctx, world, pauseMenu);
    },
  };
  return scene;
}
