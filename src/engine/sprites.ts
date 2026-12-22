import { createCanvas, type Ctx } from './renderer';

/** One string per row, one palette character per pixel. '.' is transparent. */
export type Pixels = readonly string[];
export type Palette = Readonly<Record<string, string>>;

export interface Sprite {
  w: number;
  h: number;
  normal: HTMLCanvasElement;
  flipped: HTMLCanvasElement;
  flash: HTMLCanvasElement;
  flashFlipped: HTMLCanvasElement;
}

export interface DrawOptions {
  flip?: boolean;
  flash?: boolean;
}

/** Completes a symmetric drawing from its left half. */
export const mirrored = (half: Pixels): string[] => half.map((row) => row + [...row].reverse().join(''));

/** Quarter turn clockwise. Lossless, unlike canvas rotation. */
export const rotated = (px: Pixels): string[] =>
  [...px[0]].map((_, x) => [...px].reverse().map((row) => row[x]).join(''));

/** Swaps palette characters, to reuse a drawing in different colours. */
export const recoloured = (px: Pixels, swap: Readonly<Record<string, string>>): string[] =>
  px.map((row) => row.replace(/./g, (ch) => swap[ch] ?? ch));

export function bakeSprite(px: Pixels, palette: Palette, flashColour: string): Sprite {
  const w = Math.max(...px.map((row) => row.length));
  const flat: Palette = Object.fromEntries(Object.keys(palette).map((key) => [key, flashColour]));
  return {
    w,
    h: px.length,
    normal: paint(px, w, palette, false),
    flipped: paint(px, w, palette, true),
    flash: paint(px, w, flat, false),
    flashFlipped: paint(px, w, flat, true),
  };
}

function paint(px: Pixels, w: number, palette: Palette, flip: boolean): HTMLCanvasElement {
  const { canvas, ctx } = createCanvas(w, px.length);
  px.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '.') continue;
      const colour = palette[row[x]];
      if (!colour) throw new Error(`Unknown palette character "${row[x]}"`);
      ctx.fillStyle = colour;
      ctx.fillRect(flip ? w - 1 - x : x, y, 1, 1);
    }
  });
  return canvas;
}

export function drawSprite(ctx: Ctx, s: Sprite, x: number, y: number, { flip, flash }: DrawOptions = {}): void {
  const img = flash ? (flip ? s.flashFlipped : s.flash) : flip ? s.flipped : s.normal;
  ctx.drawImage(img, Math.round(x), Math.round(y));
}
