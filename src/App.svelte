<script lang="ts">
  import {
    ArrowDownToLine, Check, ChevronDown, ChevronRight, Contrast, Focus, Layers3,
    Maximize, Minus, PanelLeft, PanelRight, Plus, Redo2, RotateCcw, ScanLine, SplitSquareHorizontal,
    FileText, FolderOpen, Grid2X2, Image, Settings2, Type, Undo2, X
  } from '@lucide/svelte';
  import { tick } from 'svelte';
  import Button from './ui/Button.svelte';
  import Tabs from './ui/tabs.svelte';
  import TabsList from './ui/tabs-list.svelte';
  import TabsTrigger from './ui/tabs-trigger.svelte';
  import TabsContent from './ui/tabs-content.svelte';
  import ColorField from './ui/ColorField.svelte';
  import Range from './ui/Range.svelte';
  import BrandInspector from './BrandInspector.svelte';
  import MaterialLibrary from './MaterialLibrary.svelte';
  import MockupScene from './MockupScene.svelte';
  import MockupInspector from './MockupInspector.svelte';
  import BrandSheet from './BrandSheet.svelte';
  import { companyName, loadBrandFont, textStyles, type Wordmark } from './brand';
  import { initialStampLettering } from './stamp';
  import { originalPreset, presetGroups, type Preset } from './presets';
  import { dimensions } from './logo';
  import { exportMockup, restoreMockups, sceneImage, scenes, type Scene, type Mockup } from './mockups';
  import { readLocal, remember, writeLocal } from './storage';
  import { colorFields, type ColorFormat } from './color';
  import { exportLogo, logoLayers, logoLayerById, pathCount, initial, materials, palettes, paletteFills, renderLogo, sourceWidth, sourceHeight, tone,
    type Design, type Fill, type Format, type LogoNode, type Material, type Palette } from './logo';

  const paletteKey = 'pga-studio-palettes';
  const materialNames = Object.keys(materials) as Material[];
  const layerCount = pathCount;
  const sceneKeys = Object.keys(scenes) as Scene[];
  const prefix = 'pga-studio-v2-';
  let history = $state.raw<Design[]>([readLocal(prefix + 'recent', initial)]);
  let mode = $state<'editor' | 'mockups'>('editor');
  let panel = $state<'layer' | 'brand'>('layer');
  let scene = $state<Scene>(readLocal<Scene>(prefix + 'scene', 'shirt'));
  let multiPreview = $state(false);
  let mockups = $state.raw<Record<Scene, Mockup>>(restoreMockups(readLocal(prefix + 'mockups', {})));
  let customPresets = $state.raw<Preset[]>(readLocal(prefix + 'presets', []));
  type Project = { name: string; design: Design; scene: Scene; mockups: Record<Scene, Mockup> };
  let projects = $state.raw<Project[]>(readLocal(prefix + 'projects', []));
  let libraryDialog: HTMLDialogElement;
  let libraryType = $state<'style' | 'project'>('project');
  let libraryName = $state('');
  let libraryError = $state('');
  let loadedFont = $state(0);
  let referenceIsOriginal = $state(true);
  let index = $state(0);
  let draft = $state.raw<Design | null>(null);
  const design = $derived(draft ?? history[index]);
  let selected = $state<string>('path14');
  let openGroups = $state<string[]>(logoLayers.map((node) => node.id));
  let format = $state<ColorFormat>('HEX');
  let zoom = $state(100);
  let comparison = $state(false);
  let reference = $state.raw<Design>(initial);
  let mobilePanel = $state<'layers' | 'properties' | null>(null);
  let saved = $state.raw<Palette[]>(loadPalettes());
  let activePalette = $derived([...palettes, ...saved].find((palette) =>
    Object.entries(design.fills).every(([id, fill]) => fill.mode === 'solid' && fill.color === palette.colors[tone[id]])));
  let exportDialog: HTMLDialogElement;
  let paletteDialog: HTMLDialogElement;
  let saveName = $state('');
  let paletteDraft = $state<Palette['colors']>([...palettes[0].colors]);
  let saveError = $state('');
  let output = $state<Format>('SVG');
  let exportKind = $state<'art' | Scene>('art');
  let exportComposition = $state('Current');
  let exportBackground = $state('transparent');
  let exportSize = $state('Large');
  let exportProfile = $state('Custom');
  let width = $state<number | undefined>(sourceWidth);
  let height = $state<number | undefined>(sourceHeight);
  let exporting = $state(false);
  let exportError = $state('');
  let status = $state('');
  let printSheet = $state.raw<{ design: Design; name: string; colors: Palette['colors'] } | null>(null);
  let preparingSheet = $state(false);
  let previousTitle = '';

  const selectedNode = $derived(logoLayerById[selected]);
  const selectedFills = $derived(selectedNode.pathIds.map((id) => design.fills[id]));
  const fill = $derived(selectedFills[0]);
  const selectionMode = $derived(hasMixed('mode') ? 'mixed' : fill.mode);
  const brandFills = $derived(design.fills);
  const brandSvg = $derived(renderLogo({ ...initial, fills: brandFills, background: 'transparent' }, 'brand'));
  const lightBrandMark = $derived.by(() => {
    const fills = Object.values(brandFills);
    return fills.reduce((total, fill) => total + Number(colorFields(fill.color, 'HSL')[2]), 0) / fills.length > 52;
  });
  const currentSvg = $derived.by(() => {
    void loadedFont;
    return mode === 'editor' ? renderLogo(design, 'live') : '';
  });
  const activePreset = $derived([...presetGroups.flatMap((group) => group.presets), ...customPresets]
    .find((preset) => JSON.stringify(preset.fills) === JSON.stringify(design.fills))?.name);
  $effect(() => remember(prefix + 'recent', history[index]));
  $effect(() => remember(prefix + 'scene', scene));
  $effect(() => remember(prefix + 'mockups', mockups));
  const activeTypeface = $derived({ font: design.wordmark.font, weight: design.wordmark.weight });
  $effect(() => {
    const { font, weight } = activeTypeface;
    let cancelled = false;
    document.fonts.load(`${weight} 64px "${font}"`).then(() => {
      if (!cancelled) loadedFont++;
    }).catch(() => {});
    return () => { cancelled = true; };
  });
  const referenceSvg = $derived.by(() => { void loadedFont; return comparison && mode === 'editor' ? renderLogo(reference, 'reference') : ''; });
  const currentColors = $derived([0, 1, 2].map((colorTone) => {
    const id = selectedNode.pathIds.find((key) => tone[key] === colorTone) ?? Object.keys(tone).find((key) => tone[key] === colorTone)!;
    return design.fills[id].color;
  }) as Palette['colors']);

  function loadPalettes(): Palette[] {
    try {
      const value: unknown = JSON.parse(localStorage.getItem(paletteKey) ?? '[]');
      if (!Array.isArray(value)) return [];
      const used = new Set(palettes.map((palette) => palette.name.toLowerCase()));
      return value.filter((palette): palette is Palette => typeof palette?.name === 'string' &&
        Array.isArray(palette.colors) && palette.colors.length === 3 &&
        palette.colors.every((color: unknown) => typeof color === 'string' && /^#[a-fA-F0-9]{6}$/.test(color)))
        .map(({ name, colors }) => {
          let label = name;
          let suffix = 1;
          while (used.has(label.toLowerCase())) {
            label = suffix === 1 ? `${name} (custom)` : `${name} (custom ${suffix})`;
            suffix++;
          }
          used.add(label.toLowerCase());
          return { name: label, colors };
        });
    } catch {
      return [];
    }
  }

  function commit(next: Design) {
    draft = null;
    if (JSON.stringify(next) === JSON.stringify(history[index])) return;
    history = [...history.slice(0, index + 1), next];
    index = history.length - 1;
  }

  function edit(change: Partial<Design>, final = true) {
    const next = { ...design, ...change };
    if (final) commit(next);
    else draft = next;
  }

  function hasMixed(key: keyof Fill, fallback?: number | string) {
    return selectedFills.some((item) => (item[key] ?? fallback) !== (fill[key] ?? fallback));
  }

  function selectLayer(id: string) {
    selected = id;
    panel = 'layer';
    if (mobilePanel) mobilePanel = 'properties';
  }

  function toggleGroup(id: string) {
    openGroups = openGroups.includes(id) ? openGroups.filter((open) => open !== id) : [...openGroups, id];
  }

  function editFill(change: Partial<Fill>, final = true) {
    const fills = { ...design.fills };
    for (const id of selectedNode.pathIds) fills[id] = { ...fills[id], ...change };
    edit({ fills }, final);
  }

  function resetSelection() {
    const fills = { ...design.fills };
    for (const id of selectedNode.pathIds) fills[id] = initial.fills[id];
    edit({ fills });
  }

  function moveHistory(step: number) {
    draft = null;
    index = Math.max(0, Math.min(history.length - 1, index + step));
  }

  function editName(wordmark: Partial<Wordmark>, final = true) {
    edit({ wordmark: { ...design.wordmark, ...wordmark } }, final);
  }

  function applyPreset(preset: Preset) {
    if (preset === originalPreset) applyPalette(palettes[0], 100);
    else edit({ fills: preset.fills });
    status = preset.name + ' applied';
  }

  function editMockup(change: Partial<Mockup>) {
    mockups = { ...mockups, [scene]: { ...mockups[scene], ...change } };
  }

  function openLibrary(type: typeof libraryType) {
    libraryType = type;
    libraryError = '';
    libraryName = type === 'style' && activePreset ? activePreset + ' copy' : '';
    libraryDialog.showModal();
  }

  function saveLibrary(event: SubmitEvent) {
    event.preventDefault();
    const name = libraryName.trim();
    if (!name) return;
    const names = libraryType === 'project' ? projects : [...presetGroups.flatMap((group) => group.presets), ...customPresets];
    if (names.some((item) => item.name.toLowerCase() === name.toLowerCase())) {
      libraryError = 'This name is already in use.';
      return;
    }
    try {
      if (libraryType === 'project') {
        const next = [...projects, { name, design, scene, mockups }];
        writeLocal(prefix + 'projects', next);
        projects = next;
      } else {
        const next = [...customPresets, { name, fills: design.fills, colors: currentColors }];
        writeLocal(prefix + 'presets', next);
        customPresets = next;
      }
      libraryDialog.close();
      status = name + ' saved';
    } catch {
      libraryError = 'Browser storage is unavailable.';
    }
  }

  function openProject(project: Project) {
    commit(project.design);
    scene = project.scene;
    mockups = restoreMockups(project.mockups);
    libraryDialog.close();
    status = project.name + ' opened';
  }

  function changeExportProfile(profile: string) {
    exportProfile = profile;
    exportSize = 'Custom';
    const settings: Record<string, [Format, number, number, 'art' | Scene, string]> = {
      'Web / website': ['SVG', 1200, 800, 'art', 'transparent'],
      Social: ['PNG', 1080, 1080, 'art', '#ffffff'],
      Print: ['SVG', 3000, 2000, 'art', 'transparent'],
      'Signage preview': ['PNG', 1440, 960, scene === 'wall' ? 'wall' : 'sign', 'transparent'],
      'Stamp preview': ['PNG', 1440, 960, 'stamp', 'transparent']
    };
    if (settings[profile]) [output, width, height, exportKind, exportBackground] = settings[profile];
  }

  function changeExportSize(size: string) {
    exportSize = size;
    const sizes: Record<string, [number, number]> = { Small: [600, 400], Medium: [1500, 1000], Large: [3000, 2000] };
    if (sizes[size]) [width, height] = sizes[size];
  }

  function openExport() {
    exportError = '';
    if (mode === 'mockups' && exportKind !== scene) {
      exportProfile = 'Custom';
      exportKind = scene;
      output = 'PNG';
      exportSize = 'Custom';
      width = 1440;
      height = 960;
    } else if (mode === 'editor' && exportKind !== 'art') {
      exportProfile = 'Custom';
      exportKind = 'art';
    }
    exportDialog.showModal();
  }

  function finishPrint() {
    if (!printSheet) return;
    printSheet = null;
    if (previousTitle) document.title = previousTitle;
    previousTitle = '';
  }

  async function generateBrandSheet() {
    if (preparingSheet) return;
    preparingSheet = true;
    const snapshot = design;
    const colors = [0, 1, 2].map((index) => snapshot.fills[Object.keys(tone).find((id) => tone[id] === index)!].color) as Palette['colors'];
    const title = activePalette?.name ?? activePreset ?? 'Custom artwork';
    try {
      await Promise.all([
        loadBrandFont({ ...snapshot.wordmark, ...textStyles['Luxury Construction'], text: companyName, enabled: true }),
        document.fonts.load(`${initialStampLettering.weight} 64px "${initialStampLettering.font}"`)
      ]);
      printSheet = { design: snapshot, name: title === 'Original SVG' ? 'Original' : title, colors };
      await tick();
      await Promise.all([...document.querySelectorAll<HTMLImageElement>('#pga-brand-sheet img')].map((image) => image.decode()));
      if (!previousTitle) previousTitle = document.title;
      document.title = `PGA Brand Sheet - ${printSheet.name}`;
      window.print();
    } catch {
      finishPrint();
      status = 'Could not prepare the brand sheet';
    } finally {
      preparingSheet = false;
    }
  }

  function reset() {
    commit(initial);
    zoom = 100;
    reference = initial;
    referenceIsOriginal = true;
    status = 'Original SVG restored';
  }

  function keyboard(event: KeyboardEvent) {
    if (!(event.metaKey || event.ctrlKey) || (event.target instanceof HTMLElement && event.target.closest('input, select, textarea, dialog'))) return;
    if (event.key.toLowerCase() === 'z') {
      event.preventDefault();
      moveHistory(event.shiftKey ? 1 : -1);
    } else if (event.key.toLowerCase() === 'y') {
      event.preventDefault();
      moveHistory(1);
    }
  }

  function zoomBy(amount: number) {
    zoom = Math.min(200, Math.max(25, zoom + amount));
  }

  function applyPalette(palette: Palette, size = design.size) {
    const usesPreviousBackdrop = design.background === 'custom' && activePalette?.backdrop === design.custom;
    const wordmark = design.wordmark.color === (activePalette?.colors[0] ?? initial.wordmark.color)
      ? { ...design.wordmark, color: palette.colors[0] }
      : design.wordmark;
    edit({
      fills: paletteFills(palette),
      size,
      background: palette.backdrop ? 'custom' : usesPreviousBackdrop ? initial.background : design.background,
      custom: palette.backdrop ?? design.custom,
      wordmark
    });
  }

  function savePalette(event: SubmitEvent) {
    event.preventDefault();
    const name = saveName.trim();
    if (!name) return;
    if ([...palettes, ...saved].some((palette) => palette.name.toLowerCase() === name.toLowerCase())) {
      saveError = 'A palette with that name already exists.';
      return;
    }
    const next = [...saved, { name, colors: $state.snapshot(paletteDraft) }];
    try {
      localStorage.setItem(paletteKey, JSON.stringify(next));
      saved = next;
      paletteDialog.close();
      status = `Saved palette ${name}`;
    } catch {
      saveError = 'Your browser could not save the palette.';
    }
  }

  async function download(event: SubmitEvent) {
    event.preventDefault();
    exporting = true;
    exportError = '';
    try {
      dimensions(width ?? NaN, height ?? NaN);
      if (exportKind === 'art') {
        const wordmark = { ...design.wordmark, enabled: exportComposition === 'Current'
          ? design.wordmark.enabled : exportComposition === 'Combined' };
        await exportLogo({ ...design, wordmark, background: exportBackground === 'Current' ? design.background : exportBackground }, output, width!, height!);
      } else {
        await exportMockup(exportKind, mockups[exportKind], design, width!, height!);
      }
      exportDialog.close();
      status = `${exportKind === 'art' ? output : 'PNG'} export ready`;
    } catch (error) {
      exportError = error instanceof Error ? error.message : 'Export failed.';
    } finally {
      exporting = false;
    }
  }
</script>

<svelte:window onkeydown={keyboard} onafterprint={finishPrint} />

{#if printSheet}<BrandSheet {...printSheet} />{/if}

<header class="topbar">
  <div class="brand">
    <div class="brand-mark" class:light={lightBrandMark} aria-hidden="true">{@html brandSvg}</div>
    <div><h1>PGA Studio</h1><p>Brand identity editor</p></div>
  </div>
  <div class="document"><span class="doc-slash">/</span><span>{companyName}</span><ChevronRight size={13}/><span class="filename">PGA.svg</span></div>
  <div class="top-actions">
    <Button class="project-button" variant="outline" aria-label="Projects" onclick={() => openLibrary('project')}><FolderOpen /><span>Projects</span></Button>
    <div class="history-actions">
      <Button size="icon" aria-label="Undo" title="Undo (Ctrl/⌘ Z)" disabled={index === 0 && !draft} onclick={() => moveHistory(-1)}><Undo2 /></Button>
      <Button size="icon" aria-label="Redo" title="Redo (Ctrl/⌘ Shift Z)" disabled={index === history.length - 1} onclick={() => moveHistory(1)}><Redo2 /></Button>
    </div>
    <Button class="reset-button" aria-label="Reset" title="Reset design" onclick={reset}><RotateCcw /><span>Reset</span></Button>
    <Button variant="outline" class="brand-sheet-button" aria-label="Generate Brant" title="Generate brand sheet PDF" disabled={preparingSheet} onclick={generateBrandSheet}><FileText /><span>{preparingSheet ? 'Preparing…' : 'Generate Brant'}</span></Button>
    <Button variant="default" class="export-button" aria-label="Export" onclick={openExport}><ArrowDownToLine /><span class="export-label">Export</span><span class="export-chevron"><ChevronDown /></span></Button>
  </div>
</header>

<div class="studio">
  <aside class="layers" class:mobile-open={mobilePanel === 'layers'} aria-label="Logo layers">
    <div class="panel-header"><Layers3 size={17} /><h2>Layers</h2><span class="count">{layerCount}</span></div>
    <div class="layer-tree">
      {#each logoLayers as node (node.id)}
        {@render layerRow(node)}
      {/each}
    </div>
    <div class="source-info"><span class="source-icon"><ScanLine size={16} /></span><div><strong>Source artwork</strong><small>PGA.svg · {sourceWidth} × {sourceHeight}</small></div></div>
  </aside>

  <main class="workspace">
    <div class="workspace-bar">
      <div class="workspace-name"><Button class="mobile-toggle" size="icon" aria-label="Toggle layers" onclick={() => mobilePanel = mobilePanel === 'layers' ? null : 'layers'}><PanelLeft /></Button><nav class="workspace-modes" aria-label="Workspace">
        <button aria-pressed={mode === 'editor'} onclick={() => mode = 'editor'}><Focus size={15}/><span>Editor</span></button>
        <button aria-pressed={mode === 'mockups'} onclick={() => mode = 'mockups'}><Image size={15}/><span>Mockups</span></button>
      </nav></div>
      <div class="canvas-actions">
        {#if mode === 'mockups'}
          <Button variant={multiPreview ? 'default' : 'outline'} size="compact" aria-label="All scenes" aria-pressed={multiPreview} onclick={() => multiPreview = !multiPreview}><Grid2X2 /><span>All scenes</span></Button>
        {:else}
        <Button variant={comparison ? 'default' : 'outline'} size="compact" aria-label="Compare" aria-pressed={comparison} onclick={() => comparison = !comparison}><SplitSquareHorizontal /><span>Compare</span></Button>
        <div class="zoom-control">
          <Button size="icon" aria-label="Zoom out" title="Zoom out" disabled={zoom === 25} onclick={() => zoomBy(-25)}><Minus /></Button>
          <span>{zoom}%</span>
          <Button size="icon" aria-label="Zoom in" title="Zoom in" disabled={zoom === 200} onclick={() => zoomBy(25)}><Plus /></Button>
        </div>
        <Button size="icon" variant="outline" aria-label="Fit canvas" title="Fit canvas" onclick={() => zoom = 100}><Maximize /></Button>
        {/if}
        <Button class="mobile-toggle" size="icon" aria-label="Toggle properties" onclick={() => mobilePanel = mobilePanel === 'properties' ? null : 'properties'}><PanelRight /></Button>
      </div>
    </div>
    {#if mode === 'mockups'}
      <div class="mockup-canvas" class:multi={multiPreview}>
        {#each multiPreview ? sceneKeys : [scene] as key (key)}
          <MockupScene scene={key} settings={mockups[key]} {design} revision={loadedFont} />
        {/each}
      </div>
      <section class="scene-library palette-panel" aria-label="Mockup scenes">
        <div class="palette-header"><h2><Image size={16}/>Brand mockups</h2></div>
        <div class="palette-list">
          {#each sceneKeys as key (key)}
            <button class="palette scene-choice" aria-pressed={scene === key} onclick={() => { scene = key; multiPreview = false; }}>
              <img src={sceneImage(key, mockups[key])} alt="" />
              <span>{scenes[key].label}</span>
            </button>
          {/each}
        </div>
      </section>
    {:else}
    <div class="canvas" class:compare={comparison}>
      {#if comparison}
        <div class="compare-tools">{#if !referenceIsOriginal}<Button variant="outline" size="compact" onclick={() => { reference = initial; referenceIsOriginal = true; }}>Show original</Button>{/if}<Button variant="outline" size="compact" onclick={() => { reference = design; referenceIsOriginal = false; status = 'Comparison reference updated'; }}>Use current as reference</Button></div>
      {/if}
      <div class="boards">
        {#if comparison}
          <figure>
            <figcaption><span>{referenceIsOriginal ? 'Original SVG' : 'Saved reference'}</span><small>VARIANT A</small></figcaption>
            <div class="artboard" class:checker={reference.background === 'transparent'}><div class="drawing" style:scale={zoom / 100}>{@html referenceSvg}</div></div>
          </figure>
        {/if}
        <figure>
          <figcaption><span>{comparison ? 'Current design' : design.wordmark.enabled ? 'PGA / Company lockup' : 'PGA / Primary mark'}</span><small>{comparison ? 'VARIANT B' : '1536 × 1024'}</small></figcaption>
          <div class="artboard" class:checker={design.background === 'transparent'}><div class="drawing" style:scale={zoom / 100}>{@html currentSvg}</div></div>
        </figure>
      </div>
    </div>
    <MaterialLibrary custom={customPresets} active={activePreset} palette={activePalette?.name} savedPalettes={[...palettes, ...saved]}
      onpreset={applyPreset} onpalette={applyPalette} onsave={() => openLibrary('style')}
      onsavepalette={() => { saveName = ''; saveError = ''; paletteDraft = [...currentColors]; paletteDialog.showModal(); }} />
    {/if}
  </main>

  <aside class="inspector" class:mobile-open={mobilePanel === 'properties'} aria-label="Logo properties">
    <div class="panel-header">{@render SlidersIcon()}<h2>{mode === 'mockups' ? 'Mockup settings' : 'Properties'}</h2></div>
    {#if mode === 'editor'}
      <div class="inspector-tabs mini-segment" aria-label="Properties panels">
        <button aria-pressed={panel === 'layer'} onclick={() => panel = 'layer'}><Settings2 size={14} /> Layer</button>
        <button aria-pressed={panel === 'brand'} onclick={() => panel = 'brand'}><Type size={15} /> Brand name</button>
      </div>
    {/if}
    <div class="inspector-content">
    {#if mode === 'mockups'}
      <MockupInspector {scene} settings={mockups[scene]} onchange={editMockup} />
    {:else if panel === 'brand'}
      <BrandInspector wordmark={design.wordmark} onchange={editName} />
    {:else}
      <section class="inspector-section fill-section">
        <div class="selection">
          <span class="selection-icon"><Layers3 size={17}/></span>
          <div>
            <small>{selectedNode.children ? `Group · ${selectedNode.pathIds.length} ${selectedNode.pathIds.length === 1 ? 'path' : 'paths'}` : selectedNode.parent?.name}</small>
            <h3>{selectedNode.name}</h3>
          </div>
        </div>
        <div class="section-heading"><h3 class="section-title">Fill</h3><button class="text-button" onclick={resetSelection}>{selectedNode.children ? 'Reset group' : 'Reset layer'}</button></div>
        <Tabs value={selectionMode} onValueChange={(mode) => { if (mode === 'gradient' || mode === 'solid' || mode === 'material') editFill({ mode }); }}>
          <TabsList class="fill-tabs w-full" aria-label="Fill type">
            <TabsTrigger class="min-h-7 rounded-sm px-1.5 text-xs" value="solid"><span class="solid-icon"></span>Solid</TabsTrigger>
            <TabsTrigger class="min-h-7 rounded-sm px-1.5 text-xs" value="gradient"><Contrast />Gradient</TabsTrigger>
            <TabsTrigger class="min-h-7 rounded-sm px-1.5 text-xs" value="material"><Layers3 />Material</TabsTrigger>
          </TabsList>
          <TabsContent value="solid" class="fill-fields">
            {#if selectionMode === 'solid'}{@render fillColor('Color')}{/if}
          </TabsContent>
          <TabsContent value="gradient" class="fill-fields">
            {#if selectionMode === 'gradient'}{#key selected}
              {@render fillColor('Start color')}
              <ColorField label="End color" color={fill.end} mixed={hasMixed('end')} {format} onpreview={(end) => editFill({ end }, false)} oncommit={(end) => editFill({ end })} />
            {/key}{/if}
          </TabsContent>
          <TabsContent value="material" class="fill-fields">
            {#if selectionMode === 'material'}{@render fillColor('Base color')}{/if}
          </TabsContent>
        </Tabs>
        {#if selectionMode === 'mixed'}{@render fillColor('Color')}{/if}
        {#if selectionMode === 'material' || selectionMode === 'gradient'}
          <div class="effect-ranges">
            <Range label="Direction" value={fill.angle} mixed={hasMixed('angle')} max={360} suffix="°" oninput={(angle) => editFill({ angle }, false)} oncommit={(angle) => editFill({ angle })} />
            <Range label="Intensity" value={fill.intensity} mixed={hasMixed('intensity')} oninput={(intensity) => editFill({ intensity }, false)} oncommit={(intensity) => editFill({ intensity })} />
          </div>
        {/if}
      </section>
      <section class="inspector-section">
        <div class="section-heading"><h3 class="section-title">{selectedNode.children ? 'Group finishes' : 'Layer finishes'}</h3>{#if selectionMode === 'material'}<button class="text-button" onclick={() => editFill({ mode: 'solid' })}>Clear finish</button>{/if}</div>
        <div class="materials">
          {#each materialNames as material}
            <button class="material" aria-pressed={selectionMode === 'material' && !hasMixed('material') && fill.material === material} onclick={() => editFill({ mode: 'material', material, finish: undefined })}>
              <span class="material-swatch" style:--surface={`linear-gradient(115deg, ${materials[material].colors.join(', ')})`} data-material={material}></span>
              <span>{material}</span>
            </button>
          {/each}
        </div>
      </section>
      <section class="inspector-section">
        <h3 class="section-title">Artboard</h3>
        <div class="artboard-controls">
          <div>
            <div class="field-label">Background</div>
            <div class="backgrounds">
              {#each [['#ffffff', 'White'], ['#000000', 'Black'], ['transparent', 'Clear'], ['custom', 'Custom']] as [value, label]}
                <button class="background" aria-label={`${label === 'Clear' ? 'Transparent' : label} background`} aria-pressed={design.background === value} onclick={() => edit({ background: value })}>
                  <span class="background-swatch" class:checker={value === 'transparent'} style:background-color={value === 'custom' ? design.custom : value}></span><span>{label}</span>
                </button>
              {/each}
            </div>
          </div>
          {#if design.background === 'custom'}<ColorField label="Custom background" color={design.custom} onpreview={(custom) => edit({ custom }, false)} oncommit={(custom) => edit({ custom })} />{/if}
          <Range label="Logo size" value={design.size} min={10} max={100} oninput={(size) => edit({ size }, false)} oncommit={(size) => edit({ size })} />
        </div>
      </section>
      <details class="inspector-section property-details">
        <summary>Opacity &amp; stroke</summary>
        <div class="property-ranges">
          <Range label={selectedNode.children ? 'Group opacity' : 'Layer opacity'} value={fill.opacity ?? 100} mixed={hasMixed('opacity', 100)} oninput={(opacity) => editFill({ opacity }, false)} oncommit={(opacity) => editFill({ opacity })} />
          <Range label="Stroke width" value={fill.strokeWidth ?? 0} mixed={hasMixed('strokeWidth', 0)} min={0} max={12} suffix="" oninput={(strokeWidth) => editFill({ strokeWidth }, false)} oncommit={(strokeWidth) => editFill({ strokeWidth })} />
        </div>
        {#if selectedFills.some((item) => item.strokeWidth)}<ColorField label="Stroke color" color={fill.stroke ?? '#292929'} mixed={hasMixed('stroke', '#292929')} onpreview={(stroke) => editFill({ stroke }, false)} oncommit={(stroke) => editFill({ stroke })} />{/if}
      </details>
    {/if}
    </div>
  </aside>
</div>

{#snippet fillColor(label: string)}
  {#key selected}
    <ColorField {label} color={fill.color} mixed={hasMixed('color')} bind:format showFormat
      onpreview={(color) => editFill({ color }, false)} oncommit={(color) => editFill({ color })} />
  {/key}
{/snippet}

{#snippet layerRow(node: LogoNode)}
  {#if node.children}
    {@const open = openGroups.includes(node.id)}
    <div class="layer-group">
      <div class="group-row" class:chosen={selected === node.id}>
        <button class="group-toggle" aria-label={`${open ? 'Collapse' : 'Expand'} ${node.name}`} aria-expanded={open} onclick={() => toggleGroup(node.id)}>
          {#if open}<ChevronDown size={13} />{:else}<ChevronRight size={13} />{/if}
        </button>
        <button class="group-select" aria-pressed={selected === node.id} onclick={() => selectLayer(node.id)}>
          <Layers3 size={14} /><span>{node.name}</span><small aria-hidden="true">{node.pathIds.length}</small>
        </button>
      </div>
      {#if open}
        <div class="group-children" role="group" aria-label={node.name}>
          {#each node.children as child (child.id)}
            {@render layerRow(child)}
          {/each}
        </div>
      {/if}
    </div>
  {:else}
    <button class="layer-row" class:chosen={selected === node.id} aria-pressed={selected === node.id} onclick={() => selectLayer(node.id)}>
      <span class="layer-dot"></span><span>{node.name}</span><span class="layer-swatch" style:background={design.fills[node.id].color}></span>
    </button>
  {/if}
{/snippet}

<footer class="statusbar">
  <span><span class="status-dot"></span><span aria-live="polite">{status || 'Ready'}</span></span>
  <span>SVG artwork <span class="status-divider"></span> {layerCount} editable paths</span>
</footer>

<dialog bind:this={exportDialog} aria-labelledby="export-title">
  <form onsubmit={download}>
    <div class="dialog-header"><h2 id="export-title">Export logo</h2><Button size="icon" aria-label="Close export" onclick={() => exportDialog.close()}><X /></Button></div>
    <div class="dimensions">
      <label class="dialog-field">Export preset<select aria-label="Export preset" value={exportProfile} onchange={(event) => changeExportProfile(event.currentTarget.value)}>
        <option>Custom</option><option>Web / website</option><option>Social</option><option>Print</option><option>Signage preview</option><option>Stamp preview</option>
      </select></label>
      <label class="dialog-field">Artwork<select aria-label="Artwork" bind:value={exportKind} onchange={() => { exportProfile = 'Custom'; }}>
        <option value="art">Logo design</option>{#each sceneKeys as key}<option value={key}>{scenes[key].label} mockup</option>{/each}
      </select></label>
    </div>
    {#if exportKind === 'art'}
      <div class="dimensions">
        <label class="dialog-field">Composition<select aria-label="Composition" bind:value={exportComposition}>
          <option value="Current">Use current lockup</option><option value="Separate">Logo only · keep name separate</option><option value="Combined">Export combined composition</option>
        </select></label>
        <label class="dialog-field">Background<select aria-label="Background" bind:value={exportBackground}>
          <option value="transparent">Transparent</option><option value="#ffffff">White</option><option value="#171717">Dark</option><option value="Current">Current artboard</option>
        </select></label>
      </div>
    {/if}
    <div class="dimensions">
      {#if exportKind === 'art'}<label class="dialog-field">Format<select aria-label="Format" bind:value={output}><option>SVG</option><option>PNG</option><option>WebP</option></select></label>
      {:else}<label class="dialog-field">Format<input value="PNG" readonly /></label>{/if}
      <label class="dialog-field">Size<select aria-label="Size" value={exportSize} onchange={(event) => changeExportSize(event.currentTarget.value)}><option>Small</option><option>Medium</option><option>Large</option><option>Custom</option></select></label>
    </div>
    <div class="dimensions">
      <label class="dialog-field">Width (px)<input type="number" min="1" max="8192" step="1" required bind:value={width} oninput={() => exportSize = 'Custom'} /></label>
      <label class="dialog-field">Height (px)<input type="number" min="1" max="8192" step="1" required bind:value={height} oninput={() => exportSize = 'Custom'} /></label>
    </div>
    <p class="dialog-note">The logo keeps its proportions and is centered in the output.</p>
    {#if exportError}<p class="error" role="alert">{exportError}</p>{/if}
    <div class="dialog-actions"><Button variant="outline" onclick={() => exportDialog.close()}>Cancel</Button><Button variant="default" type="submit" disabled={exporting}><ArrowDownToLine />{exporting ? 'Exporting…' : `Download ${exportKind === 'art' ? output : 'PNG'}`}</Button></div>
  </form>
</dialog>

<dialog bind:this={paletteDialog} aria-labelledby="palette-title">
  <form onsubmit={savePalette}>
    <div class="dialog-header"><h2 id="palette-title">Save palette</h2><Button size="icon" aria-label="Close palette" onclick={() => paletteDialog.close()}><X /></Button></div>
    <div class="palette-colors">
      {#each paletteDraft as color, i}
        <ColorField label={['Primary', 'Midtone', 'Light'][i]} {color}
          onpreview={(next) => paletteDraft[i] = next} oncommit={(next) => paletteDraft[i] = next} />
      {/each}
    </div>
    <label class="dialog-field">Palette name<input required maxlength="32" placeholder="e.g. Coastal stone" bind:value={saveName} /></label>
    {#if saveError}<p class="error" role="alert">{saveError}</p>{/if}
    <div class="dialog-actions"><Button variant="outline" onclick={() => paletteDialog.close()}>Cancel</Button><Button variant="default" type="submit"><Check />Save palette</Button></div>
  </form>
</dialog>

<dialog bind:this={libraryDialog} aria-labelledby="library-title">
  <form onsubmit={saveLibrary}>
    <div class="dialog-header"><h2 id="library-title">{libraryType === 'project' ? 'Projects' : 'Save custom style'}</h2><Button size="icon" aria-label="Close library" onclick={() => libraryDialog.close()}><X /></Button></div>
    {#if libraryType === 'project' && projects.length}
      <div class="project-list" aria-label="Saved projects">
        {#each projects as project (project.name)}
          <button type="button" onclick={() => openProject(project)}><FolderOpen size={15} />{project.name}<ChevronRight size={13} /></button>
        {/each}
      </div>
    {/if}
    <label class="dialog-field">{libraryType === 'project' ? 'New project name' : 'Style name'}
      <input required maxlength="60" placeholder={libraryType === 'project' ? 'e.g. Reception signage' : 'e.g. Adriatic graphite'} bind:value={libraryName} />
    </label>
    {#if libraryError}<p class="error" role="alert">{libraryError}</p>{/if}
    <div class="dialog-actions"><Button variant="outline" onclick={() => libraryDialog.close()}>Cancel</Button><Button variant="default" type="submit"><Check />{libraryType === 'project' ? 'Save project' : 'Save style'}</Button></div>
  </form>
</dialog>

{#snippet SlidersIcon()}
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M4 7h6m4 0h6M4 17h10m4 0h2M10 4v6m4 4v6"/></svg>
{/snippet}
