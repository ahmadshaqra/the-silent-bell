import { centerX, centerY, cornerNudge, eject, moveBox, type Rect } from '../engine/collision';
import { approach, clamp, normalize, type Vec } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { BOOMERANG, FEEL, MAUL, PLAYER as T, ROLL, SPIN, SWORD } from '../data/tuning';
import { sprite } from './assets';
import { knockback, takeHit, tickInvuln } from './combat';
import { usableThing, useThing } from './interact';
import { useItem } from './items';
import { terrainAt } from './maps';
import { drawMaul, pound } from './maul';
import { isCharging, lunge, roll, spin, tryMove } from './moves';
import { burst } from './particles';
import { pushThing } from './puzzles';
import type { Room } from './room';
import { drawSword, SWING_FRAMES, swordLevel, updateSwing } from './sword';
import type { Player, PlayerState, Progress, World } from './state';
import { DIRS, type Dir } from './types';

export function createPlayer(tx: number, ty: number, maxHp: number): Player {
  return {
    x: tx * 16 + (16 - T.boxW) / 2,
    y: ty * 16 + (16 - T.boxH) / 2,
    w: T.boxW,
    h: T.boxH,
    state: 'walk',
    timer: 0,
    facing: 'down',
    walkFrame: 0,
    hp: maxHp,
    maxHp,
    invuln: 0,
    vel: { x: 0, y: 0 },
    knock: { x: 0, y: 0 },
    pushing: 0,
    struck: new Set(),
    holding: '',
    heading: { x: 0, y: 0 },
    rest: 0,
    aloft: 0,
    footing: { x: 0, y: 0 },
    charge: 0,
  };
}

function setState(p: Player, state: PlayerState): void {
  p.state = state;
  p.timer = 0;
}

export function updatePlayer(w: World): void {
  const p = w.player;
  // The hook and a leap both carry the player over things they couldn't stand on.
  if (p.state !== 'hook' && p.state !== 'roll') eject(p, w.room.solid);
  tickInvuln(p);
  p.timer++;
  STATES[p.state](w, p);
}

const STATES: Record<PlayerState, (w: World, p: Player) => void> = {
  walk(w, p) {
    if (w.input.consume('sword', T.inputBuffer)) return startSwing(w, p);
    if (tryMove(w, p)) return;
    const target = usableThing(w);
    if (target && w.input.consume('interact', T.inputBuffer)) return useThing(w, target);
    const next = w.input.consume('item', T.inputBuffer) && useItem(w);
    if (next) return setState(p, next);
    // Winding up for a spin, the player holds their stance and circles.
    if (isCharging(p)) walk(w, p, SPIN.pace, false);
    else walk(w, p, 1, true);
  },
  roll,
  lunge,
  pound,
  spin(w, p) {
    walk(w, p, SPIN.moveFactor, false);
    spin(w, p);
  },
  throw(w, p) {
    walk(w, p, BOOMERANG.moveFactor, false);
    if (p.timer >= T.throwFrames) setState(p, 'walk');
  },
  swing(w, p) {
    walk(w, p, SWORD.moveFactor, false);
    updateSwing(w);
    if (p.timer >= SWING_FRAMES) setState(p, 'walk');
  },
  hurt(w, p) {
    moveBox(p, p.knock.x, p.knock.y, w.room.solid);
    p.knock.x *= FEEL.knockFriction;
    p.knock.y *= FEEL.knockFriction;
    if (p.timer >= T.hurtFrames) setState(p, 'walk');
  },
  hook() {}, // the hook does the moving
  hold() {},
  dead(w, p) {
    // Spin on the spot, then vanish in a puff.
    if (p.timer < T.vanishAt && p.timer % T.spinEvery === 0) p.facing = TURN[p.facing];
    if (p.timer === T.vanishAt) burst(w, 'puff', centerX(p), centerY(p));
  },
};

const TURN: Record<Dir, Dir> = { down: 'left', left: 'up', up: 'right', right: 'down' };

function startSwing(w: World, p: Player): void {
  // Turn before swinging, so a direction and attack pressed together go the way you meant.
  const dx = w.input.axis('left', 'right');
  const dy = w.input.axis('up', 'down');
  if (dx !== 0 || dy !== 0) face(p, dx, dy);
  p.charge = 0;
  setState(p, 'swing');
  p.struck.clear();
  w.sfx('swing');
}

/** Returns true if the hit landed. */
export function hurtPlayer(w: World, damage: number, source: Rect): boolean {
  const p = w.player;
  // Nothing can touch the player while the grapple is reeling them in.
  if (w.hook?.state === 'pull' || (p.state === 'roll' && p.timer <= ROLL.safe)) return false;
  // The coat takes the worst out of heavy blows.
  if (damage > 1 && w.progress.owned.has('coat')) damage--;
  const result = takeHit(p, damage, T.invulnFrames);
  if (result === 'ignored') return false;
  p.knock = knockback(source, p, T.knockSpeed);
  p.vel = { x: 0, y: 0 };
  w.hook = null;
  p.charge = 0;
  setState(p, result === 'killed' ? 'dead' : 'hurt');
  burst(w, 'hurt', centerX(p), centerY(p));
  w.freeze = FEEL.hurtFreeze;
  w.shake = Math.max(w.shake, FEEL.shakeLight);
  w.sfx(result === 'killed' ? 'die' : 'hurt');
  return true;
}

