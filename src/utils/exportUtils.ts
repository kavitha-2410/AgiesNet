import type {AuditLogEntry, SecurityAlert, SecurityDomain} from '../types/cyber';

export function downloadCsvReport(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>,
): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell).replace(/"/g, '""');
    return `"${str}"`;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadTextReportAsPdfPreview(
  title: string,
  dateRange: string,
  alerts: SecurityAlert[],
  auditLogs: AuditLogEntry[],
  scopeSummary = 'Government (85% Healthy), Banking (78% Healthy), Healthcare (92% Healthy)',
): void {
  const summaryLines = [
    '====================================================================',
    `CYBERSHIELD AI — ${title.toUpperCase()}`,
    `Generated: ${new Date().toLocaleString()} | Window: ${dateRange}`,
    '====================================================================',
    '',
    '1. EXECUTIVE SUMMARY',
    `   Alerts Included: ${alerts.length}`,
    `   Audit Events Included: ${auditLogs.length}`,
    `   Authorized Scope Status: ${scopeSummary}`,
    '',
    '2. TOP FLAGGED ALERTS',
    ...alerts.slice(0, 8).map(
      (a) =>
        `   [${a.id}] (${a.severity.toUpperCase()}) ${a.domain} | ${a.title} | Status: ${a.status} | Risk: ${a.riskScore}/100`,
    ),
    '',
    '3. RECENT AUDIT LOG HIGHLIGHTS',
    ...auditLogs.slice(0, 6).map(
      (log) =>
        `   ${log.timestamp} | ${log.user} (${log.domain}) | ${log.action} -> ${log.outcome}`,
    ),
    '',
    '--------------------------------------------------------------------',
    'CyberShield AI Multi-Domain Security Platform (Simulated Demo Export)',
  ].join('\n');

  const blob = new Blob([summaryLines], {type: 'application/pdf'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CyberShield-AI-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getDomainRoute(domain: SecurityDomain): string {
  switch (domain) {
    case 'Government':
      return '/domains/government';
    case 'Banking':
      return '/domains/banking';
    case 'Healthcare':
      return '/domains/healthcare';
  }
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}
