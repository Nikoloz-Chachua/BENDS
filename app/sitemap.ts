import type { MetadataRoute } from 'next';
import { languageAlternates, SITE_URL, SITEMAP_LAST_MODIFIED } from './seo';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', '/ka'].map(path => ({
    url: new URL(path, SITE_URL).toString(),
    lastModified: SITEMAP_LAST_MODIFIED,
    changeFrequency: 'monthly' as const,
    priority: 1,
    alternates: { languages: languageAlternates },
  }));
}
