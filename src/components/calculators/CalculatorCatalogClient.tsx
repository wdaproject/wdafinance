'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CALCULATORS } from '@/lib/calculators/registry';
import { CALCULATOR_CATEGORIES, PILLAR_COLORS } from '@/lib/constants/brand';
import type { CalculatorCategoryId } from '@/lib/types';

export function CalculatorCatalogClient() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') as CalculatorCategoryId | null;
  const [category, setCategory] = useState<'all' | CalculatorCategoryId>(
    initialCat && initialCat in CALCULATOR_CATEGORIES ? initialCat : 'all',
  );
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CALCULATORS.filter((c) => {
      if (category !== 'all' && c.category !== category) return false;
      if (!q) return true;
      return `${c.name} ${c.summary} ${c.formulaDisplay}`.toLowerCase().includes(q);
    });
  }, [category, query]);

  return (
    <div className="space-y-6">
      <div className="wda-card flex flex-col gap-3 p-4 md:flex-row md:items-center md:justify-between">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter calculators by name or formula (e.g. WACC, Sharpe, Option)…"
          className="wda-input md:max-w-md"
        />
        <div className="font-mono text-xs" style={{ color: 'var(--ink-muted)' }}>
          Showing <strong style={{ color: 'var(--ink)' }}>{filtered.length}</strong> of {CALCULATORS.length} live calculators
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className="cursor-pointer rounded border px-3 py-1.5 text-xs font-medium"
          style={{
            borderColor: category === 'all' ? 'var(--wda-blue)' : 'var(--border)',
            backgroundColor: category === 'all' ? 'var(--wda-blue-soft)' : 'var(--surface)',
            color: category === 'all' ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
          }}
        >
          All Categories ({CALCULATORS.length})
        </button>
        {(Object.keys(CALCULATOR_CATEGORIES) as CalculatorCategoryId[]).map((catId) => {
          const count = CALCULATORS.filter((c) => c.category === catId).length;
          const active = category === catId;
          return (
            <button
              key={catId}
              type="button"
              onClick={() => setCategory(catId)}
              className="cursor-pointer rounded border px-3 py-1.5 text-xs font-medium"
              style={{
                borderColor: active ? 'var(--wda-blue)' : 'var(--border)',
                backgroundColor: active ? 'var(--wda-blue-soft)' : 'var(--surface)',
                color: active ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
              }}
            >
              {CALCULATOR_CATEGORIES[catId].label} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((calc) => (
          <Link
            key={calc.slug}
            href={`/calculators/${calc.slug}`}
            className="wda-card-interactive flex flex-col justify-between p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide" style={{ color: PILLAR_COLORS[calc.pillar].text }}>
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: PILLAR_COLORS[calc.pillar].cssVar }} />
                  {CALCULATOR_CATEGORIES[calc.category].label}
                </span>
                <span className="rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase" style={{ backgroundColor: 'var(--wda-green-soft)', color: 'var(--wda-green-text)' }}>
                  Live
                </span>
              </div>
              <h2 className="font-editorial mt-2 text-lg font-semibold" style={{ color: 'var(--ink)' }}>
                {calc.name}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {calc.summary}
              </p>
            </div>
            <div className="mt-4 border-t pt-3" style={{ borderColor: 'var(--border-subtle)' }}>
              <code className="block truncate font-mono text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                {calc.formulaDisplay}
              </code>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
