export type Ctx = CanvasRenderingContext2D;

export function createCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: Ctx } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: context2d(canvas) };
}

/** Sets a canvas to a fixed internal size and keeps it at the largest whole-number scale that fits. */
export function setupScreen(canvas: HTMLCanvasElement, w: number, h: number): Ctx {
  canvas.width = w;
  canvas.height = h;
  const fit = () => {
    // Work in device pixels so the scale stays a whole number on fractional-DPI displays.
    const dpr = devicePixelRatio || 1;
    const scale = Math.max(1, Math.floor(Math.min((innerWidth * dpr) / w, (innerHeight * dpr) / h)));
    canvas.style.width = `${(w * scale) / dpr}px`;
    canvas.style.height = `${(h * scale) / dpr}px`;
  };
  addEventListener('resize', fit);
  fit();
  return context2d(canvas);
}

function context2d(canvas: HTMLCanvasElement): Ctx {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

/** Blacks out everything beyond `radius` of a point: an opaque, pixel-exact iris wipe. */
export function drawIris(ctx: Ctx, cx: number, cy: number, radius: number, colour: string): void {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = colour;
  for (let y = 0; y < height; y++) {
    const dy = y - cy;
    const half = Math.round(Math.sqrt(Math.max(0, radius * radius - dy * dy)));
    ctx.fillRect(0, y, Math.max(0, cx - half), 1);
    ctx.fillRect(cx + half, y, Math.max(0, width - cx - half), 1);
  }
}

/** Darkens the screen with a checkerboard, which keeps every pixel inside the palette. */
export function drawDither(ctx: Ctx, colour: string, y0 = 0): void {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = colour;
  for (let y = y0; y < height; y++) for (let x = y & 1; x < width; x += 2) ctx.fillRect(x, y, 1, 1);
}
