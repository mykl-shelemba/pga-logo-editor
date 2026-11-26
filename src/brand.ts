import adwaita from './fonts/AdwaitaSans-Regular.ttf?url';
import cantarell from './fonts/Cantarell-VF.otf?url';
import liberationRegular from './fonts/LiberationSans-Regular.ttf?url';
import liberationBold from './fonts/LiberationSans-Bold.ttf?url';
import displayRegular from './fonts/RedHatDisplay-Regular.otf?url';
import displayMedium from './fonts/RedHatDisplay-Medium.otf?url';
import displaySemibold from './fonts/RedHatDisplay-SemiBold.otf?url';
import displayBold from './fonts/RedHatDisplay-Bold.otf?url';
import textRegular from './fonts/RedHatText-Regular.otf?url';
import textMedium from './fonts/RedHatText-Medium.otf?url';
import textSemibold from './fonts/RedHatText-SemiBold.otf?url';
import textBold from './fonts/RedHatText-Bold.otf?url';
import condensedRegular from './fonts/NotoSans-Condensed.ttf?url';
import condensedMedium from './fonts/NotoSans-CondensedMedium.ttf?url';
import condensedSemibold from './fonts/NotoSans-CondensedSemiBold.ttf?url';
import condensedBold from './fonts/NotoSans-CondensedBold.ttf?url';
import serifRegular from './fonts/CormorantGaramond-Regular.otf?url';
import serifMedium from './fonts/CormorantGaramond-Medium.otf?url';
import serifSemibold from './fonts/CormorantGaramond-SemiBold.otf?url';
import serifBold from './fonts/CormorantGaramond-Bold.otf?url';
import monoRegular from './fonts/SourceCodePro-Regular.otf?url';
import monoMedium from './fonts/SourceCodePro-Medium.otf?url';
import monoSemibold from './fonts/SourceCodePro-Semibold.otf?url';
import monoBold from './fonts/SourceCodePro-Bold.otf?url';

export const companyName = 'Premiun Gradnja Adria';
type Face = { source: string; weight: string };
const face = (source: string, weight: string): Face => ({ source, weight });
const staticFaces = (sources: string[], weights = [400, 500, 600, 700]) => sources.map((source, i) => face(source, String(weights[i])));
export const fonts = {
  'Red Hat Display': { style: 'Geometric sans', faces: staticFaces([displayRegular, displayMedium, displaySemibold, displayBold]) },
  'Adwaita Sans': { style: 'Modern neo-grotesk', faces: [face(adwaita, '300 800')] },
  'Liberation Sans': { style: 'Classic neo-grotesk', faces: staticFaces([liberationRegular, liberationBold], [400, 700]) },
  'Red Hat Text': { style: 'Corporate sans', faces: staticFaces([textRegular, textMedium, textSemibold, textBold]) },
  Cantarell: { style: 'Humanist sans', faces: [face(cantarell, '300 800')] },
  'Noto Sans Condensed': { style: 'Compact architectural sans', faces: staticFaces([condensedRegular, condensedMedium, condensedSemibold, condensedBold]) },
  'Cormorant Garamond': { style: 'Editorial display serif', faces: staticFaces([serifRegular, serifMedium, serifSemibold, serifBold]) },
  'Source Code Pro': { style: 'Technical monospaced', faces: staticFaces([monoRegular, monoMedium, monoSemibold, monoBold]) }
} as const;
export type BrandFont = keyof typeof fonts;
export type Wordmark = {
  enabled: boolean; text: string; font: BrandFont; weight: number; size: number;
  lineHeight: number; tracking: number; transform: 'None' | 'Uppercase' | 'Lowercase';
  color: string; opacity: number; placement: 'Below' | 'Right' | 'Left' | 'Above';
  align: 'Left' | 'Center' | 'Right'; gap: number; padding: number; x: number; y: number; scale: number;
};
export const initialName: Wordmark = {
  enabled: false, text: companyName, font: 'Red Hat Display', weight: 700, size: 67,
  lineHeight: 112, tracking: 0, transform: 'None', color: '#292929', opacity: 100,
  placement: 'Below', align: 'Center', gap: 24, padding: 65, x: 0, y: 0, scale: 100
};
export const textStyles: Record<string, Partial<Wordmark>> = {
  'Minimal Corporate': { font: 'Red Hat Text', weight: 600, size: 65, tracking: 0, transform: 'None' },
  'Luxury Construction': { font: 'Red Hat Display', weight: 500, size: 57, tracking: 6, transform: 'Uppercase' },
  'Modern Architectural': { font: 'Adwaita Sans', weight: 700, size: 66, tracking: 2, transform: 'Uppercase' },
  'Industrial Clean': { font: 'Liberation Sans', weight: 700, size: 73, tracking: 1, transform: 'Uppercase' },
  'Elegant Sans': { font: 'Cantarell', weight: 400, size: 70, tracking: 0, transform: 'None' },
  'Facade Lettering': { font: 'Noto Sans Condensed', weight: 700, size: 73, tracking: 5, transform: 'Uppercase' },
  'Stone Inscription': { font: 'Cormorant Garamond', weight: 700, size: 82, tracking: 0, transform: 'None' },
  'Drawing Title': { font: 'Source Code Pro', weight: 600, size: 55, tracking: 3, transform: 'Uppercase' }
};
for (const [family, { faces }] of Object.entries(fonts)) {
  for (const entry of faces) document.fonts.add(new FontFace(family, `url("${entry.source}")`, { weight: entry.weight }));
}

