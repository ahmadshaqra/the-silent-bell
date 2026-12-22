import type { Synth } from '../../engine/audio';
import type { Input } from '../../engine/input';
import type { Ctx } from '../../engine/renderer';
import { SOUNDS } from '../../data/sounds';
import { drawHud } from '../hud';
import { HUD_H, type Action } from '../types';
import { createWorld, drawWorld, updateWorld } from '../world';

const DEATH_FRAMES = 90;

export function createPlay(input: Input<Action>, synth: Synth) {
  const start = () => createWorld('meadow', { keys: 0, coins: 0 }, input, (name) => synth.play(SOUNDS[name]));
  const scene = {
    world: start(),
    update() {
      updateWorld(scene.world);
      if (scene.world.player.state === 'dead' && scene.world.player.timer > DEATH_FRAMES) scene.world = start();
    },
    draw(ctx: Ctx) {
      ctx.save();
      ctx.translate(0, HUD_H);
      drawWorld(ctx, scene.world);
      ctx.restore();
      drawHud(ctx, scene.world);
    },
  };
  return scene;
}
