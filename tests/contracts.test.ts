import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CONTACT_URL, FORMSUBMIT_ENDPOINT, PROJECT_INQUIRY_EMAIL, projects } from '../data/projects';
import { copy, type Locale, type PortfolioCopy } from '../data/localization';
import robots from '../app/robots';
import sitemap from '../app/sitemap';
import { languageAlternates, pageMetadata, serializeJsonLd, SITE_URL, structuredData } from '../app/seo';

const models = [
  ['public/models/axis11-psg-jordan-home-kit.glb', 2_781_704],
  ['public/models/fitness-formula-creatine-jar.glb', 159_196],
  ['public/models/fitness-formula-phrino-creatine.glb', 329_884],
] as const;

describe('V4 portfolio contracts', () => {
  it('has four secure showcase projects including Daymark and the exact owned GLBs', () => {
    expect(projects).toHaveLength(4);
    for (const project of projects) expect(new URL(project.url).protocol).toBe('https:');
    expect(projects.find(project => project.slug === 'daymark')).toMatchObject({
      name: 'DAYMARK',
      url: 'https://daymark-showcase.vercel.app',
    });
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
    const css = fs.readFileSync('app/globals.css', 'utf8');
    expect(loader).toMatch(/dynamic\(\(\) => import\('\.\/InteractiveModel'\)/);
    expect(loader).toContain('IntersectionObserver');
    expect(css).toMatch(/\.model-drag-surface\{[^}]*touch-action:pan-y/);
    expect(css).not.toMatch(/\.model-drag-surface\{[^}]*touch-action:none/);
    expect(stage).toContain("addEventListener('pointermove'");
    expect(stage).not.toMatch(/setAnimationLoop|autoplay|ambient/i);
    expect(stage).toMatch(/Quaternion|quaternion/);
    expect(stage).toMatch(/prefers-reduced-motion/);
    expect(copy.en.model.unavailable).toBe('3D OBJECT UNAVAILABLE');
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
    expect(copy.en.hero.intro).toContain("I’m Nikoloz, a young developer from Tbilisi.");
    expect(copy.en.hero.intro).toContain("cars, football, and the gym");
    expect(copy.en.hero.status).toContain('Only ZECAR is live—not a prototype.');
    expect(copy.en.hero.status).toContain('AXIS11, PULSE 78, and DAYMARK are self-initiated prototype websites.');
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
    expect(sections).toMatch(/<label>\{text\.contact\.email\}<input name="email" type="email" required autoComplete="email"/);
    expect(sections).toContain("${labels.email}: ${value('email')}");
    expect(sections).toMatch(/brief && submitted && <><pre[^>]*>\{brief\}<\/pre><form[^>]+action=\{FORMSUBMIT_ENDPOINT\}[^>]+method="POST"[^>]+target="_blank"/);
    for (const name of ['name', 'email', 'business', 'build', 'note', 'budget', 'timeline', 'brief']) {
      expect(sections).toContain(`name="${name}"`);
    }
    expect(sections).toMatch(/name="_subject"[^>]+value="BENDS project inquiry"/);
    expect(sections).toMatch(/name="_honey"[^>]+value=""/);
    expect(sections).toMatch(/name="_captcha"[^>]+value="true"/);
    expect(copy.en.contact.send).toContain('SEND TO BENDS');
  });
});

describe('English and Georgian localization contracts', () => {
  it('provides structurally identical typed dictionaries', () => {
    const locales: Locale[] = ['en', 'ka'];
    const dictionaries: Record<Locale, PortfolioCopy> = copy;
    expect(locales.map(locale => dictionaries[locale])).toHaveLength(2);
    expect(Object.keys(copy.ka)).toEqual(Object.keys(copy.en));
  });

  it('preserves the required exact Georgian direction', () => {
    const rendered = JSON.stringify(copy.ka);
    for (const phrase of [
      'ვქმნით / ბიზნესზე მორგებულ / ონლაინ ეკოსისტემას.',
      'მხოლოდ ZECAR-ია მოქმედი ვებსაიტი — არა პროტოტიპი. AXIS11, PULSE 78 და DAYMARK პირადი კონცეფციის პროტოტიპებია.',
      'სხვადასხვა ბიზნესს ერთნაირი ვებსაიტი არ უნდა მოერგოს.',
      'შექმნილია ისე, როგორც ადამიანები რეალურად ეძებენ მანქანას.',
      'შექმნილია სრული 90 წუთისთვის.',
      'რა არის შენი / ფორმულა?',
      'ნამუშევარი აჩვენებს შესაძლებლობას.',
      'გაგება → ფორმირება → შექმნა → გაშვება',
      'ვებსაიტი ბიზნესს უნდა მოერგოს. / და არა პირიქით.',
      'დაიწყე პროექტი ↗',
      'BENDS-ს გაუგზავნე ↗',
      'თავში დაბრუნება ↑',
    ]) expect(rendered).toContain(phrase);
    expect(copy.ka.hero.intro).toBe('');
    expect(rendered).not.toContain('მე ნიკოლოზი ვარ');
    expect(copy.en.hero.headingText).toBe('WE BUILD / AROUND THE / BUSINESS.');
    expect(copy.en.hero.intro).toBe('I’m Nikoloz, a young developer from Tbilisi. I chose these worlds because they’re mine too: cars, football, and the gym.');
  });

  it('explains touch scrolling and sideways model spinning in both languages', () => {
    expect(copy.en.model.interactive).toMatch(/vertical swipe.*scroll.*sideways drag.*spin/i);
    expect(copy.en.model.drag).toMatch(/swipe.*scroll.*drag.*spin/i);
    expect(copy.ka.model.interactive).toMatch(/ვერტიკალური.*გადაახვევს.*გვერდით.*დაატრიალებს/i);
    expect(copy.ka.model.drag).toMatch(/გადაახვიე.*დაატრიალე/i);
  });

  it('adds a static Georgian route, language links, metadata alternates, and sitemap entry', () => {
    expect(fs.existsSync('app/ka/page.tsx')).toBe(true);
    const renderer = fs.readFileSync('components/PortfolioPage.tsx', 'utf8');
    expect(renderer).toContain('locale: Locale');
    expect(renderer).toContain('lang={locale}');
    const header = fs.readFileSync('components/Header.tsx', 'utf8');
    expect(header).toContain('language-switcher');
    expect(header).toMatch(/href=.*\/ka/);
    expect(pageMetadata('en').alternates).toEqual({ canonical: `${SITE_URL}/`, languages: languageAlternates });
    expect(pageMetadata('ka').alternates).toEqual({ canonical: `${SITE_URL}/ka`, languages: languageAlternates });
    expect(languageAlternates['x-default']).toBe(`${SITE_URL}/`);
  });

  it('keeps user-facing copy out of localized section components', () => {
    for (const path of ['components/Header.tsx', 'components/Hero.tsx', 'components/ProjectChapters.tsx', 'components/Sections.tsx', 'components/ModelStage.tsx', 'components/InteractiveModel.tsx']) {
      expect(fs.readFileSync(path, 'utf8')).toContain('PortfolioCopy');
    }
  });
});

describe('SEO contracts', () => {
  it('uses the exact searchable BENDS Digital Studio brand naturally', () => {
    const english = pageMetadata('en');
    const georgian = pageMetadata('ka');
    expect(english.title).toContain('BENDS Digital Studio');
    expect(english.description).toMatch(/BENDS Digital Studio.*Tbilisi.*custom websites.*Georgia/i);
    expect(georgian.title).toContain('BENDS Digital Studio');
    expect(georgian.description).toMatch(/BENDS Digital Studio.*თბილისის.*საქართველოს.*ინდივიდუალურ ვებსაიტებს/i);
    expect(english.openGraph).toMatchObject({ url: `${SITE_URL}/`, locale: 'en_US', siteName: 'BENDS Digital Studio' });
    expect(georgian.openGraph).toMatchObject({ url: `${SITE_URL}/ka`, locale: 'ka_GE', siteName: 'BENDS Digital Studio' });
    expect(copy.en.hero.discipline).toContain('BENDS DIGITAL STUDIO');
    expect(copy.ka.hero.discipline).toContain('BENDS DIGITAL STUDIO');
  });

  it('describes only the verified BENDS organization and localized website', () => {
    for (const locale of ['en', 'ka'] as const) {
      const graph = structuredData(locale)['@graph'];
      expect(graph[0]).toMatchObject({
        '@type': ['Organization', 'ProfessionalService'],
        name: 'BENDS Digital Studio',
        alternateName: 'BENDS',
        url: `${SITE_URL}/`,
        email: PROJECT_INQUIRY_EMAIL,
        areaServed: { '@type': 'Country', name: 'Georgia' },
      });
      expect(graph[1]).toMatchObject({ '@type': 'WebSite', name: 'BENDS Digital Studio', alternateName: 'BENDS', inLanguage: locale });
      expect(serializeJsonLd(structuredData(locale))).not.toContain('<');
      expect(graph[0]).not.toHaveProperty('aggregateRating');
      expect(graph[0]).not.toHaveProperty('telephone');
      expect(graph[0]).not.toHaveProperty('address');
      expect(graph[0]).not.toHaveProperty('sameAs');
    }
  });

  it('publishes stable localized sitemap URLs and production robots directives', () => {
    const entries = sitemap();
    expect(entries.map(entry => entry.url)).toEqual([`${SITE_URL}/`, `${SITE_URL}/ka`]);
    for (const entry of entries) {
      expect(entry.lastModified).toBe('2026-08-18');
      expect(entry.alternates?.languages).toEqual(languageAlternates);
    }
    expect(robots()).toEqual({
      rules: { userAgent: '*', allow: '/' },
      sitemap: `${SITE_URL}/sitemap.xml`,
      host: SITE_URL,
    });
  });
});
