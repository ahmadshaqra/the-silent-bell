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
