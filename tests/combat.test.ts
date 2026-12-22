import { describe, expect, it } from 'vitest';
import { heal, knockback, takeHit, tickInvuln, type Vitals } from '../src/game/combat';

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
