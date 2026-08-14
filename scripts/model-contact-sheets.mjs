import { chromium } from '@playwright/test';
import fs from 'node:fs';

const origin = process.env.QA_ORIGIN ?? 'http://127.0.0.1:3200';
const output = '.hermes/screenshots-v4/contact-sheets';
const steps = Array.from({ length: 8 }, (_, index) => index * 45);
fs.mkdirSync(output, { recursive: true });

const browser = await chromium.launch({ headless: true });

for (const product of [
  { key: 'creatine', button: null, title: 'CREATINE — CONTROLLED YAW' },
  { key: 'phrino-creatine', button: 'PHRINO CREATINE', title: 'PHRINO CREATINE — CONTROLLED YAW' },
]) {
  const page = await browser.newPage({ viewport: { width: 900, height: 760 }, deviceScaleFactor: 1 });
  await page.goto(origin, { waitUntil: 'networkidle' });
  await page.locator('#formula').scrollIntoViewIfNeeded();
  if (product.button) await page.getByRole('button', { name: product.button }).click();
  const surface = page.locator(`[data-model-stage="${product.key}"] [data-model-ready="true"]`);
  await surface.waitFor({ timeout: 20_000 });
  await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur());

  const frames = [];
  const box = await surface.boundingBox();
  if (!box) throw new Error(`No bounds for ${product.key}`);
  for (const degrees of steps) {
    if (degrees > 0) {
      const delta = (Math.PI / 4) / 0.009;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width / 2 + delta, box.y + box.height / 2, { steps: 4 });
      await page.mouse.up();
    }
    frames.push((await surface.screenshot()).toString('base64'));
  }

  const sheet = await browser.newPage({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 1 });
  await sheet.setContent(`<!doctype html><style>
    *{box-sizing:border-box}body{margin:0;padding:30px;background:#181818;color:#fff;font:14px Arial}
    h1{margin:0 0 20px;font-size:22px;letter-spacing:.1em}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
    figure{margin:0;background:#eee6d8;border:1px solid #555}img{display:block;width:100%;height:405px;object-fit:cover}
    figcaption{padding:10px;background:#282828;text-align:center;font-weight:700;letter-spacing:.12em}
  </style><h1>${product.title}</h1><div class="grid">${frames.map((frame, index) =>
    `<figure><img src="data:image/png;base64,${frame}"><figcaption>YAW +${steps[index]}°</figcaption></figure>`
  ).join('')}</div>`);
  await sheet.screenshot({ path: `${output}/${product.key}-yaw-contact-sheet.png`, fullPage: true });
  await sheet.close();
  await page.close();
}

await browser.close();
