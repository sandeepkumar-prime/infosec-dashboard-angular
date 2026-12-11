<script lang="ts">
  import { severityHighlight } from '../../lib/actions';
  import SeverityBadge from '../../lib/components/SeverityBadge.svelte';
  import StatusBadge from '../../lib/components/StatusBadge.svelte';
  import { formatDate, formatNumber, truncate } from '../../lib/format';
  import type { Finding, SortColumn, SortState } from '../../lib/models';
  import { securityData } from '../../lib/services/security-data.svelte';

  interface ColumnDef {
    key: SortColumn;
    label: string;
    cssClass?: string;
  }

  /** Presentational table: renders rows, reports sort and selection events. */
  let {
    findings = [],
    sort,
    selectedId = null,
    onsortchange,
    onrowselect
  }: {
    findings?: Finding[];
    sort?: SortState;
    selectedId?: string | null;
    onsortchange?: (column: SortColumn) => void;
    onrowselect?: (finding: Finding) => void;
  } = $props();

  const columns: ColumnDef[] = [
    { key: 'id', label: 'ID', cssClass: 'col-id' },
    { key: 'title', label: 'Finding' },
    { key: 'severity', label: 'Severity' },
    { key: 'status', label: 'Status' },
    { key: 'domain', label: 'Domain' },
    { key: 'cvssScore', label: 'CVSS', cssClass: 'col-num' },
    { key: 'discoveredOn', label: 'Discovered' },
    { key: 'dueDate', label: 'Due Date' }
  ];

  function sortIndicator(column: SortColumn): string {
    if (!sort || sort.column !== column) {
      return '↕';
    }
    return sort.direction === 'asc' ? '▲' : '▼';
  }

  function ariaSort(column: SortColumn): 'none' | 'ascending' | 'descending' {
    if (!sort || sort.column !== column) {
      return 'none';
    }
    return sort.direction === 'asc' ? 'ascending' : 'descending';
  }
</script>

<div class="table-wrap">
  <table class="table findings-table">
    <thead>
      <tr>
        {#each columns as col (col.key)}
          <th
            class={col.cssClass}
            class:sorted={sort?.column === col.key}
            aria-sort={ariaSort(col.key)}
            onclick={() => onsortchange?.(col.key)}
          >
            {col.label} <span class="sort-indicator">{sortIndicator(col.key)}</span>
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each findings as finding, i (finding.id)}
        {@const overdue = securityData.isOverdue(finding)}
        <tr
          use:severityHighlight={finding.severity}
          class:odd={i % 2 === 1}
          class:selected={finding.id === selectedId}
          onclick={() => onrowselect?.(finding)}
        >
          <td class="col-id mono">{finding.id}</td>
          <td class="col-title">
            <div class="title">{truncate(finding.title, 48)}</div>
            <div class="sub">{finding.asset} · {finding.owner}</div>
          </td>
          <td><SeverityBadge severity={finding.severity} /></td>
          <td><StatusBadge status={finding.status} /></td>
          <td>{finding.domain}</td>
          <td class="col-num">{formatNumber(finding.cvssScore, 1, 1)}</td>
          <td>{formatDate(finding.discoveredOn, 'dd MMM yyyy')}</td>
          <td class:overdue>
            {formatDate(finding.dueDate, 'dd MMM yyyy')}
            {#if overdue}<span class="overdue-tag">Overdue</span>{/if}
          </td>
        </tr>
      {:else}
        <tr>
          <td colspan={columns.length} class="empty-state">No findings match the current filters.</td>
        </tr>
      {/each}
    </tbody>
  </table>
</div>
