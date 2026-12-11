import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_APP_CONFIG } from '../lib/config';
import { SecurityDataStore } from '../lib/services/security-data.svelte';

// Port of core/services/security-data.service.spec.ts
describe('SecurityDataStore', () => {
  let service: SecurityDataStore;

  beforeEach(() => {
    service = new SecurityDataStore(DEFAULT_APP_CONFIG);
  });

  it('loads 30 findings from mock data', () => {
    expect(service.findings.length).toBe(30);
  });

  it('computes dashboard KPIs from mock data', () => {
    const s = service.getDashboardSummary();
    expect(s.totalAssets).toBe(3427);
    expect(s.monitoredAssets).toBe(3309);
    expect(s.openBySeverity).toEqual({ Critical: 4, High: 6, Medium: 7, Low: 4 });
    expect(s.openFindings).toBe(21);
    expect(s.openIncidents).toBe(5);
    expect(s.resolvedIssues).toBe(6);
    expect(s.overdueFindings).toBe(4);
    expect(s.postureScore).toBe(75);
  });

  it('computes severity distribution of open findings', () => {
    const dist = service.getSeverityDistribution();
    expect(dist.map(d => d.count)).toEqual([4, 6, 7, 4]);
    expect(dist[2].percent).toBeCloseTo(7 / 21, 5);
  });

  it('flags overdue findings relative to the reference date', () => {
    const overdue = service.findings.filter(f => service.isOverdue(f)).map(f => f.id);
    expect(overdue).toEqual(['F-1001', 'F-1006', 'F-1013', 'F-1020']);
  });

  it('updates finding status, appends history and refreshes KPIs', () => {
    const updated = service.updateFindingStatus('F-1001', 'Resolved', 'Patched Struts to latest')!;
    expect(updated.status).toBe('Resolved');
    expect(updated.history.length).toBe(2);
    expect(updated.history[1].comment).toBe('Patched Struts to latest');

    const s = service.getDashboardSummary();
    expect(s.openBySeverity.Critical).toBe(3);
    expect(s.resolvedIssues).toBe(7);
    expect(s.overdueFindings).toBe(3);
  });

  it('returns undefined when updating an unknown finding', () => {
    expect(service.updateFindingStatus('F-9999', 'Resolved', 'nothing here')).toBeUndefined();
  });

  it('returns the 6 most recent alerts and acknowledges one', () => {
    const ids = service.getRecentAlerts(6).map(a => a.id);
    expect(ids).toEqual(['ALT-9921', 'ALT-9919', 'ALT-9914', 'ALT-9908', 'ALT-9902', 'ALT-9897']);

    service.acknowledgeAlert('ALT-9921');
    expect(service.getRecentAlerts(1)[0].acknowledged).toBe(true);
  });
});
