const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://hypershell.tech/products/hypershell-x', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForTimeout(3000);
  for (let i = 0; i < 6; i++) { await page.evaluate(() => window.scrollBy(0, 600)); await page.waitForTimeout(700); }
  await page.waitForSelector('.jdgm-rev__rating', { timeout: 30000 });
  await page.waitForTimeout(2000);
  const cards = await page.evaluate(() => {
    const all = document.querySelectorAll('.jdgm-rev');
    return Array.from(all).slice(0, 3).map(c => c.outerHTML);
  });
  fs.writeFileSync('e:/Saad/shopify/inspect_card.html', cards.join('\n\n---\n\n'));
  console.log('First card:\n', cards[0]);
  await browser.close();
})();
