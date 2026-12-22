import { centerX, centerY, cornerNudge, eject, moveBox, type Rect } from '../engine/collision';
import { clamp, normalize, type Vec } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { BOOMERANG, FEEL, PLAYER as T, SWORD } from '../data/tuning';
import { sprite } from './assets';
import { throwBoomerang } from './boomerang';
import { knockback, takeHit, tickInvuln } from './combat';
import { usableThing, useThing } from './interact';
import { burst } from './particles';
import { pushThing } from './puzzles';
import type { Room } from './room';
import { drawSword, SWING_FRAMES, updateSwing } from './sword';
import { DIRS, type Dir, type Player, type PlayerState, type World } from './types';

export function createPlayer(tx: number, ty: number): Player {
  return {
    x: tx * 16 + (16 - T.boxW) / 2,
    y: ty * 16 + (16 - T.boxH) / 2,
    w: T.boxW,
    h: T.boxH,
    state: 'walk',
    timer: 0,
    facing: 'down',
    walkFrame: 0,
    hp: T.health,
    maxHp: T.health,
    invuln: 0,
    knock: { x: 0, y: 0 },
    pushing: 0,
    struck: new Set(),
    holding: '',
  };
}

function setState(p: Player, state: PlayerState): void {
  p.state = state;
  p.timer = 0;
}

export function updatePlayer(w: World): void {
  const p = w.player;
  eject(p, w.room.solid);
  tickInvuln(p);
  p.timer++;
  STATES[p.state](w, p);
}

const STATES: Record<PlayerState, (w: World, p: Player) => void> = {
  walk(w, p) {
    if (w.input.consume('sword', T.inputBuffer)) return startSwing(w, p);
    const target = usableThing(w);
    if (target && w.input.consume('interact', T.inputBuffer)) return useThing(w, target);
    if (w.input.consume('item', T.inputBuffer) && throwBoomerang(w)) return setState(p, 'throw');
    walk(w, p, T.speed, true);
  },
  throw(w, p) {
    walk(w, p, T.speed * BOOMERANG.moveFactor, false);
    if (p.timer >= T.throwFrames) setState(p, 'walk');
  },
  swing(w, p) {
    walk(w, p, T.speed * SWORD.moveFactor, false);
    updateSwing(w);
    if (p.timer >= SWING_FRAMES) setState(p, 'walk');
  },
  hurt(w, p) {
    moveBox(p, p.knock.x, p.knock.y, w.room.solid);
    p.knock.x *= FEEL.knockFriction;
    p.knock.y *= FEEL.knockFriction;
    if (p.timer >= T.hurtFrames) setState(p, 'walk');
  },
  hold() {},
  dead(w, p) {
    // Spin on the spot, then vanish in a puff.
    if (p.timer < T.vanishAt && p.timer % T.spinEvery === 0) p.facing = SPIN[p.facing];
    if (p.timer === T.vanishAt) burst(w, 'puff', centerX(p), centerY(p));
  },
};

const SPIN: Record<Dir, Dir> = { down: 'left', left: 'up', up: 'right', right: 'down' };

function startSwing(w: World, p: Player): void {
  // Turn before swinging, so a direction and attack pressed together go the way you meant.
  const dx = w.input.axis('left', 'right');
  const dy = w.input.axis('up', 'down');
  if (dx !== 0 || dy !== 0) face(p, dx, dy);
  setState(p, 'swing');
  p.struck.clear();
  w.sfx('swing');
}

/** Returns true if the hit landed. */
export function hurtPlayer(w: World, damage: number, source: Rect): boolean {
  const p = w.player;
  const result = takeHit(p, damage, T.invulnFrames);
  if (result === 'ignored') return false;
  p.knock = knockback(source, p, T.knockSpeed);
  setState(p, result === 'killed' ? 'dead' : 'hurt');
  burst(w, 'hurt', centerX(p), centerY(p));
  w.freeze = FEEL.hurtFreeze;
  w.shake = Math.max(w.shake, FEEL.shakeLight);
  w.sfx(result === 'killed' ? 'die' : 'hurt');
  return true;
}

