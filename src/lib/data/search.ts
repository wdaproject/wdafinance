import { CALCULATORS } from '@/lib/calculators/registry';
import { FINANCIAL_DIVISIONS } from '@/lib/data/divisions';
import { GLOSSARY_TERMS } from '@/lib/data/education';
import { CRYPTO_PROFILES } from '@/lib/data/markets';
import { RESEARCH_ARTICLES } from '@/lib/data/research';
import { STOCK_PROFILES } from '@/lib/data/stocks';
import type { SearchIndexItem } from '@/lib/types';

export function buildSearchIndex(): SearchIndexItem[] {
  const items: SearchIndexItem[] = [];

  for (const calc of CALCULATORS) {
    items.push({
      id: `calc-${calc.slug}`,
      type: 'calculator',
      title: calc.name,
      subtitle: calc.summary,
      href: `/calculators/${calc.slug}`,
      keywords: [calc.shortName, calc.category, calc.formulaDisplay, 'calculator', 'formula'],
      pillar: calc.pillar,
    });
  }

  for (const stock of STOCK_PROFILES) {
    items.push({
      id: `stock-${stock.ticker}`,
      type: 'stock',
      title: `${stock.ticker} — ${stock.name}`,
      subtitle: `${stock.exchange} · ${stock.sector} · ${stock.industry}`,
      href: `/markets/stocks/${stock.ticker}`,
      keywords: [stock.ticker, stock.name, stock.sector, 'stock', 'equity', 'financial statements'],
      pillar: 'green',
    });
  }

  for (const crypto of CRYPTO_PROFILES) {
    items.push({
      id: `crypto-${crypto.symbol}`,
      type: 'crypto',
      title: `${crypto.symbol} — ${crypto.name}`,
      subtitle: `${crypto.category} · ${crypto.consensus}`,
      href: `/markets/crypto/${crypto.symbol}`,
      keywords: [crypto.symbol, crypto.name, 'crypto', 'cryptocurrency', 'blockchain'],
      pillar: 'blue',
    });
  }

  for (const div of FINANCIAL_DIVISIONS) {
    items.push({
      id: `div-${div.slug}`,
      type: 'division',
      title: `${div.number}. ${div.title}`,
      subtitle: div.description,
      href: div.dedicatedRoute ?? `/divisions/${div.slug}`,
      keywords: [...div.focusAreas, ...div.keyMetrics, 'division'],
      pillar: div.pillar,
    });
  }

  for (const article of RESEARCH_ARTICLES) {
    items.push({
      id: `res-${article.slug}`,
      type: 'research',
      title: article.title,
      subtitle: `${article.category} · ${article.readTime}`,
      href: `/research/${article.slug}`,
      keywords: [article.category, article.summary, 'research', 'analysis'],
      pillar: article.pillar,
    });
  }

  for (const term of GLOSSARY_TERMS) {
    items.push({
      id: `gl-${term.slug}`,
      type: 'glossary',
      title: term.term,
      subtitle: term.definition,
      href: `/education#glossary-${term.slug}`,
      keywords: [term.category, term.symbol ?? '', 'glossary', 'definition', 'formula'],
      pillar: 'brown',
    });
  }

  const charts: SearchIndexItem[] = [
    {
      id: 'chart-yield-curve',
      type: 'chart',
      title: 'US Treasury Yield Curve Comparison',
      subtitle: 'Interactive D3.js curve across 1M to 30Y maturities.',
      href: '/charts#yield-curve',
      keywords: ['yield curve', 'bonds', 'treasury', 'chart', 'd3'],
      pillar: 'brown',
    },
    {
      id: 'chart-candlestick',
      type: 'chart',
      title: 'Equity OHLC Candlestick Chart',
      subtitle: 'Interactive D3.js monthly candlestick and volume visual.',
      href: '/charts#candlestick',
      keywords: ['candlestick', 'ohlc', 'stock chart', 'technical'],
      pillar: 'green',
    },
    {
      id: 'chart-index',
      type: 'chart',
      title: 'Global Asset Class Index Performance',
      subtitle: 'Rebased comparison of US equities, international equities, and global bonds.',
      href: '/charts#index-performance',
      keywords: ['index', 's&p 500', 'bonds', 'performance'],
      pillar: 'blue',
    },
  ];

  return [...items, ...charts];
}

export const SEARCH_INDEX: SearchIndexItem[] = buildSearchIndex();
