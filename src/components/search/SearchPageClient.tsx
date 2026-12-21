'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PILLAR_COLORS } from '@/lib/constants/brand';
import { SEARCH_INDEX } from '@/lib/data/search';
import type { SearchItemType } from '@/lib/types';

const LABELS: Record<SearchItemType, string> = {
  calculator: 'Calculator',
  stock: 'Stock',
  crypto: 'Crypto',
  division: 'Division',
  research: 'Research',
  glossary: 'Glossary',
  chart: 'Chart',
};

export function SearchPageClient() {
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [typeFilter, setTypeFilter] = useState<'all' | SearchItemType>('all');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEARCH_INDEX.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (!q) return true;
      return `${item.title} ${item.subtitle} ${item.keywords.join(' ')}`.toLowerCase().includes(q);
    });
  }, [query, typeFilter]);

  return (
    <div className="space-y-6">
      <div className="wda-card p-5">
        <label htmlFor="global-search-input" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-muted)' }}>
          Unified Search Across WDA Finance
        </label>
        <input
          id="global-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try: WACC, Compound Interest, AAPL, Bitcoin, Yield Curve, Sharpe Ratio…"
          className="wda-input py-2.5 text-sm"
        />

        <div className="mt-3 flex flex-wrap gap-1.5">
          {(['all', 'calculator', 'stock', 'crypto', 'division', 'research', 'glossary', 'chart'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className="cursor-pointer rounded border px-2.5 py-1 text-xs font-medium"
              style={{
                borderColor: typeFilter === t ? 'var(--wda-blue)' : 'var(--border)',
                backgroundColor: typeFilter === t ? 'var(--wda-blue-soft)' : 'var(--surface)',
                color: typeFilter === t ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
              }}
            >
              {t === 'all' ? `All (${SEARCH_INDEX.length})` : LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
        Showing <strong className="font-mono" style={{ color: 'var(--ink)' }}>{results.length}</strong> results
      </p>

      {results.length === 0 ? (
        <div className="wda-card p-10 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
          No matches found for “{query}”. Clear filters or try a broader financial term.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {results.map((item) => (
            <Link key={item.id} href={item.href} className="wda-card-interactive block p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: PILLAR_COLORS[item.pillar].cssVar }} />
                  <h2 className="font-editorial text-base font-semibold" style={{ color: 'var(--ink)' }}>
                    {item.title}
                  </h2>
                </div>
                <span
                  className="shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] uppercase"
                  style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)', backgroundColor: 'var(--bg-subtle)' }}
                >
                  {LABELS[item.type]}
                </span>
              </div>
              <p className="mt-1.5 pl-4 text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {item.subtitle}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
