import { Synth } from './engine/audio';
import { Input } from './engine/input';
import { startLoop } from './engine/loop';
import { setupScreen } from './engine/renderer';
import { PALETTE } from './data/palette';
import { createPlay } from './game/scenes/play';
import { HUD_H, ROOM_H, ROOM_W, type Action } from './game/types';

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
const scene = createPlay(input, synth);

function update(): void {
  if (input.pressed('mute')) synth.toggleMute();
  scene.update();
  input.endFrame();
}

function render(): void {
  ctx.fillStyle = PALETTE[0];
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  scene.draw(ctx);
}

startLoop(update, render);

// Lets a playtest script read state and step frames. Stripped from production builds.
if (import.meta.env.DEV) Object.assign(window, { game: scene, update, render });
