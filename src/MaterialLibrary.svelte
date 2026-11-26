<script lang="ts">
  import { Check, CopyPlus, SwatchBook } from '@lucide/svelte';
  import Button from './ui/Button.svelte';
  import { initial, paletteFills, renderLogo, type Palette } from './logo';
  import { presetGroups, type Preset } from './presets';
  let { custom, active, palette, savedPalettes, onpreset, onpalette, onsave, onsavepalette }:
    { custom: Preset[]; active?: string; palette?: string; savedPalettes: Palette[];
      onpreset: (preset: Preset) => void; onpalette: (palette: Palette) => void; onsave: () => void; onsavepalette: () => void } = $props();
  let category = $state('Architectural');
  const categories = ['Default', 'Palettes', 'Architectural', 'Marble / Marmor', 'Natural Rock / Stone', 'Metal', 'Custom'];
  const visible = $derived(category === 'Custom' ? custom : presetGroups.find((group) => group.name === category)?.presets ?? []);
  const layout = { ...initial, size: 88, background: 'transparent' };
  const thumbnails = $derived(visible.map((preset, index) => ({
    ...preset,
    svg: renderLogo({ ...layout, fills: preset.fills }, 'thumb-' + index, undefined, undefined, { textures: category === 'Marble / Marmor' })
  })));
  const paletteThumbnails = $derived(category === 'Palettes' ? savedPalettes.map((item, index) => ({
    ...item,
    svg: renderLogo({ ...layout, fills: paletteFills(item) }, 'palette-' + index)
  })) : []);
</script>

<section class="palette-panel material-library" aria-label="Material library">
  <div class="palette-header">
    <h2><SwatchBook size={17}/>Material library</h2>
    {#if category === 'Palettes'}
      <Button size="compact" variant="outline" onclick={onsavepalette}><CopyPlus />Save palette</Button>
    {:else}
      <Button size="compact" variant="outline" title="Duplicate current finish into a custom style" onclick={onsave}><CopyPlus />Save custom style</Button>
    {/if}
  </div>
  <div class="library-categories" aria-label="Material categories">
    {#each categories as name}
      <button aria-pressed={category === name} onclick={() => category = name}>{name}</button>
    {/each}
  </div>
  {#key category}
  <div class="palette-list">
    {#if category === 'Palettes'}
      {#each paletteThumbnails as item (item.name)}
        <button class="palette preset palette-preview" class:active-palette={palette === item.name} aria-pressed={palette === item.name} onclick={() => onpalette(item)}>
          <span class="preset-photo" style:--sample={item.backdrop ?? '#f5f2eb'} aria-hidden="true">{@html item.svg}</span>
          <span class="palette-strip">{#each item.colors as color}<span style:background={color}></span>{/each}</span>
          <span class="palette-name">{item.name}{#if palette === item.name}<Check size={13} />{/if}</span>
        </button>
      {/each}
    {:else}
      {#each thumbnails as item (item.name)}
        <button class="palette preset" class:active-palette={active === item.name} aria-pressed={active === item.name} onclick={() => onpreset(item)}>
          <span class="preset-photo" style:--sample={`linear-gradient(120deg, ${item.colors[0]}18, ${item.colors[2]}10), #f6f4ef`} aria-hidden="true">{@html item.svg}</span>
          <span class="palette-name">{item.name}{#if active === item.name}<Check size={12} />{/if}</span>
        </button>
      {:else}
        <p class="empty-library">Saved custom styles will appear here.</p>
      {/each}
    {/if}
  </div>
  {/key}
</section>
