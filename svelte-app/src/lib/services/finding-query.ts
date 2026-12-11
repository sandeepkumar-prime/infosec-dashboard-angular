import { SEVERITY_RANK, type Finding, type FindingFilter, type SortColumn, type SortState } from '../models';
import { securityData, type SecurityDataStore } from './security-data.svelte';

export const DEFAULT_FILTER: FindingFilter = {
  search: '',
  severity: 'All',
  status: 'All',
  overdueOnly: false
};

export const DEFAULT_SORT: SortState = { column: 'severity', direction: 'desc' };

/**
 * Search / filter / sort logic for the findings table
 * (Angular: FindingQueryService). Free of UI concerns.
 */
export function createFindingQuery(data: Pick<SecurityDataStore, 'isOverdue'> = securityData) {
  /** Case-insensitive match against id, title, asset, owner and domain. */
  function matchesSearch(finding: Finding, search: string): boolean {
    const term = (search || '').trim().toLowerCase();
    if (!term) {
      return true;
    }
    return [finding.id, finding.title, finding.asset, finding.owner, finding.domain]
      .some(value => value.toLowerCase().includes(term));
  }

  function filter(findings: Finding[], f: FindingFilter): Finding[] {
    return findings.filter(item =>
      matchesSearch(item, f.search) &&
      (f.severity === 'All' || item.severity === f.severity) &&
      (f.status === 'All' || item.status === f.status) &&
      (!f.overdueOnly || data.isOverdue(item))
    );
  }

  function compare(a: Finding, b: Finding, column: SortColumn): number {
    switch (column) {
      case 'severity':
        return SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
      case 'cvssScore':
        return a.cvssScore - b.cvssScore;
      default:
        return String(a[column]).localeCompare(String(b[column]));
    }
  }

  /** Returns a new sorted array. Ties are always broken by id ascending. */
  function sort(findings: Finding[], s: SortState): Finding[] {
    const factor = s.direction === 'asc' ? 1 : -1;
    return [...findings].sort((a, b) => {
      const result = compare(a, b, s.column);
      return result !== 0 ? result * factor : a.id.localeCompare(b.id);
    });
  }

  function apply(findings: Finding[], f: FindingFilter, s: SortState): Finding[] {
    return sort(filter(findings, f), s);
  }

  /** Clicking the active column toggles direction; a new column starts ascending. */
  function nextSort(current: SortState, column: SortColumn): SortState {
    if (current.column === column) {
      return { column, direction: current.direction === 'asc' ? 'desc' : 'asc' };
    }
    return { column, direction: 'asc' };
  }

  return { matchesSearch, filter, sort, apply, nextSort };
}

export const findingQuery = createFindingQuery();
