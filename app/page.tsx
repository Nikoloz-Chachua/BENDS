import Header from '@/components/Header';
import Hero from '@/components/Hero';
import ProjectStage from '@/components/ProjectStage';
import { Capabilities, ContactCTA, Footer, Manifesto, Process, WorkIndex } from '@/components/Sections';

export default function Home() {
  const schema = { '@context': 'https://schema.org', '@type': 'Organization', name: 'BENDS', description: 'Digital design and development studio in Tbilisi, Georgia.', address: { '@type': 'PostalAddress', addressLocality: 'Tbilisi', addressCountry: 'GE' } };
  return <><a className="skip-link" href="#main">Skip to content</a><Header/><main id="main"><Hero/><Manifesto/><ProjectStage/><WorkIndex/><Capabilities/><Process/><ContactCTA/></main><Footer/><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}/></>;
}
