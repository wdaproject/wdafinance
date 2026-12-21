import type { ResearchArticle } from '@/lib/types';

export const RESEARCH_ARTICLES: ResearchArticle[] = [
  {
    slug: 'duration-convexity-bond-pricing-guide',
    title: 'Duration & Convexity: Measuring Fixed-Income Rate Sensitivity',
    category: 'Financial Explainer',
    divisionSlug: 'fixed-income-money-markets',
    pillar: 'brown',
    publishedAt: '2026-12-10',
    readTime: '7 min read',
    author: 'WDA Finance Research Desk',
    summary:
      'Why bond prices react asymmetrically to interest-rate shifts and how Macaulay duration, modified duration, and convexity quantify downside risk.',
    keyTakeaways: [
      'Lower-coupon, longer-maturity bonds carry higher duration and greater price volatility.',
      'Modified duration approximates percentage price change linearly for small yield moves.',
      'Positive convexity cushions losses when yields rise and amplifies gains when yields fall.',
    ],
    sections: [
      {
        heading: 'The Inverse Price–Yield Relationship',
        paragraphs: [
          'A fixed-rate bond promises known nominal coupons and principal repayment at maturity. When prevailing market yields increase, newly issued bonds offer higher coupons, pushing the market price of existing lower-coupon bonds down until their Yield to Maturity aligns with market alternatives.',
          'Because discounting compounds exponentially with maturity, price sensitivity is steeper at low yields than at high yields — giving bond price-yield curves their characteristic convex shape.',
        ],
        formula: 'ΔP / P ≈ −ModDuration × Δy + ½ × Convexity × (Δy)²',
      },
      {
        heading: 'Practical Application for Analysts',
        paragraphs: [
          'Use the WDA Finance Bond YTM Calculator to compute exact Macaulay and Modified Duration from coupon rate, maturity, and market price. Comparing duration across Treasury and corporate holdings lets portfolio managers immunise interest-rate exposure.',
        ],
      },
    ],
    relatedCalculators: ['bond-ytm', 'present-value'],
    datastatvizLink: {
      label: 'Global Interest Rate Trends on DataStatViz',
      href: 'https://datastatviz.org/explore',
    },
    isDemo: true,
  },
  {
    slug: 'wacc-sensitivity-in-dcf-valuation',
    title: 'Why Small Changes in WACC Reshape DCF Enterprise Valuations',
    category: 'Market Research',
    divisionSlug: 'corporate-finance',
    pillar: 'brown',
    publishedAt: '2026-12-04',
    readTime: '8 min read',
    author: 'WDA Finance Research Desk',
    summary:
      'A structured look at how equity risk premiums, capital-structure weights, and terminal growth assumptions amplify valuation swings in long-duration companies.',
    keyTakeaways: [
      'Terminal value often accounts for 60–80% of total DCF enterprise value.',
      'A 100 bps rise in WACC can compress high-growth DCF valuations by 15–25%.',
      'Always present sensitivity matrices across WACC and terminal growth rather than a single point estimate.',
    ],
    sections: [
      {
        heading: 'Terminal Value Leverage',
        paragraphs: [
          'In the Gordon Growth formulation of terminal value, the denominator is (WACC − g). When WACC approaches the perpetual growth rate g, even modest moves in risk-free Treasury yields or equity beta shift implied enterprise value dramatically.',
        ],
        formula: 'TV = FCFₙ × (1 + g) / (WACC − g)',
      },
      {
        heading: 'Building Defensible Discount Rates',
        paragraphs: [
          'Analysts should anchor the risk-free rate in the currency of projected cash flows, apply forward-looking market-value debt/equity weights rather than historical book values, and verify that cost of equity reflects operational and leverage risk via CAPM.',
        ],
      },
    ],
    relatedCalculators: ['wacc', 'capm', 'npv', 'irr'],
    isDemo: true,
  },
  {
    slug: 'black-scholes-greeks-intuition',
    title: 'Reading Option Greeks: Delta, Gamma, Vega & Theta in Practice',
    category: 'Quantitative Note',
    divisionSlug: 'derivatives-structured-products',
    pillar: 'blue',
    publishedAt: '2026-11-26',
    readTime: '9 min read',
    author: 'WDA Quantitative Desk',
    summary:
      'Translating the partial derivatives of the Black-Scholes-Merton formula into practical risk-management intuition for option hedging and pricing.',
    keyTakeaways: [
      'Delta measures directional price sensitivity and approximates risk-neutral exercise probability.',
      'Gamma peaks near the money as expiration approaches, increasing rebalancing costs.',
      'Vega highlights sensitivity to implied volatility shifts; Theta quantifies daily time decay.',
    ],
    sections: [
      {
        heading: 'Decomposing Option Price Risk',
        paragraphs: [
          'Rather than viewing an option price as a single static figure, quantitative desks decompose profit-and-loss into first- and second-order exposures to underlying price (Delta, Gamma), time passing (Theta), implied volatility (Vega), and interest rates (Rho).',
        ],
        formula: 'dV ≈ Δ·dS + ½·Γ·(dS)² + ν·dσ + Θ·dt + ρ·dr',
      },
      {
        heading: 'Model Assumptions & Real-World Frictions',
        paragraphs: [
          'Constant volatility and continuous trading rarely hold in live markets. Implied volatility smiles emerge precisely because equity returns display negative skewness and heavier tails than the log-normal assumption.',
        ],
      },
    ],
    relatedCalculators: ['black-scholes', 'value-at-risk', 'portfolio-variance'],
    isDemo: true,
  },
  {
    slug: 'diversification-limits-correlation-regimes',
    title: 'Correlation Regimes: When Diversification Works—and When It Breaks',
    category: 'Company Analysis',
    divisionSlug: 'quantitative-finance',
    pillar: 'green',
    publishedAt: '2026-11-18',
    readTime: '6 min read',
    author: 'WDA Quantitative Desk',
    summary:
      'Examining how portfolio variance depends critically on cross-asset correlations, and why crisis spikes require tail-risk metrics alongside Sharpe ratios.',
    keyTakeaways: [
      'Diversification lowers portfolio variance whenever asset correlation ρ is strictly less than +1.',
      'During liquidity shocks, correlations between risky assets frequently spike toward +1.',
      'Pair volatility with Maximum Drawdown and Expected Shortfall (CVaR) for downside robustness.',
    ],
    sections: [
      {
        heading: 'The Covariance Multiplier',
        paragraphs: [
          'In large portfolios, the number of covariance terms grows quadratically (N² − N) while individual variance terms grow linearly (N). Consequently, long-term portfolio risk is dominated by how assets move together rather than standalone volatility.',
        ],
        formula: 'σₚ² = w₁²σ₁² + w₂²σ₂² + 2·w₁·w₂·ρ·σ₁·σ₂',
      },
      {
        heading: 'Stress-Testing Assumptions',
        paragraphs: [
          'Use the Portfolio Variance Calculator to slide correlation from −1.0 to +1.0 and observe how quickly diversification benefits evaporate when correlations rise.',
        ],
      },
    ],
    relatedCalculators: ['portfolio-variance', 'portfolio-return', 'sharpe-ratio', 'max-drawdown'],
    isDemo: true,
  },
];

export const RESEARCH_BY_SLUG: Record<string, ResearchArticle> = Object.fromEntries(
  RESEARCH_ARTICLES.map((a) => [a.slug, a]),
);
