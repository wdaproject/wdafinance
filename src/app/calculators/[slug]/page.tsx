import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CALCULATORS, getCalculatorBySlug } from '@/lib/calculators/registry';
import { CalculatorWorkbench } from '@/components/calculators/CalculatorWorkbench';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export function generateStaticParams() {
  return CALCULATORS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const calc = getCalculatorBySlug(slug);
  if (!calc) return { title: 'Calculator Not Found' };
  return {
    title: calc.name,
    description: calc.summary,
  };
}

export default async function CalculatorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const calc = getCalculatorBySlug(slug);
  if (!calc) notFound();

  return (
    <div className="wda-container py-8 sm:py-10">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Calculators', href: '/calculators' },
          { label: calc.name },
        ]}
      />
      <CalculatorWorkbench slug={calc.slug} />
    </div>
  );
}
