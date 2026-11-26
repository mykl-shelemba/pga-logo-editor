import shirt from './scenes/shirt.webp';
import blueShirt from './scenes/shirt-blue.webp';
import greyShirt from './scenes/shirt-grey.webp';
import blackShirt from './scenes/shirt-black.webp';
import card from './scenes/card.webp';
import sign from './scenes/reception-sign.webp';
import wall from './scenes/wall-sign.webp';
import stamp from './scenes/stamp.webp';
import { canvasBlob, imageFrom, paintLogo, saveDownload, type Design } from './logo';
import { initialStampLettering, paintStampFrame, type StampLettering } from './stamp';

export const scenes = {
  shirt: { label: 'T-shirt', detail: 'Cotton workwear', image: shirt, center: [50, 42], width: 34, mask: [] },
  card: { label: 'Business card', detail: 'Cotton stationery', image: card, center: [49, 50], width: 31,
    mask: [[18.7,23.6],[80.1,23.6],[80.1,76.2],[18.7,76.2]] },
  sign: { label: 'Office sign', detail: 'Standoff-mounted brushed aluminum', image: sign, center: [50, 48], width: 39,
    mask: [[12.5,20.5],[87.6,20.5],[87.6,75.7],[12.5,75.7]] },
  wall: { label: 'Wall sign', detail: 'Raised lettering on limestone', image: wall, center: [49, 55], width: 48, mask: [] },
  stamp: { label: 'Stamp', detail: 'Ink on cotton paper', image: stamp, center: [49, 54], width: 25, mask: [] }
} as const;

export type Scene = keyof typeof scenes;
export type Mockup = { surface: 'Light' | 'Blue' | 'Grey' | 'Dark'; ink: 'Black' | 'Dark blue' | 'Grey'; frame: 'Round' | 'Rectangular'; size: number; x: number; y: number; depth?: number; lettering?: StampLettering; composition: 'Current' | 'Logo only' | 'With name' };
const initialMockup: Mockup = { surface: 'Light', ink: 'Black', frame: 'Round', size: 100, x: 0, y: 0, composition: 'Current' };
const inkColors = { Black: '#241f1a', 'Dark blue': '#243d59', Grey: '#5c6060' };
const shirtPhotos: Record<Mockup['surface'], string> = { Light: shirt, Blue: blueShirt, Grey: greyShirt, Dark: blackShirt };
const shirtColors: Record<Mockup['surface'], string> = { Light: 'White', Blue: 'Adriatic blue', Grey: 'Heather grey', Dark: 'Black' };

export function restoreMockups(saved: Partial<Record<Scene, Mockup>>): Record<Scene, Mockup> {
  return { shirt: initialMockup, card: initialMockup, sign: initialMockup, wall: initialMockup, stamp: initialMockup, ...saved };
}

export function sceneImage(scene: Scene, settings: Mockup) {
  return scene === 'shirt' ? shirtPhotos[settings.surface] : scenes[scene].image;
}

export function signDepth(scene: Scene, settings: Mockup) {
  if (scene === 'wall') return settings.depth ?? 80;
  if (scene === 'sign') return settings.depth ?? 55;
  return 0;
}

export function reliefFilter(depth: number, unit: 'px' | 'cqw', scale = 1) {
  if (!depth) return 'none';
  const distance = (value: number) => `${+(value * depth / 100 * scale).toFixed(4)}${unit}`;
  return [
    `drop-shadow(${distance(.24)} ${distance(.31)} ${distance(.04)} rgb(33 29 25 / .76))`,
    `drop-shadow(${distance(.42)} ${distance(.61)} ${distance(.28)} rgb(29 24 20 / .49))`
  ].join(' ');
}

export function mockupLayout(scene: Scene, settings: Mockup, design: Design) {
  const config = scenes[scene];
  const [cx, cy] = config.center;
  const color = inkColors[settings.ink];
  const wordmark = { ...design.wordmark, enabled: settings.composition === 'Current' ? design.wordmark.enabled : settings.composition === 'With name' };
  const art = { ...design, wordmark, background: 'transparent' };
  if (scene === 'stamp') {
    art.fills = Object.fromEntries(Object.entries(art.fills).map(([id, fill]) =>
      [id, { ...fill, mode: 'solid', color, opacity: 100, strokeWidth: 0 }]));
    art.wordmark = { ...wordmark, color };
    const lettering = settings.lettering ?? initialStampLettering;
    if (lettering.top.trim() || lettering.bottom.trim()) {
      art.size *= settings.frame === 'Round' ? .78 : .72;
    }
  }
  const tint = !config.mask.length || settings.surface === 'Light' ? 'transparent' : settings.surface === 'Grey' ? '#a2a4a7' : '#45464b';
  return { config, art, x: cx + settings.x, y: cy + settings.y, width: config.width * settings.size / 100,
    image: sceneImage(scene, settings), detail: scene === 'shirt' ? shirtColors[settings.surface] + ' cotton workwear' : config.detail,
    depth: signDepth(scene, settings), tint, ink: color, mask: config.mask.map(([x, y]) => `${x}% ${y}%`).join(', ') };
}

export async function exportMockup(scene: Scene, settings: Mockup, design: Design, width = 1440, height = 960) {
  const { config, art, x, y, width: percent, tint, ink, image, depth } = mockupLayout(scene, settings, design);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const scale = Math.min(width / 1440, height / 960);
  ctx.fillStyle = '#e9e6e0';
  ctx.fillRect(0, 0, width, height);
  ctx.translate((width - 1440 * scale) / 2, (height - 960 * scale) / 2);
  ctx.scale(scale, scale);
  ctx.drawImage(await imageFrom(image), 0, 0, 1440, 960);
  if (tint !== 'transparent') {
    ctx.beginPath();
    config.mask.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(x * 14.4, y * 9.6);
      else ctx.lineTo(x * 14.4, y * 9.6);
    });
    ctx.closePath();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = tint;
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
  }
  const artWidth = percent * 14.4;
  const artHeight = artWidth * 2 / 3;
  ctx.translate(x * 14.4, y * 9.6);
  if (scene === 'stamp') {
    ctx.globalAlpha = .77;
    ctx.globalCompositeOperation = 'multiply';
    await paintStampFrame(ctx, settings.lettering ?? initialStampLettering, settings.frame === 'Round', ink, artWidth);
  }
  if (scene === 'shirt') ctx.globalAlpha = .91;
  ctx.translate(-artWidth / 2, -artHeight / 2);
  if (depth) {
    const face = document.createElement('canvas');
    face.width = Math.max(1, Math.round(artWidth * scale));
    face.height = Math.max(1, Math.round(artHeight * scale));
    await paintLogo(face.getContext('2d')!, art, face.width, face.height);
    if (typeof ctx.filter === 'string') {
      ctx.filter = reliefFilter(depth, 'px', 14.4 * scale);
    } else {
      const shadow = depth / 100 * 14.4 * scale;
      ctx.shadowOffsetX = shadow * .62;
      ctx.shadowOffsetY = shadow * .85;
      ctx.shadowBlur = shadow * .3;
      ctx.shadowColor = '#211d19aa';
    }
    ctx.drawImage(face, 0, 0, artWidth, artHeight);
  } else {
    await paintLogo(ctx, art, artWidth, artHeight);
  }
  saveDownload(await canvasBlob(canvas, 'PNG'), `PGA-${scene}-${width}x${height}.png`);
}
