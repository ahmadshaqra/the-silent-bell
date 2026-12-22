import type { Synth } from '../../engine/audio';
import type { Input } from '../../engine/input';
import type { Ctx } from '../../engine/renderer';
import { SOUNDS } from '../../data/sounds';
import { drawHud } from '../hud';
import { findRoom } from '../maps';
import { exitDirection, iris, portalUnder, slideTo, takePortal, type Transition } from '../transitions';
import { HUD_H, type Action, type World } from '../types';
import { createWorld, drawWorld, updateWorld } from '../world';

const DEATH_FRAMES = 90;

export function createPlay(input: Input<Action>, synth: Synth) {
  const start = (): World =>
    createWorld(findRoom('meadow'), { keys: 0, coins: 0, hasBoomerang: false, flags: new Set() }, input, (name) =>
      synth.play(SOUNDS[name]),
    );
  const scene = {
    world: start(),
    transition: null as Transition | null,
    update() {
      if (scene.transition) {
        if (scene.transition.update()) scene.transition = null;
        return;
      }
      updateWorld(scene.world);
      const { player } = scene.world;
      const exit = exitDirection(scene.world);
      const stairs = portalUnder(scene.world);
      if (exit) scene.transition = slideTo(scene.world, exit);
      else if (stairs) scene.transition = takePortal(scene.world, stairs);
      else if (player.state === 'dead' && player.timer > DEATH_FRAMES) {
        scene.transition = iris(scene.world, () => Object.assign(scene.world, start()));
      }
    },
    draw(ctx: Ctx) {
      ctx.save();
      ctx.translate(0, HUD_H);
      if (scene.transition) scene.transition.draw(ctx);
      else drawWorld(ctx, scene.world);
      ctx.restore();
      drawHud(ctx, scene.world);
    },
  };
  return scene;
}
