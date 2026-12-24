import { centerX, centerY } from '../../engine/collision';
import { clamp } from '../../engine/math';
import { BOSS as T, FEEL } from '../../data/tuning';
import { burst } from '../particles';
import { dropLoot, dropNote } from '../pickups';
import { beatenFlag } from '../save';
import type { Enemy, World } from '../state';
import { isBoss, isStoryBoss, ROOM_H, ROOM_W } from '../types';
import { setState } from './common';

/** Behaviour every boss shares: waking up, taking damage in phases, and dying loudly. */

/** True once the player has stepped well clear of the doorway. */
export function playerInside({ player: p }: World): boolean {
  const m = T.wakeMargin;
  return p.x > m && p.y > m && p.x + p.w < ROOM_W - m && p.y + p.h < ROOM_H - m;
}

/** Shuts the doors and roars. */
export function wake(w: World, e: Enemy): void {
  setShutters(w, false);
  shriek(w, e);
}

export function shriek(w: World, e: Enemy): void {
  setState(e, 'shriek', T.shriek);
  w.sfx('roar');
}

/** Takes health off a boss. `phases` lists the health at which each new phase starts. */
export function hurtBoss(w: World, e: Enemy, damage: number, phases: readonly number[]): void {
  e.hp -= damage / e.tough;
  e.flash = FEEL.flashFrames;
  w.freeze = FEEL.hitFreeze;
  w.sfx('hit');
  burst(w, 'spark', centerX(e), centerY(e));
  if (e.hp <= 0) {
    // Kept alive on 1 health until the death animation finishes.
    e.hp = 1;
    w.shots = [];
    w.freeze = FEEL.bossFreeze;
    w.sfx('kill');
    setState(e, 'dying', T.dying);
  } else if (e.phase < phases.length && e.hp <= phases[e.phase]) {
    e.phase++;
    shriek(w, e);
  }
}

/** Runs the death animation, then opens the doors and leaves its piece of the bell behind. */
export function die(w: World, e: Enemy): void {
  if (e.timer % 9 === 0) {
    burst(w, 'puff', centerX(e) + (Math.random() - 0.5) * 40, centerY(e) + (Math.random() - 0.5) * 28);
    e.flash = 4;
    w.shake = 4;
    w.sfx('hit');
  }
  if (e.timer > 0 || !isBoss(e.kind)) return;
  for (const name of ['puff', 'spark', 'leaf'] as const) burst(w, name, centerX(e), centerY(e));
  e.hp = 0;
  // Only the real thing has anything to give up.
  const memory = w.room.def.rules.has('echo');
  if (!memory) w.progress.flags.add(beatenFlag(e.kind));
  w.shake = FEEL.shakeHeavy;
  w.sfx('bossDie');
  setShutters(w, true);
  if (memory || !isStoryBoss(e.kind)) for (let i = -2; i <= 2; i++) dropLoot(w, 'boss', centerX(e) + i * 12, centerY(e) + 8);
  else dropNote(w);
}

/** Sets off for wherever the player is standing now, so moving away is the answer. */
export function leapAt(w: World, e: Enemy, frames: number): void {
  const land = (at: number, size: number, limit: number) => clamp(at - size / 2, T.leapMargin, limit - T.leapMargin - size);
  e.dir = { x: (land(centerX(w.player), e.w, ROOM_W) - e.x) / frames, y: (land(centerY(w.player), e.h, ROOM_H) - e.y) / frames };
  w.sfx('swoop');
  setState(e, 'rush', frames);
}

/** Carries a leap on by one frame. Returns true as it lands. */
export function soar(e: Enemy, frames: number, height: number): boolean {
  e.x += e.dir.x;
  e.y += e.dir.y;
  e.z = e.timer > 0 ? Math.sin((1 - e.timer / frames) * Math.PI) * height : 0;
  return e.timer <= 0;
}

function setShutters(w: World, open: boolean): void {
  for (const t of w.room.things) if (t.kind === 'shutter') t.on = open;
  w.sfx('gate');
}
