<script lang="ts">
  import { AlignCenter, AlignLeft, AlignRight, Type } from '@lucide/svelte';
  import { fonts, textStyles, type Wordmark } from './brand';
  import Range from './ui/Range.svelte';
  import ColorField from './ui/ColorField.svelte';

  let { wordmark, onchange }: { wordmark: Wordmark; onchange: (value: Partial<Wordmark>, final?: boolean) => void } = $props();
  const typography = [
    { key: 'size', label: 'Font size', min: 24, max: 160, suffix: '' },
    { key: 'lineHeight', label: 'Line height', min: 80, max: 180, suffix: '%' },
    { key: 'tracking', label: 'Letter spacing', min: -5, max: 30, suffix: '' },
    { key: 'opacity', label: 'Text opacity', min: 0, max: 100, suffix: '%' }
  ] as const;
  const alignments = [['Left', AlignLeft], ['Center', AlignCenter], ['Right', AlignRight]] as const;
  const geometry = [
    { key: 'gap', label: 'Spacing', min: 0, max: 150, suffix: '' },
    { key: 'padding', label: 'Lockup padding', min: 0, max: 230, suffix: '' },
    { key: 'x', label: 'X offset', min: -300, max: 300, suffix: '' },
    { key: 'y', label: 'Y offset', min: -300, max: 300, suffix: '' },
    { key: 'scale', label: 'Text scale', min: 50, max: 200, suffix: '%' }
  ] as const;
</script>

<section class="inspector-section">
  <div class="section-heading"><h3 class="section-title flex items-center gap-2"><Type size={15} />Company name</h3></div>
  <div class="mini-segment" aria-label="Logo composition">
    <button aria-pressed={!wordmark.enabled} onclick={() => onchange({ enabled: false })}>Logo only</button>
    <button aria-pressed={wordmark.enabled} onclick={() => onchange({ enabled: true })}>Include name</button>
  </div>
  <label class="property-field">Name text
    <textarea rows="2" maxlength="150" value={wordmark.text} oninput={(event) => onchange({ text: event.currentTarget.value }, false)}
      onchange={(event) => onchange({ text: event.currentTarget.value })}></textarea>
  </label>
  <label class="property-field">Text style
    <select aria-label="Text style" value="" onchange={(event) => {
      const style = textStyles[event.currentTarget.value];
      if (style) onchange({ ...style, enabled: true });
      event.currentTarget.value = '';
    }}><option value="">Choose a text style</option>{#each Object.keys(textStyles) as style}<option>{style}</option>{/each}</select>
  </label>
</section>

<details class="inspector-section property-details" open>
  <summary>Typography</summary>
  <label class="property-field">Font family
    <select aria-label="Font family" value={wordmark.font} onchange={(event) => onchange({ font: event.currentTarget.value as Wordmark['font'] })}>
      {#each Object.keys(fonts) as font}<option>{font}</option>{/each}
    </select>
  </label>
  <div class="font-specimen" style:font-family={wordmark.font} style:font-weight={wordmark.weight}><span>Aa</span><div><strong>{wordmark.font}</strong><small>{fonts[wordmark.font].style}</small></div></div>
  <div class="property-pair">
    <label class="property-field">Weight<select aria-label="Weight" value={wordmark.weight} onchange={(event) => onchange({ weight: +event.currentTarget.value })}>
      <option value={400}>Regular</option><option value={500}>Medium</option><option value={600}>Semibold</option><option value={700}>Bold</option>
    </select></label>
    <label class="property-field">Case<select aria-label="Case" value={wordmark.transform} onchange={(event) => onchange({ transform: event.currentTarget.value as Wordmark['transform'] })}><option>None</option><option>Uppercase</option><option>Lowercase</option></select></label>
  </div>
  <div class="property-ranges">
    {#each typography as item}
      <Range label={item.label} value={wordmark[item.key]} min={item.min} max={item.max} suffix={item.suffix}
        oninput={(value) => onchange({ [item.key]: value }, false)} oncommit={(value) => onchange({ [item.key]: value })} />
    {/each}
  </div>
  <ColorField label="Text color" color={wordmark.color} onpreview={(color) => onchange({ color }, false)} oncommit={(color) => onchange({ color })} />
</details>

<details class="inspector-section property-details" open>
  <summary>Composition layout</summary>
  <label class="property-field">Placement<select aria-label="Placement" value={wordmark.placement} onchange={(event) => onchange({ placement: event.currentTarget.value as Wordmark['placement'] })}><option>Below</option><option>Right</option><option>Left</option><option>Above</option></select></label>
  <div class="mini-segment" aria-label="Text alignment">
    {#each alignments as [alignment, Icon]}
      <button aria-label={`Align ${alignment.toLowerCase()}`} aria-pressed={wordmark.align === alignment} onclick={() => onchange({ align: alignment as Wordmark['align'] })}><Icon size={15} /></button>
    {/each}
  </div>
  <div class="property-ranges">
    {#each geometry as item}
      <Range label={item.label} value={wordmark[item.key]} min={item.min} max={item.max} suffix={item.suffix}
        oninput={(value) => onchange({ [item.key]: value }, false)} oncommit={(value) => onchange({ [item.key]: value })} />
    {/each}
  </div>
</details>
