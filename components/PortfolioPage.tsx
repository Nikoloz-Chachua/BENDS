import Header from './Header';
import Hero from './Hero';
import ProjectChapters from './ProjectChapters';
import { Capabilities, ContactCTA, Footer, Manifesto, Process } from './Sections';
import { copy, type Locale } from '@/data/localization';

export default function PortfolioPage({ locale }: { locale: Locale }) {
  const text = copy[locale];
  return <div className={`portfolio-page lang-${locale}`} lang={locale}><a className="skip-link" href="#main">{text.skip}</a><Header locale={locale} text={text} /><main id="main"><Hero text={text} /><Manifesto text={text} /><ProjectChapters text={text} /><Capabilities text={text} /><Process text={text} /><ContactCTA text={text} /></main><Footer text={text} /></div>;
}
