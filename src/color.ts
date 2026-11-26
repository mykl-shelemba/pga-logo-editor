export type ColorFormat = 'HEX' | 'RGB' | 'HSL';

export function colorFields(hex: string, format: ColorFormat) {
  if (format === 'HEX') return [hex.toUpperCase()];
  const rgb = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
  if (format === 'RGB') return rgb.map(String);
  const [r, g, b] = rgb.map((channel) => channel / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  const hue = !d ? 0 : max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [((hue * 60 + 360) % 360), s * 100, l * 100].map((n) => String(Number(n.toFixed(2))));
}

export function readColor(values: string[], format: ColorFormat) {
  if (format === 'HEX') {
    const hex = values[0].trim().replace(/^#/, '').toLowerCase();
    if (/^[0-9a-f]{6}$/.test(hex)) return '#' + hex;
    if (/^[0-9a-f]{3}$/.test(hex)) return '#' + [...hex].map((c) => c.repeat(2)).join('');
    return null;
  }
  const limits = format === 'RGB' ? [255, 255, 255] : [360, 100, 100];
  const channels = values.map(Number);
  if (values.some((v, i) => !v.trim() || !Number.isFinite(channels[i]) || channels[i] < 0 || channels[i] > limits[i])) return null;
  const bytes = format === 'RGB' ? channels : [0, 8, 4].map((n) => {
    const [h, saturation, lightness] = channels;
    const l = lightness / 100;
    const a = saturation / 100 * Math.min(l, 1 - l);
    const k = (n + h / 30) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  });
  return '#' + bytes.map((byte) => Math.round(byte).toString(16).padStart(2, '0')).join('');
}
