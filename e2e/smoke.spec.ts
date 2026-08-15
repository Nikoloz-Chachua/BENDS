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

test('hero is complete, overflow-free, and requests no GLB at idle', async ({ page }) => {
  const glbs: string[] = [];
  page.on('request', request => { if (request.url().endsWith('.glb')) glbs.push(request.url()); });
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/WE BUILD.*AROUND THE.*BUSINESS\./s);
  await expect(page.locator('.cover canvas')).toHaveCount(0);
  expect(glbs).toEqual([]);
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

test('creatine drag rotates yaw and pitch without changing camera distance', async ({ page }) => {
  await page.goto('/');
  const surface = await ready(page, 'creatine');
  const initialDistance = await surface.getAttribute('data-camera-distance');
  const initialRotationX = await surface.getAttribute('data-rotation-x');
  const initialRotationY = await surface.getAttribute('data-rotation-y');
  const box = await surface.boundingBox();
  expect(box).not.toBeNull();

  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width / 2 + 120, box!.y + box!.height / 2 + 90, { steps: 6 });
  await page.mouse.up();

  expect(await surface.getAttribute('data-rotation-x')).not.toBe(initialRotationX);
  expect(await surface.getAttribute('data-rotation-y')).not.toBe(initialRotationY);
  expect(await surface.getAttribute('data-camera-distance')).toBe(initialDistance);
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

test('touch drag rotates exact surface while page scroll stays fixed', async ({ page }, testInfo) => {
  test.skip(!['mobile', 'mobile-wide', 'narrow', 'tablet'].includes(testInfo.project.name));
  await page.goto('/');
  const surface = await ready(page, 'axis-kit');
  const box = await surface.boundingBox();
  const scrollBefore = await page.evaluate(() => scrollY);
  await page.touchscreen.tap(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await surface.dispatchEvent('pointerdown', { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, clientX: box!.x + 120, clientY: box!.y + 150 });
  await surface.dispatchEvent('pointermove', { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, clientX: box!.x + 175, clientY: box!.y + 195 });
  await surface.dispatchEvent('pointerup', { pointerId: 7, pointerType: 'touch', isPrimary: true, button: 0, clientX: box!.x + 175, clientY: box!.y + 195 });
  expect(await page.evaluate(() => scrollY)).toBe(scrollBefore);
  expect(Math.abs(Number(await surface.getAttribute('data-rotation-y')))).toBeGreaterThan(.1);
});

test('reduced motion retains static direct inspection and fallback contract', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/');
  const surface = await ready(page, 'axis-kit');
  const initial = await surface.getAttribute('data-rotation-y');
  await page.waitForTimeout(500);
  expect(await surface.getAttribute('data-rotation-y')).toBe(initial);
  await expect(surface).toHaveAccessibleName(/Drag left, right, up, or down to inspect. Zoom is disabled/);
  expect(await surface.getAttribute('data-model-fallback')).toBe('false');
  await context.close();
});

test('project brief remains keyboard accessible and copyable', async ({ context, page }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'START A PROJECT' }).click();
  const dialog = page.getByRole('dialog', { name: 'Start a project' });
  await dialog.getByLabel('Name').fill('Ada Lovelace');
  await dialog.getByLabel('Business').fill('Analytical Engines');
  await dialog.getByLabel('What are we building?').selectOption({ label: 'Custom system' });
  await dialog.getByLabel('Project note').fill('A precise public product experience.');
  await dialog.getByRole('button', { name: 'GENERATE BRIEF' }).click();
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
