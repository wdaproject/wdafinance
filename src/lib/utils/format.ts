export function formatCurrency(value: number, decimals = 2, currency = 'USD'): string {
  if (!Number.isFinite(value)) return '—';
  const abs = Math.abs(value);
  const maxFrac = abs >= 1000 && decimals === 2 ? 2 : decimals;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: maxFrac,
    maximumFractionDigits: maxFrac,
  }).format(value);
}

export function formatCompactCurrency(value: number, currency = 'USD'): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatPercent(value: number, decimals = 2, showSign = false): string {
  if (!Number.isFinite(value)) return '—';
  const sign = showSign && value > 0 ? '+' : '';
  return `${sign}${value.toFixed(decimals)}%`;
}

export function formatRatio(value: number, decimals = 2, suffix = '×'): string {
  if (!Number.isFinite(value)) return '—';
  return `${value.toFixed(decimals)}${suffix}`;
}

export function formatCalcValue(
  value: number,
  format: 'currency' | 'percent' | 'ratio' | 'number' | 'years',
  decimals?: number,
): string {
  if (!Number.isFinite(value)) return '—';
  switch (format) {
    case 'currency':
      return formatCurrency(value, decimals ?? 2);
    case 'percent':
      return formatPercent(value, decimals ?? 2);
    case 'ratio':
      return formatRatio(value, decimals ?? 2, '×');
    case 'years':
      return `${value.toFixed(decimals ?? 2)} yrs`;
    default:
      return formatNumber(value, decimals ?? 2);
  }
}
