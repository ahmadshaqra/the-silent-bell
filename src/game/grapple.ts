import { centerX, centerY, overlaps, TILE } from '../engine/collision';
import { normalize } from '../engine/math';
import type { Ctx } from '../engine/renderer';
import { drawSprite } from '../engine/sprites';
import { PALETTE as P } from '../data/palette';
import { GRAPPLE as T } from '../data/tuning';
import { sprite } from './assets';
import { affectThing } from './effects';
import { hitEnemy } from './enemies';
import { burst } from './particles';
import type { Hook, World } from './state';
import { DIRS } from './types';

const SIZE = 6;

/** Fires straight ahead. The player stands still until the hook is back. */
export function fireHook(w: World): boolean {
  if (w.hook) return false;
  const p = w.player;
  w.hook = {
    x: centerX(p) - SIZE / 2, y: centerY(p) - SIZE / 2, w: SIZE, h: SIZE,
    state: 'out', dir: DIRS[p.facing], travelled: 0, landing: { x: 0, y: 0 }, caught: [],
  };
  w.sfx('hook');
  return true;
}

export function updateHook(w: World): void {
  const h = w.hook;
  if (!h) return;
  if (h.state === 'out') flyOut(w, h);
  else if (h.state === 'back') reelIn(w, h);
  else pullPlayer(w, h);
}

function flyOut(w: World, h: Hook): void {
  h.x += h.dir.x * T.speed;
  h.y += h.dir.y * T.speed;
  h.travelled += T.speed;
  h.caught.push(...w.pickups.filter((p) => !h.caught.includes(p) && overlaps(h, p)));

  const [tx, ty] = [Math.floor(centerX(h) / TILE), Math.floor(centerY(h) / TILE)];
  const thing = w.room.thingAt(tx, ty);
  if (thing?.kind === 'post' && !w.room.solid(tx - h.dir.x, ty - h.dir.y)) {
    const { w: pw, h: ph } = w.player;
    h.landing = { x: (tx - h.dir.x) * TILE + (TILE - pw) / 2, y: (ty - h.dir.y) * TILE + (TILE - ph) / 2 };
    h.state = 'pull';
    burst(w, 'spark', centerX(h), centerY(h));
    w.sfx('bite');
    return;
  }
  if (thing && affectThing(w, thing, 'hook')) h.state = 'back';
  for (const e of w.enemies) {
    if (overlaps(h, e) && hitEnemy(w, e, { weapon: 'hook', damage: 0, from: w.player })) h.state = 'back';
  }
  if (h.state === 'out' && w.room.shotSolid(tx, ty)) {
    burst(w, 'spark', centerX(h), centerY(h));
    w.sfx('clink');
    h.state = 'back';
  }
  if (h.travelled >= T.range || h.caught.length > 0) h.state = 'back';
}

function reelIn(w: World, h: Hook): void {
  const p = w.player;
  const [dx, dy] = [centerX(p) - centerX(h), centerY(p) - centerY(h)];
  const dir = normalize(dx, dy);
  const step = Math.min(T.returnSpeed, Math.hypot(dx, dy));
  h.x += dir.x * step;
  h.y += dir.y * step;
  for (const c of h.caught) {
    c.x = centerX(h) - c.w / 2;
    c.y = centerY(h) - c.h / 2;
  }
  if (overlaps(h, p)) letGo(w);
}

/** Carries the player over whatever is in between, straight to the tile beside the post. */
function pullPlayer(w: World, h: Hook): void {
  const p = w.player;
  const [dx, dy] = [h.landing.x - p.x, h.landing.y - p.y];
  const dist = Math.hypot(dx, dy);
  if (dist <= T.pullSpeed) {
    Object.assign(p, h.landing);
    return letGo(w);
  }
  p.x += (dx / dist) * T.pullSpeed;
  p.y += (dy / dist) * T.pullSpeed;
}

export function letGo(w: World): void {
  w.hook = null;
  if (w.player.state === 'hook') w.player.state = 'walk';
}

export function drawHook(ctx: Ctx, w: World): void {
  const { hook, player } = w;
  if (!hook) return;
  const [x0, y0, x1, y1] = [centerX(player), centerY(player) - 2, centerX(hook), centerY(hook)];
  const links = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 4);
  for (let i = 1; i < links; i++) {
    ctx.fillStyle = i & 1 ? P[4] : P[2];
    ctx.fillRect(Math.round(x0 + ((x1 - x0) * i) / links) - 1, Math.round(y0 + ((y1 - y0) * i) / links) - 1, 2, 2);
  }
  const side = hook.dir.x !== 0;
  const img = sprite(side ? 'hookSide' : hook.dir.y < 0 ? 'hookUp' : 'hookDown');
  drawSprite(ctx, img, x1 - img.w / 2, y1 - img.h / 2, { flip: hook.dir.x < 0 });
}
