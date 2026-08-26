import { expect, test, type Page } from '@playwright/test';

async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
}

async function ready(page: Page, key: string) {
  const stage = page.locator(`[data-model-stage="${key}"]`);
  await stage.scrollIntoViewIfNeeded();
  const surface = stage.locator('[data-model-ready="true"]');
  await expect(surface).toBeVisible({ timeout: 20_000 });
  return surface;
}

type TouchPoint = { x: number; y: number };

async function realTouchDrag(page: Page, from: TouchPoint, to: TouchPoint, steps = 8) {
  const session = await page.context().newCDPSession(page);
  const point = (x: number, y: number) => [{ x: Math.round(x), y: Math.round(y), id: 1, radiusX: 1, radiusY: 1, force: 1 }];
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(from.x, from.y) });
  for (let index = 1; index <= steps; index += 1) {
    const progress = index / steps;
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: point(from.x + (to.x - from.x) * progress, from.y + (to.y - from.y) * progress),
    });
    await page.waitForTimeout(16);
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();
}

test('hero is complete, overflow-free, and requests no GLB at idle', async ({ page }) => {
  const glbs: string[] = [];
  page.on('request', request => { if (request.url().endsWith('.glb')) glbs.push(request.url()); });
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/WE BUILD.*AROUND THE.*BUSINESS\./s);
  await expect(page.locator('.cover-intro')).toContainText('I’m Nikoloz, a young developer from Tbilisi. I chose these worlds because they’re mine too: cars, football, and the gym.');
  await expect(page.locator('.cover-status')).toHaveText('Only ZECAR is live—not a prototype. AXIS11, PULSE 78, and DAYMARK are self-initiated prototype websites.');
  await expect(page.locator('.cover canvas')).toHaveCount(0);
  expect(glbs).toEqual([]);
  await noOverflow(page);
});

test('showcase display titles open each corresponding website', async ({ page }) => {
  await page.goto('/');
  const destinations = [
    ['ZECAR', 'https://zecar-green.vercel.app/cars'],
    ['BUILT FOR THE FULL 90.', 'https://football-gear-store.vercel.app'],
    ['WHAT’S YOUR FORMULA?', 'https://fitness-formula-concept.vercel.app/en'],
    ['DAYMARK', 'https://daymark-showcase.vercel.app'],
  ] as const;
  for (const [name, href] of destinations) {
    const title = page.getByRole('link', { name, exact: true });
    await expect(title).toHaveAttribute('href', href);
    await expect(title).toHaveAttribute('target', '_blank');
    await expect(title).toHaveAttribute('rel', /noopener/);
  }
});

test('hero copy is visible and contained at every viewport', async ({ page }) => {
  await page.goto('/');
  for (const selector of ['.cover-intro', '.cover-status', '.cover-index']) {
    const element = page.locator(selector);
    await expect(element).toBeVisible();
    expect(await element.evaluate(node => {
      const rect = node.getBoundingClientRect();
      return rect.top >= 0 && rect.bottom <= window.innerHeight && rect.left >= 0 && rect.right <= window.innerWidth;
    })).toBe(true);
  }
  await noOverflow(page);
});

test('owned model files are served and rejected treatments are absent', async ({ request, page }) => {
  for (const path of ['/models/axis11-psg-jordan-home-kit.glb', '/models/fitness-formula-creatine-jar.glb', '/models/fitness-formula-phrino-creatine.glb']) {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toMatch(/max-age|public/);
  }
  await page.goto('/');
  await expect(page.locator('body')).not.toContainText(/ELECTROLYTE|Na K Mg/i);
  await expect(page.locator('.formula-jar,.axis-product,.browser,[src*="captures"],[src*="axis-product"]')).toHaveCount(0);
});

test('AXIS becomes ready and direct drag changes yaw and pitch without zoom', async ({ page }) => {
  await page.goto('/');
  const surface = await ready(page, 'axis-kit');
  expect(await surface.evaluate(node => getComputedStyle(node).touchAction)).toBe('pan-y');
  const box = await surface.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width / 2 + 80, box!.y + box!.height / 2 + 55, { steps: 5 });
  await page.mouse.up();
  expect(Math.abs(Number(await surface.getAttribute('data-rotation-x')))).toBeGreaterThan(.1);
  expect(Math.abs(Number(await surface.getAttribute('data-rotation-y')))).toBeGreaterThan(.1);
  const beforeWheel = await surface.getAttribute('data-camera-distance');
  await surface.hover(); await page.mouse.wheel(0, 500);
  expect(await surface.getAttribute('data-camera-distance')).toBe(beforeWheel);
  await noOverflow(page);
});

