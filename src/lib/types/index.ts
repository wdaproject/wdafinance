export type BrandPillar = 'green' | 'brown' | 'blue';

export type DataFreshness = 'realtime' | 'delayed' | 'historical' | 'demonstration';

export interface DataMeta {
  source: string;
  freshness: DataFreshness;
  asOf: string;
  provider?: string;
  licenseNote?: string;
}

export interface TimePoint {
  date: string; // ISO date or year/month label
  value: number;
  label?: string;
}

export interface NumericPoint {
  x: number;
  y: number;
  label?: string;
}

export interface OhlcPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

export interface ChartSeries {
  id: string;
  label: string;
  color?: string;
  dashArray?: string;
  data: NumericPoint[];
}

export interface TimeChartSeries {
  id: string;
  label: string;
  color?: string;
  dashArray?: string;
  data: TimePoint[];
}

export interface BarDatum {
  label: string;
  value: number;
  color?: string;
  group?: string;
}

export interface AllocationSlice {
  id: string;
  label: string;
  value: number;
  color?: string;
}

/* ==================== MARKETS & ASSETS ==================== */

export type MarketAssetClass = 'index' | 'equity' | 'crypto' | 'forex' | 'bond' | 'commodity';

export interface MarketSnapshotCard {
  id: string;
  symbol: string;
  name: string;
  assetClass: MarketAssetClass;
  price: number;
  change: number;
  changePercent: number;
  unit?: string;
  decimals?: number;
  sparkline: number[];
  href?: string;
  freshness: DataFreshness;
  metaNote: string;
}

export interface FinancialStatementRow {
  metric: string;
  values: Record<string, number>; // e.g., { '2022': 100, '2023': 112, '2024': 125 }
  unit?: 'USD_B' | 'USD_M' | 'USD' | 'PERCENT' | 'RATIO';
  highlight?: boolean;
}

export interface StockProfile {
  ticker: string;
  name: string;
  exchange: string;
  sector: string;
  industry: string;
  country: string;
  currency: string;
  price: number;
  changePercent: number;
  marketCapBillions: number;
  peRatio: number;
  forwardPe: number;
  pbRatio: number;
  dividendYield: number; // %
  beta: number;
  roe: number; // %
  debtToEquity: number;
  revenueGrowth: number; // %
  freeCashFlowYield: number; // %
  summary: string;
  priceHistory: TimePoint[];
  ohlcHistory: OhlcPoint[];
  years: string[];
  incomeStatement: FinancialStatementRow[];
  balanceSheet: FinancialStatementRow[];
  cashFlow: FinancialStatementRow[];
  dividendHistory: { year: string; perShare: number }[];
  relatedCalculators: string[];
  meta: DataMeta;
}

export interface CryptoProfile {
  symbol: string;
  name: string;
  category: string;
  launchYear: number;
  price: number;
  change24h: number;
  change7d: number;
  marketCapBillions: number;
  volume24hBillions: number;
  dominancePercent: number;
  circulatingSupply: string;
  maxSupply: string;
  consensus: string;
  summary: string;
  economics: string;
  priceHistory: TimePoint[];
  dominanceHistory: TimePoint[];
  meta: DataMeta;
}

export interface YieldCurvePoint {
  maturityLabel: string;
  maturityYears: number;
  currentYield: number;
  priorYearYield: number;
  historicalAvgYield: number;
}

/* ==================== CALCULATORS ==================== */

export type CalculatorCategoryId =
  | 'financial-mathematics'
  | 'investment'
  | 'stocks'
  | 'bonds'
  | 'loans'
  | 'corporate-finance'
  | 'portfolio-management'
  | 'risk-management'
  | 'derivatives';

export type CalculatorInputType = 'number' | 'select' | 'cashflows';

export interface CalculatorInputOption {
  label: string;
  value: string;
}

