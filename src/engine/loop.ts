const STEP = 1000 / 60;
const MAX_STEPS = 5;
/** Frame times this close to 1/60 s are treated as exact, which stops timer jitter causing stutter. */
const SNAP = 1.5;

/** Runs `update` at a fixed 60 Hz and `render` at most once per display frame. */
export function startLoop(update: () => void, render: () => void): void {
  let last = performance.now();
  let owed = 0;

  const frame = (now: number) => {
    const elapsed = now - last;
    last = now;
    owed += Math.abs(elapsed - STEP) < SNAP ? STEP : elapsed;

    let steps = 0;
    // The epsilon absorbs float error so an exact frame always yields exactly one step.
    while (owed >= STEP - 1e-6 && steps < MAX_STEPS) {
      update();
      owed -= STEP;
      steps++;
    }
    // After a long stall (hidden tab), drop the backlog instead of fast-forwarding.
    if (steps === MAX_STEPS) owed = 0;
    if (steps > 0) render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
