'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { Locale, PortfolioCopy } from '@/data/localization';

export default function Header({ locale, text }: { locale: Locale; text: PortfolioCopy }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.dataset.menu = open ? 'open' : 'closed';
  }, [open]);

  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  return (
    <header className="header">
      <a className="brand" href="#top" aria-label={text.header.home}><span>B</span><span>E</span><span>N</span><span>D</span><span>S</span></a>
      <nav className="language-switcher" aria-label={text.header.language}><Link href="/" lang="en" aria-current={locale === 'en' ? 'page' : undefined}>EN</Link><span>/</span><Link href="/ka" lang="ka" aria-current={locale === 'ka' ? 'page' : undefined}>KA</Link></nav>
      <button className="menu-button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
        <span>{open ? text.header.close : text.header.menu}</span><i />
      </button>
      <nav id="site-nav" className={open ? 'nav open' : 'nav'} aria-label={text.header.primary}>
        <a tabIndex={open ? 0 : undefined} onClick={() => setOpen(false)} href="#work">{text.header.work}</a>
        <a tabIndex={open ? 0 : undefined} onClick={() => setOpen(false)} href="#studio">{text.header.studio}</a>
        <a tabIndex={open ? 0 : undefined} onClick={() => setOpen(false)} href="#contact">{text.header.start}</a>
      </nav>
    </header>
  );
}
