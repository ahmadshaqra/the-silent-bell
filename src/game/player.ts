import { cornerNudge, eject, moveBox } from '../engine/collision';
import type { Input } from '../engine/input';
import { clamp, normalize, type Vec } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { PLAYER as T } from '../data/tuning';
import { sprite } from './assets';
import type { Room } from './room';
import { DIRS, type Action, type Dir, type Player } from './types';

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
  };
}

export function updatePlayer(p: Player, room: Room, input: Input<Action>): void {
  eject(p, room.solid);
  p.timer++;
  walk(p, room, input, T.speed);
}

function walk(p: Player, room: Room, input: Input<Action>, speed: number): void {
  const dx = input.axis('left', 'right');
  const dy = input.axis('up', 'down');
  if (dx === 0 && dy === 0) {
    p.walkFrame = 0;
    return;
  }
  face(p, dx, dy);
  if (dx !== 0 && dy !== 0) alignDiagonal(p, dx * dy, room);
  const step = normalize(dx, dy);
  const { hitX, hitY } = moveBox(p, step.x * speed, step.y * speed, room.solid);
  if (dy === 0 && hitX) slide(p, 'x', dx, room);
  if (dx === 0 && hitY) slide(p, 'y', dy, room);
  p.walkFrame++;
}

/** Keeps the current facing while strafing diagonally, so walking past things feels steady. */
function face(p: Player, dx: number, dy: number): void {
  const now: Vec = DIRS[p.facing];
  if ((now.x !== 0 && now.x === dx) || (now.y !== 0 && now.y === dy)) return;
  p.facing = dx !== 0 ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
}

/** Matches the sub-pixel part of x and y so diagonal steps land together instead of stair-stepping. */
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
  const step = p.walkFrame === 0 ? 0 : WALK_CYCLE[Math.floor(p.walkFrame / T.stepFrames) % 4];
  const bob = step === 0 ? 0 : 1;
  const img = sprite(FACING_ART[p.facing] + step);
  drawSprite(ctx, img, p.x + p.w / 2 - img.w / 2, p.y + p.h - img.h + 1 - bob, { flip: p.facing === 'left' });
}
