import type { Metadata } from 'next';
import { ACTIVE_BACKEND_STATUS, PROVIDER_CATALOG } from '@/lib/api/providers';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = {
  title: 'Data Sources & Licensing',
  description: 'Modular financial data provider architecture, licensing metadata, and current demonstration data disclosure.',
};

export default function SourcesPage() {
  return (
    <div className="wda-container space-y-6 py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Data Sources & Licensing' }]} />
      <div className="border-b pb-5" style={{ borderColor: 'var(--border)' }}>
        <h1 className="font-editorial text-3xl font-bold" style={{ color: 'var(--ink)' }}>
          Data Sources &amp; Licensing
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
          Backend target: <strong>{ACTIVE_BACKEND_STATUS.assignedBackend}</strong> · Database architecture: <strong>{ACTIVE_BACKEND_STATUS.databaseTarget}</strong>. API credentials will reside exclusively server-side once integrated.
        </p>
      </div>

      <div className="wda-card p-5">
        <div className="wda-scroll-x">
          <table className="wda-table">
            <thead>
              <tr>
                <th>Provider</th>
                <th>Asset Classes</th>
                <th>Status</th>
                <th>Rate Limit / Access Note</th>
                <th>Licensing</th>
              </tr>
            </thead>
            <tbody>
              {PROVIDER_CATALOG.map((p) => (
                <tr key={p.id}>
                  <td className="font-semibold">{p.name}</td>
                  <td className="text-xs" style={{ color: 'var(--ink-muted)' }}>{p.assetClasses.join(', ')}</td>
                  <td>
                    <span
                      className="rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase"
                      style={{
                        backgroundColor: p.configured ? 'var(--wda-green-soft)' : 'var(--bg-subtle)',
                        color: p.configured ? 'var(--wda-green-text)' : 'var(--ink-muted)',
                      }}
                    >
                      {p.configured ? 'Active (Demo)' : 'Planned'}
                    </span>
                  </td>
                  <td className="text-xs" style={{ color: 'var(--ink-secondary)' }}>{p.rateLimitNote}</td>
                  <td className="text-xs" style={{ color: 'var(--ink-muted)' }}>{p.licenseNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
