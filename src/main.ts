import { Synth } from './engine/audio';
import { Input } from './engine/input';
import { startLoop } from './engine/loop';
import { setupScreen } from './engine/renderer';
import { drawSprite } from './engine/sprites';
import { PALETTE } from './data/palette';
import { SOUNDS } from './data/sounds';
import { sprite } from './game/assets';
import { createTitle } from './game/scenes/title';
import { HUD_H, ROOM_H, ROOM_W, type Action, type Game, type Scene } from './game/types';

const KEYS: Record<string, Action> = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  KeyJ: 'sword', KeyZ: 'sword',
  KeyK: 'item', KeyX: 'item',
  KeyE: 'interact', Enter: 'interact',
  Escape: 'pause',
  KeyM: 'mute',
};

const ctx = setupScreen(document.querySelector<HTMLCanvasElement>('#screen')!, ROOM_W, ROOM_H + HUD_H);
const input = new Input<Action>(KEYS);
const synth = new Synth();
// Browsers only allow sound after the player has pressed something.
addEventListener('keydown', () => synth.unlock());
const game: Game = {
  input,
  sfx: (name) => synth.play(SOUNDS[name]),
  go(next) {
    scene = next;
    input.clearPresses();
  },
};
let scene: Scene = createTitle(game);

function update(): void {
  if (input.pressed('mute')) synth.toggleMute();
  scene.update();
  input.endFrame();
}

function render(): void {
  ctx.fillStyle = PALETTE[0];
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  scene.draw(ctx);
  if (synth.muted) drawSprite(ctx, sprite('muted'), 205, 4);
}

startLoop(update, render);

// Lets a playtest script read state and step frames. Stripped from production builds.
if (import.meta.env.DEV) Object.assign(window, { scene: () => scene, update, render });
