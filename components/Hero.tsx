import { projects } from '@/data/projects';

export default function Hero() {
  return <section className="cover" id="top">
    <div className="cover-facts cover-facts-top" aria-label="Studio details">
      <span>TBILISI / GEORGIA</span><span>DESIGN + DEVELOPMENT</span><span>2026</span>
    </div>
    <h1><span>WE BUILD</span><span className="cover-around">AROUND THE</span><span>BUSINESS.</span></h1>
    <div className="cover-bend" aria-hidden="true"><i /><i /><i /></div>
    <p className="cover-deck">A digital studio designing each website around the business it belongs to.</p>
    <nav className="cover-index" aria-label="Selected projects">
      {projects.map(project => <a key={project.slug} href={`#${project.slug}`}><b>{project.number}</b><span>{project.name}</span></a>)}
    </nav>
  </section>;
}
