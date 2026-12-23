import { centerX, centerY } from '../engine/collision';
import { clamp, lerp, type Vec } from '../engine/math';
import { createCanvas, drawIris, drawRing, type Ctx } from '../engine/renderer';
import { PALETTE as P } from '../data/palette';
import { PLAYER, TRAVEL as T } from '../data/tuning';
import { ghost, silhouette } from './assets';
import { burst, updateParticles } from './particles';
import { suitOf } from './playerArt';
import type { Ringstone } from './ringstones';
import type { World } from './state';
import type { Transition } from './transitions';
import { ROOM_H, ROOM_W } from './types';
import { drawWorld, enterRoom } from './world';

/** The bell rocking overhead. */
const ROCK = ['handbell', 'handbellRight', 'handbell', 'handbellLeft'];
/** Each mote of light and the three behind it. */
const TAIL = [P[5], P.e, P.d, P.c];

/** Rings the handbell. The sound opens out over the far end, carries Fenn across as light, and sets them down on the stone. */
export function ringFor(w: World, { room, tx, ty }: Ringstone): Transition {
  const p = w.player;
  const from: Vec = { x: centerX(p), y: centerY(p) };
  const to: Vec = { x: tx * 16 + 8, y: ty * 16 + 8 };
  const here = createCanvas(ROOM_W, ROOM_H);
  let frame = 0;
  Object.assign(p, { state: 'hold', holding: ROCK[0], facing: 'down', vel: { x: 0, y: 0 }, charge: 0 });

  function cross(): void {
    drawWorld(here.ctx, w, false);
    enterRoom(w, room);
    Object.assign(p, { x: to.x - PLAYER.boxW / 2, y: to.y - PLAYER.boxH / 2, holding: ROCK[0] });
    w.sfx('carry');
  }

  return {
    update() {
      frame++;
      w.time++;
      updateParticles(w);
      if (T.strikes.some((at) => at === frame)) w.sfx('handbell');
      if (frame < T.glow) p.holding = ROCK[Math.floor(frame / T.rock) % ROCK.length];
      if (frame === T.fly) cross();
      if (frame === T.land) {
        w.sfx('echo');
        burst(w, 'spark', to.x, to.y);
      }
      if (frame < T.done) return false;
      p.state = 'walk';
      // Whatever lives here gets the usual moment to notice.
      w.time = 0;
      return true;
    },
    draw(ctx) {
      const whole = frame < T.glow || frame >= T.whole;
      drawWorld(ctx, w, whole);
      const flight = clamp((frame - T.fly) / (T.land - T.fly), 0, 1);
      if (frame < T.fly) {
        for (const at of T.strikes) drawEcho(ctx, from, (frame - at) * T.ringSpeed);
      } else if (frame < T.land) {
        const open = Math.hypot(ROOM_W, ROOM_H) * flight * flight;
        drawIris(ctx, Math.round(from.x), Math.round(from.y), open, here.canvas);
        drawRing(ctx, from.x, from.y, open, P[5]);
        drawRing(ctx, from.x, from.y, open + 2, P.e);
      } else drawEcho(ctx, to, (frame - T.land) * T.ringSpeed);
      if (whole) return;
      // Fading out before the flight, and back in after it.
      const faded = frame < T.fly ? (frame - T.glow) / (T.fly - T.glow) : 1 - (frame - T.land) / (T.whole - T.land);
      if (frame < T.fly || frame >= T.land) drawLight(ctx, w, faded);
      if (faded > 0.3) for (let i = 0; i < T.motes; i++) drawMote(ctx, i, from, to, flight);
    },
  };
}

/** A ring of sound, thinner the further it gets. */
function drawEcho(ctx: Ctx, at: Vec, radius: number): void {
  if (radius <= 0 || radius > T.ringReach) return;
  drawRing(ctx, at.x, at.y, radius, radius < T.ringReach / 2 ? P[5] : P.e);
}

/** Fenn as nothing but light. `faded` runs from 0, solid, to 1, almost gone. */
function drawLight(ctx: Ctx, { player: p, progress }: World, faded: number): void {
  const paint = (name: string, bottom: number) => {
    const img = faded < 0.4 ? silhouette(name, P.e) : ghost(name, P.e, false, faded > 0.7);
    ctx.drawImage(img, Math.round(centerX(p) - img.width / 2), Math.round(bottom - img.height));
  };
  paint(`${suitOf(progress)}Hold`, p.y + p.h + 1);
  paint(p.holding, p.y + p.h - 17);
}

/** One mote on its way across. They leave from all over Fenn, and arrive in the same arrangement. */
function drawMote(ctx: Ctx, i: number, from: Vec, to: Vec, flight: number): void {
  const spot = { x: ((i * 5) % 11) - 5, y: 5 - ((i * 7) % 18) };
  const sway = (((i * 37) % 9) - 4) * 6;
  const lift = 14 + (i % 4) * 9;
  const late = (i / T.motes) * T.spread;
  for (let back = TAIL.length - 1; back >= 0; back--) {
    const t = clamp((flight - late) / (1 - T.spread) - back * 0.03, 0, 1);
    const ease = t * t * (3 - 2 * t);
    const arc = Math.sin(t * Math.PI);
    const size = back === 0 ? 2 + (i & 1) : back === 1 ? 2 : 1;
    ctx.fillStyle = TAIL[back];
    ctx.fillRect(Math.round(lerp(from.x, to.x, ease) + spot.x + arc * sway), Math.round(lerp(from.y, to.y, ease) + spot.y - arc * lift), size, size);
  }
}
