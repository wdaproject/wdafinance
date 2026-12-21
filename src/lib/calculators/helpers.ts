export function parseNumber(raw: string | undefined, label: string): { ok: true; value: number } | { ok: false; error: string } {
  const cleaned = (raw ?? '').replace(/,/g, '').trim();
  if (cleaned === '') {
    return { ok: false, error: `Please enter a valid number for ${label}.` };
  }
  const value = Number(cleaned);
  if (!Number.isFinite(value)) {
    return { ok: false, error: `${label} must be a finite numeric value.` };
  }
  return { ok: true, value };
}

export function parseNumberSeries(
  raw: string | undefined,
  label: string,
  minCount = 2,
): { ok: true; values: number[] } | { ok: false; error: string } {
  const parts = (raw ?? '')
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (parts.length < minCount) {
    return {
      ok: false,
      error: `${label} requires at least ${minCount} numeric values separated by commas.`,
    };
  }

  const values: number[] = [];
  for (const part of parts) {
    const n = Number(part);
    if (!Number.isFinite(n)) {
      return { ok: false, error: `Invalid numeric entry "${part}" in ${label}.` };
    }
    values.push(n);
  }
  return { ok: true, values };
}

export function fmtUsd(v: number, decimals = 2): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(v);
}

export function fmtPct(vDecimal: number, decimals = 2): string {
  return `${(vDecimal * 100).toFixed(decimals)}%`;
}
