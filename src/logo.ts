import source from '../PGA.svg?raw';
import { artWidth, artHeight, composition, companyName, initialName, embeddedFont, loadBrandFont, type Wordmark } from './brand';

const ns = 'http://www.w3.org/2000/svg';
const original = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement as unknown as SVGSVGElement;
const originalPaths = [...original.querySelectorAll('path')];
export const sourceWidth = Number(original.getAttribute('width'));
export const sourceHeight = Number(original.getAttribute('height'));

export type LogoNode = { id: string; name: string; pathIds: string[]; children?: LogoNode[] };
const pathLayer = (id: string, name: string): LogoNode => ({ id, name, pathIds: [id] });
const pathGroup = (id: string, name: string, children: LogoNode[]): LogoNode =>
  ({ id, name, children, pathIds: children.flatMap((node) => node.pathIds) });

export const logoLayers = [
  pathGroup('crane', 'Crane', [
    pathLayer('path14', 'Main beam'), pathLayer('crane-beam-depth', 'Beam depth'),
    pathLayer('crane-column', 'Vertical column'), pathLayer('crane-cable', 'Lifting cable'), pathLayer('path13', 'Counterweight')
  ]),
  pathGroup('suspended-slab', 'Suspended slab', [
    pathLayer('slab-front', 'Front face'), pathLayer('slab-side', 'Right face'), pathLayer('slab-bottom', 'Underside')
  ]),
  pathGroup('building', 'Building', [
    pathGroup('upper-floor', 'Upper floor', [pathLayer('path1', 'Front face'), pathLayer('path2', 'Right face')]),
    pathGroup('middle-floor', 'Middle floor', [pathLayer('path3', 'Front face'), pathLayer('path4', 'Right face')]),
    pathGroup('foundation', 'Foundation', [pathLayer('path5', 'Front face'), pathLayer('path6', 'Right face')])
  ]),
  pathGroup('adria', 'Adriatic wave', [pathLayer('adriatic-wave', 'Wave')])
];

function listLayers(nodes: LogoNode[], parent?: LogoNode): [string, LogoNode & { parent?: LogoNode }][] {
  return nodes.flatMap((node) => [[node.id, { ...node, parent }], ...listLayers(node.children ?? [], node)]);
}
export const logoLayerById = Object.fromEntries(listLayers(logoLayers));
export const pathCount = originalPaths.length;

export const materials = {
  Graphite: { colors: ['#29292d', '#555660', '#313138'], frequency: '.86', opacity: .36 },
  Concrete: { colors: ['#969189', '#d6d2ca', '#aaa59b'], frequency: '.32', opacity: .48 },
  Marble: { colors: ['#d2cfca', '#f6f3ef', '#e4ded8'], frequency: '.018 .043', opacity: .64 },
  'Natural stone': { colors: ['#796957', '#bcaa91', '#90816b'], frequency: '.12 .21', opacity: .7 },
  Steel: { colors: ['#5a6571', '#edf1f5', '#87929e'], frequency: '.022 .82', opacity: .37 },
  Metallic: { colors: ['#786344', '#e7d1a5', '#a18a64'], frequency: '.028 .56', opacity: .25 }
} as const;

