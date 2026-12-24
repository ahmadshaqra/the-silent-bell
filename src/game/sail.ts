import { hash2, lerp, type Vec } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { PALETTE as P } from '../data/palette';
import { VOYAGE as T } from '../data/tuning';
import { silhouette, sprite } from './assets';
import { findRoom, landing } from './maps';
import { suitOf } from './playerArt';
import type { World } from './state';
import type { Thing } from './things';
import { iris, type Transition } from './transitions';
import { HUD_H, ROOM_H, ROOM_W } from './types';
import { drawWorld, enterRoom } from './world';

/** How far down its tile the boat is drawn. */
const SITS = 5;
/** How far down the boat its near side starts, and how much of Fenn is out of sight behind that. */
const RIM = 5;
const FEET = 2;

/** Fenn climbs in, the boat puts out, there is a stretch of open sea, and the same again the other way round. */
export function sail(w: World, boat: Thing): Transition {
  const p = w.player;
  const from = w.room.def.id;
  const board: Vec = { x: p.x, y: p.y };
  const facing = p.facing;
  const west = findRoom(boat.def.text!).gx < w.room.def.gx;
  let mooring = boat;
  let frame = 0;
  // The shore irises out at each end, and the sea is drawn in between.
  const leave = iris(w, () => {});
  const arrive = iris(w, () => {}, 26);
  w.sfx('splash');

  function reach(): void {
    enterRoom(w, findRoom(boat.def.text!));
    mooring = w.room.things.find((t) => t.kind === 'boat' && t.def.text === from)!;
    const { tx, ty } = landing(w.room.def, mooring.def);
    Object.assign(p, { x: tx * 16 + 3, y: ty * 16 + 3, vel: { x: 0, y: 0 }, facing: 'down', walkFrame: 0 });
  }

  /** How far out from its mooring the boat is, and which way out is. */
  function adrift(): Vec {
    const out = landing(w.room.def, mooring.def);
    const far = (frame < T.sea ? Math.max(0, frame - T.aboard) : Math.max(0, T.ashore - frame)) * T.speed;
    return { x: (mooring.tx - out.tx) * far, y: (mooring.ty - out.ty) * far };
  }

  function drawShore(ctx: Ctx): void {
    mooring.on = true;
    const [stepping, ashore] = [frame < T.aboard, frame >= T.ashore];
    drawWorld(ctx, w, ashore);
    const { x, y } = adrift();
    const seat = { x: mooring.x + x, y: mooring.y + y };
    if (stepping) {
      const t = frame / T.aboard;
      const img = sprite(`${suitOf(w.progress)}Dash${facing === 'up' ? 'Up' : facing === 'down' ? 'Down' : 'Right'}`);
      drawSprite(ctx, sprite('boat'), seat.x - 4, seat.y + SITS);
      drawSprite(ctx, img, lerp(board.x, seat.x, t) - 3, lerp(board.y, seat.y, t) - 5 - Math.sin(t * Math.PI) * 8, { flip: facing === 'left' });
    } else drawBoat(ctx, w, seat.x, seat.y, !ashore, west);
  }

  return {
    update() {
      frame++;
      w.time++;
      if (frame === T.sea) w.sfx('sail');
      if (frame === T.land) reach();
      if (frame > T.sea - 26 && frame < T.sea) leave.update();
      if (frame > T.land && frame < T.land + 26) arrive.update();
      // Nobody has to sit through the whole crossing.
      if (frame > T.sea + 20 && frame < T.land - 1 && (w.input.consume('interact') || w.input.consume('sword'))) frame = T.land - 1;
      if (frame < T.done) return false;
      mooring.on = false;
      w.time = 0;
      return true;
    },
    draw(ctx) {
      if (frame >= T.sea && frame < T.land) return drawSea(ctx, w, frame - T.sea, west);
      drawShore(ctx);
    },
  };
}

/** The boat, with Fenn sitting in it: in front of the far side, and out of sight below the near one. */
function drawBoat(ctx: Ctx, w: World, x: number, y: number, crewed: boolean, flip: boolean): void {
  const bob = (w.time >> 4) & 1;
  const fenn = sprite(`${suitOf(w.progress)}Right0`);
  const shown = fenn.h - FEET;
  drawSprite(ctx, sprite('boat'), x - 4, y + SITS + bob, { flip });
  if (crewed) ctx.drawImage(flip ? fenn.flipped : fenn.normal, 0, 0, fenn.w, shown, Math.round(x), Math.round(y) + SITS + RIM - shown + bob, fenn.w, shown);
}

/** Open water, going by underneath. It is drawn heading east, and mirrored for the way back. */
function drawSea(ctx: Ctx, w: World, frame: number, west: boolean): void {
  ctx.save();
  if (west) {
    ctx.translate(ROOM_W, 0);
    ctx.scale(-1, 1);
  }
  ctx.fillStyle = P.c;
  ctx.fillRect(0, -HUD_H, ROOM_W, ROOM_H + HUD_H);
  const drift = frame * 1.6;
  for (let i = 0; i < 70; i++) {
    const speed = 0.7 + hash2(i, 4) * 0.6;
    const x = (((hash2(i, 1) * 300 - drift * speed) % 300) + 300) % 300 - 20;
    const y = Math.round(hash2(i, 2) * ROOM_H + Math.sin(frame / 26 + i) * 2);
    if (i % 5 === 0) ctx.drawImage(silhouette(i % 10 ? 'ripple0' : 'ripple1', P.d), Math.round(x), y);
    else {
      ctx.fillStyle = i % 3 ? P.b : P.d;
      ctx.fillRect(Math.round(x), y, 4 + (i % 4) * 2, 1);
    }
  }
  const [x, y] = [lerp(70, 150, frame / (T.land - T.sea)), 96 + Math.sin(frame / 22) * 3];
  // A wake, spreading as it falls behind.
  for (let i = 1; i < 16; i++) {
    ctx.fillStyle = i < 8 ? P.e : P.d;
    for (const side of [-1, 1]) ctx.fillRect(Math.round(x - 4 - i * 5), Math.round(y + 11 + side * i * 0.9), 4, 1);
  }
  drawBoat(ctx, w, x, y, true, false);
  // Gulls, keeping an eye on things.
  for (const [gx, gy, late] of [[210, 40, 0], [232, 52, 9], [30, 150, 4]] as const) {
    const flap = ((frame + late) >> 3) & 1;
    drawSprite(ctx, sprite(`gull${flap}`), gx - frame * 0.35, gy + Math.sin((frame + late * 7) / 30) * 5);
  }
  ctx.restore();
}
