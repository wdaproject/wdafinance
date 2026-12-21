'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CALCULATOR_CATEGORIES, NAV_ITEMS, PILLAR_COLORS } from '@/lib/constants/brand';
import { CRYPTO_PROFILES } from '@/lib/data/markets';
import { STOCK_PROFILES } from '@/lib/data/stocks';
import type { CalculatorCategoryId } from '@/lib/types';
import {
  BrandLogo,
  ChevronDownIcon,
  CloseIcon,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from '@/components/ui/Icons';
import { GlobalSearchModal } from './GlobalSearchModal';
import { useTheme } from './ThemeProvider';

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [lastPathname, setLastPathname] = useState(pathname);

  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
    setOpenMenu(null);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <div className="wda-triad-rule" aria-hidden="true" />
      <header
        className="sticky top-0 z-40 border-b"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
        }}
      >
        <div className="wda-container flex h-15 items-center justify-between gap-3">
          <Link href="/" className="shrink-0" aria-label="WDA Finance home">
            <BrandLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 xl:flex">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href);

              if (item.dropdown) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(item.dropdown ?? null)}
                    onMouseLeave={() => setOpenMenu(null)}
                  >
                    <Link
                      href={item.href}
                      className="inline-flex items-center gap-1 rounded px-2.5 py-1.5 text-[13px] font-medium"
                      style={{
                        color: active ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
                        backgroundColor: active ? 'var(--wda-blue-soft)' : 'transparent',
                      }}
                    >
                      {item.label}
                      <ChevronDownIcon size={13} />
                    </Link>

                    {openMenu === item.dropdown && item.dropdown === 'calculators' && (
                      <div className="absolute left-0 top-full z-50 w-[560px] pt-1.5">
                        <div
                          className="wda-card p-3 shadow-lg"
                          style={{ backgroundColor: 'var(--surface)' }}
                        >
                          <div className="mb-2 flex items-center justify-between px-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                              Calculator Categories
                            </span>
                            <Link href="/calculators" className="text-xs font-medium hover:underline" style={{ color: 'var(--wda-blue-text)' }}>
                              All 20 live calculators →
                            </Link>
                          </div>
                          <div className="grid grid-cols-2 gap-1">
                            {(Object.keys(CALCULATOR_CATEGORIES) as CalculatorCategoryId[]).map((catId) => {
                              const cat = CALCULATOR_CATEGORIES[catId];
                              return (
                                <Link
                                  key={catId}
                                  href={`/calculators?category=${catId}`}
                                  className="flex items-start gap-2 rounded px-2.5 py-2 text-xs hover:bg-[var(--bg-subtle)]"
                                >
                                  <span
                                    className="mt-1 h-2 w-2 shrink-0 rounded-full"
                                    style={{ backgroundColor: PILLAR_COLORS[cat.pillar].cssVar }}
                                  />
                                  <span>
                                    <span className="block font-semibold" style={{ color: 'var(--ink)' }}>
                                      {cat.label}
                                    </span>
                                    <span className="line-clamp-1" style={{ color: 'var(--ink-muted)' }}>
                                      {cat.description}
                                    </span>
                                  </span>
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {openMenu === item.dropdown && item.dropdown === 'markets' && (
                      <div className="absolute left-0 top-full z-50 w-[440px] pt-1.5">
                        <div
                          className="wda-card grid grid-cols-2 gap-3 p-3 shadow-lg"
                          style={{ backgroundColor: 'var(--surface)' }}
                        >
                          <div>
                            <div className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                              Equity Profiles
                            </div>
                            <ul className="space-y-0.5">
                              {STOCK_PROFILES.map((s) => (
                                <li key={s.ticker}>
                                  <Link
                                    href={`/markets/stocks/${s.ticker}`}
                                    className="flex items-center justify-between rounded px-2 py-1.5 text-xs hover:bg-[var(--bg-subtle)]"
                                  >
                                    <span className="font-mono font-semibold" style={{ color: 'var(--ink)' }}>{s.ticker}</span>
                                    <span className="truncate pl-2" style={{ color: 'var(--ink-muted)' }}>{s.name.split(' ')[0]}</span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <div className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--ink-muted)' }}>
                              Digital Assets
                            </div>
                            <ul className="space-y-0.5">
                              {CRYPTO_PROFILES.map((c) => (
                                <li key={c.symbol}>
                                  <Link
                                    href={`/markets/crypto/${c.symbol}`}
                                    className="flex items-center justify-between rounded px-2 py-1.5 text-xs hover:bg-[var(--bg-subtle)]"
                                  >
                                    <span className="font-mono font-semibold" style={{ color: 'var(--ink)' }}>{c.symbol}</span>
                                    <span className="truncate pl-2" style={{ color: 'var(--ink-muted)' }}>{c.name}</span>
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div
                            className="col-span-2 flex items-center justify-between border-t px-2 pt-2 text-xs"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          >
                            <span className="wda-demo-pill">Demo Data</span>
                            <Link href="/markets" className="font-medium hover:underline" style={{ color: 'var(--wda-blue-text)' }}>
                              Full Markets Dashboard →
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded px-2.5 py-1.5 text-[13px] font-medium"
                  style={{
                    color: active ? 'var(--wda-blue-text)' : 'var(--ink-secondary)',
                    backgroundColor: active ? 'var(--wda-blue-soft)' : 'transparent',
                  }}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--ink-secondary)',
                backgroundColor: 'var(--bg-subtle)',
              }}
              aria-label="Open global search"
            >
              <SearchIcon size={15} />
              <span className="hidden sm:inline">Search</span>
              <kbd
                className="hidden rounded border px-1 font-mono text-[10px] md:inline"
                style={{ borderColor: 'var(--border-strong)', color: 'var(--ink-subtle)' }}
              >
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--ink-secondary)',
                backgroundColor: 'var(--surface)',
              }}
            >
              {theme === 'light' ? <MoonIcon size={16} /> : <SunIcon size={16} />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border xl:hidden"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--ink)',
                backgroundColor: 'var(--surface)',
              }}
            >
              {mobileOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            className="border-t xl:hidden"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
          >
            <nav aria-label="Mobile navigation" className="wda-container py-3">
              <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="block rounded px-3 py-2 text-sm font-medium"
                        style={{
                          backgroundColor: active ? 'var(--wda-blue-soft)' : 'transparent',
                          color: active ? 'var(--wda-blue-text)' : 'var(--ink)',
                        }}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link
                    href="/divisions"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded px-3 py-2 text-sm font-medium"
                    style={{ color: 'var(--wda-green-text)' }}
                  >
                    All 15 Financial Divisions
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </header>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
