import type { Metadata } from 'next';
import PortfolioPage from '@/components/PortfolioPage';
import { pageMetadata, serializeJsonLd, structuredData } from '../seo';

export const metadata: Metadata = pageMetadata('ka');

export default function GeorgianHome() {
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData('ka')) }} /><PortfolioPage locale="ka" /></>;
}
