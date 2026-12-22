/**
 * Every speed, damage value and timing in the game.
 * Distances are pixels, durations are frames (60 per second), speeds are pixels per frame,
 * and health and damage are half-hearts.
 */

export const PLAYER = {
  boxW: 10,
  boxH: 10,
  speed: 1.45,
  /** With the swift boots on. */
  bootSpeed: 1.7,
  /** How quickly you can change course on ice. */
  iceGrip: 0.05,
  /** How far off a gap you can be and still slide into it. */
  cornerReach: 7,
  cornerSpeed: 1,
  health: 6,
  maxHealth: 20,
  invulnFrames: 60,
  knockSpeed: 3,
  hurtFrames: 9,
  stepFrames: 7,
  throwFrames: 9,
  /** Frames of leaning on a block before it moves. */
  pushDelay: 14,
  /** On death: a quarter turn this often, then gone. */
  spinEvery: 6,
  vanishAt: 52,
  interactReach: 9,
  /** Presses this recent still count, so an early tap is never lost. */
  inputBuffer: 8,
} as const;

export const SWORD = {
  damage: 1,
  keenDamage: 2,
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
  /** How long a target flashes when hit. */
  flashFrames: 5,
  /** Share of knockback speed kept each frame. */
  knockFriction: 0.85,
  /** Enemies hold still this long after the player enters a room. */
  roomGrace: 35,
  bossFreeze: 16,
  /** From the final hit to the game over screen. */
  deathFrames: 90,
  /** How long a new area's name stays on screen. */
  bannerFrames: 110,
} as const;

/** Body size, health and touch damage for each enemy. */
export const ENEMY_STATS = {
  wanderer: { w: 12, h: 11, hp: 2, touch: 1 },
  charger: { w: 13, h: 11, hp: 3, touch: 2 },
  shooter: { w: 11, h: 11, hp: 2, touch: 1 },
  hush: { w: 28, h: 24, hp: 18, touch: 1 },
} as const;

/** Pause after being hit or stunned before an enemy acts again. */
export const ENEMY_RECOVER = 20;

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
  /** Circling speed, as a share of full speed. */
  circle: 0.7,
  reload: [70, 120],
  windup: 30,
  shotSpeed: 1.7,
  shotDamage: 1,
} as const;

/** Shared by every boss. */
export const BOSS = {
  /** It wakes, and the doors shut, once the player is this far from every wall. */
  wakeMargin: 34,
  shriek: 75,
  dying: 130,
} as const;

/** Values in pairs are for phase 1 and phase 2. */
export const HUSH = {
  phases: [10],
  hover: [85, 55],
  hoverSpeed: [0.7, 1],
  hoverRange: 64,
  /** Speed when backing away, as a share of full speed, and the rhythm of its side-to-side sway. */
  backOff: 0.6,
  swayFrames: 18,
  /** Swoop: telegraph, launch, and how many in a row. */
  windup: [48, 36],
  rewindup: 26,
  aimLock: 14,
  rushSpeed: [3.2, 3.7],
  rushFrames: 90,
  /** Walls are ignored for this long after launch, in case it starts beside one. */
  launchFrames: 8,
  rushes: [1, 2],
  rushDamage: 2,
  dazed: [110, 95],
  /** Eye attack: total time open, and the time left at each volley. */
  gaze: 125,
  volleys: [[65], [70, 45]],
  fanShots: 5,
  fanGap: 0.32,
  ringShots: 12,
  shotSpeed: 1.5,
  shotDamage: 1,
} as const;

export const ENDING = { firstLine: 60, lineEvery: 75, tollEvery: 170, skipAfter: 120 } as const;

export const PICKUP = {
  heartHeals: 2,
  coinValue: 1,
  silverValue: 5,
  life: 480,
  blink: 120,
  /** Frames before a fresh drop can be collected, so you see it pop out. */
  settle: 12,
  hop: 1.8,
  gravity: 0.18,
  noteFall: 0.6,
} as const;

/** Chance of each drop; whatever is left over drops nothing. */
export const DROPS = {
  enemy: { heart: 0.3, coin: 0.38, silver: 0.07 },
  grass: { heart: 0.08, coin: 0.14, silver: 0 },
  pot: { heart: 0.3, coin: 0.3, silver: 0.05 },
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
  moveFactor: 0.5,
} as const;

/** How long each of these holds an enemy still. */
export const STUN = { boomerang: 150, hook: 75 } as const;

export const GRAPPLE = { speed: 6, returnSpeed: 8, pullSpeed: 4, range: 104 } as const;

/** The flame starts just ahead of the player and burns out after `life` frames. */
export const LANTERN = { damage: 1, reach: 11, speed: 1.8, life: 14 } as const;

export const CAPS = { fuse: 80, reach: 13, atOnce: 3, radius: 24, damage: 3, selfRadius: 17, selfDamage: 2 } as const;

/** The most of each you can carry. */
export const SUPPLIES = { caps: 20, tonic: 3 } as const;

export const BLOCK = { slideSpeed: 1, iceSpeed: 2 } as const;

/** Radius of each light in a dark room. */
export const LIGHT = { player: 26, lantern: 44, torch: 46, flame: 30, flicker: 2 } as const;

/** One speed for each choice in the settings. */
export const DIALOGUE = { lettersPerFrame: [0.4, 0.8, 2] } as const;

export const TRANSITION = {
  slideX: 34,
  slideY: 28,
  iris: 26,
  /** How far inside the next screen the player lands. */
  inset: 2,
} as const;
