<script lang="ts" module>
  export interface ChartSegment {
    label: string;
    value: number;
    color: string;
  }
</script>

<script lang="ts">
  /** Pure-CSS donut chart built with a conic-gradient. */
  let {
    segments = [],
    centerValue,
    centerLabel,
    size = 160
  }: {
    segments?: ChartSegment[];
    centerValue?: string | number;
    centerLabel?: string;
    size?: number;
  } = $props();

  /** Builds e.g. "conic-gradient(#c62828 0% 25%, #ef6c00 25% 60%, ...)". */
  const gradient = $derived.by(() => {
    const total = segments.reduce((sum, s) => sum + s.value, 0);
    if (!total) {
      return 'conic-gradient(var(--track) 0% 100%)';
    }
    let start = 0;
    const stops = segments.map(s => {
      const end = start + (s.value / total) * 100;
      const stop = `${s.color} ${start.toFixed(2)}% ${end.toFixed(2)}%`;
      start = end;
      return stop;
    });
    return `conic-gradient(${stops.join(', ')})`;
  });
</script>

<div class="donut" style:width="{size}px" style:height="{size}px" style:background={gradient}>
  <div class="donut-hole">
    <span class="donut-value">{centerValue}</span>
    <span class="donut-label">{centerLabel}</span>
  </div>
</div>

<style>
  .donut {
    border-radius: 50%;
    position: relative;
    flex-shrink: 0;
  }
  .donut-hole {
    position: absolute;
    inset: 22%;
    top: 22%; left: 22%; right: 22%; bottom: 22%;
    background: var(--surface);
    border-radius: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
  }
  .donut-value { font-size: 26px; font-weight: 700; color: var(--text-strong); }
  .donut-label { font-size: 11px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
</style>
