export type Ctx = CanvasRenderingContext2D;

export function createCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: Ctx } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: context2d(canvas) };
}

export interface Screen {
  ctx: Ctx;
  /** Fill the window exactly, or keep every pixel the same whole-number size. */
  setFill(fill: boolean): void;
}

/** Sets a canvas to a fixed internal size and scales it up to suit the window. */
export function setupScreen(canvas: HTMLCanvasElement, w: number, h: number): Screen {
  canvas.width = w;
  canvas.height = h;
  let fill = false;
  const fit = () => {
    // Work in device pixels so the scale stays a whole number on fractional-DPI displays.
    const dpr = devicePixelRatio || 1;
    const largest = Math.min((innerWidth * dpr) / w, (innerHeight * dpr) / h);
    const scale = fill ? largest : Math.max(1, Math.floor(largest));
    canvas.style.width = `${(w * scale) / dpr}px`;
    canvas.style.height = `${(h * scale) / dpr}px`;
  };
  addEventListener('resize', fit);
  fit();
  return {
    ctx: context2d(canvas),
    setFill(on) {
      fill = on;
      fit();
    },
  };
}

function context2d(canvas: HTMLCanvasElement): Ctx {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D is not available');
  ctx.imageSmoothingEnabled = false;
  return ctx;
}

/** Covers everything beyond `radius` of a point with a colour or a picture: an opaque, pixel-exact iris wipe. */
export function drawIris(ctx: Ctx, cx: number, cy: number, radius: number, cover: string | HTMLCanvasElement): void {
  const { width, height } = ctx.canvas;
  const strip = (x: number, y: number, w: number) => {
    if (w <= 0) return;
    if (typeof cover === 'string') ctx.fillRect(x, y, w, 1);
    else ctx.drawImage(cover, x, y, w, 1, x, y, w, 1);
  };
  if (typeof cover === 'string') ctx.fillStyle = cover;
  for (let y = 0; y < height; y++) {
    const dy = y - cy;
    const half = Math.round(Math.sqrt(Math.max(0, radius * radius - dy * dy)));
    strip(0, y, cx - half);
    strip(cx + half, y, width - cx - half);
  }
}

/** A circle one pixel thick. */
export function drawRing(ctx: Ctx, cx: number, cy: number, radius: number, colour: string): void {
  ctx.fillStyle = colour;
  const steps = Math.ceil(radius * Math.PI * 2);
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    ctx.fillRect(Math.round(cx + Math.cos(angle) * radius), Math.round(cy + Math.sin(angle) * radius), 1, 1);
  }
}

/** Darkens the screen with a checkerboard, which keeps every pixel inside the palette. */
export function drawDither(ctx: Ctx, colour: string, y0 = 0): void {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = colour;
  for (let y = y0; y < height; y++) for (let x = y & 1; x < width; x += 2) ctx.fillRect(x, y, 1, 1);
}