export type Material = keyof typeof materials;
function veinCurve(...bands: [center: number, width: number, opacity: number][]) {
  return Array.from({ length: 129 }, (_, index) => {
    const shade = index / 128;
    return Math.max(0, ...bands.map(([center, width, opacity]) => opacity * (1 - Math.abs(shade - center) / width))).toFixed(3);
  }).join(' ');
}
const veinProfiles = {
  fine: veinCurve([.39, .014, .82], [.63, .012, .8], [.65, .008, .28]),
  branching: veinCurve([.34, .017, .43], [.43, .022, .67], [.63, .013, .68]),
  ribbon: veinCurve([.36, .021, .58], [.56, .028, .65], [.60, .012, .30]),
  breccia: veinCurve([.31, .028, .45], [.45, .035, .57], [.58, .029, .68], [.65, .014, .41])
} as const;
export type MarbleVeins = { profile: keyof typeof veinProfiles; tint: string; seed: number };
export type Fill = { mode: 'solid' | 'gradient' | 'material'; color: string; end: string; angle: number; intensity: number; material: Material; opacity?: number; stroke?: string; strokeWidth?: number; finish?: { colors: [string, string, string]; frequency: string; opacity: number; vein?: boolean; highlightAt?: number; marble?: MarbleVeins } };
export type Palette = { name: string; colors: [string, string, string]; backdrop?: string };
export type Design = { fills: Record<string, Fill>; background: string; custom: string; size: number; wordmark: Wordmark };
export const palettes: Palette[] = [
  { name: 'Original', colors: ['#292929', '#717276', '#777777'] },
  { name: 'Studio Graphite', colors: ['#242629', '#464a50', '#686d74'] },
  { name: 'Warm Graphite', colors: ['#282624', '#4d4842', '#6f665d'] },
  { name: 'Blackened Steel', colors: ['#191e25', '#333e4c', '#556274'] },
  { name: 'Graphite & Bronze', colors: ['#252422', '#57504a', '#876347'] },
  { name: 'Smoked Basalt', colors: ['#242823', '#414b43', '#5c685e'] },
  { name: 'Carbon Plum', colors: ['#29242e', '#453d4b', '#685a70'] },
  { name: 'Adriatic Ink', colors: ['#173040', '#3d596a', '#577886'] },
  { name: 'Workwear Ivory', colors: ['#fbf5e8', '#b6b6ad', '#ddd3c1'], backdrop: '#222831' },
  { name: 'Istrian Stone', colors: ['#37332c', '#685b49', '#867251'] },
  { name: 'Oxidised Copper', colors: ['#382d29', '#764b38', '#965f47'] },
  { name: 'Petrol Slate', colors: ['#203938', '#365a57', '#527773'] },
  { name: 'Blueprint', colors: ['#172e53', '#34527a', '#546e94'] },
  { name: 'Alloy Reverse', colors: ['#f5f9fb', '#aabac8', '#c5d4e0'], backdrop: '#222831' },
  { name: 'Foundry Ochre', colors: ['#2d302c', '#745b32', '#8c6a35'] },
  { name: 'Adriatic', colors: ['#213c51', '#497686', '#7aa3a4'] },
  { name: 'Limestone', colors: ['#51463b', '#9e8268', '#c7ad91'] },
  { name: 'Monochrome', colors: ['#18181b', '#686872', '#a6a6ae'] }
];

