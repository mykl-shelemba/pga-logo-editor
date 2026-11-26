<script lang="ts">
  let { label, value, min = 0, max = 100, step = 1, suffix = '%', mixed = false, oninput, oncommit }:
    { label: string; value: number; min?: number; max?: number; step?: number; suffix?: string; mixed?: boolean; oninput: (value: number) => void; oncommit: (value: number) => void } = $props();
</script>

<label class="range">
  <span class="field-label">{label}<output>{mixed ? 'Mixed' : value + suffix}</output></span>
  <input type="range" aria-label={label} aria-valuetext={mixed ? 'Mixed values' : undefined} {min} {max} {step} {value} style:--progress={`${(value - min) * 100 / (max - min)}%`}
    oninput={(event) => oninput(event.currentTarget.valueAsNumber)}
    onchange={(event) => oncommit(event.currentTarget.valueAsNumber)} />
</label>
