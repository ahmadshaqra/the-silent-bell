import { centerX, centerY, eject, TILE } from '../engine/collision';
import { clamp, lerp, type Vec } from '../engine/math';
import { createCanvas, drawIris, type Ctx } from '../engine/renderer';
import { PALETTE as P } from '../data/palette';
import { TRANSITION as T } from '../data/tuning';
import { doorstep, findRoom, neighbour } from './maps';
import type { World } from './state';
import { DIRS, HUD_H, ROOM_H, ROOM_W, type Dir } from './types';
import { drawWorld, enterRoom } from './world';

/** A change of room in progress. `update` returns true when it is over. */
export interface Transition {
  update(): boolean;
  draw(ctx: Ctx): void;
}

/** The screen edge the player is walking into, if there is a room beyond it. */
export function exitDirection(w: World): Dir | null {
  const p = w.player;
  if (p.state !== 'walk' && p.state !== 'dash') return null;
  // Nobody leaps off the edge of the screen: there may be no ground on the far side.
  if (p.state === 'dash' && p.aloft > 0) return null;
  const dx = w.input.axis('left', 'right');
  const dy = w.input.axis('up', 'down');
  let dir: Dir | null = null;
  if (dx < 0 && p.x <= 0) dir = 'left';
  else if (dx > 0 && p.x + p.w >= ROOM_W) dir = 'right';
  else if (dy < 0 && p.y <= 0) dir = 'up';
  else if (dy > 0 && p.y + p.h >= ROOM_H) dir = 'down';
  return dir && neighbour(w.room.def, dir) ? dir : null;
}

/** The room at the other end of the doorway the player is standing in, if any. */
export function portalUnder(w: World): string | undefined {
  const p = w.player;
  const thing = w.room.thingAt(Math.floor(centerX(p) / TILE), Math.floor(centerY(p) / TILE));
  return p.state === 'walk' && thing?.kind === 'portal' ? thing.def.text : undefined;
}

/** Slides the camera to the room next door. */
export function slideTo(w: World, dir: Dir): Transition {
  const next = neighbour(w.room.def, dir);
  if (!next) throw new Error(`No room ${dir} of "${w.room.def.id}"`);
  const p = w.player;
  p.state = 'walk';
  const view = { x: DIRS[dir].x * ROOM_W, y: DIRS[dir].y * ROOM_H };

  // The old room is only needed as a picture from here on.
  const old = createCanvas(ROOM_W, ROOM_H);
  drawWorld(old.ctx, w, false);
  const start: Vec = { x: p.x - view.x, y: p.y - view.y };
  // What a dash left in the air stays behind, on the old screen.
  const trail = p.trail.map(({ x, y }) => ({ x: x - view.x, y: y - view.y }));
  enterRoom(w, next);
  p.trail = trail;
  p.x = clamp(start.x, T.inset, ROOM_W - p.w - T.inset);
  p.y = clamp(start.y, T.inset, ROOM_H - p.h - T.inset);
  eject(p, w.room.solid);
  const end: Vec = { x: p.x, y: p.y };

  const frames = view.x !== 0 ? T.slideX : T.slideY;
  let frame = 0;
  const place = () => {
    const t = frame / frames;
    p.x = lerp(start.x, end.x, t);
    p.y = lerp(start.y, end.y, t);
  };
  place();
  return {
    update() {
      frame++;
      p.walkFrame++;
      p.trail.shift();
      place();
      return frame >= frames;
    },
    draw(ctx) {
      const t = frame / frames;
      const ox = Math.round(view.x * (1 - t));
      const oy = Math.round(view.y * (1 - t));
      ctx.drawImage(old.canvas, ox - view.x, oy - view.y);
      ctx.save();
      ctx.translate(ox, oy);
      drawWorld(ctx, w);
      ctx.restore();
    },
  };
}

/** Closes an iris on the player, goes through a door or stairway, and opens again beside its other end. */
export function takePortal(w: World, to: string): Transition {
  const from = w.room.def.id;
  w.sfx('stairs');
  return iris(w, () => {
    const next = findRoom(to);
    enterRoom(w, next);
    const portal = next.things.find((t) => t.kind === 'portal' && t.text === from);
    if (!portal) throw new Error(`Room "${to}" has no portal back to "${from}"`);
    const { tx, ty, facing } = doorstep(next, portal);
    Object.assign(w.player, { x: tx * 16 + 3, y: ty * 16 + 3, facing, vel: { x: 0, y: 0 } });
  });
}

/** Opens an iris on the player, for starting play from another scene. */
export const irisIn = (w: World) => iris(w, () => {}, T.iris);

/** Iris out, run `midway` in the dark, iris in. Starting at `T.iris` skips straight to iris in. */
export function iris(w: World, midway: () => void, frame = 0): Transition {
  const full = Math.hypot(ROOM_W, ROOM_H);
  return {
    update() {
      frame++;
      if (frame === T.iris) midway();
      return frame >= T.iris * 2;
    },
    draw(ctx) {
      drawWorld(ctx, w);
      const p = w.player;
      const open = Math.abs(frame - T.iris) / T.iris;
      ctx.save();
      ctx.translate(0, -HUD_H);
      drawIris(ctx, Math.round(p.x + p.w / 2), Math.round(p.y + HUD_H), full * open * open, P[0]);
      ctx.restore();
    },
  };
}
