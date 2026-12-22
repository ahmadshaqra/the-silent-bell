import { createCanvas, type Ctx } from './renderer';

export interface FontSheet {
  /** Pixel columns reserved per glyph in the rows below. */
  cell: number;
  height: number;
  spaceWidth: number;
  /** Each block is a string of characters followed by `height` rows of '#' pixels. */
  blocks: readonly { chars: string; rows: readonly string[] }[];
}

interface Glyph {
  w: number;
  pixels: { x: number; y: number }[];
}

/** Proportional bitmap font. Glyphs are pre-rendered once per colour. */
export class Font {
  private readonly glyphs = new Map<string, Glyph>();
  private readonly baked = new Map<string, HTMLCanvasElement>();

  constructor(private readonly sheet: FontSheet) {
    for (const { chars, rows } of sheet.blocks) {
      [...chars].forEach((ch, i) => this.glyphs.set(ch, readGlyph(rows, i * sheet.cell, sheet.cell)));
    }
  }

  width(text: string, scale = 1): number {
    let w = 0;
    for (const ch of text) w += this.advance(ch);
    return Math.max(0, w - 1) * scale;
  }

  draw(ctx: Ctx, text: string, x: number, y: number, colour: string, scale = 1): void {
    let cx = Math.round(x);
    for (const ch of text) {
      const glyph = this.glyphs.get(ch);
      if (glyph) ctx.drawImage(this.bake(ch, glyph, colour), cx, y, glyph.w * scale, this.sheet.height * scale);
      cx += this.advance(ch) * scale;
    }
  }

  drawCentered(ctx: Ctx, text: string, cx: number, y: number, colour: string, scale = 1): void {
    this.draw(ctx, text, cx - this.width(text, scale) / 2, y, colour, scale);
  }

  /** Text with a one-unit outline, for legibility over scenery. */
  drawOutlined(ctx: Ctx, text: string, cx: number, y: number, colour: string, outline: string, scale = 1): void {
    for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      this.drawCentered(ctx, text, cx + ox * scale, y + oy * scale, outline, scale);
    }
    this.drawCentered(ctx, text, cx, y, colour, scale);
  }

  /** Splits text into lines no wider than `maxWidth`, breaking at spaces. */
  wrap(text: string, maxWidth: number): string[] {
    const lines: string[] = [];
    let line = '';
    for (const word of text.split(' ')) {
      const longer = line ? `${line} ${word}` : word;
      if (line && this.width(longer) > maxWidth) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    return [...lines, line];
  }

  private advance(ch: string): number {
    return (this.glyphs.get(ch)?.w ?? this.sheet.spaceWidth) + 1;
  }

  private bake(ch: string, glyph: Glyph, colour: string): HTMLCanvasElement {
    const key = ch + colour;
    let img = this.baked.get(key);
    if (!img) {
      const made = createCanvas(glyph.w, this.sheet.height);
      made.ctx.fillStyle = colour;
      for (const p of glyph.pixels) made.ctx.fillRect(p.x, p.y, 1, 1);
      this.baked.set(key, (img = made.canvas));
    }
    return img;
  }
}

function readGlyph(rows: readonly string[], x0: number, cell: number): Glyph {
  const pixels: Glyph['pixels'] = [];
  rows.forEach((row, y) => {
    for (let x = 0; x < cell; x++) if (row[x0 + x] === '#') pixels.push({ x, y });
  });
  return { w: Math.max(...pixels.map((p) => p.x)) + 1, pixels };
}
