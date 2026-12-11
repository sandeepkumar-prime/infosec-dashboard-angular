<script lang="ts">
  import ProgressBar from '../../lib/components/ProgressBar.svelte';
  import { formatNumber, formatPercent } from '../../lib/format';
  import type { AssetCategory } from '../../lib/models';

  let { categories = [] }: { categories?: AssetCategory[] } = $props();

  const coverage = (c: AssetCategory) => (c.count ? c.monitored / c.count : 0);
  /** Categories below 95% monitoring coverage are flagged. */
  const isBelowTarget = (c: AssetCategory) => coverage(c) < 0.95;
</script>

{#each categories as category (category.category)}
  <div class="asset-row">
    <div class="asset-head">
      <span class="asset-name">{category.category}</span>
      <span class="asset-count">
        {formatNumber(category.monitored)} / {formatNumber(category.count)}
        <span class="asset-pct" class:below={isBelowTarget(category)}>{formatPercent(coverage(category), 1, 1)}</span>
      </span>
    </div>
    <ProgressBar
      value={category.monitored}
      max={category.count}
      color={isBelowTarget(category) ? 'var(--sev-high)' : 'var(--accent)'}
    />
  </div>
{/each}
<p class="asset-note">Target coverage: 95%. Categories below target are highlighted.</p>

<style>
  .asset-row { margin-bottom: 12px; }
  .asset-head { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px; }
  .asset-name { font-weight: 600; color: var(--text-strong); }
  .asset-count { color: var(--text-muted); }
  .asset-pct { margin-left: 8px; font-weight: 700; color: var(--success); }
  .asset-pct.below { color: var(--sev-high); }
  .asset-note { font-size: 11px; color: var(--text-muted); margin: 4px 0 0; }
</style>
