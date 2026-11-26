<script lang="ts">
  import { fonts } from './brand';
  import { initialStampLettering, type StampLettering } from './stamp';
  import Range from './ui/Range.svelte';

  let { lettering, round, onchange }: { lettering: StampLettering; round: boolean; onchange: (value: StampLettering) => void } = $props();

  function edit(change: Partial<StampLettering>) {
    onchange({ ...lettering, ...change });
  }
</script>

<section class="inspector-section">
  <h3 class="section-title">Stamp lettering</h3>
  <label class="property-field">{round ? 'Top arc' : 'Top line'}
    <input type="text" maxlength="70" placeholder={initialStampLettering.top} value={lettering.top}
      oninput={(event) => edit({ top: event.currentTarget.value })} />
  </label>
  <label class="property-field">{round ? 'Bottom arc' : 'Bottom line'}
    <input type="text" maxlength="70" placeholder={initialStampLettering.bottom} value={lettering.bottom}
      oninput={(event) => edit({ bottom: event.currentTarget.value })} />
  </label>
  <label class="property-field">Font
    <select aria-label="Stamp font" value={lettering.font} onchange={(event) => edit({ font: event.currentTarget.value as StampLettering['font'] })}>
      {#each Object.keys(fonts) as font}<option>{font}</option>{/each}
    </select>
  </label>
  <div class="property-pair">
    <label class="property-field">Weight<select aria-label="Stamp weight" value={lettering.weight} onchange={(event) => edit({ weight: +event.currentTarget.value })}>
      <option value={400}>Regular</option><option value={500}>Medium</option><option value={600}>Semibold</option><option value={700}>Bold</option>
    </select></label>
    <label class="property-field">Case<select aria-label="Stamp case" value={lettering.uppercase ? 'Uppercase' : 'As typed'} onchange={(event) => edit({ uppercase: event.currentTarget.value === 'Uppercase' })}>
      <option>Uppercase</option><option>As typed</option>
    </select></label>
  </div>
  <div class="property-ranges">
    <Range label="Stamp text size" value={lettering.size} min={10} max={26} suffix="" oninput={(size) => edit({ size })} oncommit={(size) => edit({ size })} />
    <Range label="Stamp letter spacing" value={lettering.tracking} min={0} max={4} step={0.1} suffix="" oninput={(tracking) => edit({ tracking })} oncommit={(tracking) => edit({ tracking })} />
  </div>
</section>
