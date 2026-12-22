import { drawDither, type Ctx } from '../../engine/renderer';
import { PALETTE as P } from '../../data/palette';
import { FEEL } from '../../data/tuning';
import { font } from '../assets';
import { drawPanel } from '../dialogue';
import { drawHud } from '../hud';
import { findRoom } from '../maps';
import { createMenu, drawMenu, updateMenu, type Menu } from '../menu';
import { writeSave } from '../save';
import { exitDirection, iris, irisIn, portalUnder, slideTo, takePortal, type Transition } from '../transitions';
import { HUD_H, ROOM_H, type Game, type Progress, type Scene, type World } from '../types';
import { createWorld, drawWorld, updateWorld } from '../world';
import { createEnding } from './ending';
import { createGameOver } from './gameOver';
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

  function quit(): void {
    writeSave(progress);
    game.go(createTitle(game));
  }

  function openPause(): void {
    game.sfx('select');
    pauseMenu = createMenu(
      { label: 'Resume', choose: () => (pauseMenu = null) },
      { label: 'Save and quit', choose: quit },
    );
  }

  function run(): void {
    updateWorld(world);
    autosave();
    if (banner.title !== world.room.def.title) banner = { title: world.room.def.title, time: 0 };
    banner.time++;

    const exit = exitDirection(world);
    const stairs = portalUnder(world);
    if (exit) transition = slideTo(world, exit);
    else if (stairs) transition = takePortal(world, stairs);
    else if (world.won) transition = iris(world, () => game.go(createEnding(game, progress)));
    else if (world.player.state === 'dead' && world.player.timer > FEEL.deathFrames) {
      transition = iris(world, () => game.go(createGameOver(game, progress)));
    }
  }

  return {
    world,
    update() {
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
      if (pauseMenu) drawPause(ctx, pauseMenu);
    },
  };
}

function drawPause(ctx: Ctx, menu: Menu): void {
  drawDither(ctx, P[0], HUD_H);
  drawPanel(ctx, 40, 50, 176, 134);
  font.drawCentered(ctx, 'Paused', 128, 60, P.o, 2);
  drawMenu(ctx, menu, 128, 88);
  const controls = ['Move: Arrows / WASD', 'Sword: J / Z', 'Item: K / X', 'Use: E / Enter', 'Mute: M'];
  controls.forEach((line, i) => font.drawCentered(ctx, line, 128, 121 + i * 11, P[4]));
}
