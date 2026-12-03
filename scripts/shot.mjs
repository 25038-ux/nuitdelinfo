/* Visual review helper — screenshots key museum sections and reports console errors. */
import { chromium } from 'playwright';

const url = process.env.URL || 'http://localhost:5173';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(3000);
await page.screenshot({ path: 'shots/00-doors.png' });

// mid-opening
await page.locator('button', { hasText: 'Ouvrir les portes' }).click();
await page.waitForTimeout(1400);
await page.screenshot({ path: 'shots/00b-opening.png' });
await page.waitForTimeout(3500);
await page.screenshot({ path: 'shots/01-hall.png' });

/** Smoothly wheel-scroll to a document Y position (Lenis-friendly). */
async function wheelTo(targetY) {
  for (let i = 0; i < 60; i++) {
    const y = await page.evaluate(() => window.scrollY);
    const diff = targetY - y;
    if (Math.abs(diff) < 12) break;
    await page.mouse.wheel(0, Math.max(-700, Math.min(700, diff / 3)));
    await page.waitForTimeout(90);
  }
  await page.waitForTimeout(1200);
}

const anchorY = async (sel) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  }, sel);

await wheelTo(await anchorY('#prologue') + 200);
await page.screenshot({ path: 'shots/02-prologue.png' });

await wheelTo(await anchorY('#frise') + 40);
await page.screenshot({ path: 'shots/03-galerie-aile1.png' });

const friseY = await anchorY('#frise');
await wheelTo(friseY + 2600);
await page.screenshot({ path: 'shots/03b-galerie-mid.png' });

await wheelTo(friseY + 5200);
await page.screenshot({ path: 'shots/03c-galerie-avenir.png' });

await wheelTo(await anchorY('#salles') + 60);
await page.screenshot({ path: 'shots/04-salles.png' });

await wheelTo(await anchorY('#collections') + 120);
await page.screenshot({ path: 'shots/05-collections.png' });

await wheelTo(await anchorY('#epilogue') + 40);
await page.screenshot({ path: 'shots/06-epilogue.png' });

// guided tour overlay
await wheelTo(0);
const tourButton = page.locator('button', { hasText: 'Visite guidée' }).first();
await tourButton.click();
await page.waitForTimeout(3000);
await page.screenshot({ path: 'shots/07-tour.png' });

console.log('CONSOLE_ERRORS:', JSON.stringify(errors, null, 2));
await browser.close();
