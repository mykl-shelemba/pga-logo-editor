import { initial, tone, type Design, type Fill, type MarbleVeins, type Material } from './logo';

type Colors = [string, string, string];
export type Preset = { name: string; colors: Colors; fills: Design['fills'] };
const finishes = {
  Graphite: { lift: .12, highlightAt: .37, grain: .26, intensity: 70 },
  Concrete: { lift: .14, highlightAt: .43, grain: .32, intensity: 72 },
  Marble: { lift: .13, highlightAt: .51, grain: .62, intensity: 82 },
  'Natural stone': { lift: .20, highlightAt: .48, grain: .43, intensity: 78 },
  Steel: { lift: .55, highlightAt: .32, grain: .28, intensity: 80 },
  Metallic: { lift: .45, highlightAt: .38, grain: .32, intensity: 77 }
} satisfies Record<Material, { lift: number; highlightAt: number; grain: number; intensity: number }>;

const create = (name: string, colors: Colors, material: Material, frequency: string, angle: number, contrast: number, vein = false): Preset => {
  const profile = finishes[material];
  const fills = Object.fromEntries(Object.entries(initial.fills).map(([id, fill]): [string, Fill] => {
    const color = colors[tone[id]];
    const brightness = (amount: number) => '#' + [1, 3, 5].map((i) => {
      const channel = parseInt(color.slice(i, i + 2), 16);
      return Math.round(amount >= 0 ? channel + (255 - channel) * amount : channel * (1 + amount)).toString(16).padStart(2, '0');
    }).join('');
    const narrow = id === 'crane-cable';
    const finish = { colors: [color, brightness(profile.lift), brightness(-contrast)] as Colors,
      frequency, opacity: profile.grain, vein, highlightAt: profile.highlightAt };
    return [id, { ...fill, color, mode: 'material', angle, intensity: narrow ? 24 : profile.intensity, material, finish }];
  }));
  return { name, colors, fills };
};

export const originalPreset: Preset = { name: 'Original SVG', colors: ['#292929', '#717276', '#777777'], fills: initial.fills };

function marble(name: string, colors: Colors, frequency: string, angle: number, veins: MarbleVeins, strength: number): Preset {
  const preset = create(name, colors, 'Marble', frequency, angle, .09);
  for (const fill of Object.values(preset.fills)) {
    if (fill.finish) {
      fill.finish.marble = veins;
      fill.finish.opacity = strength;
    }
  }
  return preset;
}

export const presetGroups = [
  { name: 'Default', presets: [originalPreset] },
  { name: 'Marble / Marmor', presets: [
    marble('Nero Marquina', ['#252427', '#48474b', '#66646a'], '.004 .017', 132, { profile: 'fine', tint: '#efe9de', seed: 19 }, .77),
    marble('Calacatta Oro', ['#a4a092', '#c5bbab', '#dfd7c8'], '.006 .012', 126, { profile: 'branching', tint: '#6f5d47', seed: 34 }, .77),
    marble('Grigio Carnico', ['#383f47', '#606973', '#79828d'], '.009 .015', 150, { profile: 'ribbon', tint: '#dfe4e9', seed: 48 }, .66),
    marble('Verde Alpi', ['#273e36', '#48655a', '#668276'], '.012 .021', 118, { profile: 'branching', tint: '#c4cbb7', seed: 3 }, .69),
    marble('Breccia Rosata', ['#886763', '#ad8c82', '#cbb2a2'], '.009 .010', 143, { profile: 'breccia', tint: '#ecdccf', seed: 59 }, .79),
    marble('Arabescato', ['#96969a', '#bfc0c2', '#d7d8dc'], '.008 .012', 115, { profile: 'ribbon', tint: '#4e5a6b', seed: 67 }, .68)
  ] },
  { name: 'Natural Rock / Stone', presets: [
    create('Adriatic Limestone', ['#635a49', '#94836a', '#b5a387'], 'Natural stone', '.08 .17', 131, .14),
    create('Light Limestone', ['#93856c', '#b1a186', '#c4b69b'], 'Natural stone', '.08 .16', 137, .13),
    create('Sandstone', ['#95725a', '#bc9c7c', '#d3b293'], 'Natural stone', '.07 .25', 67, .18),
    create('Slate', ['#3d5058', '#607178', '#72888e'], 'Natural stone', '.033 .21', 87, .25),
    create('Concrete Stone', ['#686764', '#a3a19b', '#b7b2a8'], 'Concrete', '.28', 118, .16),
    create('Basalt', ['#323733', '#5c605a', '#747771'], 'Natural stone', '.43', 142, .23),
    create('Travertine', ['#a98b6a', '#c9b391', '#d9caab'], 'Natural stone', '.033 .26', 83, .17, true),
    create('Granite', ['#68615c', '#9d938a', '#b2aca2'], 'Natural stone', '.52', 149, .26)
  ] },
  { name: 'Metal', presets: [
    create('Dark Steel', ['#303743', '#596573', '#828b94'], 'Steel', '.025 .84', 126, .29),
    create('Brushed Aluminum', ['#7b8991', '#b7c3c8', '#d1d7d8'], 'Steel', '.034 .78', 77, .21),
    create('Stainless Steel', ['#657380', '#adb4b9', '#c7d0d5'], 'Steel', '.048 .61', 64, .31),
    create('Titanium', ['#58636d', '#85949b', '#b0bbbc'], 'Steel', '.056 .59', 107, .23),
    create('Graphite Metal', ['#39383d', '#626068', '#777782'], 'Steel', '.024 .69', 89, .34),
    create('Bronze', ['#795336', '#a7764f', '#bc9570'], 'Metallic', '.045 .62', 72, .28),
    create('Matte Silver', ['#93979a', '#b4b8be', '#c1c4c9'], 'Steel', '.23 .42', 132, .12)
  ] },
  { name: 'Architectural', presets: [
    create('Architectural Graphite', ['#302f35', '#515158', '#696972'], 'Graphite', '.60', 100, .17),
    create('Basalt + Bronze', ['#30332f', '#8b6647', '#af8a61'], 'Metallic', '.04 .62', 85, .26),
    create('Raw Concrete', ['#686861', '#9a9a90', '#aaa99e'], 'Concrete', '.25', 132, .27),
    create('Polished Concrete', ['#89867b', '#b0ada2', '#c2c0b4'], 'Concrete', '.41', 98, .14),
    create('Cement Grey', ['#6a6d69', '#969b96', '#aaada7'], 'Concrete', '.72', 141, .17),
    create('Industrial Black', ['#191b1e', '#414347', '#535559'], 'Graphite', '.38', 152, .28),
    create('Stone + Metal Hybrid', ['#443d32', '#93877a', '#bcc3c7'], 'Steel', '.037 .67', 81, .22)
  ] }
];
const architectural = presetGroups.find(({ name }) => name === 'Architectural')!.presets;
for (const name of ['Stone + Metal Hybrid', 'Basalt + Bronze']) {
  const hybrid = architectural.find((preset) => preset.name === name)!;
  const stone = create(name, hybrid.colors, 'Natural stone', '.26 .43', 135, .14);
  for (const id of Object.keys(hybrid.fills)) {
    if (tone[id] === 0) hybrid.fills[id] = stone.fills[id];
  }
}
