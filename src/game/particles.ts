import type { Ctx } from '../engine/renderer';
import { pick } from '../engine/math';
import { PALETTE as P } from '../data/palette';
import type { World } from './state';

const MAX_PARTICLES = 160;

const BURSTS = {
  spark: { count: 7, speed: 2.2, lift: 0, gravity: 0, life: 12, size: 2, colours: [P[5], P.o, P.n] },
  puff: { count: 10, speed: 1.2, lift: 0.4, gravity: 0, life: 22, size: 3, colours: [P[5], P[4], P[3]] },
  dust: { count: 5, speed: 0.9, lift: 0.3, gravity: 0, life: 14, size: 2, colours: [P[5], P[4]] },
  hurt: { count: 8, speed: 1.8, lift: 0.5, gravity: 0.08, life: 20, size: 2, colours: [P.l, P.m] },
  leaf: { count: 9, speed: 1.7, lift: 0.9, gravity: 0.07, life: 26, size: 2, colours: [P[7], P[8], P[9], P.a] },
  shard: { count: 9, speed: 1.9, lift: 0.8, gravity: 0.1, life: 22, size: 3, colours: [P.g, P.h, P.i, P.m] },
  ember: { count: 9, speed: 1.4, lift: 0.8, gravity: -0.03, life: 24, size: 2, colours: [P.m, P.n, P.o, P.l] },
  steam: { count: 12, speed: 0.9, lift: 0.9, gravity: -0.03, life: 32, size: 3, colours: [P[5], P.e, P.d] },
  glass: { count: 10, speed: 1.6, lift: 0.2, gravity: 0.1, life: 26, size: 2, colours: [P[5], P.e, P.r] },
  petal: { count: 12, speed: 1.6, lift: 0.8, gravity: 0.04, life: 34, size: 3, colours: [P.r, P.m, P[5]] },
  rubble: { count: 12, speed: 2.4, lift: 1.2, gravity: 0.12, life: 28, size: 3, colours: [P[1], P[2], P[3], P[4]] },
} as const;

export type BurstName = keyof typeof BURSTS;

export function burst(w: World, name: BurstName, x: number, y: number): void {
  const b = BURSTS[name];
  for (let i = 0; i < b.count && w.particles.length < MAX_PARTICLES; i++) {
    const angle = ((i + Math.random()) / b.count) * Math.PI * 2;
    const speed = b.speed * (0.4 + Math.random() * 0.6);
    w.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - b.lift,
      gravity: b.gravity,
      life: b.life * (0.6 + Math.random() * 0.4),
      size: b.size,
      colour: pick(b.colours),
    });
  }
}

export function updateParticles(w: World): void {
  for (const p of w.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.93;
    p.vy = p.vy * 0.93 + p.gravity;
    p.life--;
  }
  w.particles = w.particles.filter((p) => p.life > 0);
}

export function drawParticles(ctx: Ctx, w: World): void {
  for (const p of w.particles) {
    // Shrinking in the last few frames reads as fading without needing transparency.
    const size = p.life < 6 ? Math.max(1, p.size - 1) : p.size;
    ctx.fillStyle = p.colour;
    ctx.fillRect(Math.round(p.x - size / 2), Math.round(p.y - size / 2), size, size);
  }
}
