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
  /** With the windrunners on instead. */
  windSpeed: 1.95,
  /** And with the quickglass boots, which nothing is quicker than. */
  glassSpeed: 2.2,
  /** How quickly you can change course on ice. */
  iceGrip: 0.05,
  /** How far off a gap you can be and still slide into it. */
  cornerReach: 7,
  cornerSpeed: 1,
  health: 6,
  maxHealth: 52,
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

export const DASH = {
  speed: 2.7,
  frames: 17,
  /** Nothing can hurt the player for this much of it. */
  safe: 14,
  /** Pause before the next one. */
  rest: 12,
  /** With the cape: longest time over a gap. Enough for two tiles, never for three. */
  aloft: 17,
  /** With the windcloak: three tiles, never four. */
  glide: 24,
  /** Pause before the next one for anybody who has learned the twinstep. */
  twinRest: 2,
  fallDamage: 1,
  /** Images left behind: how many, how many frames apart, and how far back the trail goes. */
  ghosts: 3,
  ghostGap: 4,
  trail: 14,
} as const;

export const SWORD = {
  /** From the plain sword up, one for each blade upgrade. */
  damage: [1, 2, 3, 4, 5, 6, 8, 10],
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

/** What each suit does when worn. Every point of guard turns aside a tenth of all harm. */
export const ARMOUR = {
  guard: { coat: 1, magpie: 1, thorns: 2, nightsilk: 2, clinker: 3, rimeguard: 3, tide: 4, warden: 5 },
  /** The padded coat has this much more guard against any blow at least this hard. */
  heavy: 2,
  padding: 2,
  /** Coins picked up are worth this many to the magpie. */
  magpie: 2,
  thorns: 2,
  /** How far beyond the body a nightsilk dash cuts. */
  silkReach: 3,
  /** How far the rimeguard's cold carries when it is struck. */
  frostRadius: 60,
  /** Frames for the tide to give back half a heart, and the shots thrown by its spin. */
  mendEvery: 540,
  waveShots: 10,
  waveSpeed: 2.6,
  waveLife: 26,
  waveShare: 0.5,
} as const;

/** What some enemies leave behind instead of the usual, and how often. */
export const SPOILS = { skitter: { item: 'silk', chance: 0.45 }, ember: { item: 'cinder', chance: 0.45 }, clod: { item: 'cinder', chance: 0.6 } } as const;

/** In the water. How much of full speed is left, and how often there is a stroke to be heard. */
export const SWIM = { pace: 0.62, stroke: 34 } as const;

/** Out in the heat or the cold without the right suit or a meal, half a heart goes this often. */
export const CLIMATE = { every: 130 } as const;

/** What each dish gives back, and how long it goes on helping. A pie adds guard for as long as it lasts. */
export const MEALS = { broth: { heals: 4, lasts: 4500 }, sherbet: { heals: 4, lasts: 4500 }, pie: { heals: 8, lasts: 3600 }, guard: 2, hamper: 2 } as const;

/**
 * What changes as the story goes on, for rooms of rank 0 to 3: how much more health everything has, how much
 * harder it hits, and how many frames pass before it gets an extra one to act in.
 */
export const RANK = { health: [1, 1.5, 3, 4.5], harm: [0, 0, 2, 3], haste: [Infinity, Infinity, 3, 2] } as const;

/** However little a boss had the first time, its echo has all of this. */
export const ECHO_HEALTH = 200;

/** Hold the button to wind up, then let go. */
export const SPIN = { charge: 36, frames: 20, sweep: 7.4, power: 2, pace: 0.75, moveFactor: 0.3 } as const;

/** A thrust out of a dash. */
export const LUNGE = { frames: 11, recover: 6, speed: 3.6, reach: 24, bonus: 1 } as const;

/** The ring thrown by the best blades. Hits for a share of the sword's own damage. */
export const BEAM = { speed: 4.2, life: 32, share: 0.5 } as const;

export const MAUL = { windup: 11, frames: 25, reach: 15, size: 24, damage: 4 } as const;

/** The ring that runs out from the maul once the ground has learned to answer it. */
export const QUAKE = { radius: 44, damage: 3 } as const;

export const DARTS = { speed: 5, life: 26, damage: 2 } as const;

/** Coins and hearts this close come to whoever carries the lodestone. */
export const LODESTONE = { range: 60, speed: 2.6 } as const;

/** How far out a ring of shots begins, and what a mirror does to a shot: how much harder it hits, and for how long. */
export const SHOT = { ringStart: 12, mirrored: 2, mirrorLife: 80 } as const;

export const BELT = { speed: 0.7 } as const;

/** Burnt back, a creeper is gone for this long. For the last of it, there are shoots to see. */
export const CREEPER = { regrow: 260, sprout: 50 } as const;

/** Each cannon fires once in this many frames, after its fuse has burned. */
export const CANNON = { every: 130, fuse: 34, speed: 2.4, damage: 2 } as const;

/** Glass holds for a moment, is gone for a while, and then grows back. */
export const GLASS = { hold: 34, gone: 200 } as const;

/** Each vent blows once in this many frames, after a hiss. */
export const VENT = { every: 160, hiss: 26, blow: 44, damage: 1 } as const;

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
  /** The bell in the meadow, after the ending. */
  firstToll: 50,
  tollEvery: 900,
} as const;

