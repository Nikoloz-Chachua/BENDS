import { projects } from '@/data/projects';
import type { PortfolioCopy } from '@/data/localization';

export default function Hero({ text }: { text: PortfolioCopy }) {
  return <section className="cover" id="top">
    <div className="cover-facts cover-facts-top" aria-label={text.hero.details}>
      <span>{text.hero.location}</span><span>{text.hero.discipline}</span><span>2026</span>
    </div>
    <h1><span>{text.hero.heading[0]}</span><span className="cover-around">{text.hero.heading[1]}</span><span>{text.hero.heading[2]}</span></h1>
    <div className="cover-bend" aria-hidden="true"><i /><i /><i /></div>
    <div className="cover-context">
      {text.hero.intro && <p className="cover-intro">{text.hero.intro}</p>}
      <p className="cover-status">{text.hero.status}</p>
    </div>
    <nav className="cover-index" aria-label={text.hero.selected}>
      {projects.map(project => <a key={project.slug} href={`#${project.slug}`}><b>{project.number}</b><span>{project.name}</span></a>)}
    </nav>
  </section>;
}
