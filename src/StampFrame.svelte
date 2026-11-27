<script lang="ts">
  import { frameStroke, rectHeight, rectWidth, roundRadius, stampHeight, stampTextLayout, stampWidth, type StampLettering } from './stamp';

  let { lettering, round, ink, doubleRing = false }: { lettering: StampLettering; round: boolean; ink: string; doubleRing?: boolean } = $props();
  let fontRevision = $state(0);
  $effect(() => {
    const { font, weight } = lettering;
    let pending = true;
    document.fonts.load(`${weight} 64px "${font}"`).then(() => {
      if (pending) fontRevision++;
    }).catch(() => {});
    return () => { pending = false; };
  });
  const layout = $derived.by(() => {
    void fontRevision;
    return stampTextLayout(lettering, round, doubleRing ? [102, 113] : undefined);
  });
</script>

<svg class="stamp-frame" class:round viewBox={`-${stampWidth / 2} -${stampHeight / 2} ${stampWidth} ${stampHeight}`}
  role="img" aria-label={layout.label ? 'Stamp lettering: ' + layout.label : undefined} aria-hidden={!layout.label}>
  {#if round}
    <circle cx="0" cy="0" r={doubleRing ? roundRadius - 5 : roundRadius} fill="none" stroke={ink} stroke-width={frameStroke} />
    {#if doubleRing}<circle cx="0" cy="0" r="94" fill="none" stroke={ink} stroke-width="1.25" />{/if}
  {:else}
    <rect x={-rectWidth / 2} y={-rectHeight / 2} width={rectWidth} height={rectHeight} fill="none" stroke={ink} stroke-width={frameStroke} />
  {/if}
  {#each layout.runs as run}
    <g fill={ink} font-family={lettering.font + ', sans-serif'} font-weight={lettering.weight} font-size={run.size} text-anchor="middle">
      {#each run.glyphs as glyph}
        <text transform={`translate(${glyph.x} ${glyph.y}) rotate(${glyph.turn * 180 / Math.PI})`}>{glyph.character}</text>
      {/each}
    </g>
  {/each}
</svg>
