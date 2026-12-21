'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { PILLAR_COLORS } from '@/lib/constants/brand';
import { SEARCH_INDEX } from '@/lib/data/search';
import type { SearchItemType } from '@/lib/types';
import { CloseIcon, SearchIcon } from '@/components/ui/Icons';

const TYPE_LABEL: Record<SearchItemType, string> = {
  calculator: 'Calculator',
  stock: 'Stock',
  crypto: 'Crypto',
  division: 'Division',
  research: 'Research',
  glossary: 'Glossary',
  chart: 'Chart',
};

export function GlobalSearchModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | SearchItemType>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SEARCH_INDEX.filter((item) => {
      if (filter !== 'all' && item.type !== filter) return false;
      if (!q) return item.type === 'calculator' || item.type === 'stock' || item.type === 'crypto';
      const haystack = `${item.title} ${item.subtitle} ${item.keywords.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    }).slice(0, 14);
  }, [query, filter]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-3 pt-16 sm:pt-24"
      style={{ backgroundColor: 'rgba(15, 20, 25, 0.58)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Global WDA Finance search"
      onClick={onClose}
    >
      <div
        className="wda-card w-full max-w-2xl overflow-hidden shadow-xl"
        style={{ backgroundColor: 'var(--surface)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-center gap-2.5 border-b px-4 py-3"
          style={{ borderColor: 'var(--border)' }}
        >
          <SearchIcon size={18} className="shrink-0 opacity-60" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search calculators, stocks (AAPL), crypto (BTC), formulas, research…"
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: 'var(--ink)' }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="cursor-pointer rounded p-1"
            style={{ color: 'var(--ink-muted)' }}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div
          className="flex flex-wrap gap-1.5 border-b px-4 py-2 text-[11px]"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
        >
          {(['all', 'calculator', 'stock', 'crypto', 'division', 'research', 'glossary'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilter(t)}
              className="cursor-pointer rounded border px-2 py-0.5 font-medium capitalize"
              style={{
                borderColor: filter === t ? 'var(--wda-blue)' : 'var(--border)',
                backgroundColor: filter === t ? 'var(--wda-blue-soft)' : 'var(--surface)',
                color: filter === t ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
              }}
            >
              {t === 'all' ? 'All' : TYPE_LABEL[t]}
            </button>
          ))}
        </div>

        <ul className="max-h-[55vh] overflow-y-auto p-2">
          {results.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm" style={{ color: 'var(--ink-muted)' }}>
              No results found for “{query}”. Try searching “NPV”, “WACC”, “AAPL”, or “Bitcoin”.
            </li>
          ) : (
            results.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="flex items-start justify-between gap-3 rounded-md px-3 py-2.5 hover:opacity-95"
                  style={{ color: 'var(--ink)' }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: PILLAR_COLORS[item.pillar].cssVar }}
                      />
                      <span className="truncate text-sm font-semibold">{item.title}</span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 pl-4 text-xs" style={{ color: 'var(--ink-muted)' }}>
                      {item.subtitle}
                    </p>
                  </div>
                  <span
                    className="shrink-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase"
                    style={{
                      borderColor: 'var(--border)',
                      color: 'var(--ink-muted)',
                      backgroundColor: 'var(--bg-subtle)',
                    }}
                  >
                    {TYPE_LABEL[item.type]}
                  </span>
                </Link>
              </li>
            ))
          )}
        </ul>

        <div
          className="flex items-center justify-between border-t px-4 py-2 text-[11px]"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--ink-muted)' }}
        >
          <span>Press ESC to close</span>
          <Link
            href={query ? `/search?q=${encodeURIComponent(query)}` : '/search'}
            onClick={onClose}
            className="font-medium hover:underline"
            style={{ color: 'var(--wda-blue-text)' }}
          >
            Open full search page →
          </Link>
        </div>
      </div>
    </div>
  );
}
