import Image from 'next/image';
import type { projects } from '@/data/projects';
type Project=(typeof projects)[number];
export default function BrowserFrame({ project }: { project: Project }) {
  return (
    <article className={`browser stage-scene project-${project.slug}`} data-theme={project.theme}>
      <div className="browser-bar">
        <i /><i /><i />
        <span>{project.name.toLowerCase()}.world</span>
        <b>{project.number} / 03</b>
      </div>
      <div className="scene">
        <Image className="capture-layer" src={project.capture} fill sizes="100vw" alt="" aria-hidden="true" />
        <div className="capture-wash" />
        <div className="scene-nav">
          <strong>{project.name}</strong>
          <span>{project.category} — {project.year}</span>
        </div>
        {project.slug === 'zecar' && <>
          <div className="zecar-copy"><small>INSPECTED. CONSIDERED.</small><h3>Find your<br />next road.</h3></div>
          <Image className="scene-image car" src={project.image} width={900} height={600} sizes="(max-width: 767px) 86vw, 50vw" alt="Chevrolet Trailblazer in the ZECAR showroom world" />
        </>}
        {project.slug === 'axis11' && <>
          <Image className="scene-image football" src={project.image} fill sizes="100vw" alt="Nike football boots from the AXIS11 campaign" />
          <div className="axis-copy"><small>01:90 / EVERY MINUTE COUNTS</small><h3>BUILT FOR<br />THE FULL 90.</h3></div>
        </>}
        {project.slug === 'formula' && <>
          <div className="formula-copy"><small>PERFORMANCE, CONSIDERED</small><h3>WHAT’S YOUR<br />FORMULA?</h3></div>
          <div className="orbit"><i /><i /><Image src={project.image} width={420} height={420} sizes="(max-width: 767px) 50vw, 22vw" alt="Creatine product in the Fitness Formula product world" /></div>
        </>}
        <a className="live-link" href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${project.name} live site (opens in a new tab)`}>VISIT LIVE ↗</a>
      </div>
    </article>
  );
}
