import type { MetadataRoute } from 'next';
import { CALCULATORS } from '@/lib/calculators/registry';
import { FINANCIAL_DIVISIONS } from '@/lib/data/divisions';
import { CRYPTO_PROFILES } from '@/lib/data/markets';
import { RESEARCH_ARTICLES } from '@/lib/data/research';
import { STOCK_PROFILES } from '@/lib/data/stocks';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://wdafinance.org';

  const staticRoutes = [
    '',
    '/markets',
    '/calculators',
    '/charts',
    '/divisions',
    '/corporate-finance',
    '/quantitative-finance',
    '/research',
    '/education',
    '/search',
    '/about',
    '/methodology',
    '/sources',
    '/disclaimer',
    '/contact',
    '/privacy',
    '/terms',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1 : 0.8,
  }));

  return [
    ...staticRoutes,
    ...CALCULATORS.map((c) => ({
      url: `${baseUrl}/calculators/${c.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.85,
    })),
    ...STOCK_PROFILES.map((s) => ({
      url: `${baseUrl}/markets/stocks/${s.ticker}`,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    })),
    ...CRYPTO_PROFILES.map((c) => ({
      url: `${baseUrl}/markets/crypto/${c.symbol}`,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    })),
    ...FINANCIAL_DIVISIONS.map((d) => ({
      url: `${baseUrl}/divisions/${d.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...RESEARCH_ARTICLES.map((r) => ({
      url: `${baseUrl}/research/${r.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
