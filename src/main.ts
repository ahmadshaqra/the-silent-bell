import { Synth } from './engine/audio';
import { Input } from './engine/input';
import { startLoop } from './engine/loop';
import { Music } from './engine/music';
import { setupScreen } from './engine/renderer';
import { drawSprite } from './engine/sprites';
import { SONGS } from './data/music';
import { PALETTE } from './data/palette';
import { SOUNDS } from './data/sounds';
import { sprite } from './game/assets';
import { createTitle } from './game/scenes/title';
import { FIXED_KEYS, MAX_VOLUME, readSettings, writeSettings } from './game/settings';
import type { Game, Scene } from './game/state';
import { HUD_H, ROOM_H, ROOM_W, type Action } from './game/types';

const { ctx, setFill } = setupScreen(document.querySelector<HTMLCanvasElement>('#screen')!, ROOM_W, ROOM_H + HUD_H);
const input = new Input<Action>(FIXED_KEYS);
const synth = new Synth();
const music = new Music(synth);
// Browsers only allow sound after the player has pressed something.
addEventListener('keydown', () => synth.unlock());

const settings = readSettings();
const useSettings = () => {
  // Squared, because hearing isn't linear. One notch below the top is full strength.
  synth.setVolume('music', (settings.music / (MAX_VOLUME - 1)) ** 2);
  synth.setVolume('sound', (settings.sound / (MAX_VOLUME - 1)) ** 2);
  setFill(settings.fill);
  input.rebind(settings.keys);
};
useSettings();

const game: Game = {
  input,
  settings,
  applySettings() {
    useSettings();
    writeSettings(settings);
  },
  sfx: (name) => synth.play(SOUNDS[name]),
  music: (name) => music.play(SONGS[name]),
  go(next) {
    scene = next;
    input.clearPresses();
  },
};
let scene: Scene = createTitle(game);

function update(): void {
  if (input.pressed('mute')) synth.toggleMute();
  scene.update();
  music.update();
  input.endFrame();
}

function render(): void {
  ctx.fillStyle = PALETTE[0];
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  scene.draw(ctx);
  if (synth.muted) drawSprite(ctx, sprite('muted'), 190, 4);
}

startLoop(update, render);

// Lets a playtest script read state and step frames. Stripped from production builds.
if (import.meta.env.DEV) Object.assign(window, { scene: () => scene, update, render });
