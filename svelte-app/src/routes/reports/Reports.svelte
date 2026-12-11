<script lang="ts">
  import Panel from '../../lib/components/Panel.svelte';
  import {
    FINDING_STATUSES,
    SEVERITIES,
    type Finding,
    type FindingFilter,
    type FindingStatus,
    type Severity,
    type SortColumn,
    type SortState
  } from '../../lib/models';
  import { navigate, router } from '../../lib/router.svelte';
  import { downloadCsv } from '../../lib/services/csv-export';
  import { DEFAULT_FILTER, DEFAULT_SORT, findingQuery } from '../../lib/services/finding-query';
  import { showToast } from '../../lib/services/notifications.svelte';
  import { securityData } from '../../lib/services/security-data.svelte';
  import FindingDetail from './FindingDetail.svelte';
  import FindingsFilter from './FindingsFilter.svelte';
  import FindingsTable from './FindingsTable.svelte';

  /** Page 2 - Security Reports (container component). */
  let { findingId }: { findingId?: string } = $props();

  let filter = $state<FindingFilter>({ ...DEFAULT_FILTER });
  let sort = $state<SortState>({ ...DEFAULT_SORT });

  const rows = $derived(findingQuery.apply(securityData.findings, filter, sort));
  const total = $derived(securityData.findings.length);

  // Query params (e.g. dashboard drill-down) fully define the filter. Keyed on the
  // query string only, so opening/closing the drawer keeps the user's filters.
  $effect.pre(() => {
    const params = new URLSearchParams(router.search);
    const severity = params.get('severity') as Severity;
    const status = params.get('status') as FindingStatus;
    filter = {
      ...DEFAULT_FILTER,
      severity: SEVERITIES.includes(severity) ? severity : 'All',
      status: FINDING_STATUSES.includes(status) ? status : 'All',
      overdueOnly: params.get('overdue') === 'true'
    };
  });

  function onResetFilters() {
    filter = { ...DEFAULT_FILTER };
    // Drop drill-down query params so the URL matches the cleared filters.
    navigate(router.path);
  }

  const onSortChange = (column: SortColumn) => (sort = findingQuery.nextSort(sort, column));

  const onSelect = (finding: Finding) => navigate('/reports/' + encodeURIComponent(finding.id) + router.search);

  function exportCsv() {
    if (!rows.length) {
      showToast('No findings to export', 'error');
      return;
    }
    const fileName = downloadCsv(rows);
    showToast(`Exported ${rows.length} findings to ${fileName}`, 'success');
  }
</script>

<div class="page-header">
  <div>
    <h1 class="page-title">Security Reports</h1>
    <p class="page-subtitle">Detailed register of security findings across all domains</p>
  </div>
  <button type="button" class="btn btn-primary" onclick={exportCsv}>⭳ Export CSV</button>
</div>

<Panel>
  <FindingsFilter {filter} onfilterchange={next => (filter = { ...next })} onreset={onResetFilters} />

  <div class="result-count">
    Showing <strong>{rows.length}</strong> of {total} findings
  </div>

  <FindingsTable findings={rows} {sort} selectedId={findingId ?? null} onsortchange={onSortChange} onrowselect={onSelect} />
</Panel>

<!-- Child route: finding detail drawer -->
{#if findingId}
  <FindingDetail id={findingId} />
{/if}