export const artWidth = 1536;
export const artHeight = 1024;
const context = document.createElement('canvas').getContext('2d')!;

export function composition(wordmark: Wordmark, size: number) {
  const show = wordmark.enabled && wordmark.text.trim();
  if (!show) return { logo: { x: artWidth * (100 - size) / 200, y: artHeight * (100 - size) / 200, width: artWidth * size / 100, height: artHeight * size / 100 } };
  const { align, placement, padding, gap, weight, font, tracking } = wordmark;
  const horizontal = placement === 'Left' || placement === 'Right';
  const before = placement === 'Left' || placement === 'Above';
  const w = artWidth - padding * 2;
  const h = artHeight - padding * 2;
  const text = wordmark.transform === 'Uppercase' ? wordmark.text.toUpperCase() : wordmark.transform === 'Lowercase' ? wordmark.text.toLowerCase() : wordmark.text;
  const lines = text.trim().split(/\r?\n/).slice(0, 4);
  let fontSize = wordmark.size * wordmark.scale / 100;
  context.font = `${weight} ${fontSize}px "${font}"`;
  const textWidth = Math.max(...lines.map((line) => context.measureText(line).width + Math.max(0, line.length - 1) * Math.max(tracking, 0)));
  const textBoxWidth = horizontal ? (w - gap) * .5 : w;
  const textHeightLimit = horizontal ? h : h * .4;
  fontSize *= Math.min(1, textBoxWidth * .96 / Math.max(textWidth, 1), textHeightLimit / (lines.length * fontSize * wordmark.lineHeight / 100));
  const leading = fontSize * wordmark.lineHeight / 100;
  const textHeight = leading * lines.length;
  const available = horizontal ? { width: w - textBoxWidth - gap, height: h } : { width: w, height: h - textHeight - gap };
  const ratio = Math.min(available.width / artWidth, available.height / artHeight) * size / 100;
  const logoW = artWidth * ratio;
  const logoH = artHeight * ratio;
  const actualW = horizontal ? logoW + gap + textBoxWidth : logoW;
  const actualH = horizontal ? logoH : logoH + gap + textHeight;
  const left = (artWidth - actualW) / 2;
  const top = (artHeight - actualH) / 2;
  const logo = {
    x: left + (horizontal && before ? textBoxWidth + gap : 0),
    y: top + (!horizontal && before ? textHeight + gap : 0),
    width: logoW, height: logoH
  };
  const anchor = align === 'Left' ? 'start' : align === 'Right' ? 'end' : 'middle';
  const textLeft = horizontal ? left + (before ? 0 : logoW + gap) : padding;
  const x = textLeft + textBoxWidth * (align === 'Left' ? 0 : align === 'Right' ? 1 : .5) + wordmark.x;
  const y = (horizontal ? (artHeight - textHeight) / 2 : top + (before ? 0 : logoH + gap)) + fontSize * .86 + wordmark.y;
  return { logo, text: { lines, x, y, anchor, leading, fontSize, font, weight, tracking, color: wordmark.color, opacity: wordmark.opacity / 100 } };
}

export async function loadBrandFont(wordmark: Wordmark) {
  if (wordmark.enabled && wordmark.text.trim()) await document.fonts.load(`${wordmark.weight} 64px "${wordmark.font}"`, wordmark.text);
}

export function dataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export async function embeddedFont(wordmark: Wordmark) {
  if (!wordmark.enabled || !wordmark.text.trim()) return '';
  const family = wordmark.font;
  const faces = fonts[family].faces;
  const entry = [...faces].sort((a, b) => Math.abs(parseInt(a.weight) - wordmark.weight) - Math.abs(parseInt(b.weight) - wordmark.weight))[0];
  const response = await fetch(entry.source);
  if (!response.ok) throw new Error('The selected typeface could not be embedded.');
  const url = await dataUrl(await response.blob());
  return `@font-face{font-family:"${family}";font-weight:${entry.weight};src:url("${url}")}`;
}
