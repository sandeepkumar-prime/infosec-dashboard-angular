import { config as appConfig, type AppConfig } from '../config';
import {
  ASSET_CATEGORIES,
  MONTHLY_TRENDS,
  SECURITY_ALERTS,
  SECURITY_DOMAINS,
  SECURITY_FINDINGS,
  SECURITY_INCIDENTS
} from '../mock-data';
import {
  SEVERITIES,
  type AssetCategory,
  type DashboardSummary,
  type DomainSummary,
  type Finding,
  type FindingStatus,
  type MonthlyTrend,
  type SecurityAlert,
  type SecurityIncident,
  type SeverityCount
} from '../models';

/** Statuses that count as an "open risk". */
export const OPEN_STATUSES: FindingStatus[] = ['Open', 'In Progress'];

/**
 * Central store for all security data (Angular: SecurityDataService with
 * BehaviorSubjects). Findings and alerts are `$state`, replaced immutably, so
 * a status update on Reports is reflected on the Dashboard immediately.
 * Derived values are plain methods; read them inside `$derived` in components.
 */
export class SecurityDataStore {
  // Deep copy so the mock constants are never mutated.
  findings = $state<Finding[]>(structuredClone(SECURITY_FINDINGS));
  alerts = $state<SecurityAlert[]>(structuredClone(SECURITY_ALERTS));

  private readonly config: AppConfig;

  constructor(config: AppConfig = appConfig) {
    this.config = config;
  }

  // ---------------------------------------------------------------- findings

  getFindingById(id: string): Finding | undefined {
    return this.findings.find(f => f.id === id);
  }

  isOpen(finding: Finding): boolean {
    return OPEN_STATUSES.includes(finding.status);
  }

  /** A finding is overdue when it is still open and its due date is before the reference date. */
  isOverdue(finding: Finding): boolean {
    const today = this.config.referenceDate.substring(0, 10);
    return this.isOpen(finding) && finding.dueDate < today;
  }

  /**
   * Updates the status of a finding and appends an entry to its history.
   * Returns the updated finding, or undefined if the id is unknown.
   */
  updateFindingStatus(id: string, status: FindingStatus, comment: string): Finding | undefined {
    let updated: Finding | undefined;
    const now = new Date().toISOString();
    this.findings = this.findings.map(f => {
      if (f.id !== id) {
        return f;
      }
      updated = {
        ...f,
        status,
        lastUpdated: now,
        history: [...f.history, { date: now, status, comment: comment.trim(), updatedBy: this.config.currentUser }]
      };
      return updated;
    });
    return updated;
  }

  // ------------------------------------------------------------------ alerts

  getRecentAlerts(limit: number): SecurityAlert[] {
    return [...this.alerts].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, limit);
  }

  acknowledgeAlert(id: string): void {
    this.alerts = this.alerts.map(a => (a.id === id ? { ...a, acknowledged: true } : a));
  }

  // ------------------------------------------------------------ static data

  getIncidents(): SecurityIncident[] {
    return SECURITY_INCIDENTS;
  }

  getAssetCategories(): AssetCategory[] {
    return ASSET_CATEGORIES;
  }

  getMonthlyTrends(): MonthlyTrend[] {
    return MONTHLY_TRENDS;
  }

  // ------------------------------------------------------- derived (dashboard)

  getDashboardSummary(): DashboardSummary {
    const open = this.findings.filter(f => this.isOpen(f));
    const openBySeverity = { Critical: 0, High: 0, Medium: 0, Low: 0 };
    open.forEach(f => openBySeverity[f.severity]++);

    const totalAssets = ASSET_CATEGORIES.reduce((sum, c) => sum + c.count, 0);
    const monitoredAssets = ASSET_CATEGORIES.reduce((sum, c) => sum + c.monitored, 0);
    const postureScore = Math.round(
      SECURITY_DOMAINS.reduce((sum, d) => sum + d.score, 0) / SECURITY_DOMAINS.length
    );

    return {
      totalAssets,
      monitoredAssets,
      coverage: monitoredAssets / totalAssets,
      openBySeverity,
      openFindings: open.length,
      openIncidents: SECURITY_INCIDENTS.filter(i => i.status !== 'Closed').length,
      resolvedIssues: this.findings.filter(f => f.status === 'Resolved').length,
      overdueFindings: open.filter(f => this.isOverdue(f)).length,
      postureScore
    };
  }

  /** Distribution of OPEN findings by severity. */
  getSeverityDistribution(): SeverityCount[] {
    const open = this.findings.filter(f => this.isOpen(f));
    const total = open.length;
    return SEVERITIES.map(severity => {
      const count = open.filter(f => f.severity === severity).length;
      return { severity, count, percent: total ? count / total : 0 };
    });
  }

  getDomainSummaries(): DomainSummary[] {
    return SECURITY_DOMAINS.map(d => ({
      ...d,
      openFindings: this.findings.filter(f => f.domain === d.name && this.isOpen(f)).length
    }));
  }
}

/** App-wide singleton (Angular: providedIn: 'root'). */
export const securityData = new SecurityDataStore();
