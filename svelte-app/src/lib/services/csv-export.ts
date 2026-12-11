import type { Finding } from '../models';

export const CSV_COLUMNS: { header: string; value: (f: Finding) => string | number }[] = [
  { header: 'ID', value: f => f.id },
  { header: 'Title', value: f => f.title },
  { header: 'Severity', value: f => f.severity },
  { header: 'Status', value: f => f.status },
  { header: 'Domain', value: f => f.domain },
  { header: 'Asset', value: f => f.asset },
  { header: 'Owner', value: f => f.owner },
  { header: 'CVSS', value: f => f.cvssScore.toFixed(1) },
  { header: 'Discovered On', value: f => f.discoveredOn },
  { header: 'Due Date', value: f => f.dueDate }
];

/** Escapes a value per RFC 4180: wrap in quotes when it contains a comma, quote or newline. */
export function escapeCsv(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return '"' + text.replace(/"/g, '""') + '"';
  }
  return text;
}

export function toCsv(findings: Finding[]): string {
  const header = CSV_COLUMNS.map(c => c.header).join(',');
  const rows = findings.map(f => CSV_COLUMNS.map(c => escapeCsv(c.value(f))).join(','));
  return [header, ...rows].join('\r\n');
}

export function buildFileName(date: Date = new Date()): string {
  return 'security-findings-' + date.toISOString().substring(0, 10) + '.csv';
}

/** Builds the CSV and triggers a browser download. Returns the file name. */
export function downloadCsv(findings: Finding[]): string {
  const fileName = buildFileName();
  const blob = new Blob([toCsv(findings)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return fileName;
}
