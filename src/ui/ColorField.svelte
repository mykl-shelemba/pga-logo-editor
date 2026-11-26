<script lang="ts">
  import { colorFields, readColor, type ColorFormat } from '../color';
  import { ChevronDown } from '@lucide/svelte';

  let { label, color, format = $bindable('HEX'), showFormat = false, mixed = false, onpreview, oncommit }:
    { label: string; color: string; format?: ColorFormat; showFormat?: boolean; mixed?: boolean; onpreview: (color: string) => void; oncommit: (color: string) => void } = $props();

  let active = $state(false);
  let touched = $state(false);
  let error = $state(false);
  let drafts = $state<string[]>([]);
  let changed = false;
  let picked = false;
  const fields = $derived(format === 'RGB' ? ['Red', 'Green', 'Blue'] : format === 'HSL' ? ['Hue', 'Saturation', 'Lightness'] : ['Hex']);
  const values = $derived(active && (touched || !mixed) ? drafts : mixed ? [] : colorFields(color, format));

  function start() {
    drafts = colorFields(color, format);
    active = true;
    touched = false;
    changed = false;
  }

  function update(index: number, value: string) {
    touched = true;
    drafts[index] = value;
    const parsed = readColor(drafts, format);
    error = !parsed;
    if (parsed) {
      changed = true;
      onpreview(parsed);
    }
  }

  function finish() {
    const parsed = readColor(drafts, format);
    if (changed) oncommit(parsed ?? color);
    active = false;
    error = false;
  }
</script>

<div class="color-field">
  <span class="field-label">{label}
    {#if showFormat}
      <span class="format-select"><select aria-label="Color format" bind:value={format}><option>HEX</option><option>RGB</option><option>HSL</option></select><ChevronDown size={12} /></span>
    {/if}
  </span>
  <div class="color-input" class:invalid={error}>
    <input type="color" aria-label={`${label} picker`} value={color}
      oninput={(event) => { picked = true; onpreview(event.currentTarget.value); }}
      onchange={(event) => { picked = false; oncommit(event.currentTarget.value); }}
      onblur={() => { if (picked) { picked = false; oncommit(color); } }} />
    {#each fields as field, i (field)}
      <input aria-label={`${label} ${field}`} aria-invalid={error} value={values[i] ?? ''} placeholder={mixed ? (i === 0 ? 'Mixed' : '—') : undefined}
        inputmode={format === 'HEX' ? 'text' : 'decimal'} spellcheck={false}
        onfocus={start} oninput={(event) => update(i, event.currentTarget.value)}
        onblur={finish} onkeydown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} />
    {/each}
  </div>
</div>
