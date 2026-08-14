import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTACT_URL, projects } from '../data/projects';

describe('portfolio contracts', () => {
  it('has three unique secure live projects and retained provenance captures', () => {
    expect(projects).toHaveLength(3);
    expect(new Set(projects.map((project) => project.slug)).size).toBe(3);
    for (const project of projects) {
      expect(new URL(project.url).protocol).toBe('https:');
      expect(fs.existsSync(`public${project.image}`)).toBe(true);
      expect(fs.existsSync(`public${project.capture}`)).toBe(true);
      expect(fs.statSync(`public${project.capture}`).size).toBeLessThan(350_000);
    }
  });

  it('never renders captures in the hero or project chapters', () => {
    for (const file of ['components/Hero.tsx', 'components/ProjectChapters.tsx']) {
      const source = fs.readFileSync(file, 'utf8');
      expect(source).not.toMatch(/\.capture|captures\//);
    }
  });

  it('renders Formula as original, accessible CSS artwork rather than a packshot', () => {
    const chapters = fs.readFileSync('components/ProjectChapters.tsx', 'utf8');
    expect(chapters).toContain('className="formula-jar"');
    expect(chapters).toContain('role="img"');
    expect(chapters).toContain('aria-label="Original illustrated off-white Fitness Formula electrolyte blend jar');
    expect(chapters).not.toMatch(/formula\.image|formula\.altImage/);
    for (const copy of ['FITNESS FORMULA', 'ELECTROLYTE', 'Na + K + Mg', '30 SERVINGS']) {
      expect(chapters).toContain(copy);
    }
  });

  it('has no ambient keyframes, parallax handlers, or scroll choreography', () => {
    const css = fs.readFileSync('app/globals.css', 'utf8');
    const hero = fs.readFileSync('components/Hero.tsx', 'utf8');
    const page = fs.readFileSync('app/page.tsx', 'utf8');
    expect(css).not.toMatch(/@keyframes|animation:/);
    expect(hero).not.toMatch(/PointerEvent|onPointerMove|clientX|clientY/);
    expect(page).not.toContain('Motion');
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
    expect(css).toMatch(/prefers-reduced-motion/);
    expect(page).toContain('ProjectChapters');
  });
});