test('both Formula objects select and become ready', async ({ page }) => {
  await page.goto('/');
  await ready(page, 'creatine');
  const creatine = page.locator('[data-model-stage="creatine"] [data-model-ready="true"]');
  await expect(creatine).toHaveAttribute('data-bounds-safe', 'true');
  await expect(creatine).toHaveAccessibleName(/Creatine Monohydrate/);
  await page.getByRole('button', { name: 'PHRINO CREATINE' }).click();
  const phrino = await ready(page, 'phrino-creatine');
  await expect(phrino).toHaveAttribute('data-bounds-safe', 'true');
  await expect(phrino).toHaveAccessibleName(/Phrino Creatine Monohydrate/);
  await expect(page.getByRole('button', { name: 'PHRINO CREATINE' })).toHaveAttribute('aria-pressed', 'true');
});

test('creatine tumbles on arbitrary axes, coasts briefly, and never changes camera distance', async ({ page }) => {
  await page.goto('/');
  const surface = await ready(page, 'creatine');
  const initialDistance = await surface.getAttribute('data-camera-distance');
  const initialQuaternion = await surface.getAttribute('data-quaternion');
  const box = await surface.boundingBox();
  expect(box).not.toBeNull();

  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width / 2 + 95, box!.y + box!.height / 2 + 70, { steps: 4 });
  await page.mouse.move(box!.x + box!.width / 2 + 145, box!.y + box!.height / 2 - 35, { steps: 3 });
  await page.mouse.up();

  const releasedDistance = await surface.getAttribute('data-camera-distance');
  const releasedQuaternion = await surface.getAttribute('data-quaternion');
  expect(releasedQuaternion).not.toBe(initialQuaternion);
  const components = releasedQuaternion!.split(',').map(Number);
  expect(components.slice(0, 3).filter(value => Math.abs(value) > .01).length).toBeGreaterThanOrEqual(3);
  await page.waitForTimeout(80);
  expect(await surface.getAttribute('data-quaternion')).not.toBe(releasedQuaternion);
  await page.waitForTimeout(1200);
  expect(await surface.getAttribute('data-camera-distance')).toBe(initialDistance);
  expect(releasedDistance).toBe(initialDistance);
});

test('skip link is clipped unless keyboard focus is visible and ZECAR uses contain', async ({ page }) => {
  await page.goto('/');
  const skip = page.locator('.skip-link');
  expect(await skip.evaluate(node => getComputedStyle(node).clipPath)).not.toBe('none');
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  expect(await skip.evaluate(node => getComputedStyle(node).clipPath)).toBe('none');
  expect(await page.locator('.zecar-panorama img').evaluate(node => getComputedStyle(node).objectFit)).toBe('contain');
});

test('real vertical touch over a model scrolls without rotating it', async ({ page }, testInfo) => {
  test.skip(!['mobile', 'mobile-wide', 'narrow', 'tablet'].includes(testInfo.project.name));
  await page.goto('/');
  const surface = await ready(page, 'axis-kit');
  expect(await surface.evaluate(node => getComputedStyle(node).touchAction)).toBe('pan-y');
  const box = await surface.boundingBox();
  expect(box).not.toBeNull();
  const scrollBefore = await page.evaluate(() => scrollY);
  const quaternionBefore = await surface.getAttribute('data-quaternion');
  const x = box!.x + box!.width / 2;
  const startY = Math.min(box!.y + box!.height - 40, 700);
  await realTouchDrag(page, { x, y: startY }, { x: x + 3, y: Math.max(box!.y + 40, startY - 240) });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(scrollBefore + 80);
  expect(await surface.getAttribute('data-quaternion')).toBe(quaternionBefore);
});

test('real horizontal touch spins with fixed camera and fixed page position', async ({ page }, testInfo) => {
  test.skip(!['mobile', 'mobile-wide', 'narrow', 'tablet'].includes(testInfo.project.name));
  await page.goto('/');
  const surface = await ready(page, 'axis-kit');
  const box = await surface.boundingBox();
  expect(box).not.toBeNull();
  const scrollBefore = await page.evaluate(() => scrollY);
  const quaternionBefore = await surface.getAttribute('data-quaternion');
  const distanceBefore = await surface.getAttribute('data-camera-distance');
  const y = Math.max(40, Math.min(box!.y + box!.height / 2, 760));
  await realTouchDrag(page, { x: box!.x + box!.width * .3, y }, { x: box!.x + box!.width * .7, y: y + 3 });
  expect(await page.evaluate(() => scrollY)).toBe(scrollBefore);
  expect(await surface.getAttribute('data-quaternion')).not.toBe(quaternionBefore);
  expect(await surface.getAttribute('data-camera-distance')).toBe(distanceBefore);
});

