<script lang="ts">
  import MockupScene from './MockupScene.svelte';
  import { companyName, textStyles } from './brand';
  import { renderLogo, type Design, type Palette } from './logo';
  import { restoreMockups, type Mockup, type Scene } from './mockups';
  import { initialStampLettering } from './stamp';

  let { design, name, colors }: { design: Design; name: string; colors: Palette['colors'] } = $props();
  const artwork = $derived<Design>({
    ...design,
    size: 100,
    background: 'transparent',
    wordmark: { ...design.wordmark, ...textStyles['Luxury Construction'], text: companyName, color: colors[0],
      align: 'Center', scale: 100, opacity: 100, gap: 24, padding: 65, x: 0, y: 0 }
  });

  const plates = [
    { label: 'Logo only · White', surface: 'white' },
    { label: 'Logo only · Black', surface: 'black' },
    { label: 'Logo only · Transparent', surface: 'clear' },
    { label: 'Name below', surface: 'white', placement: 'Below' },
    { label: 'Name right', surface: 'white', placement: 'Right' }
  ] as const;
  const scenes = [
    { scene: 'shirt', surface: 'Light', label: 'T-shirt · White · Logo only' },
    { scene: 'shirt', surface: 'Blue', label: 'T-shirt · Adriatic blue · Name below', placement: 'Below' },
    { scene: 'shirt', surface: 'Grey', label: 'T-shirt · Heather grey · Name right', placement: 'Right' },
    { scene: 'shirt', surface: 'Dark', label: 'T-shirt · Black · Logo only' },
    { scene: 'card', surface: 'Light', label: 'Business card', placement: 'Below' },
    { scene: 'sign', surface: 'Light', label: 'Office sign', placement: 'Below' },
    { scene: 'wall', surface: 'Light', label: 'Wall sign', placement: 'Below' },
    { scene: 'stamp', surface: 'Light', label: 'Round stamp' }
  ] satisfies { scene: Scene; surface: Mockup['surface']; label: string; placement?: 'Below' | 'Right' }[];
  const defaults = restoreMockups({});
  const stampLettering = { ...initialStampLettering, size: 15, uppercase: false, top: `${companyName.toUpperCase()} d.o.o.`, bottom: 'Split - Republika Hrvatska' };

  function sceneSettings(item: (typeof scenes)[number]): Mockup {
    return {
      ...defaults[item.scene], surface: item.surface, composition: item.placement ? 'With name' : 'Logo only',
      ...(item.scene === 'shirt' ? { size: 30, x: 10, y: -10 } : {}),
      ...(item.scene === 'stamp' ? { lettering: stampLettering } : {})
    };
  }
</script>

<main id="pga-brand-sheet">
  <header class="sheet-header">
    <div><p>{companyName}</p><h1>{name}</h1></div>
    <div class="sheet-swatches" aria-label="Palette">
      {#each colors as color}<span style:background={color}></span>{/each}
    </div>
  </header>

  <div class="sheet-heading"><h2>Logo variations</h2></div>
  <div class="sheet-logos">
    {#each plates as plate, i (plate.label)}
      {@const placement = 'placement' in plate ? plate.placement : undefined}
      <figure>
        <div class={['sheet-plate', plate.surface]}>
          {@html renderLogo({ ...artwork, wordmark: { ...artwork.wordmark, enabled: !!placement, placement: placement ?? 'Below' } }, `sheet-logo-${i}`)}
        </div>
        <figcaption>{plate.label}</figcaption>
      </figure>
    {/each}
  </div>

  <div class="sheet-heading"><h2>Mockups</h2><span>T-shirt placement · Size 30% · Horizontal +10% · Vertical −10%</span></div>
  <div class="sheet-mockups">
    {#each scenes as item (item.label)}
      <MockupScene scene={item.scene} settings={sceneSettings(item)} design={{ ...artwork, wordmark: { ...artwork.wordmark, placement: item.placement ?? 'Below' } }} revision={0} sheetLabel={item.label} />
    {/each}
  </div>

  <footer class="sheet-footer"><span>PGA Studio · Brand applications</span><span>Checkerboard indicates transparency.</span></footer>
</main>

<style>
  #pga-brand-sheet { display: none; }
  @media print {
    @page pga-brand-sheet { size: A3 landscape; margin: 0; }
    :global(body:has(#pga-brand-sheet)) { margin: 0; background: #f9f8f4; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    :global(#app:has(> #pga-brand-sheet)) { display: block; height: auto; }
    :global(#app:has(> #pga-brand-sheet) > :not(#pga-brand-sheet)) { display: none !important; }
    #pga-brand-sheet { page: pga-brand-sheet; width: 420mm; height: 296mm; padding: 10mm 12mm 8mm; display: flex; flex-direction: column; color: #272620; }
    .sheet-header,.sheet-heading,.sheet-footer { display: flex; justify-content: space-between; align-items: baseline; }
    .sheet-header { align-items: end; border-bottom: 1px solid #bdb6a8; padding-bottom: 13px; }
    .sheet-header p { font-size: 12px; letter-spacing: .12em; text-transform: uppercase; color: #655d51; }
    .sheet-header h1 { margin: 5px 0 0; font-size: 40px; font-weight: 640; line-height: 1; letter-spacing: -.045em; }
    .sheet-swatches { display: flex; gap: 6px; }
    .sheet-swatches span { width: 29px; height: 17px; border: 1px solid #25201520; }
    .sheet-heading { margin: 15px 0 7px; }
    .sheet-heading h2 { font-size: 15px; font-weight: 650; }
    .sheet-heading span { color: #615b50; font-size: 11px; }
    .sheet-logos,.sheet-mockups { display: grid; gap: 11px 13px; }
    .sheet-logos { grid-template-columns: repeat(5,minmax(0,1fr)); }
    .sheet-mockups { grid-template-columns: repeat(4,minmax(0,1fr)); }
    .sheet-plate, .sheet-mockups :global(.scene-image) { aspect-ratio: 3 / 2; border: 1px solid #d9d4ca; border-radius: 3px; box-shadow: none; }
    .sheet-mockups :global(.scene-figure) { width: 100%; }
    .sheet-plate { padding: 7px 6px; display: grid; place-items: center; background: white; }
    .sheet-plate.black { background: #000; border-color: #000; }
    .sheet-plate.clear { background: repeating-conic-gradient(#ece9e1 0% 25%, white 0% 50%) 0 0/14px 14px; }
    .sheet-plate > :global(svg) { display: block; width: 100%; height: 100%; }
    #pga-brand-sheet :global(figcaption) { font-size: 11.5px; font-weight: 550; margin-top: 4px; color: #38352c; }
    .sheet-mockups :global(figcaption strong) { font-weight: inherit; }
    .sheet-footer { border-top: 1px solid #d9d4ca; margin-top: auto; padding-top: 7px; color: #655d51; font-size: 10px; }
  }
</style>
