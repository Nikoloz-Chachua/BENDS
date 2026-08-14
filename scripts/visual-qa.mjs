import { chromium } from '@playwright/test';
import fs from 'node:fs';

fs.rmSync('.hermes/screenshots-v4', { recursive: true, force: true });
fs.mkdirSync('.hermes/screenshots-v4', { recursive: true });
const browser = await chromium.launch({ headless: true });
const resetFocus = page => page.evaluate(() => {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  document.body.focus({ preventScroll: true });
});
const capture = async (page, locator, path) => {
  await resetFocus(page);
  await locator.screenshot({ path });
};
const shots = [
  ['desktop', 1440, 900], ['mobile', 390, 844], ['narrow', 320, 700],
  ['wide-mobile', 430, 932], ['tablet', 768, 1024], ['short', 1280, 577],
];
for (const [name, width, height] of shots) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:3200', { waitUntil: 'networkidle' });
  await resetFocus(page);
  await page.screenshot({ path: `.hermes/screenshots-v4/${name}-hero.png` });
  for (const [label, selector] of [['zecar', '#zecar'], ['axis', '#axis11'], ['formula', '#formula'], ['method', '.method'], ['contact', '.contact']]) {
    const section = page.locator(selector);
    await section.scrollIntoViewIfNeeded();
    if (label === 'axis') await page.locator('[data-model-stage="axis-kit"] [data-model-ready="true"]').waitFor({ timeout: 20000 });
    if (label === 'formula') await page.locator('[data-model-stage="creatine"] [data-model-ready="true"]').waitFor({ timeout: 20000 });
    await capture(page, section, `.hermes/screenshots-v4/${name}-${label}.png`);
  }
  const axis = page.locator('[data-model-stage="axis-kit"] [data-model-ready="true"]');
  await axis.scrollIntoViewIfNeeded();
  const box = await axis.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down(); await page.mouse.move(box.x + box.width / 2 + 100, box.y + box.height / 2 + 12, { steps: 4 }); await page.mouse.up();
  await capture(page, page.locator('#axis11'), `.hermes/screenshots-v4/${name}-axis-yaw.png`);
  await page.locator('#formula').scrollIntoViewIfNeeded();
  await page.getByRole('button', { name: 'PHRINO CREATINE' }).click();
  await page.locator('[data-model-stage="phrino-creatine"] [data-model-ready="true"]').waitFor({ timeout: 20000 });
  await capture(page, page.locator('#formula'), `.hermes/screenshots-v4/${name}-formula-phrino-creatine.png`);
  await page.close();
}
await browser.close();
