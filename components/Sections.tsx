'use client';
import { FormEvent, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { CONTACT_URL, projects } from '@/data/projects';

export function Manifesto() {
  return <section className="studio" id="studio" data-reveal>
    <div className="section-kink rule-kink" aria-hidden="true" />
    <p className="section-label">STUDIO / APPROACH</p>
    <h2>We do not start<br />with a style.<br /><span>We start with<br />the business.</span></h2>
    <p className="studio-proof">Identity and audience set the direction.<br />Product and system make it useful.</p>
  </section>;
}

export function WorkIndex() {
  return <section className="directory" aria-labelledby="directory-title" data-reveal>
    <header><p className="section-label">INDEX / 01—03</p><h2 id="directory-title">WORK DIRECTORY</h2></header>
    {projects.map((project, index) => <a className={`directory-row dir-${project.slug}`} key={project.slug} href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${project.name} live site (opens in a new tab)`}>
      <span>{project.number}</span><strong>{project.name}</strong><em>{project.category}</em><b>{project.year} ↗</b>
      <span className="directory-crop"><Image src={project.altImage} fill sizes="280px" alt="" /></span>
      <i style={{ '--row': index } as React.CSSProperties} />
    </a>)}
  </section>;
}

const processSteps = [
  ['Understand the business.', 'Audience, ambition, and constraint.'],
  ['Shape the identity.', 'A visual language with a reason.'],
  ['Build the system.', 'Design and development in one loop.'],
  ['Launch and refine.', 'Test the details, then keep learning.'],
];

export function Process() {
  return <section className="method" data-reveal>
    <p className="section-label">METHOD / FOUR PARTS</p>
    <h2>FROM FIRST QUESTION<br />TO WORKING SYSTEM.</h2>
    <ol>{processSteps.map(([title, detail], index) => <li key={title}><span>0{index + 1}</span><strong>{title}</strong><p>{detail}</p></li>)}</ol>
  </section>;
}

export function ContactCTA() {
  const [open, setOpen] = useState(false); const [brief, setBrief] = useState(''); const [status, setStatus] = useState('');
  const dialog = useRef<HTMLDialogElement>(null); const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => { const node = dialog.current; if (!node) return; if (open && !node.open) { node.showModal(); document.body.classList.add('dialog-open'); } if (!open && node.open) node.close(); return () => document.body.classList.remove('dialog-open'); }, [open]);
  function close() { setOpen(false); document.body.classList.remove('dialog-open'); requestAnimationFrame(() => trigger.current?.focus()); }
  function generate(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const data = new FormData(event.currentTarget); const value = (key: string) => String(data.get(key) || 'Not specified').trim() || 'Not specified'; setBrief(`PROJECT BRIEF\n\nName: ${value('name')}\nBusiness: ${value('business')}\nBuild: ${value('build')}\nProject note: ${value('note')}\nBudget: ${value('budget')}\nTimeline: ${value('timeline')}`); setStatus('Project brief ready to copy.'); }
  async function copy() { await navigator.clipboard.writeText(brief); setStatus('Project brief copied.'); }
  return <section className="contact" id="contact" data-reveal>
    <div className="section-kink rule-kink" aria-hidden="true" />
    <p className="section-label">START / A CONVERSATION</p>
    <h2>A WEBSITE SHOULD FIT<br />THE BUSINESS — <span>NOT THE<br />OTHER WAY AROUND.</span></h2>
    {CONTACT_URL ? <a className="contact-trigger" href={CONTACT_URL}>START A PROJECT ↗</a> : <button ref={trigger} className="contact-trigger" type="button" onClick={() => setOpen(true)}>START A PROJECT ↗</button>}
    <dialog ref={dialog} className="project-dialog" aria-labelledby="project-dialog-title" onCancel={event => { event.preventDefault(); close(); }} onClose={() => { setOpen(false); document.body.classList.remove('dialog-open'); }}>
      <button className="dialog-close" type="button" onClick={close} aria-label="Close start a project dialog">CLOSE ×</button>
      <div className="dialog-heading"><p>PROJECT INQUIRY / BENDS</p><h2 id="project-dialog-title">Start a project</h2><p>Generate a practical brief, copy it, and send it through your preferred contact channel.</p></div>
      <form onSubmit={generate}><label>Name<input name="name" required autoComplete="name" /></label><label>Business<input name="business" required autoComplete="organization" /></label><label>What are we building?<select name="build" required defaultValue=""><option value="" disabled>Select one</option><option>Website</option><option>E-commerce</option><option>Interactive experience</option><option>Custom system</option></select></label><label className="field-wide">Project note<textarea name="note" required rows={3} /></label><label>Budget <span>/ OPTIONAL</span><input name="budget" /></label><label>Timeline <span>/ OPTIONAL</span><input name="timeline" /></label><div className="dialog-actions"><button type="submit">GENERATE BRIEF ↘</button><button type="button" disabled={!brief} onClick={copy}>COPY PROJECT BRIEF</button><output role="status" aria-live="polite">{status}</output></div></form>
      {brief && <pre className="brief-preview">{brief}</pre>}
    </dialog>
  </section>;
}

export function Footer() { return <footer><strong>BENDS</strong><span>Tbilisi, Georgia</span><span>2026</span><a href="#top">BACK TO TOP ↑</a></footer>; }
