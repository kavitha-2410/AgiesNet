import type {AuditLogEntry, SecurityAlert, SecurityDomain} from '../types/cyber';

function xmlEscape(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function pdfEscape(value: string): string {
  // Strip non-WinAnsi characters so standard PDF Helvetica font renders cleanly
  const ascii = value
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2022/g, '|')
    .replace(/[^\x20-\x7E]/g, ' ');
  return ascii.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word.length > maxChars ? word.slice(0, maxChars) : word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

function buildValidPdf(pages: string[]): Blob {
  // Standard PDF 1.4 object layout:
  // 1 = Catalog, 2 = Pages, 3 = Helvetica, 4 = Helvetica-Bold
  // For each page i: (5 + 2*i) = Page object, (6 + 2*i) = Content stream
  const objects: string[] = [];
  const pageObjectIds: number[] = [];

  for (let i = 0; i < pages.length; i++) {
    pageObjectIds.push(5 + i * 2);
  }

  objects.push('<< /Type /Catalog /Pages 2 0 R >>');
  objects.push(
    `<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`,
  );
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

  pages.forEach((streamContent, i) => {
    const contentId = 6 + i * 2;
    const len = streamContent.length;
    objects.push(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`,
    );
    objects.push(`<< /Length ${len} >>\nstream\n${streamContent}\nendstream`);
  });

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  objects.forEach((body, idx) => {
    offsets.push(pdf.length);
    pdf += `${idx + 1} 0 obj\n${body}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], {type: 'application/pdf'});
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadCsvReport(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>,
): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\r\n');

  // UTF-8 BOM ensures Excel opens columns and special symbols cleanly
  const blob = new Blob([`\uFEFF${csvContent}`], {type: 'text/csv;charset=utf-8;'});
  triggerDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

export interface ExcelSheetData {
  name: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}

export function downloadExcelReport(
  filename: string,
  title: string,
  sheets: ExcelSheetData[],
): void {
  const safeSheetName = (name: string) => name.replace(/[\\/?*[\]:]/g, '').slice(0, 31) || 'Sheet1';

  const worksheetXml = sheets
    .map((sheet) => {
      const colWidths = sheet.headers.map((h, colIdx) => {
        let maxLen = h.length;
        for (const row of sheet.rows) {
          const cellLen = String(row[colIdx] ?? '').length;
          if (cellLen > maxLen) maxLen = cellLen;
        }
        return Math.min(280, Math.max(80, maxLen * 7.2 + 20));
      });

      const columns = colWidths.map((w) => `<Column ss:Width="${w.toFixed(1)}"/>`).join('');
      const colSpan = Math.max(0, sheet.headers.length - 1);

      const titleRow =
        `<Row ss:Height="24">` +
        `<Cell ss:MergeAcross="${colSpan}" ss:StyleID="Title">` +
        `<Data ss:Type="String">${xmlEscape(title)} — ${xmlEscape(sheet.name)}</Data>` +
        `</Cell></Row>`;

      const metaRow =
        `<Row ss:Height="18">` +
        `<Cell ss:MergeAcross="${colSpan}" ss:StyleID="Meta">` +
        `<Data ss:Type="String">Generated: ${xmlEscape(new Date().toLocaleString())} | Total Records: ${sheet.rows.length}</Data>` +
        `</Cell></Row>`;

      const headerRow =
        `<Row ss:Height="22">` +
        sheet.headers
          .map(
            (h) =>
              `<Cell ss:StyleID="Header"><Data ss:Type="String">${xmlEscape(h)}</Data></Cell>`,
          )
          .join('') +
        `</Row>`;

      const dataRows = sheet.rows
        .map((row, rowIdx) => {
          const styleId = rowIdx % 2 === 1 ? 'AltRow' : 'Cell';
          return (
            `<Row ss:Height="19">` +
            row
              .map((cell) => {
                const isNum = typeof cell === 'number' && Number.isFinite(cell);
                const type = isNum ? 'Number' : 'String';
                return `<Cell ss:StyleID="${styleId}"><Data ss:Type="${type}">${xmlEscape(cell)}</Data></Cell>`;
              })
              .join('') +
            `</Row>`
          );
        })
        .join('');

      return (
        `<Worksheet ss:Name="${xmlEscape(safeSheetName(sheet.name))}">` +
        `<Table>${columns}${titleRow}${metaRow}${headerRow}${dataRows}</Table>` +
        `</Worksheet>`
      );
    })
    .join('');

  const workbookXml =
    `<?xml version="1.0" encoding="UTF-8"?>` +
    `<?mso-application progid="Excel.Sheet"?>` +
    `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" ` +
    `xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">` +
    `<Styles>` +
    `<Style ss:ID="Title"><Font ss:Bold="1" ss:Size="13" ss:Color="#FFFFFF"/>` +
    `<Interior ss:Color="#0F172A" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>` +
    `<Style ss:ID="Meta"><Font ss:Italic="1" ss:Size="9" ss:Color="#475569"/>` +
    `<Interior ss:Color="#E2E8F0" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>` +
    `<Style ss:ID="Header"><Font ss:Bold="1" ss:Size="10" ss:Color="#FFFFFF"/>` +
    `<Interior ss:Color="#2563EB" ss:Pattern="Solid"/><Alignment ss:Vertical="Center"/></Style>` +
    `<Style ss:ID="Cell"><Font ss:Size="10" ss:Color="#0F172A"/>` +
    `<Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders>` +
    `<Alignment ss:Vertical="Center"/></Style>` +
    `<Style ss:ID="AltRow"><Font ss:Size="10" ss:Color="#0F172A"/>` +
    `<Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>` +
    `<Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/></Borders>` +
    `<Alignment ss:Vertical="Center"/></Style>` +
    `</Styles>` +
    worksheetXml +
    `</Workbook>`;

  const blob = new Blob([workbookXml], {type: 'application/vnd.ms-excel;charset=utf-8;'});
  const finalName = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  triggerDownload(blob, finalName);
}

export function downloadTextReportAsPdfPreview(
  title: string,
  dateRange: string,
  alerts: SecurityAlert[],
  auditLogs: AuditLogEntry[],
  scopeSummary = 'Government (85% Healthy), Banking (78% Healthy), Healthcare (92% Healthy)',
): void {
  const pages: string[] = [];
  let stream = '';
  let y = 740;
  let pageNum = 1;

  const drawText = (
    text: string,
    x: number,
    posY: number,
    size = 10,
    bold = false,
    color = '0.06 0.09 0.16',
  ) => {
    const font = bold ? 'F2' : 'F1';
    stream += `BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x} ${posY} Tm (${pdfEscape(text)}) Tj ET\n`;
  };

  const drawRect = (x: number, posY: number, w: number, h: number, fillRgb: string) => {
    stream += `${fillRgb} rg ${x} ${posY} ${w} ${h} re f\n`;
  };

  const drawHeader = (isFirstPage: boolean) => {
    drawRect(0, 722, 612, 70, '0.04 0.07 0.16');
    drawText('CYBERSHIELD AI', 36, 762, 16, true, '0.13 0.83 0.93');
    drawText(title.replace(/-/g, ' ').toUpperCase(), 36, 742, 11, true, '1 1 1');
    drawText(
      `Generated: ${new Date().toLocaleString()} | Window: ${dateRange}`,
      36,
      728,
      8,
      false,
      '0.79 0.84 0.88',
    );
    drawText(`Page ${pageNum}`, 535, 762, 9, false, '0.79 0.84 0.88');
    y = isFirstPage ? 694 : 698;
  };

  const startNewPage = () => {
    drawRect(36, 36, 540, 1, '0.80 0.84 0.88');
    drawText(
      'CyberShield AI Multi-Domain Security Platform — Confidential Report',
      36,
      22,
      8,
      false,
      '0.39 0.45 0.55',
    );
    pages.push(stream);
    stream = '';
    pageNum += 1;
    drawHeader(false);
  };

  const ensureSpace = (needed: number) => {
    if (y - needed < 56) {
      startNewPage();
    }
  };

  drawHeader(true);

  // Executive Summary Box
  drawRect(36, y - 48, 540, 56, '0.95 0.97 0.99');
  drawRect(36, y + 6, 540, 2, '0.15 0.39 0.92');
  drawText('1. EXECUTIVE SUMMARY', 48, y - 8, 10, true, '0.15 0.39 0.92');
  drawText(
    `Total Alerts Included: ${alerts.length}    |    Total Audit Events Included: ${auditLogs.length}`,
    48,
    y - 24,
    9,
    true,
    '0.06 0.09 0.16',
  );
  const scopeLines = wrapText(`Authorized Scope: ${scopeSummary}`, 92);
  drawText(scopeLines[0], 48, y - 38, 8.5, false, '0.28 0.33 0.41');
  y -= 72;

  // Section 2: Security Alerts Table
  if (alerts.length > 0) {
    ensureSpace(50);
    drawText('2. FLAGGED SECURITY ALERTS', 36, y, 11, true, '0.06 0.09 0.16');
    y -= 18;

    drawRect(36, y - 4, 540, 18, '0.15 0.39 0.92');
    drawText('ID', 42, y + 2, 8, true, '1 1 1');
    drawText('SEVERITY', 120, y + 2, 8, true, '1 1 1');
    drawText('DOMAIN', 175, y + 2, 8, true, '1 1 1');
    drawText('THREAT TITLE', 240, y + 2, 8, true, '1 1 1');
    drawText('STATUS', 455, y + 2, 8, true, '1 1 1');
    drawText('RISK', 530, y + 2, 8, true, '1 1 1');
    y -= 18;

    alerts.forEach((a, idx) => {
      ensureSpace(20);
      if (idx % 2 === 1) {
        drawRect(36, y - 4, 540, 16, '0.96 0.97 0.99');
      }
      drawText(a.id.slice(0, 15), 42, y + 1, 7.5, false);
      const sevColor =
        a.severity === 'Critical'
          ? '0.75 0.07 0.24'
          : a.severity === 'High'
            ? '0.71 0.33 0.04'
            : '0.12 0.25 0.69';
      drawText(a.severity.toUpperCase(), 120, y + 1, 7.5, true, sevColor);
      drawText(a.domain, 175, y + 1, 7.5, false);
      drawText(a.title.slice(0, 44), 240, y + 1, 7.5, false);
      drawText(a.status, 455, y + 1, 7.5, false);
      drawText(`${a.riskScore}/100`, 530, y + 1, 7.5, true);
      y -= 16;
    });

    y -= 16;
  }

  // Section 3: Audit Trail Table
  if (auditLogs.length > 0) {
    ensureSpace(50);
    const sectionNum = alerts.length > 0 ? '3' : '2';
    drawText(`${sectionNum}. AUDIT TRAIL & ACTIVITY HISTORY`, 36, y, 11, true, '0.06 0.09 0.16');
    y -= 18;

    drawRect(36, y - 4, 540, 18, '0.06 0.46 0.43');
    drawText('TIMESTAMP', 42, y + 2, 8, true, '1 1 1');
    drawText('USER', 135, y + 2, 8, true, '1 1 1');
    drawText('DOMAIN', 260, y + 2, 8, true, '1 1 1');
    drawText('ACTION', 320, y + 2, 8, true, '1 1 1');
    drawText('OUTCOME', 515, y + 2, 8, true, '1 1 1');
    y -= 18;

    auditLogs.forEach((log, idx) => {
      ensureSpace(24);
      if (idx % 2 === 1) {
        drawRect(36, y - 4, 540, 16, '0.96 0.97 0.99');
      }
      drawText(log.timestamp.slice(0, 19), 42, y + 1, 7.2, false);
      drawText((log.userName ?? log.user).slice(0, 22), 135, y + 1, 7.2, false);
      drawText(log.domain, 260, y + 1, 7.2, false);
      drawText(log.action.slice(0, 38), 320, y + 1, 7.2, false);
      const outColor =
        log.outcome === 'Success'
          ? '0.02 0.47 0.34'
          : log.outcome === 'Blocked'
            ? '0.75 0.07 0.24'
            : '0.71 0.33 0.04';
      drawText(log.outcome, 515, y + 1, 7.2, true, outColor);
      y -= 16;
    });
  }

  // Final footer
  drawRect(36, 36, 540, 1, '0.80 0.84 0.88');
  drawText(
    'CyberShield AI Multi-Domain Security Platform — Confidential Report',
    36,
    22,
    8,
    false,
    '0.39 0.45 0.55',
  );
  pages.push(stream);

  const blob = buildValidPdf(pages);
  triggerDownload(blob, `CyberShield-AI-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`);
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
