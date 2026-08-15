import Header from './Header';
import Hero from './Hero';
import ProjectChapters from './ProjectChapters';
import { Capabilities, ContactCTA, Footer, Manifesto, Process } from './Sections';
import { copy, type Locale } from '@/data/localization';

export default function PortfolioPage({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const schema = { '@context': 'https://schema.org', '@type': 'Organization', name: 'BENDS', description: locale === 'ka' ? 'ციფრული დიზაინისა და დეველოპმენტის სტუდია თბილისში, საქართველოში.' : 'Digital design and development studio in Tbilisi, Georgia.', address: { '@type': 'PostalAddress', addressLocality: locale === 'ka' ? 'თბილისი' : 'Tbilisi', addressCountry: 'GE' } };
  return <div className={`portfolio-page lang-${locale}`} lang={locale}><a className="skip-link" href="#main">{text.skip}</a><Header locale={locale} text={text} /><main id="main"><Hero text={text} /><Manifesto text={text} /><ProjectChapters text={text} /><Capabilities text={text} /><Process text={text} /><ContactCTA text={text} /></main><Footer text={text} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} /></div>;
}
