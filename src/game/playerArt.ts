import { centerX, centerY } from '../engine/collision';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { ARMOUR_INFO } from '../data/armour';
import { PALETTE as P } from '../data/palette';
import { DASH, MAUL, PLAYER as T } from '../data/tuning';
import { ghost, sprite } from './assets';
import { drawMaul } from './maul';
import { isCharging } from './moves';
import type { Player, Progress } from './state';
import { drawSword, finestBlade } from './sword';
import { drawSwimmer } from './swim';
import { DIRS, type Dir } from './types';

const WALK_CYCLE = [1, 0, 2, 0];
const FACING_ART: Record<Dir, string> = { up: 'Up', down: 'Down', left: 'Right', right: 'Right' };

/** Which set of sprites Fenn is wearing. */
export const suitOf = ({ worn }: Progress): string => worn ?? 'hero';

export function drawPlayer(ctx: Ctx, p: Player, progress: Progress, ripple: string): void {
  const suit = suitOf(progress);
  if (p.state === 'hold') {
    const item = sprite(p.holding);
    drawSprite(ctx, sprite(`${suit}Hold`), centerX(p) - 8, p.y + p.h - 15);
    drawSprite(ctx, item, centerX(p) - item.w / 2, p.y + p.h - 17 - item.h);
    return;
  }
  if (p.state === 'dead' ? p.timer >= T.vanishAt : p.invuln > 0 && (p.invuln >> 2) & 1) return;
  if (p.swimming) return drawSwimmer(ctx, p, sprite(`${suit}${FACING_ART[p.facing]}0`), ripple);
  drawTrail(ctx, p, progress);
  if (p.state === 'dash') {
    const img = sprite(`${suit}Dash${FACING_ART[p.facing]}`);
    // Off the ground over a gap.
    const lift = p.aloft > 0 ? 4 : 1;
    return drawSprite(ctx, img, centerX(p) - img.w / 2, p.y + p.h - img.h + 1 - lift, { flip: p.facing === 'left' });
  }
  const swinging = p.state === 'swing' || p.state === 'spin' || p.state === 'lunge';
  const armed = swinging || isCharging(p);
  const step = swinging || p.state === 'throw' || p.state === 'hook' || p.state === 'pound' ? 1 : p.walkFrame === 0 ? 0 : WALK_CYCLE[Math.floor(p.walkFrame / T.stepFrames) % 4];
  const bob = step === 0 ? 0 : 1;
  const lunge = swinging ? 2 : 0;
  const { x, y } = DIRS[p.facing];
  const img = sprite(suit + FACING_ART[p.facing] + step);
  const blade = finestBlade(progress);
  if (armed && p.facing === 'up') drawSword(ctx, p, blade);
  const low = p.state === 'pound' && p.timer >= MAUL.windup - 2 && p.facing === 'up';
  if (low) drawMaul(ctx, p);
  drawSprite(ctx, img, centerX(p) - img.w / 2 + x * lunge, p.y + p.h - img.h + 1 - bob + y * lunge, {
    flip: p.facing === 'left',
    flash: p.state === 'hurt' && p.timer < 4,
  });
  if (armed && p.facing !== 'up') drawSword(ctx, p, blade);
  if (p.state === 'pound' && !low) drawMaul(ctx, p);
  const shield = progress.owned.has('mirror') ? 'shieldMirror' : progress.owned.has('buckler') ? 'shield' : '';
  if (shield && p.state === 'walk' && !armed) drawShield(ctx, p, shield, bob);
}

/** What a dash leaves in the air behind it: fading images, and streaks along the way it went. */
function drawTrail(ctx: Ctx, p: Player, progress: Progress): void {
  const { trail, heading } = p;
  const flip = p.facing === 'left';
  const streak = P[progress.worn ? ARMOUR_INFO[progress.worn].streak : 't'];
  for (let i = DASH.ghosts; i > 0; i--) {
    const at = trail[trail.length - 1 - i * DASH.ghostGap];
    if (!at) continue;
    const img = ghost(`${suitOf(progress)}Dash${FACING_ART[p.facing]}`, streak, flip, i > 1);
    ctx.drawImage(img, Math.round(at.x + p.w / 2 - img.width / 2), Math.round(at.y + p.h - img.height));
  }
  if (p.state !== 'dash') return;
  ctx.fillStyle = P[5];
  for (const [side, back, length] of [[-6, 9, 7], [1, 12, 10], [6, 8, 6]]) {
    for (let r = back; r < back + length; r += 2) {
      const [x, y] = [centerX(p) - heading.x * r - heading.y * side, centerY(p) - 3 - heading.y * r + heading.x * side];
      ctx.fillRect(Math.round(x), Math.round(y), 2, 1);
    }
  }
}

/** Carried on the near side, so it can be seen from everywhere but behind. */
function drawShield(ctx: Ctx, p: Player, name: string, bob: number): void {
  if (p.facing === 'up') return;
  const side = p.facing === 'down' ? -5 : p.facing === 'left' ? -4 : 4;
  const img = sprite(name);
  drawSprite(ctx, img, centerX(p) + side - img.w / 2, p.y + p.h - 8 - bob);
}
