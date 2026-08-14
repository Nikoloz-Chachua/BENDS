import { expect, test, type Page } from '@playwright/test';

const expectedLinks = [
  ['ZECAR', 'https://zecar-green.vercel.app/cars'],
  ['AXIS11', 'https://football-gear-store.vercel.app'],
  ['FITNESS FORMULA', 'https://fitness-formula-concept.vercel.app/en'],
] as const;

async function expectNoOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

test('core experience, links, menu, and initial overflow', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expectNoOverflow(page);
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
  await expectNoOverflow(page);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/WE BUILD.*AROUND THE.*BUSINESS\./s);

  for (const [name, url] of expectedLinks) {
    const links = page.getByRole('link', { name: new RegExp(`Visit ${name}`) });
    await expect(links.first()).toHaveAttribute('href', url);
  }

  if (testInfo.project.name === 'mobile' || testInfo.project.name === 'narrow') {
    const menu = page.getByRole('button', { name: 'MENU' });
    await menu.click();
    await expect(page.locator('#site-nav')).toHaveClass(/open/);
    await expect(page.getByRole('link', { name: 'STUDIO' })).toBeVisible();
    await expectNoOverflow(page);
    await page.getByRole('button', { name: 'CLOSE' }).click();
    await expect(page.locator('#site-nav')).not.toHaveClass(/open/);
    await expectNoOverflow(page);
  }

  expect(errors).toEqual([]);
});

test('editorial chapters are complete, distinct, and overflow-free', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.chapter')).toHaveCount(3);
  for (const selector of ['#zecar', '#axis11', '#formula']) {
    await page.locator(selector).scrollIntoViewIfNeeded();
    await expect(page.locator(selector)).toBeVisible();
    await expectNoOverflow(page);
  }
  expect(await page.locator('canvas, .browser, .stage-runway').count()).toBe(0);
  await expect(page.locator('.formula-product')).toHaveAccessibleName(/original illustrated off-white Fitness Formula electrolyte blend jar/i);
  await expect(page.locator('.formula-product')).toContainText('ELECTROLYTE');
});

test('short viewport keeps chapter headings unclipped and every method step reachable', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'short', 'short-height regression');
  await page.goto('/');
  for (const selector of ['#zecar', '.method']) {
    await page.locator(selector).evaluate((node) => node.scrollIntoView({ block: 'start' }));
    const box = await page.locator(selector).boundingBox();
    expect(box?.y).toBeGreaterThanOrEqual(-1);
  }
  await expect(page.locator('#zecar h2')).toBeInViewport();
  await expect(page.locator('.method h2')).toBeInViewport();
  const steps = page.locator('.method li');
  await expect(steps).toHaveCount(4);
  await steps.last().scrollIntoViewIfNeeded();
  await expect(steps.last()).toBeInViewport();
  await expect(steps.last()).toContainText('Launch');
});

test('reduced motion remains complete and static', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.chapter')).toHaveCount(3);
  for (const [name] of expectedLinks) {
    await expect(page.getByRole('link', { name: new RegExp(`Visit ${name}`) }).first()).toBeVisible();
  }
  await expect(page.locator('.cover')).toHaveCSS('opacity', '1');
  await expect(page.locator('.cover h1')).toBeVisible();
  await expectNoOverflow(page);
  await context.close();
});

test('project brief dialog is honest, keyboard accessible, and copyable', async ({ context, page }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'START A PROJECT' }).click();
  const dialog = page.getByRole('dialog', { name: 'Start a project' });
  await expect(dialog).toBeVisible();
  await expect(page.locator('body')).toHaveClass(/dialog-open/);
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(dialog.locator('form')).not.toHaveAttribute('action');
  await dialog.getByLabel('Name').fill('Ada Lovelace');
  await dialog.getByLabel('Business').fill('Analytical Engines');
  await dialog.getByLabel('What are we building?').selectOption({ label: 'Custom system' });
  await dialog.getByLabel('Project note').fill('A precise public product experience.');
  await dialog.getByRole('button', { name: 'GENERATE BRIEF' }).click();
  await expect(dialog.locator('.brief-preview')).toContainText('PROJECT BRIEF');
  await dialog.getByRole('button', { name: 'COPY PROJECT BRIEF' }).click();
  await expect(dialog.getByRole('status')).toHaveText('Project brief copied.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Business: Analytical Engines');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.locator('body')).not.toHaveClass(/dialog-open/);
  await expect(page.getByRole('button', { name: 'START A PROJECT' })).toBeFocused();
});
