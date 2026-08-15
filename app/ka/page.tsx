import type { Metadata } from 'next';
import PortfolioPage from '@/components/PortfolioPage';

export const metadata: Metadata = {
  title: 'BENDS — ციფრული დიზაინი და დეველოპმენტი',
  description: 'თითოეულ ბიზნესზე მორგებული ვებსაიტები და ციფრული გამოცდილებები.',
  alternates: { canonical: '/ka', languages: { en: '/', ka: '/ka' } },
  openGraph: { title: 'BENDS — ციფრული დიზაინი და დეველოპმენტი', description: 'თითოეულ ბიზნესზე მორგებული ვებსაიტები და ციფრული გამოცდილებები.', type: 'website', locale: 'ka_GE', images: ['/og-image.svg'] },
};
export default function GeorgianHome() { return <PortfolioPage locale="ka" />; }
