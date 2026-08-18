import type { Metadata } from 'next';
import PortfolioPage from '@/components/PortfolioPage';
import { pageMetadata, serializeJsonLd, structuredData } from './seo';

export const metadata: Metadata = pageMetadata('en');

export default function Home() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData('en')) }} /><PortfolioPage locale="en" /></>;
}
