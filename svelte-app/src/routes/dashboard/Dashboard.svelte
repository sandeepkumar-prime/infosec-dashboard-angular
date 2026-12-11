<script lang="ts">
  import { scoreColor } from '../../lib/actions';
  import Panel from '../../lib/components/Panel.svelte';
  import SeverityBadge from '../../lib/components/SeverityBadge.svelte';
  import StatCard from '../../lib/components/StatCard.svelte';
  import { formatDate, formatNumber, formatPercent, truncate } from '../../lib/format';
  import type { SecurityAlert, Severity } from '../../lib/models';
  import { link, navigate, queryString } from '../../lib/router.svelte';
  import { showToast } from '../../lib/services/notifications.svelte';
  import { securityData } from '../../lib/services/security-data.svelte';
  import AssetCoverage from './AssetCoverage.svelte';
  import DomainOverview from './DomainOverview.svelte';
  import IncidentTrend from './IncidentTrend.svelte';
  import RecentAlerts from './RecentAlerts.svelte';
  import RiskDistribution from './RiskDistribution.svelte';

  /** Page 1 - Security Dashboard (container component). */
  const RECENT_ALERT_LIMIT = 6;

  const summary = $derived(securityData.getDashboardSummary());
  const distribution = $derived(securityData.getSeverityDistribution());
  const domains = $derived(securityData.getDomainSummaries());
  const alerts = $derived(securityData.getRecentAlerts(RECENT_ALERT_LIMIT));
  const trends = securityData.getMonthlyTrends();
  const assetCategories = securityData.getAssetCategories();
  const activeIncidents = securityData.getIncidents().filter(i => i.status !== 'Closed');

  /** KPI drill-down: open the Reports page pre-filtered. */
  const viewSeverity = (severity: Severity) => navigate('/reports' + queryString({ severity }));
  const viewResolved = () => navigate('/reports' + queryString({ status: 'Resolved' }));
  const viewOverdue = () => navigate('/reports' + queryString({ overdue: 'true' }));

  function onAcknowledge(alert: SecurityAlert) {
    securityData.acknowledgeAlert(alert.id);
    showToast(`Alert ${alert.id} acknowledged`, 'info');
  }
</script>

<div class="page-header">
  <div>
    <h1 class="page-title">Security Dashboard</h1>
    <p class="page-subtitle">Consolidated view of the organization's information security posture</p>
  </div>
  <div class="posture" title="Average of all security domain scores">
    <span class="posture-label">Security Posture Score</span>
    <span class="posture-value"><span use:scoreColor={summary.postureScore}>{summary.postureScore}</span><small>/100</small></span>
  </div>
</div>

<!-- KPI row -->
<div class="kpi-grid">
  <StatCard
    label="Total Assets Monitored"
    icon="🖥"
    variant="info"
    value={formatNumber(summary.monitoredAssets)}
    caption="{formatPercent(summary.coverage, 1, 1)} of {formatNumber(summary.totalAssets)} assets"
  />
  <StatCard label="Critical Risks" variant="critical" clickable value={summary.openBySeverity.Critical}
            caption="Open findings" oncardclick={() => viewSeverity('Critical')} />
  <StatCard label="High Risks" variant="high" clickable value={summary.openBySeverity.High}
            caption="Open findings" oncardclick={() => viewSeverity('High')} />
  <StatCard label="Medium Risks" variant="medium" clickable value={summary.openBySeverity.Medium}
            caption="Open findings" oncardclick={() => viewSeverity('Medium')} />
  <StatCard label="Low Risks" variant="low" clickable value={summary.openBySeverity.Low}
            caption="Open findings" oncardclick={() => viewSeverity('Low')} />
  <StatCard label="Open Incidents" icon="⚠" variant="high" value={summary.openIncidents} caption="Not yet closed" />
  <StatCard label="Resolved Issues" icon="✔" variant="success" clickable value={summary.resolvedIssues}
            caption="Findings resolved" oncardclick={viewResolved} />
</div>

{#if summary.overdueFindings > 0}
  <div class="overdue-banner">
    <span><strong>{summary.overdueFindings}</strong> open findings are past their remediation due date.</span>
    <button type="button" class="btn btn-link" onclick={viewOverdue}>Review overdue findings →</button>
  </div>
{/if}

<!-- Charts row -->
<div class="grid grid-2">
  <Panel title="Risk Distribution" subtitle="Open findings by severity">
    <RiskDistribution {distribution} total={summary.openFindings} onseverityselect={viewSeverity} />
  </Panel>
  <Panel title="Findings Trend" subtitle="Detected vs. resolved, last 6 months">
    <IncidentTrend {trends} />
  </Panel>
</div>

<!-- Domains + alerts -->
<div class="grid grid-wide">
  <Panel title="Security Domain Overview" subtitle="Control compliance score by domain">
    <DomainOverview {domains} />
  </Panel>
  <Panel title="Recent Security Alerts" subtitle="Latest events from monitoring sources">
    {#snippet actions()}
      <a href="/reports" use:link class="btn btn-link small">All findings →</a>
    {/snippet}
    <RecentAlerts {alerts} onacknowledge={onAcknowledge} />
  </Panel>
</div>

<!-- Assets + incidents -->
<div class="grid grid-2">
  <Panel title="Asset Coverage" subtitle="Monitored assets by category">
    <AssetCoverage categories={assetCategories} />
  </Panel>
  <Panel title="Active Security Incidents" subtitle="{activeIncidents.length} incidents not closed">
    <table class="table compact">
      <thead>
        <tr><th>ID</th><th>Incident</th><th>Severity</th><th>Status</th><th>Opened</th></tr>
      </thead>
      <tbody>
        {#each activeIncidents as incident (incident.id)}
          <tr>
            <td class="mono">{incident.id}</td>
            <td>{truncate(incident.title, 38)}</td>
            <td><SeverityBadge severity={incident.severity} /></td>
            <td>
              <span class="incident-status">
                {#if incident.status === 'Investigating'}
                  <span class="pill pill-blue">Investigating</span>
                {:else if incident.status === 'Contained'}
                  <span class="pill pill-green">Contained</span>
                {:else}
                  <span class="pill pill-red">{incident.status}</span>
                {/if}
              </span>
            </td>
            <td>{formatDate(incident.openedOn, 'dd MMM')}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </Panel>
</div>
