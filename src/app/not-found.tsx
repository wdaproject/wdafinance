import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wda-container py-20 text-center">
      <div className="font-mono text-xs font-semibold uppercase tracking-widest" style={{ color: 'var(--wda-blue-text)' }}>
        404 · Page Not Found
      </div>
      <h1 className="font-editorial mt-2 text-3xl font-bold" style={{ color: 'var(--ink)' }}>
        This financial resource could not be found
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm" style={{ color: 'var(--ink-secondary)' }}>
        The route may have moved or does not exist yet in the preview build. Explore our live calculators, markets dashboard, or search index.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/" className="wda-btn-primary">Return Home</Link>
        <Link href="/calculators" className="wda-btn-secondary">Explore Calculators</Link>
        <Link href="/search" className="wda-btn-secondary">Global Search</Link>
      </div>
    </div>
  );
}
