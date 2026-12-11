<script lang="ts">
  import BarChart, { type BarGroup, type BarSeries } from '../../lib/components/BarChart.svelte';
  import type { MonthlyTrend } from '../../lib/models';

  let { trends = [] }: { trends?: MonthlyTrend[] } = $props();

  const series: BarSeries[] = [
    { name: 'Detected', color: '#3f6fb5' },
    { name: 'Resolved', color: '#2ec4b6' }
  ];

  const groups: BarGroup[] = $derived(trends.map(t => ({ label: t.month, values: [t.detected, t.resolved] })));

  /** Detected minus resolved across all months (positive = backlog growing). */
  const netChange = $derived(trends.reduce((sum, t) => sum + t.detected - t.resolved, 0));
</script>

<BarChart {series} {groups} />
<p class="trend-summary">
  Net change over period:
  <strong class:text-good={netChange <= 0} class:text-bad={netChange > 0}>
    {netChange > 0 ? '+' : ''}{netChange} findings
  </strong>
</p>

<style>
  .trend-summary { margin: 12px 0 0; font-size: 13px; color: var(--text-muted); }
  .text-good { color: var(--success); }
  .text-bad { color: var(--sev-critical); }
</style>
