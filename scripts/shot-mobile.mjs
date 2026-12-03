/* Mobile viewport spot-check */
import { chromium } from 'playwright';

const url = process.env.URL || 'http://localhost:5173';
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});

const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
await page.waitForTimeout(3500);
await page.screenshot({ path: 'shots/m1-hero.png' });

const anchorY = async (sel) =>
  page.evaluate((s) => {
    const el = document.querySelector(s);
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  }, sel);

await page.evaluate(async (y) => {
  window.scrollTo({ top: y, behavior: 'instant' });
}, await anchorY('#salles'));
await page.waitForTimeout(1500);
await page.screenshot({ path: 'shots/m2-salles.png' });

await page.evaluate(async (y) => {
  window.scrollTo({ top: y, behavior: 'instant' });
}, await anchorY('#frise'));
await page.waitForTimeout(1500);
await page.screenshot({ path: 'shots/m3-frise.png' });

console.log('CONSOLE_ERRORS:', JSON.stringify(errors, null, 2));
await browser.close();
