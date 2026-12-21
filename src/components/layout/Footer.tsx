import Link from 'next/link';
import { BrandLogo } from '@/components/ui/Icons';
import { BRAND, ECOSYSTEM_LINKS } from '@/lib/constants/brand';

export function Footer() {
  return (
    <footer
      className="mt-16 border-t"
      style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border)' }}
    >
      <div className="wda-container py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <BrandLogo />
            <p className="mt-3 max-w-sm text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              The financial intelligence, computational finance, and research platform of the{' '}
              <strong>{BRAND.parentName} ({BRAND.acronym})</strong> ecosystem.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium">
              <span
                className="inline-flex items-center gap-1.5 rounded border px-2 py-0.5"
                style={{ borderColor: 'var(--border)', color: 'var(--wda-green-text)', backgroundColor: 'var(--wda-green-soft)' }}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--wda-green)' }} />
                Green: Growth
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded border px-2 py-0.5"
                style={{ borderColor: 'var(--border)', color: 'var(--wda-brown-text)', backgroundColor: 'var(--wda-brown-soft)' }}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--wda-brown)' }} />
                Brown: Capital
              </span>
              <span
                className="inline-flex items-center gap-1.5 rounded border px-2 py-0.5"
                style={{ borderColor: 'var(--border)', color: 'var(--wda-blue-text)', backgroundColor: 'var(--wda-blue-soft)' }}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--wda-blue)' }} />
                Blue: Markets
              </span>
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink)' }}>
              Platform
            </h4>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--ink-secondary)' }}>
              <li><Link href="/markets" className="hover:underline">Markets Overview</Link></li>
              <li><Link href="/calculators" className="hover:underline">Financial Calculators</Link></li>
              <li><Link href="/charts" className="hover:underline">Financial Charts</Link></li>
              <li><Link href="/divisions" className="hover:underline">15 Financial Divisions</Link></li>
              <li><Link href="/search" className="hover:underline">Global Search</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink)' }}>
              Research &amp; Learning
            </h4>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--ink-secondary)' }}>
              <li><Link href="/corporate-finance" className="hover:underline">Corporate Finance</Link></li>
              <li><Link href="/quantitative-finance" className="hover:underline">Quantitative Finance</Link></li>
              <li><Link href="/research" className="hover:underline">Research &amp; Insights</Link></li>
              <li><Link href="/education" className="hover:underline">Education &amp; Glossary</Link></li>
              <li><Link href="/methodology" className="hover:underline">Research Methodology</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--ink)' }}>
              Trust &amp; Ecosystem
            </h4>
            <ul className="space-y-2 text-sm" style={{ color: 'var(--ink-secondary)' }}>
              <li><Link href="/about" className="hover:underline">About WDA Finance</Link></li>
              <li><Link href="/sources" className="hover:underline">Data Sources &amp; Licensing</Link></li>
              <li><Link href="/disclaimer" className="hover:underline">Financial Disclaimer</Link></li>
              <li><Link href="/privacy" className="hover:underline">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:underline">Terms of Use</Link></li>
              <li><Link href="/contact" className="hover:underline">Contact</Link></li>
            </ul>
            <div className="mt-4 space-y-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
              {ECOSYSTEM_LINKS.filter((l) => l.url !== '/').map((link) => (
                <div key={link.name}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {link.name} ↗
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className="mt-10 flex flex-col gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: 'var(--border)', color: 'var(--ink-muted)' }}
        >
          <p>© 2026 WDA Finance — World Data Analysis Project (WDA).</p>
          <p className="max-w-xl sm:text-right">{BRAND.disclaimerShort}</p>
        </div>
      </div>
      <div className="wda-triad-rule" aria-hidden="true" />
    </footer>
  );
}
