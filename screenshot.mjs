import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
});
const page = await context.newPage();

const fileUrl = 'file:///' + path.resolve('audit-seo-slides.html').replace(/\\/g, '/');
const outDir = path.resolve('slides-preview');
fs.mkdirSync(outDir, { recursive: true });

await page.goto(fileUrl);
// Clear any previous localStorage that may pin the slide
await page.evaluate(() => localStorage.clear());
await page.waitForTimeout(500);

// Verify the deck is initialized
const total = await page.evaluate(() => {
  const stage = document.querySelector('deck-stage');
  return stage ? stage.totalSlides : 0;
});
console.log('Deck initialized, total slides:', total);

for (let n = 1; n <= 10; n++) {
  await page.evaluate((idx) => {
    const stage = document.querySelector('deck-stage');
    stage.goTo(idx);
  }, n - 1);
  await page.waitForTimeout(500);
  const out = path.join(outDir, `slide-${String(n).padStart(2,'0')}.png`);
  await page.screenshot({ path: out, fullPage: false });
  console.log('Saved', out);
}
await browser.close();
