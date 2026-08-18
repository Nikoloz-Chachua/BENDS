import type { Metadata } from 'next';

export const SITE_URL = 'https://bends-digital-studio.vercel.app';
export const SITEMAP_LAST_MODIFIED = '2026-08-18';

export const seo = {
  en: {
    title: 'BENDS — Custom Website Design & Development in Tbilisi',
    description: 'BENDS is a digital studio in Tbilisi designing and developing custom websites for businesses in Georgia.',
    path: '/',
    locale: 'en_US',
    language: 'en',
  },
  ka: {
    title: 'BENDS — ვებსაიტების დიზაინი და დეველოპმენტი თბილისში',
    description: 'BENDS არის თბილისის ციფრული სტუდია, რომელიც საქართველოს ბიზნესებისთვის ქმნის ინდივიდუალურ ვებსაიტებს — დიზაინიდან დეველოპმენტამდე.',
    path: '/ka',
    locale: 'ka_GE',
    language: 'ka',
  },
} as const;

export const languageAlternates = {
  en: `${SITE_URL}/`,
  ka: `${SITE_URL}/ka`,
  'x-default': `${SITE_URL}/`,
};

export function pageMetadata(locale: keyof typeof seo): Metadata {
  const page = seo[locale];
  const url = new URL(page.path, SITE_URL).toString();

  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: url, languages: languageAlternates },
    openGraph: {
      title: page.title,
      description: page.description,
      type: 'website',
      url,
      siteName: 'BENDS',
      locale: page.locale,
      alternateLocale: locale === 'en' ? ['ka_GE'] : ['en_US'],
      images: [{ url: `${SITE_URL}/og-image.svg`, alt: 'BENDS digital studio' }],
    },
    twitter: {
      card: 'summary_large_image',
      title: page.title,
      description: page.description,
      images: [`${SITE_URL}/og-image.svg`],
    },
  };
}

export function structuredData(locale: keyof typeof seo) {
  const page = seo[locale];
  const pageUrl = new URL(page.path, SITE_URL).toString();
  const organizationId = `${SITE_URL}/#organization`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'ProfessionalService'],
        '@id': organizationId,
        name: 'BENDS',
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/icon.svg`,
        image: `${SITE_URL}/og-image.svg`,
        email: 'bends.ge@gmail.com',
        description: page.description,
        areaServed: { '@type': 'Country', name: 'Georgia' },
        knowsLanguage: ['en', 'ka'],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: pageUrl,
        name: 'BENDS',
        description: page.description,
        inLanguage: page.language,
        publisher: { '@id': organizationId },
      },
    ],
  };
}

export function serializeJsonLd(value: ReturnType<typeof structuredData>) {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}
