import { centerX, centerY, type Rect } from '../engine/collision';
import { clamp, normalize, type Vec } from '../engine/math';

/** Health and mercy frames, in half-hearts and frames. */
export interface Vitals {
  hp: number;
  maxHp: number;
  invuln: number;
}

/** Applies damage unless the target is still invincible from the last hit. */
export function takeHit(v: Vitals, damage: number, invulnFrames: number): 'ignored' | 'hurt' | 'killed' {
  if (v.invuln > 0 || v.hp <= 0) return 'ignored';
  v.hp = Math.max(0, v.hp - damage);
  v.invuln = invulnFrames;
  return v.hp === 0 ? 'killed' : 'hurt';
}

/**
 * Armour turns aside a tenth of the harm for each point of guard. Health only comes in halves, so what it
 * soaks up is saved, in tenths, until there is enough to stop a whole one.
 */
export function soak(damage: number, guard: number, soaked: number): { damage: number; soaked: number } {
  const total = soaked + damage * guard;
  const stopped = Math.min(damage, Math.floor(total / 10));
  return { damage: damage - stopped, soaked: total - stopped * 10 };
}

export function heal(v: Vitals, amount: number): void {
  v.hp = clamp(v.hp + amount, 0, v.maxHp);
}

export function tickInvuln(v: Vitals): void {
  if (v.invuln > 0) v.invuln--;
}

/** Velocity that pushes `target` directly away from `source`. */
export function knockback(source: Rect, target: Rect, speed: number): Vec {
  const away = normalize(centerX(target) - centerX(source), centerY(target) - centerY(source));
  // Perfectly stacked boxes have no "away", so pick one rather than not moving at all.
  if (away.x === 0 && away.y === 0) away.y = 1;
  return { x: away.x * speed, y: away.y * speed };
}
