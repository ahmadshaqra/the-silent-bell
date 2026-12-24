import { centerX, centerY } from '../../engine/collision';
import type { Ctx } from '../../engine/renderer';
import { drawSprite } from '../../engine/sprites';
import { ENEMY_STATS, GLIMMER as T } from '../../data/tuning';
import { sprite } from '../assets';
import { burst } from '../particles';
import { fireRing, fireShot } from '../shots';
import type { Enemy, World } from '../state';
import { ROOM_H, ROOM_W } from '../types';
import { die, hurtBoss, playerInside, wake } from './boss';
import { blockBlow, createEnemy, setState, toPlayer, type EnemyType, type Hit } from './common';

/** Whatever is on show, real or not, moves and strikes together. */
const isShown = (e: Enemy) => e.state === 'hover' || e.state === 'windup';
/** Still taking shape, and harmless in case it does so on top of somebody. */
const isForming = (e: Enemy) => e.state === 'hover' && e.timer > T.shown[e.phase] - T.form;

/** Light with a mind of its own. It hides among its reflections, but only the real one casts a shadow. */
export const glimmer: EnemyType = {
  update,
  free: true,
  react,
  touch: (e) => (isShown(e) && !isForming(e) ? ENEMY_STATS.glimmer.touch : 0),
  shadow: (e) => e.state !== 'vanish',
  draw,
};

/** A reflection. It copies everything, and breaks into splinters if it is struck. */
export const image: EnemyType = {
  update() {},
  free: true,
  react(w, e) {
    e.hp = 0;
    shatter(w, e);
    return true;
  },
  touch: (e) => (isShown(e) && !isForming(e) ? ENEMY_STATS.image.touch : 0),
  shadow: () => false,
  draw,
};

function shatter(w: World, e: Enemy): void {
  burst(w, 'glass', centerX(e), centerY(e));
  fireRing(w, e, T.spite, { speed: T.shardSpeed, damage: T.shardDamage, art: 'shard' });
  w.sfx('shatter');
}

const images = (w: World) => w.enemies.filter((e) => e.kind === 'image');

function update(w: World, e: Enemy): void {
  switch (e.state) {
    case 'rest':
      if (playerInside(w)) wake(w, e);
      return;
    case 'shriek':
      w.shake = Math.max(w.shake, 3);
      if (e.timer <= 0) hide(w, e);
      return;
    case 'vanish':
      if (e.timer <= 0) appear(w, e);
      return;
    case 'hover':
    case 'windup':
      return show(w, e);
    case 'dazed':
      if (e.timer > 0) return;
      shatter(w, e); // a parting shot
      return hide(w, e);
    case 'dying':
      return die(w, e);
  }
}

function hide(w: World, e: Enemy): void {
  for (const i of images(w)) i.hp = 0;
  burst(w, 'glass', centerX(e), centerY(e));
  w.sfx('vanish');
  setState(e, 'vanish', T.vanish);
}

/** Takes one place in the ring at random and fills the rest with images. */
function appear(w: World, e: Enemy): void {
  const count = T.images[e.phase] + 1;
  const start = Math.random() * Math.PI * 2;
  const all = [e, ...Array.from({ length: count - 1 }, () => createEnemy('image', 0, 0, w.room.def))];
  all.forEach((one, i) => {
    one.phase = e.phase;
    one.angle = start + (i / count) * Math.PI * 2;
    place(one);
    burst(w, 'glass', centerX(one), centerY(one));
    setState(one, 'hover', T.shown[e.phase]);
  });
  w.enemies.push(...all.slice(1));
  w.sfx('chime');
}

function place(e: Enemy): void {
  e.x = ROOM_W / 2 + Math.cos(e.angle) * T.ring.x - e.w / 2;
  e.y = ROOM_H / 2 + Math.sin(e.angle) * T.ring.y - e.h / 2;
}

function show(w: World, e: Enemy): void {
  const all = [e, ...images(w)];
  for (const one of all) {
    one.angle += T.drift[e.phase];
    place(one);
    one.state = e.state;
  }
  if (e.timer > 0) return;
  if (e.state === 'hover') {
    w.sfx('windup');
    return setState(e, 'windup', T.windup);
  }
  for (const one of all) strike(w, one, one === e);
  w.sfx('shoot');
  hide(w, e);
}

/** The real one throws three. A reflection only has the one in it. */
function strike(w: World, e: Enemy, real: boolean): void {
  const { dir } = toPlayer(w, e);
  const aim = Math.atan2(dir.y, dir.x);
  for (const i of real ? [-1, 0, 1] : [0]) {
    const angle = aim + i * T.fanGap;
    fireShot(w, centerX(e), centerY(e), { x: Math.cos(angle), y: Math.sin(angle) }, { speed: T.shardSpeed, damage: T.shardDamage, art: 'shard' });
  }
}

/** Finding it is the hard part: the first touch breaks the spell. */
function react(w: World, e: Enemy, { damage }: Hit): boolean {
  if (e.state === 'vanish') return false;
  if (e.state === 'dying') return true;
  if (isShown(e)) {
    for (const i of images(w)) {
      i.hp = 0;
      burst(w, 'glass', centerX(i), centerY(i));
    }
    w.sfx('shatter');
    setState(e, 'dazed', T.exposed[e.phase]);
  }
  if (e.state !== 'dazed') blockBlow(w, e);
  else if (damage > 0) hurtBoss(w, e, damage, T.phases);
  return true;
}

function draw(ctx: Ctx, e: Enemy, time: number): void {
  if (e.state === 'vanish' || (isForming(e) && (time >> 1) & 1)) return;
  const down = e.state === 'dazed' || e.state === 'dying';
  const shiver = e.state === 'windup' || e.state === 'shriek' ? ((time >> 1) & 1) * 2 - 1 : 0;
  const img = sprite(down ? 'glimmerDown' : e.state === 'windup' || e.state === 'shriek' ? 'glimmerCast' : `glimmer${(time >> 4) & 1}`);
  const lift = down || e.state === 'rest' ? 0 : 6 + Math.round(Math.sin(time / 13) * 2);
  drawSprite(ctx, img, centerX(e) - img.w / 2 + shiver, e.y + e.h - img.h + 1 - lift, { flash: e.flash > 0 });
}
