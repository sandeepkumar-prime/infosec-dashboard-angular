<script lang="ts">
  /** Horizontal CSS progress bar. `value` and `max` produce the fill width. */
  let {
    value = 0,
    max = 100,
    color = 'var(--accent)',
    height = 8
  }: { value?: number; max?: number; color?: string; height?: number } = $props();

  const percent = $derived(max ? Math.max(0, Math.min(100, (value / max) * 100)) : 0);
</script>

<div class="track" style:height="{height}px">
  <div class="fill" style:width="{percent}%" style:background={color}></div>
</div>

<style>
  .track { width: 100%; background: var(--track); border-radius: 999px; overflow: hidden; }
  .fill { height: 100%; border-radius: 999px; transition: width 0.4s ease; }
</style>