test('pointer cancellation abandons a touch gesture without inertia', async ({ page }, testInfo) => {
  test.skip(!['mobile', 'mobile-wide', 'narrow', 'tablet'].includes(testInfo.project.name));
  await page.goto('/');
  const surface = await ready(page, 'axis-kit');
  const box = await surface.boundingBox();
  expect(box).not.toBeNull();
  const x = box!.x + box!.width / 2;
  const y = box!.y + box!.height / 2;
  await surface.dispatchEvent('pointerdown', { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, clientX: x, clientY: y });
  await surface.dispatchEvent('pointermove', { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, clientX: x + 80, clientY: y + 2 });
  await surface.dispatchEvent('pointercancel', { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, clientX: x + 80, clientY: y + 2 });
  const cancelled = await surface.getAttribute('data-quaternion');
  await page.waitForTimeout(150);
  expect(await surface.getAttribute('data-quaternion')).toBe(cancelled);
});

test('reduced motion permits direct tumble but stops immediately on release', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/');
  const surface = await ready(page, 'axis-kit');
  const box = await surface.boundingBox();
  const initial = await surface.getAttribute('data-quaternion');
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width / 2 + 90, box!.y + box!.height / 2 + 65, { steps: 4 });
  await page.mouse.up();
  const released = await surface.getAttribute('data-quaternion');
  expect(released).not.toBe(initial);
  await page.waitForTimeout(150);
  expect(await surface.getAttribute('data-quaternion')).toBe(released);
  await expect(surface).toHaveAccessibleName(/vertical swipe scrolls the page.*sideways drag spins the object.*Zoom is disabled/i);
  expect(await surface.getAttribute('data-model-fallback')).toBe('false');
  await context.close();
});

test('project brief remains keyboard accessible and copyable', async ({ context, page }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'START A PROJECT' }).click();
  const dialog = page.getByRole('dialog', { name: 'Start a project' });
  await dialog.getByLabel('Name').fill('Ada Lovelace');
  await dialog.getByLabel('Email').fill('ada@example.com');
  await dialog.getByLabel('Business').fill('Analytical Engines');
  await dialog.getByLabel('What are we building?').selectOption({ label: 'Custom system' });
  await dialog.getByLabel('Project note').fill('A precise public product experience.');
  await dialog.getByLabel(/Budget/).fill('$10k–$20k');
  await dialog.getByLabel(/Timeline/).fill('Q4 2026');
  await expect(dialog.getByRole('button', { name: 'SEND TO BENDS' })).toHaveCount(0);
  await dialog.getByRole('button', { name: 'GENERATE BRIEF' }).click();
  const send = dialog.getByRole('button', { name: 'SEND TO BENDS' });
  await expect(send).toBeVisible();
  await expect(send).toBeEnabled();
  const sendForm = send.locator('xpath=ancestor::form');
  await expect(sendForm).toHaveAttribute('action', 'https://formsubmit.co/bends.ge@gmail.com');
  await expect(sendForm).toHaveAttribute('method', /post/i);
  await expect(sendForm).toHaveAttribute('target', '_blank');
  expect(await sendForm.evaluate(form => Object.fromEntries(new FormData(form as HTMLFormElement)))).toEqual({
    _captcha: 'true',
    _honey: '',
    _subject: 'BENDS project inquiry',
    brief: expect.stringContaining('Email: ada@example.com'),
    budget: '$10k–$20k',
    build: 'Custom system',
    business: 'Analytical Engines',
    email: 'ada@example.com',
    name: 'Ada Lovelace',
    note: 'A precise public product experience.',
    timeline: 'Q4 2026',
  });
  await dialog.getByRole('button', { name: 'COPY PROJECT BRIEF' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Business: Analytical Engines');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'START A PROJECT' })).toBeFocused();
});

test('short layout keeps method and contact reachable', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'short');
  await page.goto('/');
  for (const selector of ['.method', '.contact']) {
    await page.locator(selector).scrollIntoViewIfNeeded();
    await expect(page.locator(selector)).toBeVisible();
    await noOverflow(page);
  }
});