/** Body size, health and touch damage for each enemy. */
export const ENEMY_STATS = {
  wanderer: { w: 12, h: 11, hp: 2, touch: 1 },
  charger: { w: 13, h: 11, hp: 3, touch: 2 },
  shooter: { w: 11, h: 11, hp: 2, touch: 1 },
  lurker: { w: 12, h: 10, hp: 2, touch: 1 },
  flitter: { w: 10, h: 8, hp: 1, touch: 1 },
  husk: { w: 12, h: 13, hp: 4, touch: 1 },
  ember: { w: 12, h: 10, hp: 2, touch: 1 },
  clod: { w: 13, h: 11, hp: 2, touch: 2 },
  digger: { w: 12, h: 11, hp: 3, touch: 2 },
  skitter: { w: 13, h: 9, hp: 2, touch: 1 },
  fist: { w: 18, h: 13, hp: 1, touch: 0 },
  snapper: { w: 12, h: 11, hp: 4, touch: 1 },
  geode: { w: 13, h: 12, hp: 3, touch: 1 },
  filcher: { w: 11, h: 9, hp: 3, touch: 0 },
  image: { w: 18, h: 22, hp: 1, touch: 1 },
  nipper: { w: 16, h: 10, hp: 3, touch: 1 },
  wisp: { w: 12, h: 12, hp: 2, touch: 1 },
  scorcher: { w: 13, h: 11, hp: 4, touch: 1 },
  gazer: { w: 14, h: 12, hp: 4, touch: 1 },
  revenant: { w: 13, h: 13, hp: 6, touch: 1 },
  frostling: { w: 14, h: 11, hp: 3, touch: 1 },
  hush: { w: 28, h: 24, hp: 18, touch: 1 },
  gulp: { w: 32, h: 20, hp: 22, touch: 1 },
  rime: { w: 26, h: 22, hp: 24, touch: 1 },
  slag: { w: 38, h: 24, hp: 30, touch: 1 },
  skein: { w: 26, h: 20, hp: 32, touch: 1 },
  squall: { w: 30, h: 16, hp: 100, touch: 0 },
  snuffer: { w: 18, h: 18, hp: 104, touch: 1 },
  glare: { w: 24, h: 18, hp: 124, touch: 1 },
  vane: { w: 20, h: 18, hp: 136, touch: 1 },
  still: { w: 12, h: 13, hp: 176, touch: 1 },
  maro: { w: 14, h: 16, hp: 240, touch: 1 },
  briar: { w: 32, h: 26, hp: 30, touch: 1 },
  glimmer: { w: 18, h: 22, hp: 46, touch: 1 },
  hoard: { w: 34, h: 22, hp: 48, touch: 1 },
  pincer: { w: 28, h: 18, hp: 130, touch: 1 },
  king: { w: 18, h: 20, hp: 124, touch: 1 },
  clay: { w: 26, h: 20, hp: 120, touch: 1 },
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

export const LURKER = {
  /** Time under water, the bubbles that give it away, then time on show. It spits with `spitAt` left. */
  sunk: [50, 100],
  bubbles: 38,
  up: 95,
  spitAt: 70,
  shotSpeed: 1.5,
  shotDamage: 1,
  /** How far it swims between appearances, and how near the player it dares to surface. */
  roam: 64,
  tooClose: 17,
} as const;

export const FLITTER = {
  sight: 92,
  speed: 1.05,
  flyFrames: [100, 170],
  restFrames: [35, 70],
  /** How far off course it swings, in radians, and how quickly. */
  swerve: 1.25,
  swerveFrames: 13,
} as const;

export const HUSK = {
  speed: 0.55,
  stride: [26, 40],
  /** How close, and how closely lined up, the player must be for a lunge. */
  reach: 46,
  lane: 10,
  windup: 24,
  lungeSpeed: 2.5,
  lungeFrames: 16,
  lungeDamage: 2,
  recover: 48,
} as const;

export const EMBER = {
  speed: 1.1,
  hop: 26,
  height: 12,
  pause: [28, 60],
  /** Frames spent crouching before each hop. */
  crouch: 12,
  stray: 1.2,
  burn: 75,
  burnDamage: 1,
} as const;

export const CLOD = {
  speed: 0.42,
  stride: [60, 110],
  pause: [15, 35],
  sight: 90,
  /** Out of its rock, it runs from anyone this close. */
  scare: 80,
  fleeSpeed: 1.05,
} as const;

export const DIGGER = {
  sight: 130,
  speed: 0.95,
  /** How long it stays down at least, and how near it must get to come up. */
  dig: 50,
  reach: 15,
  windup: 24,
  bite: 24,
  tired: 62,
} as const;

export const SKITTER = {
  speed: 2.1,
  dart: [13, 24],
  pause: [22, 50],
  /** How far to one side of the player it aims. */
  veer: [0.1, 1.1],
} as const;

export const SNAPPER = {
  /** How near the player must come to wake it, and how far its neck stretches. */
  sight: 58,
  windup: 26,
  aimLock: 8,
  lungeSpeed: 3.4,
  reach: 48,
  /** Drawing back in, and lying there out of breath. */
  backSpeed: 1.1,
  tired: 46,
  rest: [16, 40],
  bite: 2,
} as const;

export const GEODE = { speed: 1.05, small: { size: 8, hp: 1, speed: 1.6 } } as const;

export const FILCHER = {
  speed: 1.15,
  /** How far it weaves from side to side on its way over, and how quickly. */
  weave: 0.9,
  weaveFrames: 11,
  takes: 5,
  /** With nothing to take, it bites. */
  bite: 1,
  fleeSpeed: 1.35,
} as const;

export const NIPPER = {
  speed: 1.35,
  stride: [34, 60],
  /** How much of each step goes towards the player rather than round them. */
  close: 0.35,
  reach: 44,
  windup: 20,
  lungeSpeed: 3.1,
  lungeFrames: 14,
  snap: 2,
  tired: 58,
} as const;

export const WISP = {
  speed: 0.95,
  /** How fast it circles, in radians a frame, and how much it closes in as it goes. */
  swirl: 0.045,
  close: 0.55,
  drift: [50, 90],
  reach: 74,
  windup: 30,
  rushSpeed: 2.7,
  rushFrames: 30,
  tired: 64,
} as const;

export const SCORCHER = {
  speed: 0.75,
  stride: [18, 32],
  lane: 11,
  reach: 92,
  windup: 28,
  /** A breath: how long, how often a flame leaves, how much it wavers, and how far each one gets. */
  breath: 60,
  gap: 6,
  wobble: 0.16,
  shotSpeed: 2.2,
  life: 34,
  tired: [44, 70],
} as const;

export const GAZER = {
  /** Beam: how fast it comes round in radians a frame, how far away it starts, and how long it stays open. */
  turn: 0.017,
  lead: 1.1,
  sweep: 170,
  reach: 130,
  windup: 36,
  shut: [80, 120],
  burn: 2,
} as const;

export const REVENANT = {
  speed: 0.7,
  stride: [18, 30],
  reach: 48,
  /** The first blow of a string is slow. The rest are not. */
  windup: 28,
  quick: 15,
  blows: 3,
  lungeSpeed: 3.2,
  lungeFrames: 12,
  blow: 2,
  tired: 62,
} as const;

export const FROSTLING = {
  speed: 0.5,
  stride: [30, 60],
  sight: 100,
  windup: 24,
  /** A slide: how quickly it gathers speed, the most it can reach, and how long it lasts. */
  push: 0.09,
  topSpeed: 3.4,
  slide: 80,
  tired: 46,
  shards: 6,
  shardSpeed: 1.7,
  shardLife: 34,
} as const;

/** Icicles and falling stones: how long the shadow warns, and how much of that is the drop itself, or the flash if it is lightning. */
export const HAZARD = { warning: 52, fall: 13, strike: 6, size: 15, damage: 1 } as const;

/** Shared by every boss. */
export const BOSS = {
  /** It wakes, and the doors shut, once the player is this far from every wall. */
  wakeMargin: 34,
  /** How close to the walls a leap can come down. */
  leapMargin: 18,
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

export const GULP = {
  phases: [11],
  sit: [60, 42],
  /** Leaps: how many in a row, the crouch before each, and time in the air. */
  leaps: [2, 3],
  windup: 34,
  rewindup: 18,
  airFrames: 38,
  height: 46,
  landDamage: 2,
  /** The splash thrown up on landing. */
  waveShots: 12,
  waveSpeed: 1.8,
  waveLife: [26, 36],
  waveDamage: 1,
  /** Out of breath after a string of leaps. */
  tired: [78, 64],
  /** Inhaling: how long, the moment before the pull starts, and how strong it is. */
  inhale: 150,
  gape: 24,
  pull: [0.75, 0.95],
  biteRange: 21,
  biteDamage: 2,
  capPull: 1.6,
  capDamage: 5,
  /** Dazed by a swallowed blastcap, a hook or a boomerang. */
  stuffed: 120,
} as const;

export const RIME = {
  phases: [12],
  /** Flames needed to melt the shell, and how long the heart then lies open. */
  shell: 3,
  exposed: [170, 150],
  hover: [95, 65],
  hoverSpeed: [0.6, 0.8],
  windup: 40,
  aimLock: 14,
  slideSpeed: [2.7, 3.2],
  slideFrames: 150,
  bounces: [2, 4],
  slideDamage: 2,
  castFrames: [110, 135],
  icicleEvery: 32,
  scatter: 34,
  shards: 10,
  shardSpeed: 1.6,
  shardDamage: 1,
} as const;

export const SLAG = {
  phases: [15],
  sway: 34,
  swayFrames: 62,
  /** Frames between spits, and how the shots fan out in phase 2. */
  spit: [150, 120],
  fanGap: 0.35,
  shotSpeed: 1.6,
  shotDamage: 1,
  /** The fists: how high they hang, how fast they follow, and how long each part of a slam takes. */
  height: 38,
  speed: [1.7, 2.1],
  guard: 62,
  pause: [[95, 130], [70, 95]],
  hunt: 55,
  reach: 9,
  windup: [30, 24],
  fall: 9,
  slamDamage: 2,
  sparks: 8,
  sparkSpeed: 1.8,
  sparkLife: 24,
  /** Time to crack a fist once it is stuck. */
  stuck: [100, 80],
  rise: 24,
  /** How long the door stays open while new fists are cast. */
  exposed: [200, 180],
} as const;

export const SKEIN = {
  phases: [16],
  /** Out of sight above this height. */
  height: 150,
  unseen: 146,
  climb: 5,
  lurk: [70, 45],
  speed: [1.75, 2.1],
  reach: 8,
  windup: [30, 24],
  fall: 12,
  pounceDamage: 2,
  landed: [38, 28],
  pounces: [2, 3],
  /** Hanging: how long, how high, and how often she spits. */
  hang: [300, 280],
  dangle: 22,
  lower: 3,
  swing: 7,
  volleyEvery: [70, 58],
  fanGap: 0.34,
  shotSpeed: 1.5,
  shotDamage: 1,
  drop: 3,
  exposed: [200, 180],
  brood: 3,
} as const;

export const SQUALL = {
  phases: [55],
  /** How high it hangs, and how fast it gets up there and comes down again. */
  height: 44,
  rise: 1.2,
  fall: 5,
  speed: [0.7, 0.95],
  hover: [70, 45],
  /** Lightning: bolts in a string, the gap between them, and how many more land round about each time. */
  strikes: [4, 6],
  every: [36, 28],
  strays: [0, 1],
  scatter: 62,
  /** A bolt that comes down this close to a rod goes to the rod. */
  earth: 25,
  exposed: [150, 135],
  /** Wind: how long, the breath before it, and how hard it pushes. */
  gust: 130,
  breath: 30,
  push: [0.65, 0.9],
  hailEvery: [32, 24],
  fanGap: 0.34,
  hailSpeed: 1.9,
  hailDamage: 1,
  ring: 12,
} as const;

/** Values in threes are for each phase. */
export const SNUFFER = {
  phases: [69, 35],
  /** How near a lit torch it has to be before there is anything of it to hit. */
  light: 40,
  prowl: [85, 65, 50],
  speed: [0.6, 0.75, 0.9],
  /** How fast it goes to a light, how far below the flame it stops, how long it takes to put it out, and how many blows it stands for first. */
  haste: [1.6, 1.9, 2.2],
  beside: 14,
  snuff: [130, 115, 100],
  patience: [4, 4, 3],
  /** Thrown out as the light goes. */
  ring: [8, 12, 14],
  ringSpeed: 1.6,
  ringDamage: 1,
  vanish: 40,
  swoops: [1, 2, 3],
  windup: 38,
  rewindup: 20,
  aimLock: 12,
  swoopSpeed: [3.1, 3.4, 3.7],
  swoopFrames: 48,
  swoopDamage: 2,
  wisps: 2,
} as const;

export const GLARE = {
  phases: [84, 42],
  height: 16,
  fall: 3,
  /** The figure of eight it drifts in. */
  lap: 70,
  roam: { x: 66, y: 34 },
  speed: [0.9, 1.1, 1.3],
  hover: [60, 45, 36],
  /** Attacks before each flare. */
  attacks: [1, 2, 2],
  spit: 100,
  spitEvery: [12, 11, 10],
  arms: [2, 3, 3],
  turn: 0.31,
  shotSpeed: 1.6,
  shotDamage: 1,
  /** A beam that comes round: how long, how fast in radians a frame, and how far off it starts. */
  sweep: 150,
  sweepTurn: 0.017,
  lead: 1.2,
  beamDamage: 2,
  /** Time to get behind something. */
  charge: [130, 110, 95],
  flareDamage: 4,
  exposed: [170, 155, 145],
  /** Knocked down by a quake instead. */
  jolted: 100,
  ring: 14,
} as const;

export const VANE = {
  phases: [93, 46],
  /** How fast it comes round, in radians a frame, and how far round counts as behind it. */
  turn: [0.026, 0.031, 0.036],
  guard: 1.75,
  speed: 0.4,
  pause: [110, 90, 75],
  windup: 44,
  aimTurn: 0.12,
  aimLock: 14,
  chargeSpeed: [3.3, 3.7, 4],
  chargeFrames: 220,
  bounces: [0, 1, 2],
  chargeDamage: 2,
  exposed: [130, 120, 110],
  /** How fast it spins when it is dizzy. */
  whirl: 0.35,
  crow: 100,
  crowEvery: [45, 32, 24],
  feathers: [12, 14, 16],
  featherSpeed: 1.6,
  featherDamage: 1,
  gust: 170,
  breath: 30,
  gustTurn: 0.014,
  push: 0.85,
  featherEvery: 9,
  spread: 0.9,
  /** Half the length of the arrow, and how flat it looks from above. */
  arrow: 19,
  tilt: 0.75,
} as const;

export const STILL = {
  phases: [116, 58],
  speed: 2.2,
  copy: [170, 140, 120],
  /** What it throws back when somebody swings at it. */
  answerSpeed: 2.4,
  /** Coming over to finish it: blows in a string, the wait before each, and how fast. */
  strikes: [1, 2, 3],
  windup: 40,
  rewindup: 22,
  aimLock: 12,
  strikeSpeed: [3.9, 4.2, 4.5],
  strikeFrames: 44,
  strikeDamage: 2,
  exposed: [125, 115, 110],
  shards: 12,
  shardSpeed: 1.8,
  shardDamage: 1,
  icicleEvery: 40,
} as const;

export const MARO = {
  phases: [160, 80],
  /** Chimes it takes to break the silence. */
  chimes: [1, 2, 3],
  /** Phase in which the light goes out. */
  darkPhase: 2,
  /** How long he stays open after a chime breaks the silence. */
  exposed: [120, 110, 105],
  pause: [70, 55, 48],
  speed: 0.5,
  vanish: 34,
  /** How far from the player he reappears. */
  distance: 74,
  /** Attacks between disappearances. */
  combo: [1, 2, 2],
  castFrames: 90,
  /** Rings sound when this much of the cast is left. */
  tolls: [[48], [52, 20], [52, 20]],
  ringShots: 22,
  /** Shots missing either side of the gap, and how far the gap is from the player, in radians. */
  gapShots: 2,
  gapOffset: 0.55,
  ringSpeed: [1.35, 1.45, 1.4],
  ringDamage: 1,
  dashChance: 0.4,
  windup: 36,
  aimLock: 12,
  dashSpeed: 3.6,
  dashFrames: 34,
  dashDamage: 2,
  /** Stones brought down with each attack. */
  stones: [0, 3, 4],
} as const;

export const BRIAR = {
  phases: [16],
  /** Arms: how many, how fast they turn in radians a frame, and how far they reach. */
  arms: [2, 3],
  spin: [0.0125, 0.0145],
  reach: 88,
  inner: 24,
  thorn: 9,
  armDamage: 1,
  /** How long a sweep lasts, and how much of each end of it goes on reaching out and drawing in. */
  sweep: [300, 280],
  grow: 46,
  /** Petals thrown between the arms while they turn. */
  spitEvery: [96, 62],
  fanGap: 0.3,
  /** The bloom: a shiver of warning, how long it lies open, and when it scatters petals. */
  windup: 40,
  bloom: 170,
  scatter: [[168], [168, 90]],
  ringShots: 12,
  petalSpeed: 1.5,
  petalDamage: 1,
  stunned: 150,
} as const;

export const GLIMMER = {
  phases: [26],
  vanish: 40,
  /** False images at a time. */
  images: [2, 4],
  /** They ring the room, this far out from the middle, and turn. */
  ring: { x: 74, y: 52 },
  drift: [0.007, 0.01],
  shown: [116, 88],
  /** The first part of that, while they can't hurt anybody yet. */
  form: 26,
  windup: 34,
  shardSpeed: 1.8,
  shardDamage: 1,
  fanGap: 0.3,
  /** How many splinters fly when a false image breaks, or when the real one gets its breath back. */
  spite: 8,
  exposed: [96, 84],
} as const;

export const HOARD = {
  phases: [26],
  sit: [48, 32],
  leaps: [2, 3],
  windup: 28,
  rewindup: 14,
  airFrames: 32,
  height: 34,
  landDamage: 2,
  ringShots: 8,
  ringLife: [30, 38],
  /** Lid open: how long, how often a coin flies out, and how far round the next one goes. */
  open: [150, 150],
  every: [6, 4],
  turn: 0.62,
  coinSpeed: 1.7,
  coinDamage: 1,
  jammed: 130,
  tired: 60,
  /** Thieves called in as the second phase starts. */
  thieves: 2,
} as const;

export const PINCER = {
  phases: [75],
  /** Sideways and head-on. It gets impatient, and comes straight over, once it has waited `patience`. */
  sidle: [1.1, 1.5],
  close: 0.35,
  hurry: 1,
  wait: [70, 46],
  patience: 90,
  /** Near enough to be worth rearing up at, how long it hangs there with nothing over its belly, and how far the claws come down. */
  reach: 44,
  rear: [46, 36],
  slamPad: 13,
  slamDamage: 2,
  slam: 16,
  /** Slams in a row, with this long to rear up again. */
  slams: [1, 2],
  again: 28,
  spray: [10, 14],
  sprayLife: 46,
  bubbleEvery: [84, 58],
  bubbleGap: 0.4,
  bubbleSpeed: 1.25,
  bubbleDamage: 1,
  toppled: [115, 95],
} as const;

export const KING = {
  phases: [70],
  pace: [0.4, 0.55],
  /** The candles that go round him: how many, how fast in radians a frame, and how far in and out they breathe. */
  candles: [4, 6],
  spin: [0.022, 0.028],
  near: 22,
  far: 46,
  breath: 150,
  candleDamage: 1,
  /** How often he throws one, and how long he lifts a hand first. */
  throwEvery: [120, 80],
  lift: 26,
  throwSpeed: 1.9,
  /** Out of candles, he has to sit down. */
  weary: [150, 125],
  gone: 46,
  /** The most of his household on its feet at once, in the second phase. */
  household: 2,
} as const;

export const CLAY = {
  phases: [66],
  pace: [0.42, 0.55],
  wait: [80, 54],
  windup: 34,
  /** Lumps thrown up when both fists come down. */
  mud: [10, 14],
  mudSpeed: 1.5,
  mudDamage: 1,
  /** Rolled up, it follows the player but can't turn sharply, in radians a frame. */
  roll: [120, 150],
  rollSpeed: [1.9, 2.3],
  rollTurn: 0.026,
  rollDamage: 2,
  /** Breaths of flame that it takes to fire it, and how long it stays hard and brittle. */
  bake: [2, 3],
  fired: [170, 140],
  /** What a maul does to it then, over a sword. */
  mauled: 2,
  shards: 14,
  shardSpeed: 1.9,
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
  boss: { heart: 0.8, coin: 0, silver: 0.2 },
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
export const STUN = { boomerang: 150, hook: 75, frost: 110 } as const;

export const GRAPPLE = { speed: 6, returnSpeed: 8, pullSpeed: 4, range: 104 } as const;

/** The flame starts just ahead of the player and burns out after `life` frames. */
export const LANTERN = { damage: 1, reach: 11, speed: 1.8, life: 14 } as const;

export const CAPS = { fuse: 80, reach: 13, atOnce: 3, radius: 24, damage: 3, selfRadius: 17, selfDamage: 2 } as const;

/** The most of each you can carry. The satchel doubles it. */
export const SUPPLIES = { caps: 20, darts: 30, tonic: 3, broth: 3, sherbet: 3, pie: 3 } as const;

export const BLOCK = { slideSpeed: 1, iceSpeed: 2 } as const;

/** Radius of each light in a dark room. */
export const LIGHT = { player: 26, lantern: 44, torch: 46, flame: 30, glimmer: 13, boss: 22, flicker: 2 } as const;

/** One speed for each choice in the settings. */
export const DIALOGUE = { lettersPerFrame: [0.4, 0.8, 2] } as const;

export const TRANSITION = {
  slideX: 34,
  slideY: 28,
  iris: 26,
  /** How far inside the next screen the player lands. */
  inset: 2,
} as const;

/** Crossing by boat. Each of these is the frame the next part starts on. */
export const VOYAGE = {
  /** Fenn climbs in, and the boat puts out. */
  aboard: 12,
  sea: 74,
  land: 254,
  ashore: 312,
  done: 324,
  speed: 0.95,
} as const;

/** Travelling by handbell. Each of these is the frame the next part starts on. */
export const TRAVEL = {
  strikes: [8, 32],
  /** Fenn turns to light. */
  glow: 54,
  /** The sound opens out onto the far end, and carries the light across. */
  fly: 66,
  /** Fenn takes shape again on the ringstone, and gets a moment to stand there. */
  land: 114,
  whole: 128,
  done: 140,
  /** Frames each side of the bell stays up while it rocks. */
  rock: 5,
  ringSpeed: 3.2,
  ringReach: 84,
  motes: 14,
  /** Share of the flight between the first mote setting off and the last. */
  spread: 0.35,
} as const;
