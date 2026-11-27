import { companyName, type BrandFont } from './brand';

export type StampLettering = {
  top: string; bottom: string; font: BrandFont; weight: number; size: number; tracking: number; uppercase: boolean;
};

export const initialStampLettering: StampLettering = {
  top: `${companyName} d.o.o.`, bottom: 'Split - Horwatska',
  font: 'Noto Sans Condensed', weight: 700, size: 21, tracking: 1.6, uppercase: true
};

export const stampWidth = 200;
export const stampHeight = stampWidth * 2 / 3;
export const roundRadius = stampWidth * .64;
export const rectWidth = stampWidth * 1.18;
export const rectHeight = stampHeight * 1.24;
export const frameStroke = 1.67;
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const measureContext = document.createElement('canvas').getContext('2d')!;

export function stampTextLayout(lettering: StampLettering, round: boolean, radii: readonly [number, number] = [94, 104]) {
  const lines = ([lettering.top, lettering.bottom]).map((input) => {
    const text = input.trim().replace(/\s+/g, ' ');
    return lettering.uppercase ? text.toLocaleUpperCase('hr') : text;
  });

  const runs = lines.flatMap((text, line) => {
    if (!text) return [];
    const upper = line === 0;
    const radius = radii[upper ? 0 : 1];
    const maxWidth = round ? 2.34 * radius : rectWidth - 28;
    const graphemes = Array.from(segmenter.segment(text), ({ segment }) => segment);
    measureContext.font = `${lettering.weight} ${lettering.size}px "${lettering.font}", sans-serif`;
    const advances = graphemes.map((character) => measureContext.measureText(character).width);
    const fullWidth = advances.reduce((sum, advance) => sum + advance, 0) + (graphemes.length - 1) * lettering.tracking;
    const fit = Math.min(1, maxWidth / Math.max(1, fullWidth));
    let cursor = -fullWidth * fit / 2;

    const glyphs = graphemes.map((character, index) => {
      const width = advances[index] * fit;
      const position = cursor + width / 2;
      cursor += width + lettering.tracking * fit;
      const direction = upper ? 1 : -1;
      const turn = direction * position / radius;
      const angle = turn - direction * Math.PI / 2;
      return {
        character,
        x: round ? Math.cos(angle) * radius : position,
        y: round ? Math.sin(angle) * radius : upper ? -rectHeight / 2 + 27 : rectHeight / 2 - 12,
        turn: round ? turn : 0
      };
    });

    return [{ glyphs, size: lettering.size * fit }];
  });

  return { runs, label: lines.filter(Boolean).join(' · ') };
}

export async function paintStampFrame(ctx: CanvasRenderingContext2D, lettering: StampLettering, round: boolean, ink: string, width: number) {
  const sample = lettering.top + lettering.bottom;
  if (sample.trim()) await document.fonts.load(`${lettering.weight} 64px "${lettering.font}"`, sample);
  const layout = stampTextLayout(lettering, round);
  ctx.save();
  ctx.scale(width / stampWidth, width / stampWidth);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = frameStroke;
  ctx.beginPath();
  if (round) ctx.arc(0, 0, roundRadius, 0, 2 * Math.PI);
  else ctx.rect(-rectWidth / 2, -rectHeight / 2, rectWidth, rectHeight);
  ctx.stroke();

  ctx.textAlign = 'center';
  for (const run of layout.runs) {
    ctx.font = `${lettering.weight} ${run.size}px "${lettering.font}", sans-serif`;
    for (const { character, x, y, turn } of run.glyphs) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(turn);
      ctx.fillText(character, 0, 0);
      ctx.restore();
    }
  }
  ctx.restore();
}
