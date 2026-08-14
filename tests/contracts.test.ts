import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTACT_URL, projects } from '../data/projects';

describe('portfolio contracts', () => {
  it('has three unique secure live projects and owned capture textures', () => {
    expect(projects).toHaveLength(3);
    expect(new Set(projects.map((project) => project.slug)).size).toBe(3);
    for (const project of projects) {
      expect(new URL(project.url).protocol).toBe('https:');
      expect(fs.existsSync(`public${project.image}`)).toBe(true);
      expect(fs.existsSync(`public${project.capture}`)).toBe(true);
      expect(fs.statSync(`public${project.capture}`).size).toBeLessThan(350_000);
    }
  });

  it('does not fabricate contact destination', () => expect(CONTACT_URL).toBeNull());

  it('uses a local project brief instead of a fake submission destination', () => {
    const sections = fs.readFileSync('components/Sections.tsx', 'utf8');
    expect(sections).toContain('COPY PROJECT BRIEF');
    expect(sections).toContain('navigator.clipboard.writeText');
    expect(sections).not.toMatch(/mailto:|action=/);
  });

  it('uses three independent editorial chapters without a pinned runway', () => {
    const chapters = fs.readFileSync('components/ProjectChapters.tsx', 'utf8');
    const css = fs.readFileSync('app/globals.css', 'utf8');
    expect(chapters).toContain('className="chapter zecar"');
    expect(chapters).toContain('className="chapter axis"');
    expect(chapters).toContain('className="chapter formula"');
    expect(css).not.toMatch(/position:\s*sticky|500svh|perspective\s*:/);
  });

  it('removes WebGL, GSAP, browser chrome, and V1 stage architecture', () => {
    const source = fs.readFileSync('app/page.tsx', 'utf8') + fs.readFileSync('components/ProjectChapters.tsx', 'utf8');
    const pkg = fs.readFileSync('package.json', 'utf8');
    expect(source).not.toMatch(/BendCanvas|BrowserFrame|ProjectStage|ScrollTrigger|three/i);
    expect(pkg).not.toMatch(/"three"|"gsap"|@gsap/);
  });

  it('keeps reduced motion and progressive content contracts', () => {
    const css = fs.readFileSync('app/globals.css', 'utf8');
    const page = fs.readFileSync('app/page.tsx', 'utf8');
    expect(css).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/);
    expect(css).toContain('[data-reveal]{opacity:1;transform:none}');
    expect(page).toContain('ProjectChapters');
  });
});
