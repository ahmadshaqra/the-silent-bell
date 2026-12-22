/**
 * Every speed, damage value and timing in the game.
 * Distances are pixels, durations are frames (60 per second), speeds are pixels per frame,
 * and health and damage are half-hearts.
 */

export const PLAYER = {
  boxW: 10,
  boxH: 10,
  speed: 1.45,
  /** How far off a gap you can be and still slide into it. */
  cornerReach: 7,
  cornerSpeed: 1,
  health: 6,
  invulnFrames: 60,
  knockSpeed: 3,
  hurtFrames: 9,
  stepFrames: 7,
  throwFrames: 9,
  /** Frames of leaning on a block before it moves. */
  pushDelay: 14,
  interactReach: 9,
  /** Presses this recent still count, so an early tap is never lost. */
  inputBuffer: 8,
} as const;

export const SWORD = {
  damage: 1,
  /** Swing phases: a short wind-up, the frames that can hit, then recovery. */
  windup: 2,
  active: 7,
  recover: 4,
  /** Blade sweep relative to the facing direction, in radians. */
  arcFrom: -1.75,
  arcTo: 0.8,
  reach: 21,
  moveFactor: 0.4,
  knockSpeed: 3.6,
  knockFrames: 9,
} as const;

export const FEEL = {
  hitFreeze: 3,
  killFreeze: 5,
  hurtFreeze: 7,
  shakeLight: 5,
  shakeHeavy: 14,
  shakeSize: 2,
  /** Enemies hold still this long after the player enters a room. */
  roomGrace: 35,
} as const;

/** Body size, health and touch damage for each enemy. */
export const ENEMY_STATS = {
  wanderer: { w: 12, h: 11, hp: 2, touch: 1 },
  charger: { w: 13, h: 11, hp: 3, touch: 2 },
  shooter: { w: 11, h: 11, hp: 2, touch: 1 },
} as const;

export const WANDERER = { speed: 0.55, walkFrames: [30, 80], restFrames: [15, 45] } as const;

export const CHARGER = {
  speed: 0.45,
  walkFrames: [30, 70],
  restFrames: [20, 40],
  /** How closely the player must line up, and how far it can see. */
  lane: 9,
  sight: 120,
  windup: 26,
  rushSpeed: 2.9,
  rushFrames: 55,
  dazed: 50,
} as const;

export const SHOOTER = {
  speed: 0.6,
  tooClose: 58,
  tooFar: 100,
  reload: [70, 120],
  windup: 30,
  shotSpeed: 1.7,
  shotDamage: 1,
} as const;

export const PICKUP = { heartHeals: 2, coinValue: 1, life: 480, blink: 120, settle: 12 } as const;

/** Chance of each drop; whatever is left over drops nothing. */
export const DROPS = {
  enemy: { heart: 0.3, coin: 0.4 },
  grass: { heart: 0.08, coin: 0.14 },
  pot: { heart: 0.3, coin: 0.3 },
} as const;

export const BOOMERANG = {
  speed: 3.8,
  range: 92,
  /** Slowest it gets at full stretch, as a share of its speed. */
  hang: 0.4,
  /** On the way back it speeds up until it is faster than you can run. */
  returnFrom: 1.5,
  returnAccel: 0.32,
  returnSpeed: 5,
  stunFrames: 150,
  moveFactor: 0.5,
} as const;

export const BLOCK = { slideSpeed: 1 } as const;

export const DIALOGUE = { lettersPerFrame: 0.8 } as const;

export const TRANSITION = {
  slideX: 34,
  slideY: 28,
  iris: 26,
  /** How far inside the next screen the player lands. */
  inset: 2,
} as const;
