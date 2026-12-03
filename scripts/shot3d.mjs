/* Visual review of the 3D museum visit — entrance, walk-in, wings, finale. */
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
await page.waitForTimeout(3200);
await page.screenshot({ path: 'shots/v3-00-doors.png' });

await page.locator('button', { hasText: 'Ouvrir les portes' }).click();
await page.waitForTimeout(2000);
await page.screenshot({ path: 'shots/v3-01-walk.png' });
await page.waitForTimeout(3200);
await page.screenshot({ path: 'shots/v3-02-hall.png' });

async function goTo(frac, name, settle = 2600) {
  await page.evaluate((f) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: max * f, behavior: 'instant' });
  }, frac);
  await page.waitForTimeout(settle);
  await page.screenshot({ path: `shots/v3-${name}.png` });
}

await goTo(0.13, '03-wing1-sign');
await goTo(0.24, '04-lhc');
await goTo(0.4, '05-webb');
await goTo(0.52, '06-rotonde');
await goTo(0.68, '07-fusion');
await goTo(0.85, '08-city');
await goTo(0.99, '09-epilogue', 3200);

console.log(errors.length ? `CONSOLE ERRORS:\n${errors.join('\n')}` : 'NO CONSOLE ERRORS');
await browser.close();
process.exit(errors.length ? 1 : 0);
