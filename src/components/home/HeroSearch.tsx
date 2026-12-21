'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { SearchIcon } from '@/components/ui/Icons';

export function HeroSearch() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex w-full max-w-2xl flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <SearchIcon
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 opacity-55"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search calculators (WACC, NPV, Black-Scholes), stocks (AAPL), or concepts…"
          aria-label="Search WDA Finance"
          className="wda-input py-2.5 pl-10 text-sm"
        />
      </div>
      <button type="submit" className="wda-btn-primary shrink-0 px-5">
        Search
      </button>
    </form>
  );
}
