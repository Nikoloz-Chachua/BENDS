'use client';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { CONTACT_URL, FORMSUBMIT_ENDPOINT, PROJECT_INQUIRY_EMAIL, projects } from '@/data/projects';

export function Manifesto() {
  return <section className="studio" id="studio">
    <div className="boundary-bend" aria-hidden="true"><i /><i /><i /></div>
    <p className="section-label">STUDIO / APPROACH</p>
    <h2>Different businesses should not inherit the same website.</h2>
    <p className="studio-proof">We start with identity, audience, product, and purpose—then build the system around them.</p>
  </section>;
}

const capabilities = [
  ['VISUAL SYSTEMS', 'Identity translated into interface.'],
  ['DEVELOPMENT', 'Responsive, multilingual, production-ready.'],
  ['COMMERCE', 'Catalogues, product discovery, custom systems.'],
  ['INTERACTION', 'Motion and 3D only where they improve understanding.'],
];

export function Capabilities() {
  return <section className="capabilities" aria-labelledby="capabilities-title">
    <div className="boundary-bend" aria-hidden="true"><i /><i /><i /></div>
    <header><p className="section-label">WHAT THESE PROJECTS PROVE</p><h2 id="capabilities-title">THE WORK SETS<br />THE CAPABILITY.</h2></header>
    <dl>{capabilities.map(([title, detail], index) => <div key={title}><dt><span>0{index + 1}</span>{title}</dt><dd>{detail}</dd></div>)}</dl>
    <nav className="project-links" aria-label="Project links">{projects.map(project => <a key={project.slug} href={project.url} target="_blank" rel="noopener noreferrer">{project.number} {project.name} ↗</a>)}</nav>
  </section>;
}

const processSteps = [
  ['Understand', 'Audience, ambition, and constraint.'],
  ['Shape', 'A visual language with a reason.'],
  ['Build', 'Design and development in one loop.'],
  ['Launch', 'Test the details, then keep learning.'],
];

export function Process() {
  return <section className="method">
    <div className="boundary-bend" aria-hidden="true"><i /><i /><i /></div>
    <p className="section-label">METHOD / FOUR PARTS</p>
    <h2>UNDERSTAND <span>→</span> SHAPE <span>→</span><br />BUILD <span>→</span> LAUNCH</h2>
    <ol>{processSteps.map(([title, detail], index) => <li key={title}><span>0{index + 1}</span><strong>{title}</strong><p>{detail}</p></li>)}</ol>
  </section>;
}

export function ContactCTA() {
  const [open, setOpen] = useState(false); const [brief, setBrief] = useState(''); const [status, setStatus] = useState('');
  const [submitted, setSubmitted] = useState<Record<'name' | 'email' | 'business' | 'build' | 'note' | 'budget' | 'timeline', string> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null); const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => { const node = dialog.current; if (!node) return; if (open && !node.open) { node.showModal(); document.body.classList.add('dialog-open'); } if (!open && node.open) node.close(); return () => document.body.classList.remove('dialog-open'); }, [open]);
  function close() { setOpen(false); document.body.classList.remove('dialog-open'); requestAnimationFrame(() => trigger.current?.focus()); }
  function generate(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const data = new FormData(event.currentTarget); const raw = (key: string) => String(data.get(key) || '').trim(); const value = (key: string) => raw(key) || 'Not specified'; const values = { name: raw('name'), email: raw('email'), business: raw('business'), build: raw('build'), note: raw('note'), budget: raw('budget'), timeline: raw('timeline') }; setSubmitted(values); setBrief(`PROJECT BRIEF\n\nName: ${value('name')}\nEmail: ${value('email')}\nBusiness: ${value('business')}\nBuild: ${value('build')}\nProject note: ${value('note')}\nBudget: ${value('budget')}\nTimeline: ${value('timeline')}`); setStatus('Project brief ready to copy or send.'); }
  async function copy() { await navigator.clipboard.writeText(brief); setStatus('Project brief copied.'); }
  return <section className="contact" id="contact">
    <div className="boundary-bend" aria-hidden="true"><i /><i /><i /></div>
    <p className="section-label">START / A CONVERSATION</p>
    <h2>THE WEBSITE SHOULD FIT<br />THE BUSINESS.<br /><span>NOT THE OTHER WAY AROUND.</span></h2>
    {CONTACT_URL ? <a className="contact-trigger" href={CONTACT_URL}>START A PROJECT ↗</a> : <button ref={trigger} className="contact-trigger" type="button" onClick={() => setOpen(true)}>START A PROJECT ↗</button>}
    <dialog ref={dialog} className="project-dialog" aria-labelledby="project-dialog-title" onCancel={event => { event.preventDefault(); close(); }} onClose={() => { setOpen(false); document.body.classList.remove('dialog-open'); }}>
      <button className="dialog-close" type="button" onClick={close} aria-label="Close start a project dialog">CLOSE ×</button>
      <div className="dialog-heading"><p>PROJECT INQUIRY / BENDS</p><h2 id="project-dialog-title">Start a project</h2><p>Generate a practical brief, then copy it or send the complete inquiry directly to BENDS.</p></div>
      <form onSubmit={generate}><label>Name<input name="name" required autoComplete="name" /></label><label>Email<input name="email" type="email" required autoComplete="email" /></label><label>Business<input name="business" required autoComplete="organization" /></label><label>What are we building?<select name="build" required defaultValue=""><option value="" disabled>Select one</option><option>Website</option><option>E-commerce</option><option>Interactive experience</option><option>Custom system</option></select></label><label className="field-wide">Project note<textarea name="note" required rows={3} /></label><label>Budget <span>/ OPTIONAL</span><input name="budget" /></label><label>Timeline <span>/ OPTIONAL</span><input name="timeline" /></label><div className="dialog-actions"><button type="submit">GENERATE BRIEF ↘</button><button type="button" disabled={!brief} onClick={copy}>COPY PROJECT BRIEF</button><output role="status" aria-live="polite">{status}</output></div></form>
      {brief && submitted && <><pre className="brief-preview">{brief}</pre><form className="inquiry-send" action={FORMSUBMIT_ENDPOINT} method="POST" target="_blank" rel="noopener"><input type="hidden" name="name" value={submitted.name} /><input type="hidden" name="email" value={submitted.email} /><input type="hidden" name="business" value={submitted.business} /><input type="hidden" name="build" value={submitted.build} /><input type="hidden" name="note" value={submitted.note} /><input type="hidden" name="budget" value={submitted.budget} /><input type="hidden" name="timeline" value={submitted.timeline} /><input type="hidden" name="brief" value={brief} /><input type="hidden" name="_subject" value="BENDS project inquiry" /><input type="text" name="_honey" value="" onChange={() => undefined} tabIndex={-1} autoComplete="off" aria-hidden="true" /><input type="hidden" name="_captcha" value="true" /><p>Submission sends this brief to {PROJECT_INQUIRY_EMAIL} through FormSubmit and may require a spam-protection check in a new tab.</p><button type="submit">SEND TO BENDS ↗</button></form></>}
    </dialog>
  </section>;
}

export function Footer() { return <footer><strong>BENDS</strong><span>Tbilisi, Georgia</span><span>2026</span><a href="#top">BACK TO TOP ↑</a></footer>; }
