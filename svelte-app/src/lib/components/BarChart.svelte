<script lang="ts" module>
  export interface BarSeries {
    name: string;
    color: string;
  }

  export interface BarGroup {
    label: string;
    values: number[]; // one value per series, same order as `series`
  }
</script>

<script lang="ts">
  /** Grouped vertical bar chart rendered with flexbox and percentage heights. */
  let {
    series = [],
    groups = [],
    height = 180
  }: { series?: BarSeries[]; groups?: BarGroup[]; height?: number } = $props();

  const maxValue = $derived(Math.max(0, ...groups.flatMap(g => g.values)));
  const barHeight = (value: number) => (maxValue ? (value / maxValue) * 100 : 0);
</script>

<div class="chart">
  <div class="plot" style:height="{height}px">
    {#each groups as group (group.label)}
      <div class="group">
        <div class="bars">
          {#each group.values as value, i}
            <div
              class="bar"
              style:height="{barHeight(value)}%"
              style:background={series[i]?.color}
              title="{series[i]?.name}: {value}"
            >
              <span class="bar-value">{value}</span>
            </div>
          {/each}
        </div>
      </div>
    {/each}
  </div>
  <div class="axis">
    {#each groups as group (group.label)}
      <span class="axis-label">{group.label}</span>
    {/each}
  </div>
  <div class="legend">
    {#each series as s}
      <span class="legend-item"><span class="swatch" style:background={s.color}></span>{s.name}</span>
    {/each}
  </div>
</div>

<style>
  .plot {
    display: flex;
    align-items: flex-end;
    gap: 12px;
    border-bottom: 1px solid var(--border);
    padding-top: 18px;
  }
  .group { flex: 1; height: 100%; display: flex; align-items: flex-end; }
  .bars { display: flex; align-items: flex-end; gap: 4px; width: 100%; height: 100%; }
  .bar {
    flex: 1;
    position: relative;
    border-radius: 3px 3px 0 0;
    min-height: 2px;
    transition: height 0.4s ease;
  }
  .bar-value {
    position: absolute;
    top: -16px;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 10px;
    color: var(--text-muted);
  }
  .axis { display: flex; gap: 12px; margin-top: 6px; }
  .axis-label { flex: 1; text-align: center; font-size: 12px; color: var(--text-muted); }
  .legend { display: flex; gap: 16px; margin-top: 12px; font-size: 12px; color: var(--text); }
  .legend-item { display: inline-flex; align-items: center; gap: 6px; }
  .swatch { width: 10px; height: 10px; border-radius: 2px; display: inline-block; }
</style>