export interface CalculatorInputDef {
  id: string;
  label: string;
  type: CalculatorInputType;
  defaultValue: string;
  unit?: string;
  prefix?: string;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  helpText?: string;
  placeholder?: string;
  options?: CalculatorInputOption[];
}

export type OutputFormat = 'currency' | 'percent' | 'ratio' | 'number' | 'years';

export interface CalculatorOutputItem {
  id: string;
  label: string;
  value: number;
  format: OutputFormat;
  decimals?: number;
  primary?: boolean;
  tone?: 'neutral' | 'positive' | 'negative' | 'accent';
  note?: string;
}

export interface CalculationStep {
  title: string;
  expression: string;
  result: string;
}

export interface CalculatorChartConfig {
  kind: 'line' | 'bar' | 'donut' | 'payoff' | 'drawdown';
  title: string;
  subtitle?: string;
  xLabel?: string;
  yFormat?: 'currency' | 'percent' | 'number';
  series?: ChartSeries[];
  bars?: BarDatum[];
  slices?: AllocationSlice[];
}

export interface CalculatorResult {
  outputs: CalculatorOutputItem[];
  steps: CalculationStep[];
  interpretation: string;
  warnings: string[];
  chart?: CalculatorChartConfig;
  schedule?: {
    caption: string;
    columns: string[];
    rows: Record<string, string | number>[];
  };
}

export interface CalculatorExample {
  title: string;
  description: string;
  inputs: Record<string, string>;
}

export interface CalculatorDefinition {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  category: CalculatorCategoryId;
  pillar: BrandPillar;
  status: 'published' | 'beta' | 'planned';
  featured?: boolean;
  summary: string;
  formulaDisplay: string;
  variables: { symbol: string; meaning: string }[];
  inputs: CalculatorInputDef[];
  example: CalculatorExample;
  assumptions: string[];
  relatedSlugs: string[];
  compute: (rawInputs: Record<string, string>) => {
    ok: boolean;
    error?: string;
    result?: CalculatorResult;
  };
}

/* ==================== DIVISIONS, RESEARCH & EDUCATION ==================== */

export interface FinancialDivision {
  number: string; // '01' .. '15'
  slug: string;
  title: string;
  shortTitle: string;
  pillar: BrandPillar;
  description: string;
  focusAreas: string[];
  keyMetrics: string[];
  calculatorSlugs: string[];
  dedicatedRoute?: string;
  datastatvizCrossLink?: {
    title: string;
    href: string;
    note: string;
  };
}

export interface ResearchArticle {
  slug: string;
  title: string;
  category: 'Company Analysis' | 'Market Research' | 'Financial Explainer' | 'Quantitative Note';
  divisionSlug: string;
  pillar: BrandPillar;
  publishedAt: string;
  readTime: string;
  author: string;
  summary: string;
  keyTakeaways: string[];
  sections: { heading: string; paragraphs: string[]; formula?: string }[];
  relatedCalculators: string[];
  datastatvizLink?: { label: string; href: string };
  isDemo: boolean;
}

export interface EducationTrack {
  id: string;
  title: string;
  level: 'Foundation' | 'Intermediate' | 'Advanced';
  pillar: BrandPillar;
  description: string;
  modules: { title: string; summary: string; calculatorSlug?: string }[];
}

export interface GlossaryTerm {
  slug: string;
  term: string;
  symbol?: string;
  category: string;
  definition: string;
  explanation: string;
  formula?: string;
  variables?: { symbol: string; meaning: string }[];
  workedExample: string;
  application: string;
  commonMistakes: string[];
  limitations: string[];
  relatedCalculators: string[];
}

/* ==================== SEARCH ==================== */

export type SearchItemType =
  | 'calculator'
  | 'stock'
  | 'crypto'
  | 'division'
  | 'research'
  | 'glossary'
  | 'chart';

export interface SearchIndexItem {
  id: string;
  type: SearchItemType;
  title: string;
  subtitle: string;
  href: string;
  keywords: string[];
  pillar: BrandPillar;
}
