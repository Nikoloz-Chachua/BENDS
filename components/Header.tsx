'use client';

import { useEffect, useState } from 'react';

export default function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.dataset.menu = open ? 'open' : 'closed';
  }, [open]);

  return (
    <header className="header">
      <a className="brand" href="#top" aria-label="BENDS home"><span>B</span><span>E</span><span>N</span><span>D</span><span>S</span></a>
      <button className="menu-button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
        <span>{open ? 'CLOSE' : 'MENU'}</span><i />
      </button>
      <nav id="site-nav" className={open ? 'nav open' : 'nav'} aria-label="Primary">
        <a tabIndex={open ? 0 : undefined} onClick={() => setOpen(false)} href="#work">WORK</a>
        <a tabIndex={open ? 0 : undefined} onClick={() => setOpen(false)} href="#studio">STUDIO</a>
        <a tabIndex={open ? 0 : undefined} onClick={() => setOpen(false)} href="#contact">START A PROJECT</a>
      </nav>
    </header>
  );
}