/** Walks under player control. `pace` is a share of full speed. */
function walk(w: World, p: Player, pace: number, turn: boolean): void {
  const { input, room } = w;
  const dx = input.axis('left', 'right');
  const dy = input.axis('up', 'down');
  const moving = dx !== 0 || dy !== 0;
  const step = normalize(dx, dy);
  const speed = pace * (w.progress.owned.has('boots') ? T.bootSpeed : T.speed);
  const slick = terrainAt(room.def, Math.floor(centerX(p) / 16), Math.floor(centerY(p) / 16))?.slick;
  const grip = slick ? T.iceGrip : Infinity;
  p.vel.x = approach(p.vel.x, step.x * speed, grip);
  p.vel.y = approach(p.vel.y, step.y * speed, grip);
  if (turn && moving) face(p, dx, dy);

  const { hitX, hitY } = moveBox(p, p.vel.x, p.vel.y, room.solid);
  if (hitX) p.vel.x = 0;
  if (hitY) p.vel.y = 0;
  p.walkFrame = moving ? p.walkFrame + 1 : 0;
  if (dx !== 0 && dy !== 0 && !slick && !hitX && !hitY) alignDiagonal(p, dx * dy, room);
  const pressed = { x: dy === 0 && dx !== 0 && hitX, y: dx === 0 && dy !== 0 && hitY };
  if (pressed.x) slide(p, 'x', dx, room);
  if (pressed.y) slide(p, 'y', dy, room);
  p.pushing = turn && (pressed.x || pressed.y) && pushThing(w, step) ? p.pushing + 1 : 0;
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

export function drawPlayer(ctx: Ctx, p: Player, progress: Progress): void {
  if (p.state === 'hold') {
    const item = sprite(p.holding);
    drawSprite(ctx, sprite('heroHold'), centerX(p) - 8, p.y + p.h - 15);
    drawSprite(ctx, item, centerX(p) - item.w / 2, p.y + p.h - 17 - item.h);
    return;
  }
  if (p.state === 'dead' ? p.timer >= T.vanishAt : p.invuln > 0 && (p.invuln >> 2) & 1) return;
  if (p.state === 'roll') {
    const img = sprite(`heroRoll${(p.timer >> 2) & 1}`);
    // Higher off the ground over a gap.
    const lift = Math.round(Math.sin((p.timer / ROLL.frames) * Math.PI) * 3) + (p.aloft > 0 ? 4 : 0);
    return drawSprite(ctx, img, centerX(p) - img.w / 2, p.y + p.h - img.h + 1 - lift, { flip: p.heading.x < 0 });
  }
  const swinging = p.state === 'swing' || p.state === 'spin' || p.state === 'lunge';
  const armed = swinging || isCharging(p);
  const step = swinging || p.state === 'throw' || p.state === 'hook' || p.state === 'pound' ? 1 : p.walkFrame === 0 ? 0 : WALK_CYCLE[Math.floor(p.walkFrame / T.stepFrames) % 4];
  const bob = step === 0 ? 0 : 1;
  const lunge = swinging ? 2 : 0;
  const { x, y } = DIRS[p.facing];
  const img = sprite(FACING_ART[p.facing] + step);
  const level = swordLevel(progress);
  if (armed && p.facing === 'up') drawSword(ctx, p, level);
  const low = p.state === 'pound' && p.timer >= MAUL.windup - 2 && p.facing === 'up';
  if (low) drawMaul(ctx, p);
  drawSprite(ctx, img, centerX(p) - img.w / 2 + x * lunge, p.y + p.h - img.h + 1 - bob + y * lunge, {
    flip: p.facing === 'left',
    flash: p.state === 'hurt' && p.timer < 4,
  });
  if (armed && p.facing !== 'up') drawSword(ctx, p, level);
  if (p.state === 'pound' && !low) drawMaul(ctx, p);
  if (progress.owned.has('buckler') && p.state === 'walk' && !armed) drawBuckler(ctx, p, bob);
}

/** Carried on the near side, so it can be seen from everywhere but behind. */
function drawBuckler(ctx: Ctx, p: Player, bob: number): void {
  if (p.facing === 'up') return;
  const side = p.facing === 'down' ? -5 : p.facing === 'left' ? -4 : 4;
  const img = sprite('shield');
  drawSprite(ctx, img, centerX(p) + side - img.w / 2, p.y + p.h - 8 - bob);
}
