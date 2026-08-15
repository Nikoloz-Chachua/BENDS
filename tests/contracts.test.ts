import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTACT_URL, FORMSUBMIT_ENDPOINT, PROJECT_INQUIRY_EMAIL, projects } from '../data/projects';

const models = [
  ['public/models/axis11-psg-jordan-home-kit.glb', 2_781_704],
  ['public/models/fitness-formula-creatine-jar.glb', 159_196],
  ['public/models/fitness-formula-phrino-creatine.glb', 329_884],
] as const;

describe('V4 portfolio contracts', () => {
  it('has three secure live projects and the exact owned GLBs', () => {
    expect(projects).toHaveLength(3);
    for (const project of projects) expect(new URL(project.url).protocol).toBe('https:');
    for (const [path, bytes] of models) expect(fs.statSync(path).size).toBe(bytes);
  });

  it('removes rejected cutouts, captures, fake jar, and electrolyte concept', () => {
    expect(fs.existsSync('public/images/axis-product-cutout.png')).toBe(false);
    const rendered = ['components/Hero.tsx', 'components/ProjectChapters.tsx', 'components/FormulaModelSelector.tsx', 'app/globals.css'].map(path => fs.readFileSync(path, 'utf8')).join('\n');
    expect(rendered).not.toMatch(/captures\/|formula-jar|ELECTROLYTE|Na \+ K \+ Mg|axis-product|browser|Fitness Formula/i);
  });

  it('uses one reusable, lazy, direct-manipulation model stage', () => {
    const loader = fs.readFileSync('components/ModelStage.tsx', 'utf8');
    const stage = fs.readFileSync('components/InteractiveModel.tsx', 'utf8');
    expect(loader).toMatch(/dynamic\(\(\) => import\('\.\/InteractiveModel'\)/);
    expect(loader).toContain('IntersectionObserver');
    expect(stage).toContain("touch-action:none".replace('touch-action:none', 'model-drag-surface'));
    expect(stage).toContain("addEventListener('pointermove'");
    expect(stage).not.toMatch(/setAnimationLoop|autoplay|ambient/i);
    expect(stage).toMatch(/Quaternion|quaternion/);
    expect(stage).toMatch(/prefers-reduced-motion/);
    expect(stage).toContain('3D OBJECT UNAVAILABLE');
  });

  it('keeps Formula identity, front poses, and responsive fitting honest', () => {
    const selector = fs.readFileSync('components/FormulaModelSelector.tsx', 'utf8');
    const stage = fs.readFileSync('components/InteractiveModel.tsx', 'utf8');
    expect(selector).toContain('initialEuler: [0, -Math.PI / 2, 0]');
    expect(selector).toContain("key: 'phrino-creatine'");
    expect(selector).toContain('PHRINO CREATINE');
    expect(selector).not.toMatch(/pre-workout/i);
    expect(stage).toContain('safeFraction = .8');
    expect(stage).toContain('horizontalTangent = verticalTangent * camera.aspect');
    expect(stage).toContain("host.dataset.boundsSafe = 'true'");
    expect(stage).not.toMatch(/camera\.position\.set\(0, 0,|shadow\.position\.set\(0,/);
  });

  it('keeps the full ZECAR vehicle with contained image fitting', () => {
    const css = fs.readFileSync('app/globals.css', 'utf8');
    expect(css).toMatch(/\.zecar-panorama img\{[^}]*object-fit:contain/);
    expect(css).not.toMatch(/\.zecar-panorama img\{[^}]*object-fit:cover/);
  });

  it('keeps the hero media-free and uses only one ZECAR plate', () => {
    const hero = fs.readFileSync('components/Hero.tsx', 'utf8');
    const chapters = fs.readFileSync('components/ProjectChapters.tsx', 'utf8');
    expect(hero).not.toMatch(/Image|Model|canvas|video/);
    expect(chapters.match(/zecar-panorama/g)).toHaveLength(1);
    expect(chapters).not.toContain('zecar-detail');
  });

  it('states Nikoloz personal context and every project status honestly in the hero', () => {
    const hero = fs.readFileSync('components/Hero.tsx', 'utf8');
    expect(hero).toContain("I’m Nikoloz, a young developer from Tbilisi.");
    expect(hero).toContain("cars, football, and the gym");
    expect(hero).toContain('Only ZECAR is live—not a prototype.');
    expect(hero).toContain('AXIS11 and PULSE 78 are self-initiated prototype websites.');
  });

  it('has no ambient animation, parallax, pinning, or scroll choreography', () => {
    const css = fs.readFileSync('app/globals.css', 'utf8');
    const source = fs.readFileSync('components/InteractiveModel.tsx', 'utf8');
    expect(css).not.toMatch(/@keyframes|animation:|position:\s*sticky/);
    expect(source).not.toMatch(/setAnimationLoop|requestAnimationFrame\s*\(\s*render\s*\)/);
  });

  it('preserves reduced motion and honest local contact', () => {
    expect(fs.readFileSync('app/globals.css', 'utf8')).toMatch(/prefers-reduced-motion/);
    expect(CONTACT_URL).toBeNull();
    const sections = fs.readFileSync('components/Sections.tsx', 'utf8');
    expect(sections).toContain('navigator.clipboard.writeText');
    expect(sections).not.toMatch(/mailto:/);
  });

  it('centralizes the BENDS inquiry recipient and standard FormSubmit endpoint', () => {
    expect(PROJECT_INQUIRY_EMAIL).toBe('bends.ge@gmail.com');
    expect(FORMSUBMIT_ENDPOINT).toBe(`https://formsubmit.co/${PROJECT_INQUIRY_EMAIL}`);
  });

  it('requires an accessible reply email and renders a real FormSubmit POST only after generation', () => {
    const sections = fs.readFileSync('components/Sections.tsx', 'utf8');
    expect(sections).toMatch(/<label>Email<input name="email" type="email" required autoComplete="email"/);
    expect(sections).toContain('Email: ${value(\'email\')}');
    expect(sections).toMatch(/brief && submitted && <><pre[^>]*>\{brief\}<\/pre><form[^>]+action=\{FORMSUBMIT_ENDPOINT\}[^>]+method="POST"[^>]+target="_blank"/);
    for (const name of ['name', 'email', 'business', 'build', 'note', 'budget', 'timeline', 'brief']) {
      expect(sections).toContain(`name="${name}"`);
    }
    expect(sections).toMatch(/name="_subject"[^>]+value="BENDS project inquiry"/);
    expect(sections).toMatch(/name="_honey"[^>]+value=""/);
    expect(sections).toMatch(/name="_captcha"[^>]+value="true"/);
    expect(sections).toMatch(/type="submit">SEND TO BENDS/);
  });
});
