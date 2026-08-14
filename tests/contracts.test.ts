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

  it('uses one persistent sticky scene instead of article runways', () => {
    const stage = fs.readFileSync('components/ProjectStage.tsx', 'utf8');
    const css = fs.readFileSync('app/globals.css', 'utf8');
    expect(stage).toContain('className="stage-runway"');
    expect(stage).toContain('className="stage-viewport"');
    expect(stage.match(/ScrollTrigger\.create/g)).toHaveLength(1);
    expect(css).toMatch(/\.stage-runway\s*{[^}]*height:\s*500svh/s);
    expect(css).toMatch(/\.stage-viewport\s*{[^}]*position:\s*sticky/s);
  });

  it('samples project captures in a segmented WebGL plane', () => {
    const canvas = fs.readFileSync('components/BendCanvas.tsx', 'utf8');
    expect(canvas).toContain('sampler2D uProjectTexture');
    expect(canvas).toContain('texture2D(uProjectTexture');
    expect(canvas).toContain('new THREE.PlaneGeometry(3.6, 2.1, 72, 40)');
    expect(canvas).toContain("'/images/captures/zecar-screen.webp'");
    expect(canvas).toContain('detail.transition === 1 ? 1.15 : 0.78');
  });

  it('keeps reduced motion and progressive content contracts', () => {
    const css = fs.readFileSync('app/globals.css', 'utf8');
    const page = fs.readFileSync('app/page.tsx', 'utf8');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('.bend-canvas{display:none}');
    expect(page).toContain('ProjectStage');
  });
});
