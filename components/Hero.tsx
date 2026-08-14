'use client';

import Image from 'next/image';
import { type PointerEvent } from 'react';
import { projects } from '@/data/projects';

export default function Hero() {
  function move(event: PointerEvent<HTMLElement>) {
    if (matchMedia('(pointer: coarse), (prefers-reduced-motion: reduce)').matches) return;
    const x = (event.clientX / window.innerWidth - 0.5) * 8;
    const y = (event.clientY / window.innerHeight - 0.5) * 6;
    event.currentTarget.style.setProperty('--hero-x', `${x}px`);
    event.currentTarget.style.setProperty('--hero-y', `${y}px`);
  }

  return <section className="cover" id="top" onPointerMove={move}>
    <div className="cover-rule rule-kink" aria-hidden="true" />
    <p className="cover-label">INDEPENDENT DIGITAL STUDIO <span>TBILISI / 2026</span></p>
    <h1>WE BUILD AROUND<br />THE BUSINESS.</h1>
    <p className="cover-deck">Digital design and development for businesses that should not look interchangeable.</p>
    <div className="cover-collage" aria-label="Selected project worlds">
      <div className="cover-slice cover-zecar"><Image src={projects[0].capture} fill priority sizes="45vw" alt="ZECAR automotive catalogue" /></div>
      <div className="cover-slice cover-axis"><Image src={projects[1].image} fill priority sizes="35vw" alt="AXIS11 football campaign" /></div>
      <div className="cover-slice cover-formula"><Image src={projects[2].altImage} fill priority sizes="30vw" alt="Fitness Formula product" /></div>
      <span className="collage-caption">THREE BUSINESSES / THREE VISUAL SYSTEMS</span>
    </div>
    <nav className="cover-index" aria-label="Project index">
      {projects.map(project => <a key={project.slug} href={`#${project.slug}`}><b>{project.number}</b> {project.name}</a>)}
    </nav>
  </section>;
}
