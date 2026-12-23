import { drawDither, type Ctx } from '../../engine/renderer';
import { PALETTE as P } from '../../data/palette';
import { font } from '../assets';
import { drawPanel } from '../dialogue';
import { createMenu, drawMenu, updateMenu, type MenuItem } from '../menu';
import { assignKey, CUSTOM_ACTIONS, defaultKeys, keyName, MAX_VOLUME, TEXT_SPEEDS } from '../settings';
import type { Game, Scene } from '../state';

const ACTION_NAMES = {
  up: 'Up', down: 'Down', left: 'Left', right: 'Right',
  sword: 'Sword', item: 'Use item', swap: 'Next item', dash: 'Dash', interact: 'Talk, open', mute: 'Mute',
} as const;

/** Drawn over whatever scene opened it, and returns there when closed. */
export function createSettings(game: Game, behind: Scene): Scene {
  const { settings } = game;
  const back = () => game.go(behind);

  const volume = (label: string, key: 'music' | 'sound'): MenuItem => ({
    label,
    value: () => (settings[key] === 0 ? 'Off' : '/'.repeat(settings[key])),
    adjust: (dir) => {
      settings[key] = (settings[key] + dir + MAX_VOLUME + 1) % (MAX_VOLUME + 1);
      game.applySettings();
    },
  });
  const toggle = (label: string, key: 'shake' | 'fill', on: string, off: string): MenuItem => ({
    label,
    value: () => (settings[key] ? on : off),
    adjust: () => {
      settings[key] = !settings[key];
      game.applySettings();
    },
  });

  const menu = createMenu(
    volume('Music', 'music'),
    volume('Sound', 'sound'),
    {
      label: 'Text speed',
      value: () => TEXT_SPEEDS[settings.text],
      adjust: (dir) => {
        settings.text = (settings.text + dir + TEXT_SPEEDS.length) % TEXT_SPEEDS.length;
        game.applySettings();
      },
    },
    toggle('Screen shake', 'shake', 'On', 'Off'),
    toggle('Picture size', 'fill', 'Fill window', 'Sharp'),
    { label: 'Change keys', choose: () => game.go(createKeys(game, scene, behind)) },
    { label: 'Back', choose: back },
  );

  const scene: Scene = {
    update() {
      if (game.input.consume('pause')) back();
      else updateMenu(menu, game);
    },
    draw(ctx) {
      drawBackdrop(ctx, behind, 'Settings');
      drawMenu(ctx, menu, 132, 78, 72);
    },
  };
  return scene;
}

function createKeys(game: Game, back: Scene, behind: Scene): Scene {
  const { keys } = game.settings;
  let waiting: string | null = null;
  let message = '';

  const rows = CUSTOM_ACTIONS.map((action): MenuItem => ({
    label: ACTION_NAMES[action],
    value: () => (waiting === action ? '...' : keyName(keys[action])),
    choose: () => {
      waiting = action;
      message = 'Press the new key';
      game.input.captureKey((code) => {
        waiting = null;
        if (code === 'Escape') message = '';
        else if (game.input.isFixed(code)) message = `${keyName(code)} is always in use`;
        else {
          assignKey(keys, action, code);
          game.applySettings();
          message = '';
        }
      });
    },
  }));
  const menu = createMenu(
    ...rows,
    {
      label: 'Reset keys',
      choose: () => {
        Object.assign(keys, defaultKeys());
        game.applySettings();
      },
    },
    { label: 'Back', choose: () => game.go(back) },
  );

  return {
    update() {
      if (waiting) return;
      if (game.input.consume('pause')) game.go(back);
      else updateMenu(menu, game);
    },
    draw(ctx) {
      drawBackdrop(ctx, behind, 'Keys');
      drawMenu(ctx, menu, 132, 45, 66);
      font.drawCentered(ctx, message || 'Arrows, Z, X, C, Space and Enter always work', 128, 199, message ? P.n : P[4]);
    },
  };
}

function drawBackdrop(ctx: Ctx, behind: Scene, title: string): void {
  behind.draw(ctx);
  drawDither(ctx, P[0]);
  drawPanel(ctx, 24, 14, 208, 200);
  font.drawCentered(ctx, title, 128, 24, P.o, 2);
}
