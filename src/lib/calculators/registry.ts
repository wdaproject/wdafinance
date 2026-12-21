import type { CalculatorCategoryId, CalculatorDefinition } from '@/lib/types';
import { CALCULATORS_PART_1 } from './definitions-part1';
import { CALCULATORS_PART_2 } from './definitions-part2';

export const CALCULATORS: CalculatorDefinition[] = [
  ...CALCULATORS_PART_1,
  ...CALCULATORS_PART_2,
];

export const CALCULATOR_BY_SLUG: Record<string, CalculatorDefinition> = Object.fromEntries(
  CALCULATORS.map((calc) => [calc.slug, calc]),
);

export function getCalculatorBySlug(slug: string): CalculatorDefinition | undefined {
  return CALCULATOR_BY_SLUG[slug];
}

export function getCalculatorsByCategory(category: CalculatorCategoryId): CalculatorDefinition[] {
  return CALCULATORS.filter((c) => c.category === category);
}

export function getFeaturedCalculators(): CalculatorDefinition[] {
  return CALCULATORS.filter((c) => c.featured);
}

export function getRelatedCalculators(slugs: string[]): CalculatorDefinition[] {
  return slugs
    .map((s) => CALCULATOR_BY_SLUG[s])
    .filter((c): c is CalculatorDefinition => Boolean(c));
}