function walk(w: World, p: Player, speed: number, turn: boolean): void {
  const { input, room } = w;
  const dx = input.axis('left', 'right');
  const dy = input.axis('up', 'down');
  if (dx === 0 && dy === 0) {
    p.walkFrame = 0;
    p.pushing = 0;
    return;
  }
  if (turn) face(p, dx, dy);
  const step = normalize(dx, dy);
  const { hitX, hitY } = moveBox(p, step.x * speed, step.y * speed, room.solid);
  if (dx !== 0 && dy !== 0 && !hitX && !hitY) alignDiagonal(p, dx * dy, room);
  if (dy === 0 && hitX) slide(p, 'x', dx, room);
  if (dx === 0 && hitY) slide(p, 'y', dy, room);
  p.walkFrame++;
  const leaning = turn && ((dy === 0 && hitX) || (dx === 0 && hitY));
  p.pushing = leaning && pushThing(w, step) ? p.pushing + 1 : 0;
}

/** Keeps the current facing while strafing diagonally, so walking past things feels steady. */
function face(p: Player, dx: number, dy: number): void {
  const now: Vec = DIRS[p.facing];
  if ((now.x !== 0 && now.x === dx) || (now.y !== 0 && now.y === dy)) return;
  p.facing = dx !== 0 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
}

/**
 * Matches the sub-pixel part of x and y so diagonal steps land together instead of stair-stepping.
 * Only for open ground: against a wall it would undo slow movement along the free axis.
 */
function alignDiagonal(p: Player, sign: number, room: Room): void {
  const fx = p.x - Math.floor(p.x);
  const want = sign > 0 ? fx : (1 - fx) % 1;
  moveBox(p, 0, Math.floor(p.y) + want - p.y, room.solid);
}

/** Eases the player around a tile corner they only just clipped. */
function slide(p: Player, axis: 'x' | 'y', dir: number, room: Room): void {
  const nudge = cornerNudge(p, axis, dir, room.solid, T.cornerReach);
  const step = clamp(nudge, -T.cornerSpeed, T.cornerSpeed);
  moveBox(p, axis === 'x' ? 0 : step, axis === 'x' ? step : 0, room.solid);
}

const WALK_CYCLE = [1, 0, 2, 0];
const FACING_ART: Record<Dir, string> = { up: 'heroUp', down: 'heroDown', left: 'heroRight', right: 'heroRight' };

export function drawPlayer(ctx: Ctx, p: Player): void {
  if (p.state === 'hold') {
    const item = sprite(p.holding);
    drawSprite(ctx, sprite('heroHold'), centerX(p) - 8, p.y + p.h - 15);
    drawSprite(ctx, item, centerX(p) - item.w / 2, p.y + p.h - 17 - item.h);
    return;
  }
  if (p.state === 'dead' ? p.timer >= T.vanishAt : p.invuln > 0 && (p.invuln >> 2) & 1) return;
  const swinging = p.state === 'swing';
  const step = swinging || p.state === 'throw' ? 1 : p.walkFrame === 0 ? 0 : WALK_CYCLE[Math.floor(p.walkFrame / T.stepFrames) % 4];
  const bob = step === 0 ? 0 : 1;
  const lunge = swinging ? 2 : 0;
  const { x, y } = DIRS[p.facing];
  const img = sprite(FACING_ART[p.facing] + step);
  if (swinging && p.facing === 'up') drawSword(ctx, p);
  drawSprite(ctx, img, centerX(p) - img.w / 2 + x * lunge, p.y + p.h - img.h + 1 - bob + y * lunge, {
    flip: p.facing === 'left',
    flash: p.state === 'hurt' && p.timer < 4,
  });
  if (swinging && p.facing !== 'up') drawSword(ctx, p);
}
