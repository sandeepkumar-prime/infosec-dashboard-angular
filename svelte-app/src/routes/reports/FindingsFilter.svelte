<script lang="ts">
  import { FINDING_STATUSES, SEVERITIES, type FindingFilter } from '../../lib/models';
  import { DEFAULT_FILTER } from '../../lib/services/finding-query';

  /**
   * Filter form (Angular: template-driven ngModel form). Works on a local copy
   * of the filter and emits the whole filter object on every change.
   */
  let {
    filter,
    onfilterchange,
    onreset
  }: {
    filter: FindingFilter;
    onfilterchange?: (filter: FindingFilter) => void;
    onreset?: () => void;
  } = $props();

  let model = $state<FindingFilter>({ ...DEFAULT_FILTER });
  let searchInput: HTMLInputElement;

  // Angular ngOnChanges: re-copy the input whenever the parent's filter changes.
  $effect.pre(() => {
    model = { ...filter };
  });

  const hasActiveFilters = $derived(
    !!model.search || model.severity !== 'All' || model.status !== 'All' || model.overdueOnly
  );

  function update(patch: Partial<FindingFilter>) {
    model = { ...model, ...patch };
    onfilterchange?.({ ...model });
  }

  function clearSearch() {
    update({ search: '' });
    searchInput.focus();
  }

  /** Keyboard shortcut: "/" focuses the search box (unless already typing). */
  function onKeydown(event: KeyboardEvent) {
    const target = event.target as HTMLElement | null;
    const typing = !!target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
    if (event.key === '/' && !typing) {
      event.preventDefault();
      searchInput.focus();
    }
  }
</script>

<svelte:document onkeydown={onKeydown} />

<form class="filters" novalidate onsubmit={e => { e.preventDefault(); onfilterchange?.({ ...model }); }}>
  <div class="field search-field">
    <label for="search">Search</label>
    <div class="search-box">
      <input
        id="search"
        bind:this={searchInput}
        type="text"
        name="search"
        placeholder="ID, title, asset, owner or domain  ( / )"
        autocomplete="off"
        value={model.search}
        oninput={e => update({ search: e.currentTarget.value })}
      />
      {#if model.search}
        <button type="button" class="clear" aria-label="Clear search" onclick={clearSearch}>×</button>
      {/if}
    </div>
  </div>
  <div class="field">
    <label for="severity">Severity</label>
    <select
      id="severity"
      name="severity"
      value={model.severity}
      onchange={e => update({ severity: e.currentTarget.value as FindingFilter['severity'] })}
    >
      <option value="All">All severities</option>
      {#each SEVERITIES as s (s)}
        <option value={s}>{s}</option>
      {/each}
    </select>
  </div>
  <div class="field">
    <label for="status">Status</label>
    <select
      id="status"
      name="status"
      value={model.status}
      onchange={e => update({ status: e.currentTarget.value as FindingFilter['status'] })}
    >
      <option value="All">All statuses</option>
      {#each FINDING_STATUSES as s (s)}
        <option value={s}>{s}</option>
      {/each}
    </select>
  </div>
  <div class="field checkbox-field">
    <label class="checkbox">
      <input
        type="checkbox"
        name="overdueOnly"
        checked={model.overdueOnly}
        onchange={e => update({ overdueOnly: e.currentTarget.checked })}
      />
      Overdue only
    </label>
  </div>
  <div class="field actions">
    <button type="button" class="btn btn-secondary" disabled={!hasActiveFilters} onclick={() => onreset?.()}>Reset filters</button>
  </div>
</form>