const pathColor = (path: SVGPathElement) => path.getAttribute('style')?.match(/(?:^|;)\s*fill:\s*(#[a-f\d]{6})/i)?.[1] || path.getAttribute('fill') || '#000000';
export const tone = Object.fromEntries(originalPaths.map((path) => [path.id, palettes[0].colors.indexOf(pathColor(path))]));
export const initial: Design = {
  fills: Object.fromEntries(originalPaths.map((path) => [path.id, {
    mode: 'solid', color: pathColor(path), end: '#a6a6ad', angle: 45, intensity: 75, material: 'Graphite'
  }])),
  background: '#ffffff', custom: '#ece6dc', size: 100, wordmark: initialName
};

export function paletteFills(palette: Palette): Design['fills'] {
  return Object.fromEntries(Object.entries(initial.fills).map(([id, fill]) => [id, { ...fill, color: palette.colors[tone[id]] }]));
}

const make = (name: string, attrs: Record<string, string | number> = {}) => {
  const node = document.createElementNS(ns, name);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
};

export function renderLogo(design: Design, prefix: string, width = artWidth, height = artHeight, { fontCss = '', textures = true } = {}) {
  const fitted = Math.min(width / artWidth, height / artHeight);
  const { logo: box, text } = composition(design.wordmark, design.size);
  const logo = original.cloneNode(true) as SVGSVGElement;
  if (prefix) {
    for (const node of [logo, ...logo.querySelectorAll('[id]')]) node.id = `${prefix}-${node.id}`;
  }
  const defs = logo.querySelector('defs')!;
  for (const [key, val] of Object.entries(box)) {
    const full = key === 'x' || key === 'width' ? artWidth : artHeight;
    logo.setAttribute(key, `${100 * val / full}%`);
  }
  const root = make('svg', { width, height, viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': text ? design.wordmark.text : companyName + ' logo' });
  if (fontCss) {
    const style = make('style');
    style.textContent = fontCss;
    root.append(style);
  }
  if (design.background !== 'transparent') root.append(make('rect', {
    width, height, fill: design.background === 'custom' ? design.custom : design.background
  }));
  const layoutWidth = artWidth * fitted;
  const layoutHeight = artHeight * fitted;
  const stage = make('svg', { x: (width - layoutWidth) / 2, y: (height - layoutHeight) / 2, width: layoutWidth, height: layoutHeight, viewBox: `0 0 ${artWidth} ${artHeight}`, overflow: 'visible' });
  root.append(stage);
  stage.append(logo);
  if (text) {
    const name = make('text', { id: prefix ? `${prefix}-wordmark` : 'company-name', 'font-family': text.font + ', sans-serif',
      'font-weight': text.weight, 'font-size': text.fontSize, 'text-anchor': text.anchor, 'letter-spacing': text.tracking,
      fill: text.color, opacity: text.opacity });
    text.lines.forEach((line, index) => {
      const span = make('tspan', { x: text.x, y: text.y + text.leading * index });
      span.textContent = line;
      name.append(span);
    });
    stage.append(name);
  }

  for (const [index, path] of [...logo.querySelectorAll('path')].entries()) {
    const fill = design.fills[originalPaths[index].id];
    if (fill.color !== pathColor(originalPaths[index])) path.style.fill = fill.color;
    if (fill.opacity !== undefined && fill.opacity !== 100) path.style.opacity = String(fill.opacity / 100);
    if (fill.strokeWidth) {
      path.style.strokeWidth = String(fill.strokeWidth);
      path.style.stroke = fill.stroke ?? '#292929';
      path.style.strokeLinejoin = 'round';
    }
    if (fill.mode === 'solid') continue;

    const gradientId = `${path.id}-paint`;
    const angle = fill.angle * Math.PI / 180;
    const x = Math.cos(angle) * .5;
    const y = Math.sin(angle) * .5;
    const gradient = make('linearGradient', { id: gradientId, x1: .5 - x, y1: .5 - y, x2: .5 + x, y2: .5 + y });
    const material = fill.mode === 'material' ? fill.finish ?? materials[fill.material] : undefined;
    const colors = fill.mode === 'material' && fill.finish ? [fill.color, ...fill.finish.colors.slice(1)] : material?.colors ?? [fill.color, fill.end];
    const intensity = fill.intensity / 100;
    const channels = (color: string) => [1, 3, 5].map((index) => parseInt(color.slice(index, index + 2), 16));
    const base = channels(fill.color);
    colors.forEach((color, index) => {
      const mixed = '#' + channels(color).map((channel, i) =>
        Math.round(base[i] + (channel - base[i]) * intensity).toString(16).padStart(2, '0')).join('');
      const offset = material && index === 1 ? fill.finish?.highlightAt ?? .5 : index / (colors.length - 1);
      gradient.append(make('stop', { offset, 'stop-color': mixed }));
    });
    defs.append(gradient);
    path.style.fill = `url(#${gradientId})`;

    if (textures && material && intensity > 0) {
      const filterId = `${path.id}-texture`;
      const filter = make('filter', { id: filterId, 'color-interpolation-filters': 'sRGB' });
      const marble = fill.finish?.marble;
      if (marble) {
        const transfer = make('feComponentTransfer', { in: 'luminance', result: 'veins' });
        transfer.append(make('feFuncA', { type: 'table', tableValues: veinProfiles[marble.profile] }));
        filter.append(
          make('feTurbulence', { type: 'fractalNoise', baseFrequency: material.frequency, numOctaves: 3, seed: marble.seed }),
          make('feColorMatrix', { type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .6 .4 0 0 0', result: 'luminance' }),
          transfer,
          make('feFlood', { 'flood-color': marble.tint, 'flood-opacity': intensity * material.opacity }),
          make('feComposite', { in2: 'veins', operator: 'in' }),
          make('feComposite', { in2: 'SourceAlpha', operator: 'in' }),
          make('feComposite', { in2: 'SourceGraphic', operator: 'over' })
        );
        defs.append(filter);
        path.style.filter = `url(#${filterId})`;
        continue;
      }
      filter.append(
        make('feTurbulence', { type: 'fractalNoise', baseFrequency: material.frequency, numOctaves: 3, seed: 12, result: 'grain' }),
        make('feColorMatrix', { in: 'grain', type: 'saturate', values: 0 }),
        make('feComponentTransfer')
      );
      const transfer = filter.lastElementChild!;
      const tuned = fill.finish?.highlightAt !== undefined;
      if (fill.finish?.vein) {
        for (const channel of ['R', 'G', 'B']) transfer.append(make(`feFunc${channel}`, {
          type: 'table',
          tableValues: tuned ? '.72 .68 .64 .55 .36 .25 .68 .53 .49 .55 .65 .74 .77' : '.89 .88 .82 .39 .83 .88 .91'
        }));
      }
      const alpha = material.opacity * intensity;
      transfer.append(make('feFuncA', { type: 'linear', slope: tuned ? 0 : alpha, intercept: tuned ? alpha : 0 }));
      filter.append(
        make('feComposite', { in2: 'SourceAlpha', operator: 'in', result: 'texture' }),
        make('feBlend', { in: 'texture', in2: 'SourceGraphic', mode: fill.material === 'Marble' ? 'soft-light' : 'overlay' }),
        make('feComposite', { in2: 'SourceAlpha', operator: 'in' })
      );
      defs.append(filter);
      path.style.filter = `url(#${filterId})`;
    }
  }
  return new XMLSerializer().serializeToString(root);
}

export type Format = 'SVG' | 'PNG' | 'WebP';

export function dimensions(width: number, height: number) {
  if (![width, height].every((value) => Number.isInteger(value) && value >= 1 && value <= 8192)) {
    throw new Error('Enter whole dimensions from 1 to 8192 pixels.');
  }
}

export async function imageFrom(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

export async function paintLogo(context: CanvasRenderingContext2D, design: Design, width: number, height: number) {
  await loadBrandFont(design.wordmark);
  const data = renderLogo({ ...design, wordmark: { ...design.wordmark, opacity: 0 } }, '', width, height);
  const url = URL.createObjectURL(new Blob([data], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    context.drawImage(await imageFrom(url), 0, 0, width, height);
  } finally {
    URL.revokeObjectURL(url);
  }
  const { text } = composition(design.wordmark, design.size);
  if (!text) return;
  const fitted = Math.min(width / artWidth, height / artHeight);
  context.save();
  context.translate((width - artWidth * fitted) / 2, (height - artHeight * fitted) / 2);
  context.scale(fitted, fitted);
  context.font = `${text.weight} ${text.fontSize}px "${text.font}", sans-serif`;
  context.textAlign = text.anchor === 'middle' ? 'center' : text.anchor === 'start' ? 'left' : 'right';
  context.letterSpacing = `${text.tracking}px`;
  context.fillStyle = text.color;
  context.globalAlpha *= text.opacity;
  text.lines.forEach((line, index) => context.fillText(line, text.x, text.y + text.leading * index));
  context.restore();
}

export function canvasBlob(canvas: HTMLCanvasElement, format: 'PNG' | 'WebP') {
  const mime = `image/${format.toLowerCase()}`;
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => {
    if (result?.type === mime) resolve(result);
    else reject(new Error(`${format} export is unavailable at these dimensions in this browser.`));
  }, mime, .95));
}

export function saveDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export async function exportLogo(design: Design, format: Format, width: number, height: number) {
  dimensions(width, height);
  let blob: Blob;
  if (format === 'SVG') {
    await loadBrandFont(design.wordmark);
    const originalExport = width === sourceWidth && height === sourceHeight && design.size === 100 &&
      design.background === 'transparent' && !design.wordmark.enabled && JSON.stringify(design.fills) === JSON.stringify(initial.fills);
    const markup = originalExport ? source : renderLogo(design, '', width, height, { fontCss: await embeddedFont(design.wordmark) });
    blob = new Blob([markup], { type: 'image/svg+xml;charset=utf-8' });
  } else {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is unavailable in this browser.');
    await paintLogo(context, design, width, height);
    blob = await canvasBlob(canvas, format);
  }
  saveDownload(blob, `PGA-${width}x${height}.${format.toLowerCase()}`);
}
