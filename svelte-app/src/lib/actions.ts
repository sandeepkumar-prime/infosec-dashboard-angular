import type { Severity } from './models';

/** Thresholds shared by all score visualisations. */
export function scoreLevel(score: number): 'good' | 'fair' | 'poor' {
  if (score >= 80) {
    return 'good';
  }
  return score >= 65 ? 'fair' : 'poor';
}

export const SCORE_COLORS = { good: '#2e7d32', fair: '#e09b00', poor: '#c62828' };

/**
 * `use:scoreColor={score}` colours the element's text by a 0-100 score
 * (Angular: appScoreColor directive).
 */
export function scoreColor(node: HTMLElement, score: number) {
  const apply = (value: number) => {
    node.style.color = SCORE_COLORS[scoreLevel(value)];
  };
  apply(score);
  return { update: apply };
}

/**
 * `use:severityHighlight={severity}` adds the "sev-row" class, a data-severity
 * attribute (global CSS draws the coloured left border) and a tooltip
 * (Angular: appSeverityHighlight directive).
 */
export function severityHighlight(node: HTMLElement, severity: Severity) {
  const apply = (value: Severity) => {
    node.classList.add('sev-row');
    if (value) {
      node.dataset.severity = value.toLowerCase();
      node.title = value + ' severity';
    } else {
      delete node.dataset.severity;
      node.removeAttribute('title');
    }
  };
  apply(severity);
  return { update: apply };
}
