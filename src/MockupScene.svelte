<script lang="ts">
  import { renderLogo, type Design } from './logo';
  import { mockupLayout, reliefFilter, type Mockup, type Scene } from './mockups';
  import { initialStampLettering } from './stamp';
  import StampFrame from './StampFrame.svelte';

  let { scene, settings, design, revision, sheetLabel }: { scene: Scene; settings: Mockup; design: Design; revision: number; sheetLabel?: string } = $props();
  const layout = $derived(mockupLayout(scene, settings, design));
  const artwork = $derived.by(() => {
    void revision;
    return renderLogo(layout.art, sheetLabel ? `sheet-${scene}-${settings.surface}` : `mock-${scene}`);
  });
</script>

<figure class="scene-figure">
  <div class="scene-image" class:stamp-scene={scene === 'stamp'} class:shirt-scene={scene === 'shirt'}>
    <img src={layout.image} alt={layout.config.label + ' mockup'} draggable="false" />
    {#if layout.tint !== 'transparent'}
      <div class="scene-tint" style:background={layout.tint} style:clip-path={`polygon(${layout.mask})`}></div>
    {/if}
    <div class="scene-placement" style:left={layout.x + '%'} style:top={layout.y + '%'} style:width={layout.width + '%'} style:filter={layout.depth ? reliefFilter(layout.depth, 'cqw') : undefined}>
      {#if scene === 'stamp'}<StampFrame lettering={settings.lettering ?? initialStampLettering} round={settings.frame === 'Round'} ink={layout.ink} doubleRing={!!sheetLabel} />{/if}
      {@html artwork}
    </div>
  </div>
  <figcaption><strong>{sheetLabel ?? layout.config.label}</strong>{#if !sheetLabel}<span>{layout.detail}</span>{/if}</figcaption>
</figure>
