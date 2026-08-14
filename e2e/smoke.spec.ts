import fs from 'node:fs';
import path from 'node:path';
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
  await expect(page.getByRole('heading', { name: 'BENDS' })).toBeVisible();
  await expect(page.getByText('WEBSITES BUILT')).toBeVisible();

  for (const [name, url] of expectedLinks) {
    const links = page.getByRole('link', { name: new RegExp(`Visit ${name}`) });
    await expect(links.first()).toHaveAttribute('href', url);
  }

  if (testInfo.project.name === 'mobile' || testInfo.project.name === 'narrow') {
    const menu = page.getByRole('button', { name: 'MENU' });
    await menu.click();
    await expect(page.getByRole('navigation')).toHaveClass(/open/);
    await expect(page.getByRole('link', { name: 'STUDIO' })).toBeVisible();
    await expectNoOverflow(page);
    await page.getByRole('button', { name: 'CLOSE' }).click();
    await expect(page.getByRole('navigation')).not.toHaveClass(/open/);
    await expectNoOverflow(page);
  }

  expect(errors).toEqual([]);
});

test('persistent timeline keeps an active world visible', async ({ page }, testInfo) => {
  await page.goto('/');
  const stage = page.getByTestId('project-stage');
  await stage.scrollIntoViewIfNeeded();
  const bounds = await stage.boundingBox();
  expect(bounds).not.toBeNull();
  if (testInfo.project.name === 'mobile' || testInfo.project.name === 'narrow') {
    expect(bounds!.height).toBeGreaterThan(1_500);
    expect(bounds!.height).toBeLessThan(4_000);
    await expect(page.locator('.stage-scene')).toHaveCount(3);
    await expect(page.locator('.stage-scene').first()).toBeVisible();
    await expectNoOverflow(page);
    return;
  }
  expect(bounds!.height).toBeGreaterThan(testInfo.project.name === 'short' ? 2_500 : 4_000);
  expect(bounds!.height).toBeLessThan(6_000);

  fs.mkdirSync(path.join('.artifacts', 'refined'), { recursive: true });
  for (const [index, progress] of [0.12, 0.38, 0.48, 0.64, 0.76, 0.93].entries()) {
    await page.evaluate(({ selector, progress }) => {
      const element = document.querySelector(selector)!;
      const top = element.getBoundingClientRect().top + scrollY;
      scrollTo(0, top + (element.scrollHeight - innerHeight) * progress);
    }, { selector: '[data-testid="project-stage"] .stage-runway', progress });
    await page.waitForTimeout(100);
    await expect(page.locator('.stage-scene.is-active')).toBeVisible();
    await expectNoOverflow(page);
    if (testInfo.project.name === 'desktop') {
      await page.screenshot({ path: `.artifacts/refined/stage-${index + 1}.png` });
    }
  }
});

test('reduced motion remains complete without WebGL', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('.browser')).toHaveCount(3);
  for (const [name] of expectedLinks) {
    await expect(page.getByRole('link', { name: new RegExp(`Visit ${name}`) }).first()).toBeVisible();
  }
  await expect(page.locator('.bend-canvas')).toBeHidden();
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