test('Georgian route localizes the complete portfolio and switches back to English', async ({ page }) => {
  await page.goto('/ka');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ka');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ვქმნითბიზნესზე მორგებულონლაინ ეკოსისტემას.');
  await expect(page.locator('.cover-intro')).toHaveCount(0);
  await expect(page.locator('.cover-status')).toHaveText('მხოლოდ ZECAR-ია მოქმედი ვებსაიტი — არა პროტოტიპი. AXIS11, PULSE 78 და DAYMARK პირადი კონცეფციის პროტოტიპებია.');
  for (const heading of ['სხვადასხვა ბიზნესს ერთნაირი ვებსაიტი არ უნდა მოერგოს.', 'შექმნილია სრული 90 წუთისთვის.', 'რა არის შენი ფორმულა?', 'ნამუშევარი აჩვენებს შესაძლებლობას.']) {
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
  }
  const menu = page.getByRole('button', { name: 'მენიუ' });
  if (await menu.isVisible()) await menu.click();
  await expect(page.getByRole('navigation', { name: 'მთავარი ნავიგაცია' })).toContainText('პროექტები');
  await expect(page.getByRole('link', { name: 'EN', exact: true })).toHaveAttribute('href', '/');
  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('WE BUILDAROUND THEBUSINESS.');
  await expect(page.locator('.cover-intro')).toHaveText('I’m Nikoloz, a young developer from Tbilisi. I chose these worlds because they’re mine too: cars, football, and the gym.');
});

test('Georgian 3D instructions, brief generation, copy, and POST contract work', async ({ context, page }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/ka');
  const surface = await ready(page, 'axis-kit');
  await expect(surface).toHaveAccessibleName(/ინტერაქტიული 3D ობიექტი.*მასშტაბირება გამორთულია/);
  await page.getByRole('button', { name: 'დაიწყე პროექტი' }).click();
  const dialog = page.getByRole('dialog', { name: 'დაიწყე პროექტი' });
  await dialog.getByLabel('სახელი').fill('ანა');
  await dialog.getByLabel('ელფოსტა').fill('ana@example.com');
  await dialog.getByLabel('ბიზნესი').fill('სტუდია');
  await dialog.getByLabel('რას ვქმნით?').selectOption({ label: 'ინდივიდუალური სისტემა' });
  await dialog.getByLabel('პროექტის აღწერა').fill('ზუსტი ციფრული გამოცდილება.');
  await dialog.getByRole('button', { name: 'ბრიფის შექმნა' }).click();
  const send = dialog.getByRole('button', { name: 'BENDS-ს გაუგზავნე' });
  const sendForm = send.locator('xpath=ancestor::form');
  await expect(sendForm).toHaveAttribute('action', 'https://formsubmit.co/bends.ge@gmail.com');
  await expect(sendForm).toHaveAttribute('method', /post/i);
  expect(await sendForm.evaluate(form => Object.fromEntries(new FormData(form as HTMLFormElement)))).toMatchObject({
    _captcha: 'true', _honey: '', _subject: 'BENDS project inquiry', email: 'ana@example.com', build: 'Custom system',
  });
  await dialog.getByRole('button', { name: 'ბრიფის კოპირება' }).click();
  const copiedBrief = await page.evaluate(() => navigator.clipboard.readText());
  expect(copiedBrief).toContain('ბიზნესი: სტუდია');
  expect(copiedBrief).toContain('რას ვქმნით?: ინდივიდუალური სისტემა');
  expect(copiedBrief).not.toContain('Custom system');
  await noOverflow(page);
});

test('Georgian page has no horizontal overflow', async ({ page }) => {
  await page.goto('/ka');
  await noOverflow(page);
  for (const selector of ['.cover', '.studio', '.axis', '.formula', '.capabilities', '.method', '.contact']) {
    await page.locator(selector).scrollIntoViewIfNeeded();
    await noOverflow(page);
  }
});

test('Georgian mobile hero keeps its heading above the decorative line', async ({ page }, testInfo) => {
  test.skip(!['mobile', 'mobile-wide', 'narrow'].includes(testInfo.project.name));
  await page.goto('/ka');
  const spacing = await page.evaluate(() => {
    const heading = document.querySelector('.cover h1')!.getBoundingClientRect();
    const line = document.querySelector('.cover-bend')!.getBoundingClientRect();
    const context = document.querySelector('.cover-context')!.getBoundingClientRect();
    return { above: line.top - heading.bottom, below: context.top - line.bottom };
  });
  expect(spacing.above).toBeGreaterThanOrEqual(8);
  expect(spacing.below).toBeGreaterThanOrEqual(8);
});
