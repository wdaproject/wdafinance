export function downloadFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function rowsToCsv(
  columns: string[],
  rows: Record<string, string | number>[],
): string {
  const escape = (val: string | number | undefined) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const header = columns.map(escape).join(',');
  const body = rows.map((row) => columns.map((col) => escape(row[col])).join(','));
  return [header, ...body].join('\n');
}

export function exportRowsAsCsv(
  filename: string,
  columns: string[],
  rows: Record<string, string | number>[],
): void {
  downloadFile(
    filename.endsWith('.csv') ? filename : `${filename}.csv`,
    rowsToCsv(columns, rows),
    'text/csv;charset=utf-8;',
  );
}
