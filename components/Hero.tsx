import { projects } from '@/data/projects';

export default function Hero() {
  return <section className="cover" id="top">
    <div className="cover-facts cover-facts-top" aria-label="Studio details">
      <span>TBILISI / GEORGIA</span><span>DESIGN + DEVELOPMENT</span><span>2026</span>
    </div>
    <h1><span>WE BUILD</span><span className="cover-around">AROUND THE</span><span>BUSINESS.</span></h1>
    <div className="cover-bend" aria-hidden="true"><i /><i /><i /></div>
    <div className="cover-context">
      <p className="cover-intro">I’m Nikoloz, a young developer from Tbilisi. I chose these worlds because they’re mine too: cars, football, and the gym.</p>
      <p className="cover-status">Only ZECAR is live—not a prototype. AXIS11 and PULSE 78 are self-initiated prototype websites.</p>
    </div>
    <nav className="cover-index" aria-label="Selected projects">
      {projects.map(project => <a key={project.slug} href={`#${project.slug}`}><b>{project.number}</b><span>{project.name}</span></a>)}
    </nav>
  </section>;
}
