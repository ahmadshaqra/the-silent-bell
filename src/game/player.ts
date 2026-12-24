import { centerX, centerY, cornerNudge, eject, moveBox } from '../engine/collision';
import { approach, clamp, normalize, type Vec } from '../engine/math';
import { BOOMERANG, DASH, FEEL, PLAYER as T, SPIN, SWIM, SWORD } from '../data/tuning';
import { tendArmour, wears } from './armour';
import { updateClimate } from './climate';
import { tickInvuln } from './combat';
import { usableThing, useThing } from './interact';
import { useItem } from './items';
import { terrainAt } from './maps';
import { pound } from './maul';
import { dash, isCharging, lunge, markFooting, spin, tryMove } from './moves';
import { burst } from './particles';
import { pushThing } from './puzzles';
import type { Room } from './room';
import { checkWater } from './swim';
import { SWING_FRAMES, updateSwing } from './sword';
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
    trail: [],
    charge: 0,
    soaked: 0,
    mending: 0,
    spent: false,
    swimming: false,
    exposed: 0,
    meal: null,
  };
}

function setState(p: Player, state: PlayerState): void {
  p.state = state;
  p.timer = 0;
}

export function updatePlayer(w: World): void {
  const p = w.player;
  // The hook and a leap both carry the player over things they couldn't stand on.
  if (p.state !== 'hook' && p.state !== 'dash') eject(p, w.room.solid);
  tickInvuln(p);
  tendArmour(w);
  checkWater(w, p);
  if (p.hp > 0) updateClimate(w);
  p.timer++;
  if (p.state === 'walk') markFooting(w, p);
  STATES[p.state](w, p);
  if (p.state === 'dash') p.trail.push({ x: p.x, y: p.y });
  if (p.state !== 'dash' || p.trail.length > DASH.trail) p.trail.shift();
}

const STATES: Record<PlayerState, (w: World, p: Player) => void> = {
  walk(w, p) {
    if (p.swimming) return swim(w, p);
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
  dash,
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

/** It takes both hands, so there is nothing to do in the water but get out of it, or look about. */
function swim(w: World, p: Player): void {
  p.charge = 0;
  const target = usableThing(w);
  if (target && w.input.consume('interact', T.inputBuffer)) return useThing(w, target);
  walk(w, p, SWIM.pace, true);
}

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

const paceOf = ({ owned }: Progress) =>
  owned.has('glassboots') ? T.glassSpeed : owned.has('windboots') ? T.windSpeed : owned.has('boots') ? T.bootSpeed : T.speed;

/** Walks under player control. `pace` is a share of full speed. */
function walk(w: World, p: Player, pace: number, turn: boolean): void {
  const { input, room } = w;
  const dx = input.axis('left', 'right');
  const dy = input.axis('up', 'down');
  const moving = dx !== 0 || dy !== 0;
  const step = normalize(dx, dy);
  const speed = pace * paceOf(w.progress);
  const slick = terrainAt(room.def, Math.floor(centerX(p) / 16), Math.floor(centerY(p) / 16))?.slick;
  const grip = slick && !wears(w.progress, 'rimeguard') ? T.iceGrip : Infinity;
  p.vel.x = approach(p.vel.x, step.x * speed, grip);
  p.vel.y = approach(p.vel.y, step.y * speed, grip);
  if (turn && moving) face(p, dx, dy);

  const { hitX, hitY } = moveBox(p, p.vel.x, p.vel.y, room.solid);
  if (hitX) p.vel.x = 0;
  if (hitY) p.vel.y = 0;
  p.walkFrame = moving ? p.walkFrame + 1 : 0;
  if (dx !== 0 && dy !== 0 && grip === Infinity && !hitX && !hitY) alignDiagonal(p, dx * dy, room);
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
