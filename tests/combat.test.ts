import { describe, expect, it } from 'vitest';
import { heal, knockback, soak, takeHit, tickInvuln, type Vitals } from '../src/game/combat';

const vitals = (hp = 6): Vitals => ({ hp, maxHp: 6, invuln: 0 });

describe('takeHit', () => {
  it('removes half-hearts and starts invincibility', () => {
    const v = vitals();
    expect(takeHit(v, 1, 60)).toBe('hurt');
    expect(v).toEqual({ hp: 5, maxHp: 6, invuln: 60 });
  });

  it('ignores hits until invincibility runs out', () => {
    const v = vitals();
    takeHit(v, 1, 3);
    expect(takeHit(v, 1, 3)).toBe('ignored');
    for (let i = 0; i < 3; i++) tickInvuln(v);
    expect(takeHit(v, 1, 3)).toBe('hurt');
    expect(v.hp).toBe(4);
  });

  it('kills at zero, never goes negative, and only kills once', () => {
    const v = vitals(1);
    expect(takeHit(v, 5, 0)).toBe('killed');
    expect(v.hp).toBe(0);
    expect(takeHit(v, 5, 0)).toBe('ignored');
  });
});

describe('soak', () => {
  /** What a run of equal blows adds up to. */
  const total = (damage: number, guard: number, blows: number) => {
    let [soaked, taken] = [0, 0];
    for (let i = 0; i < blows; i++) {
      const blow = soak(damage, guard, soaked);
      soaked = blow.soaked;
      taken += blow.damage;
    }
    return taken;
  };

  it('turns aside a tenth of the harm for each point of guard', () => {
    expect(total(1, 0, 20)).toBe(20);
    expect(total(1, 1, 20)).toBe(18);
    expect(total(1, 3, 20)).toBe(14);
    expect(total(2, 5, 20)).toBe(20);
  });

  it('saves up until there is a whole half-heart to stop', () => {
    expect(soak(1, 5, 0)).toEqual({ damage: 1, soaked: 5 });
    expect(soak(1, 5, 5)).toEqual({ damage: 0, soaked: 0 });
    expect(soak(2, 3, 8)).toEqual({ damage: 1, soaked: 4 });
  });

  it('never gives health back', () => expect(soak(0, 5, 20)).toEqual({ damage: 0, soaked: 20 }));
});

describe('heal', () => {
  it('stops at full health', () => {
    const v = vitals(5);
    heal(v, 2);
    expect(v.hp).toBe(6);
  });
});

describe('knockback', () => {
  const at = (x: number, y: number) => ({ x, y, w: 10, h: 10 });

  it('pushes away from the source at the given speed', () => {
    expect(knockback(at(0, 0), at(20, 0), 3)).toEqual({ x: 3, y: 0 });
    const diagonal = knockback(at(0, 0), at(-10, -10), 3);
    expect(Math.hypot(diagonal.x, diagonal.y)).toBeCloseTo(3);
    expect(diagonal.x).toBeLessThan(0);
  });

  it('still pushes when both boxes share a centre', () => {
    const v = knockback(at(5, 5), at(5, 5), 3);
    expect(Math.hypot(v.x, v.y)).toBe(3);
  });
});
