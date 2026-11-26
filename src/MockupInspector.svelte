<script lang="ts">
  import Range from './ui/Range.svelte';
  import { scenes, signDepth, type Scene, type Mockup } from './mockups';
  import { initialStampLettering } from './stamp';
  import StampLettering from './StampLettering.svelte';
  let { scene, settings, onchange }: { scene: Scene; settings: Mockup; onchange: (value: Partial<Mockup>) => void } = $props();
</script>

<section class="inspector-section">
  <h3 class="section-title">{scenes[scene].label}</h3>
  <label class="property-field">Composition<select aria-label="Mockup composition" value={settings.composition} onchange={(event) => onchange({ composition: event.currentTarget.value as Mockup['composition'] })}>
    <option>Current</option><option>Logo only</option><option>With name</option>
  </select></label>
  {#if scene === 'stamp'}
    <label class="property-field">Stamp ink<select aria-label="Stamp ink" value={settings.ink} onchange={(event) => onchange({ ink: event.currentTarget.value as Mockup['ink'] })}><option>Black</option><option>Dark blue</option><option>Grey</option></select></label>
    <label class="property-field">Stamp frame<select aria-label="Stamp frame" value={settings.frame} onchange={(event) => onchange({ frame: event.currentTarget.value as Mockup['frame'] })}><option>Round</option><option>Rectangular</option></select></label>
  {:else if scene !== 'wall'}
    <label class="property-field">{scene === 'shirt' ? 'Shirt color' : scene === 'card' ? 'Paper color' : 'Sign surface'}
      <select aria-label={scene === 'shirt' ? 'Shirt color' : scene === 'card' ? 'Paper color' : 'Sign surface'} value={settings.surface} onchange={(event) => onchange({ surface: event.currentTarget.value as Mockup['surface'] })}>
        <option value="Light">{scene === 'sign' ? 'Brushed silver' : 'White'}</option>
        {#if scene === 'shirt'}<option value="Blue">Adriatic blue</option>{/if}
        {#if scene !== 'card'}<option value="Grey">{scene === 'shirt' ? 'Heather grey' : 'Grey'}</option>{/if}
        <option value="Dark">{scene === 'shirt' ? 'Black' : 'Dark'}</option>
      </select>
    </label>
  {/if}
</section>
{#if scene === 'stamp'}
  <StampLettering lettering={settings.lettering ?? initialStampLettering} round={settings.frame === 'Round'} onchange={(lettering) => onchange({ lettering })} />
{/if}
{#if scene === 'sign' || scene === 'wall'}
  <section class="inspector-section">
    <h3 class="section-title">Mounting</h3>
    <Range label="Artwork depth" value={signDepth(scene, settings)} oninput={(depth) => onchange({ depth })} oncommit={(depth) => onchange({ depth })} />
  </section>
{/if}
<section class="inspector-section">
  <h3 class="section-title">Placement</h3>
  <div class="property-ranges">
    {#each [{ key: 'size', label: 'Artwork size', min: 30, max: 150 }, { key: 'x', label: 'Horizontal offset', min: -23, max: 23 }, { key: 'y', label: 'Vertical offset', min: -23, max: 23 }] as { key, label, min, max }}
      {@const value = settings[key as 'size' | 'x' | 'y']}
      <Range {label} {value} {min} {max} oninput={(value) => onchange({ [key]: value })} oncommit={(value) => onchange({ [key]: value })} />
    {/each}
  </div>
</section>
