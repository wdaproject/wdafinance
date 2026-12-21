/**
 * WDA Finance — Modular Financial Data Provider Architecture
 *
 * Designed so the frontend stays decoupled from any specific vendor or backend.
 * API keys MUST only ever be read inside server-side route handlers / adapters.
 * Until live providers are configured via the assigned WDA backend, adapters
 * transparently serve clearly labelled Demonstration Data.
 */

import type { DataFreshness, DataMeta } from '@/lib/types';

export type ProviderId =
  | 'alpha-vantage'
  | 'fmp'
  | 'polygon'
  | 'twelve-data'
  | 'coingecko'
  | 'coinmarketcap'
  | 'fred'
  | 'sec-edgar'
  | 'nasdaq-data-link'
  | 'demo';

export interface ProviderConfig {
  id: ProviderId;
  name: string;
  assetClasses: string[];
  configured: boolean;
  rateLimitNote: string;
  licenseNote: string;
  docsUrl: string;
}

export interface NormalizedQuote {
  symbol: string;
  price: number;
  changePercent: number;
  currency: string;
  meta: DataMeta;
}

export interface FinancialDataProvider {
  readonly id: ProviderId;
  readonly freshness: DataFreshness;
  getQuote(symbol: string): Promise<NormalizedQuote | null>;
}

/**
 * Catalogue of planned external data providers (read-only metadata; no secrets).
 */
export const PROVIDER_CATALOG: ProviderConfig[] = [
  {
    id: 'demo',
    name: 'WDA Demonstration Dataset',
    assetClasses: ['Equities', 'Indices', 'Crypto', 'Yield Curves', 'FX'],
    configured: true,
    rateLimitNote: 'Local static fixtures (preview mode)',
    licenseNote: 'Illustrative placeholder figures for UI & formula testing only',
    docsUrl: '/sources',
  },
  {
    id: 'fred',
    name: 'FRED (Federal Reserve Economic Data)',
    assetClasses: ['Treasury Yields', 'Interest Rates', 'Macro Indicators'],
    configured: false,
    rateLimitNote: '120 req/min (key required server-side)',
    licenseNote: 'Public domain / attribution required per series',
    docsUrl: 'https://fred.stlouisfed.org/docs/api/fred/',
  },
  {
    id: 'sec-edgar',
    name: 'SEC EDGAR Company Facts',
    assetClasses: ['US Financial Statements', '10-K / 10-Q Filings'],
    configured: false,
    rateLimitNote: '10 req/sec with descriptive User-Agent header',
    licenseNote: 'Public filings data',
    docsUrl: 'https://www.sec.gov/edgar/sec-api-documentation',
  },
  {
    id: 'coingecko',
    name: 'CoinGecko API',
    assetClasses: ['Cryptocurrencies', 'Market Cap', 'Dominance'],
    configured: false,
    rateLimitNote: 'Tier-dependent rate limits',
    licenseNote: 'Attribution required on free tier',
    docsUrl: 'https://www.coingecko.com/en/api/documentation',
  },
  {
    id: 'alpha-vantage',
    name: 'Alpha Vantage',
    assetClasses: ['Global Equities', 'FX', 'Technical Series'],
    configured: false,
    rateLimitNote: 'Tier-dependent daily/minute caps',
    licenseNote: 'Commercial license required for redistribution',
    docsUrl: 'https://www.alphavantage.co/documentation/',
  },
  {
    id: 'fmp',
    name: 'Financial Modeling Prep (FMP)',
    assetClasses: ['Statements', 'Ratios', 'Dividends', 'DCF Inputs'],
    configured: false,
    rateLimitNote: 'Tier-dependent rate limits',
    licenseNote: 'Verify redistribution terms before launch',
    docsUrl: 'https://site.financialmodelingprep.com/developer/docs',
  },
  {
    id: 'polygon',
    name: 'Polygon.io',
    assetClasses: ['US Equities', 'Options', 'FX', 'Crypto'],
    configured: false,
    rateLimitNote: 'Tier-dependent rate limits',
    licenseNote: 'Exchange licensing governs delayed vs. real-time display',
    docsUrl: 'https://polygon.io/docs',
  },
  {
    id: 'twelve-data',
    name: 'Twelve Data',
    assetClasses: ['Equities', 'ETFs', 'FX', 'Crypto'],
    configured: false,
    rateLimitNote: 'Tier-dependent credit caps',
    licenseNote: 'Attribution and license compliance required',
    docsUrl: 'https://twelvedata.com/docs',
  },
];

export const ACTIVE_BACKEND_STATUS = {
  assignedBackend: 'Pending configuration (modular adapter ready)',
  databaseTarget: 'Supabase PostgreSQL (via assigned WDA backend)',
  mode: 'demonstration' as DataFreshness,
};
